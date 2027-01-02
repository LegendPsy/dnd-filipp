// Часть «Черты» (порция 6.4): сцены engine/ui/live/parts/feats.js, у полосы хитов feats-hurt.js, материалы feats-mats.js, броски feats-rolls.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { testPart } from '../helpers/live-part.js';
import { openAt, past, play } from '../helpers/live.js';
import { onFight } from '../helpers/item-hero.js';
import { WHO } from '../helpers/feat-heroes.js';
import * as scenes from '../../engine/ui/live/parts/feats.js';
import * as mats from '../../engine/ui/live/parts/feats-mats.js';
import { BOOK, DEEDS, FORMS, LESS } from '../../engine/ui/live/parts/feats-rolls.js';

/** @param {string} act @param {any} [opts] */
const use = (act, opts) => ({ t: 'use', act, ...(opts ? { opts } : {}) });
/** Дело без кубиков, плитка на «Бое»: дело, выбор в нём, что было до. @type {[string, any?, any[]?][]} */
const NOW = [
  ['chef-treat', { self: true }, [use('chef-treats')]], ['poisoner-coat', undefined, [use('poisoner-brew')]], ['telekinetic-shove'], ['chromatic-infusion', { type: 'cold' }],
  ['mascot-swap'], ['maelstrom-aura'], ['precise-strike-aim'], ['portal-sense'], ['portal-cracker'],
];
/** Те же дела, но живут в правой шторке: на «Бой» их приложение не ставит. */
const DRAWER = ['chef-treats', 'poisoner-brew', 'protective-wings', 'bulwark', 'demoralizing-strike', 'chaotic-flare-4', 'second-chance'];
/** Вспышка уже выпала: ветра можно звать. */
const windy = () => { const h = WHO['chaotic-flare'](); h.state.act = [{ id: 'chaotic-flare', src: 'act', left: 'next-turn-end', opts: { rows: ['chaotic-flare-4'], r: 0 } }]; return h; };
const heroOf = (/** @type {string} */ id) => (id === 'chaotic-flare-4' ? windy() : WHO[id]());

testPart({
  name: 'черты', mats, jobs: 4, scenes: { WAYS: Object.fromEntries(NOW.map(([id]) => [id, scenes.WAYS[id]])) },
  uses: NOW.map(([id, opts, set = []]) => [id, ['tile.deed', () => onFight(past(WHO[id](), set, id), id), 'fight', [], [use(id, opts)]]]),
});

/** Рисунки у кубиков: чей рисунок, герой, что было до, что нажать: «>имя» плитка в правой шторке, «^слово» кнопка сверху, или команда. @type {[string, string, any[], any[]][]} */
const AT_DICE = [
  ['feats-meal', 'chef-meal', [{ t: 'rest.short' }], ['>chef-meal', '^Выбрать, на кого', '^Только другие', '^Готово']], ['feats-gems', 'telekinetic-reprisal', [], ['>telekinetic-reprisal', '^Бросить', '^Готово']],
  ['feats-surge', 'aberrant-surge', [], ['>aberrant-surge', '^Бросить', '^Готово']], ['feats-ignite', 'searing-ignition', [], ['>searing-ignition', '^Бросить', '^Готово']],
  ['feats-rime', 'frigid-retaliation', [], ['>frigid-retaliation', '^Бросить', '^Готово']], ['feats-boulder', 'stone-throw', [], ['^Чуткость', '^Бросить', '^Попал', '^Готово']],
  ['feats-order', 'commanding-rally', [], ['>commanding-rally', '^Бросить', '^Готово']], ['feats-rose', 'bolstering-rally', [], ['>bolstering-rally', '^Выбрать, на кого', '^Другому', '^Готово']],
  ['feats-lifeblood', 'life-channel', [], [use('life-channel', { n: 3 }), '^Бросить', '^Готово']],
  ['feats-thrust', 'precise-strike-hit', [use('precise-strike-aim')], ['^Длинный меч', '^Бросить', '^Попал', '^Точный удар', '^Применить', '^Бросить', '^Готово']],
  ['feats-stasis', 'stasis-strike', [], ['^Длинный меч', '^Бросить', '^Попал', '^Сделать', '^Готово']], ['feats-avarice', 'grasp-of-avarice', [], ['^Длинный меч', '^Бросить', '^Попал', '^Сделать', '^Готово']],
  ...Object.entries({ cloud: 'Облачный', fire: 'Огненный', frost: 'Ледяной', hill: 'Холмовой', stone: 'Каменный', storm: 'Штормовой' }).map(([k, n]) => /** @type {[string, string, any[], any[]]} */ (['feats-giant', `giant-strike-${k}-use`, [], ['^Длинный меч', '^Бросить', '^Попал', `^${n} удар`, '^Применить', '^Бросить', '^Готово']])),
  ['protective-ward', 'protective-ward', [], [use('protective-ward', { slot: 2 }), '^Бросить', '^Готово']], ['soothe-pain', 'soothe-pain', [], ['>soothe-pain', '^Бросить', '^Готово']],
];

test('черты: каждая сцена где-нибудь проверена, у каждого броска своя форма', () => {
  assert.deepEqual([...NOW.map((x) => x[0]), ...DRAWER, 'chaotic-flare'].sort(), Object.keys(scenes.WAYS).sort());
  assert.deepEqual([...new Set(Object.values(BOOK).map(([f]) => f))].sort(), Object.keys(FORMS).sort());
  assert.deepEqual(LESS, Object.keys(DEEDS));
  assert.deepEqual([...new Set(AT_DICE.map((x) => x[0]))].sort(), [...Object.keys(FORMS), ...LESS].sort());
  assert.deepEqual(Object.keys(scenes.GUARDS), ['reactive-resistance', 'cloudy-escape']);
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @typedef {import('playwright').Page} Page */
const PHONE = {}, DESK = { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false };
const SCREENS = /** @type {[string, any][]} */ ([['телефоне', PHONE], ['компьютере', DESK]]);
/** Кнопка верхнего окна: бросок и описание лежат над шторкой и листом. @param {Page} page @param {string} re @param {string} say */
async function tap(page, re, say) {
  const has = { hasText: new RegExp(re) }, top = page.locator(':is(.r3-card, .drawer-layer) :is(button, .ft-card):visible').filter(has), any = page.locator(':is(button, .ft-card):visible').filter(has);
  await any.first().waitFor({ timeout: 9000 }).catch(() => assert.fail(`${say}: нет кнопки ${re}`));
  await ((await top.count()) ? top : any).last().click();
}
/** Плитка в правой шторке. @param {Page} page @param {string} id */
async function side(page, id) {
  await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
  const tile = page.locator(`.mg-layer .ft-card[data-act="${id}"]:visible`).first();
  await tile.waitFor(); await tile.evaluate((n) => n.scrollIntoView({ block: 'center' })); await page.waitForTimeout(400); await tile.click();
}
/** Лист, где к20 не ложится на 20 и 1. @param {any} hero @param {any} [o] */
async function open(hero, o) {
  const x = await openAt(browser, server, hero, 'fight', o);
  await x.page.evaluate(() => { let k = 0; const real = crypto.getRandomValues.bind(crypto); crypto.getRandomValues = (/** @type {any} */ a) => { if (!(a instanceof Uint32Array) || a.length !== 1) return real(a); a[0] = 10 + (k++ % 7); return a; }; });
  return x;
}
/** Сцена нажатого дела началась и кончилась сама. @param {Page} page @param {string} say */
async function plays(page, say) {
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 7000 }).catch(() => assert.fail(`${say}: нажали, а эффект молчит`));
  await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 9000 });
}

for (const [say, o] of SCREENS) test(`черты: дела из правой шторки играют на ${say}`, async () => {
  await Promise.all([0, 1].map(async (j) => {
    for (const id of DRAWER.filter((_, i) => i % 2 === j)) {
      const { ctx, page, errors } = await open(heroOf(id), o);
      await side(page, id); await tap(page, '^Использовать', id); await plays(page, id);
      assert.deepEqual(errors, [], id); await ctx.close();
    }
  }));
});

test('черты: вспышка хаоса и взлом портала играют на плитке после своего броска', async () => {
  for (const [id, ...keys] of [['chaotic-flare', '^Бросить', '^Готово'], ['portal-cracker', '^Магия', '^Бросить', '^Готово']]) {
    const { ctx, page, errors } = await open(onFight(WHO[id](), id), PHONE);
    await page.locator(`.sheet-pane .ft-card[data-act="${id}"]:visible`).first().click();
    for (const k of keys) await tap(page, k, id);
    await plays(page, id); assert.deepEqual(errors, [], id); await ctx.close();
  }
});

test('черты: реакция у полосы хитов режет урон вдвое, рисует и не оставляет следов', async () => {
  for (const [id, type] of [['reactive-resistance', 'fire'], ['reactive-resistance', 'cold'], ['cloudy-escape', 'slash']]) {
    const { ctx, page, errors } = await open(WHO[id](), type === 'cold' ? DESK : PHONE);
    assert.equal(await play(page, [{ t: 'hp.damage', n: 14, type, dodge: true, by: id }]), 'body.hurt', id);
    await plays(page, id); assert.deepEqual(errors, [], id); await ctx.close();
  }
});

for (let part = 0; part < 3; part++) test(`черты: у кубиков играет свой рисунок (${part + 1} из 3)`, async () => {
  await Promise.all([0, 1].map(async (j) => {
    for (const [form, id, set, keys] of AT_DICE.filter((_, i) => i % 3 === part).filter((_, i) => i % 2 === j)) {
      const { ctx, page, errors } = await open(past(WHO[id](), set, id), part === 1 ? DESK : PHONE);
      await page.evaluate(async () => {
        const at = (/** @type {string} */ f) => import(new URL(`../../engine/ui/live/parts/${f}`, location.href).href), a = await at('rolls.js'), b = await at('feats-rolls.js');
        const seen = /** @type {any} */ (window).SEEN = /** @type {string[]} */ ([]);
        for (const t of [a.PART_FORMS, b.DEEDS]) for (const k of Object.keys(t)) { const f = t[k]; t[k] = (/** @type {any[]} */ ...x) => { seen.push(k); return f(...x); }; }
      });
      for (const k of keys) { if (typeof k !== 'string') await play(page, [k]).catch(() => ''); else if (k[0] === '>') await side(page, k.slice(1)); else { if (k === '^Готово') await page.waitForFunction(() => /** @type {any} */ (window).SEEN.length, null, { timeout: 7000 }).catch(() => {}); await tap(page, k, id); } }
      const seen = await page.evaluate(() => /** @type {any} */ (window).SEEN);
      assert.ok(seen.includes(form), `${id}: сыграло ${seen.join(', ') || 'ничего'}`); assert.deepEqual(errors, [], id); await ctx.close();
    }
  }));
});
