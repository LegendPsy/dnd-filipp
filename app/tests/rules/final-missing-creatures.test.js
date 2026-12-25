// Последняя сверка, шаг 6: недостающие существа и вещи, которые их вызывают (2026-12-25).
// Числа — из английских книг. Существа: rules/2014/creatures/{beasts-more,fey-more,item-kin,outsiders}.js, призыв вещей:
// rules/2014/items/check-kin.js. Каждую кнопку каждой вещи нажимает ещё и items-books.test.js.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { hero as fighter, run as go } from './final-kit.js';
import { FIXTURE } from '../../stand/sheet/fixture.js';

const real = rules2014();
/** @param {any[]} have @param {any[]} add */
const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
const rules = makeRules({ ...real, races: join(FIXTURE.races, real.races || []), backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds), items: join(real.items || [], FIXTURE.items) });
const cr = (/** @type {string} */ id) => /** @type {any} */ (rules.creatures.get(id));
/** Герой-образец с пустой сумкой: чародей 5 уровня. */
const hero = () => { const h = structuredClone(FIXTURE.hero); h.bag.items = []; return h; };
/** Команда; vals — что выпадет на костях по очереди, дальше единицы. @param {any} h @param {any} cmd @param {number[]} [vals] */
const run = (h, cmd, vals = []) => {
  let i = 0;
  const r = apply(h, cmd, rules, { src: () => (vals[i++] ?? 1) - 1 });
  assert.equal(r.no, undefined, `${JSON.stringify(cmd)}: ${JSON.stringify(r.no)}`);
  assert.deepEqual(checkHero(r.hero, rules), [], JSON.stringify(cmd));
  return r;
};
/** Вещь у героя готова к делу: надета, в руке или в сумке, настроена (мастер разрешил). @param {string} id */
const withItem = (id) => {
  const r = run(hero(), { t: 'item.add', id });
  const it = r.hero.bag.items.at(-1);
  const rec = rules.items.get(id);
  if (rec.magic?.attune) it.att = true;
  const slot = rec.cat === 'armor' ? 'armor' : rec.when === 'held' ? 'main' : rec.when === 'worn' ? 'worn' : '';
  return slot ? run(r.hero, { t: 'item.wear', uid: it.uid, slot }).hero : r.hero;
};
/** Кто призван: «существо × сколько». @param {any} h */
const came = (h) => {
  /** @type {Record<string, number>} */
  const n = {};
  for (const s of h.state.sum || []) n[s.id] = (n[s.id] || 0) + 1;
  return n;
};
/** Нажать кнопку вещи. @param {string} id @param {string} act @param {any} [opts] @param {number[]} [vals] */
const press = (id, act, opts = {}, vals = []) => run(withItem(id), { t: 'use', act: `${id}-${act}`, opts }, vals).hero;

test('числа новых существ по книге', () => {
  /** @type {[string, number, number, number][]} */
  const book = [
    ['tyrannosaurus-rex', 13, 136, 8], ['giant-ape', 12, 157, 7], ['djinni', 17, 161, 11], ['efreeti', 17, 200, 11], ['iron-golem', 20, 210, 16], ['berserker', 13, 67, 2],
    ['veteran', 17, 58, 3], ['nightmare', 13, 68, 3], ['roc', 15, 248, 11], ['shadow', 12, 16, 0.5], ['balor', 19, 262, 19], ['solar', 21, 243, 21], ['pit-fiend', 19, 300, 20],
    ['mind-flayer', 15, 71, 7], ['swarm-of-rats', 10, 24, 0.25], ['shield-guardian', 17, 142, 7], ['knight', 18, 52, 3], ['demos-magen', 16, 51, 2],
  ];
  for (const [id, ac, hp, c] of book) assert.deepEqual([cr(id).ac, cr(id).hpAvg, cr(id).cr], [ac, hp, c], id);
});

test('рога Валгаллы: берсерков столько, сколько выпало', () => {
  assert.deepEqual(came(press('horn-of-valhalla-silver', 'm1', {}, [3, 4])), { berserker: 9 }, '2к4 + 2');
  assert.deepEqual(came(press('horn-of-valhalla-iron', 'm1')), { berserker: 10 }, '5к4 + 5');
  assert.deepEqual(came(press('horn-of-the-endless-maze', 'm1')), { berserker: 6 }, '3к4 + 3');
});

test('вещи зовут своё существо одной кнопкой', () => {
  /** @type {[string, string, string][]} */
  const list = [
    ['rakdos-keyrune', 'b1', 'cackler'], ['simic-keyrune', 'b1', 'krasis-1'], ['izzet-keyrune', 'b1', 'galvanice-weird'], ['dimir-keyrune', 'b1', 'intellect-devourer'],
    ['boros-keyrune', 'b1', 'veteran'], ['orzhov-keyrune', 'b1', 'winged-thrull'], ['ring-of-djinni-summoning', 'l1', 'djinni'], ['efreeti-bottle', 'c1', 'efreeti'],
    ['figurine-of-wondrous-power-ebony-fly', 'b1', 'giant-fly'], ['figurine-of-wondrous-power-obsidian-steed', 'b1', 'nightmare'],
    ['prehistoric-figurine-of-wondrous-power-jasper-tyrannosaurus-rex', 'b1', 'tyrannosaurus-rex'], ['gold-canary-figurine-of-wondrous-power', 'b1', 'giant-canary'],
    ['infernal-tack', 'b1', 'nightmare'], ['quaals-feather-token-bird', 'use', 'roc'], ['plate-of-knights-fellowship', 'b1', 'knight'], ['orc-stone', 'l1', 'orc-war-chief'],
    ['iggwilvs-cauldron', 'v3', 'swarm-of-bats'], ['manual-of-clay-golems', 'c1', 'clay-golem'], ['manual-of-flesh-golems', 'c1', 'flesh-golem'], ['manual-of-iron-golems', 'c1', 'iron-golem'],
    ['manual-of-stone-golems', 'c1', 'stone-golem'], ['nether-scroll-of-azumar', 'a1', 'stone-golem'], ['shield-guardian-amulet', 'c1', 'shield-guardian'], ['masters-amulet', 'c1', 'shield-guardian'],
    ['mighty-servant-of-leuk-o', 'c1', 'mighty-servant'], ['stonkys-ring', 'c1', 'skitterwidget'], ['pot-of-awakening', 'c1', 'awakened-shrub'], ['moonblade', 'k8', 'shadow'],
  ];
  for (const [id, act, who] of list) assert.deepEqual(came(press(id, act)), { [who]: 1 }, id);
});
/** Хвост id кнопки призыва вещи. @param {string} id */
function summonAct(id) {
  return rules.items.get(id).acts.find((/** @type {any} */ a) => a.summon).id.slice(id.length + 1);
}

test('вытащили из фляги, посеяли зуб, дунули в свирель: кого выбрали и сколько положено', () => {
  assert.deepEqual(came(press('iron-flask', 'k1', { creature: 'balor' })), { balor: 1 });
  const flask = /** @type {any} */ (apply(withItem('iron-flask'), { t: 'use', act: 'iron-flask-k1' }, rules, {}).no);
  assert.equal(flask.need.field, 'creature');
  assert.equal(flask.need.from.length, 50, 'весь список книги');
  const sow = summonAct('teeth-of-dahlver-nar');
  assert.deepEqual(came(press('teeth-of-dahlver-nar', sow, { creature: 'cat' })), { cat: 9 });
  const boss = run(press('teeth-of-dahlver-nar', sow, { creature: 'goblin' }), { t: 'use', act: `teeth-of-dahlver-nar-${sow}`, opts: { creature: 'goblin-boss' } }).hero;
  assert.deepEqual(came(boss), { goblin: 10, 'goblin-boss': 1 }, 'прежние остаются');
  assert.deepEqual(came(press('pipes-of-the-sewers', 'p1', { n: 3 })), { 'swarm-of-rats': 3 }, 'рой за заряд');
  assert.deepEqual(came(press('ring-of-winter', 'v2', { creature: 'giant-elk' })), { 'giant-elk': 1 });
});

test('рой не бывает «любым зверем»: ни в облик, ни общим призывом', () => {
  const ice = /** @type {any} */ (apply(withItem('ring-of-winter'), { t: 'use', act: 'ring-of-winter-v2' }, rules, {}).no);
  assert.ok(ice.need.from.includes('hare') && !ice.need.from.some((/** @type {string} */ x) => x.startsWith('swarm-')));
});

test('облики вещей: адский пёс на час, волк-страж со своим умом', () => {
  const dog = press('hell-hound-cloak', 'v1');
  assert.deepEqual([dog.state.form.id, dog.state.form.left], ['hell-hound', '1 h']);
  const f = fighter('fighter', 5, null, { items: [['hide-of-the-feral-guardian-exalted', 'armor']] });
  f.bag.items[0].att = true;
  const wolf = go(f, [{ t: 'use', act: 'hide-of-the-feral-guardian-exalted-wolf', opts: {} }]);
  assert.deepEqual([wolf.state.form.id, wolf.state.form.kind], ['guardian-wolf', 'shapes']);
  assert.equal(JSON.stringify(wolf.state.form.kind), '"shapes"', 'ум свой');
});

test('заклинания: драконница-скакун, растение после «Пробуждения разума», магены', () => {
  const sp = (/** @type {string} */ id) => /** @type {any} */ (rules.spells.get(id));
  assert.ok(sp('find-greater-steed').summon.creature.includes('dragonnel'));
  assert.deepEqual(sp('awaken').eff.acts[0].summon.creature, ['awakened-shrub', 'awakened-tree']);
  assert.deepEqual(sp('create-magen').eff.acts.map((/** @type {any} */ a) => [a.way, a.summon.creature]), [['demos', 'demos-magen'], ['galvan', 'galvan-magen'], ['hypnos', 'hypnos-magen']]);
  assert.ok(['almiraj', 'flying-monkey', 'tressym', 'abyssal-chicken'].every((id) => sp('find-familiar').summon.creature.includes(id)));
  const mascots = sp('find-familiar').summon.more.find((/** @type {any} */ m) => m.has === 'strixhaven-mascot').creature;
  assert.deepEqual(mascots.map((/** @type {string} */ id) => cr(id).cr <= 1), [true, true, true, true, true]);
});

test('урон с условием, последствия и легендарные действия новых существ', () => {
  const all = [...rules.creatures.values()];
  const act = (/** @type {string} */ id, /** @type {string} */ a) => /** @type {any} */ ([...cr(id).actions, ...(cr(id).bonus || [])].find((x) => x.id === a));
  assert.deepEqual(act('veteran', 'veteran-longsword').onHit, [{ id: 'two', n: 'двумя руками', dmg: [{ d: '1d10 + 3', t: 'slash' }] }]);
  assert.deepEqual([act('balor', 'balor-fire-aura-harm').cost, act('horned-devil', 'horned-devil-wound').dmg[0].t], ['free', 'none']);
  for (const id of ['adult-gold-dragon', 'adult-red-dracolich', 'ancient-blue-dragon', 'ancient-red-dragon', 'solar', 'vampire', 'beholder', 'fate-hag'])
    assert.equal(cr(id).legendary.n, 3, id);
  // Слова «двумя руками» у атаки и «легендарные действия» у существа всегда с кнопками.
  for (const c of /** @type {any[]} */ (all)) {
    for (const a of c.actions || []) if (a.atk && /двумя руками/.test(a.note || '')) assert.ok(a.onHit, a.id);
    if ((c.traits || []).some((/** @type {any} */ t) => t.n === 'Легендарные действия')) assert.ok(c.legendary, c.id);
  }
});
