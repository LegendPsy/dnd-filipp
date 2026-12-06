// Монах как данные (этап F): rules/2014/classes/monk/ — класс, ци, Боевые искусства, Защита и Движение без доспехов, традиции.
// Цифры сверяются с таблицей книги, переписанной руками ниже (MONK_BOOK), а не с формулами данных.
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
 * Таблица «Монах» из книги по уровням 1–20 (PHB 2014 стр. 77; английский оригинал, зеркало 5etools, редакция classic):
 * бонус мастерства, кость Боевых искусств, очки ци (0 — ещё нет), прибавка Движения без доспехов.
 */
const MONK_BOOK = [
  // ур, бм, кость, ци, движение
  [1, 2, 4, 0, 0], [2, 2, 4, 2, 10], [3, 2, 4, 3, 10], [4, 2, 4, 4, 10], [5, 3, 6, 5, 10], [6, 3, 6, 6, 15], [7, 3, 6, 7, 15], [8, 3, 6, 8, 15], [9, 4, 6, 9, 15], [10, 4, 6, 10, 20],
  [11, 4, 8, 11, 20], [12, 4, 8, 12, 20], [13, 5, 8, 13, 20], [14, 5, 8, 14, 25], [15, 5, 8, 15, 25], [16, 5, 8, 16, 25], [17, 6, 10, 17, 25], [18, 6, 10, 18, 30], [19, 6, 10, 19, 30], [20, 6, 10, 20, 30],
];

export const TRADITIONS = ['way-of-the-open-hand', 'way-of-shadow', 'way-of-the-four-elements'];

/** Лист монаха традиции sub на уровне L. @param {string} sub @param {number} L @param {Record<string, any>} [prefer] */
export function at(sub, L, prefer = {}) {
  /** @type {any} */
  let out = null;
  walk(sub, bundle, (lvl, hero, sh) => { if (lvl === L) out = { hero: structuredClone(hero), sh }; }, 'monk', prefer);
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

const fist = (/** @type {any} */ sh) => sh.attacks.find((/** @type {any} */ a) => a.kind === 'unarmed');
const weapon = (/** @type {any} */ sh, /** @type {string} */ id) => sh.attacks.find((/** @type {any} */ a) => a.with === id);

test('в rules/2014 монах и традиции; подставной набор без ошибок', () => {
  const b = rules2014();
  assert.ok(b.classes.some((/** @type {any} */ c) => c.id === 'monk'));
  assert.deepEqual(b.subclasses.filter((/** @type {any} */ s) => s.cls === 'monk').map((/** @type {any} */ s) => s.id).slice(0, 3), TRADITIONS);
  assert.equal(b.options.filter((/** @type {any} */ o) => o.grp === 'elemental-discipline').length, 16, 'дисциплин стихий в книге 17, Созвучие стихиям знают все');
  assert.deepEqual(checkRules(bundle), []);
});

test('таблица и владения монаха по книге', () => {
  const c = rules.classes.get('monk');
  assert.equal(c.hd, 8);
  assert.deepEqual(c.saves, ['str', 'dex']);
  assert.deepEqual(c.prof.armor, []);
  assert.deepEqual(c.prof.weapons, ['simple', 'shortsword']);
  assert.equal(c.skills.n, 2);
  assert.deepEqual(c.skills.from.slice().sort(), ['acrobatics', 'athletics', 'history', 'insight', 'religion', 'stealth']);
  assert.deepEqual(c.multi.need, { score: { dex: 13, wis: 13 } });
  assert.equal(c.gold, '5d4');
  assert.equal(c.cast, undefined, 'своих заклинаний у монаха нет');
  assert.deepEqual(c.cols.martial, MONK_BOOK.map((r) => r[2]));
  assert.deepEqual(c.cols.ki, MONK_BOOK.map((r) => r[3]));
  assert.deepEqual(c.cols.move, MONK_BOOK.map((r) => r[4]));
  assert.equal(c.sub.at, 3);
  assert.deepEqual(Object.entries(c.levels).filter(([, f]) => /** @type {string[]} */ (f).includes('asi')).map(([l]) => Number(l)), [4, 8, 12, 16, 19]);
});

/** Проверка уровня L по книге — общая для всех традиций. @param {number} L @param {any} hero @param {any} sh */
export function bookLevel(L, hero, sh) {
  const [, pb, die, kiN, move] = MONK_BOOK[L - 1];
  assert.equal(sh.pb, pb, `бонус мастерства на ${L}`);
  if (kiN) assert.equal(sh.res.ki.max, kiN, `ци на ${L}`);
  else assert.equal(sh.res.ki, undefined, 'на 1 уровне ци нет');
  assert.equal(sh.attacksPerAction, L >= 5 ? 2 : 1, `Дополнительная атака на ${L}`);
  // Защита без доспехов: 10 + Ловкость + Мудрость
  assert.equal(sh.ac, 10 + sh.mod.dex + sh.mod.wis, `КД на ${L}`);
  // тифлинг 30 футов + Движение без доспехов
  assert.equal(sh.speed.walk, 30 + move, `скорость на ${L}`);
  // безоружный удар: кость Боевых искусств и Ловкость (у героя она выше Силы)
  const f = fist(sh);
  assert.equal(f.ab, 'dex', `Ловкость в безоружном ударе на ${L}`);
  assert.match(f.dmg, new RegExp(`^1к${die}\\b|^1d${die}\\b`), `кость Боевых искусств на ${L}: ${f.dmg}`);
  assert.equal(f.magic, L >= 6, `Энергетические удары на ${L}`);
  const acts = sh.acts.map((/** @type {any} */ a) => a.id);
  assert.equal(acts.includes('flurry-of-blows'), L >= 2, `Шквал ударов на ${L}`);
  assert.equal(acts.includes('stunning-strike'), L >= 5, `Ошеломляющий удар на ${L}`);
  assert.equal(acts.includes('empty-body'), L >= 18, `Пустое тело на ${L}`);
  assert.equal(sh.prof.saves.length, L >= 14 ? 6 : 2, `Алмазная душа на ${L}`);
  assert.equal(sh.defense.imm.includes('poi'), L >= 10, `Чистота тела на ${L}`);
  assert.equal(sh.hd['8'].max, L);
  assert.deepEqual(checkHero(hero, rules), [], `ошибки героя на ${L}`);
}

for (const sub of TRADITIONS) {
  test(`${sub}: 1→20 по таблице книги, герой без ошибок`, () => {
    walk(sub, bundle, (L, hero, sh) => bookLevel(L, hero, sh), 'monk');
  });
}

test('Боевые искусства: оружие монаха на Ловкости и с костью; доспех, щит или чужое оружие — нет', () => {
  const { hero, sh } = at('way-of-the-open-hand', 5);
  // боевой посох двумя руками: к8 больше к6 — остаётся к8, но на Ловкости
  const staff = weapon(derive(wear(structuredClone(hero), 'quarterstaff', 'both'), rules), 'quarterstaff');
  assert.equal(staff.ab, 'dex');
  // короткий меч к6 = кость Боевых искусств; дубинка к4 становится к6
  const club = weapon(derive(wear(structuredClone(hero), 'club', 'main'), rules), 'club');
  assert.equal(club.ab, 'dex');
  assert.match(club.dmg, /^1[кd]6/);
  // в руках двуручная палица — не оружие монаха: удар кулаком без Боевых искусств (Сила, 1 + Сила)
  const big = derive(wear(structuredClone(hero), 'greatclub', 'both'), rules);
  assert.equal(fist(big).ab, 'str');
  assert.doesNotMatch(fist(big).dmg, /[кd]/);
  // щит: ни Защиты без доспехов, ни Боевых искусств, ни Движения без доспехов
  const sh2 = derive(wear(structuredClone(hero), 'shield', 'shield'), rules);
  assert.equal(fist(sh2).ab, 'str');
  assert.equal(sh2.speed.walk, 30);
  assert.equal(fist(sh).ab, 'dex');
});

test('Ци: Шквал ударов и Терпеливая оборона тратят по 1; короткий отдых возвращает; Ошеломляющий удар — Сл ци', () => {
  const { hero, sh } = at('way-of-the-open-hand', 5);
  let r = run(hero, [{ t: 'turn.start' }, { t: 'use', act: 'flurry-of-blows' }, { t: 'turn.end' }, { t: 'turn.start' }, { t: 'use', act: 'patient-defense' }]);
  assert.equal(r.hero.state.res.ki, 2);
  const after = derive(r.hero, rules);
  assert.equal(after.res.ki.left, 3);
  r = run(r.hero, [{ t: 'fight.end' }, { t: 'rest.short' }]);
  assert.equal(derive(r.hero, rules).res.ki.left, 5);
  const ss = sh.acts.find((/** @type {any} */ a) => a.id === 'stunning-strike');
  assert.equal(ss.save.dc, 8 + sh.pb + sh.mod.wis);
  assert.equal(ss.save.ab, 'con');
});

test('Пустое тело: 4 ци — невидимость и сопротивление всему, кроме силового поля; Совершенство: 4 ци при инициативе', () => {
  const { hero } = at('way-of-shadow', 18);
  const sh = derive(run(hero, [{ t: 'use', act: 'empty-body' }]).hero, rules);
  assert.equal(sh.defense.res.length, 12);
  assert.ok(!sh.defense.res.includes('force'));
  assert.equal(sh.res.ki.left, 14);
  const top = at('way-of-shadow', 20).sh;
  assert.equal(top.res.ki.back?.['init-empty'], 4);
});

test('Путь тени: за 2 ци «Тьма» с Сл ци; заговор «Малая иллюзия»', () => {
  const { hero, sh } = at('way-of-shadow', 3);
  assert.ok(sh.spells.some((/** @type {any} */ s) => s.id === 'minor-illusion'));
  const r = run(hero, [{ t: 'use', act: 'shadow-arts-darkness' }]);
  assert.equal(r.hero.state.res.ki, 2);
  assert.equal(r.out.cast.spell, 'darkness');
});

test('Путь открытой ладони: Целостность тела — 3 × уровень раз в продолжительный отдых', () => {
  const { sh } = at('way-of-the-open-hand', 6);
  const w = sh.acts.find((/** @type {any} */ a) => a.id === 'wholeness-of-body');
  assert.equal(w.heal, '18');
});

test('Путь четырёх стихий: дисциплины по уровням; «Пламя феникса» с 11, доплата ци поднимает круг до предела', () => {
  const { hero } = at('way-of-the-four-elements', 17);
  const picked = hero.build.lv.flatMap((/** @type {any} */ e) => e.picks['elemental-disciplines'] || []);
  assert.equal(picked.length, 4, 'на 3, 6, 11, 17');
  // монах 13 уровня с Пламенем феникса (взято на 11): 5 ци — Огненный шар 4 круга
  const h13 = at('way-of-the-four-elements', 13).hero;
  h13.build.lv[10].picks['elemental-disciplines'] = ['flames-of-the-phoenix'];
  assert.deepEqual(checkHero(h13, rules), []);
  const r = run(h13, [{ t: 'use', act: 'flames-of-the-phoenix', opts: { n: 5 } }]);
  assert.equal(r.out.cast.slot, 4);
  assert.equal(r.out.cast.spell, 'fireball');
  assert.equal(r.hero.state.res.ki, 5);
  assert.ok(apply(h13, { t: 'use', act: 'flames-of-the-phoenix', opts: { n: 6 } }, rules, {}).no, 'на 13 уровне больше 5 ци на заклинание нельзя');
  // на 3 уровне «Пламя феникса» не взять
  const early = at('way-of-the-four-elements', 3).hero;
  early.build.lv[2].picks['elemental-disciplines'] = ['flames-of-the-phoenix'];
  assert.notDeepEqual(checkHero(early, rules), []);
  const h3 = at('way-of-the-four-elements', 3).hero;
  h3.build.lv[2].picks['elemental-disciplines'] = ['fist-of-four-thunders'];
  const r3 = run(h3, [{ t: 'use', act: 'fist-of-four-thunders', opts: { n: 2 } }]);
  assert.equal(r3.out.cast.slot, 1);
  assert.ok(apply(h3, { t: 'use', act: 'fist-of-four-thunders', opts: { n: 3 } }, rules, {}).no, 'до 5 уровня круг не поднять');
});

test('Посвящённое оружие («Котёл Таши»): длинный меч после отдыха — оружие монаха', () => {
  const { hero } = at('way-of-the-open-hand', 5);
  const h = wear(structuredClone(hero), 'longsword', 'main');
  assert.equal(weapon(derive(h, rules), 'longsword').ab, 'str', 'пока не посвящён — Сила');
  assert.equal(fist(derive(h, rules)).ab, 'str', 'чужое оружие в руке — Боевых искусств нет');
  h.state.modes = { ...(h.state.modes || {}), 'dedicated-weapon': 'longsword' };
  const sh = derive(h, rules);
  assert.equal(weapon(sh, 'longsword').ab, 'dex');
  assert.equal(fist(sh).ab, 'dex');
});
