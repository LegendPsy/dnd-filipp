// «ПРАВИЛА СТОЛА» («Настройки», ui/table.js) и первый вопрос создания героя.
//  — год вещи меняется на её странице и на обычной карточке, и об этом сразу говорят плитка, раздел, окно и дверь;
//  — книгу берут всю, по частям или не берут; вещи и копии вещей поштучно не показываются (закон «Находка»);
//  — начатый бросок или уровень сначала заканчивают; отказ написан рядом с выбором, а выбор возвращается на место;
//  — новый герой берёт правила «как у героя …», свой набор собирают в том же окне;
//  — слова целые, вбок ничего не уезжает, нажимаемое не меньше 44; «Назад» не закрывает раскрытое.
// Сам сборщик — tests/rules/table.test.js, команда ядра — tests/core/table.test.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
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

test('выбор стоит и на обычной карточке вещи, слова меняются вместе с ним; у части вещи — строка, которая ведёт к ней', async () => {
  const { ctx, page, errors } = await open(sorc());
  await page.click('.who');
  await stands(page, 'Путь героя');
  await page.click(`${top} .pk-row:has-text("Дикая магия")`);
  await stands(page, 'Дикая магия');
  const was = await page.innerText(top);
  await page.click(`${top} [data-modes="table"] [data-mode="2024"]`);
  assert.notEqual(await page.innerText(top), was);
  await page.click('.drawer-close');
  const at = await page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.ctx.play({ t: 'surge', how: 'd20' }).events.find((/** @type {any} */ e) => e.t === 'roll')?.wave);
  assert.equal(at, 20, 'следующий же бросок на волну идёт по новым правилам');
  await page.click('.insp-star');
  await stands(page, 'Вдохновение');
  await page.click(`${top} .tb-row`);
  await page.click(`${top} [data-modes="table"] [data-mode="2024"]`);
  assert.deepEqual((await house(page)).mix, { 'sub:wild-magic': '2024', 'rule:insp': '2024' });
  assert.deepEqual(errors, []);
  await ctx.close();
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

test('создание: первый вопрос о правилах; «как у героя» берёт весь стол, «свой набор» собирают в окне', async () => {
  const ctx = await browser.newContext({ ...PHONES[0].options, serviceWorkers: 'block', reducedMotion: 'reduce' });
  ctx.setDefaultTimeout(8000);
  const page = await ctx.newPage(), errors = watchErrors(page);
  await page.goto(server.appUrl + '?make=1');
  await waitReady(page);
  assert.match(await page.innerText('.mk-head'), /По каким правилам играет ваша компания\?/);
  assert.match(await page.innerText('.mk-opt.is-on'), /Правила 2014 года/, 'героев ещё нет: ответ уже стоит');
  const hero = { ...sorc({ opt: { feats: true }, mix: { 'sub:wild-magic': '2024', 'book:tce': 'no' } }), id: 'old' };
  await page.evaluate(async (h) => {
    localStorage.clear();
    const m = await import(new URL('engine/store/local.js', location.href).href);
    m.writeLocal(localStorage, h.id, { hero: h, past: [], rev: 0, dirty: false, at: 1 });
  }, hero);
  await page.reload();
  await waitReady(page);
  const draft = () => page.evaluate(() => JSON.parse(localStorage.getItem('app-create-draft') || '{}').d);
  assert.equal(await page.locator('.mk-opt.is-on').count(), 0);
  assert.match(await page.innerText('.mk-opt[data-id="hero:old"]'), /Как у героя «Искра»[\s\S]*2 исключения\. Домашние правила: черты/);
  await page.click('.mk-opt[data-id="hero:old"]');
  assert.deepEqual((await draft()).house, hero.house);
  await page.click('.mk-opt[data-id="own"]');
  await stands(page, 'Правила стола');
  await go(page, '.pk-row[data-sect="feat"]', 'Черты');
  await go(page, '.ft-card[data-key="feat:lucky"]', 'Везунчик');
  await page.click(`${top} [data-mode="2024"]`);
  await back(page, 'Черты');
  await back(page, 'Правила стола');
  await page.click(`${top} .drawer-acts button:has-text("Готово")`);
  assert.match(await page.innerText('.mk-opt.is-on'), /Свой набор[\s\S]*3 исключения/);
  assert.equal((await draft()).house.mix['feat:lucky'], '2024');
  await page.click('.mk-opt[data-id="book"]');
  assert.deepEqual((await draft()).house, {});
  assert.deepEqual(errors, []);
  await ctx.close();
});
