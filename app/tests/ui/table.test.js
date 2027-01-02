// «ПРАВИЛА СТОЛА» («Настройки», ui/table.js) и первый вопрос создания героя.
//  — год вещи меняется на её странице, и об этом сразу говорят плитка, раздел, окно и дверь;
//  — выбирают один раз: на листе, в бою и в описаниях о годе не спрашивают и его не показывают;
//  — книгу берут всю, по частям или не берут; вещи и копии вещей поштучно не показываются (закон «Находка»);
//  — начатый бросок или уровень сначала заканчивают; отказ написан рядом с выбором, а выбор возвращается на место;
//  — при создании о смеси правил не спрашивают, начатый свой набор цел;
//  — слова целые, вбок ничего не уезжает, нажимаемое не меньше 44; «Назад» не закрывает раскрытое.
// Сам сборщик — tests/rules/table.test.js, команда ядра — tests/core/table.test.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launch, waitReady, watchErrors } from '../helpers/browser.js';
import { startServer } from '../helpers/server.js';
import { PHONES } from '../helpers/phones.js';
import { newHero, nextLevel } from '../helpers/new-hero.js';
import { makeTables } from '../../rules/table.js';
import { leveler } from '../../engine/create/levelup.js';
import { apply } from '../../engine/core/apply.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { [server, browser] = await Promise.all([startServer(), launch()]); });
after(async () => { await browser?.close(); await server?.close(); });

const top = '.drawer.is-in:not(.is-behind)';
const sorc = (/** @type {any} */ house = undefined) => ({ ...newHero('sorcerer', { sub: 'wild-magic', name: 'Искра' }), ...(house ? { house } : {}) });

/** @param {import('playwright').Page} page @param {string} title */
const stands = (page, title) => page.waitForFunction(([t, x]) => {
  const d = document.querySelector(t);
  return d?.querySelector('.drawer-title')?.textContent === x && !d.getAnimations().some((a) => a.playState === 'running');
}, [top, title]);
/** @param {import('playwright').Page} page @param {string} sel @param {string} title */
const go = async (page, sel, title) => { await page.click(`${top} ${sel}`); await stands(page, title); };
/** @param {import('playwright').Page} page @param {string} title */
const back = (page, title) => go(page, '.drawer-up', title);
/** @param {import('playwright').Page} page @returns {Promise<any>} */
const house = (page) => page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.house || {});
/** Ничего не уехало вбок, нажимаемое не мельче 44. @param {import('playwright').Page} page */
const tidy = (page) => page.evaluate((t) => {
  const d = /** @type {HTMLElement} */ (document.querySelector(t)), b = /** @type {HTMLElement} */ (d.querySelector('.drawer-body'));
  return [
    ...(b.scrollWidth > b.clientWidth + 1 ? ['вбок'] : []),
    ...[...d.querySelectorAll('button')].filter((x) => x.offsetHeight && x.offsetHeight < 43 && !x.matches('[data-small], .drawer-up, .drawer-close, .mode-sw-b, .desc-link, .tip-link')).map((x) => `${x.className} ${x.offsetHeight}`),
  ];
}, top);

/** @param {any} hero @param {any} [options] */
async function open(hero, options = PHONES[2].options) {
  const ctx = await browser.newContext({ ...options, serviceWorkers: 'block', reducedMotion: 'reduce' });
  ctx.setDefaultTimeout(8000);
  await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage(), errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=char', { timeout: 30_000 });
  await waitReady(page);
  return { ctx, page, errors };
}
/** @param {import('playwright').Page} page */
async function table(page) {
  await page.click('.hero-top .ft-gear');
  await page.click('.lr-door[data-door="table"]');
  await stands(page, 'Правила стола');
}

test('дикая магия 2024 на столе 2014: плитка, раздел, окно и дверь говорят об этом сразу; «Вернуть всё» убирает', async () => {
  for (const phone of [PHONES[0], PHONES[2]]) {
    const { ctx, page, errors } = await open(sorc(), phone.options);
    await table(page);
    assert.deepEqual(await tidy(page), []);
    assert.equal(await page.locator(`${top} [data-mode]`).count(), 0, 'основу пока не меняют: вторая появится, когда будет внесена целиком');
    await go(page, '.pk-row[data-sect="cls"]', 'Классы и подклассы');
    await page.click(`${top} .pk-fold >> nth=1`);
    const opened = await page.locator(`${top} .pk-fold[aria-expanded="true"]`).count();
    await go(page, '.ft-card[data-key="sub:wild-magic"]', 'Дикая магия');
    assert.deepEqual(await tidy(page), []);
    await page.click(`${top} [data-mode="2024"]`);
    assert.match(await page.innerText(top), /на к20 выпало 20/);
    assert.deepEqual((await house(page)).mix, { 'sub:wild-magic': '2024' });
    await back(page, 'Классы и подклассы');
    assert.match(await page.innerText(`${top} .ft-card[data-key="sub:wild-magic"]`), /2024/);
    assert.equal(await page.locator(`${top} .pk-fold[aria-expanded="true"]`).count(), opened, 'раскрытая группа так и раскрыта');
    await back(page, 'Правила стола');
    assert.match(await page.innerText(top), /Не как в основе[\s\S]*Дикая магия\s+по правилам 2024 года/);
    await page.click(`${top} .gm-foot button`);
    await page.click('.ask-box button:has-text("Вернуть"), .app-ask button:has-text("Вернуть"), button:text-is("Вернуть")');
    await page.waitForFunction((t) => !document.querySelector(t)?.textContent?.includes('Не как в основе'), top);
    assert.deepEqual(await house(page), {});
    await back(page, 'Настройки');
    assert.match(await page.innerText('.lr-door[data-door="table"]'), /Всё как в правилах 2014 года/);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('«Котёл Таши» по частям; вещи и копии вещей поштучно не показаны; «i» открывает описание', async () => {
  const { ctx, page, errors } = await open(sorc());
  await table(page);
  await go(page, '.pk-row[data-sect="books"]', 'Книги');
  assert.deepEqual(await tidy(page), []);
  await go(page, '.pk-row[data-book="tce"]', 'Котёл Таши со всякой всячиной');
  await page.click(`${top} [data-mode="no"]`);
  assert.equal((await house(page)).mix['book:tce'], 'no');
  await go(page, '.pk-row[data-part="sub"]', 'Подклассы');
  await page.click(`${top} .ft-card[data-key="sub:clockwork-soul"]`);
  assert.match(await page.innerText(`${top} .ft-card[data-key="sub:clockwork-soul"]`), /^(?![\s\S]*не берём)[\s\S]*берём/);
  await page.click(`${top} .ft-card[data-key="sub:clockwork-soul"] .tb-i`);
  await stands(page, 'Заводная душа');
  await back(page, 'Подклассы');
  await back(page, 'Котёл Таши со всякой всячиной');
  assert.match(await page.innerText(`${top} .pk-row[data-part="sub"]`), /берём 1 из/);
  await go(page, '.pk-row[data-part="item"]', 'Вещи');
  assert.equal(await page.locator(`${top} .ft-card`).count(), 0, 'вещи списком не показывают');
  await back(page, 'Котёл Таши со всякой всячиной');
  await back(page, 'Книги');
  await page.click(`${top} .pk-fold`);
  await page.fill(`${top} .fld-find input`, 'эберрон');
  await go(page, '.pk-row[data-book="erlw"]', 'Эберрон: Восстание после Последней войны');
  await go(page, '.pk-row[data-part="cf"]', 'Остальное');
  assert.equal(await page.locator(`${top} .ft-card`, { hasText: 'фонарь' }).count(), 0, 'копии вещей из инфузий тоже находят по названию');
  assert.deepEqual(errors, []);
  await ctx.close();
});

/** Слова о выборе правил в открытом окне и на листе под ним. @param {import('playwright').Page} page */
const asksYear = (page) => page.evaluate(() => [
  ...[...document.querySelectorAll('[data-modes="table"]')].map(() => 'половинки года'),
  ...(document.body.innerText.match(/На вашем столе|правил\S* 20[12]4|20[12]4 год/gi) || []),
]);

test('выбирают один раз: на листе, в бою и в описаниях о годе не спрашивают, а правила уже действуют', async () => {
  const mix = { 'sub:wild-magic': '2024', 'rule:insp': '2024', 'rule:actions': '2024', 'rule:grapple': '2024', 'rule:hide': '2024', 'rule:conditions': '2024' };
  const { ctx, page, errors } = await open(sorc({ mix }));
  await page.click('.who');
  await stands(page, 'Путь героя');
  await page.click(`${top} .pk-row:has-text("Дикая магия")`);
  await stands(page, 'Дикая магия');
  assert.match(await page.innerText(top), /20/, 'слова карточки — того года, за который сел стол');
  assert.deepEqual(await asksYear(page), [], 'описание подкласса');
  await page.click('.drawer-close');
  const at = await page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.ctx.play({ t: 'surge', how: 'd20' }).events.find((/** @type {any} */ e) => e.t === 'roll')?.wave);
  assert.equal(at, 20, 'бросок на волну идёт по правилам стола');
  await page.click('.insp-star');
  await stands(page, 'Вдохновение');
  assert.deepEqual(await asksYear(page), [], 'вдохновение');
  await page.click('.drawer-close');
  await page.click('.tab[data-tab="fight"]');
  for (const [id, n] of [['grapple', 'Захват'], ['hide', 'Засада'], ['influence', 'Влияние'], ['opportunity', 'Провоцированная атака']]) {
    await page.click('.ft-basic');
    await stands(page, 'Общие действия');
    assert.deepEqual(await asksYear(page), [], 'общие действия');
    await go(page, `[data-basic="${id}"] button`, n);
    assert.deepEqual(await asksYear(page), [], n);
    await page.click('.drawer-close');
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('экран выбора открывают только «Настройки», «Путь героя» и создание: в игру он не просится', () => {
  const ui = fileURLToPath(new URL('../../engine/ui/', import.meta.url));
  const who = readdirSync(ui, { recursive: true, encoding: 'utf8' }).map((f) => f.replaceAll('\\', '/')).filter((f) => f.endsWith('.js') && f !== 'table.js' && /from '(\.\/|\.\.\/)table\.js'/.test(readFileSync(ui + f, 'utf8')));
  assert.deepEqual(who.filter((f) => !/^create\//.test(f)).sort(), ['path.js', 'settings.js']);
});

test('новое правило просит выбрать: вопрос открывается сам, ответ уходит вместе с решением', async () => {
  const R = makeTables().of({}), L = leveler(R), sub = R.subclasses.get('berserker');
  let h = newHero('barbarian', { name: 'Торг' });
  while (h.build.lv.length < 4) h = /** @type {any} */ (apply(h, { t: 'level.up', entry: nextLevel(L, h, sub).entry }, R)).hero;
  const { ctx, page, errors } = await open(h);
  await table(page);
  await go(page, '.pk-row[data-sect="books"]', 'Книги');
  await go(page, '.pk-row[data-book="tce"]', 'Котёл Таши со всякой всячиной');
  await page.click(`${top} [data-mode="yes"]`);
  await stands(page, 'Выберите вместе с правилом');
  assert.equal(await page.locator(`${top} .btn-go, ${top} .drawer-acts button`).first().isDisabled(), true);
  await page.click(`${top} .gr-opt:not([disabled])`);
  await page.click(`${top} .drawer-acts button`);
  await stands(page, 'Котёл Таши со всякой всячиной');
  assert.equal((await house(page)).mix['book:tce'], 'yes');
  assert.equal(await page.locator(`${top} [data-mode="yes"].is-on`).count(), 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('мастерство у готового воина: один список на все уровни, под оружием его свойство, ответы ложатся каждый на свой уровень', async () => {
  const R = makeTables().of({}), L = leveler(R), sub = R.subclasses.get('champion');
  let h = newHero('fighter', { name: 'Борн' });
  while (h.build.lv.length < 5) h = /** @type {any} */ (apply(h, { t: 'level.up', entry: nextLevel(L, h, sub).entry }, R)).hero;
  const { ctx, page, errors } = await open(h);
  await table(page);
  await go(page, '.pk-row[data-sect="rule"]', 'Общие правила');
  await go(page, '.pk-row[data-key="rule:mastery"]', 'Мастерство оружия');
  await page.click(`${top} [data-mode="2024"]`);
  await stands(page, 'Выберите вместе с правилом');
  assert.match(await page.locator(`${top} .drawer-body`).innerText(), /1 и 4 уровни, выберите 4/i);
  assert.equal(await page.locator(`${top} .gr-opt[data-id="mastery-greataxe"]`).count(), 1, 'список один');
  assert.match(await page.locator(`${top} .gr-opt[data-id="mastery-greataxe"]`).innerText(), /Рассекающее/);
  for (const id of ['greataxe', 'rapier', 'maul', 'longbow']) await page.click(`${top} .gr-opt[data-id="mastery-${id}"]`);
  assert.deepEqual(await tidy(page), []);
  await page.click(`${top} .drawer-acts button`);
  await stands(page, 'Мастерство оружия');
  assert.equal((await house(page)).mix['rule:mastery'], '2024');
  const lv = await page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.build.lv.map((/** @type {any} */ x) => x.picks?.['fighter-mastery']));
  assert.deepEqual([lv[0], lv[3]], [['mastery-greataxe', 'mastery-rapier', 'mastery-maul'], 'mastery-longbow']);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('черты другого года у готового героя: «+1 к чему» числами, как на новом уровне; новый вопрос после ответа ведёт дальше на той же странице', async () => {
  const R = makeTables().of({}), L = leveler(R), sub = R.subclasses.get('champion');
  let h = newHero('fighter', { name: 'Борн' });
  while (h.build.lv.length < 6) h = /** @type {any} */ (apply(h, { t: 'level.up', entry: nextLevel(L, h, sub).entry }, R)).hero;
  h = { ...h, house: { ...h.house, opt: { ...h.house?.opt, feats: true } } };
  h.build.lv[3].picks.asi = { feat: 'sentinel' };
  Object.assign(h.build.lv[5].picks, { asi: { feat: 'magic-initiate' }, 'magic-initiate-class': 'magic-initiate-bard', 'magic-initiate-bard-cantrips': ['light', 'mending'], 'magic-initiate-bard-spell': 'sleep' });
  const lv = (/** @type {import('playwright').Page} */ page, /** @type {number} */ i) => page.evaluate((n) => /** @type {any} */ (globalThis).APP_SHEET.journal.hero.build.lv[n].picks, i);
  for (const phone of [PHONES[0], PHONES[2]]) {
    const { ctx, page, errors } = await open(h, phone.options);
    await table(page);
    await go(page, '.pk-row[data-sect="feat"]', 'Черты');
    await go(page, '.ft-card[data-key="feat:sentinel"]', 'Страж');
    await page.click(`${top} [data-mode="2024"]`);
    await stands(page, 'Выберите вместе с правилом');
    assert.match(await page.innerText(`${top} .drawer-body`), /Страж[\s\S]*4 уровень[\s\S]*\+1 к характеристике на выбор/i);
    assert.deepEqual(await tidy(page), []);
    await page.click(`${top} .lv-p1[data-ab="dex"]`);
    assert.match(await page.innerText(`${top} .lv-p1[data-ab="dex"]`), /\d+ → \d+/);
    await page.click(`${top} .drawer-acts button`);
    await stands(page, 'Страж');
    assert.deepEqual((await lv(page, 3)).asi, { feat: 'sentinel', ab: { dex: 1 } });
    await back(page, 'Черты');
    await go(page, '.ft-card[data-key="feat:magic-initiate"]', 'Посвящённый в магию');
    await page.click(`${top} [data-mode="2024"]`);
    await stands(page, 'Выберите вместе с правилом');
    await page.click(`${top} .gr-opt[data-id="magic-initiate-druid"]`);
    assert.equal(await page.innerText(`${top} .drawer-acts button`), 'Дальше');
    await page.click(`${top} .drawer-acts button`);
    assert.deepEqual(await tidy(page), []);
    for (const id of ['magic-initiate-druid-ab-wis', 'druidcraft', 'guidance', 'cure-wounds']) await page.click(`${top} .gr-opt[data-id="${id}"]`);
    assert.equal(await page.innerText(`${top} .drawer-acts button`), 'Взять');
    await page.click(`${top} .drawer-acts button`);
    await stands(page, 'Посвящённый в магию');
    const got = await lv(page, 5);
    assert.deepEqual([got['magic-initiate-class'], got['magic-initiate-druid-spell'], got['magic-initiate-bard-spell']], ['magic-initiate-druid', 'cure-wounds', 'sleep']);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('волна ждёт таблицы: правила не меняются, сказано, что закончить, половинка вернулась', async () => {
  const h = sorc();
  const { ctx, page, errors } = await open({ ...h, state: { ...h.state, surge: { table: 'wild-surge', rolls: [], due: true } } });
  await page.evaluate(() => /** @type {any} */ (document.querySelector('.hero-top .ft-gear')).click());
  await page.click('.lr-door[data-door="table"]');
  await stands(page, 'Правила стола');
  await go(page, '.pk-row[data-sect="cls"]', 'Классы и подклассы');
  await go(page, '.ft-card[data-key="sub:wild-magic"]', 'Дикая магия');
  await page.click(`${top} [data-mode="2024"]`);
  assert.match(await page.innerText(top), /сначала бросьте её по таблице/);
  assert.equal(await page.locator(`${top} [data-mode="2014"].is-on`).count(), 1);
  assert.deepEqual(await house(page), {});
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('создание: пока целиком готов один год, о правилах не спрашивают, а сказано, где их менять; начатый свой набор цел', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, serviceWorkers: 'block', reducedMotion: 'reduce' });
  ctx.setDefaultTimeout(8000);
  const page = await ctx.newPage(), errors = watchErrors(page);
  await page.goto(server.appUrl + '?make=1');
  await waitReady(page);
  assert.match(await page.innerText('.mk-head'), /Где будет ваша история\?[\s\S]*Правила 2014 года\.[\s\S]*«Настройки», «Правила стола»/);
  assert.doesNotMatch(await page.innerText('.make'), /Свой набор|Как у героя/);
  await page.click('.mk-next');
  assert.equal(await page.locator('.mk-about').count(), 0, 'сказано один раз, на первом вопросе');
  // черновик прежней версии, где набор собирали прямо в создании
  const mix = { 'sub:wild-magic': '2024', 'book:tce': 'no' };
  await page.evaluate((m) => {
    const s = JSON.parse(localStorage.getItem('app-create-draft') || '{}');
    localStorage.setItem('app-create-draft', JSON.stringify({ ...s, cur: 'camp', d: { ...s.d, desk: 'own', cls: 'sorcerer', house: { mix: m } } }));
  }, mix);
  await page.reload();
  await waitReady(page);
  assert.match(await page.innerText('.mk-about'), /уже собрали, останутся/);
  await page.click('.mk-next');
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('app-create-draft') || '{}').d.house.mix), mix);
  assert.deepEqual(errors, []);
  await ctx.close();
});
