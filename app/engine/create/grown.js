// ЧТО ДАЛ УРОВЕНЬ: честная разница двух посчитанных листов — до уровня и после него.
//
// Раньше экран уровня сам перечислял, что бывает на новом уровне: хиты, бонус мастерства, ячейки, умения класса. Всё
// остальное он пропускал: умения расы, которые открываются на 3 и 5 уровне, единицы чародейства и ци, кости хитов,
// вторую атаку, рост заговоров, предел подготовленных заклинаний. Здесь ничего не перечисляется: лист считает ядро
// (derive), а разница двух листов и есть всё, что изменилось. Новое умение в правилах попадёт сюда само.
//
// Только числа и ссылки на правила, без слов экрана и без DOM: слова ставит engine/ui/level.js.

import { ABILITIES } from '../format/dict.js';
import { castOf, maxSpellLvl } from '../format/hero.js';

/**
 * Число было → стало.
 * @typedef {{from: number, to: number}} Pair
 * Кости или формула было → стало («1d8 + 2» → «2d8 + 2»).
 * @typedef {{from: string, to: string}} DicePair
 * Новое умение: id, имя, чьё (class, subclass, race, common, feat, option), класс, выбор, которым его взяли.
 * @typedef {{id: string, n: string, kind: string, cls?: string, from: string, ch?: string}} NewFeat
 * @typedef {{
 *   lvl: Pair, hp: Pair, pb: Pair, ac: Pair, init: Pair, per: Pair, crit: Pair,
 *   feats: NewFeat[], picked: NewFeat[],
 *   res: Array<{id: string, n: string, from: number, to: number, die?: Pair, fresh: boolean, src?: any}>,
 *   hd: Array<{d: number} & Pair>,
 *   slots: Array<{lvl: number} & Pair>, pact: {n: Pair, lvl: Pair} | null, circle: {cls: Pair, top: number},
 *   cast: Array<{cls: string, fresh: boolean, dc: Pair, atk: Pair, prep?: Pair, known?: Pair, cantrips?: Pair}>,
 *   given: Array<{id: string, lvl: number, cls?: string, by?: string}>,
 *   cantrips: Array<{id: string} & DicePair>,
 *   acts: Array<{id: string, n: string, part: 'dmg'|'heal'|'thp'|'roll'} & DicePair>,
 *   dc: Pair | null, hit: number, weapon: Array<{uid: string, n: string, hit: Pair, dmg: DicePair}>,
 *   saves: Array<{id: string} & Pair>, skills: Array<{id: string} & Pair>, scores: Array<{id: string} & Pair>,
 *   speed: Array<{id: string} & Pair>, senses: Array<{id: string} & Pair>,
 *   prof: Array<{k: 'armor'|'weapons'|'tools'|'skills'|'saves', id: string}>, langs: string[],
 *   res2: Array<{k: 'res'|'imm'|'cimm'|'immune', id: string}>, x: Array<{id: string} & Pair>
 * }} Grown
 */

/** @param {any} a @param {any} b @returns {Pair} */
const pair = (a, b) => ({ from: Number(a) || 0, to: Number(b) || 0 });
/** @param {Pair} p */
export const moved = (p) => !!p && p.from !== p.to;
/** Чего прибавилось в списке. @param {any[]|undefined} a @param {any[]|undefined} b @returns {any[]} */
const plus = (a, b) => (b || []).filter((x) => !(a || []).includes(x));
/** Словарь чисел: что изменилось. @param {any} a @param {any} b @param {(v: any) => any} [get] */
const nums = (a, b, get = (v) => v) => [...new Set([...Object.keys(a || {}), ...Object.keys(b || {})])]
  .map((id) => ({ id, ...pair(get(a?.[id]), get(b?.[id])) })).filter(moved);

/**
 * Разница листов.
 * @param {any} a лист до @param {any} b лист после
 * @param {{rules?: any, cls?: string, k?: number, chosen?: string[]}} [o]
 *   cls, k — класс и его новый уровень: колонки таблицы класса, которых в листе нет (урон ярости, вливаний сразу);
 *   chosen — заклинания, которые выбрали на этом уровне: в «дало само умение» их нет
 * @returns {Grown}
 */
export function grown(a, b, o = {}) {
  const had = new Set((a.feats || []).map((/** @type {any} */ f) => f.kind + '|' + f.id));
  const fresh = (b.feats || []).filter((/** @type {any} */ f) => !had.has(f.kind + '|' + f.id));
  // чьё умение: у умения подкласса лист называет само умение, а описание ищут по подклассу (одно имя «Божественный удар»
  // у разных доменов значит разное)
  /** @param {any} f @returns {NewFeat} */
  const feat = (f) => ({
    id: f.id, n: f.n, kind: f.kind, from: (f.kind === 'subclass' && b.subs?.[f.cls]) || (f.kind === 'class' && f.cls) || f.from,
    ...(f.cls ? { cls: f.cls } : {}), ...(f.ch ? { ch: f.ch } : {}),
  });
  /** Взято выбором игрока: вариант, черта. @param {any} f */
  const byHand = (f) => f.kind === 'option' || f.kind === 'feat';

  /** @type {Grown['res']} */
  const res = [];
  for (const id of new Set([...Object.keys(a.res || {}), ...Object.keys(b.res || {})])) {
    const x = a.res?.[id], y = b.res?.[id];
    const p = pair(x?.max, y?.max);
    const die = y?.die || x?.die ? pair(x?.die, y?.die) : undefined;
    if (!moved(p) && !(die && x && y && moved(die))) continue;
    // запас не уменьшился, а сменился новым умением («Божественное вмешательство» жреца на 20 уровне срабатывает всегда)
    if (x && !y) continue;
    res.push({ id, n: y?.n || y?.src?.n || x?.n || x?.src?.n || '', ...p, ...(die ? { die } : {}), fresh: !x, src: (y || x)?.src });
  }

  /** @type {Grown['slots']} */
  const slots = [];
  for (let i = 0; i < Math.max(a.slots?.length || 0, b.slots?.length || 0); i++) {
    const p = pair(a.slots?.[i]?.max, b.slots?.[i]?.max);
    if (moved(p)) slots.push({ lvl: i + 1, ...p });
  }

  // Круг заклинаний у каждого класса свой, как будто он один (PHB, «Мультикласс»), а ячейки общие: у чародея 3 и волшебника 3
  // есть ячейки III круга, но ни один из них такого заклинания ещё не знает. cls — круг класса этого уровня, top — старший у героя
  const topOf = (/** @type {any} */ s, /** @type {string} */ id) => (o.rules ? maxSpellLvl(castOf(o.rules, id, s.subs?.[id]), o.rules.classes.get(id), s.levels?.[id] || 0) : 0);
  const circle = { cls: o.cls ? pair(topOf(a, o.cls), topOf(b, o.cls)) : pair(0, 0), top: Math.max(0, ...Object.keys(b.levels || {}).map((id) => topOf(b, id))) };

  /** @type {Grown['cast']} */
  const cast = [];
  for (const y of b.spellcasting || []) {
    const x = (a.spellcasting || []).find((/** @type {any} */ s) => s.cls === y.cls);
    /** @type {any} */
    const c = { cls: y.cls, fresh: !x, dc: pair(x?.dc, y.dc), atk: pair(x?.atk, y.atk) };
    for (const k of ['prep', 'known', 'cantrips']) if (y[k] || x?.[k]) c[k] = pair(x?.[k]?.max, y[k]?.max);
    if (!x || moved(c.dc) || moved(c.atk) || ['prep', 'known', 'cantrips'].some((k) => c[k] && moved(c[k]))) cast.push(c);
  }

  const knew = new Set((a.spells || []).map((/** @type {any} */ s) => s.id));
  const chosen = new Set(o.chosen || []);
  const given = (b.spells || []).filter((/** @type {any} */ s) => !knew.has(s.id) && !chosen.has(s.id))
    .map((/** @type {any} */ s) => ({ id: s.id, lvl: s.lvl, ...(s.cls ? { cls: s.cls } : {}), ...(s.by ? { by: s.by } : {}) }));

  // заговоры растут на 5, 11 и 17 уровне героя: у атак заклинанием 0 круга сменились кости
  /** @type {Grown['cantrips']} */
  const cantrips = [];
  for (const y of b.attacks || []) {
    if (y.kind !== 'spell' || y.lvl !== 0 || cantrips.some((c) => c.id === y.with)) continue; // заговор двух классов растёт один раз
    const x = (a.attacks || []).find((/** @type {any} */ s) => s.kind === 'spell' && s.with === y.with);
    if (x && diceOf(x.dmg) !== diceOf(y.dmg)) cantrips.push({ id: y.with, from: x.dmg, to: y.dmg });
    else if (x && (x.rep || 1) !== (y.rep || 1)) cantrips.push({ id: y.with, from: `${x.rep || 1}×${x.dmg}`, to: `${y.rep || 1}×${y.dmg}` });
  }

  /** @type {Grown['acts']} */
  const acts = [];
  /** @type {Pair | null} */
  let dc = null;
  for (const y of b.acts || []) {
    const x = (a.acts || []).find((/** @type {any} */ s) => s.id === y.id && s.src?.id === y.src?.id && s.item === y.item);
    if (!x) continue;
    const row = (/** @type {'dmg'|'heal'|'thp'|'roll'} */ part, /** @type {any} */ from, /** @type {any} */ to) => {
      if (from !== undefined && to !== undefined && String(from) !== String(to)) acts.push({ id: y.id, n: y.n || y.src?.n || '', part, from: String(from), to: String(to) });
    };
    row('dmg', x.dmg?.[0]?.d, y.dmg?.[0]?.d);
    row('heal', x.heal, y.heal);
    row('thp', x.thp, y.thp);
    row('roll', x.roll, y.roll);
    if (x.save?.dc && y.save?.dc && x.save.dc !== y.save.dc && (!dc || y.save.dc > dc.to)) dc = pair(x.save.dc, y.save.dc);
  }

  /** @type {Grown['weapon']} */
  const weapon = [];
  let hit = 0;
  for (const y of b.attacks || []) {
    if (y.kind !== 'weapon' && y.kind !== 'unarmed') continue;
    const key = (/** @type {any} */ s) => (s.uid || s.with) + '|' + s.kind;
    const x = (a.attacks || []).find((/** @type {any} */ s) => key(s) === key(y));
    if (!x) continue;
    const h = pair(x.hit, y.hit);
    if (h.to - h.from > hit) hit = h.to - h.from;
    if (y.kind === 'weapon' && (moved(h) || x.dmg !== y.dmg)) weapon.push({ uid: y.uid || y.with, n: y.n || '', hit: h, dmg: { from: x.dmg, to: y.dmg } });
    else if (y.kind === 'unarmed' && diceOf(x.dmg) !== diceOf(y.dmg)) weapon.push({ uid: 'unarmed', n: '', hit: h, dmg: { from: x.dmg, to: y.dmg } });
  }

  const x = nums(a.x, b.x);
  const cols = o.rules?.classes?.get(o.cls)?.cols;
  // колонки таблицы класса, которых лист сам не показывает: урон ярости лежит внутри включённой ярости,
  // «вливаний сразу» — в пределе ядра
  if (cols && o.k && o.k > 1) for (const id of ['rage', 'infused']) {
    const p = pair(cols[id]?.[o.k - 2], cols[id]?.[o.k - 1]);
    if (cols[id] && moved(p)) x.push({ id: `col.${id}`, ...p });
  }

  /** @type {Grown['prof']} */
  const prof = [];
  for (const k of /** @type {const} */ (['armor', 'weapons', 'tools', 'skills', 'saves'])) for (const id of plus(a.prof?.[k], b.prof?.[k])) prof.push({ k, id });
  /** @type {Grown['res2']} */
  const res2 = [];
  for (const k of /** @type {const} */ (['res', 'imm', 'cimm', 'immune'])) for (const id of plus(a.defense?.[k], b.defense?.[k])) res2.push({ k, id });

  return {
    lvl: pair(a.lvl, b.lvl), hp: pair(a.hp?.max, b.hp?.max), pb: pair(a.pb, b.pb), ac: pair(a.ac, b.ac), init: pair(a.init, b.init),
    per: pair(a.attacksPerAction, b.attacksPerAction), crit: pair(a.crit, b.crit),
    feats: fresh.filter((/** @type {any} */ f) => !byHand(f)).map(feat), picked: fresh.filter(byHand).map(feat),
    res, hd: Object.keys({ ...a.hd, ...b.hd }).map((d) => ({ d: Number(d), ...pair(a.hd?.[d]?.max, b.hd?.[d]?.max) })).filter(moved),
    slots, pact: b.pact && (!a.pact || a.pact.n !== b.pact.n || a.pact.lvl !== b.pact.lvl) ? { n: pair(a.pact?.n, b.pact.n), lvl: pair(a.pact?.lvl, b.pact.lvl) } : null, circle,
    cast, given, cantrips, acts, dc, hit, weapon,
    saves: ABILITIES.map((id) => ({ id, ...pair(a.saves?.[id]?.v, b.saves?.[id]?.v) })).filter(moved),
    skills: nums(a.skills, b.skills, (v) => v?.v), scores: ABILITIES.map((id) => ({ id, ...pair(a.scores?.[id], b.scores?.[id]) })).filter(moved),
    speed: nums(a.speed, b.speed), senses: nums(a.senses, b.senses), prof, langs: plus(a.langs, b.langs), res2, x,
  };
}

/** Кости формулы без прибавки: «2d10 + 4» → «2d10». @param {any} f */
const diceOf = (f) => (String(f ?? '').match(/\d*d\d+/g) || []).join('+');
