// Часть «Вещи по родам» (заход 4, порция 6.1): один рисунок на род, вещество своё у каждой вещи. Сцены engine/ui/live/parts/items*.js,
// раздаёт их вещам engine/ui/live/item-kin.js. Проверяем и сцены, и то, что ни одна вещь рода не осталась без рисунка.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch } from '../helpers/browser.js';
import { readable, steady, testPart } from '../helpers/live-part.js';
import { openAt, play } from '../helpers/live.js';
import { itemHero, KIN_SHOW, onFight } from '../helpers/item-hero.js';
import { makeRules } from '../../engine/format/check.js';
import { rules2014 } from '../../rules/2014/index.js';
import { KIN_ACTS, kinOf, learnKin } from '../../engine/ui/live/item-kin.js';
import { KINS } from '../../engine/ui/live/parts/items.js';
import { MAT_KINS } from '../../engine/ui/live/parts/items-mats.js';
import { PART_GUARDS, PART_WAYS } from '../../engine/ui/live/parts/index.js';
import { MATS } from '../../engine/ui/live/glass-mats.js';
import { FORMS } from '../../engine/ui/roll-fx/forms.js';
import { PART_FORMS, PART_GIFTS, PART_GROW, PART_META, PART_REDO } from '../../engine/ui/live/parts/rolls.js';
import { BOOK } from '../../engine/ui/roll-fx/book.js';
import { changeNow } from '../../tools/fx/now.js';

const rules = makeRules(rules2014()); learnKin(rules);
/** По одному делу от рода: играет сразу, без окна броска. @type {Record<string, [string, string]>} */
const ONE = {
  'механизм щёлкнул и пошёл': ['apparatus-of-kwalish', 'apparatus-of-kwalish-b1'], 'бросили или рассыпали': ['caltrops', 'caltrops-v1'], 'клинок отозвался': ['dawnbringer', 'dawnbringer-v1'],
  'порошок или склянка': ['basic-poison', 'basic-poison-use'], 'выпили, съели, намазали': ['antitoxin', 'antitoxin-use'], 'предмет сработал в руке': ['healers-kit', 'healers-kit-use'],
  'ткань и кожа взмахнули': ['cloak-of-billowing', 'cloak-of-billowing-b1'], 'случайность: карта, зуб, находка': ['mystery-key', 'mystery-key-l1'], 'наложила беду на врага': ['malice', 'malice-use'],
  'включилась и держит защиту': ['animated-shield', 'animated-shield-b1'], 'камень или украшение зажглось': ['amber-runestone', 'amber-runestone-b1'], 'лечит или снимает беду': ['heartstone', 'heartstone-k1'],
};
test('вещи по родам: у каждого рода есть рисунок и чем его показать', () => {
  assert.deepEqual(Object.keys(KIN_SHOW).sort(), Object.keys(KINS).sort());
  for (const [kin, l] of Object.entries(KIN_SHOW)) for (const [it, act] of l) { assert.ok(rules.items.get(it), it); assert.equal(KIN_ACTS.get(act), kin, `${act}: другой род`); }
});

test('вещи по родам: у каждой вещи рода есть свой рисунок', () => {
  /** @type {string[]} */ const bare = [], wrong = [];
  for (const [id, { a, owner }] of rules.acts) {
    const it = owner?.kind === 'item' && rules.items.get(owner.id), kin = it && kinOf(it, a); if (!kin) continue;
    if (!KINS[kin]) wrong.push(`${id}: ${kin}`);
    if (!(PART_WAYS[id] || PART_GUARDS[id] || PART_GIFTS[id] || PART_REDO[id] || PART_GROW[id] || PART_META[id] || BOOK[id] || changeNow(id, 're') === 'own')) bare.push(`${id} (${kin})`);
    if (BOOK[id] && !PART_FORMS[BOOK[id][0]] && !FORMS[BOOK[id][0]]) wrong.push(`${id}: нет формы ${BOOK[id][0]}`);
  }
  assert.deepEqual(wrong, []); assert.deepEqual(bare, []);
  for (const [, , way] of Object.values(KIN_SHOW).flat().map(([it, act]) => [it, act, PART_WAYS[act]])) if (way) assert.ok(Number(way[1]) >= 760 && Number(way[1]) <= 3600, 'сцена не спешит и не тянется');
});

testPart({
  name: 'вещи по родам', jobs: 4, scenes: { WAYS: Object.fromEntries(Object.values(ONE).map(([, act]) => [act, PART_WAYS[act]])) },
  uses: Object.values(ONE).map(([it, act]) => [act, ['tile.deed', () => onFight(itemHero(it), act), 'fight', [], [{ t: 'use', act }]]]),
});

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

test('вещи по родам: слова читаются на материале каждого рода', async () => {
  assert.ok(MAT_KINS.length >= 20);
  const ids = Object.values(KIN_SHOW).flat().map((x) => x[1]).filter((id) => MATS[id]);
  await readable(browser, server, ids);
  await steady(browser, server, Object.fromEntries(ids.map((id) => [id, MATS[id]])));
});

/** Бросить уверенно: к20 не ложится на 1 и 20. @param {any} hero */
async function open(hero) {
  const x = await openAt(browser, server, hero, 'fight');
  await x.page.evaluate(() => { let k = 0; const real = crypto.getRandomValues.bind(crypto); crypto.getRandomValues = (/** @type {any} */ a) => { if (!(a instanceof Uint32Array) || a.length !== 1) return real(a); a[0] = 10 + (k++ % 7); return a; }; });
  return x;
}
/** @param {import('playwright').Page} page @param {string} re */
async function tap(page, re) { const b = page.locator(':is(.r3-card, .drawer-layer) button:visible').filter({ hasText: new RegExp(re) }).last(); await b.waitFor({ timeout: 9000 }); await b.click(); }

test('вещи по родам: удар принимает вещь, а не герой', async () => {
  for (const [it, by, n, type, left] of /** @type {[string, string, number, string, number][]} */ ([['acid-absorbing-tattoo', 'acid-absorbing-tattoo-m1', 12, 'acid', 33], ['jesters-mask', 'jesters-mask-r1', 12, 'slash', 30]])) {
    const { ctx, page, errors } = await open(itemHero(it, { state: { hp: { cur: 30, temp: 0 } } }));
    assert.equal(await play(page, [{ t: 'hp.damage', n, type, dodge: true, by }]), 'body.saved', it);
    await page.locator('.live-fx').first().waitFor({ state: 'attached' });
    await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 9000 });
    assert.match(await page.locator('.hp-bar').first().innerText(), new RegExp(`(^|\\D)${left}\\s*/`), it);
    assert.deepEqual(errors, [], it); await ctx.close();
  }
});

test('вещи по родам: вещь, выбранная в заклинании, раздувает его плитку, а с кубиками играет у них', async () => {
  const { ctx, page, errors } = await open(onFight(itemHero('orb-of-skoraeus', { cls: 'wizard', prep: { wizard: ['magic-circle'] } }), 'spell:magic-circle'));
  await play(page, [{ t: 'cast', spell: 'magic-circle', slot: 3, opts: { with: ['orb-of-skoraeus-p1'] } }]);
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 7000 });
  const t = Date.now(); await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 12000 });
  assert.ok(Date.now() - t > 2300, 'меха сферы не сыграли перед заклинанием'); assert.deepEqual(errors, []); await ctx.close();
});

test('вещи по родам: из колоды в 22 карты тянут кубиком, у которого столько граней', async () => {
  const { ctx, page, errors } = await open(itemHero('deck-of-wonder'));
  await play(page, [{ t: 'use', act: 'deck-of-wonder-b1' }]).catch(() => ''); await tap(page, '^Бросить'); await tap(page, '^Готово');
  assert.deepEqual(errors, []); await ctx.close();
});

test('вещи по родам: последнюю флягу бросили и попали, и сцена играет на её плитке, хотя вещи уже нет', async () => {
  const { ctx, page, errors } = await open(onFight(itemHero('alchemists-fire'), 'alchemists-fire-use'));
  await page.locator('.sheet-pane .ft-card[data-act="alchemists-fire-use"]').first().click();
  for (const k of ['^Бросить', '^Попал', '^Готово']) await tap(page, k);
  await page.locator('.live-fx').first().waitFor({ state: 'attached', timeout: 7000 }).catch(() => assert.fail('попали, а эффект молчит'));
  await page.waitForFunction(() => !document.querySelector('.live-fx'), null, { timeout: 9000 });
  assert.equal(await page.locator('.ft-card[data-act="alchemists-fire-use"]:visible').count(), 0); assert.deepEqual(errors, []); await ctx.close();
});
