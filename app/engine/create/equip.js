// Снаряжение при создании (шаг 8): набор класса и предыстории по вариантам или золото броском вместо них.
// «Книга игрока» 2014, гл. 5: можно взять снаряжение класса и предыстории или вместо всего этого
// бросить начальное золото класса и купить сам.

import { evaluate } from '../format/formula.js';
import { rollDice, cryptoSource } from '../core/dice.js';
import { isUse } from '../core/ready.js';
import { enough, offered } from '../format/allow.js';

/** Инструменты шарлатана («Книга игрока»): вещи без записи в правилах, своими словами. */
export const CON_TOOLS = [
  'Десять запечатанных бутылочек с цветной жидкостью',
  'Набор утяжелённых костей',
  'Колода краплёных карт',
  'Перстень с печатью выдуманного герцога',
];

/** Что подходит под «любое …» из списка снаряжения. @param {string} any @param {any} it */
export function fitsAny(any, it) {
  const w = it.weapon;
  switch (any) {
    case 'simple': return it.cat === 'weapon' && w?.cat === 'simple';
    case 'martial': return it.cat === 'weapon' && w?.cat === 'martial' && !w.props.includes('firearm');
    case 'simple-melee': return it.cat === 'weapon' && w?.cat === 'simple' && w?.range === 'melee';
    case 'martial-melee': return it.cat === 'weapon' && w?.cat === 'martial' && w?.range === 'melee';
    case 'arcane-focus': return it.cat === 'focus' && it.focus === 'arcane';
    case 'druid-focus': return it.cat === 'focus' && it.focus === 'druid';
    case 'holy-symbol': return it.cat === 'focus' && it.focus === 'holy';
    case 'gaming': case 'artisan': case 'music': return it.cat === 'tool' && it.kind === any;
    default: return false;
  }
}

/** Что можно выбрать под «любое …»: [{id, n}]; своё без записи — id 'name:<имя>'. @param {string} any @param {any} rules */
export function anyOptions(any, rules) {
  if (any === 'con-tool') return CON_TOOLS.map((n) => ({ id: `name:${n}`, n }));
  return enough((even) => offered(rules.items, even).filter((it) => !it.magic && fitsAny(any, it)).map((it) => ({ id: it.id, n: it.n })));
}

/** Словами: «любое простое оружие». @param {string} any */
export function anyName(any) {
  return /** @type {Record<string,string>} */ ({
    simple: 'любое простое оружие', martial: 'любое воинское оружие', 'simple-melee': 'любое простое оружие ближнего боя',
    'martial-melee': 'любое воинское оружие ближнего боя', 'arcane-focus': 'любая магическая фокусировка',
    'druid-focus': 'любая друидическая фокусировка', 'holy-symbol': 'любой священный символ', gaming: 'любой игровой набор',
    artisan: 'любые инструменты ремесленника', music: 'любой музыкальный инструмент', 'con-tool': 'инструменты мошенника на выбор',
  })[any] || any;
}

/**
 * Вещь, которую уже выбрали среди владений ({same: 'soldier-gaming'} — игровой набор, которым солдат владеет): её id.
 * @param {any} e @param {Record<string, any>} [picks] ответы создания @returns {string | undefined}
 */
const sameId = (e, picks) => { const v = picks?.[e.same]; return Array.isArray(v) ? v[0] : v; };

/** Имя вещи списка снаряжения словами. @param {any} e @param {any} rules @param {Record<string, any>} [picks] ответы создания */
export function equipName(e, rules, picks) {
  if (e.gp) return `${e.gp} ${e.gp % 10 === 1 && e.gp % 100 !== 11 ? 'золотой' : 'золотых'}`;
  if (e.same) return rules.items.get(sameId(e, picks) || '')?.n || `${rules.choices?.get(e.same)?.c.n || 'Инструмент'} из ваших владений`;
  const n = e.n && e.n > 1 ? ` ×${e.n}` : '';
  if (e.id) return (rules.items.get(e.id)?.n || e.id) + n;
  if (e.name) return e.name + n;
  if (e.any) return anyName(e.any) + n;
  return '?';
}

/**
 * Вопросы снаряжения одного источника (класс или предыстория).
 * Вопрос «or» — какой вариант; вопрос «any» — какую вещь (в том числе внутри выбранного варианта).
 * @param {string} src 'cls' | 'bg' @param {any[]} list @param {Record<string, any>} pick ответы
 * @param {any} rules @param {Record<string, any>} [picks] ответы создания (владения)
 * @returns {Array<{id:string, kind:'or'|'any', options: Array<{id:string, n:string}>, any?: string}>}
 */
export function gearQuestions(src, list, pick, rules, picks) {
  /** @type {any[]} */
  const out = [];
  const flat = (list || []).flatMap((e) => (Array.isArray(e) ? e : [e]));
  flat.forEach((e, i) => {
    const qid = `gear:${src}:${i}`;
    if (e.any) out.push({ id: qid, kind: 'any', any: e.any, options: anyOptions(e.any, rules) });
    if (!e.or) return;
    out.push({
      id: qid, kind: 'or',
      options: e.or.map((/** @type {any[]} */ alt, /** @type {number} */ j) => ({ id: String(j), n: alt.map((x) => equipName(x, rules, picks)).join(' + '), items: alt.map((x) => (x.same && sameId(x, picks) ? { id: sameId(x, picks) } : x)) })),
    });
    const j = pick[qid];
    const alt = j !== undefined ? e.or[Number(j)] : null;
    (alt || []).forEach((/** @type {any} */ x, /** @type {number} */ k) => {
      if (x.any) out.push({ id: `${qid}.${j}.${k}`, kind: 'any', any: x.any, options: anyOptions(x.any, rules) });
    });
  });
  return out;
}

/**
 * Вещи, которые получит герой: [{id|name, n}], деньги набора — {gp}.
 * @param {string} src @param {any[]} list @param {Record<string, any>} pick @param {Record<string, any>} [picks] ответы создания (владения)
 */
export function gearItems(src, list, pick, picks) {
  /** @type {Array<{id?:string, name?:string, n:number, gp?: number}>} */
  const out = [];
  /** @param {any} x @param {string} qid */
  const add = (x, qid) => {
    const n = x.n ?? 1;
    if (x.gp) out.push({ gp: x.gp, n });
    else if (x.same) { const id = sameId(x, picks); if (id) out.push({ id, n }); }
    else if (x.id) out.push({ id: x.id, n });
    else if (x.name) out.push({ name: x.name, n });
    else if (x.any) {
      const v = pick[qid];
      if (typeof v !== 'string') return;
      if (v.startsWith('name:')) out.push({ name: v.slice(5), n });
      else out.push({ id: v, n });
    }
  };
  const flat = (list || []).flatMap((e) => (Array.isArray(e) ? e : [e]));
  flat.forEach((e, i) => {
    const qid = `gear:${src}:${i}`;
    if (!e.or) return add(e, qid);
    const j = pick[qid];
    if (j === undefined) return;
    (e.or[Number(j)] || []).forEach((/** @type {any} */ x, /** @type {number} */ k) => add(x, `${qid}.${j}.${k}`));
  });
  return out;
}

/** Есть ли среди вариантов набора деньги: тогда «золото вместо набора» выбирают тут же. @param {any[]|undefined} list */
export const hasCoins = (list) => (list || []).flat().some((e) => e.or?.some((/** @type {any[]} */ alt) => alt.some((x) => x.gp)));

/** «15 gp» → {gp: 15}. @param {string|undefined} s */
export function parseMoney(s) {
  /** @type {Record<string, number>} */
  const out = {};
  const m = /^(\d+)\s*(cp|sp|ep|gp|pp)$/.exec(String(s || '').trim());
  if (m) out[m[2]] = Number(m[1]);
  return out;
}

/**
 * Бросок начального золота класса (формула вроде «3d4 * 10»): кости честные, видны игроку.
 * @param {string} f @param {import('../core/dice.js').Source32} [src]
 * @returns {{dice: number[], gp: number}}
 */
export function rollGold(f, src = cryptoSource) {
  /** @type {number[]} */
  const dice = [];
  const gp = evaluate(f, {}, (n, sides) => {
    const d = rollDice(n, sides, src);
    dice.push(...d);
    return d.reduce((s, v) => s + v, 0);
  });
  return { dice, gp };
}

/** Средний урон кости «1d8» / «2d6». @param {string|undefined} d */
const avgDice = (d) => {
  const m = /^(\d+)d(\d+)/.exec(d || '');
  return m ? (+m[1] * (+m[2] + 1)) / 2 : 0;
};

/**
 * Стартовое оружие сразу в руке (проверка 2026-12-18: «Булава: не в руках» у нового жреца).
 * Основная рука: оружие, которым герой владеет, рукопашное раньше дальнобойного, с большим уроном; со щитом — не двуручное.
 * Двуручное держат обеими руками. Без щита и при лёгком оружии в основной руке второе лёгкое рукопашное идёт во вторую руку
 * (как бой двумя оружиями), кроме заклинателей с 1 уровня: им вторая рука нужна для жестов. Из стопки (два ручных топора) в руку берётся одна штука, остальные остаются в сумке.
 * Меняет items на месте.
 * @param {any[]} items вещи нового героя (uid g1, g2, …) @param {any} rules собранные правила @param {any} cls класс
 * @param {{weapons?: string[]}} [prof] владения героя целиком (домен, раса); без них — только класса
 */
export function handsFor(items, rules, cls, prof = cls?.prof) {
  const profs = prof?.weapons || [];
  const shield = items.some((x) => x.eq === 'shield');
  /** @param {any} it */
  const recOf = (it) => (it.id ? rules.items.get(it.id) : null);
  /** @param {any} w */
  const can = (w) => profs.includes(w.weapon.cat) || profs.includes(w.id);
  const weapons = items.map((it) => ({ it, rec: recOf(it) })).filter((x) => x.rec?.cat === 'weapon' && x.rec.weapon && x.it.eq === undefined);
  /** @param {any} x */
  const score = (x) => (can(x.rec) ? 1000 : 0) + (x.rec.weapon.range === 'melee' ? 100 : 0) + avgDice(x.rec.weapon.d);
  const two = (/** @type {any} */ x) => (x.rec.weapon.props || []).includes('two-handed') && !(shield && x.rec.weapon.mount);
  const pool = weapons.filter((x) => !(shield && two(x))).sort((a, b) => score(b) - score(a));
  const main = pool[0];
  if (!main) return items;
  /** Взять одну штуку из стопки в руку. @param {any} it @param {string} slot */
  const take = (it, slot) => {
    if ((it.n ?? 1) > 1) {
      const rest = { ...structuredClone(it), uid: `g${items.length + 1}` };
      rest.n = it.n - 1;
      if (rest.n === 1) delete rest.n;
      delete it.n;
      items.splice(items.indexOf(it) + 1, 0, rest);
    }
    it.eq = slot;
  };
  take(main.it, two(main) ? 'both' : 'main');
  const light = (/** @type {any} */ x) => (x.rec.weapon.props || []).includes('light') && x.rec.weapon.range === 'melee';
  // заклинателю с 1 уровня вторая рука нужна свободной (жесты заклинаний): ему второе оружие не берём
  const castsNow = !!cls?.cast && (cls.cast.from ?? 1) <= 1;
  if (!shield && !castsNow && !two(main) && light(main) && can(main.rec)) {
    // вторая лёгкая: другая строка или остаток той же стопки
    const off = items.map((it) => ({ it, rec: recOf(it) }))
      .filter((x) => x.it.eq === undefined && x.rec?.cat === 'weapon' && x.rec.weapon && light(x) && can(x.rec))
      .sort((a, b) => avgDice(b.rec.weapon.d) - avgDice(a.rec.weapon.d))[0];
    if (off) take(off.it, 'off');
  }
  // всё остальное оружие из стартового набора — наготове (Алексей 2026-12-18): «Бой» показывает его и берёт в руку сам
  // и то, чем пользуются прямо из сумки: зелья, масло, алхимический огонь (core/ready.js)
  for (const x of items) if (x.eq === undefined && (recOf(x)?.cat === 'weapon' || isUse(rules, x))) x.rdy = true;
  return items;
}
