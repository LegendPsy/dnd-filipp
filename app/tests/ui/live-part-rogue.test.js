// Часть «Умения плута» (заход 1, порция 3.8): сцены engine/ui/live/parts/rogue.js, материалы rogue-mats.js, броски rogue-rolls.js,
// уклонение rogue-hurt.js. Нажатия настоящие: проверка, кубик, удар и правая шторка ждут друг друга, и рвалось именно там.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { testPart } from '../helpers/live-part.js';
import { openAt, play } from '../helpers/live.js';
import { rogueHero } from '../helpers/rogues.js';
import * as scenes from '../../engine/ui/live/parts/rogue.js';
import * as mats from '../../engine/ui/live/parts/rogue-mats.js';
import { BOOK, FORMS } from '../../engine/ui/live/parts/rogue-rolls.js';
import { DODGE } from '../../engine/ui/live/parts/rogue-hurt.js';

/** @param {string} sub @param {any} [state] */
const rogue = (sub, state) => () => rogueHero(17, sub, state);
/** Плитка есть на «Бое», кубиков нет. @param {string} id @param {string} sub @returns {[string, import('../helpers/live.js').Play]} */
const use = (id, sub) => [id, ['tile.deed', rogue(sub), 'fight', [], [{ t: 'use', act: id }]]];
const TILES = [
  use('cunning-disengage', 'thief'), use('cunning-hide', 'thief'), use('steady-aim', 'thief'), use('fast-hands', 'thief'), use('versatile-trickster', 'arcane-trickster'),
  use('eye-for-detail', 'inquisitive'), use('unerring-eye', 'inquisitive'), use('master-of-tactics', 'mastermind'), use('psychic-veil', 'soulknife'), use('ghost-walk', 'phantom'),
];
const USE = '^Использовать';
/** Нажать в правой шторке: умение, архетип, кнопки окна. @type {[string, string, string[], any?][]} */
const PRESS = [
  ['spell-thief', 'arcane-trickster', [USE]], ['insightful-manipulator', 'mastermind', [USE]], ['misdirection', 'mastermind', [USE]], ['skirmisher', 'scout', [USE]],
  ['soul-trinket', 'phantom', ['^Забрать душу$'], { res: { 'soul-trinkets': -3 } }], ['psionic-recover', 'soulknife', [USE], { res: { 'soulknife-energy': 4 } }],
  ['insightful-fighting', 'inquisitive', ['^Проницательность', '^Бросить', '^Победил', '^Готово']], ['panache', 'swashbuckler', ['^Убеждение', '^Бросить', '^Победил', '^Готово']],
  ['elegant-maneuver', 'swashbuckler', ['^Акробатика', '^Бросить', '^Готово']], ['sudden-strike', 'scout', ['^Выбрать', '^Рапира', '^Бросить', '^Мимо']],
  ['psychic-whispers', 'soulknife', [USE, '^Готово']], ['psychic-teleportation', 'soulknife', [USE, '^Готово']],
  ['rend-mind', 'soulknife', ['^Ударить', '^Бросить', '^Попал', '^Скрытая атака', '^Применить', '^Раздирание', '^Применить', '^Бросить', '^Готово']],
];
/** Отдельная проверка ниже: метка ставится внутри удара, вопрос духу платят душой. */
const APART = ['ambush-master', 'soul-trinket-question'];

testPart({ name: 'умения плута', mats, jobs: 4, scenes: { WAYS: Object.fromEntries(TILES.map(([id]) => [id, scenes.WAYS[id]])) }, uses: TILES });

test('умения плута: каждая сцена где-нибудь проверена', () => {
  assert.deepEqual([...TILES.map((x) => x[0]), ...PRESS.map((x) => x[0]), ...APART].sort(), Object.keys(scenes.WAYS).sort());
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @typedef {import('playwright').Page} Page */
/** Кнопка верхнего окна: бросок и описание лежат над шторкой и листом. @param {Page} page @param {string} re */
async function tap(page, re) {
  const has = { hasText: new RegExp(re) }, top = page.locator(':is(.r3-card, .drawer-layer) :is(button, .ft-card):visible').filter(has), any = page.locator(':is(button, .ft-card):visible').filter(has);
  await any.first().waitFor();
  await ((await top.count()) ? top : any).last().click();
}
/** Лист, где кубик не ложится на 20 или 1: тогда исход известен сам, и окно не спрашивает «Попал / Мимо». @param {any} hero @param {string} tab @param {any} [o] */
async function open(hero, tab, o) {
  const x = await openAt(browser, server, hero, tab, o);
  await x.page.evaluate(() => { let k = 0; const real = crypto.getRandomValues.bind(crypto); crypto.getRandomValues = (/** @type {any} */ a) => { if (!(a instanceof Uint32Array) || a.length !== 1) return real(a); a[0] = 10 + (k++ % 7); return a; }; });
  return x;
}
/** Сцена нажатого дела началась и кончилась сама. Общий рисунок («действие кончилось») вместо неё не годится. @param {Page} page @param {string} say */
async function plays(page, say) {
  await page.waitForSelector('[data-live-panel], [data-live]:not([data-live^="over."])', { state: 'attached', timeout: 7000 }).catch(() => assert.fail(`${say}: своей сцены нет`));
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 7000 }).catch(() => assert.fail(`${say}: нажали, а эффект молчит`));
  await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 9000 });
}
/** Нажать плитку в правой шторке и пройти окно. @param {[string, string, string[], any?]} x @param {any} o @param {string} [wide] */
async function press([id, sub, keys, state], o, wide) {
  const { ctx, page, errors } = await open(rogueHero(17, sub, state), 'fight', o);
  if (wide) await page.waitForSelector(`.sheet[data-wide="${wide}"]`);
  await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
  const tile = page.locator(`.mg-layer .ft-card[data-act="${id}"]:visible`).first();
  await tile.waitFor();
  await tile.evaluate((n) => n.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(400);
  await tile.click();
  for (const k of keys) await tap(page, k);
  return { ctx, page, errors };
}

const PHONE = {}, DESK = { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false };
for (let i = 0; i < 3; i++) test(`умения плута: нажатые в правой шторке играют на телефоне (${i + 1} из 3)`, async () => {
  for (const x of PRESS.filter((_, k) => k % 3 === i)) { const { ctx, page, errors } = await press(x, PHONE); await plays(page, x[0]); assert.deepEqual(errors, [], x[0]); await ctx.close(); }
});
for (let i = 0; i < 3; i++) test(`умения плута: нажатые в правой шторке играют на компьютере (${i + 1} из 3)`, async () => {
  for (const x of PRESS.filter((_, k) => k % 3 === i)) { const { ctx, page, errors } = await press(x, DESK, 'desk'); await plays(page, x[0]); assert.deepEqual(errors, [], x[0]); await ctx.close(); }
});

// преимущество одно на одну проверку, и бросок его тут же тратит: дело сделано, а не отменено (12-26 играло «действие кончилось»)
test('умения плута: элегантный манёвр с плитки «Боя» играет после своего же броска', async () => {
  const { ctx, page, errors } = await open(rogueHero(17, 'swashbuckler'), 'fight', PHONE);
  await page.locator('.sheet-pane .ft-card[data-act="elegant-maneuver"]').click();
  for (const k of ['^Акробатика', '^Бросить', '^Готово']) await tap(page, k);
  await plays(page, 'elegant-maneuver');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('умения плута: проверку проиграли, и маска с врага не падает', async () => {
  const { ctx, page, errors } = await press(['insightful-fighting', 'inquisitive', ['^Проницательность', '^Бросить']], PHONE);
  await page.evaluate(() => { const w = /** @type {any} */ (window), app = /** @type {HTMLElement} */ (document.querySelector('.sheet')); w.seen = []; new MutationObserver(() => { for (const k of [app.dataset.live, app.dataset.livePanel]) if (k) w.seen.push(k); }).observe(app, { attributes: true }); });
  await tap(page, '^Не вышло');
  await page.waitForTimeout(1500);
  assert.deepEqual((await page.evaluate(() => /** @type {any} */ (window).seen)).filter((/** @type {string} */ k) => !k.startsWith('over.') && !['act', 'wait', 'pay'].includes(k)), []);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('умения плута: «Метку засады» применили внутри удара, силок играет на рапире, а отменённую — нет', async () => {
  for (const [keys, want] of /** @type {[string[], boolean][]} */ ([[['^Метка засады', '^Применить', '^Бросить', '^Готово'], true], [['^Метка засады', '^Применить', '^Бросить', '^Отменить всё'], false]])) {
    const { ctx, page, errors } = await open(rogueHero(17, 'scout'), 'fight');
    await play(page, [{ t: 'fight.start' }]);
    await page.waitForTimeout(1800);
    await page.locator('.sheet-pane .ft-card[data-atk="r1"]:visible').first().click();
    for (const k of ['^Бросить', '^Попал', ...keys]) await tap(page, k);
    if (want) await plays(page, 'ambush-master');
    else { await page.waitForTimeout(1200); assert.equal(await page.evaluate(() => document.querySelector('.sheet')?.getAttribute('data-live') === 'tile.deed'), false); }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('умения плута: вопрос духу платят душой, и дух отвечает', async () => {
  const { ctx, page, errors } = await press(['soul-trinket-question', 'phantom', ['^Безымянная душа', '^Разбить'], { res: { 'soul-trinkets': -3 } }], PHONE);
  await plays(page, 'soul-trinket-question');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('умения плута: уклонился — удар проходит мимо сердца, не уклонился — обычная рана', async () => {
  for (const [dodge, fx] of /** @type {[boolean, string][]} */ ([[true, 'body.dodge'], [false, 'body.hurt']])) {
    const { ctx, page, errors } = await open(rogueHero(17, 'thief'), 'fight');
    assert.equal(await play(page, [{ t: 'hp.damage', n: 24, type: 'slash', ...(dodge ? { dodge: true, by: 'uncanny-dodge' } : {}) }]), fx);
    await plays(page, fx);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  for (const id of ['uncanny-dodge', 'ranger-uncanny-dodge']) assert.ok(DODGE.test(id));
});

test('умения плута: у каждого броска своя форма', () => {
  const own = Object.values(BOOK).map(([form]) => form);
  for (const form of own) assert.ok(FORMS[form], form);
  assert.equal(new Set(own).size, own.length);
});
