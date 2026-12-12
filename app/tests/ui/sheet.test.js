// Лист героя на стенде (этапы C1, C2): тестовый чародей, облик «Ночь и свеча».
//  — четыре телефона и широкий экран: ничего не прокручивается и не вылезает за край, ошибок нет;
//  — шесть вкладок в порядке Алексея; на телефоне внизу, на широком экране сверху с подписями;
//  — все 18 навыков видны на карточках характеристик сразу, без нажатий (и при включённых состояниях);
//  — нажатие на характеристику открывает шторку, бросок идёт через ядро и виден в строке;
//  — состояние включается одним нажатием и меняет лист (Парализованный → скорость 0); отмена шагов в ядре.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';
import { testSorcerer } from '../rules/test-sorcerer.js';
import { paperRules } from '../format/paper/rules.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
/** @type {string} */ let url;

before(async () => {
  server = await startServer();
  browser = await launch();
  url = server.appUrl + 'stand/sheet/';
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** Что вылезает за край или прокручивается. @param {import('playwright').Page} page */
const overflow = (page) => page.evaluate(() => {
  /** @type {string[]} */
  const bad = [];
  const doc = document.documentElement;
  if (doc.scrollHeight > innerHeight + 1 || doc.scrollWidth > innerWidth + 1) bad.push('страница');
  for (const e of document.querySelectorAll('.sheet-pane, .char, .char > *, .ab, .tile, .chip, .res-b, .rest-b, .cond-all, .tab, .talk, .talk > *, .tk-side > *, .tk-row, .tk-sp, .tk-f, .tk-dc')) {
    if (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1) bad.push(`${e.className} ${/** @type {HTMLElement} */ (e).dataset.ab || ''} ширина ${e.scrollWidth}/${e.clientWidth} высота ${e.scrollHeight}/${e.clientHeight}`);
    const r = e.getBoundingClientRect();
    if (r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) bad.push('за краем: ' + e.className);
  }
  return bad;
});

/**
 * Все 18 навыков видны сразу на карточках (слова Алексея 2026-12-05): название целиком, прибавка и отметка
 * владения внутри карточки; у Телосложения «навыков нет». Возвращает то, что не так.
 * @param {import('playwright').Page} page
 */
const skillsShown = (page) => page.evaluate(() => {
  /** @type {string[]} */
  const bad = [];
  const lines = [...document.querySelectorAll('.ab-skl')];
  if (lines.length !== 18) bad.push(`навыков ${lines.length} из 18`);
  for (const l of lines) {
    const card = /** @type {HTMLElement} */ (l.closest('.ab')).getBoundingClientRect();
    const n = /** @type {HTMLElement} */ (l.querySelector('.ab-skn'));
    for (const part of [l.querySelector('.prof'), n, l.querySelector('b')]) {
      const r = /** @type {Element} */ (part).getBoundingClientRect();
      if (r.width < 1 || r.left < card.left - 0.5 || r.right > card.right + 0.5 || r.bottom > card.bottom + 0.5) bad.push('вне карточки: ' + l.textContent);
    }
    if (n.scrollWidth > n.clientWidth + 1) bad.push('название не влезло: ' + n.textContent);
    if (parseFloat(getComputedStyle(l).fontSize) < 9.5) bad.push('слишком мелко: ' + l.textContent);
  }
  if (document.querySelector('.ab[data-ab="con"] .ab-none')?.textContent !== 'навыков нет') bad.push('Телосложение без подписи');
  return bad;
});

test('стенд листа: копия тестового чародея и бумажных записей не разошлась с проверками', () => {
  const paper = paperRules();
  assert.deepEqual(FIXTURE.hero, testSorcerer());
  for (const k of /** @type {const} */ (['races', 'backgrounds', 'items'])) {
    for (const x of FIXTURE[k]) assert.deepEqual(x, paper[k].find((/** @type {any} */ y) => y.id === x.id), `${k}: ${x.id}`);
  }
});

for (const phone of PHONES) {
  test(`лист: ${phone.name} — всё на одном экране, без ошибок`, async () => {
    const ctx = await browser.newContext(phone.options);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(url);
    assert.equal(await waitReady(page), '1');
    await page.waitForSelector('.abs[data-fit="1"]');
    assert.deepEqual(await overflow(page), []);
    const tabs = await page.$$eval('.tab:not([hidden])', (els) => els.map((e) => e.getAttribute('aria-label'))); // «Поле боя» — только в бою
    assert.deepEqual(tabs, ['Персонаж', 'Общение', 'Бой', 'Предметы', 'Экипировка']); // «Призванные» — только когда кто-то призван
    const bar = await page.$eval('.tabbar', (e) => e.getBoundingClientRect().bottom);
    assert.ok(bar >= (await page.evaluate(() => innerHeight)) - 1, 'вкладки внизу экрана');
    assert.equal(await page.$$eval('.ab', (e) => e.length), 6);
    assert.deepEqual(await skillsShown(page), []);
    await page.screenshot({ path: join(OUT_DIR, `sheet-${phone.file}.png`) });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('лист: широкий экран — вкладки сверху с подписями, без прокрутки', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url);
  await waitReady(page);
  await page.waitForSelector('.abs[data-fit="1"]');
  assert.deepEqual(await overflow(page), []);
  assert.deepEqual(await skillsShown(page), []);
  const tab = await page.$eval('.tab', (e) => ({ top: e.getBoundingClientRect().top, label: getComputedStyle(/** @type {Element} */ (e.querySelector('.tab-n'))).display }));
  assert.ok(tab.top < 200, 'вкладки сверху');
  assert.notEqual(tab.label, 'none', 'подписи видны');
  await page.screenshot({ path: join(OUT_DIR, 'sheet-wide.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('лист: шторка характеристики, бросок через ядро, состояние меняет лист', async () => {
  const phone = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
  const ctx = await browser.newContext(phone.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url);
  await waitReady(page);

  // Харизма: проверка +4, спасбросок +7 (владение), Обман +7 — посчитано руками в tests/rules/test-sorcerer.js
  await page.tap('.ab[data-ab="cha"]');
  await page.waitForSelector('.drawer-layer.is-open');
  const rows = await page.$$eval('.roll', (els) => els.map((e) => [e.querySelector('.roll-n')?.textContent, e.querySelector('.roll-v')?.textContent]));
  assert.deepEqual(rows.slice(0, 3), [['Проверка Харизмы', '+4'], ['Спасбросок Харизмы', '+7'], ['Обман', '+7']]);
  await page.tap('.roll >> nth=2');
  const total = Number(await page.textContent('.roll >> nth=2 >> .roll-total'));
  assert.ok(total >= 8 && total <= 27, `Обман: к20 + 7, выпало ${total}`);

  // Преимущество: два кубика, один «не в счёт»
  await page.tap('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  // режим броска выбирается в шторке броска (облик «Дневник странника»: на странице его нет)
  await page.tap('.ab[data-ab="dex"]');
  await page.tap('.drawer-layer .mode-b:has-text("Преимущество")');
  await page.tap('.roll >> nth=0');
  assert.match(String(await page.textContent('.roll >> nth=0 >> .roll-dice')), /не в счёт/);
  await page.tap('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });

  // Состояние одним нажатием: Парализованный → скорость 0 и строка состояний его показывает
  await page.tap('.cond-all');
  await page.tap('.cond-b:has-text("Парализованный")');
  await page.tap('.cond-b:has-text("Отравленный")');
  assert.equal(await page.textContent('.vit-speed .tile-v b'), '0');
  assert.match(String(await page.textContent('.cond-on')), /Парализованный, Отравленный/);
  // два состояния в строке не выталкивают навыки с экрана. Лист перерисован: ждём, пока имена и навыки
  // подогнаны под новую карточку (обе подгонки, поэтому ещё два кадра после метки).
  await page.waitForSelector('.abs[data-fit="1"]', { state: 'attached' });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  assert.deepEqual(await overflow(page), []);
  assert.deepEqual(await skillsShown(page), []);
  await page.tap('.cond-b:has-text("Отравленный")');
  await page.tap('.cond-b:has-text("Парализованный")');
  assert.equal(await page.textContent('.vit-speed .tile-v b'), '30');
  await page.tap('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });

  // Отдых: одна кнопка, в шторке оба вида с описанием и своей кнопкой
  await page.tap('.rest-b');
  await page.waitForSelector('.drawer-layer.is-open');
  assert.deepEqual(await page.$$eval('.rest-kind', (els) => els.map((e) => [e.querySelector('.rest-h')?.textContent, e.querySelector('.go')?.textContent])),
    [['Короткий отдых', 'Отдохнуть час'], ['Долгий отдых', 'Отдохнуть ночь']]);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// ——— «Общение» (C2) ———

/** Имена навыков влезают в свои строки (подбор размера). @param {import('playwright').Page} page */
const namesFit = (page) => page.$$eval('.tk-row-n', (els) => els
  .filter((n) => n.scrollWidth > /** @type {HTMLElement} */ (n.parentElement).clientWidth + 0.5)
  .map((n) => n.textContent));

for (const phone of [...PHONES, { name: 'широкий экран', file: 'wide', options: { viewport: { width: 1280, height: 800 } } }]) {
  test(`общение: ${phone.name} — всё на одном экране, имена навыков целиком`, async () => {
    const ctx = await browser.newContext(phone.options);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(url + '?tab=talk');
    assert.equal(await waitReady(page), '1');
    await page.waitForSelector('.tk-skills[data-fit="1"]');
    assert.deepEqual(await overflow(page), []);
    assert.deepEqual(await namesFit(page), []);
    const skills = await page.$$eval('.tk-row', (els) => els.map((e) => [e.querySelector('.tk-row-n')?.textContent, e.querySelector('.tk-row-v')?.textContent]));
    // посчитано руками (tests/rules/test-sorcerer.js): Харизма +4, Мудрость +0, мастерство +3; владение Обманом и Проницательностью
    assert.deepEqual(skills, [['Проницательность', '+3'], ['Убеждение', '+4'], ['Обман', '+7'], ['Запугивание', '+4'], ['Выступление', '+4'], ['Чутьё на ложь', '13']]);
    // в разговоре только заклинания с пометкой «talk»: у чародея это Малая иллюзия и Фокусы
    assert.deepEqual(await page.$$eval('.tk-sp[data-spell]', (els) => els.map((e) => /** @type {HTMLElement} */ (e).dataset.spell)), ['minor-illusion', 'prestidigitation']);
    // умения для разговора: у шарлатана «Поддельная личность»; метамагия Ускоренное и Удвоенное в разговоре не нужна
    assert.deepEqual(await page.$$eval('.tk-ft', (els) => els.map((e) => /** @type {HTMLElement} */ (e).dataset.feat)), ['false-identity']);
    assert.equal(await page.textContent('.tk-langs .tk-f-v'), 'Общий, Инфернальный');
    await page.screenshot({ path: join(OUT_DIR, `talk-${phone.file}.png`) });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('общение: бросок навыка, заклинание, характер через ядро', async () => {
  const phone = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
  const ctx = await browser.newContext(phone.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url + '?tab=talk');
  await waitReady(page);

  // Обман: сначала описание, бросок кнопкой
  await page.tap('.tk-row[data-skill="deception"]');
  await page.waitForSelector('.drawer-layer.is-open');
  assert.match(String(await page.textContent('.drawer-body')), /неправду/);
  await page.tap('.roll');
  const total = Number(await page.textContent('.roll-total'));
  assert.ok(total >= 8 && total <= 27, `Обман: к20 + 7, выпало ${total}`);
  await page.tap('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });

  // Поддельная личность: сначала что умение даёт, откуда оно
  await page.tap('.tk-ft[data-feat="false-identity"]');
  await page.waitForSelector('.drawer-layer.is-open');
  assert.match(String(await page.textContent('.drawer-body')), /подделывать документы/);
  assert.match(String(await page.textContent('.drawer')), /умение предыстории/);
  await page.tap('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });

  // Малая иллюзия: основа словами, свой текст, наложить
  await page.tap('.tk-sp[data-spell="minor-illusion"]');
  const facts = await page.$$eval('.tk-facts dd', (els) => els.map((e) => e.textContent));
  assert.deepEqual(facts, ['действие', '30 футов', '1 минута', 'жесты, материал']);
  await page.tap('.tk-cast .go');
  assert.match(String(await page.textContent('.tk-cast-out')), /Малая иллюзия: наложено/);
  await page.tap('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });

  // Характер: вписали идеал, сохранили — в строке «записано 1 из 4»
  assert.match(String(await page.textContent('.tk-about .tk-f-v')), /Хаотично-нейтральный · впишите черты/);
  await page.tap('.tk-about');
  await page.fill('.tk-ta[name="ideals"]', 'Свобода важнее золота.');
  await page.tap('.drawer-body .go');
  assert.equal(await page.textContent('.drawer-body .drawer-foot'), 'Записано.');
  assert.match(String(await page.textContent('.tk-about .tk-f-v')), /записано 1 из 4/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
