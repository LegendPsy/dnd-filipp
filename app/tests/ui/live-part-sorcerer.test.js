// Часть «Чародей, остальные истоки» (заход 1, порция 3.10): сцены engine/ui/live/parts/sorcerer.js и sorcerer-far.js, материалы
// sorcerer-mats.js, броски sorcerer-rolls.js, «Сила могилы» sorcerer-hurt.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { testPart } from '../helpers/live-part.js';
import { openAt, play } from '../helpers/live.js';
import { sorcHero } from '../helpers/feature-heroes.js';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import * as scenes from '../../engine/ui/live/parts/sorcerer.js';
import * as mats from '../../engine/ui/live/parts/sorcerer-mats.js';
import { BOOK, FORMS, LESS, REDO } from '../../engine/ui/live/parts/sorcerer-rolls.js';

/** @param {string} sub @param {string} [phase] @param {any} [state] */
const sorc = (sub, phase, state) => () => { const h = sorcHero(20, sub, 0, phase); Object.assign(h.state, state || {}); return h; };
/** @param {string} id @param {any} [opts] */
const cmd = (id, opts) => ({ t: 'use', act: id, ...(opts ? { opts } : {}) });
/** Плитка есть на «Бое», кубиков нет. @param {string} id @param {string} sub @param {any} [opts] @param {string} [fx] @returns {[string, import('../helpers/live.js').Play]} */
const use = (id, sub, opts, fx = 'tile.deed') => [id, [fx, sorc(sub), 'fight', [], [cmd(id, opts)]]];
const DRAGON = 'draconic-bloodline', STORM = 'storm-sorcery', MIND = 'aberrant-mind', CLOCK = 'clockwork-soul', MOON = 'lunar-sorcery';
const TILES = [
  use('draconic-presence-awe', DRAGON, undefined, 'ties.focus'), use('draconic-presence-fear', DRAGON, undefined, 'ties.focus'), use('unearthly-recovery', 'divine-soul'),
  use('hound-of-ill-omen', 'shadow-magic'), use('shadow-walk', 'shadow-magic'), use('umbral-form', 'shadow-magic'),
  use('storm-guide-rain', STORM), use('storm-guide-wind', STORM), use('wind-soul', STORM),
  use('telepathic-speech', MIND), use('revelation-sight', MIND), use('revelation-fly', MIND), use('revelation-swim', MIND),
  use('bastion-of-law', CLOCK, { n: 4, self: true }), use('trance-of-order', CLOCK), use('clockwork-cavalcade', CLOCK),
];
const USE = '^Использовать';
/** Нажать в правой шторке: плитка, исток, кнопки окна, фаза луны. @type {[string, string, string[], string?][]} */
const PRESS = [
  ['tempestuous-magic', STORM, [USE]], ['storms-fury', STORM, [USE]], ['restore-balance', CLOCK, [USE]], ['lunar-phenomenon-crescent', MOON, [USE], 'crescent'],
  ['revelation-slick', MIND, [USE]], // на «Бое» ей места не хватает
  ['lunar-phenomenon-new', MOON, ['^Бросить урон', '^Готово'], 'new'],
];
/** Отмечают на заклинании, у которого своей сцены нет (со своей сценой играет она): заклинание, круг, метамагия; отдельная проверка ниже. @type {[string, string, string, string[], string?][]} */
const RIDE = [
  ['elemental-affinity-res', DRAGON, 'fireball', ['[data-with="elemental-affinity-res"]', '^Бросить урон', '^Готово']],
  ['lunar-boons-full', MOON, 'true-seeing', [USE, '[data-with="quickened"]', '[data-with="lunar-boons-full"]', '.slot-tile', '^На другое существо', '^Мастер разрешил без него'], 'full'],
  ['lunar-boons-new', MOON, 'blight', ['[data-with="quickened"]', '[data-with="lunar-boons-new"]', '^Бросить урон', '^Готово'], 'new'],
  ['lunar-boons-crescent', MOON, 'erupting-earth', ['[data-with="quickened"]', '[data-with="lunar-boons-crescent"]', '^Бросить урон', '^Готово'], 'crescent'],
];

const all = { ...scenes.HOLDS, ...scenes.WAYS };
testPart({ name: 'умения чародея', mats, jobs: 4, scenes: { WAYS: Object.fromEntries(TILES.map(([id]) => [id, all[id]])) }, uses: TILES });

test('умения чародея: каждая сцена где-нибудь проверена', () => {
  assert.deepEqual([...TILES.map((x) => x[0]), ...PRESS.map((x) => x[0]), ...RIDE.map((x) => x[0])].sort(), Object.keys(all).sort());
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @typedef {import('playwright').Page} Page */
/** Кнопка верхнего окна: слова или, с точки и скобки, место. @param {Page} page @param {string} re */
async function tap(page, re) {
  if (/^[.[]/.test(re)) { await page.locator(`${re}:visible`).first().click(); return; }
  const has = { hasText: new RegExp(re) }, top = page.locator(':is(.r3-card, .drawer-layer) :is(button, .ft-card):visible').filter(has), any = page.locator(':is(button, .ft-card):visible').filter(has);
  await any.first().waitFor();
  await ((await top.count()) ? top : any).last().click();
}
/** Сцена началась и кончилась сама. @param {Page} page @param {string} say */
async function plays(page, say) {
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 7000 }).catch(() => assert.fail(`${say}: нажали, а эффект молчит`));
  const id = await page.evaluate(() => { const d = /** @type {HTMLElement} */ (document.querySelector('.sheet')).dataset; return `${d.live || ''}|${d.livePanel || ''}`; });
  await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 9000 });
  return id;
}
/** Нажать плитку в правой шторке и пройти окно. @param {any} hero @param {string} tile @param {string[]} keys @param {any} o @param {string} [wide] */
async function press(hero, tile, keys, o, wide) {
  const { ctx, page, errors } = await openAt(browser, server, hero, 'fight', o);
  if (wide) await page.waitForSelector(`.sheet[data-wide="${wide}"]`);
  await page.evaluate(() => { const m = /** @type {any} */ (window).APP_SHEET.magic; if (!m.isOpen) m.open(); });
  const n = page.locator(`.mg-layer .ft-card${tile}:visible`).first();
  await n.waitFor();
  await n.evaluate((x) => x.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(400);
  await n.click();
  for (const k of keys) await tap(page, k);
  return { ctx, page, errors };
}
/** Чародейка, которая знает и эти заклинания. @param {() => any} who @param {Record<number, any>} picks */
const knows = (who, picks) => () => { const h = who(); for (const [n, p] of Object.entries(picks)) h.build.lv[n].picks = { ...h.build.lv[n].picks, ...p }; return h; };
const red = knows(sorc(DRAGON), { 0: { 'draconic-ancestor': 'red' }, 4: { 'sorcerer-spells': ['fireball'] } });
/** @type {[string, () => any, string, string[]][]} */
const JOBS = [
  ...PRESS.map(([id, sub, keys, phase]) => /** @type {[string, () => any, string, string[]]} */ ([id, sorc(sub, phase), `[data-act="${id}"]`, keys])),
  ...RIDE.map(([id, sub, spell, keys, phase]) => /** @type {[string, () => any, string, string[]]} */ ([id, sub === DRAGON ? red : knows(sorc(sub, phase), { 4: { 'sorcerer-spells': ['erupting-earth'] }, 6: { 'sorcerer-spells': ['blight'] }, 12: { 'sorcerer-spells': ['true-seeing'] } }), `[data-spell="${spell}"]`, keys])),
  // сцена прежняя (live/fate.js), но на планшете рядом с «Умениями» нет строки «Луна», и она молчала
  ['lunar-empowerment-light', sorc(MOON, 'full'), '[data-act="lunar-empowerment-light"]', [USE]],
];
const SCREENS = /** @type {[string, any, string?][]} */ ([
  ['телефоне', {}], ['планшете', { viewport: { width: 1180, height: 820 }, isMobile: false, hasTouch: false }, 'land'],
  ['компьютере', { viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false }, 'desk'], ['большом мониторе', { viewport: { width: 1920, height: 1080 }, isMobile: false, hasTouch: false }, 'desk'],
]);
for (const [say, o, wide] of SCREENS) for (const [id, who, tile, keys] of JOBS) test(`умения чародея: «${id}» нажали в правой шторке, играет на ${say}`, async () => {
  const { ctx, page, errors } = await press(who(), tile, keys, o, wide);
  // именно своя сцена, а не общее «действие кончилось»
  assert.match(await plays(page, id), id === 'lunar-empowerment-light' ? /^fate\.light/ : /^tile\.deed|\|\w/, id);
  assert.deepEqual(errors, [], id);
  await ctx.close();
});

test('умения чародея: заклинание своей стихии без отметки чешуи не зовёт', async () => {
  const { ctx, page, errors } = await press(red(), '[data-spell="fireball"]', ['^Бросить урон', '^Готово'], {});
  const id = await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 1500 }).then(() => plays(page, 'fireball'), () => '');
  assert.ok(!/act|wait/.test(id), id);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('умения чародея: удар до нуля «Сила могилы» удерживает на одном хите, обычный удар ранит как всегда', async () => {
  for (const [n, sub, fx] of /** @type {[number, string, string][]} */ ([[5, 'shadow-magic', 'body.grave'], [3, 'shadow-magic', 'body.hurt']])) {
    const { ctx, page, errors } = await openAt(browser, server, sorc(sub, '', { hp: { cur: 5, temp: 0 } })(), 'fight');
    await play(page, [{ t: 'hp.damage', n, type: 'slash', crit: false }]);
    // удержаться — спасбросок: сначала кубик, потом сердце
    if (fx === 'body.grave') for (const k of ['^Бросить', '^Готово']) await tap(page, k);
    assert.equal((await plays(page, fx)).split('|')[0], fx);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('умения чародея: у каждого броска своя форма, и умения в правилах есть', () => {
  const rules = makeRules(rules2014()), own = Object.values(BOOK).map(([form]) => form);
  for (const form of own) assert.ok(FORMS[form], form);
  assert.equal(new Set(own).size, own.length);
  for (const id of [...Object.keys(BOOK), ...LESS, ...Object.keys(REDO)]) assert.ok(rules.acts.get(id), id);
});
