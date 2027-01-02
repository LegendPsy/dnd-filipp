// Часть «Умения монаха» (заход 3, порция 5.9): сцены engine/ui/live/parts/monk.js и monk-paths.js, материалы monk-mats.js,
// броски monk-rolls.js, «Мастерство смерти» monk-hurt.js. Нажатия в шторке и в окне броска настоящие.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { testPart } from '../helpers/live-part.js';
import { openAt, play } from '../helpers/live.js';
import { monkHero } from '../helpers/monks.js';
import * as scenes from '../../engine/ui/live/parts/monk.js';
import * as mats from '../../engine/ui/live/parts/monk-mats.js';
import { BOOK, FORMS, GIFTS, LESS } from '../../engine/ui/live/parts/monk-rolls.js';

const HAND = 'way-of-the-open-hand', SHADOW = 'way-of-shadow', DEATH = 'way-of-the-long-death', DRUNK = 'way-of-the-drunken-master', KENSEI = 'way-of-the-kensei';
/** Плитка есть на «Бое», кубиков нет. @param {string} id @param {string} [sub] @param {any} [state] @param {any[]} [first] @returns {[string, import('../helpers/live.js').Play]} */
const use = (id, sub = HAND, state = {}, first = []) => [id, ['tile.deed', () => monkHero(sub, { state }), 'fight', first, [{ t: 'use', act: id }]]];
/** @type {[string, import('../helpers/live.js').Play][]} */
const TILES = [
  use('stillness-of-mind', HAND, {}, [{ t: 'cond.on', id: 'frightened' }]), use('empty-body'), use('wholeness-of-body', HAND, { hp: { cur: 40, temp: 0 } }),
  use('shadow-cloak', SHADOW), use('elemental-attunement', 'way-of-the-four-elements'), use('hour-of-reaping', DEATH), use('agile-parry', KENSEI), use('kenseis-shot', KENSEI),
  // «Техника пьяницы» включается сама вместе со Шквалом: сцена идёт на нажатой плитке Шквала
  ['drunken-technique', ['tile.deed', () => monkHero(DRUNK), 'fight', [{ t: 'fight.start' }, { t: 'turn.start' }, { t: 'attack', with: 'unarmed', mode: 'hit' }], [{ t: 'use', act: 'flurry-of-blows' }]]],
];
/** Этих плиток на «Бое» нет, их нажимают в правой шторке. @type {[string, string][]} */
const PRESS = [['stunning-strike', HAND], ['quivering-palm', HAND], ['redirect-attack', DRUNK], ['step-of-the-wind-disengage', HAND], ['drunkards-luck', DRUNK]];
/** Отдельная проверка ниже: сцена идёт после первого удара. */
const APART = ['flurry-of-blows'];

testPart({ name: 'умения монаха', mats, jobs: 4, scenes: { WAYS: Object.fromEntries(TILES.map(([id]) => [id, scenes.WAYS[id]])) }, uses: TILES });

test('умения монаха: каждая сцена где-нибудь проверена', () => {
  assert.deepEqual([...TILES.map((x) => x[0]), ...PRESS.map((x) => x[0]), ...APART].sort(), Object.keys(scenes.WAYS).sort());
});
test('умения монаха: у каждого броска своя форма', () => {
  const own = Object.values(BOOK).map(([form]) => form);
  assert.deepEqual(own.filter((f) => !FORMS[f]), []);
  assert.deepEqual(own.toSorted(), Object.keys(FORMS).toSorted());
  assert.deepEqual([...LESS, ...Object.keys(GIFTS), ...Object.keys(scenes.GUARDS)], ['deflect-missiles', 'focused-aim', 'slow-fall']);
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @typedef {import('playwright').Page} Page */
const PHONE = {}, DESK = { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false };
const BOTH = /** @type {[string, any][]} */ ([['телефоне', PHONE], ['компьютере', DESK]]);
/** Кнопка верхнего окна: бросок и описание лежат над шторкой и листом. @param {Page} page @param {string} re */
async function tap(page, re) {
  const has = { hasText: new RegExp(re) }, top = page.locator(':is(.r3-card, .drawer-layer) :is(button, .ft-card):visible').filter(has), any = page.locator(':is(button, .ft-card):visible').filter(has);
  await any.first().waitFor();
  await ((await top.count()) ? top : any).last().click();
}
/** Лист, где кубик не ложится на 20 или 1. @param {any} hero @param {any} [o] */
async function open(hero, o) {
  const x = await openAt(browser, server, hero, 'fight', o);
  await x.page.evaluate(() => { let k = 0; const real = crypto.getRandomValues.bind(crypto); crypto.getRandomValues = (/** @type {any} */ a) => { if (!(a instanceof Uint32Array) || a.length !== 1) return real(a); a[0] = 10 + (k++ % 7); return a; }; });
  return x;
}
/** Сцена нажатого дела началась и кончилась сама. @param {Page} page @param {string} say */
async function plays(page, say) {
  await page.waitForSelector('[data-live-panel], [data-live]:not([data-live^="over."])', { state: 'attached', timeout: 9000 }).catch(() => assert.fail(`${say}: своей сцены нет`));
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 7000 }).catch(() => assert.fail(`${say}: нажали, а эффект молчит`));
  await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 9000 });
}
/** Плитка в правой шторке. @param {Page} page @param {string} id */
async function drawer(page, id) {
  await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
  const tile = page.locator(`.mg-layer .ft-card[data-act="${id}"]:visible`).first();
  await tile.waitFor(); await tile.evaluate((n) => n.scrollIntoView({ block: 'center' })); await page.waitForTimeout(400); await tile.click();
}

for (const [say, o] of BOTH) test(`умения монаха: нажатые в правой шторке играют на ${say}`, async () => {
  for (const [id, sub] of PRESS) {
    const { ctx, page, errors } = await open(monkHero(sub), o);
    await drawer(page, id); await tap(page, '^(Использовать|Начать)'); await plays(page, id);
    assert.deepEqual(errors, [], id); await ctx.close();
  }
});

for (const [say, o] of BOTH) test(`умения монаха: шквал играет после первого удара, и промах его не отменяет, на ${say}`, async () => {
  for (const end of ['^Попал', '^Мимо']) {
    const { ctx, page, errors } = await open(monkHero(HAND), o);
    await drawer(page, 'flurry-of-blows');
    for (const k of ['^К удару', '^Удар без оружия', '^Бросить', end, ...(end === '^Попал' ? ['^Бросить'] : []), '^Готово']) await tap(page, k);
    await plays(page, `шквал, ${end}`); assert.deepEqual(errors, [], end); await ctx.close();
  }
});

/** Бросок рисует своё и не роняет страницу: дело, путь, состояние, нажатия. @type {[string, string, any, any[]][]} */
const ROLLS = [
  ['quickened-healing', HAND, { hp: { cur: 40, temp: 0 } }, [{ t: 'use', act: 'quickened-healing' }]],
  ['quivering-palm-end', HAND, {}, [{ t: 'use', act: 'quivering-palm' }, { t: 'use', act: 'quivering-palm-end' }]],
  ['touch-of-the-long-death', DEATH, {}, [{ t: 'use', act: 'touch-of-the-long-death', opts: { n: 5 } }]],
];
/** @param {Page} page @param {string} say */
const paints = (page, say) => page.locator('.r2-fx').first().waitFor({ state: 'attached', timeout: 7000 }).catch(() => assert.fail(`${say}: рисунка броска нет`));
test('умения монаха: лечение, струны и тление рисуют в броске', async () => {
  for (const [id, sub, state, cmds] of ROLLS) {
    const { ctx, page, errors } = await open(monkHero(sub, { state }), PHONE);
    if (cmds.length > 1) { await play(page, cmds.slice(0, -1)); await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 9000 }); }
    await play(page, cmds.slice(-1)); await tap(page, '^Бросить'); await paints(page, id); await tap(page, '^Готово');
    assert.deepEqual(errors, [], id); await ctx.close();
  }
});
test('умения монаха: брошенный снаряд, ловкий удар и фокусировка рисуют в броске', async () => {
  for (const [id, sub, keys] of /** @type {[string, string, string[]][]} */ ([
    ['deflect-missiles-throw', HAND, ['^Бросить', '^Попал']], ['deft-strike', KENSEI, ['^Длинный меч', '^Бросить', '^Попал', '^Ловкий удар', '^Применить', '^Бросить']],
    ['focused-aim', HAND, ['^Удар без оружия', '^Бросить', '^Мимо', '^Фокусировка', '^Применить']],
  ])) {
    const { ctx, page, errors } = await open(monkHero(sub), PHONE);
    await play(page, [{ t: 'fight.start' }, ...(id === 'deflect-missiles-throw' ? [] : [{ t: 'turn.start' }])]);
    // бросить обратно можно только пойманное: снаряд летел, и отражение сбило урон до нуля
    if (id === 'deflect-missiles-throw') {
      await play(page, [{ t: 'hp.damage', n: 5, type: 'pierce', dodge: true, by: 'deflect-missiles' }]);
      await tap(page, '^Бросить'); await tap(page, '^Готово'); await page.locator('.r2-layer.is-open').waitFor({ state: 'detached' });
      await drawer(page, id);
    }
    for (const k of keys) await tap(page, k).catch((e) => assert.fail(`${id}, «${k}»: ${String(e.message).split('\n')[0]}`));
    await paints(page, id); await page.waitForTimeout(1500); assert.deepEqual(errors, [], id); await ctx.close();
  }
});

test('умения монаха: мастерство смерти ставит один хит, а обычный удар остаётся раной', async () => {
  for (const [n, fx, left] of /** @type {[number, string, number][]} */ ([[9, 'body.mastery', 1], [2, 'body.hurt', 3]])) {
    const { ctx, page, errors } = await open(monkHero(DEATH, { state: { hp: { cur: 5, temp: 0 } } }), PHONE);
    assert.equal(await play(page, [{ t: 'hp.damage', n, type: 'slash', crit: false, spell: false }]), fx);
    await plays(page, fx);
    assert.match(await page.locator('.hp-bar').first().innerText(), new RegExp(`(^|\\D)${left}\\s*/`));
    assert.deepEqual(errors, []); await ctx.close();
  }
});
