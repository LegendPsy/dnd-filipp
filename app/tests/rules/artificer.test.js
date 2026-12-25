// Изобретатель как данные (этап F): rules/2014/classes/artificer/ — класс, вливания, специализации «Котла Таши».
// Цифры сверяются с таблицей книги, переписанной руками ниже (ARTIFICER_BOOK), а не с формулами данных.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { derive } from '../../engine/core/derive.js';
import { apply } from '../../engine/core/apply.js';
import { rules2014 } from '../../rules/2014/index.js';
import { standInBundle, walk } from './helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/**
 * Таблица «Изобретатель» из книги по уровням 1–20 (TCE стр. 10; английский оригинал, зеркало 5etools class-artificer.json):
 * бонус мастерства, известные вливания, вещи с вливанием, известные заговоры, ячейки кругов 1–5.
 */
const ARTIFICER_BOOK = [
  // ур, бм, влив., вещи, загов., ячейки
  [1, 2, 0, 0, 2, [2]], [2, 2, 4, 2, 2, [2]], [3, 2, 4, 2, 2, [3]], [4, 2, 4, 2, 2, [3]], [5, 3, 4, 2, 2, [4, 2]],
  [6, 3, 6, 3, 2, [4, 2]], [7, 3, 6, 3, 2, [4, 3]], [8, 3, 6, 3, 2, [4, 3]], [9, 4, 6, 3, 2, [4, 3, 2]], [10, 4, 8, 4, 3, [4, 3, 2]],
  [11, 4, 8, 4, 3, [4, 3, 3]], [12, 4, 8, 4, 3, [4, 3, 3]], [13, 5, 8, 4, 3, [4, 3, 3, 1]], [14, 5, 10, 5, 4, [4, 3, 3, 1]], [15, 5, 10, 5, 4, [4, 3, 3, 2]],
  [16, 5, 10, 5, 4, [4, 3, 3, 2]], [17, 6, 10, 5, 4, [4, 3, 3, 3, 1]], [18, 6, 12, 6, 4, [4, 3, 3, 3, 1]], [19, 6, 12, 6, 4, [4, 3, 3, 3, 2]], [20, 6, 12, 6, 4, [4, 3, 3, 3, 2]],
];

const SUBS = ['alchemist', 'armorer', 'artillerist', 'battle-smith'];

/** Лист изобретателя специальности sub на уровне L. @param {string} sub @param {number} L @param {Record<string, any>} [prefer] */
function at(sub, L, prefer = {}) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero, sh) => { if (lvl === L) out = { hero: structuredClone(hero), sh }; }, 'artificer', prefer);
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

/** Все ответы на выбор id по уровням. @param {any} hero @param {string} id */
const picked = (hero, id) => hero.build.lv.flatMap((/** @type {any} */ e) => [e.picks[id] ?? []].flat());

/** Изобретатель специальности sub на уровне L, у которого вливания 2 уровня — list (остальные уровни как выбрал walk). @param {string} sub @param {number} L @param {string[]} list */
function withInfusions(sub, L, list) {
  const { hero } = at(sub, L);
  const later = new Set(hero.build.lv.slice(2).flatMap((/** @type {any} */ e) => e.picks['artificer-infusions'] || []));
  assert.ok(list.every((id) => !later.has(id)), 'вливания 2 уровня не повторяются позже');
  hero.build.lv[1].picks['artificer-infusions'] = list;
  assert.deepEqual(checkHero(hero, rules), []);
  return { hero, sh: derive(hero, rules) };
}

test('в rules/2014 изобретатель и четыре специализации; подставной набор без ошибок', () => {
  const b = rules2014();
  assert.ok(b.classes.some((/** @type {any} */ c) => c.id === 'artificer'));
  assert.deepEqual(b.subclasses.filter((/** @type {any} */ s) => s.cls === 'artificer').map((/** @type {any} */ s) => s.id), SUBS);
  assert.deepEqual(b.subclasses.filter((/** @type {any} */ s) => s.cls === 'artificer').map((/** @type {any} */ s) => s.book), ['tce', 'tce', 'tce', 'tce']);
  assert.deepEqual(checkRules(bundle), []);
});

test('таблица и владения изобретателя по книге', () => {
  const c = rules.classes.get('artificer');
  assert.equal(c.hd, 8);
  assert.deepEqual(c.saves, ['con', 'int']);
  assert.deepEqual(c.prof.armor, ['light', 'medium', 'shield']);
  assert.deepEqual(c.prof.weapons, ['simple']);
  assert.deepEqual(c.prof.tools, ['thieves-tools', 'tinkers-tools']);
  assert.deepEqual(c.skills, { n: 2, from: ['arcana', 'history', 'investigation', 'medicine', 'nature', 'perception', 'sleight'] });
  assert.deepEqual(c.multi.need, { score: { int: 13 } });
  assert.deepEqual(c.multi.prof, { armor: ['light', 'medium', 'shield'], tools: ['thieves-tools', 'tinkers-tools'] });
  assert.equal(c.multi.skills, undefined);
  assert.equal(c.gold, '5d4 * 10');
  assert.deepEqual(c.cast, { ab: 'int', kind: 'prepared', slots: 'half-up', list: 'artificer', focus: 'tools', ritual: 'prepared', prep: 'max(1, mod.int + clvl / 2)' });
  assert.deepEqual(c.cols.infusions, ARTIFICER_BOOK.map((r) => r[2]));
  assert.deepEqual(c.cols.infused, ARTIFICER_BOOK.map((r) => r[3]));
  assert.deepEqual(c.cols.cantrips, ARTIFICER_BOOK.map((r) => r[4]));
  assert.equal(c.sub.at, 3);
  assert.deepEqual(Object.entries(c.levels).filter(([, f]) => /** @type {string[]} */ (f).includes('asi')).map(([l]) => Number(l)), [4, 8, 12, 16, 19]);
});

test('вливания: 15 своих и «Копия волшебной вещи» по всем вещам четырёх таблиц (8 + 8 + 22 + 13)', () => {
  const all = (rules.groups.get('artificer-infusion') || []).map((/** @type {any} */ o) => rules.options.get(typeof o === 'string' ? o : o.id));
  const own = all.filter((/** @type {any} */ o) => !o.id.startsWith('replicate-'));
  const copies = all.filter((/** @type {any} */ o) => o.id.startsWith('replicate-') && !o.id.startsWith('replicate-common'));
  assert.equal(own.length, 15);
  assert.deepEqual([2, 6, 10, 14].map((L) => copies.filter((/** @type {any} */ o) => (o.lvl ?? 2) === L).length), [8, 8, 22, 13]);
  // требования уровня (TCE): Доспех магического движения 14; Шлем бдительности 10; Сапоги, Сияющее оружие, Отталкивающий щит, Устойчивый доспех, Кольцо — 6
  const lvl = Object.fromEntries(own.map((/** @type {any} */ o) => [o.id, o.lvl ?? 0]));
  assert.deepEqual(lvl, {
    'arcane-propulsion-armor': 14, 'armor-of-magical-strength': 0, 'boots-of-the-winding-path': 6, 'enhanced-arcane-focus': 0, 'enhanced-defense': 0,
    'enhanced-weapon': 0, 'helm-of-awareness': 10, 'homunculus-servant': 0, 'mind-sharpener': 0, 'radiant-weapon': 6, 'repeating-shot': 0,
    'repulsion-shield': 6, 'resistant-armor': 6, 'returning-weapon': 0, 'spell-refueling-ring': 6,
  });
});

for (const sub of SUBS) {
  test(`${sub}: 1→20 по таблице книги, герой без ошибок`, () => {
    walk(sub, bundle, (L, hero, sh) => {
      const [, pb, infusions, , cantrips, slots] = /** @type {[number, number, number, number, number, number[]]} */ (ARTIFICER_BOOK[L - 1]);
      assert.equal(sh.pb, pb, `бонус мастерства на ${L}`);
      assert.deepEqual(sh.slots.map((/** @type {any} */ s) => s.max), slots, `ячейки на ${L}`);
      const sc = sh.spellcasting.find((/** @type {any} */ x) => x.cls === 'artificer');
      assert.equal(sc.dc, 8 + pb + sh.mod.int, `Сл на ${L}`);
      assert.equal(sc.prep.max, Math.max(1, sh.mod.int + Math.floor(L / 2)), `подготовка на ${L}`);
      assert.equal(picked(hero, 'artificer-cantrips').length, cantrips, `заговоры на ${L}`);
      assert.equal(picked(hero, 'artificer-infusions').length, infusions, `вливания на ${L}`);
      assert.equal(picked(hero, 'artificer-artisan-tool').length, 1);
      // заклинания специальности: по два на 3, 5, 9, 13, 17
      const always = sh.spells.filter((/** @type {any} */ s) => s.how === 'prepared' && s.cls === 'artificer').length;
      assert.equal(always, 2 * [3, 5, 9, 13, 17].filter((x) => x <= L).length, `заклинания специальности на ${L}`);
      assert.equal(sh.attacksPerAction, (sub === 'armorer' || sub === 'battle-smith') && L >= 5 ? 2 : 1, `Дополнительная атака на ${L}`);
      assert.equal(sh.x.attune ?? 0, L >= 18 ? 6 : L >= 14 ? 5 : L >= 10 ? 4 : 0, `настройка на ${L}`);
      const acts = sh.acts.map((/** @type {any} */ a) => a.id);
      assert.ok(acts.includes('tinker-light'));
      assert.equal(acts.includes('flash-of-genius'), L >= 7, `Вспышка гениальности на ${L}`);
      if (L >= 7) assert.equal(sh.res['flash-of-genius'].max, Math.max(1, sh.mod.int));
      assert.equal(picked(hero, 'spell-storing-spell').length, L >= 11 ? 1 : 0, `хранилище на ${L}`);
      // Компетентность с инструментами с 6: воровские инструменты (владеет с 1 уровня)
      assert.equal(sh.prof.toolsExp.includes('thieves-tools'), L >= 6, `компетентность с инструментами на ${L}`);
      assert.equal(sh.hd['8'].max, L);
      assert.deepEqual(checkHero(hero, rules), [], `ошибки героя на ${L}`);
    }, 'artificer');
  });
}

test('вливания: больше столбца «Вещи с вливанием» нельзя — новое снимает самое старое; Улучшенная защита +1, с 10 уровня +2', () => {
  const list = ['enhanced-defense', 'enhanced-weapon', 'armor-of-magical-strength', 'enhanced-arcane-focus'];
  const { hero, sh } = withInfusions('alchemist', 2, list);
  const ac0 = sh.ac;
  let r = run(hero, [{ t: 'use', act: 'infuse-enhanced-defense', opts: { self: true } }]);
  assert.equal(derive(r.hero, rules).ac, ac0 + 1, 'доспех с вливанием: +1 к КД');
  r.hero.bag.items.push({ uid: 'wpn', id: 'quarterstaff', eq: 'main' });
  const plain = derive(r.hero, rules).attacks.find((/** @type {any} */ a) => a.uid === 'wpn');
  r = run(r.hero, [{ t: 'use', act: 'infuse-enhanced-weapon', opts: { uid: 'wpn' } }, { t: 'use', act: 'infuse-enhanced-arcane-focus', opts: { self: true } }]);
  const left = (r.hero.state.act || []).map((/** @type {any} */ a) => a.id).filter((/** @type {string} */ id) => id.startsWith('infuse-'));
  assert.deepEqual(left, ['infuse-enhanced-weapon', 'infuse-enhanced-arcane-focus'], 'на 2 уровне две вещи: защита снялась первой');
  assert.equal(derive(r.hero, rules).ac, ac0);
  // прибавка ложится сама и только на оружие с вливанием
  const inf = derive(r.hero, rules).attacks.find((/** @type {any} */ a) => a.uid === 'wpn');
  assert.deepEqual([inf.hit - plain.hit, inf.magic], [1, true], 'оружие с вливанием: +1 к атаке, волшебное');
  const ten = withInfusions('alchemist', 10, list);
  const r10 = run(ten.hero, [{ t: 'use', act: 'infuse-enhanced-defense', opts: { self: true } }]);
  assert.equal(derive(r10.hero, rules).ac, ten.sh.ac + 2, 'с 10 уровня +2');
});

test('Магическая мастеровитость: свойств одновременно — Интеллект (не меньше 1)', () => {
  const { hero, sh } = at('alchemist', 1);
  const max = Math.max(1, sh.mod.int);
  let h = hero;
  for (const p of ['light', 'message', 'scent', 'picture']) h = run(h, [{ t: 'use', act: `tinker-${p}` }]).hero;
  const on = (h.state.act || []).filter((/** @type {any} */ a) => a.id.startsWith('tinker-'));
  assert.equal(on.length, Math.min(4, max));
  assert.equal(on[on.length - 1].id, 'tinker-picture', 'последнее свойство держится');
});

test('Знаток волшебных вещей: настройка 3 → 4 → 5 → 6; Душа изобретения +1 к спасброскам за каждую', () => {
  for (const [L, max] of /** @type {Array<[number, number]>} */ ([[9, 3], [10, 4], [14, 5], [18, 6]])) {
    const { hero } = at('battle-smith', L);
    const h = structuredClone(hero);
    h.bag.items = Array.from({ length: max }, (_, i) => ({ uid: `r${i}`, id: 'ring-of-protection', att: true }));
    assert.deepEqual(checkHero(h, rules), [], `${max} настроенных на ${L}`);
    h.bag.items.push({ uid: 'extra', id: 'ring-of-protection', att: true });
    assert.ok(checkHero(h, rules).some((e) => /настроено/.test(e)), `${max + 1} на ${L} — ошибка`);
    // команда настройки: ещё одну — отказ
    const h2 = structuredClone(h);
    h2.bag.items.pop();
    h2.bag.items.push({ uid: 'extra', id: 'ring-of-protection' });
    assert.ok(apply(h2, { t: 'item.attune', uid: 'extra', on: true }, rules, {}).no, `сверх ${max} настраиваться нельзя`);
  }
  const { hero, sh } = at('battle-smith', 20);
  const h = structuredClone(hero);
  h.bag.items = Array.from({ length: 4 }, (_, i) => ({ uid: `r${i}`, id: 'ring-of-protection', att: true }));
  const sh2 = derive(h, rules);
  // кольца не надеты — их +1 не работает; Душа изобретения считает настроенные: +4
  for (const a of ['str', 'int', 'cha']) assert.equal(sh2.saves[a].v, sh.saves[a].v + 4, `спасбросок ${a}`);
});

test('Бронник: модель доспеха — Страж (рукавицы, поле) или Лазутчик (+5 футов, Скрытность с преимуществом, молниемёт)', () => {
  const { hero: bare, sh } = at('armorer', 3);
  assert.equal(apply(bare, { t: 'use', act: 'arcane-armor' }, rules, {}).no?.code, 'need-armor', 'без доспеха на теле нечего делать мистическим');
  bare.bag.items.push({ uid: 'mail', id: 'chain-mail', eq: 'armor' });
  const plain = derive(run(bare, [{ t: 'mode.set', mode: 'armor-model', opt: 'guardian' }]).hero, rules);
  assert.equal(plain.acts.find((/** @type {any} */ a) => a.id === 'thunder-gauntlets')?.ok, false, 'рукавицы только у мистического доспеха');
  const hero = run(bare, [{ t: 'use', act: 'arcane-armor' }]).hero;
  const off = (/** @type {any} */ s, /** @type {string} */ id) => s.acts.find((/** @type {any} */ a) => a.id === id)?.ok === false;
  const guard = derive(run(hero, [{ t: 'mode.set', mode: 'armor-model', opt: 'guardian' }]).hero, rules);
  assert.ok(!off(guard, 'thunder-gauntlets') && off(guard, 'lightning-launcher'));
  assert.equal(guard.res['defensive-field'].max, sh.pb);
  const inf = derive(run(hero, [{ t: 'mode.set', mode: 'armor-model', opt: 'infiltrator' }]).hero, rules);
  assert.ok(off(inf, 'thunder-gauntlets') && !off(inf, 'lightning-launcher'));
  assert.equal(inf.speed.walk, guard.speed.walk + 5);
  // Защитное поле: временные хиты = уровень изобретателя
  const r = run(run(hero, [{ t: 'mode.set', mode: 'armor-model', opt: 'guardian' }]).hero, [{ t: 'use', act: 'defensive-field' }]);
  assert.equal(r.hero.state.hp.temp, 3);
  // Модификации доспеха: с 9 уровня вещей с вливанием на 2 больше
  assert.equal(at('armorer', 9).sh.x.armor_infusions, 2);
});

/** Вид пушки выбирают, когда ставят. */
const FLAME = { pick: { 'cannon-kind': 'cannon-flamethrower' } };

test('Артиллерист: пушка раз до отдыха (или за ячейку), выстрелы только пока она стоит; урон 2к8 → 3к8 с 9 уровня', () => {
  const { hero, sh } = at('artillerist', 3);
  const fire = sh.acts.find((/** @type {any} */ a) => a.id === 'cannon-flamethrower');
  assert.equal(fire.ok, false, 'без пушки не стреляет');
  const r = run(hero, [{ t: 'use', act: 'eldritch-cannon', opts: FLAME }]);
  const sh2 = derive(r.hero, rules);
  assert.notEqual(sh2.acts.find((/** @type {any} */ a) => a.id === 'cannon-flamethrower').ok, false);
  assert.ok(apply(r.hero, { t: 'use', act: 'eldritch-cannon' }, rules, {}).no, 'вторая пушка без ячейки — отказ');
  const f3 = run(r.hero, [{ t: 'use', act: 'cannon-flamethrower' }], [8, 8]);
  assert.equal(f3.events.filter((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'dmg').at(-1).total, 16);
  const nine = at('artillerist', 9);
  const r9 = run(nine.hero, [{ t: 'use', act: 'eldritch-cannon', opts: FLAME }, { t: 'use', act: 'cannon-flamethrower' }], [8, 8, 8]);
  assert.equal(r9.events.filter((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'dmg').at(-1).total, 24);
});

test('Боевой кузнец: воинское оружие, Интеллект волшебным оружием; Магический разряд 2к6 → 4к6, Интеллект раз', () => {
  const { sh } = at('battle-smith', 3);
  assert.ok(sh.prof.weapons.includes('martial'));
  assert.ok(!sh.hints.some((/** @type {any} */ h) => h.k === 'weapon.ab'), 'волшебное оружие ядро узнаёт само: subclass-rules.test.js');
  const nine = at('battle-smith', 9);
  assert.equal(nine.sh.res['arcane-jolt'].max, Math.max(1, nine.sh.mod.int));
  const r = run(nine.hero, [{ t: 'use', act: 'arcane-jolt-harm' }], [6, 6]);
  assert.equal(r.events.filter((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'dmg').at(-1).total, 12);
  const r15 = run(at('battle-smith', 15).hero, [{ t: 'use', act: 'arcane-jolt-harm' }], [6, 6, 6, 6]);
  assert.equal(r15.events.filter((/** @type {any} */ e) => e.t === 'roll' && e.kind === 'dmg').at(-1).total, 24);
});

test('Алхимик: эликсир по таблице к6, Химическое мастерство — сопротивления, иммунитет к отравлению, два заклинания раз в день', () => {
  const t = /** @type {any} */ (rules.acts.get('experimental-elixir')).a;
  assert.equal(t.roll, '1d6');
  assert.deepEqual(t.table.map((/** @type {any} */ r) => r[3]), ['healing', 'swiftness', 'resilience', 'boldness', 'flight', 'transformation'].map((k) => `elixir-${k}`));
  const { sh } = at('alchemist', 15);
  assert.ok(sh.defense.res.includes('acid') && sh.defense.res.includes('poi'));
  assert.ok(sh.defense.cimm.includes('poisoned'));
  assert.ok(!at('alchemist', 14).sh.defense.res.includes('acid'), 'до 15 уровня сопротивления нет');
  const innate = sh.spells.filter((/** @type {any} */ s) => s.how === 'innate' && s.cls === 'artificer' && s.by !== 'spell-storing-spell').map((/** @type {any} */ s) => s.id).sort();
  assert.deepEqual(innate, ['greater-restoration', 'heal', 'lesser-restoration']);
});

test('Устойчивый доспех: вид урона выбирается при вливании, сопротивление — пока доспех с вливанием на вас', () => {
  const { hero } = at('armorer', 6);
  const six = hero.build.lv[5].picks;
  six['artificer-infusions'] = ['resistant-armor', six['artificer-infusions'].find((/** @type {string} */ id) => id !== 'resistant-armor')];
  six['resistant-armor-type'] = 'cold';
  assert.deepEqual(checkHero(hero, rules), []);
  assert.ok(!derive(hero, rules).defense.res.includes('cold'), 'без вливания сопротивления нет');
  const r = run(hero, [{ t: 'use', act: 'infuse-resistant-armor', opts: { self: true } }]);
  // вливание в доспех: сопротивление, только пока доспех на вас (TCE: «пока носите этот доспех»)
  assert.ok(!derive(r.hero, rules).defense.res.includes('cold'), 'доспех снят — сопротивления нет');
  const got = run(r.hero, [{ t: 'item.add', id: 'chain-mail' }]);
  const worn = run(got.hero, [{ t: 'item.wear', uid: got.out.uid, slot: 'armor' }]);
  assert.ok(derive(worn.hero, rules).defense.res.includes('cold'));
});

test('заряды вливания: действие вещи доступно, только пока вливание держится (Доспех магической силы, 6 зарядов)', () => {
  const { hero, sh } = withInfusions('alchemist', 2, ['enhanced-defense', 'enhanced-weapon', 'armor-of-magical-strength', 'enhanced-arcane-focus']);
  assert.equal(sh.acts.find((/** @type {any} */ a) => a.id === 'magical-strength-boost').ok, false, 'без вливания нельзя');
  const r = run(hero, [{ t: 'use', act: 'infuse-armor-of-magical-strength', opts: { self: true } }]);
  const sh2 = derive(r.hero, rules);
  assert.notEqual(sh2.acts.find((/** @type {any} */ a) => a.id === 'magical-strength-boost').ok, false);
  assert.equal(sh2.res['magical-strength-charges'].max, 6);
  const r2 = run(r.hero, [{ t: 'use', act: 'magical-strength-boost' }]);
  assert.equal(derive(r2.hero, rules).res['magical-strength-charges'].left, 5);
});
