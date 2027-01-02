// Шаг 8 последней сверки: общее для 26 героев ручного счёта (heroes-26-*.test.js).
// Герой описан коротко: раса, предыстория, уровни по порядку, выборы. Чего в описании нет (какой именно заговор, какой
// язык), добирается первым подходящим: на проверяемые числа это не влияет. Навыки, увеличения характеристик и черты
// обязаны быть названы: молча они не добираются.
import assert from 'node:assert/strict';
import { heroPlan, checkHero } from '../../engine/format/hero.js';
import { SKILLS } from '../../engine/format/dict.js';
import { apply } from '../../engine/core/apply.js';
import { derive } from '../../engine/core/derive.js';
import { rules, D } from './final-kit.js';

/** Лист по правилам стола: свой набор или прежний, 2014 года. @param {any} h @param {any} R */
const sheetOf = (h, R) => (R === rules ? D(h) : /** @type {any} */ (derive(h, R)));

/** @param {string} s '1d8 + 4' и '1d8+4' — одно и то же */
export const tight = (s) => String(s).replace(/\s+/g, '');

/**
 * @param {{n: string, race: string, sub?: string, bg: string, base: number[], lv: Array<[string, number]>, subs?: Record<string, string>,
 *   born?: Record<string, any>, at?: Record<number, any>, items?: any[], tce?: boolean, gain?: any[], prep?: any, mix?: any}} o
 * @param {any} [R] правила стола (rules/table.js); нет — 2014 год. Год основы пишется герою сам
 *   base — Сил, Лов, Тел, Инт, Мдр, Хар до прибавок расы; at — выборы по уровню персонажа; items — [id, куда надето, 'att'?, base?]
 */
export function build(o, R = rules) {
  const [str, dex, con, int, wis, cha] = o.base;
  /** @type {any} */
  const h = {
    fmt: 1, id: 'hand-count', edition: R.edition || '2014', books: 'all', who: { name: o.n },
    house: { ...(o.mix ? { mix: o.mix } : {}), opt: { feats: true, multi: true, ...(o.tce ? { tce: true } : {}) } },
    build: { gen: 'manual', base: { str, dex, con, int, wis, cha }, race: o.race, ...(o.sub ? { sub: o.sub } : {}), bg: o.bg, picks: { ...o.born }, lv: [], ...(o.gain ? { gain: o.gain } : {}) },
    state: { hp: { cur: 1, temp: 0 }, res: {} }, bag: { items: [], money: { gp: 0 } },
  };
  /** @type {Record<string, number>} */
  const seen = {};
  for (const [cls, n] of o.lv) {
    for (let i = 0; i < n; i++) {
      seen[cls] = (seen[cls] || 0) + 1;
      const k = h.build.lv.length + 1;
      /** @type {any} */
      const e = { cls, hp: k === 1 ? 'max' : 'avg', picks: { ...o.at?.[k] } };
      const sub = o.subs?.[cls];
      if (sub && /** @type {any} */ (R.classes.get(cls)).sub.at === seen[cls]) e.sub = sub;
      h.build.lv.push(e);
    }
  }
  fill(h, R);
  h.bag.items = (o.items || []).map(([id, eq, att, base], i) => ({ uid: `w${i}`, id, ...(eq ? { eq } : {}), ...(att ? { att: true } : {}), ...(base ? { base } : {}) }));
  // кто стреляет, у того есть чем: каждый выстрел тратит штуку
  if ((o.items || []).some(([id, , , base]) => R.items.get(base ?? id)?.weapon?.ammo)) h.bag.items.push({ uid: 'am1', id: 'arrow', n: 60 }, { uid: 'am2', id: 'bolt', n: 60 });
  if (o.prep) h.state.prep = o.prep;
  const bad = checkHero(h, R);
  assert.deepEqual(bad, [], `${o.n}: запись героя годится`);
  h.state.hp.cur = sheetOf(h, R).hp.max;
  return h;
}

/** Добрать несущественные выборы первым подходящим. @param {any} h @param {any} R */
function fill(h, R) {
  for (let i = 0; i <= h.build.lv.length; i++) {
    const at = i ? h.build.lv[i - 1].picks : h.build.picks;
    for (let round = 0; round < 6; round++) {
      // взамен повторного владения (D.DUP_CHOICES) ничего не берём: на числа, которые сосчитаны рукой, это не влияет
      const due = heroPlan(h, R)[i].filter((/** @type {any} */ d) => at[d.id] === undefined && !d.what);
      if (!due.length) break;
      for (const d of due) at[d.id] = first(h, d, i, at, R);
    }
  }
}
/** @param {any} h @param {any} d @param {number} i @param {any} at @param {any} R */
function first(h, d, i, at, R) {
  const f = d.from;
  if (f.skills || f.asi || f.feats) throw new Error(`уровень ${i}: назовите выбор «${d.id}» (${d.n}): ${JSON.stringify(f).slice(0, 200)}`);
  /** @type {any[]} */
  let list = [];
  if (f.opts) list = f.opts.map((/** @type {any} */ x) => x.id);
  else if (f.grp) list = [...R.options.values()].filter((/** @type {any} */ x) => x.grp === f.grp && !x.archive).map((/** @type {any} */ x) => x.id);
  else if (f.spells) list = (f.spells.ids || [...R.spells.keys()]);
  else if (f.tools) list = Array.isArray(f.tools) ? f.tools : [...R.items.values()].filter((/** @type {any} */ x) => x.cat === 'tool').map((/** @type {any} */ x) => x.id);
  else if (f.langs) list = Array.isArray(f.langs) ? f.langs : ['elvish', 'dwarvish', 'giant', 'gnomish', 'goblin', 'halfling', 'orc', 'draconic', 'sylvan', 'celestial'];
  else throw new Error(`уровень ${i}: выбор «${d.id}» назовите сами: ${JSON.stringify(f).slice(0, 200)}`);
  /** @type {any[]} */
  const got = [];
  const errs = (/** @type {any} */ v) => { const was = at[d.id]; at[d.id] = v; const e = checkHero(h, R).filter((x) => !/: не выбрано /.test(x) && !/нужно (выбрать )?\d/.test(x)); if (was === undefined) delete at[d.id]; else at[d.id] = was; return e.length; };
  const clean = errs(undefined);
  const mine = new Set(h.build.lv.filter((/** @type {any} */ e) => e.cls === d.cls).flatMap((/** @type {any} */ e) => Object.values(e.picks).flat()));
  for (const id of list) {
    if (got.length >= d.n) break;
    if (f.spells && mine.has(id)) continue;
    const v = d.n === 1 ? id : [...got, id];
    if (errs(v) <= clean) got.push(id);
  }
  if (got.length < d.n) throw new Error(`уровень ${i}: «${d.id}» не добрать (${got.length} из ${d.n})`);
  return d.n === 1 ? got[0] : got;
}

const AB = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
const six = (/** @type {(ab: string) => any} */ f) => AB.map(f);
/** Порядок навыков в ожиданиях: как в словаре. */
export const SK = Object.keys(SKILLS);

/**
 * Сверить лист с ручным счётом. Все расхождения разом: { 'ac': [ждали, получили] }.
 * @param {any} h @param {any} want @param {any} [R] правила стола, как у build
 */
export function diffSheet(h, want, R = rules) {
  const s = sheetOf(h, R);
  /** @type {Record<string, any>} */
  const bad = {};
  const eq = (/** @type {string} */ k, /** @type {any} */ a, /** @type {any} */ b) => { if (JSON.stringify(a) !== JSON.stringify(b)) bad[k] = { ждали: a, вышло: b }; };
  /** @type {Record<string, () => any>} */
  const read = {
    scores: () => six((a) => s.scores[a]), mods: () => six((a) => s.mod[a]), saves: () => six((a) => s.saves[a].v),
    checks: () => six((a) => s.checks[a]?.v ?? s.checks[a]), skills: () => SK.map((k) => s.skills[k].v),
    pb: () => s.pb, hp: () => s.hp.max, ac: () => s.ac, init: () => s.init?.v ?? s.init, speed: () => s.speed.walk, slots: () => s.slots.map((/** @type {any} */ x) => x.max ?? x),
    passive: () => s.passive, per: () => s.attacksPerAction, crit: () => s.crit,
  };
  for (const [k, v] of Object.entries(want)) {
    if (read[k]) eq(k, v, read[k]());
    else if (k === 'res') for (const [id, n] of Object.entries(v)) eq(`res.${id}`, n, s.res[id]?.max);
    else if (k === 'hd') for (const [die, n] of Object.entries(v)) eq(`hd.${die}`, n, s.hd[die]?.max);
    else if (k === 'cast') for (const [cls, w] of Object.entries(v)) { const c = s.spellcasting.find((/** @type {any} */ x) => x.cls === cls); for (const [f, n] of Object.entries(/** @type {any} */ (w))) eq(`cast.${cls}.${f}`, n, c?.[f]?.max ?? c?.[f] ?? s.spells.filter((/** @type {any} */ x) => x.cls === cls && (f === 'cantrips') === (x.lvl === 0)).length); }
    else if (k === 'atk') for (const [uid, w] of Object.entries(v)) { const a = s.attacks.find((/** @type {any} */ x) => (x.uid || x.id || x.with) === uid || x.with === uid); eq(`atk.${uid}`, w, a ? [a.hit, tight(a.dmg)] : undefined); }
    else if (k === 'defense') for (const [f, w] of Object.entries(v)) eq(`defense.${f}`, [.../** @type {any} */ (w)].sort(), Object.keys(s.defense[f]).length || Array.isArray(s.defense[f]) ? [...(Array.isArray(s.defense[f]) ? s.defense[f] : Object.keys(s.defense[f]))].sort() : []);
    else throw new Error(`нет такого поля: ${k}`);
  }
  if (s.problems?.length) bad.problems = s.problems;
  return bad;
}
/** Лист совпал с ручным счётом. @param {any} h @param {any} want @param {any} [R] */
export const sheet = (h, want, R = rules) => assert.deepEqual(diffSheet(h, want, R), {});

/**
 * Одна команда с известными костями. Кости — список чисел или одно число на все. Отказ — ошибка.
 * @param {any} h @param {any} cmd @param {number[]|number} [dice]
 * @returns {{h: any, out: any, dice: number[], s: any}} dice — какие кости просили (граней)
 */
export function go(h, cmd, dice = 1) {
  const r = attempt(h, cmd, dice);
  if (r.no) assert.fail(`${JSON.stringify(cmd)}: ${r.no.n}`);
  return { h: r.hero, out: r.out || {}, dice: r.dice, s: D(r.hero) };
}
/** Подряд, одинаковые кости. @param {any} h @param {any[]} cmds @param {number[]|number} [dice] */
export const all = (h, cmds, dice = 1) => cmds.reduce((x, c) => go(x, c, dice).h, h);
/** @param {any} h @param {any} cmd @param {number[]|number} [dice] @returns {any} */
export function attempt(h, cmd, dice = 1) {
  /** @type {number[]} */
  const asked = [];
  const src = /** @type {any} */ ((/** @type {number} */ n) => {
    const v = Array.isArray(dice) ? dice[asked.length] : dice;
    if (v === undefined) throw new Error(`${JSON.stringify(cmd)}: не хватило костей, просили ${[...asked, n].map((x) => 'к' + x).join(' ')}`);
    asked.push(n);
    return Math.min(v, n) - 1;
  });
  return { ...apply(h, cmd, rules, { src }), dice: asked };
}
/** Отказ с кодом. @param {any} h @param {any} cmd */
export const denied = (h, cmd) => { const r = attempt(h, cmd); assert.ok(r.no, `ждали отказ: ${JSON.stringify(cmd)}`); return r.no; };
/** Поставить хиты. @param {any} h @param {number} cur @param {number} [temp] */
export const hp = (h, cur, temp = 0) => { const x = structuredClone(h); x.state.hp = { ...x.state.hp, cur, temp }; return x; };
