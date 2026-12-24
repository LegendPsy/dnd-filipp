// Сверка существ с правилами 2014 (часть 6 очереди, 2026-12-24): что у существа действие, бонусное действие или реакция,
// при каких условиях оно работает, и числа, которые оказались неверными. Числа переписаны руками из английских книг.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { rules2014 } from '../../rules/2014/index.js';
import { DRUID } from '../../stand/sheet/druid.js';
import { standInBundle, walk } from './helpers.js';

const real = rules2014();
const rules = makeRules(real);
/** @param {string} id @returns {any} */
const cr = (id) => real.creatures.find((/** @type {any} */ x) => x.id === id);
/** @param {string} id @param {string} act @returns {[string, any]} где стоит и сама запись */
function place(id, act) {
  for (const k of ['actions', 'bonus', 'reactions', 'traits']) {
    const a = (cr(id)[k] || []).find((/** @type {any} */ y) => y.id === act);
    if (a) return [k, a];
  }
  return ['', null];
}

/** Герой стенда с одним призванным, чей ход идёт в бою. @param {string} id @param {any} [more] @returns {any} */
function fighting(id, more = {}) {
  /** @type {any} */ const h = structuredClone(DRUID);
  h.state.sum = [{ uid: 's1', id, via: 'conjure-animals', slot: 5, cls: 'druid', hp: { cur: 20, temp: 0 }, turn: 'own-init', order: 'none', ...more }];
  delete h.state.conc;
  delete h.state.act;
  return go(go(h, { t: 'turn.start' }), { t: 'turn.end' }, { t: 'summon.turn', uid: 's1' });
}
/** Команды подряд, отказ — ошибка. @param {any} h @param {any[]} cmds @returns {any} */
function go(h, ...cmds) {
  for (const cmd of cmds) {
    const r = apply(h, cmd, rules, { src: () => 5 });
    assert.equal(r.no, undefined, `${cmd.t} ${cmd.with ?? cmd.act ?? ''}: отказ «${r.no?.n}»`);
    h = r.hero;
  }
  return h;
}
/** @param {any} h @param {any} cmd @returns {string|undefined} код отказа */
const no = (h, cmd) => apply(h, cmd, rules, { src: () => 5 }).no?.code;
/** Запись призванных и хода героя читается без ошибок. @param {any} h */
const okState = (h) => assert.deepEqual(checkHero(h, rules).filter((/** @type {string} */ e) => e.startsWith('state')), []);
const hit = (/** @type {string} */ w) => ({ t: 'summon.attack', uid: 's1', with: w });
const use = (/** @type {string} */ a) => ({ t: 'summon.use', uid: 's1', act: a });

test('действие, бонусное или реакция: стоит там, где в книге', () => {
  /** @type {[string, string, string][]} */
  const want = [
    ['octopus', 'octopus-ink-cloud', 'actions'], ['octopus', 'octopus-ink-dash', 'bonus'],
    ['giant-octopus', 'giant-octopus-ink-cloud', 'actions'], ['giant-octopus', 'giant-octopus-ink-dash', 'bonus'],
    ['giant-hyena', 'giant-hyena-bite-again', 'bonus'], ['lion', 'lion-bite-again', 'bonus'], ['warhorse', 'warhorse-hooves-again', 'bonus'],
    ['elephant', 'elephant-stomp-again', 'bonus'],
    ['magmin', 'magmin-flame', 'bonus'], ['boggle', 'boggle-oil-change', 'bonus'], ['boggle', 'boggle-rift', 'bonus'],
    ['shadow-demon', 'shadow-demon-stealth', 'bonus'], ['imp', 'imp-shape', 'actions'], ['quasit', 'quasit-shape', 'actions'],
    ['yochlol', 'yochlol-shape', 'actions'], ['dryad', 'dryad-shillelagh', 'bonus'], ['couatl', 'couatl-shield', 'reactions'], ['couatl', 'couatl-sanctuary', 'bonus'],
  ];
  for (const [id, act, where] of want) {
    const [k, a] = place(id, act);
    assert.equal(k, where, `${id}: ${act}`);
    assert.equal(a.cost, { actions: 'action', bonus: 'bonus', reactions: 'reaction' }[where], `${id}: ${act} — цена`);
  }
});

test('бонусное действие не спрятано в пассивной особенности, а у прыжка на добычу есть второй удар', () => {
  for (const x of real.creatures) {
    for (const t of x.traits || []) {
      const ch = t.prop?.charge;
      if (ch?.bonus) assert.ok((x.bonus || []).some((/** @type {any} */ a) => a.id === ch.bonus), `${x.id}: удар «${ch.bonus}» — бонусным действием`);
      if (/бонусным действием/.test(t.note || '')) assert.ok(x.bonus?.length || x.noHarm || x.made, `${x.id}: «${t.n}» говорит о бонусном действии, а плитки нет`);
      assert.doesNotMatch(t.note || '', /^действием /, `${x.id}: «${t.n}» — это действие, а не особенность`);
    }
    // кости в текстах по-русски
    for (const k of ['traits', 'actions', 'bonus', 'reactions']) for (const a of x[k] || []) assert.doesNotMatch(a.note || '', /\dd\d/, `${x.id}: ${a.id}`);
  }
});

test('числа по книге с исправлениями', () => {
  for (const id of ['lion', 'panther', 'tiger']) assert.equal(place(id, `${id}-claw`)[1].n, 'Коготь');
  assert.deepEqual(cr('black-bear').actions.filter((/** @type {any} */ a) => a.atk).map((/** @type {any} */ a) => a.hit), [4, 4]);
  assert.equal(cr('crocodile').speed.swim, 30);
  assert.deepEqual(cr('giant-wasp').speed, { walk: 10, fly: 50 });
  assert.match(place('giant-boar', 'giant-boar-relentless')[1].note, /не больше 10/);
  const ts = cr('tiny-servant');
  assert.deepEqual([ts.hp, ts.hpAvg, ts.actions[0].hit, ts.actions[0].dmg[0].d], ['4d4', 10, 5, '1d4 + 3']);
  assert.equal(cr('animated-object-tiny').cimm, undefined, 'у оживлённых вещей иммунитетов к состояниям нет');
  assert.equal(cr('bulezau').book, 'mtf');
});

test('врождённая магия: свои Сл и число раз, имена те же, что у заклинаний', () => {
  const names = new Map(real.spells.map((/** @type {any} */ s) => [s.id, s.n]));
  /** @type {Record<string, [number, Record<string, number>]>} существо: Сл, заклинание → раз в день (0 — сколько угодно) */
  const book = {
    'dust-mephit': [10, { sleep: 1 }], 'ice-mephit': [11, { 'fog-cloud': 1 }], 'magma-mephit': [10, { 'heat-metal': 1 }],
    'smoke-mephit': [10, { 'dancing-lights': 1 }], 'steam-mephit': [11, { blur: 1 }],
    dryad: [14, { druidcraft: 0, entangle: 3, goodberry: 3, barkskin: 1, 'pass-without-trace': 1, shillelagh: 1 }],
    pixie: [12, { druidcraft: 0, confusion: 1, 'dancing-lights': 1, 'detect-evil-and-good': 1, 'detect-thoughts': 1, 'dispel-magic': 1, entangle: 1, fly: 1, 'phantasmal-force': 1, polymorph: 1, sleep: 1 }],
    'green-hag': [12, { 'dancing-lights': 0, 'minor-illusion': 0, 'vicious-mockery': 0 }], 'annis-hag': [13, { 'disguise-self': 3, 'fog-cloud': 3 }],
    babau: [11, { darkness: 0, 'dispel-magic': 0, fear: 0, 'heat-metal': 0, levitate: 0 }],
    barlgura: [13, { entangle: 1, 'phantasmal-force': 1, 'disguise-self': 2, invisibility: 2 }],
    glabrezu: [16, { darkness: 0, 'detect-magic': 0, 'dispel-magic': 0, confusion: 1, fly: 1, 'power-word-stun': 1 }],
    yochlol: [14, { 'detect-thoughts': 0, web: 0, 'dominate-person': 1 }],
    unicorn: [14, { 'detect-evil-and-good': 0, druidcraft: 0, 'pass-without-trace': 0, 'calm-emotions': 1, 'dispel-evil-and-good': 1, entangle: 1 }],
    couatl: [14, { 'detect-evil-and-good': 0, 'detect-magic': 0, 'detect-thoughts': 0, bless: 3, 'create-food-and-water': 3, 'cure-wounds': 3, 'lesser-restoration': 3, 'protection-from-poison': 3, sanctuary: 3, shield: 3, 'greater-restoration': 1 }],
  };
  for (const [id, [dc, list]] of Object.entries(book)) {
    for (const [sp, n] of Object.entries(list)) {
      const [k, a] = place(id, `${id}-${sp}`);
      assert.ok(a && k !== 'traits', `${id}: нет заклинания ${sp}`);
      assert.equal(a.n, names.get(sp), `${id}: ${sp}`);
      assert.deepEqual(a.use, n ? { n, on: 'long' } : undefined, `${id}: ${sp} — раз в день`);
      if (a.save) assert.equal(a.save.dc, dc, `${id}: ${sp} — Сл`);
    }
    assert.match(place(id, `${id}-innate`)[1].note, new RegExp(`Сл ${dc}`));
  }
  assert.match(place('couatl', 'couatl-innate')[1].note, /дольше действия.*Наблюдение/, 'долгие заклинания — словами');
  assert.equal(place('couatl', 'couatl-cure-wounds')[1].heal, '1d8 + 4');
  assert.equal(place('green-hag', 'green-hag-vicious-mockery')[1].dmg[0].d, '1d4');
});

test('спасброски и состояния ударов и смерти записаны числами, а не только словами', () => {
  /** @type {[string, string, string, number, string?][]} */
  const saves = [
    ['ghoul', 'ghoul-claws', 'con', 10, 'paralyzed'], ['ghast', 'ghast-claws', 'con', 10, 'paralyzed'], ['wight', 'wight-drain', 'con', 13],
    ['mummy', 'mummy-fist', 'con', 12], ['specter', 'specter-drain', 'con', 10], ['homunculus', 'homunculus-bite', 'con', 10, 'poisoned'],
  ];
  for (const [id, act, ab, dc, cond] of saves) {
    const a = place(id, act)[1];
    assert.deepEqual([a.save.ab, a.save.dc, a.cond?.[0].id], [ab, dc, cond], act);
  }
  for (const act of ['water-weird-constrict', 'salamander-tail', 'couatl-constrict']) {
    const id = act.replace(/-(constrict|tail)$/, '');
    assert.deepEqual(place(id, act)[1].cond.map((/** @type {any} */ c) => c.id), ['grappled', 'restrained'], act);
  }
  assert.deepEqual(place('darkling', 'darkling-flash')[1].prop.burst, { save: { ab: 'con', dc: 10 }, cond: ['blinded'], near: 10 });
  assert.deepEqual(place('darkling-elder', 'darkling-elder-burn')[1].prop.burst.dmg, [{ d: '2d6', t: 'rad' }]);
  assert.deepEqual(place('galeb-duhr', 'galeb-duhr-charge')[1].prop.charge.save, { ab: 'str', dc: 16 });
  assert.equal(place('peryton', 'peryton-dive')[1].prop.charge.feet, 30);
});

test('перезарядка у атак: Паутина паука второй раз не летит, пока не вернулась', () => {
  let h = go(fighting('giant-spider'), hit('giant-spider-web'));
  assert.deepEqual(h.state.sum[0].rc, ['giant-spider-web']);
  const w = derive(h, rules).sum[0].attacks.find((/** @type {any} */ a) => a.with === 'giant-spider-web');
  assert.deepEqual(w.recharge, { at: 5, ready: false });
  delete h.state.sum[0].used;
  assert.equal(no(h, hit('giant-spider-web')), 'recharge');
  h = go(h, hit('giant-spider-bite'));
  okState(h);
});

test('мультиатака на выбор: укладываемся в один из вариантов', () => {
  const wight = go(fighting('wight'), hit('wight-longsword'));
  assert.equal(no(wight, hit('wight-longbow')), 'no-action', 'меч и лук вместе нельзя');
  assert.equal(no(go(wight, hit('wight-longsword')), hit('wight-drain')), 'no-action', 'третьего удара нет');
  assert.equal(no(go(wight, hit('wight-drain')), hit('wight-longsword')), 'no-action');
  assert.equal(no(go(fighting('wight'), hit('wight-longbow'), hit('wight-longbow')), hit('wight-longbow')), 'no-action');
  assert.equal(no(go(fighting('barbed-devil'), hit('barbed-devil-flame'), hit('barbed-devil-flame')), hit('barbed-devil-claw')), 'no-action');
  go(fighting('spined-devil'), hit('spined-devil-spine'), hit('spined-devil-spine'));
  go(fighting('babau'), hit('babau-claw'), use('babau-gaze'), hit('babau-spear'));
  go(fighting('blink-dog'), use('blink-dog-teleport'), hit('blink-dog-bite'));
});

test('Огненные удары мирмидона: три удара с огнём за одну перезарядку', () => {
  const h = go(fighting('fire-myrmidon'), hit('fire-myrmidon-scimitar-fire'), hit('fire-myrmidon-scimitar-fire'), hit('fire-myrmidon-scimitar-fire'));
  assert.deepEqual(h.state.sum[0].rc, ['fire-myrmidon-strikes']);
  assert.equal(no(h, hit('fire-myrmidon-scimitar-fire')), 'no-action');
  delete h.state.sum[0].used;
  assert.equal(no(h, hit('fire-myrmidon-scimitar-fire')), 'recharge');
  go(h, hit('fire-myrmidon-scimitar'), hit('fire-myrmidon-scimitar'), hit('fire-myrmidon-scimitar'));
});

test('лев: коготь действием, укус вдогонку бонусным, второго нет; то же у друида в облике', () => {
  const h = go(fighting('lion'), hit('lion-claw'), hit('lion-bite-again'));
  assert.equal(no(h, hit('lion-bite-again')), 'no-bonus');
  /** @type {any} */ let d = structuredClone(DRUID);
  delete d.state.conc;
  d.state.form = { id: 'lion', via: 'wild-shape', hp: { cur: 26 } };
  d = go(d, { t: 'turn.start' }, { t: 'attack', with: 'lion-claw' });
  assert.equal(no(d, { t: 'attack', with: 'lion-bite' }), 'no-action');
  d = go(d, { t: 'attack', with: 'lion-bite-again' });
  assert.equal(d.state.turn.used.bonus > 0 || d.state.turn.used.bonus === true, true);
  assert.notEqual(no(d, { t: 'attack', with: 'lion-bite-again' }), undefined);
});

/** @param {string} cls @param {string} sub @param {number} L @returns {any} */
function at(cls, sub, L) {
  /** @type {any} */ let out = null;
  walk(sub, standInBundle(), (lvl, hero) => { if (lvl === L) out = structuredClone(hero); }, cls);
  return out;
}

test('Танцующий предмет барда: числа от уровня барда, приказ бонусным, час', () => {
  const h = go(at('bard', 'creation', 6), { t: 'use', act: 'animating-performance' });
  const sh = derive(h, rules);
  const s = sh.sum[0];
  assert.deepEqual([s.id, s.ac, s.hp.max, s.turn, s.order], ['dancing-item', 16, 40, 'after-me', 'bonus']);
  assert.equal(s.attacks[0].hit, 3 + sh.mod.cha, 'атака заклинаний барда: БМ 3 + Харизма');
  assert.deepEqual(s.attacks[0].dmg, [{ d: '1d10 + 3', t: 'force' }]);
  okState(h);
  assert.equal(go(h, { t: 'rest.long' }).state.sum?.length || 0, 0, 'за отдых час прошёл');
});

test('Проклятый призрак: временные хиты, Харизма только к атаке, уходит с продолжительным отдыхом, короткий переживает', () => {
  const h = go(at('warlock', 'hexblade', 6), { t: 'use', act: 'accursed-specter' });
  const sh = derive(h, rules);
  const s = sh.sum[0];
  assert.deepEqual([s.id, s.hp.max, s.hp.temp, s.turn], ['specter', 22, 3, 'own-init']);
  assert.equal(s.attacks[0].hit, 4 + Math.max(0, sh.mod.cha));
  assert.deepEqual(s.attacks[0].dmg, [{ d: '3d6', t: 'necro' }]);
  assert.deepEqual(s.attacks[0].save, { ab: 'con', dc: 10, half: undefined });
  okState(h);
  assert.equal(go(h, { t: 'rest.short' }).state.sum.length, 1);
  assert.equal(go(h, { t: 'rest.long' }).state.sum?.length || 0, 0);
});

test('призывы: дух феи в облике зверя, сорвавшаяся фея, своя инициатива гончей, гомункул', () => {
  const sp = (/** @type {string} */ id) => real.spells.find((/** @type {any} */ x) => x.id === id);
  const fey = sp('conjure-fey').summon;
  assert.deepEqual([fey.from.type, fey.as, fey.loose], [['fey', 'beast'], ['fey'], { conc: true, stay: 'left' }]);
  assert.equal(sp('create-homunculus').summon.creature, 'homunculus');
  assert.equal(/** @type {any} */ (rules.acts.get('hound-of-ill-omen')).a.summon.turn, 'own-init');
});
