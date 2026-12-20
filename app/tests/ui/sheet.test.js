// Лист героя на стенде (этапы C1, C2; вариант Д 2026-12-12): тестовый чародей.
//  — четыре телефона и широкий экран: ничего не прокручивается и не вылезает за край, ошибок нет;
//  — шесть вкладок в порядке Алексея; на телефоне внизу, на широком экране сверху с подписями;
//  — «Персонаж»: без бросков (они в левой шторке) — «Без броска», ресурсы и кости хитов, языки и владения, полоса «Партии»;
//  — нажатие на число сначала показывает, что это и откуда; партия открывается полосой;
//  — состояние включается одним нажатием и меняет лист (Парализованный → скорость 0);
//  — «Отыгрыш»: откуда я, мировоззрение, характер, языки, свои записи по категориям плитками (пишутся через ядро).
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
  // «Персонаж» на низком телефоне листается вверх-вниз, но только справочное «Языки и владения» (строки по 44 точки,
  // шаг 5 доделки): всё остальное, вместе с «Отдыхом» и «Состояниями», видно сразу
  const pane = document.querySelector('.sheet-pane');
  const paneBottom = pane ? pane.getBoundingClientRect().bottom : 0;
  const onlyProfsScroll = [...document.querySelectorAll('.char > :not(.ch-profs)')].every((k) => k.getBoundingClientRect().bottom <= paneBottom + 0.5);
  for (const e of document.querySelectorAll('.sheet-pane, .char, .char > *, .tile, .chip, .res-b, .rest-b, .cond-all, .tab, .talk, .talk > *, .ch-q, .rp-two > *')) {
    if (onlyProfsScroll && e.matches('.sheet-pane, .char, .ch-profs')) { if (e.scrollWidth > e.clientWidth + 1) bad.push(`${e.className} вбок`); continue; }
    if (!e.matches('.ft-ic, .ft-fcoin, .ft-cls-pool, .mg-gear, .vit-ac, .side-i') && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)) bad.push(`${e.className} ${/** @type {HTMLElement} */ (e).dataset.ab || ''} ширина ${e.scrollWidth}/${e.clientWidth} высота ${e.scrollHeight}/${e.clientHeight}`);
    const r = e.getBoundingClientRect();
    if (r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) bad.push('за краем: ' + e.className);
  }
  return bad;
});

/** «Без броска» чародея: посчитано руками (tests/rules/test-sorcerer.js): пассивные 10 + навык, тёмное зрение тифлинга, сопротивление огню. */
const QUIET = [['Восприятие', '10'], ['Чутьё на ложь', '13'], ['Анализ', '10'], ['Тёмное зрение', '60 фт'], ['Несёте до', '120 фунтов'], ['Сопротивление', 'Огонь']];
/** @param {import('playwright').Page} page */
const quiet = (page) => page.$$eval('.ch-q', (els) => els.map((e) => [e.querySelector('.ch-q-n')?.textContent, e.querySelector('.ch-q-v')?.textContent]));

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
    assert.deepEqual(await overflow(page), []);
    const tabs = await page.$$eval('.tab:not([hidden]) .tab-n', (els) => els.map((e) => e.textContent)); // «Поле боя» — только в бою
    // «Отыгрыш» и «Экипировка» — обороты монеток «Персонажа» и «Предметов» (Алексей 2026-12-20)
    assert.deepEqual(tabs, ['Персонаж', 'Бой', 'Предметы', 'Партия']); // «Призванные» — только когда кто-то призван
    assert.match(String(await page.getAttribute('.tab[data-tab="char"]', 'aria-label')), /перевернуть на «Отыгрыш»/);
    assert.match(String(await page.getAttribute('.tab[data-tab="bag"]', 'aria-label')), /перевернуть на «Экипировка»/);
    const bar = await page.$eval('.tabbar', (e) => e.getBoundingClientRect().bottom);
    assert.ok(bar >= (await page.evaluate(() => innerHeight)) - 1, 'вкладки внизу экрана');
    // бросков на «Персонаже» нет: они в левой шторке
    assert.equal(await page.$$eval('.ab, .ab-skl', (e) => e.length), 0);
    assert.deepEqual(await quiet(page), QUIET);
    // перечни — каждое значение отдельной меткой, а не сплошной строкой через запятую (Алексей 2026-12-13)
    assert.deepEqual(await page.$$eval('.ch-profs [data-prof="Оружие"] .val', (e) => e.map((x) => x.textContent)), ['Боевой посох', 'Дротик', 'Кинжал', 'Арбалет, лёгкий', 'Праща']);
    assert.equal(await page.textContent('.ch-profs [data-prof="Оружие"] .vals'), 'Боевой посох, Дротик, Кинжал, Арбалет, лёгкий, Праща', 'вслух читается через запятую');
    // языки — на «Отыгрыше» (Алексей 2026-12-18: на «Персонаже» числа и механика, на «Отыгрыше» то, что для игры роли)
    assert.equal(await page.locator('.ch-profs [data-prof="Языки"]').count(), 0);
    assert.equal(await page.locator('.ch-party').count(), 0, '«Партия» — своя вкладка, полосы на «Персонаже» нет');
    assert.equal(await page.textContent('.res-b[data-res="hd6"] .res-n'), 'Кости хитов к6');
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
  await page.waitForSelector('.ch-quiet');
  assert.deepEqual(await overflow(page), []);
  const tab = await page.$eval('.tab', (e) => ({ top: e.getBoundingClientRect().top, label: getComputedStyle(/** @type {Element} */ (e.querySelector('.tab-n'))).display }));
  assert.ok(tab.top < 200, 'вкладки сверху');
  assert.notEqual(tab.label, 'none', 'подписи видны');
  await page.screenshot({ path: join(OUT_DIR, 'sheet-wide.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('лист: число сначала объясняет, «Партия» — вкладка внизу, состояние меняет лист', async () => {
  const phone = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
  const ctx = await browser.newContext(phone.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url);
  await waitReady(page);

  // «Без броска»: нажатие показывает, что это и откуда число
  await page.tap('.ch-q >> nth=1');
  await page.waitForSelector('.drawer-layer.is-open');
  assert.match(String(await page.textContent('.drawer')), /Пассивная проницательность/);
  assert.match(String(await page.textContent('.drawer-body')), /10 \+ Проницательность \+3/);
  await page.tap('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });

  // владения: что значит владеть
  await page.tap('.ch-profs');
  await page.waitForSelector('.drawer-layer.is-open');
  assert.match(String(await page.textContent('.drawer-body')), /Набор для грима/);
  await page.tap('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });

  // вкладка «Партия» внизу: соратники с хитами, казна, запасы; прокрутка только вверх-вниз
  await page.tap('.tab[data-tab="party"]');
  await page.locator('.party-tab .party-m').first().waitFor();
  assert.equal(await page.locator('.party-tab .party-m').count(), 4);
  assert.match(String(await page.textContent('.party-tab')), /Общая казна/);
  assert.equal(await page.locator('.party-tab').evaluate((e) => e.scrollWidth <= e.clientWidth + 1), true);
  await page.tap('.tab[data-tab="char"]');
  await page.waitForSelector('.ch-profs');

  // Состояния плитками: отметка — черновик, на героя идёт только по «Применить»
  await page.tap('.cond-all');
  await page.tap('.cond-tile[data-cond="paralyzed"]');
  await page.tap('.cond-tile[data-cond="poisoned"]');
  assert.equal(await page.textContent('.vit-speed .tile-v b'), '30');
  assert.match(String(await page.textContent('.cond-sum')), /Включится: Парализованный, Отравленный/);
  assert.equal(await page.locator('.cond-tile.is-changed').count(), 2);
  assert.deepEqual(await overflow(page), []);
  await page.tap('.cond-apply');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  assert.equal(await page.textContent('.vit-speed .tile-v b'), '0');
  assert.match(String(await page.textContent('.cond-on')), /Парализованный, Отравленный/);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  assert.deepEqual(await overflow(page), []);
  // закрыли без «Применить» — ничего не поменялось
  await page.tap('.cond-all');
  await page.tap('.cond-tile[data-cond="poisoned"]');
  await page.tap('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  assert.match(String(await page.textContent('.cond-on')), /Отравленный/);
  await page.tap('.cond-all');
  assert.equal(await page.getAttribute('.cond-tile[data-cond="poisoned"]', 'aria-pressed'), 'true');
  await page.tap('.cond-tile[data-cond="poisoned"]');
  await page.tap('.cond-tile[data-cond="paralyzed"]');
  assert.match(String(await page.textContent('.cond-sum')), /Снимется: Парализованный, Отравленный/);
  await page.tap('.cond-apply');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  assert.equal(await page.textContent('.vit-speed .tile-v b'), '30');
  assert.equal(String(await page.textContent('.cond-on')), 'нет');

  // Отдых: одна кнопка, в шторке оба вида с описанием и своей кнопкой
  await page.tap('.rest-b');
  await page.waitForSelector('.drawer-layer.is-open');
  assert.deepEqual(await page.$$eval('.rest-kind', (els) => els.map((e) => [e.querySelector('.rest-h')?.textContent, e.querySelector('.go')?.textContent])),
    [['Короткий отдых', 'Отдохнуть час'], ['Долгий отдых', 'Отдохнуть ночь']]);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// ——— «Отыгрыш» (была «Общение», вариант Д) ———

for (const phone of [...PHONES, { name: 'широкий экран', file: 'wide', options: { viewport: { width: 1280, height: 800 } } }]) {
  test(`отыгрыш: ${phone.name} — всё на одном экране`, async () => {
    const ctx = await browser.newContext(phone.options);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto(url + '?tab=talk');
    assert.equal(await waitReady(page), '1');
    await page.waitForSelector('.rp-notes');
    assert.deepEqual(await overflow(page), []);
    // бросков, умений и заклинаний здесь нет: они в шторках
    assert.equal(await page.$$eval('.tk-row, .tk-sp, .tk-ft', (e) => e.length), 0);
    assert.deepEqual(await page.$$eval('.rp-or .ch-pr-n', (els) => els.map((e) => e.textContent)), ['Тифлинг', 'Шарлатан']);
    assert.equal(await page.textContent('.rp-align .rp-btn-n'), 'Хаотично-нейтральный');
    assert.equal(await page.$$eval('.rp-about .ch-pr', (e) => e.length), 4);
    // числа (чутьё на ложь) — на «Персонаже»; языки и свои записи — здесь
    assert.equal(await page.locator('.rp-lie').count(), 0);
    assert.equal(await page.textContent('.tk-langs .rp-btn-v'), 'Общий, Инфернальный');
    assert.equal(await page.locator('.rp-notes .rp-empty').count(), 1, 'записей нет — приглашение записать');
    await page.screenshot({ path: join(OUT_DIR, `talk-${phone.file}.png`) });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('отыгрыш: откуда я, характер и свои записи через ядро', async () => {
  const phone = PHONES.find((p) => p.file === 'iphone-se') ?? PHONES[0];
  const ctx = await browser.newContext(phone.options);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url + '?tab=talk');
  await waitReady(page);

  // раса: одна фраза на экране, полный текст по нажатию
  await page.tap('.rp-or >> nth=0');
  await page.waitForSelector('.drawer-layer.is-open');
  assert.match(String(await page.textContent('.drawer-body')), /дьявольского предка/);
  await page.tap('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });

  // характер: вписали идеал — он виден на экране
  await page.tap('.rp-about');
  await page.fill('.tk-ta[name="ideals"]', 'Свобода важнее золота.');
  await page.tap('.drawer-body .go');
  assert.equal(await page.textContent('.drawer-body .drawer-foot'), 'Записано.');
  await page.tap('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  assert.equal(await page.textContent('.rp-about [data-about="ideals"] .ch-pr-v'), 'Свобода важнее золота.');

  // свои записи: категория, название, текст → плитка в своей категории; по нажатию текст; правка, удаление
  /** @param {string} cat @param {string} n @param {string} t @param {boolean} [chip] категория нажатием готовой */
  const add = async (cat, n, t, chip = false) => {
    await page.tap('.rp-add');
    await page.waitForSelector('.rp-form');
    if (chip) await page.tap(`.rp-cat-chips .ft-chip[data-cat="${cat}"]`);
    else await page.fill('.rp-in[name="cat"]', cat);
    await page.fill('.rp-in[name="n"]', n);
    await page.fill('.rp-notes-ta', t);
    await page.tap('.drawer-body .go');
    await page.waitForSelector('.rp-acts');
    await page.tap('.drawer-close');
    await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  };
  // без названия — подсказка, что сделать, запись не появляется
  await page.tap('.rp-add');
  await page.fill('.rp-in[name="cat"]', 'Люди');
  await page.tap('.drawer-body .go');
  assert.equal(await page.textContent('.drawer-body .drawer-foot'), 'Напишите название записи');
  await page.tap('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  await add('Люди', 'Трактирщик Орм', 'Должен нам 10 зм.\n' + 'Старая мельница, ночь. '.repeat(40));
  await add('Люди', 'Мира', 'Дочь мельника.', true);
  await add('Места', 'Старая мельница', '');
  for (let i = 0; i < 8; i++) await add('Слухи', `Слух ${i + 1}`, 'x');
  assert.deepEqual(await page.$$eval('.rp-cat', (els) => els.map((e) => [e.querySelector('.rp-cat-n')?.textContent, e.querySelectorAll('.rp-tile').length])),
    [['Люди', 2], ['Места', 1], ['Слухи', 8]]);
  // много записей — листается только сама карточка записей, вверх-вниз
  assert.equal(await page.$eval('.rp-cats', (e) => e.scrollHeight > e.clientHeight && e.scrollWidth <= e.clientWidth + 1), true);
  // открыть: текст целиком; изменить название и перенести в другую категорию
  await page.tap('.rp-tile[data-note="n1"]');
  await page.waitForSelector('.rp-acts');
  assert.match(String(await page.textContent('.drawer-body')), /^Должен нам 10 зм\./);
  await page.tap('.rp-acts .go >> nth=0');
  await page.waitForSelector('.rp-form');
  assert.equal(await page.inputValue('.rp-in[name="n"]'), 'Трактирщик Орм');
  await page.fill('.rp-in[name="cat"]', 'Должники');
  await page.tap('.drawer-body .go:has-text("Сохранить")');
  await page.waitForSelector('.rp-acts');
  assert.match(String(await page.textContent('.drawer-head, .drawer')), /Должники/);
  // удалить вторым нажатием
  await page.tap('.rp-del');
  assert.equal(await page.textContent('.rp-del'), 'Точно удалить');
  await page.tap('.rp-del');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  assert.deepEqual(await page.$$eval('.rp-cat-n', (els) => els.map((e) => e.textContent)), ['Люди', 'Места', 'Слухи']);
  assert.deepEqual(await overflow(page), []);
  assert.deepEqual(errors, []);
  await ctx.close();
});
