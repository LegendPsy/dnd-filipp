// Воин как данные (этап F): rules/2014/classes/fighter/ — класс, десять архетипов всех книг 2014, боевые стили, приёмы, выстрелы, руны.
// Цифры сверяются с таблицами книги, переписанными руками ниже (FIGHTER_BOOK, EK_BOOK), а не с формулами данных.
import { FIGHTER_STYLES } from '../../rules/2014/options/fighting-styles.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rules2014 } from '../../rules/2014/index.js';
import { standInBundle, walk } from './helpers.js';

const bundle = standInBundle();
const rules = makeRules(bundle);

/**
 * Таблица «Воин» (PHB 2014 стр. 71; SRD 5.1): уровень, бонус мастерства, атак за действие Атака,
 * Всплеск действий, Упорный (сколько раз до отдыха).
 */
const FIGHTER_BOOK = [
  // ур, бм, атаки, всплеск, упорный
  [1, 2, 1, 0, 0], [2, 2, 1, 1, 0], [3, 2, 1, 1, 0], [4, 2, 1, 1, 0], [5, 3, 2, 1, 0],
  [6, 3, 2, 1, 0], [7, 3, 2, 1, 0], [8, 3, 2, 1, 0], [9, 4, 2, 1, 1], [10, 4, 2, 1, 1],
  [11, 4, 3, 1, 1], [12, 4, 3, 1, 1], [13, 5, 3, 1, 2], [14, 5, 3, 1, 2], [15, 5, 3, 1, 2],
  [16, 5, 3, 1, 2], [17, 6, 3, 2, 3], [18, 6, 3, 2, 3], [19, 6, 3, 2, 3], [20, 6, 4, 2, 3],
];

/** Таблица «Мистический рыцарь» (PHB 2014 стр. 75): заговоры, известные заклинания, ячейки 1–4 круга (уровни 3–20). */
const EK_BOOK = {
  3: [2, 3, [2]], 4: [2, 4, [3]], 5: [2, 4, [3]], 6: [2, 4, [3]], 7: [2, 5, [4, 2]], 8: [2, 6, [4, 2]], 9: [2, 6, [4, 2]],
  10: [3, 7, [4, 3]], 11: [3, 8, [4, 3]], 12: [3, 8, [4, 3]], 13: [3, 9, [4, 3, 2]], 14: [3, 10, [4, 3, 2]], 15: [3, 10, [4, 3, 2]],
  16: [3, 11, [4, 3, 3]], 17: [3, 11, [4, 3, 3]], 18: [3, 11, [4, 3, 3]], 19: [3, 12, [4, 3, 3, 1]], 20: [3, 13, [4, 3, 3, 1]],
};

const ARCHETYPES = ['champion', 'battle-master', 'eldritch-knight', 'purple-dragon-knight', 'arcane-archer', 'cavalier', 'samurai', 'echo-knight', 'psi-warrior', 'rune-knight'];

/** Модификатор Телосложения проверочного воина (14, +1 на 4, 6, 8, 12, 14, 16 уровнях; на 19-м уже 20). @param {number} L */
const conMod = (L) => {
  const sc = 14 + [4, 6, 8, 12, 14, 16].filter((x) => x <= L).length;
  return Math.floor((sc - 10) / 2);
};

/** Лист воина архетипа sub на уровне L. @param {string} sub @param {number} L */
function at(sub, L) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero, sh) => { if (lvl === L) out = { hero: structuredClone(hero), sh }; }, 'fighter');
  return out;
}

/** Команды подряд; отказ — ошибка теста. @param {any} hero @param {any[]} cmds @param {number[]} [vals] */
function run(hero, cmds, vals = []) {
  let i = 0;
  const src = () => (vals.length ? vals[i++] - 1 : 0);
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

/** Отказ команды целиком. @param {any} hero @param {any} cmd */
const refusal = (hero, cmd) => apply(hero, cmd, rules, { src: () => 0 }).no;

test('в rules/2014 воин, десять архетипов, 11 боевых стилей, 23 приёма, 8 выстрелов, 6 рун; подставной набор без ошибок', () => {
  const b = rules2014();
  assert.ok(b.classes.some((/** @type {any} */ c) => c.id === 'fighter'));
  assert.deepEqual(b.subclasses.filter((/** @type {any} */ s) => s.cls === 'fighter').map((/** @type {any} */ s) => s.id), ARCHETYPES);
  // 11 стилей воина, «Благословенный воин» паладина и «Друидический воин» следопыта (TCE) — в одной группе; воину — только свои (only)
  assert.equal(b.options.filter((/** @type {any} */ o) => o.grp === 'fighting-style').length, 13);
  assert.equal(FIGHTER_STYLES.length, 11);
  assert.ok(!FIGHTER_STYLES.includes('blessed-warrior'));
  assert.ok(!FIGHTER_STYLES.includes('druidic-warrior'));
  assert.equal(b.options.filter((/** @type {any} */ o) => o.grp === 'maneuver').length, 23);
  assert.equal(b.options.filter((/** @type {any} */ o) => o.grp === 'maneuver' && o.book === 'phb').length, 16);
  assert.equal(b.options.filter((/** @type {any} */ o) => o.grp === 'arcane-shot').length, 8);
  assert.equal(b.options.filter((/** @type {any} */ o) => o.grp === 'rune').length, 6);
  assert.deepEqual(checkRules(bundle), []);
});

test('таблица и владения воина по книге', () => {
  const c = rules.classes.get('fighter');
  assert.equal(c.hd, 10);
  assert.deepEqual(c.saves, ['str', 'con']);
  assert.deepEqual(c.prof.armor, ['light', 'medium', 'heavy', 'shield']);
  assert.deepEqual(c.prof.weapons, ['simple', 'martial']);
  assert.deepEqual(c.skills.from.slice().sort(), ['acrobatics', 'animals', 'athletics', 'history', 'insight', 'intimidation', 'perception', 'survival']);
  assert.equal(c.skills.n, 2);
  assert.equal(c.gold, '5d4 * 10');
  assert.deepEqual(c.multi.need, { any: [{ str: 13 }, { dex: 13 }] });
  assert.equal(c.sub.at, 3);
});

for (const sub of ARCHETYPES) {
  test(`${sub}: воин проходит уровни 1–20, всё по таблице книги`, () => {
    walk(sub, bundle, (L, hero, sh) => {
      const where = `уровень ${L}`;
      assert.deepEqual(checkHero(hero, rules), [], `${where}: герой записан правильно`);
      assert.deepEqual(sh.problems, [], `${where}: лист без ошибок`);
      const [, pb, atk, surge, indom] = FIGHTER_BOOK[L - 1];
      assert.equal(sh.pb, pb, `${where}: бонус мастерства`);
      assert.equal(sh.attacksPerAction, atk, `${where}: атак за действие`);
      assert.equal(sh.res['second-wind']?.max, 1, `${where}: Второе дыхание`);
      assert.equal(sh.res['action-surge']?.max ?? 0, surge, `${where}: Всплеск действий`);
      assert.equal(sh.res.indomitable?.max ?? 0, indom, `${where}: Упорный`);
      // хиты: 10 на 1 уровне, дальше среднее 6, плюс модификатор Телосложения за каждый уровень
      assert.equal(sh.hp.max, 10 + 6 * (L - 1) + conMod(L) * L, `${where}: хиты`);
      assert.ok(sh.prof.saves.includes('str') && sh.prof.saves.includes('con'), `${where}: спасброски`);
      // боевой стиль с 1 уровня (первый в группе — Стрельба), у Чемпиона с 10 — второй
      const styles = hero.build.lv.flatMap((/** @type {any} */ e) => [e.picks['fighter-style'], e.picks['champion-style']].flat()).filter(Boolean);
      assert.equal(styles.length, sub === 'champion' && L >= 10 ? 2 : 1, `${where}: боевых стилей`);
    }, 'fighter');
  });
}

test('Второе дыхание: 1к10 + уровень воина, раз до короткого отдыха', () => {
  const { hero } = at('champion', 5);
  hero.state.hp.cur = 10;
  hero.state.turn = { round: 1, me: true, used: {} };
  const r = run(hero, [{ t: 'use', act: 'second-wind' }], [7]);
  assert.equal(r.hero.state.hp.cur, 10 + 7 + 5);
  const later = structuredClone(r.hero);
  later.state.turn = null;
  assert.equal(refusal(later, { t: 'use', act: 'second-wind' })?.code, 'used');
  const back = run(later, [{ t: 'rest.short' }]);
  assert.equal(back.hero.state.res?.['second-wind'] ?? 0, 0);
});

test('Всплеск действий: ещё действие в свой ход, не больше раза за ход; на 17 — два до отдыха', () => {
  const { hero } = at('champion', 17);
  hero.state.turn = { round: 1, me: true, used: {} };
  const r = run(hero, [{ t: 'use', act: 'action-surge' }]);
  assert.equal(r.hero.state.turn.used.extra, 1);
  assert.equal(refusal(r.hero, { t: 'use', act: 'action-surge' })?.code, 'once');
  const off = structuredClone(hero);
  off.state.turn = null;
  assert.equal(refusal(off, { t: 'use', act: 'action-surge' })?.code, 'not-my-turn');
});

test('Чемпион: критический удар с 19 (3 ур.) и 18 (15 ур.); выдающийся атлет; уцелевший на 18', () => {
  assert.equal(at('champion', 2).sh.crit, 20);
  assert.equal(at('champion', 3).sh.crit, 19);
  assert.equal(at('champion', 14).sh.crit, 19);
  assert.equal(at('champion', 15).sh.crit, 18);
  // Скрытность (Ловкость, без владения): с 7 уровня + половина бонуса мастерства вверх
  const s6 = at('champion', 6).sh;
  const s7 = at('champion', 7).sh;
  assert.equal(s7.skills.stealth.v - s7.mod.dex, Math.ceil(s7.pb / 2), '7 ур.: половина бонуса мастерства');
  assert.equal(s6.skills.stealth.v - s6.mod.dex, 0, '6 ур.: ещё нет');
  // История — Интеллект: не касается
  assert.equal(s7.skills.history.v, s7.mod.int);
  assert.ok(!at('champion', 17).sh.acts.some((/** @type {any} */ a) => a.id === 'survivor'));
  assert.ok(at('champion', 18).sh.acts.some((/** @type {any} */ a) => a.id === 'survivor'));
});

test('Мастер боевых искусств: кости 4к8 → 5к8 (7) → 5к10 (10) → 6к10 (15) → 6к12 (18); приёмы 3, 5, 7, 9', () => {
  const rows = [[3, 4, 8, 3], [7, 5, 8, 5], [10, 5, 10, 7], [15, 6, 10, 9], [18, 6, 12, 9]];
  for (const [L, n, die, known] of rows) {
    const { hero, sh } = at('battle-master', L);
    assert.equal(sh.res['superiority-dice'].max, n, `уровень ${L}: костей`);
    assert.equal(sh.res['superiority-dice'].die, die, `уровень ${L}: кость`);
    const m = hero.build.lv.flatMap((/** @type {any} */ e) => e.picks.maneuvers || []);
    assert.equal(m.length, known, `уровень ${L}: приёмов`);
  }
  assert.ok(at('battle-master', 3).hero.build.lv[2].picks['student-of-war'], 'Ученик войны: инструменты');
});

test('приём: кость превосходства своего размера к урону, Сл 8 + бм + Сила или Ловкость', () => {
  const { hero, sh } = at('battle-master', 10);
  const dis = sh.acts.find((/** @type {any} */ a) => a.id === 'man-disarming-attack');
  // проверочный воин: Сила 15 (+2), Ловкость 13 +4 = 17 (+3) к 10 уровню; бм 4
  assert.equal(dis.save.dc, 8 + 4 + Math.max(sh.mod.str, sh.mod.dex));
  hero.state.turn = { round: 1, me: true, used: {} };
  const r = run(hero, [{ t: 'attack', with: 'unarmed' }, { t: 'use', act: 'man-disarming-attack' }], [15, 7]);
  const roll = r.hero.log.find((/** @type {any} */ x) => x.id === r.out.use.rolls[0]);
  assert.equal(roll.dice[0].d, 10, 'к10 на 10 уровне');
  assert.equal(r.hero.state.res['superiority-dice'], 1);
});

test('Неутомимость (15): инициатива при пустом запасе возвращает одну кость, при непустом — нет', () => {
  const { hero } = at('battle-master', 15);
  hero.state.res = { 'superiority-dice': 6 };
  let r = run(hero, [{ t: 'roll.init' }]);
  assert.equal(r.hero.state.res['superiority-dice'], 5);
  hero.state.res = { 'superiority-dice': 5 };
  r = run(hero, [{ t: 'roll.init' }]);
  assert.equal(r.hero.state.res['superiority-dice'], 5);
  // до 15 уровня такого нет
  const h7 = at('battle-master', 7).hero;
  h7.state.res = { 'superiority-dice': 5 };
  assert.equal(run(h7, [{ t: 'roll.init' }]).hero.state.res['superiority-dice'], 5);
});

test('«Превосходящая техника» + Мастер боевых искусств: два запаса, игрок выбирает, кость к6 или к8', () => {
  let { hero } = at('battle-master', 3);
  hero.house = { ...hero.house, opt: { ...hero.house.opt, tce: true } };
  hero.build.lv[0].picks['fighter-style'] = 'superior-technique';
  hero.build.lv[0].picks['superior-technique-maneuver'] = 'parry';
  assert.deepEqual(checkHero(hero, rules), []);
  const sh = derive(hero, rules);
  assert.equal(sh.res['superior-technique-die'].die, 6);
  hero.state.turn = { round: 1, me: true, used: {} };
  hero = run(hero, [{ t: 'attack', with: 'unarmed' }], [15]).hero;
  const no = refusal(hero, { t: 'use', act: 'man-disarming-attack' });
  assert.equal(no?.code, 'need');
  assert.equal(no?.need?.field, 'pool');
  const r = run(hero, [{ t: 'use', act: 'man-disarming-attack', opts: { pool: 'superior-technique-die' } }], [3]);
  assert.equal(r.hero.log.find((/** @type {any} */ x) => x.id === r.out.use.rolls[0]).dice[0].d, 6);
  assert.equal(r.hero.state.res['superior-technique-die'], 1);
  // кость техники потрачена — следующий приём сам берёт кость Мастера
  const r2 = run(r.hero, [{ t: 'use', act: 'man-disarming-attack' }], [5]);
  assert.equal(r2.hero.log.find((/** @type {any} */ x) => x.id === r2.out.use.rolls[0]).dice[0].d, 8);
});

test('Мистический рыцарь: заговоры, известные заклинания и ячейки по таблице книги; Интеллект', () => {
  walk('eldritch-knight', bundle, (L, hero, sh) => {
    const sc = sh.spellcasting.find((/** @type {any} */ x) => x.cls === 'fighter');
    if (L < 3) {
      assert.equal(sc, undefined, `уровень ${L}: ещё не заклинатель`);
      assert.deepEqual(sh.slots.map((/** @type {any} */ s) => s.max), [], `уровень ${L}: ячеек нет`);
      return;
    }
    const [cantrips, known, slots] = /** @type {any} */ (EK_BOOK)[L];
    const where = `уровень ${L}`;
    const picked = (/** @type {string} */ id) => hero.build.lv.flatMap((/** @type {any} */ e) => e.picks[id] || []);
    assert.equal(picked('ek-cantrips').length, cantrips, `${where}: заговоры`);
    assert.equal(picked('ek-spells').length + picked('ek-spells-any').length, known, `${where}: известные заклинания`);
    assert.equal(picked('ek-spells-any').length, [3, 8, 14, 20].filter((x) => x <= L).length, `${where}: любой школы`);
    assert.deepEqual(sh.slots.map((/** @type {any} */ s) => s.max), slots, `${where}: ячейки`);
    assert.equal(sc.ab, 'int');
    assert.equal(sc.dc, 8 + sh.pb + sh.mod.int, `${where}: Сл заклинаний`);
  }, 'fighter');
});

test('Мистический рыцарь: заклинание не той школы в выборе ограждения и воплощения не проходит', () => {
  const { hero } = at('eldritch-knight', 3);
  const bad = { id: 'tst-conj-1', n: 'Учебное вызывание', book: 'phb', lvl: 1, school: 'conjuration', time: 'action', range: 60, comp: 'VS', dur: 'inst', lists: ['wizard'] };
  const r2 = makeRules({ ...bundle, spells: [...bundle.spells, bad] });
  hero.build.lv[2].picks['ek-spells'] = ['tst-conj-1', hero.build.lv[2].picks['ek-spells'][1]];
  assert.ok(checkHero(hero, r2).some((e) => /не той школы/.test(e)));
  // а в «любой школы» — можно
  const h2 = at('eldritch-knight', 3).hero;
  h2.build.lv[2].picks['ek-spells-any'] = ['tst-conj-1'];
  assert.deepEqual(checkHero(h2, r2), []);
});

test('боевые стили: Оборона +1 КД в доспехе, Стрельба +2 к дальнобойным, Рукопашный бой к6/к8', () => {
  const base = at('champion', 1).hero;
  base.house = { ...base.house, opt: { ...base.house.opt, tce: true } };
  const withStyle = (/** @type {string} */ id, /** @type {any[]} */ items) => {
    const h = structuredClone(base);
    h.build.lv[0].picks['fighter-style'] = id;
    h.bag.items = items;
    return derive(h, rules);
  };
  const mail = { uid: 'a', id: 'chain-mail', n: 1, eq: 'armor' };
  assert.equal(withStyle('defense', [mail]).ac, withStyle('dueling', [mail]).ac + 1);
  assert.equal(withStyle('defense', []).ac, withStyle('dueling', []).ac, 'без доспеха прибавки нет');
  const bow = { uid: 'b', id: 'longbow', n: 1, eq: 'both' };
  const hit = (/** @type {any} */ sh) => sh.attacks.find((/** @type {any} */ a) => a.uid === 'b').hit;
  assert.equal(hit(withStyle('archery', [bow])), hit(withStyle('defense', [bow])) + 2);
  const fist = (/** @type {any} */ sh) => sh.attacks.find((/** @type {any} */ a) => a.kind === 'unarmed').dmg;
  assert.match(fist(withStyle('unarmed-fighting', [])), /^1(d|к)8/);
  assert.match(fist(withStyle('unarmed-fighting', [{ uid: 's', id: 'shield', n: 1, eq: 'shield' }])), /^1(d|к)6/);
  assert.doesNotMatch(fist(withStyle('defense', [])), /(d|к)/, 'без стиля — просто 1 + Сила');
});

test('черты: «Воинский адепт» даёт два приёма и свою кость к6, «Посвящённый в боевое искусство» — стиль', () => {
  const b = rules2014();
  const ma = b.feats.find((/** @type {any} */ f) => f.id === 'martial-adept');
  assert.deepEqual(ma.choose[0].from, { grp: 'maneuver' });
  assert.equal(ma.choose[0].count, 2);
  assert.equal(ma.res[0].die, 6);
  const fi = b.feats.find((/** @type {any} */ f) => f.id === 'fighting-initiate');
  assert.deepEqual(fi.choose[0].from, { grp: 'fighting-style', only: FIGHTER_STYLES });
});

/** Сколько выбрано по выбору id за все уровни. @param {any} hero @param {string} id */
const picked = (hero, id) => hero.build.lv.flatMap((/** @type {any} */ e) => [e.picks[id] ?? []].flat());

test('Мистический лучник: 2 выстрела до отдыха; вариантов 2, 3, 4, 5, 6; урон 2к6 → 4к6 на 18; Всегда готовый выстрел', () => {
  const rows = [[3, 2], [7, 3], [10, 4], [15, 5], [18, 6]];
  for (const [L, n] of rows) {
    const { hero, sh } = at('arcane-archer', L);
    assert.equal(sh.res['arcane-shot'].max, 2, `уровень ${L}`);
    assert.equal(picked(hero, 'arcane-shots').length, n, `уровень ${L}: вариантов`);
  }
  const dmg = (/** @type {number} */ L) => at('arcane-archer', L).sh.acts.find((/** @type {any} */ a) => a.id === 'shot-beguiling-arrow').dmg[0].d;
  assert.match(dmg(3), /^2(d|к)6$/);
  assert.match(dmg(18), /^4(d|к)6$/);
  const s3 = at('arcane-archer', 3).sh;
  assert.equal(s3.acts.find((/** @type {any} */ a) => a.id === 'shot-banishing-arrow').save.dc, 8 + 2 + s3.mod.int);
  assert.ok(picked(at('arcane-archer', 3).hero, 'arcane-archer-cantrip').length === 1, 'заговор лучника');
  const h15 = at('arcane-archer', 15).hero;
  h15.state.res = { 'arcane-shot': 2 };
  assert.equal(run(h15, [{ t: 'roll.init' }]).hero.state.res['arcane-shot'], 1);
});

test('Самурай: Боевой дух 3 раза, 5/10/15 временных хитов и преимущество на атаки оружием до конца хода', () => {
  for (const [L, thp] of [[3, 5], [10, 10], [15, 15]]) {
    const { hero, sh } = at('samurai', L);
    assert.equal(sh.res['fighting-spirit'].max, 3);
    hero.state.turn = { round: 1, me: true, used: {} };
    const r = run(hero, [{ t: 'use', act: 'fighting-spirit' }]);
    assert.equal(r.hero.state.hp.temp, thp, `уровень ${L}`);
    assert.ok(r.hero.state.act.some((/** @type {any} */ a) => a.id === 'fighting-spirit'));
  }
  assert.ok(at('samurai', 7).sh.prof.saves.includes('wis'), 'Изысканный придворный: спасброски Мудрости');
  const h = at('samurai', 10).hero;
  h.state.res = { 'fighting-spirit': 3 };
  assert.equal(run(h, [{ t: 'roll.init' }]).hero.state.res['fighting-spirit'], 2, 'Неутомимый дух');
});

test('Пси-воин: костей вдвое больше бонуса мастерства, к6 → к8 (5) → к10 (11) → к12 (17); удар костью + Интеллект', () => {
  for (const [L, pb, die] of [[3, 2, 6], [5, 3, 8], [11, 4, 10], [17, 6, 12]]) {
    const r = at('psi-warrior', L).sh.res['psionic-energy'];
    assert.equal(r.max, pb * 2, `уровень ${L}: костей`);
    assert.equal(r.die, die, `уровень ${L}: кость`);
  }
  const { hero } = at('psi-warrior', 5);
  hero.state.turn = { round: 1, me: true, used: {} };
  const r = run(hero, [{ t: 'attack', with: 'unarmed' }, { t: 'use', act: 'psionic-strike' }], [15, 4]);
  const roll = r.hero.log.find((/** @type {any} */ x) => x.id === r.out.use.rolls[0]);
  assert.equal(roll.dice[0].d, 8);
  assert.ok(at('psi-warrior', 10).sh.defense.res.includes('psy'), 'Защищённый разум');
  assert.ok(at('psi-warrior', 18).sh.spells.some((/** @type {any} */ s) => s.id === 'telekinesis'), 'Мастер телекинеза');
});

test('Рыцарь рун: руны 2, 3, 4, 5; Мощь великана раз — бонус мастерства; руна пробуждается раз, с 15 — дважды', () => {
  for (const [L, n] of [[3, 2], [7, 3], [10, 4], [15, 5]]) assert.equal(picked(at('rune-knight', L).hero, 'runes').length, n, `уровень ${L}`);
  const s3 = at('rune-knight', 3).sh;
  assert.equal(s3.res['giants-might'].max, 2);
  assert.ok(s3.langs.includes('giant'));
  assert.equal(s3.res['cloud-rune'].max, 1);
  assert.equal(at('rune-knight', 15).sh.res['cloud-rune'].max, 2);
  const { hero } = at('rune-knight', 3);
  hero.state.turn = { round: 1, me: true, used: {} };
  const r = run(hero, [{ t: 'use', act: 'giants-might' }]);
  assert.ok(derive(r.hero, rules).acts.find((/** @type {any} */ a) => a.id === 'giants-might-hit').ok !== false, 'удар великана доступен, пока идёт Мощь');
});

test('Рыцарь пурпурного дракона, Кавалерист, Рыцарь эха: цифры умений', () => {
  const pdk = at('purple-dragon-knight', 7).sh;
  assert.equal(pdk.skills.persuasion.v, pdk.mod.cha + pdk.pb * 2, 'Королевский посланник: двойной бонус');
  const cav = at('cavalier', 7).sh;
  assert.equal(cav.res['unwavering-strike'].max, Math.max(1, cav.mod.str));
  assert.equal(cav.res['warding-maneuver'].max, Math.max(1, cav.mod.con));
  const echo = at('echo-knight', 3).sh;
  assert.equal(echo.res['unleash-incarnation'].max, Math.max(1, echo.mod.con));
  assert.equal(echo.x.echo_ac, 14 + echo.pb);
  const e18 = at('echo-knight', 18).hero;
  e18.state.res = { 'unleash-incarnation': derive(e18, rules).res['unleash-incarnation'].max };
  assert.equal(run(e18, [{ t: 'roll.init' }]).hero.state.res['unleash-incarnation'], derive(e18, rules).res['unleash-incarnation'].max - 1, 'Легион одного');
});
