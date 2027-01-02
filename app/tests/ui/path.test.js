// «Путь героя» (engine/ui/path.js): карточка по нажатию на имя героя.
//  1. Лестница: все прожитые уровни сверху вниз, у каждого — что дал и что выбрали; ступень открывается целиком.
//  2. Дальше и назад: «Взять» открывает окно уровня, «Отменить» — вторым нажатием, «Оставить» — передумал.
//     Отменённый уровень не пропадает: окно уровня открывается с прежними выборами. Закрыл окно, не взяв, — снова «Путь героя».
//  3. К правилам стола ведёт строка, домашние правила включаются там, и лист их слушается.
//  4. 20 уровень, два класса, узкий телефон: всё влезло, под палец, ничего не наезжает.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { levelAt, walkLevel, lookAt } from '../helpers/level.js';
import { walk } from '../rules/helpers.js';
import { rules2014 } from '../../rules/2014/index.js';
import { leveler } from '../../engine/create/levelup.js';
import { prepPlan } from '../../engine/create/prep.js';
import { C, grownHero } from '../helpers/new-hero.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
const bundle = rules2014();

before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

/** Герой подкласса на уровне lvl. @param {string} cls @param {string} sub @param {number} lvl */
function heroAt(cls, sub, lvl) {
  /** @type {any} */
  let h = null;
  walk(sub, bundle, (l, x) => { if (l === lvl) h = structuredClone(x); }, cls);
  h.who = { name: 'Проба' };
  return h;
}

/** Стенд с этим героем и открытым «Путём». @param {any} hero @param {{w?: number, h?: number, calm?: boolean}} [o] calm: false — с движением */
async function path(hero, o = {}) {
  const ctx = await browser.newContext({ viewport: { width: o.w || 390, height: o.h || 760 }, hasTouch: true, isMobile: true, reducedMotion: o.calm === false ? 'no-preference' : 'reduce' });
  ctx.setDefaultTimeout(6000);
  if (hero) await ctx.addInitScript((h) => { /** @type {any} */ (globalThis).APP_STAND_HERO = h; }, hero);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(server.appUrl + 'stand/sheet/?tab=char');
  assert.equal(await waitReady(page), '1');
  await page.locator('.hero-top .who-name').click();
  await page.locator('.drawer-title', { hasText: 'Путь героя' }).waitFor();
  await page.waitForTimeout(300);
  return { ctx, page, errors };
}
/** @param {import('playwright').Page} page @returns {Promise<any>} */
const heroNow = (page) => page.evaluate(() => /** @type {any} */ (globalThis).APP_SHEET.journal.hero);

test('лестница: ступени сверху вниз, что дала и что выбрали; ступень открывается, «Назад» возвращает', async () => {
  const { ctx, page, errors } = await path(null);
  const rows = page.locator('.pt-row');
  assert.equal(await rows.count(), 5);
  assert.deepEqual(await rows.evaluateAll((xs) => xs.map((x) => Number(/** @type {HTMLElement} */ (x).dataset.lvl))), [5, 4, 3, 2, 1], 'нынешний уровень сверху');
  assert.match(await rows.first().getAttribute('class') || '', /is-now/);
  // кто герой: раса, класс, подкласс (в шапке их больше нет); раса открывается описанием
  const who = page.locator('.drawer .pk-rows').first();
  assert.match(await who.innerText(), /^Тифлинг\s+Раса[\s\S]*Чародей\s+5 уровень/);
  await who.locator('.pk-row').first().click();
  await page.locator('.drawer-title', { hasText: 'Тифлинг' }).waitFor();
  await page.locator('.drawer [aria-label^="Назад"]').first().click();
  await page.locator('.drawer-title', { hasText: 'Путь героя' }).waitFor();
  assert.doesNotMatch(await page.locator('.drawer').innerText(), /undefined|NaN|\[object|[a-z]+-[a-z]+/, 'внутренних имён на экране нет');
  await page.screenshot({ path: join(OUT_DIR, 'path-1.png') });
  await page.locator('.pt-row[data-lvl="3"]').click();
  await page.locator('.drawer-title', { hasText: '3 уровень' }).waitFor();
  assert.match(await page.locator('.drawer').innerText(), /Хиты/);
  // выбранное тогда стоит плиткой и открывается описанием
  await page.locator('.drawer .ft-card').first().click();
  await page.waitForTimeout(350);
  await page.locator('.drawer-back, .drawer [aria-label^="Назад"]').first().click();
  await page.locator('.drawer-title', { hasText: '3 уровень' }).waitFor();
  await page.locator('.drawer-back, .drawer [aria-label^="Назад"]').first().click();
  await page.locator('.drawer-title', { hasText: 'Путь героя' }).waitFor();
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('назад и снова вперёд: отмена вторым нажатием, «Оставить» — передумал, прежние выборы стоят', async () => {
  const { ctx, page, errors } = await path(null);
  const last = (await heroNow(page)).build.lv[4];
  const down = page.locator('.pt-down'), no = page.locator('.ask-no'), yes = page.locator('.ask-yes'), go = page.locator('.pt-acts .lv-go');
  await down.click();
  assert.match(await page.locator('.app-notice').innerText(), /Отменить 5 уровень\?/);
  assert.equal((await heroNow(page)).build.lv.length, 5, 'первое нажатие ещё ничего не меняет');
  await no.click();
  await page.locator('.app-notice').waitFor({ state: 'detached' });
  assert.equal((await heroNow(page)).build.lv.length, 5, '«Оставить» ничего не меняет');
  await down.click();
  await yes.click();
  await page.locator('.pt-note').waitFor();
  assert.match(await page.locator('.pt-note').innerText(), /5 уровень отменён\. Ваши выборы сохранены/);
  assert.equal((await heroNow(page)).build.lv.length, 4);
  assert.equal(await page.locator('.pt-row').count(), 4);
  await go.click();
  await page.locator('.lv-layer.is-open').waitFor();
  assert.equal((await levelAt(page)).wait, false, 'выборы отменённого уровня стоят');
  assert.equal((await walkLevel(page)).no, '');
  assert.deepEqual((await heroNow(page)).build.lv[4], last, 'уровень вернулся точь-в-точь');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('отменил три уровня подряд: каждый берётся снова с прежними выборами (ПГ-7)', async () => {
  const hero = grownHero(leveler(C.rules), /** @type {any} */ (C.rules.subclasses.get('school-of-evocation')), 7);
  const { ctx, page, errors } = await path(hero);
  for (let n = 7; n > 4; n--) {
    await page.locator('.pt-down').click();
    await page.locator('.ask-yes').click();
    await page.locator('.pt-note', { hasText: `${n} уровень отменён` }).waitFor();
  }
  assert.equal((await heroNow(page)).build.lv.length, 4);
  // начал править 5 уровень и закрыл: 6 и 7 от этого не теряются
  await page.locator('.pt-acts .lv-go').click();
  await page.locator('.lv-layer.is-open .lv-page').waitFor();
  await page.locator('.lv-x').click();
  await page.locator('.lv-layer').waitFor({ state: 'hidden' });
  for (let n = 5; n <= 7; n++) {
    await page.locator('.pt-acts .lv-go').click();
    await page.locator('.lv-layer.is-open .lv-page').waitFor();
    assert.equal((await walkLevel(page)).no, '');
    assert.deepEqual((await heroNow(page)).build.lv[n - 1], hero.build.lv[n - 1], `${n} уровень вернулся точь-в-точь`);
    if (n < 7) { await page.locator('.hero-top .who-name').click(); await page.locator('.drawer-title', { hasText: 'Путь героя' }).waitFor(); }
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('подготовил заклинания до отказа: уровень всё равно отменяется, карточка говорит, что вернётся с ним, и оно возвращается', async () => {
  const hero = grownHero(leveler(C.rules), /** @type {any} */ (C.rules.subclasses.get('life-domain')), 5);
  const plan = prepPlan(hero, C.rules)[0];
  hero.state.prep = { cleric: plan.options.slice(-plan.max).map((x) => x.id) };
  const { ctx, page, errors } = await path(hero);
  await page.locator('.pt-down').click();
  await page.locator('.ask-yes').click();
  await page.locator('.pt-note').waitFor();
  assert.match(await page.locator('.pt-note').innerText(), /5 уровень отменён\. .*С ним вернётся и то, на что сейчас не хватает уровня: подготовленные заклинания/s);
  const less = await heroNow(page);
  assert.equal(less.build.lv.length, 4);
  assert.ok(less.state.prep.cleric.length < plan.max, 'лишнее отложено');
  await page.locator('.pt-acts .lv-go').click();
  await page.locator('.lv-layer.is-open').waitFor();
  assert.equal((await walkLevel(page)).no, '');
  assert.deepEqual((await heroNow(page)).state.prep, hero.state.prep, 'подготовленное вернулось');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('окно уровня, открытое отсюда, закрывается сюда же; начатое помнится', async () => {
  for (const calm of [true, false]) {
    const { ctx, page, errors } = await path(null, { calm });
    await page.locator('.pt-acts .lv-go').click();
    await page.locator('.lv-layer.is-open .lv-page').waitFor();
    await page.locator('.drawer').waitFor({ state: 'detached' }); // под окном карточки нет
    await page.locator('.lv-two .ft-card').first().click();
    await page.waitForTimeout(calm ? 50 : 500);
    await page.locator('.lv-x').click();
    await page.locator('.lv-layer').waitFor({ state: 'hidden' });
    await page.locator('.drawer-title', { hasText: 'Путь героя' }).waitFor();
    assert.equal(await page.locator('.lv-rim, .lv-face').count(), 0);
    await page.locator('.pt-acts .lv-go').click();
    await page.locator('.lv-layer.is-open .lv-page').waitFor();
    assert.equal(await page.locator('.lv-two .ft-card.is-on').count(), 1, 'хиты уже выбраны');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('домашние правила: строка включает и выключает правило, окно уровня его слушается', async () => {
  const { ctx, page, errors } = await path(null);
  await page.locator('[data-rules]').click();
  await page.locator('.pk-row[data-sect="house"]').click();
  await page.locator('.drawer.is-in:not(.is-behind) .drawer-title', { hasText: 'Домашние правила' }).waitFor();
  assert.ok(await page.locator('.gr-rule').count() >= 5);
  const avg = page.locator('.gr-rule[data-rule="hp_avg"]');
  assert.match(await avg.innerText(), /выключено/);
  await avg.click();
  assert.match(await avg.innerText(), /включено/);
  assert.equal((await heroNow(page)).house.rules.hp_avg, true);
  const top = '.drawer.is-in:not(.is-behind)';
  await page.locator(`${top} .drawer-up`).click();
  assert.match(await page.locator(`${top} .pk-row[data-sect="house"]`).innerText(), /Включено:.*хиты только средние/);
  await page.locator(`${top} .drawer-up`).click();
  await page.locator('.pt-acts .lv-go').click();
  await page.locator('.lv-layer.is-open').waitFor();
  // бросать нельзя: хиты уже стоят, выбирать нечего
  const at = await levelAt(page);
  assert.equal(at.kind, 'new');
  assert.equal(at.wait, false);
  assert.match(await page.locator('.lv-hp').innerText(), /→/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('20 уровень, два класса, узкий телефон: всё влезло и нажимается', async () => {
  const two = heroAt('fighter', 'battle-master', 5);
  const wl = heroAt('warlock', 'fiend', 3);
  two.build.lv.push(...wl.build.lv.map((/** @type {any} */ e) => ({ ...e, hp: e.hp === 'max' ? 'avg' : e.hp })));
  two.house = { ...two.house, opt: { ...two.house?.opt, multi: true } };
  Object.assign(two.build.base, { str: 15, cha: 15 });
  for (const [name, hero, w, h] of /** @type {Array<[string, any, number, number]>} */ ([
    ['маг 20 уровня', heroAt('wizard', 'school-of-evocation', 20), 390, 760],
    ['воин и колдун', two, 360, 740],
    ['монах, узкий телефон', heroAt('monk', 'way-of-the-open-hand', 11), 320, 568],
  ])) {
    const { ctx, page, errors } = await path(hero, { w, h });
    const n = hero.build.lv.length;
    assert.equal(await page.locator('.pt-row').count(), n, name);
    assert.equal(await page.locator('.pt-acts .lv-go').count(), n < 20 ? 1 : 0, name);
    if (name === 'воин и колдун') assert.match(await page.locator('.pt-row[data-lvl="6"]').innerText(), /Колдун, 1 уровень/);
    assert.deepEqual(await lookAt(page, '.drawer-body'), [], name);
    // обе кнопки в нижней полосе карточки: видны, какой бы длинной ни была лестница, и не выходят за её края
    const line = await page.locator('.pt-acts > .go:visible').evaluateAll((xs) => xs.map((x) => {
      const r = x.getBoundingClientRect(), c = /** @type {Element} */ (x.closest('.drawer')).getBoundingClientRect();
      return { t: /** @type {HTMLElement} */ (x).innerText, over: x.scrollWidth - x.clientWidth, seen: !!x.closest('.drawer-acts') && r.left >= c.left && r.right <= c.right && r.bottom <= c.bottom };
    }));
    assert.equal(line.length, n < 20 ? 2 : 1, name);
    for (const x of line) {
      assert.ok(x.over <= 0, `${name}: «${x.t}» не влезло`);
      assert.ok(x.seen, `${name}: «${x.t}» не на виду`);
    }
    for (const at of [n, Math.ceil(n / 2), 1]) {
      await page.locator(`.pt-row[data-lvl="${at}"]`).click();
      await page.locator('.drawer-title', { hasText: `${at} уровень` }).waitFor();
      await page.waitForTimeout(250);
      assert.deepEqual(await lookAt(page, '.drawer-body'), [], `${name}: ступень ${at}`);
      await page.locator('.drawer-back, .drawer [aria-label^="Назад"]').first().click();
      await page.locator('.drawer-title', { hasText: 'Путь героя' }).waitFor();
    }
    assert.deepEqual(errors, [], name);
    await ctx.close();
  }
});
