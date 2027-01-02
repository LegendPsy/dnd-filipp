// Друид как данные (этап F, часть 1): rules/2014/classes/druid/ — класс и круги «Книги игрока».
// Цифры сверяются с таблицей книги, переписанной руками ниже (DRUID_BOOK), а не с формулами данных.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rules2014 } from '../../rules/2014/index.js';
import { standInBundle, walk, SLOTS_BOOK } from './helpers.js';

/** Звери для проверки ограничений облика (только для теста): плавающий ПО 1/2, летающий ПО 1, сильный ПО 2 и 6. */
const BEASTS = [
  ['tst-swimmer', 0.5, { walk: 10, swim: 30 }],
  ['tst-flyer', 1, { walk: 10, fly: 80 }],
  ['tst-cr2', 2, { walk: 40 }],
  ['tst-cr6', 6, { walk: 40 }],
].map(([id, cr, speed]) => ({
  id, n: `Учебный ${id}`, book: 'mm', size: 'large', type: 'beast', align: 'none', ac: 12, hp: '4d10', hpAvg: 22, speed,
  ab: { str: 16, dex: 12, con: 14, int: 2, wis: 12, cha: 6 }, senses: { pp: 11 }, cr, xp: ({ 0.5: 100, 1: 200, 2: 450, 6: 2300 })[/** @type {number} */ (cr)],
  actions: [{ id: `${id}-bite`, n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 5, reach: 5, dmg: [{ d: '1d8 + 3', t: 'pierce' }] }],
}));

const base = standInBundle();
const bundle = { ...base, creatures: [...base.creatures, ...BEASTS] };
const rules = makeRules(bundle);

/**
 * Таблица «Друид» из книги по уровням 1–20 (PHB 2014 стр. 65; та же таблица на D&D Beyond Legacy и dnd.su 89-druid):
 * бонус мастерства, известные заговоры. Ячейки — таблица полного заклинателя (SLOTS_BOOK), у друида она та же.
 */
const DRUID_BOOK = [
  // ур, бм, заговоры
  [1, 2, 2], [2, 2, 2], [3, 2, 2], [4, 2, 3], [5, 3, 3], [6, 3, 3], [7, 3, 3], [8, 3, 3], [9, 4, 3], [10, 4, 4],
  [11, 4, 4], [12, 4, 4], [13, 5, 4], [14, 5, 4], [15, 5, 4], [16, 5, 4], [17, 6, 4], [18, 6, 4], [19, 6, 4], [20, 6, 4],
];

const CIRCLES = ['circle-of-the-land', 'circle-of-the-moon', 'circle-of-dreams', 'circle-of-the-shepherd', 'circle-of-spores', 'circle-of-stars', 'circle-of-wildfire'];

/** Лист друида круга sub на уровне L. @param {string} sub @param {number} L */
function at(sub, L) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero, sh) => { if (lvl === L) out = { hero: structuredClone(hero), sh }; }, 'druid');
  return out;
}

/** Команды подряд; отказ — ошибка теста. @param {any} hero @param {any[]} cmds @param {number[]} [vals] */
function run(hero, cmds, vals = []) {
  let i = 0;
  const src = () => vals[i++] - 1;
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

/** Код отказа команды. @param {any} hero @param {any} cmd */
const refused = (hero, cmd) => apply(hero, cmd, rules, { src: () => 0 }).no?.code;

test('в rules/2014 друид и семь кругов (PHB, XGE, TCE); подставной набор без ошибок', () => {
  const b = rules2014();
  assert.ok(b.classes.some((/** @type {any} */ c) => c.id === 'druid'));
  assert.deepEqual(b.subclasses.filter((/** @type {any} */ s) => s.cls === 'druid').map((/** @type {any} */ s) => s.id), CIRCLES);
  assert.deepEqual(checkRules(bundle), []);
});

test('таблица и владения друида по книге', () => {
  const c = rules.classes.get('druid');
  assert.equal(c.hd, 8);
  assert.deepEqual(c.saves, ['int', 'wis']);
  assert.deepEqual(c.cols.cantrips, DRUID_BOOK.map((r) => r[2]));
  assert.deepEqual(c.prof.armor, ['light', 'medium', 'shield']);
  assert.deepEqual(c.prof.weapons.slice().sort(), ['club', 'dagger', 'dart', 'javelin', 'mace', 'quarterstaff', 'scimitar', 'sickle', 'sling', 'spear']);
  assert.deepEqual(c.prof.tools, ['herbalism-kit']);
  assert.deepEqual(c.skills.from.slice().sort(), ['animals', 'arcana', 'insight', 'medicine', 'nature', 'perception', 'religion', 'survival']);
  assert.equal(c.skills.n, 2);
  assert.equal(c.gold, '2d4 * 10');
  assert.deepEqual(c.multi.need, { score: { wis: 13 } });
});

for (const sub of CIRCLES) {
  test(`${sub}: друид проходит уровни 1–20, всё по таблице книги`, () => {
    walk(sub, bundle, (L, hero, sh) => {
      const where = `уровень ${L}`;
      assert.deepEqual(checkHero(hero, rules), [], `${where}: герой записан правильно`);
      assert.deepEqual(sh.problems, [], `${where}: лист без ошибок`);
      const [, pb, cantrips] = DRUID_BOOK[L - 1];
      assert.equal(sh.pb, pb, `${where}: бонус мастерства`);
      const sc = sh.spellcasting.find((/** @type {any} */ x) => x.cls === 'druid');
      // заговоры класса; у Круга Земли со 2 уровня ещё один (отдельным выбором «Дополнительный заговор»)
      assert.equal(sc.cantrips.max, cantrips, `${where}: заговоры`);
      assert.deepEqual(sh.slots.map((/** @type {any} */ s) => s.max), SLOTS_BOOK[L - 1], `${where}: ячейки`);
      // Мудрость 15 весь путь (Увеличение уходит в Лов и Тел): мод +2
      assert.equal(sc.dc, 8 + pb + 2, `${where}: Сл заклинаний`);
      assert.equal(sc.atk, pb + 2, `${where}: атака заклинанием`);
      // хиты: 8 на 1 уровне, дальше среднее 5; Тел 14, каждое «Увеличение» (4, 8, 12, 16, 19) даёт +1: 16 с 8 уровня, 18 с 16-го
      const con = L >= 16 ? 4 : L >= 8 ? 3 : 2;
      assert.equal(sh.hp.max, 8 + 5 * (L - 1) + con * L, `${where}: хиты`);
      // Дикий облик: 2 использования со 2 уровня; на 20 — без ограничения
      assert.equal(sh.res['wild-shape']?.max ?? 0, L >= 2 ? 2 : 0, `${where}: Дикий облик`);
      assert.equal(!!sh.res['wild-shape']?.free, L === 20, `${where}: Архидруид`);
      assert.equal(sh.flags.castForm, L >= 18, `${where}: Заклинания зверя`);
      assert.ok(sh.langs.includes('druidic'), `${where}: Друидический язык`);
    }, 'druid');
  });
}

test('подготовка: модификатор Мудрости + уровень друида', () => {
  for (const L of [1, 5, 20]) {
    const { sh } = at('circle-of-the-moon', L);
    const sc = sh.spellcasting.find((/** @type {any} */ x) => x.cls === 'druid');
    assert.equal(sc.prep.max, 2 + L, `уровень ${L}`);
  }
});

test('Дикий облик: ПО 1/4 без плавания и полёта на 2, 1/2 с плаванием на 4, 1 с полётом на 8', () => {
  const rows = [
    [2, 'wolf', true], [2, 'tst-swimmer', false], [2, 'dire-wolf', false],
    [4, 'tst-swimmer', true], [4, 'tst-flyer', false], [4, 'dire-wolf', false],
    [8, 'tst-flyer', true], [8, 'brown-bear', true], [8, 'tst-cr2', false],
  ];
  for (const [L, creature, ok] of rows) {
    const { hero } = at('circle-of-the-land', /** @type {number} */ (L));
    const no = refused(hero, { t: 'use', act: 'wild-shape', opts: { creature } });
    assert.equal(no === undefined, ok, `уровень ${L}, ${creature}: ${no ?? 'можно'}`);
  }
});

test('Дикий облик: 2 раза, третий — после отдыха; облик на половину уровня в часах; у Архидруида без счёта', () => {
  const { hero } = at('circle-of-the-land', 6);
  let r = run(hero, [{ t: 'use', act: 'wild-shape', opts: { creature: 'wolf' } }]);
  assert.equal(r.hero.state.form.id, 'wolf');
  r = run(r.hero, [{ t: 'form.leave' }, { t: 'use', act: 'wild-shape', opts: { creature: 'wolf' } }, { t: 'form.leave' }]);
  assert.equal(refused(r.hero, { t: 'use', act: 'wild-shape', opts: { creature: 'wolf' } }), 'no-res');
  r = run(r.hero, [{ t: 'rest.short' }, { t: 'use', act: 'wild-shape', opts: { creature: 'wolf' } }]);
  assert.equal(r.hero.state.form.id, 'wolf');
  const sh = derive(at('circle-of-the-land', 6).hero, rules);
  assert.equal(sh.acts.find((/** @type {any} */ a) => a.id === 'wild-shape').form.hours, 3);
  // 20 уровень: сколько угодно раз
  let h = at('circle-of-the-land', 20).hero;
  for (let i = 0; i < 4; i++) h = run(h, [{ t: 'use', act: 'wild-shape', opts: { creature: 'brown-bear' } }, { t: 'form.leave' }]).hero;
  assert.equal(h.state.res?.['wild-shape'] ?? 0, 0, 'использования не тратятся');
});

test('Круг Луны: облик бонусным действием, ПО 1 на 2 уровне и уровень/3 с 6; лечение ячейкой в облике', () => {
  const cr = (/** @type {number} */ L) => derive(at('circle-of-the-moon', L).hero, rules).acts.find((/** @type {any} */ a) => a.id === 'wild-shape').form.cr;
  assert.deepEqual([2, 5, 6, 8, 9, 12, 18].map(cr), [1, 1, 2, 2, 3, 4, 6]);
  const { hero } = at('circle-of-the-moon', 6);
  assert.equal(refused(hero, { t: 'use', act: 'wild-shape-bonus', opts: { creature: 'tst-cr2' } }), undefined);
  assert.equal(refused(hero, { t: 'use', act: 'wild-shape-bonus', opts: { creature: 'tst-cr6' } }), 'form-cr');
  assert.equal(refused(hero, { t: 'use', act: 'moon-heal', opts: { slot: 1 } }), 'if', 'лечение — только в облике');
  const sh = derive(at('circle-of-the-moon', 6).hero, rules);
  assert.equal(sh.flags.atkMagic, false, 'Первобытный удар — только в облике');
  const moon10 = derive(at('circle-of-the-moon', 10).hero, rules);
  const ews = moon10.acts.find((/** @type {any} */ a) => a.id === 'elemental-wild-shape');
  assert.deepEqual(ews.pay, [{ res: 'wild-shape', n: 2 }]);
  const moon14 = derive(at('circle-of-the-moon', 14).hero, rules);
  assert.ok(moon14.spells.some((/** @type {any} */ s) => s.id === 'alter-self'), 'Тысяча обликов: Смена обличья');
});

test('Круг Земли: заклинания местности подготовлены на 3, 5, 7, 9 уровнях и не входят в лимит', () => {
  const ids = (/** @type {number} */ L) => derive(at('circle-of-the-land', L).hero, rules).spells.filter((/** @type {any} */ s) => s.how === 'prepared').map((/** @type {any} */ s) => s.id).sort();
  // autoPick выбирает первую местность группы — Арктику
  assert.deepEqual(ids(2), []);
  assert.deepEqual(ids(3), ['hold-person', 'spike-growth']);
  assert.deepEqual(ids(5), ['hold-person', 'sleet-storm', 'slow', 'spike-growth']);
  assert.deepEqual(ids(9), ['commune-with-nature', 'cone-of-cold', 'freedom-of-movement', 'hold-person', 'ice-storm', 'sleet-storm', 'slow', 'spike-growth']);
  const g = rules.groups.get('land-terrain');
  assert.equal(g?.length, 8, 'восемь местностей');
});

test('Круг Земли: Естественное восстановление — сумма кругов до половины уровня (вверх), не выше 5, раз в день', () => {
  const { hero } = at('circle-of-the-land', 7);
  // потрачены: две ячейки 1 круга, одна 2-го, одна 3-го; предел 4
  hero.state.slots = { used: { 1: 2, 2: 1, 3: 1 } };
  hero.state.rest = { k: 'short' };
  assert.equal(refused(hero, { t: 'use', act: 'natural-recovery', opts: { slots: [3, 2] } }), 'bad', '3 + 2 = 5 больше 4');
  assert.equal(refused(hero, { t: 'use', act: 'natural-recovery', opts: { slots: [4] } }), 'bad', 'ячейка 4 круга не потрачена');
  assert.equal(refused(hero, { t: 'use', act: 'natural-recovery', opts: {} }), 'need');
  const r = run(hero, [{ t: 'use', act: 'natural-recovery', opts: { slots: [3, 1] } }]);
  assert.deepEqual(r.hero.state.slots.used, { 1: 1, 2: 1 });
  assert.equal(refused(r.hero, { t: 'use', act: 'natural-recovery', opts: { slots: [1] } }), 'used', 'раз до продолжительного отдыха');
  // на 20 уровне ячейки 6+ нельзя, даже если предел 10
  const h20 = at('circle-of-the-land', 20).hero;
  h20.state.slots = { used: { 6: 1, 1: 1 } };
  h20.state.rest = { k: 'short' };
  assert.equal(refused(h20, { t: 'use', act: 'natural-recovery', opts: { slots: [6] } }), 'bad');
});

test('Круг Земли: Защита природы — иммунитет к яду и отравлению, болезням', () => {
  const { sh } = at('circle-of-the-land', 10);
  assert.ok(sh.defense.imm.includes('poi'));
  assert.ok(sh.defense.cimm.includes('poisoned'));
  assert.ok(sh.defense.immune.includes('disease'));
  assert.ok(!sh.defense.cimm.includes('charmed'), 'очарование — только от элементалей и фей: подсказка, не всегда');
});

/** Действие листа по id. @param {any} sh @param {string} id */
const act = (sh, id) => sh.acts.find((/** @type {any} */ a) => a.id === id);

test('Круг Снов: запас к6 = уровень друида, Скрытые тропы = мод. Мудрости, Бродящий в снах раз в день', () => {
  const { sh } = at('circle-of-dreams', 14);
  assert.equal(sh.res['summer-balm'].max, 14);
  assert.equal(sh.res['hidden-paths'].max, 2);
  assert.equal(sh.res['walker-in-dreams'].max, 1);
  assert.deepEqual(['dream', 'scrying', 'teleportation-circle'].map((x) => act(sh, `walker-in-dreams-${x}`)?.spell), ['dream', 'scrying', 'teleportation-circle']);
  const { hero } = at('circle-of-dreams', 6);
  assert.equal(refused(hero, { t: 'use', act: 'balm-of-the-summer-court', opts: { n: 4, self: true } }), 'bad', 'на 6 уровне — не больше 3 костей');
  hero.state.hp.cur = 10;
  const r = run(hero, [{ t: 'use', act: 'balm-of-the-summer-court', opts: { n: 3, self: true } }], [6, 5, 4]);
  assert.equal(r.hero.state.res['summer-balm'], 3, 'потрачено 3 кости из 6');
  assert.equal(r.hero.state.hp.cur, 25, '10 + 6 + 5 + 4');
  assert.equal(r.hero.state.hp.temp, 3, 'временный хит за каждую кость');
});

test('Круг Пастыря: Сильван без заклинания «Разговор с животными», дух-тотем раз до короткого отдыха', () => {
  const { sh, hero } = at('circle-of-the-shepherd', 2);
  assert.ok(sh.langs.includes('sylvan'));
  assert.ok(!sh.spells.some((/** @type {any} */ x) => x.id === 'speak-with-animals'), 'звери понимают речь, но заклинания нет');
  assert.equal(sh.res['spirit-totem'].max, 1);
  const r = run(hero, [{ t: 'use', act: 'spirit-totem-bear', opts: { self: true } }]);
  assert.equal(refused(r.hero, { t: 'use', act: 'spirit-totem-hawk' }), 'no-res');
  assert.equal(Number(act(sh, 'spirit-totem-bear').thp), 7, 'временные хиты 5 + уровень друида');
  const four = act(at('circle-of-the-shepherd', 14).sh, 'faithful-summons');
  assert.deepEqual([four.cost, four.summon.like, four.summon.n], ['free', 'conjure-animals', 4], 'четыре зверя, как «Призыв животных», без действия');
});

test('Круг Спор: Ореол 1к4 → 1к6 → 1к8 → 1к10, кость дважды при сущности; сущность 4 врем. хита за уровень; Грибное тело', () => {
  const dice = (/** @type {number} */ L, /** @type {string} */ id) => act(at('circle-of-spores', L).sh, id)?.dmg?.[0]?.d;
  assert.deepEqual([2, 6, 10, 14].map((L) => dice(L, 'halo-of-spores')), ['1d4', '1d6', '1d8', '1d10']);
  assert.deepEqual([2, 14].map((L) => dice(L, 'halo-of-spores-symbiotic')), ['2d4', '2d10']);
  const { hero, sh } = at('circle-of-spores', 6);
  assert.equal(Number(act(sh, 'symbiotic-entity').thp), 24);
  const r = run(hero, [{ t: 'use', act: 'symbiotic-entity' }]);
  assert.equal(r.hero.state.hp.temp, 24);
  assert.equal(r.hero.state.res['wild-shape'], 1, 'тратит Дикий облик');
  assert.equal(sh.res['fungal-infestation'].max, 2);
  const s14 = at('circle-of-spores', 14).sh;
  for (const k of ['blinded', 'deafened', 'frightened', 'poisoned']) assert.ok(s14.defense.cimm.includes(k), k);
  const s2 = at('circle-of-spores', 2).sh;
  assert.ok(s2.spells.some((/** @type {any} */ x) => x.id === 'chill-touch'), 'Леденящее прикосновение со 2 уровня');
});

test('Круг Звёзд: Направляющий снаряд без ячейки = бонус мастерства; Лучник 1к8 → 2к8; сопротивление в облике с 14', () => {
  const s2 = at('circle-of-stars', 2).sh;
  assert.equal(s2.res['guiding-bolt'].max, 2);
  assert.ok(s2.spells.some((/** @type {any} */ x) => x.id === 'guidance'));
  const archer = (/** @type {number} */ L) => {
    const r = run(at('circle-of-stars', L).hero, [{ t: 'use', act: 'starry-form-archer' }]);
    return act(derive(r.hero, rules), 'starry-archer-shot')?.dmg?.[0]?.d;
  };
  assert.deepEqual([2, 10].map(archer), ['1d8 + 2', '2d8 + 2']);
  assert.equal(at('circle-of-stars', 6).sh.res['cosmic-omen'].max, 3);
  const { hero } = at('circle-of-stars', 14);
  const r = run(hero, [{ t: 'use', act: 'starry-form-dragon' }]);
  const sh = derive(r.hero, rules);
  for (const t of ['blunt', 'pierce', 'slash']) assert.ok(sh.defense.res.includes(t), t);
  assert.equal(sh.speed.fly, 20, 'Дракон с 10 уровня: полёт 20');
  assert.equal(r.hero.state.res['wild-shape'], 1);
});

test('Круг Дикого Огня: заклинания круга со 2 уровня; дух за Дикий облик; Прижигающее пламя = бонус мастерства', () => {
  const s2 = at('circle-of-wildfire', 2).sh;
  const prep = s2.spells.filter((/** @type {any} */ x) => x.how === 'prepared').map((/** @type {any} */ x) => x.id).sort();
  assert.deepEqual(prep, ['burning-hands', 'cure-wounds']);
  assert.deepEqual(act(s2, 'summon-wildfire-spirit').pay, [{ res: 'wild-shape', n: 1 }]);
  assert.equal(at('circle-of-wildfire', 10).sh.res['cauterizing-flames'].max, 4);
  assert.equal(act(at('circle-of-wildfire', 10).sh, 'cauterizing-flames-heal').heal, '2d10 + 2');
});
