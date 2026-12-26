// Лист героя на стенде (этапы C1, C2; вариант Д 2026-12-12): тестовый чародей.
//  — четыре телефона и широкий экран: ничего не прокручивается и не вылезает за край, ошибок нет;
//  — шесть вкладок в порядке Алексея; на телефоне внизу, на широком экране сбоку с подписями (wide.test.js);
//  — «Персонаж»: без бросков (они в левой шторке) — «Без броска», ресурсы и кости хитов, языки и владения, полоса «Партии»;
//  — нажатие на число сначала показывает, что это и откуда; партия открывается полосой;
//  — состояние включается одним нажатием и меняет лист (Парализованный → скорость 0);
//  — «Отыгрыш»: откуда я, мировоззрение, характер, языки, свои записи по категориям плитками (пишутся через ядро).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, still, OUT_DIR } from '../helpers/browser.js';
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
  // «Персонаж» на низком телефоне листается вверх-вниз внутри листа (.p2-top); низ с «Отдыхом» и «Состояниями» стоит на месте
  for (const e of document.querySelectorAll('.sheet-pane, .p2, .p2-now, .tile, .p2-st, .foot-b, .tab')) {
    if (!e.matches('.ft-ic, .ft-fcoin, .ft-cls-pool, .vit-ac, .tab') && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)) bad.push(`${e.className} ${/** @type {HTMLElement} */ (e).dataset.ab || ''} ширина ${e.scrollWidth}/${e.clientWidth} высота ${e.scrollHeight}/${e.clientHeight}`);
    const r = e.getBoundingClientRect();
    if (r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) bad.push('за краем: ' + e.className);
  }
  return bad;
});

/** «Без броска», «Тело» и защита чародея: посчитано руками (tests/rules/test-sorcerer.js): пассивные 10 + навык, тёмное зрение тифлинга, сопротивление огню. */
const QUIET = [['Восприятие', '10'], ['Чутьё на ложь', '13'], ['Анализ', '10']];
/** @param {import('playwright').Page} page */
const quiet = (page) => page.$$eval('.p2-pas .p2-cell[data-k]', (els) => els.map((e) => [e.querySelector('.num-l')?.textContent, e.querySelector('.num-n')?.textContent]));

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
    // владения и чувства — плитки числа, списки целиком в их окнах; длина списков не заводит прокрутку (Алексей 2026-12-24)
    const kit = await page.$$eval('.p2-kit .num-t', (els) => els.map((e) => [e.querySelector('.num-l')?.textContent, e.querySelector('.num-v')?.textContent]));
    assert.deepEqual(kit, [['Оружие', '5видов'], ['Доспехи', 'Нет'], ['Инструменты', '2вида'], ['Тёмное зрение', '60футов']]);
    assert.match(String(await page.textContent('.p2-def[data-def="Сопротивление"]')), /Огонь/);
    // языки — на «Отыгрыше» (Алексей 2026-12-18: на «Персонаже» числа и механика, на «Отыгрыше» то, что для игры роли)
    assert.doesNotMatch(String(await page.textContent('.p2')), /Инфернальный/);
    assert.equal(await page.locator('.ch-party').count(), 0, '«Партия» — своя вкладка, полосы на «Персонаже» нет');
    // запасов на самой вкладке нет: все за кнопкой «Запасы» (Алексей 2026-12-24: «эту строчку мы вообще освобождаем»)
    assert.equal(await page.locator('.p2 .p2-st').count(), 0);
    assert.equal(await page.locator('.p2-now .foot-stocks').count(), 1);
    await page.screenshot({ path: join(OUT_DIR, `sheet-${phone.file}.png`) });
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('лист: широкий экран — вкладки сбоку с подписями, до всего можно докрутить', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(url);
  await waitReady(page);
  await page.waitForSelector('.p2-pas');
  // «Персонаж» с «Отыгрышем» на обычном мониторе — одна страница, она крутится целиком (как .p2-top на низком телефоне)
  assert.deepEqual((await overflow(page)).filter((x) => !/^sheet-pane {2}ширина (\d+)\/\1 /.test(x)), []);
  /** Не закрыто ли и видно ли целиком. @param {string} sel */
  const seen = (sel) => page.locator(sel).last().evaluate((e) => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.bottom - 4); return !!t && (e.contains(t) || t.contains(e)); });
  for (const sel of ['.p2-def[data-def="Сопротивление"]', '.rl-notes']) {
    await page.locator(sel).last().evaluate((e) => e.scrollIntoView({ block: 'center' }));
    assert.ok(await seen(sel), `${sel}: можно докрутить, ничем не закрыто`);
    assert.ok(await seen('.p2-now .foot-b:visible') && await seen('.rl-add'), 'нижний ряд и «+ Запись» остаются на месте');
  }
  const tab = await page.$eval('.tab', (e) => ({ right: e.getBoundingClientRect().right, label: getComputedStyle(/** @type {Element} */ (e.querySelector('.tab-n'))).display }));
  assert.ok(tab.right < 100, 'вкладки сбоку, у левого края');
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
  await page.tap('.p2-cell[data-k="pas.insight"]');
  await page.waitForSelector('.drawer-layer.is-open');
  assert.match(String(await page.textContent('.drawer')), /Пассивная проницательность/);
  assert.match(String(await page.textContent('.drawer-body')), /10 \+ Проницательность \+3/);
  await page.tap('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });

  // владения: что значит владеть
  await page.tap('.p2-cell[data-k="prof.tools"]');
  await page.waitForSelector('.drawer-layer.is-open');
  assert.match(String(await page.textContent('.drawer-body')), /Набор для грима/);
  await page.tap('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  // перечень — каждое значение отдельно, а не сплошной строкой через запятую (Алексей 2026-12-13)
  await page.tap('.p2-cell[data-k="prof.weapons"]');
  await page.waitForSelector('.drawer-layer.is-open');
  const arms = (await page.$$eval('.drawer-body .drawer-vals > *', (e) => e.map((x) => (x.textContent || '').trim())));
  for (const n of ['Боевой посох', 'Дротик', 'Кинжал', 'Арбалет, лёгкий', 'Праща']) assert.ok(arms.some((x) => x.replace(/,$/, '') === n), `владение «${n}» отдельно: ${arms.join(' | ')}`);
  await page.tap('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });

  // вкладка «Партия» внизу: соратники с хитами, казна, запасы; прокрутка только вверх-вниз
  await page.tap('.tab[data-tab="party"]');
  await page.locator('.party-tab .party-m').first().waitFor();
  assert.equal(await page.locator('.party-tab .party-m').count(), 3);
  assert.match(String(await page.textContent('.party-tab')), /Общая казна/);
  assert.equal(await page.locator('.party-tab').evaluate((e) => e.scrollWidth <= e.clientWidth + 1), true);
  await page.tap('.tab[data-tab="char"]');
  await page.waitForSelector('.p2-kit');

  // Состояния плитками: отметка — черновик, на героя идёт только по «Применить»
  await page.tap('.foot-cond');
  await page.tap('.cond-tile[data-cond="paralyzed"]');
  await page.tap('.cond-tile[data-cond="poisoned"]');
  assert.equal(await page.textContent('.p2-cell[data-k="speed"] .num-n'), '30');
  assert.match(String(await page.textContent('.cond-sum')), /Включится: Парализованный, Отравленный/);
  assert.equal(await page.locator('.cond-tile.is-changed').count(), 2);
  assert.deepEqual(await overflow(page), []);
  await page.tap('.cond-apply');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  assert.equal(await page.textContent('.p2-cell[data-k="speed"] .num-n'), '0');
  assert.match(String(await page.getAttribute('.foot-cond', 'aria-label')), /Парализованный, Отравленный/);
  await still(page); // лист сводит, пока идёт живой эффект; мерим, когда он улёгся
  assert.deepEqual(await overflow(page), []);
  // закрыли без «Применить» — ничего не поменялось
  await page.tap('.foot-cond');
  await page.tap('.cond-tile[data-cond="poisoned"]');
  await page.tap('.drawer-close');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  assert.match(String(await page.getAttribute('.foot-cond', 'aria-label')), /Отравленный/);
  await page.tap('.foot-cond');
  assert.equal(await page.getAttribute('.cond-tile[data-cond="poisoned"]', 'aria-pressed'), 'true');
  await page.tap('.cond-tile[data-cond="poisoned"]');
  await page.tap('.cond-tile[data-cond="paralyzed"]');
  assert.match(String(await page.textContent('.cond-sum')), /Снимется: Парализованный, Отравленный/);
  await page.tap('.cond-apply');
  await page.waitForSelector('.drawer-layer', { state: 'hidden' });
  assert.equal(await page.textContent('.p2-cell[data-k="speed"] .num-n'), '30');
  await still(page);
  assert.equal(await page.locator('.foot-cond .foot-on').count(), 0, 'состояний нет — на кнопке только её имя');

  // Отдых: сверху две плитки, под ними только выбранный вид с одной кнопкой; высота окна при выборе не меняется
  await page.tap('.rest-moon');
  await page.waitForSelector('.drawer-layer.is-open');
  assert.deepEqual(await page.$$eval('.rest-kind', (els) => els.map((e) => [e.querySelector('.part-h')?.textContent, e.querySelector('.go')?.textContent])),
    [['Короткий отдых', 'Отдохнуть час'], ['Долгий отдых', 'Отдохнуть ночь']]);
  await page.waitForTimeout(400);
  const rest = () => page.evaluate(() => ({
    go: [...document.querySelectorAll('.drawer .go')].filter((b) => getComputedStyle(b).visibility !== 'hidden').map((b) => b.textContent),
    h: document.querySelector('.drawer')?.getBoundingClientRect().height,
  }));
  const long = await rest();
  assert.deepEqual(long.go, ['Отдохнуть ночь'], 'сразу выбран долгий, видна одна кнопка дела');
  await page.tap('.rs-tile[data-rest="short"]');
  assert.deepEqual(await rest(), { go: ['Отдохнуть час'], h: long.h });
  assert.deepEqual(errors, []);
  await ctx.close();
});
