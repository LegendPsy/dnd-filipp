// Варвар как данные (этап F): rules/2014/classes/barbarian/ — класс, Ярость, Защита без доспехов, Безрассудная атака, пути.
// Цифры сверяются с таблицей книги, переписанной руками ниже (BARB_BOOK), а не с формулами данных.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { rollInfo } from '../../engine/core/rolls.js';
import { apply } from '../../engine/core/apply.js';
import { rules2014 } from '../../rules/2014/index.js';
import { standInBundle, walk } from './helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/**
 * Таблица «Варвар» из книги по уровням 1–20 (PHB 2014 стр. 47; английский оригинал, зеркало 5etools, редакция classic):
 * бонус мастерства, Ярость (сколько раз; 0 — без ограничения), урон Ярости.
 */
const BARB_BOOK = [
  // ур, бм, ярость, урон ярости
  [1, 2, 2, 2], [2, 2, 2, 2], [3, 2, 3, 2], [4, 2, 3, 2], [5, 3, 3, 2], [6, 3, 4, 2], [7, 3, 4, 2], [8, 3, 4, 2], [9, 4, 4, 3], [10, 4, 4, 3],
  [11, 4, 4, 3], [12, 4, 5, 3], [13, 5, 5, 3], [14, 5, 5, 3], [15, 5, 5, 3], [16, 5, 5, 4], [17, 6, 6, 4], [18, 6, 6, 4], [19, 6, 6, 4], [20, 6, 0, 4],
];

const PATHS = ['berserker', 'totem-warrior', 'battlerager', 'ancestral-guardian', 'storm-herald', 'zealot', 'beast', 'wild-magic-barbarian', 'giant'];

/** Лист варвара пути sub на уровне L. @param {string} sub @param {number} L @param {Record<string, any>} [prefer] */
function at(sub, L, prefer = {}) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero, sh) => { if (lvl === L) out = { hero: structuredClone(hero), sh }; }, 'barbarian', prefer);
  return out;
}

/** Команды подряд; отказ — ошибка теста. vals — что выпадет на костях по очереди. @param {any} hero @param {any[]} cmds @param {number[]} [vals] */
function run(hero, cmds, vals = []) {
  let i = 0;
  const src = () => (vals[i++] ?? 1) - 1;
  let h = hero;
  /** @type {any} */
  let r = null;
  for (const cmd of cmds) {
    r = apply(h, cmd, rules, { src });
    assert.equal(r.no, undefined, `${cmd.t} ${cmd.act ?? ''}: отказ «${r.no?.n}»`);
    h = r.hero;
  }
  return r;
}

/** Дать герою вещь в руки или на тело. @param {any} hero @param {string} id @param {string} eq */
function wear(hero, id, eq) {
  hero.bag.items.push({ uid: `t-${id}`, id, n: 1, eq });
  return hero;
}

test('в rules/2014 варвар и пути; подставной набор без ошибок', () => {
  const b = rules2014();
  assert.ok(b.classes.some((/** @type {any} */ c) => c.id === 'barbarian'));
  assert.deepEqual(b.subclasses.filter((/** @type {any} */ s) => s.cls === 'barbarian').map((/** @type {any} */ s) => s.id), PATHS);
  assert.deepEqual(checkRules(bundle), []);
});

test('таблица и владения варвара по книге', () => {
  const c = rules.classes.get('barbarian');
  assert.equal(c.hd, 12);
  assert.deepEqual(c.saves, ['str', 'con']);
  assert.deepEqual(c.prof.armor, ['light', 'medium', 'shield']);
  assert.deepEqual(c.prof.weapons, ['simple', 'martial']);
  assert.equal(c.skills.n, 2);
  assert.deepEqual(c.skills.from.slice().sort(), ['animals', 'athletics', 'intimidation', 'nature', 'perception', 'survival']);
  assert.deepEqual(c.multi.need, { score: { str: 13 } });
  assert.deepEqual(c.multi.prof, { armor: ['shield'], weapons: ['simple', 'martial'] });
  assert.equal(c.gold, '2d4 * 10');
  assert.equal(c.cast, undefined, 'своих заклинаний у варвара нет');
  assert.deepEqual(c.cols.rages.slice(0, 19), BARB_BOOK.slice(0, 19).map((r) => r[2]));
  assert.deepEqual(c.cols.rage, BARB_BOOK.map((r) => r[3]));
  assert.equal(c.sub.at, 3);
  assert.deepEqual(Object.entries(c.levels).filter(([, f]) => /** @type {string[]} */ (f).includes('asi')).map(([l]) => Number(l)), [4, 8, 12, 16, 19]);
});

for (const sub of PATHS) {
  test(`${sub}: 1→20 по таблице книги, герой без ошибок`, () => {
    walk(sub, bundle, (L, hero, sh) => {
      const [, pb, rages] = BARB_BOOK[L - 1];
      assert.equal(sh.pb, pb, `бонус мастерства на ${L}`);
      if (rages) assert.equal(sh.res.rage.max, rages, `Ярость на ${L}`);
      else assert.ok(sh.res.rage.free, 'на 20 Ярость без ограничения');
      assert.equal(sh.attacksPerAction, L >= 5 ? 2 : 1, `Дополнительная атака на ${L}`);
      // Защита без доспехов: 10 + Ловкость + Телосложение
      assert.equal(sh.ac, 10 + sh.mod.dex + sh.mod.con, `КД на ${L}`);
      const acts = sh.acts.map((/** @type {any} */ a) => a.id);
      assert.ok(acts.includes('rage'));
      assert.equal(acts.includes('reckless-attack'), L >= 2, `Безрассудная атака на ${L}`);
      assert.equal(acts.includes('relentless-rage'), L >= 11, `Непреклонная ярость на ${L}`);
      // тифлинг 30 футов, Быстрое передвижение +10 с 5
      assert.equal(sh.speed.walk, L >= 5 ? 40 : 30, `скорость на ${L}`);
      assert.equal(rollInfo(sh, { kind: 'init' }).adv > 0, L >= 7, `Дикий инстинкт на ${L}`);
      // Первобытное знание («Котёл Таши»): навык на 3 и на 10
      const pk = hero.build.lv.flatMap((/** @type {any} */ e) => e.picks['primal-knowledge-skill'] || []);
      assert.equal(pk.length, (L >= 3 ? 1 : 0) + (L >= 10 ? 1 : 0), `Первобытное знание на ${L}`);
      assert.equal(sh.hd['12'].max, L);
      assert.deepEqual(checkHero(hero, rules), [], `ошибки героя на ${L}`);
    }, 'barbarian');
  });
}

test('Защита без доспехов: щит можно, с доспехом — нет', () => {
  const { hero, sh } = at('berserker', 1);
  const base = 10 + sh.mod.dex + sh.mod.con;
  assert.equal(derive(wear(structuredClone(hero), 'shield', 'shield'), rules).ac, base + 2);
  assert.equal(derive(wear(structuredClone(hero), 'hide-armor', 'armor'), rules).ac, 12 + Math.min(2, sh.mod.dex));
});

test('Ярость: преимущество на Силу, сопротивление дробящему, колющему, рубящему, урон по таблице, без заклинаний', () => {
  for (const L of [1, 9, 16]) {
    const hero = wear(at('berserker', L).hero, 'greataxe', 'both');
    const before = derive(hero, rules);
    const r = run(hero, [{ t: 'use', act: 'rage' }]);
    const sh = derive(r.hero, rules);
    assert.equal(r.hero.state.res.rage, 1, 'одна Ярость потрачена');
    // тифлинг и так сопротивляется огню
    assert.deepEqual(sh.defense.res.filter((/** @type {string} */ t) => !before.defense.res.includes(t)).sort(), ['blunt', 'pierce', 'slash']);
    assert.ok(rollInfo(sh, { kind: 'save', ab: 'str' }).adv > 0);
    assert.ok(rollInfo(sh, { kind: 'check', ab: 'str' }).adv > 0);
    assert.ok(sh.no.cast, 'заклинания в Ярости нельзя');
    const axe = (/** @type {any} */ s) => s.attacks.find((/** @type {any} */ a) => a.with === 'greataxe');
    const plus = (/** @type {string} */ d) => Number(/[+-]\s*(\d+)$/.exec(d)?.[1] ?? 0);
    assert.equal(plus(axe(sh).dmg) - plus(axe(before).dmg), BARB_BOOK[L - 1][3], `урон Ярости на ${L}`);
  }
});

test('Ярость в тяжёлом доспехе — без пользы', () => {
  const hero = wear(at('berserker', 3).hero, 'chain-mail', 'armor');
  const sh = derive(run(hero, [{ t: 'use', act: 'rage' }]).hero, rules);
  assert.deepEqual(sh.defense.res, derive(hero, rules).defense.res);
  // доспех без владения — даже помеха на Силу; преимущества Ярости нет
  assert.ok(rollInfo(sh, { kind: 'save', ab: 'str' }).adv <= 0);
});

test('Ярость: раз в ход по таблице, кончаются до продолжительного отдыха; на 20 без ограничения', () => {
  let h = at('berserker', 1).hero;
  h = run(h, [{ t: 'use', act: 'rage' }, { t: 'act.end', id: 'rage' }, { t: 'use', act: 'rage' }, { t: 'act.end', id: 'rage' }]).hero;
  assert.ok(apply(h, { t: 'use', act: 'rage' }, rules, {}).no, 'третья Ярость на 1 уровне — отказ');
  h = run(h, [{ t: 'rest.long' }]).hero;
  assert.equal(h.state.res.rage ?? 0, 0);
  const top = at('berserker', 20).hero;
  let t = top;
  for (let i = 0; i < 8; i++) t = run(t, [{ t: 'use', act: 'rage' }, { t: 'act.end', id: 'rage' }]).hero;
});

test('Безрассудная атака: преимущество на рукопашные атаки на Силе, по вам — тоже', () => {
  const hero = at('berserker', 2).hero;
  const sh = derive(run(hero, [{ t: 'turn.start' }, { t: 'use', act: 'reckless-attack' }]).hero, rules);
  assert.ok(rollInfo(sh, { kind: 'attacked' }).adv > 0);
  const fist = sh.attacks.find((/** @type {any} */ a) => a.kind === 'unarmed');
  assert.ok(rollInfo(sh, { kind: 'attack', attack: fist }).adv > 0);
  // дальнобойная атака — без преимущества
  assert.equal(rollInfo(sh, { kind: 'attack', attack: { ...fist, range: 'ranged', ab: 'dex' } }).adv, 0);
});

test('Сокрушительный критический удар: 1, 2, 3 лишние кости с 9, 13, 17 уровня', () => {
  for (const [L, n] of [[8, 0], [9, 1], [13, 2], [17, 3]]) {
    const sh = derive(wear(at('berserker', L).hero, 'greataxe', 'both'), rules);
    assert.equal(sh.attacks.find((/** @type {any} */ a) => a.with === 'greataxe').critDice, n, `на ${L}`);
  }
});

test('Непреклонная ярость: в Ярости 0 хитов — спасбросок Телосложения Сл 10, потом 15; вне Ярости не срабатывает', () => {
  const hero = at('berserker', 11).hero;
  const raging = run(hero, [{ t: 'use', act: 'rage' }]).hero;
  const sh = derive(raging, rules);
  const save = sh.saves.con.v;
  // первый раз: Сл 10 — нужно выкинуть 10 − бонус
  const need1 = Math.max(1, 10 - save);
  const r1 = run(raging, [{ t: 'hp.damage', n: sh.hp.max, type: 'force' }], [need1]);
  assert.equal(r1.hero.state.hp.cur, 1, 'первый раз — 1 хит');
  // второй раз: Сл 15; столько же на кости — мало, если бонус меньше 5
  const need2 = Math.max(1, 15 - save);
  const r2 = run(r1.hero, [{ t: 'hp.damage', n: 5, type: 'force' }], [need2]);
  assert.equal(r2.hero.state.hp.cur, 1, 'второй раз, Сл 15 — 1 хит');
  if (need2 > 1) {
    const r3 = run(r1.hero, [{ t: 'hp.damage', n: 5, type: 'force' }], [need2 - 1]);
    assert.equal(r3.hero.state.hp.cur, 0, 'на единицу меньше Сл 15 — 0 хитов');
  }
  // без Ярости — сразу 0
  const calm = run(hero, [{ t: 'hp.damage', n: sh.hp.max, type: 'force' }], [20]);
  assert.equal(calm.hero.state.hp.cur, 0);
});

test('Первобытный чемпион: Сила и Телосложение +4, предел 24', () => {
  const s19 = at('berserker', 19).sh;
  const s20 = at('berserker', 20).sh;
  assert.equal(s20.scores.con, Math.min(24, s19.scores.con + 4));
  assert.equal(s20.scores.str, Math.min(24, s19.scores.str + 4));
  // Сила уже 20 — станет 24, не больше
  const h = at('berserker', 20).hero;
  h.build.base.str = 20;
  h.build.base.con = 20;
  const sh = derive(h, rules);
  assert.equal(sh.scores.str, 24);
  assert.equal(sh.scores.con, 24);
});

test('Берсерк: бешенство даёт атаку бонусным действием; в Ярости не очаровать и не испугать с 6 уровня', () => {
  const h3 = at('berserker', 3).hero;
  const r = run(h3, [{ t: 'use', act: 'rage' }, { t: 'use', act: 'frenzy' }]);
  assert.ok(derive(r.hero, rules).acts.some((/** @type {any} */ a) => a.id === 'frenzy-attack'));
  assert.ok(apply(h3, { t: 'use', act: 'frenzy' }, rules, {}).no, 'без Ярости бешенства нет');
  const h6 = at('berserker', 6).hero;
  assert.deepEqual(derive(h6, rules).defense.cimm, []);
  assert.deepEqual(derive(run(h6, [{ t: 'use', act: 'rage' }]).hero, rules).defense.cimm.slice().sort(), ['charmed', 'frightened']);
  const ip = at('berserker', 10).sh.acts.find((/** @type {any} */ a) => a.id === 'intimidating-presence');
  assert.equal(ip.save.dc, 8 + at('berserker', 10).sh.pb + at('berserker', 10).sh.mod.cha);
});

test('Тотемный воин: медведь — сопротивление всему, кроме психической энергии, в Ярости', () => {
  const { hero } = at('totem-warrior', 3, { 'totem-spirit-pick': 'totem-spirit-bear' });
  const sh = derive(run(hero, [{ t: 'use', act: 'rage' }]).hero, rules);
  assert.equal(sh.defense.res.length, 12);
  assert.ok(!sh.defense.res.includes('psy'));
  assert.deepEqual(derive(hero, rules).defense.res, ['fire'], 'без Ярости — только огонь тифлинга');
});

test('Тотемный воин: лось +15 футов в Ярости; орёл — полёт со скоростью ходьбы на 14; заклинания-ритуалы', () => {
  const elk = at('totem-warrior', 3, { 'totem-spirit-pick': 'totem-spirit-elk' }).hero;
  assert.equal(derive(run(elk, [{ t: 'use', act: 'rage' }]).hero, rules).speed.walk, 45);
  const eagle = at('totem-warrior', 14, { 'attunement-pick': 'attunement-eagle' }).hero;
  const sh = derive(run(eagle, [{ t: 'use', act: 'rage' }]).hero, rules);
  assert.equal(sh.speed.fly, sh.speed.walk);
  const ids = at('totem-warrior', 10).sh.spells.map((/** @type {any} */ s) => s.id);
  for (const id of ['beast-sense', 'speak-with-animals', 'commune-with-nature']) assert.ok(ids.includes(id), id);
});

test('Тотемный воин: аспект тигра — два навыка из четырёх', () => {
  const { hero, sh } = at('totem-warrior', 6, { 'aspect-pick': 'aspect-tiger' });
  const picked = hero.build.lv.flatMap((/** @type {any} */ e) => e.picks['aspect-tiger-skills'] || []);
  assert.equal(picked.length, 2);
  for (const s of picked) assert.ok(sh.skills[s].prof >= 1, s);
});

test('Буйный бойец: удар шипами в Ярости; временные хиты от Безрассудной атаки; Рывок бонусным действием', () => {
  const h = at('battlerager', 10).hero;
  assert.ok(apply(h, { t: 'attack', with: 'armor-spikes' }, rules, {}).no, 'без Ярости шипов нет');
  // шипы есть только у шипастого доспеха (SCAG 121)
  const rage = run(h, [{ t: 'use', act: 'rage' }]).hero;
  assert.equal(derive(rage, rules).acts.find((/** @type {any} */ a) => a.id === 'armor-spikes').ok, false, 'без шипастого доспеха шипов нет');
  const spiked = structuredClone(rage);
  spiked.bag.items = [{ uid: 'sp', id: 'spiked-armor', eq: 'armor' }];
  assert.equal(derive(spiked, rules).acts.find((/** @type {any} */ a) => a.id === 'armor-spikes').ok, true);
  assert.equal(derive(spiked, rules).acts.find((/** @type {any} */ a) => a.id === 'spiked-grapple').ok, true);
  const r = run(h, [{ t: 'turn.start' }, { t: 'use', act: 'rage' }, { t: 'use', act: 'reckless-attack' }, { t: 'use', act: 'reckless-abandon' }]);
  const sh = derive(r.hero, rules);
  assert.equal(r.hero.state.hp.temp, Math.max(1, sh.mod.con));
  assert.ok(sh.acts.some((/** @type {any} */ a) => a.id === 'battlerager-charge' && a.ok !== false));
});

test('Предок-хранитель: Щит духов 2к6 → 3к6 → 4к6', () => {
  for (const [L, n] of [[6, 2], [10, 3], [14, 4]]) {
    const sh = at('ancestral-guardian', L).sh;
    assert.equal(sh.acts.find((/** @type {any} */ a) => a.id === 'spirit-shield').roll, `${n}d6`, `на ${L}`);
  }
  assert.equal(at('ancestral-guardian', 10).sh.res['consult-the-spirits'].max, 1);
});

test('Глашатай бури: пустыня — огонь по таблице, сопротивление огню с 6; море — плавание 30 и дыхание под водой', () => {
  for (const [L, n] of /** @type {Array<[number, string]>} */ ([[3, '2'], [5, '3'], [10, '4'], [15, '5'], [20, '6']])) {
    const sh = at('storm-herald', L, { 'storm-env': 'storm-desert' }).sh;
    assert.equal(sh.acts.find((/** @type {any} */ a) => a.id === 'storm-aura-desert').dmg[0].d, n, `пустыня на ${L}`);
  }
  assert.ok(!at('storm-herald', 5, { 'storm-env': 'storm-desert' }).sh.defense.res.includes('elec'));
  const sea = at('storm-herald', 6, { 'storm-env': 'storm-sea' }).sh;
  assert.ok(sea.defense.res.includes('elec'));
  assert.equal(sea.speed.swim, 30);
  assert.ok(sea.flags.breatheWater);
  const sea3 = at('storm-herald', 3, { 'storm-env': 'storm-sea' }).sh;
  assert.ok(!sea3.defense.res.includes('elec'), 'Душа бури — с 6 уровня');
  assert.equal(sea3.acts.find((/** @type {any} */ a) => a.id === 'storm-aura-sea').save.dc, 8 + sea3.pb + sea3.mod.con);
});

test('Фанатик: Божественная ярость 1к6 + половина уровня выбранным видом, раз в ход, в Ярости', () => {
  for (const [L, k] of [[3, 1], [6, 3], [11, 5], [20, 10]]) {
    const h = at('zealot', L, { 'divine-fury-type': 'divine-fury-rad' }).hero;
    const r = run(h, [{ t: 'use', act: 'rage' }, { t: 'use', act: 'divine-fury' }], [4]);
    const roll = r.events.filter((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'dmg')[0];
    assert.equal(roll.total, 4 + k, `урон на ${L}`);
    assert.equal(r.hero.state.res['divine-fury'], 1);
  }
  assert.equal(at('zealot', 10).sh.res['zealous-presence'].max, 1);
});

test('Зверь: облик даёт природное оружие; Звериная душа — лазание; Заразная ярость — бонус мастерства раз', () => {
  const h = at('beast', 3).hero;
  const sh = derive(run(h, [{ t: 'use', act: 'rage' }, { t: 'use', act: 'beast-claws' }]).hero, rules);
  assert.ok(sh.acts.some((/** @type {any} */ a) => a.id === 'claws'));
  const h6 = at('beast', 6).hero;
  h6.state.modes = { 'bestial-soul': 'climb' };
  const s6 = derive(h6, rules);
  assert.equal(s6.speed.climb, s6.speed.walk);
  const s10 = at('beast', 10).sh;
  assert.equal(s10.res['infectious-fury'].max, s10.pb);
  assert.equal(s10.acts.find((/** @type {any} */ a) => a.id === 'infectious-fury').save.dc, 8 + s10.pb + s10.mod.con);
});

test('Дикая магия: к8 по таблице, Чутьё магии — бонус мастерства раз; строки таблицы на месте', () => {
  const sh = at('wild-magic-barbarian', 3).sh;
  assert.equal(sh.res['magic-awareness'].max, sh.pb);
  assert.equal(sh.acts.find((/** @type {any} */ a) => a.id === 'barbarian-wild-surge').roll, '1d8');
  const t = /** @type {any} */ (rules.acts.get('barbarian-wild-surge')).a.table;
  assert.deepEqual(t.map((/** @type {any} */ r) => r[3]), [1, 2, 3, 4, 5, 6, 7, 8].map((k) => `barb-surge-${k}`));
});

test('Великан: Великаний язык и заговор на Мудрости; Стихийный тесак 1к6 → 2к6', () => {
  const s3 = at('giant', 3).sh;
  assert.ok(s3.langs.includes('giant'));
  assert.ok(s3.spells.some((/** @type {any} */ s) => ['druidcraft', 'thaumaturgy'].includes(s.id)));
  for (const [L, n] of [[6, 1], [14, 2]]) {
    const ways = /** @type {any} */ (rules.acts.get('elemental-cleaver')).a.eff.pick;
    assert.equal(ways.length, 5, 'кислота, холод, огонь, звук, электричество');
    assert.match(JSON.stringify(ways[0].mods), /6:1, 14:2/, 'с 14 уровня две кости');
    const sh = at('giant', L).sh;
    assert.ok(sh.acts.some((/** @type {any} */ a) => a.id === 'elemental-cleaver'), `на ${L}, костей ${n}`);
  }
});
