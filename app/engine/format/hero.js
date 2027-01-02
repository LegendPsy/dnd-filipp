// Проверка записи героя по правилам: всё ли выбрано, всё ли можно, нет ли лишнего.
// checkHero(hero, rules) → список ошибок (пусто — герой годится).
// Здесь же то, что нужно и экрану создания героя: что выбирать на уровне (heroPlan), ячейки (spellSlots).
// Итоговые цифры листа (КД, хиты, бонусы) считает ядро (A4), не этот файл.

import * as D from './dict.js';
import { evaluate } from './formula.js';
import { Report, isObj, isInt, shape, checkModList, rowsOf } from './check.js';
import { gmBad, gmKey, gmTook } from './gm.js';
import { featsOn, offered, onList, stopsTaken, tableOf, wasOnList } from './allow.js';

/** @typedef {import('./check.js').Rules} Rules */

// ——— ячейки и круги ———

/**
 * Ячейки одного класса, как если бы он был единственным (таблица класса).
 * @param {string} kind dict.CASTER  @param {number} k уровень класса
 * @returns {number[]}
 */
export function classSlots(kind, k) {
  if (kind === 'full') return D.FULL_SLOTS[k - 1] || [];
  if (kind === 'half') return k >= 2 ? D.FULL_SLOTS[Math.ceil(k / 2) - 1] : [];
  if (kind === 'half-up') return k >= 1 ? D.FULL_SLOTS[Math.ceil(k / 2) - 1] : [];
  if (kind === 'third') return k >= 3 ? D.FULL_SLOTS[Math.ceil(k / 3) - 1] : [];
  return [];
}

/**
 * Заклинательство класса с учётом подкласса (Мистический рыцарь даёт его воину).
 * @param {Rules} rules @param {string} cls @param {string} [sub]
 * @returns {any}
 */
export function castOf(rules, cls, sub) {
  return rules.classes.get(cls)?.cast || (sub ? rules.subclasses.get(sub)?.cast : undefined);
}

/**
 * Наибольший круг заклинаний, который класс может выбрать на уровне k (как будто он единственный).
 * @param {any} cast @param {any} cls @param {number} k
 */
export function maxSpellLvl(cast, cls, k) {
  if (!cast) return 0;
  if (cast.from && k < cast.from) return 0;
  if (cast.slots === 'pact') return cls?.cols?.slot_lvl?.[k - 1] ?? 0;
  return classSlots(cast.slots, k).length;
}

/**
 * Ячейки героя по кругам 1–9 (без магии договора). Один класс-заклинатель — по его таблице;
 * несколько — по сумме уровней заклинателя (PHB, «Мультикласс»): полные целиком, половинные вниз,
 * изобретатель вверх, третьи вниз.
 * @param {Rules} rules @param {Record<string, number>} levels @param {Record<string, string>} [subs]
 * @returns {number[]}
 */
export function spellSlots(rules, levels, subs = {}) {
  const casters = Object.entries(levels)
    .map(([id, k]) => ({ cast: castOf(rules, id, subs[id]), k }))
    .filter((x) => x.cast && x.cast.slots !== 'pact' && x.cast.slots !== 'none' && classSlots(x.cast.slots, x.k).length);
  if (!casters.length) return [];
  if (casters.length === 1) return [...classSlots(casters[0].cast.slots, casters[0].k)];
  let cl = 0;
  for (const { cast, k } of casters) {
    cl += cast.slots === 'full' ? k : cast.slots === 'half' ? Math.floor(k / 2) : cast.slots === 'half-up' ? Math.ceil(k / 2) : Math.floor(k / 3);
  }
  return [...(D.FULL_SLOTS[Math.min(cl, 20) - 1] || [])];
}

/**
 * До какого круга доступен выбор «круг, на который есть ячейки» (Choice.from.spells.lvl 'slot'). Заклинания класса учат по
 * самому классу, как будто он единственный; черта смотрит на ячейки героя («Картомант»: у барда 1 / плута 4 они есть, хотя
 * черту взял плут), вместе с ячейками договора.
 * @param {Rules} rules @param {{id: string, cls?: string}} d выбор @param {Record<string, number>} levels @param {Record<string, string>} subs
 * @param {number} [k] уровень класса, на котором выбирают (по умолчанию — нынешний)
 * @returns {number}
 */
export function slotTop(rules, d, levels, subs, k) {
  if (rules.choices.get(d.id)?.owner?.kind === 'feat') return topSlot(rules, levels, subs);
  const cls = d.cls || '';
  return maxSpellLvl(castOf(rules, cls, subs[cls]), rules.classes.get(cls), k ?? levels[cls] ?? 0);
}

/** Высший круг ячеек героя, вместе с ячейками договора. @param {Rules} rules @param {Record<string, number>} levels @param {Record<string, string>} subs */
function topSlot(rules, levels, subs) {
  const pact = Object.entries(levels).filter(([id]) => castOf(rules, id, subs[id])?.slots === 'pact').map(([id, n]) => maxSpellLvl(castOf(rules, id, subs[id]), rules.classes.get(id), n));
  return Math.max(spellSlots(rules, levels, subs).length, ...pact);
}

/**
 * «Из списка заклинаний вашего класса» (ChoiceFrom.spells.own): из этих списков остаются те, которыми герой колдует сам.
 * @param {Rules} rules @param {Record<string, number>} levels @param {Record<string, string>} subs @param {string[]} lists @returns {string[]}
 */
export function ownLists(rules, levels, subs, lists) {
  const own = Object.entries(levels).filter(([id, n]) => n >= (castOf(rules, id, subs[id])?.from || 1)).map(([id]) => castOf(rules, id, subs[id])?.list);
  return lists.filter((l) => own.includes(l));
}

/**
 * Какие заклинания предлагают НОВЫМ на выбор d: списки выбора и то, что к ним добавили умения (другой список — Божественная магия берёт
 * из жреца; отдельные заклинания — покровитель колдуна, предыстория из академии). Проверка записи (validPick) терпимее: взятое раньше,
 * чего стол больше не берёт, остаётся (wasOnList). Поэтому спрашивать о новом надо здесь, а не пробным проходом.
 * @param {any} hero @param {Rules} rules @param {{id: string, from: any}} d @param {{owned: any[], levels: any, subs: any}} w проход героя
 * @returns {(s: any) => boolean}
 */
export function newOnList(hero, rules, d, { owned, levels, subs }) {
  const sp = d.from.spells;
  if (!sp.lists) return () => true;
  const lists = new Set(sp.own ? ownLists(rules, levels, subs, sp.lists) : sp.lists), more = new Set();
  for (const o of owned) {
    for (const m of o.f.mods || []) if (m.k === `pool.${d.id}`) lists.add(m.v);
    for (const g of o.f.spells || []) if (g.how === 'list' && (!g.cls || lists.has(g.cls))) more.add(g.id);
  }
  return (s) => sp.also?.includes(s.id) || onList(hero, s, lists, more);
}

/**
 * Класс, которым герой колдует сильнее всего (Grant.cls 'own'): у кого выше круг заклинаний, при равном у кого больше уровень.
 * @param {Rules} rules @param {Record<string, number>} levels @param {Record<string, string>} subs @returns {string|undefined}
 */
function mainCaster(rules, levels, subs) {
  return Object.entries(levels).filter(([id, k]) => { const c = castOf(rules, id, subs[id]); return c && k >= (c.from || 1); })
    .map(([id, k]) => ({ id, k, top: maxSpellLvl(castOf(rules, id, subs[id]), rules.classes.get(id), k) }))
    .sort((a, b) => b.top - a.top || b.k - a.k)[0]?.id;
}

/**
 * Какие характеристики может поднять черта. like — только ту, которую уже назвала другая черта героя («Могучая метка дракона»
 * поднимает характеристику заклинаний вашей метки).
 * @param {any} asi @param {Rules} rules @param {{feats: string[], picked: Map<string, string[]>}} w @returns {string[]}
 */
export function asiFrom(asi, rules, w) {
  const hit = Object.entries(asi.like || {}).find(([id]) => w.feats.includes(id))?.[1];
  if (!hit) return asi.from;
  const ch = /^\$([a-z0-9-]+)\.ab$/.exec(String(hit))?.[1];
  const ab = ch ? rules.choices.get(ch)?.c.from?.opts?.find((/** @type {any} */ o) => o.id === w.picked.get(ch)?.[0])?.data?.ab : hit;
  return ab ? [ab] : asi.from;
}

/**
 * Годится ли ответ на прибавки создания (Feature.asi расы или предыстории): по +1 к n разным или, если можно (flex), +2 к одной и +1 к другой.
 * @param {{from: string[], n: number, flex?: boolean}} asi @param {any} a {характеристика: сколько} @returns {boolean}
 */
export function plusFits(asi, a) {
  const keys = Object.keys(a || {});
  return keys.every((k) => asi.from.includes(k)) && ((keys.length === asi.n && keys.every((k) => a[k] === 1)) || (!!asi.flex && keys.length === 2 && keys.map((k) => a[k]).sort().join() === '1,2'));
}

/**
 * Книга заклинаний класса (волшебник): что выбрано в неё на уровнях (Choice.how 'book'), что дало умение
 * (Grant.how 'book', с уровня at) и что переписано в игре (state.book[cls]). Без повторов, по порядку.
 * @param {{owned:Owned[], picked:Map<string,string[]>, levels:Record<string,number>}} w @param {string} cls @param {any} [state]
 * @returns {string[]}
 */
export function bookOf(w, cls, state) {
  /** @type {Set<string>} */
  const out = new Set();
  for (const o of w.owned) {
    if (o.cls !== cls) continue;
    for (const ch of o.f.choose || []) if (ch.how === 'book') for (const id of w.picked.get(ch.id) || []) out.add(id);
    for (const g of o.f.spells || []) if (g.how === 'book' && !(g.at && (w.levels[cls] ?? 0) < g.at)) out.add(g.id);
  }
  for (const id of state?.book?.[cls] || []) out.add(id);
  return [...out];
}

/**
 * Книги ритуалов: умения с copies (Книга древних секретов, Ритуальный заклинатель). max — самый высокий круг для
 * переписывания: половина уровня класса или героя, вверх. base — что в книге с самого начала.
 * @param {{owned:Owned[], picked:Map<string,string[]>, levels:Record<string,number>}} w
 * @returns {Record<string, {max:number, lists:string[]|'any', base:string[], f:any, ab?:string}>}
 */
export function tomesOf(w) {
  /** @type {Record<string, any>} */
  const out = {};
  const all = Object.values(w.levels).reduce((a, x) => a + x, 0);
  for (const o of w.owned) {
    const t = o.f.copies;
    if (!t) continue;
    const lvl = t.by === 'lvl' ? all : w.levels[t.key] ?? 0;
    out[t.key] = {
      max: Math.min(9, Math.floor((lvl + 1) / 2)), lists: t.lists, f: o.f, ...(t.ab ? { ab: t.ab } : {}),
      base: (o.f.choose || []).flatMap((/** @type {any} */ ch) => (ch.from?.spells ? w.picked.get(ch.id) || [] : [])),
    };
  }
  return out;
}

/**
 * Заклинания, которые умения добавляют в список класса (Grant.how 'list': предыстория из академии, покровитель колдуна).
 * @param {Owned[]} owned @param {string} list список заклинаний класса @returns {Set<string>}
 */
export function classAdds(owned, list) {
  /** @type {Set<string>} */
  const out = new Set();
  for (const o of owned) for (const g of o.f.spells || []) if (g.how === 'list' && (!g.cls || g.cls === list)) out.add(g.id);
  return out;
}

/** @type {WeakMap<any, Set<string>>} */
const TAKEN = new WeakMap();
/**
 * Заклинания из волшебных книг, которые служат вашей книгой (Item.holds с кнопкой `book-take`): в такой книге они считаются
 * заклинаниями волшебника, даже когда в списке класса их нет («Поиск пути» в Архиве астромантии).
 * @param {any} rules @returns {Set<string>}
 */
function takenSpells(rules) {
  let out = TAKEN.get(rules);
  if (!out) {
    out = new Set();
    for (const i of rules.items.values()) if (i.holds && i.acts?.some((/** @type {any} */ a) => a.hook === 'book-take')) for (const id of i.holds) out.add(id);
    TAKEN.set(rules, out);
  }
  return out;
}

/**
 * Языки расы и разновидности; langsNot — язык, которого разновидность не знает (гругач не говорит на Общем).
 * @param {any} race @param {any} sub @returns {string[]}
 */
export const raceLangs = (race, sub) => [...new Set([...(race?.langs || []), ...(sub?.langs || [])])].filter((l) => !sub?.langsNot?.includes(l));

/** Больше этого не поднимет никакая вещь: характеристика 30 и гримуар на +3. */
const PREP_TOP = { score: 30, more: 3 };

/**
 * Сколько заклинаний класс может держать подготовленными при любых вещах. Точный предел (с вещами) считает лист (derive.js,
 * sc.prep.max), и ядро сверяет с ним сам выбор (time.js, prepFits). Запись строже проверять нельзя: число заклинаний
 * отмеряют, когда готовят (PHB 2014, «Подготовка и накладывание заклинаний»), и после снятой вещи они остаются до новой подготовки.
 * @param {Rules} rules @param {any} w walkHero @param {string} cid @returns {number|null} null — формулы нет
 */
export function prepLimit(rules, w, cid) {
  try {
    return evaluate(castOf(rules, cid, w.subs[cid])?.prep, (name) =>
      name === 'clvl' ? w.levels[cid] : name.startsWith('mod.') ? Math.floor((PREP_TOP.score - 10) / 2) : name === 'lvl' ? w.lvl : undefined) + PREP_TOP.more;
  } catch {
    return null;
  }
}

/**
 * Всегда подготовленные заклинания класса: не входят в лимит подготовки (Grant.how 'prepared'; выбор how 'prepared' — «Фирменные заклинания»).
 * @param {{owned:Owned[], picked:Map<string,string[]>, main?:string, gifts?:any[]}} w @param {string} cls
 * @returns {string[]}
 */
export function alwaysPrepared(w, cls) {
  /** @type {string[]} */
  const out = w.main === cls ? (w.gifts || []).map((g) => g.id) : [];
  for (const o of w.owned) {
    if (o.cls !== cls) continue;
    for (const g of o.f.spells || []) if (g.how === 'prepared') out.push(g.id);
    for (const ch of o.f.choose || []) if (ch.how === 'prepared') out.push(...(w.picked.get(ch.id) || []));
  }
  return out;
}

// ——— обход героя ———

/**
 * Умение, которым герой владеет.
 * @typedef {{f:any, kind:string, id:string, cls?:string, k0:number, ch?:string, by?:string}} Owned
 *   kind/id — чьё (class, subclass, common, race, bg, option, feat); cls — класс-владелец; k0 — с какого уровня владельца;
 *   ch — каким выбором взято (для вариантов и черт)
 */

/**
 * Что выбрать на одном уровне героя.
 * up — выбор, чей ответ задал этот вопрос (черта → её руна): спрашивают их подряд, на одном шаге.
 * of — умение, которое спрашивает об увеличении характеристик: у «Эпического дара» тот же вопрос, что у обычного.
 * @typedef {{id:string, n:number, from:any, cls?:string, k:number, asi?:boolean, of?:string, late?:boolean, day?:boolean, up?:string, what?:string[], got?:boolean}} Due
 * got — обещанная черта у героя уже есть: спрашивать не о чем, n: 0
 */

/**
 * Проходит героя от создания до последнего уровня, как его собирали: считает выборы, проверяет ответы.
 * Возвращает то, что получилось (владение, выбранное, значения характеристик), и пишет ошибки в r.
 * gswap — заменённые заклинания умений: id умения → (заклинание по книге → что у героя сейчас).
 * @param {any} hero @param {Rules} rulesIn @param {Report} r
 */
export function walkHero(hero, rulesIn, r) {
  const rules = tableOf(rulesIn, hero);
  // Проход зависит только от того, как героя собрали (build), правил мастера (house), книг и вписанного в книгу заклинаний
  // (state.book): хиты, ячейки и сумка его не меняют. А спрашивают его при каждом счёте листа и по нескольку раз на команду,
  // поэтому ответ для той же сборки берётся готовым. Запомненное наружу не отдаётся: каждый получает свою копию.
  const key = walkKey(hero);
  if (key === null) return walkRaw(hero, rules, r);
  let keep = walks.get(rules);
  if (!keep) walks.set(rules, (keep = new Map()));
  let hit = keep.get(key);
  if (hit) {
    // недавнее — в конец очереди: вытесняется то, о чём давно не спрашивали
    keep.delete(key);
    keep.set(key, hit);
  } else {
    /** @type {Array<[string, string]>} */
    const adds = [];
    /** Терпимо: взятое остаётся, но новым такого не предлагают. @type {Array<[string, string]>} */
    const softs = [];
    /** @type {any} */
    const note = {
      add: (/** @type {string} */ path, /** @type {string} */ msg) => void adds.push([path, msg]),
      soft: (/** @type {string} */ path, /** @type {string} */ msg) => void softs.push([path, msg]),
    };
    let w;
    try {
      w = walkRaw(hero, rules, note);
    } catch (err) {
      // запись героя сломана настолько, что проход упал: ошибки до падения отдаём, как раньше, и ничего не запоминаем
      for (const [path, msg] of adds) r.add(path, msg);
      throw err;
    }
    // в итог попали куски самой записи героя (ответ на выбор не строкой — запись с ошибкой): такой итог не запоминаем
    if (!plainWalk(w)) {
      for (const [path, msg] of adds) r.add(path, msg);
      for (const [path, msg] of softs) r.soft?.(path, msg);
      return w;
    }
    hit = { w, adds, softs };
    keep.set(key, hit);
    if (keep.size > WALKS_KEEP) keep.delete(/** @type {string} */ (keep.keys().next().value));
  }
  for (const [path, msg] of hit.adds) r.add(path, msg);
  for (const [path, msg] of hit.softs) r.soft?.(path, msg);
  return copyWalk(hit.w);
}

/** Сколько разных сборок героя помнить на один набор правил (герой, его пробы на экранах создания и уровня). */
const WALKS_KEEP = 32;
/** Запомненные проходы: правила → (сборка героя → итог и ошибки). @type {WeakMap<object, Map<string, {w: ReturnType<typeof walkRaw>, adds: Array<[string, string]>, softs: Array<[string, string]>}>>} */
const walks = new WeakMap();

/**
 * Всё, от чего зависит проход героя, одной строкой. Строка различает и то, что JSON теряет или путает (undefined, NaN,
 * пропуск в списке), чтобы разные сборки не дали одну строку. null — сборку строкой не назвать (не простые записи, кольцо):
 * такой проход считается как раньше, без памяти.
 * @param {any} hero
 * @returns {string|null}
 */
function walkKey(hero) {
  try {
    return keyPart(hero.build) + keyPart(hero.house) + keyPart(hero.books) + keyPart(hero.state?.book) + keyPart(hero.state?.pick);
  } catch {
    return null;
  }
}

/** Значение строкой, по которой его можно однозначно восстановить. @param {any} v @returns {string} */
function keyPart(v) {
  switch (typeof v) {
    case 'string': return 's' + v.length + ':' + v;
    case 'number': return Number.isFinite(v) && (v !== 0 || 1 / v > 0) ? 'n' + v + ';' : 'N' + (v === 0 ? '-0' : v) + ';';
    case 'boolean': return v ? 't' : 'f';
    case 'undefined': return 'u';
    case 'object': {
      if (v === null) return 'z';
      if (Array.isArray(v)) {
        let s = '[';
        for (let i = 0; i < v.length; i++) s += i in v ? keyPart(v[i]) : 'h';
        return s + ']';
      }
      const proto = Object.getPrototypeOf(v);
      if (proto !== Object.prototype && proto !== null) throw NOT_PLAIN;
      let s = '{';
      for (const k of Object.keys(v)) s += k.length + ':' + k + keyPart(v[k]);
      return s + '}';
    }
    default: throw NOT_PLAIN;
  }
}
const NOT_PLAIN = new Error('сборка героя не из простых записей');

/** В итоге прохода нет ссылок на куски записи героя: выбранное и замены — простые значения. @param {ReturnType<typeof walkRaw>} w */
function plainWalk(w) {
  /** @param {any} x */
  const plain = (x) => x === null || (typeof x !== 'object' && typeof x !== 'function');
  for (const list of w.picked.values()) if (!list.every(plain)) return false;
  for (const m of w.gswap.values()) for (const x of m.values()) if (!plain(x)) return false;
  return true;
}

/**
 * Копия итога прохода: списки и записи свои, а записи правил (умения, варианты) общие, как и были.
 * @param {ReturnType<typeof walkRaw>} w
 * @returns {ReturnType<typeof walkRaw>}
 */
function copyWalk(w) {
  return {
    scores: { ...w.scores },
    levels: { ...w.levels },
    subs: { ...w.subs },
    owned: w.owned.map((o) => ({ ...o })),
    picked: new Map([...w.picked].map(([k, v]) => [k, [...v]])),
    feats: [...w.feats],
    plan: w.plan.map((q) => q.map((d) => ({ ...d }))),
    gswap: new Map([...w.gswap].map(([k, v]) => [k, new Map(v)])),
    lvl: w.lvl,
    dups: { ...w.dups },
    lost: [...w.lost],
    unfit: [...w.unfit],
    main: w.main,
    gifts: [...w.gifts],
  };
}

/** @type {WeakMap<any, Array<{kind: 'skill'|'tool', id: string, other: boolean}>>} */
const TEACHES = new WeakMap();
/**
 * Навыки и инструменты, владение которыми даёт само умение, без выбора. other — у него есть своя замена повтора
 * (Choice.have: «если уже владеете, выберите другие инструменты»). @param {any} f
 */
function teaches(f) {
  let out = TEACHES.get(f);
  if (!out) {
    out = [];
    for (const m of f.mods || []) {
      const x = m.if ? null : /^(?:skill\.prof\.([a-z]+)|prof\.tool\.([a-z-]+))$/.exec(m.k);
      if (!x) continue;
      const kind = x[1] ? 'skill' : 'tool', id = x[1] || x[2];
      out.push({ kind, id, other: (f.choose || []).some((/** @type {any} */ c) => c.have === `${kind}.${id}`) });
    }
    TEACHES.set(f, out);
  }
  return out;
}
/** Умение, весь смысл которого — выбор, а взятому вторым классу выбора не положено (инструмент ремесленника изобретателя). @param {any} f */
const onlyFirst = (f) => !!f.choose?.length && f.choose.every((/** @type {any} */ c) => c.multi === 0) && !['mods', 'acts', 'spells', 'res', 'hook', 'modes', 'rest'].some((k) => f[k]);

/** Сам проход героя (без памяти). @param {any} hero @param {Rules} rules @param {Report} r */
function walkRaw(hero, rules, r) {
  const b = hero.build || {};
  /** @param {string} o */
  const opt = (o) => D.optOn(hero.house, o);
  /** @param {string} path @param {any} rec @param {string} [inherit] */
  const useRec = (path, rec, inherit) => {
    const no = rec && stopsTaken(hero, rules, rec, inherit);
    if (!no) return;
    if ('book' in no) r.add(path, `«${rec.id}» из книги «${no.book}», а она выключена (hero.books)`);
    if (rec.opt && !opt(rec.opt)) r.add(path, `«${rec.id}» — необязательное правило «${rec.opt}», а мастер его не включил (house.opt)`);
  };

  /**
   * Ответ спит: вопрос у этого умения есть, но стол сейчас играет без него или по версии другого года. Ответ не ошибка и не
   * пропадает: вернут правило, и он снова действует. `plus:<черта>` — «+1 к чему», если в другой версии прибавка есть.
   * @param {string} id
   */
  const rests = (id) => !!rules.table?.asked(id);
  /**
   * Ответы, на которые в этом месте нет вопроса: спящие проходят, остальные — ошибка. Замена повтора («Навык взамен повторного») спит
   * вместе с тем владением, которое её вызвало: уснул ответ на этом или прежнем уровне — уснула и она.
   * @param {string} at @param {Record<string, any>} picks @param {Set<string>} used @param {string} say
   */
  const spare = (at, picks, used, say) => {
    const left = Object.keys(picks).filter((k) => !used.has(k));
    if (left.some(rests)) asleep = true;
    for (const k of left) if (!rests(k) && !(asleep && Object.hasOwn(D.DUP_CHOICES, k))) r.add(`${at}.${k}`, say);
  };
  let asleep = false;

  /** @type {Record<string, number>} */
  const scores = {};
  for (const a of D.ABILITIES) scores[a] = isInt(b.base?.[a]) ? b.base[a] : 10;
  /** @type {Record<string, number>} */
  const levels = {};
  /** @type {Record<string, string>} */
  const subs = {};
  /** @type {Owned[]} */
  const owned = [];
  /** @type {Map<string, string[]>} */
  const picked = new Map();
  /** @type {string[]} */
  const feats = [];
  /** @type {Due[][]} */
  const plan = [];
  /** Навыки предыстории, подарки и всё выбранное, с повторами: [навык, источник]. Данное умениями считает profNow. @type {Array<[string, string]>} */
  const skillSrc = [];
  /** То же об инструментах; данное классами считает classTools. @type {Array<[string, string]>} */
  const toolSrc = [];
  /** Умения, вместо повтора которых уже предложили другое (Choice.have). @type {Set<any>} */
  const instead = new Set();
  /** Решения мастера, которые уже действуют на этом шаге пути (build.gm). @type {Map<string, import('./gm.js').GmRow>} */
  const said = new Map();
  /** Мастер разрешил это к нынешнему шагу. @param {string} key 'save.wis', 'armor.light' */
  const gave = (key) => (said.get(key)?.v ?? 0) > 0;
  /** Мастер забрал это у источника к нынешнему шагу. @param {string} key @param {string} src */
  const took = (key, src) => gmTook(said.get(key), src);
  /** @type {Map<string, Map<string, string>>} */
  const gswap = new Map();
  let charLvl = 0;
  /** Числа build.base — уже итог этого уровня: прибавки расы, черт и уровней до него включительно в них есть. */
  const inBase = () => b.sum === true && charLvl <= (b.now ?? 1);

  /**
   * Замена заклинания, которое даёт умение («Псионические заклинания», «Заводная магия»): LevelEntry.swap {c: id умения, out, in}.
   * Новое — того же круга, из школ и списков, что разрешает Grant.swap; только при новом уровне класса-владельца.
   * @param {string} p @param {any} sw @param {string} cls @param {number} k
   * @returns {boolean} true — c это умение героя (ошибки, если есть, уже записаны)
   */
  const swapGrant = (p, sw, cls, k) => {
    const o = owned.find((x) => x.id === sw.c && (x.kind === 'class' || x.kind === 'subclass' || (x.kind === 'option' && (x.f.spells || []).some((/** @type {any} */ g) => g.swap))));
    if (!o) return false;
    const gs = (o.f.spells || []).filter((/** @type {any} */ g) => g.swap);
    if (!gs.length) {
      r.add(p, `заклинания умения «${sw.c}» не заменяют`);
      return true;
    }
    if (o.cls !== cls) r.add(p, `«${sw.c}» меняют только при новом уровне класса «${o.cls}»`);
    const map = gswap.get(sw.c) || new Map();
    /** @param {string} id */
    const now = (id) => map.get(id) ?? id;
    const g = gs.find((/** @type {any} */ x) => (x.at ?? 1) <= k && now(x.id) === sw.out);
    if (!g) {
      r.add(p, `«${sw.out}» умение «${sw.c}» сейчас не даёт — менять нечего`);
      return true;
    }
    const out = rules.spells.get(sw.out);
    const s = rules.spells.get(sw.in);
    if (!s) r.add(p, `заклинания «${sw.in}» нет`);
    else {
      useRec(p, s);
      // замена общая с обычной (with): круг любой, на который есть ячейки, а не тот же
      if (g.swap.with) validPick(p, { id: sw.c, n: 1, from: { spells: { lists: g.swap.lists, lvl: 'slot' } }, cls, k }, sw.in);
      else if (out && s.lvl !== out.lvl) r.add(p, `«${sw.in}» ${s.lvl} круга, а менять можно только на ${out.lvl} круг`);
      if (g.swap.schools && !g.swap.schools.includes(s.school)) r.add(p, `«${sw.in}» не той школы (можно: ${g.swap.schools.join(', ')})`);
      const lists = g.swap.lists;
      if (lists && !wasOnList(hero, rules, s, lists)) r.add(p, `«${sw.in}» нет в списках ${lists.join(', ')}`);
      if (gs.some((/** @type {any} */ x) => (x.at ?? 1) <= k && now(x.id) === sw.in)) r.add(p, `«${sw.in}» это умение уже даёт`);
    }
    map.set(g.id, sw.in);
    gswap.set(sw.c, map);
    return true;
  };

  const race = rules.races.get(b.race);
  const sub = race?.subs?.find((/** @type {any} */ s) => s.id === b.sub);

  /** Переменные формул выбора на уровне k класса cls. @param {string|undefined} cls @param {number} k @param {number} lvl */
  const vars = (cls, k, lvl) => {
    const c = cls ? rules.classes.get(cls) : null;
    return (/** @type {string} */ name) => {
      if (name === 'clvl') return k;
      if (name === 'lvl') return lvl;
      if (name === 'pb') return D.PROF_BONUS[Math.max(1, lvl) - 1];
      const m = /^(mod|score|col|lvl)\.(.+)$/.exec(name);
      if (!m) return undefined;
      if (m[1] === 'score') return scores[m[2]];
      if (m[1] === 'mod') return Math.floor((scores[m[2]] - 10) / 2);
      if (m[1] === 'lvl') return levels[m[2]] ?? 0;
      return c?.cols?.[m[2]]?.[k - 1];
    };
  };

  /** @param {any} f */
  const safeEval = (f, /** @type {any} */ v) => {
    try {
      return evaluate(f, v);
    } catch {
      return null;
    }
  };

  /** Выбранное после отдыха (state.pick): только у выбора, который меняют отдыхом или действием. @param {string} id */
  const dayPick = (id) => {
    const v = hero.state?.pick?.[id];
    if (v === undefined) return undefined;
    const ways = [].concat(rules.choices.get(id)?.c.swap ?? []);
    return ways.includes(/** @type {never} */ ('long')) || ways.includes(/** @type {never} */ ('act')) ? v : undefined;
  };
  /** Старший доступный круг на нынешнем уровне (выбор после отдыха делают сейчас, а не на уровне, где он появился). @param {any} d */
  const dayMax = (d) => {
    /** @type {Record<string, number>} */
    const lv = {};
    /** @type {Record<string, string>} */
    const own = {};
    for (const e of Array.isArray(b.lv) ? b.lv : []) if (e?.cls) { lv[e.cls] = (lv[e.cls] || 0) + 1; if (e.sub) own[e.cls] = e.sub; }
    return slotTop(rules, d, lv, own);
  };
  /** Записанное в книгу на всех уровнях, и на тех, что позже этого выбора. @returns {string[]} */
  const laterBook = () => (Array.isArray(b.lv) ? b.lv : []).flatMap((/** @type {any} */ e) =>
    Object.entries(isObj(e?.picks) ? e.picks : {}).flatMap(([id, v]) => (rules.choices.get(id)?.c.how === 'book' ? [].concat(/** @type {any} */ (v)) : [])));

  /**
   * Есть ли это у героя и без умения f: «если уже владеете, выберите другое» (Choice.have: 'skill.persuasion', 'save.wis',
   * 'tool.smiths-tools', 'lang.giant', 'spell.minor-illusion').
   * @param {string} have @param {any} f
   */
  const already = (have, f) => {
    // мастер разрешил: значит, уже есть; забрал у источника: от него больше нет
    if (gave(have)) return true;
    const [kind, what] = have.split('.');
    const others = owned.filter((o) => o.f !== f);
    const mod = (/** @type {string} */ k) => others.some((o) => (o.f.mods || []).some((/** @type {any} */ m) => m.k === k && !m.if) && !took(have, `${o.kind}:${o.f.id}`));
    const chose = (/** @type {string} */ from) => [...picked].some(([id, l]) => l.includes(what) && (rules.choices.get(id)?.c.from?.[from] || (from === 'skills' && id.endsWith('-skills'))) && !took(have, `pick:${id}`));
    const bgSrc = `bg:${b.bg}`;
    if (kind === 'skill') return skillSrc.some(([x, src]) => x === what && !took(have, src)) || mod(`skill.prof.${what}`) || mod(`skill.up.${what}`);
    if (kind === 'tool') return mod(`prof.tool.${what}`) || chose('tools') || (!!rules.backgrounds.get(b.bg)?.tools?.includes(what) && !took(have, bgSrc)) || classTools().some(([x, src]) => x === what && !took(have, src));
    if (kind === 'lang') return mod(`lang.${what}`) || chose('langs') || (raceLangs(race, sub).includes(what) && !took(have, `race:${b.race}`)) || (!!rules.backgrounds.get(b.bg)?.langs?.includes?.(what) && !took(have, bgSrc));
    if (kind === 'save') {
      const one = b.lv?.[0]?.cls;
      return (!!rules.classes.get(one)?.saves?.includes(what) && !took(have, `cls:${one}`)) || mod(`save.prof.${what}`)
        || others.some((o) => (o.f.mods || []).some((/** @type {any} */ m) => { const x = /^save\.prof\.\$(.+)$/.exec(m.k)?.[1]; return x && !!picked.get(x)?.includes(what); }) && !took(have, `${o.kind}:${o.f.id}`));
    }
    return [...picked.values()].some((l) => l.includes(what)) || others.some((o) => (o.f.spells || []).some((/** @type {any} */ g) => g.id === what && g.how !== 'list' && g.how !== 'book'));
  };
  /** Инструменты, которые дали сами классы: [инструмент, источник]. @returns {Array<[string, string]>} */
  const classTools = () => Object.keys(levels).flatMap((id) => {
    const c = rules.classes.get(id);
    return ((id === b.lv?.[0]?.cls ? c?.prof?.tools : c?.multi?.prof?.tools) || []).map((/** @type {string} */ x) => /** @type {[string, string]} */ ([x, `cls:${id}`]));
  });

  /** Сколько новых ответов у выбора c на уровне k владельца. */
  const dueCount = (/** @type {any} */ c, /** @type {number} */ k, /** @type {number} */ k0, /** @type {boolean} */ appears, /** @type {string|undefined} */ cls, /** @type {any} */ f = null) => {
    if (c.opt && !opt(c.opt)) return 0;
    // умение по необязательному правилу, которое мастер не включил («Первобытное знание» без «Котла Таши»): выбирать нечего
    if (f?.off === 'all' || (f?.opt && !opt(f.opt))) return 0;
    if (c.have && k === k0) {
      if (!already(c.have, f)) return 0;
      instead.add(f);
    }
    if (k < k0) return 0;
    if (c.each) return appears ? 1 : 0;
    if (isObj(c.count)) return c.count[k] ?? 0;
    if (c.total !== undefined) {
      const now = safeEval(c.total, vars(cls, k, charLvl)) ?? 0;
      const before = k > k0 ? safeEval(c.total, vars(cls, k - 1, Math.max(1, charLvl - 1))) ?? 0 : 0;
      return Math.max(0, now - before);
    }
    // класс взят вторым: владений даёт меньше (PHB гл. 6, «Мультиклассирование: владения»)
    if (c.multi !== undefined && cls && b.lv?.[0]?.cls !== cls) return k === k0 ? c.multi : 0;
    return k === k0 ? c.count ?? 1 : 0;
  };

  /**
   * Предыстория героя или её умение, взятое в «Свою предысторию»: черту, которую это умение даёт, получают вместе с ним
   * («Удар великанов» у монаха). @param {string} id
   */
  const ofBg = (id) => b.bg === id || (rules.backgrounds.get(id)?.feats || []).some((/** @type {any} */ f) => owned.some((o) => o.kind === 'option' && o.id === f.id));
  /**
   * Прибавки навсегда от книг и мастера (build.gain): в хиты и броски они входят после уровней, а требования второго класса
   * и черты смотрят на характеристику вместе с ними (прочитал «Книгу здравого ума», Мудрость стала 13).
   * @type {Record<string, number>}
   */
  const gift = {};
  for (const g of Array.isArray(b.gain) ? b.gain : []) if (g?.kind === 'ab' && isInt(g.n)) gift[g.id] = (gift[g.id] || 0) + g.n;
  /** Черты, подаренные мастером: по ним берут следующую («Друг-фамильяр» → «Воинственный фамильяр»). */
  const gifted = new Set((Array.isArray(b.gain) ? b.gain : []).filter((/** @type {any} */ g) => g?.kind === 'feat').map((/** @type {any} */ g) => g.id));
  /** @param {Record<string, number>} need */
  const enough = (need) => Object.entries(need).every(([a, v]) => scores[a] + (gift[a] || 0) >= v);
  /**
   * Требование черты или мультикласса. self — сама черта: заклинания, которые даёт она же, её требования не выполняют
   * («Ваятель рун» у воина сам себе разрешал себя). @param {any} p @param {string} [self]
   */
  const meets = (p, self) => {
    if (!p) return true;
    if (p.score && !enough(p.score)) return false;
    if (p.any && !p.any.some(enough)) return false;
    if (p.race && ![b.race, ...(rules.races.get(b.race)?.kin || [])].some((r) => p.race.includes(r))) return false;
    if (p.sub && !p.sub.includes(b.sub)) return false;
    if (p.size && !p.size.includes(rules.races.get(b.race)?.size)) return false;
    if (p.bg && !p.bg.some(ofBg)) return false;
    if (p.cls && !p.cls.some((/** @type {string} */ c) => levels[c] > 0)) return false;
    if (p.lvl && Math.max(1, charLvl) < p.lvl) return false;
    if (p.has && !p.has.some((/** @type {string} */ id) => feats.includes(id) || gifted.has(id) || owned.some((o) => o.id === id))) return false;
    if (p.cast && !(p.cast === 'class' ? classCasts() : canCast(self))) return false;
    if (p.prof && !hasProf(p.prof)) return false;
    if (p.spell && !p.spell.some((/** @type {string} */ id) => knowsSpell(id))) return false;
    if (p.or && !p.or.some((/** @type {any} */ x) => meets(x, self))) return false;
    if (p.not && meets(p.not)) return false;
    return true;
  };
  /**
   * Черта расы или предыстории берётся при создании, вместе с классом 1 уровня: её требование
   * («умеет колдовать», владение доспехом) проверяется после 1 уровня, а не до него. Так же и требование варианта, который
   * выбирают в такой черте («Мастер оружия»: оружие, которым владеете): у него третьим идёт отказ своими словами.
   * @type {Array<[string, any, (() => void)?]> | null}
   */
  let preLater = null;
  /** @param {string} path @param {any} f */
  const checkPre = (path, f) => {
    if (f.solo && feats.some((id) => id !== f.id && rules.feats.get(id)?.solo === f.solo)) r.add(path, `черта «${f.id}»: похожая у героя уже есть, вторую взять нельзя`);
    if (preLater) preLater.push([path, f]);
    else if (!meets(f.pre, f.id)) {
      const words = `черта «${f.id}»: не выполнено требование`;
      // черту взяли по версии другого года, где требование другое: взятая остаётся, а новой её не предложат (r.soft)
      if (rules.table?.pres(f.id).some((/** @type {any} */ p) => meets(p, f.id))) r.soft?.(path, words);
      else r.add(path, words);
    }
  };
  const flushPre = () => {
    const list = preLater || [];
    preLater = null;
    for (const [path, f, no] of list) {
      if (!no) checkPre(path, f);
      else if (!meets(f.pre)) no();
    }
  };
  /** Знает ли герой заклинание: выбрано на уровнях или дано умением (не «в список»). @param {string} id */
  const knowsSpell = (id) => [...picked.values()].some((l) => l.includes(id)) ||
    owned.some((o) => (o.f.spells || []).some((/** @type {any} */ g) => g.id === id && g.how !== 'list' && g.how !== 'book'));
  const classCasts = () =>
    Object.entries(levels).some(([id, k]) => {
      const cast = castOf(rules, id, subs[id]);
      return cast && k >= (cast.from || 1);
    });
  /** @param {string} [self] */
  const canCast = (self) => classCasts() || owned.some((o) => o.id !== self && o.f.spells?.length);
  /** @param {string} p 'armor.medium' */
  const hasProf = (p) => {
    if (gave(p)) return true;
    const [kind, what] = p.split('.');
    const first = hero.build?.lv?.[0]?.cls;
    for (const id of Object.keys(levels)) {
      const c = rules.classes.get(id);
      const list = id === first ? c?.prof?.[kind === 'armor' ? 'armor' : kind === 'weapon' ? 'weapons' : 'tools'] : c?.multi?.prof?.[kind === 'armor' ? 'armor' : kind === 'weapon' ? 'weapons' : 'tools'];
      if (list?.includes(what) && !took(p, `cls:${id}`)) return true;
    }
    return owned.some((o) => o.f.mods?.some((/** @type {any} */ m) => m.k === `prof.${kind}.${what}`) && !took(p, `${o.kind}:${o.f.id}`));
  };

  /**
   * Проверяет ответ на выбор и запоминает выбранное. Возвращает выбранные записи вариантов (для вложенных выборов).
   * @param {string} path @param {Due} d @param {any} a
   * @returns {any[]}
   */
  const answer = (path, d, a) => {
    const f = d.from;
    if (a === undefined) {
      if (d.late) return [];
      r.add(path, `не выбрано «${d.id}»: нужно ${d.n}`);
      return [];
    }
    if (f.asi) return asiAnswer(path, d, a);
    if (f.feats) return featAnswer(path, d, a);
    const list = typeof a === 'string' ? [a] : Array.isArray(a) ? a : null;
    if (!list) {
      r.add(path, `«${d.id}»: ждал id или список id`);
      return [];
    }
    if (list.length !== d.n) r.add(path, `«${d.id}»: нужно выбрать ${d.n}, а выбрано ${list.length}`);
    const had = picked.get(d.id) || [];
    /** @type {any[]} */
    const recs = [];
    for (const x of list) {
      if (had.includes(x) || list.indexOf(x) !== list.lastIndexOf(x)) r.add(path, `«${d.id}»: «${x}» уже выбрано`);
      const rec = validPick(path, d, x);
      if (rec && typeof rec === 'object') recs.push(rec);
    }
    picked.set(d.id, [...had, ...list]);
    for (const x of list) {
      if (f.skills) skillSrc.push([x, `pick:${d.id}`]);
      if (f.tools) toolSrc.push([x, `pick:${d.id}`]);
    }
    return recs;
  };

  /**
   * Годится ли x для выбора d. Возвращает запись варианта (opts, grp) или true.
   * @param {string} path @param {Due} d @param {string} x
   * @returns {any}
   */
  const validPick = (path, d, x) => {
    const f = d.from;
    const bad = (/** @type {string} */ why) => {
      r.add(path, `«${d.id}»: «${x}» ${why}`);
      return null;
    };
    /** Не по силам сейчас. Взятое при создании спросим после 1 уровня (preLater). @param {any} o */
    const notMet = (o) => {
      if (meets(o.pre)) return false;
      const no = () => bad('— не выполнено требование');
      if (!preLater) return !no();
      preLater.push([path, o, no]);
      return false;
    };
    if (f.opts) {
      const o = f.opts.find((/** @type {any} */ o) => o.id === x);
      if (!o) return bad('— нет такого варианта');
      if (notMet(o)) return null;
      useRec(path, o, d.cls && rules.classes.get(d.cls)?.book);
      return o;
    }
    if (f.grp) {
      const o = rules.options.get(x);
      if (!o || o.grp !== f.grp) return bad(`— нет такого варианта в группе «${f.grp}»`);
      if (!grpFits(f, x, levels, o)) return bad('— этому классу этот вариант не положен');
      if (o.lvl && (f.onlyNot ? levels[f.onlyNot] || 0 : d.k) < o.lvl) return bad(`— доступен с ${o.lvl} уровня`);
      if (notMet(o)) return null;
      useRec(path, o);
      return o;
    }
    if (f.skills) {
      if (!(x in D.SKILLS)) return bad('— нет такого навыка');
      if (f.skills !== 'any' && !f.skills.includes(x)) return bad('— не из списка');
      return true;
    }
    if (f.langs) {
      if (!(x in D.LANGS)) return bad('— нет такого языка');
      if (f.langs !== 'any' && !f.langs.includes(x)) return bad('— не из списка');
      return true;
    }
    if (f.tools) {
      const it = rules.items.get(x);
      if (!it || it.cat !== 'tool') return bad('— нет такого инструмента');
      if (Array.isArray(f.tools) ? !f.tools.includes(x) : f.tools !== 'any' && it.kind !== f.tools) return bad('— не из списка');
      return true;
    }
    if (f.dmg) return f.dmg.includes(x) ? true : bad('— не из списка');
    if (f.creatures) {
      const c = rules.creatures.get(x);
      if (!c || c.type !== f.creatures.type) return bad('— нет такого существа нужного вида');
      const cr = f.creatures.cr === undefined ? Infinity : safeEval(f.creatures.cr, vars(d.cls, d.k, charLvl));
      if (cr !== null && c.cr > cr) return bad(`— показатель опасности ${c.cr} выше ${cr}`);
      return c;
    }
    if (f.spells) {
      const s = rules.spells.get(x);
      if (!s) return bad('— нет такого заклинания');
      useRec(path, s);
      if (f.spells.also?.includes(x)) return true;
      if (f.spells.ids && !f.spells.ids.includes(x)) return bad('— не из названных заклинаний');
      if (f.spells.lists) {
        const lists = new Set(f.spells.own ? ownLists(rules, levels, subs, f.spells.lists) : f.spells.lists);
        for (const o of owned) for (const m of o.f.mods || []) if (m.k === `pool.${d.id}`) lists.add(m.v);
        // умение добавляет заклинание в список класса (Grant how 'list': расширенный список покровителя колдуна, факультет без класса — в любой)
        const added = owned.some((o) => (o.f.spells || []).some((/** @type {any} */ g) => g.id === x && g.how === 'list' && (!g.cls || lists.has(g.cls))));
        if (!added && !wasOnList(hero, rules, s, lists)) return bad(`— нет в списке ${[...lists].join(', ') || 'класса героя'}`);
      }
      if (f.spells.ritual && !s.ritual) return bad('— не ритуал');
      if (f.spells.atk && !s.atk) return bad('— без броска атаки');
      if (f.spells.time && s.time !== f.spells.time) return bad('— накладывается не действием');
      const lv = f.spells.lvl;
      if (Array.isArray(lv) && !lv.includes(s.lvl)) return bad(`— круг ${s.lvl}, а нужен ${lv.join(' или ')}`);
      // 'slot' — круги 1 … доступный; 'slot+0' — то же или заговор (Магические тайны барда)
      if (lv === 'slot' || lv === 'slot+0') {
        const max = d.day ? dayMax(d) : slotTop(rules, d, levels, subs, d.k);
        const low = lv === 'slot+0' ? 0 : 1;
        if (s.lvl < low || s.lvl > max) return bad(`— круг ${s.lvl}, а сейчас доступны ${low ? '' : 'заговоры и '}круги 1–${max}`);
      }
      if (f.spells.school && !f.spells.school.includes(s.school)) return bad('— не той школы');
      if (f.spells.book && !bookOf({ owned, picked, levels }, d.cls || '', hero.state).includes(x) && !(d.day && laterBook().includes(x))) return bad('— нет в книге заклинаний');
      return s;
    }
    return bad('— не знаю, откуда этот выбор');
  };

  /**
   * Ответ на «увеличение характеристик или черта»: {ab:{cha:2}} или {ab:{cha:1, con:1}} или {feat:'war-caster', ab?:{…}}.
   * @param {string} path @param {Due} d @param {any} a
   * @returns {any[]}
   */
  const asiAnswer = (path, d, a) => {
    if (!isObj(a)) {
      r.add(path, `«${d.id}»: ждал {ab:{…}} или {feat:'…'}`);
      return [];
    }
    if (a.feat === undefined) {
      if (!shape(r, path, a, ['ab'], [])) return [];
      const sum = Object.values(a.ab || {}).reduce((/** @type {number} */ s, /** @type {any} */ v) => s + v, 0);
      if (!inBase() && (sum !== 2 || !Object.values(a.ab).every((v) => v === 1 || v === 2))) r.add(path, 'увеличение характеристик: +2 к одной или +1 к двум');
      addScores(path, a.ab);
      return [];
    }
    if (!shape(r, path, a, ['feat'], ['ab'])) return [];
    if (!featsOn(hero, rules)) r.add(path, 'черты вместо увеличения характеристик выключены (house.opt.feats)');
    const f = rules.feats.get(a.feat);
    if (!f) {
      r.add(path, `черты «${a.feat}» нет`);
      return [];
    }
    takeFeat(path, f, a.ab);
    return [f];
  };

  /**
   * Ответ на выбор черты (вариант человека, своё происхождение, предыстория): 'lucky' или {feat:'observant', ab:{wis:1}}.
   * Требования черты проверяются по тому, что у героя уже есть.
   * @param {string} path @param {Due} d @param {any} a
   * @returns {any[]}
   */
  const featAnswer = (path, d, a) => {
    const id = typeof a === 'string' ? a : isObj(a) ? a.feat : undefined;
    if (typeof id !== 'string' || (isObj(a) && !shape(r, path, a, ['feat'], ['ab']))) {
      r.add(path, `«${d.id}»: ждал id черты или {feat:'…', ab:{…}}`);
      return [];
    }
    const f = rules.feats.get(id);
    if (!f) {
      r.add(path, `«${d.id}»: черты «${id}» нет`);
      return [];
    }
    if (Array.isArray(d.from.feats) && !d.from.feats.includes(id)) {
      r.add(path, `«${d.id}»: «${id}» — не из списка`);
      return [];
    }
    if (f.asi && !isObj(a)) {
      // без «»: создание пробует варианты по одному и не должно прятать полуторную черту из-за ещё не выбранной прибавки
      r.add(path, `черта ${id}: ещё нужно выбрать +1 к ${f.asi.n} из ${asiFrom(f.asi, rules, { feats, picked }).join(', ')} (ab)`);
      useRec(path, f);
      feats.push(f.id);
      checkPre(path, f);
      return [f];
    }
    takeFeat(path, f, isObj(a) ? a.ab : undefined);
    return [f];
  };

  /** @param {string} path @param {any} f @param {any} ab */
  const takeFeat = (path, f, ab) => {
    useRec(path, f);
    if (feats.includes(f.id) && !f.again) r.add(path, `черта «${f.id}» уже взята, второй раз её брать нельзя`);
    checkPre(path, f);
    feats.push(f.id);
    if (f.asi) {
      const keys = Object.keys(ab || {});
      const from = asiFrom(f.asi, rules, { feats, picked });
      if (keys.length !== f.asi.n || !keys.every((k) => from.includes(k) && ab[k] === 1)) r.add(path, `черта «${f.id}»: +1 к ${f.asi.n} из ${from.join(', ')} (ab)`);
      else {
        // «на 1, но не выше 20» (у эпического дара — 30): черту берут и с характеристикой 20, просто прибавка пропадает
        addScores(path, ab, f.asi.max ?? 20, true);
        // подстановка $черта: какую характеристику подняли (Устойчивый — спасбросок, Касание фей — заклинания)
        picked.set(f.id, keys);
      }
    } else if (ab !== undefined && !rests(`plus:${f.id}`)) r.add(path, `черта «${f.id}» не увеличивает характеристики`);
  };

  /** @param {string} path @param {any} ab @param {number} [cap] @param {boolean} [soft] лишнее пропадает, это не ошибка */
  const addScores = (path, ab, cap = 20, soft = false) => {
    if (inBase()) return;
    if (!isObj(ab)) return r.add(path, 'ждал {характеристика: прибавка}');
    for (const [k, v] of Object.entries(ab)) {
      if (!(k in D.ABILITY_NAMES) || !isInt(v)) {
        r.add(path, `«${k}: ${v}» — не характеристика или не число`);
        continue;
      }
      if (scores[k] + v > cap && !soft) r.add(path, `${D.ABILITY_NAMES[k]} стала бы ${scores[k] + v}, а выше ${cap} нельзя`);
      // прибавка не опускает: характеристика, которую мастер поднял выше предела, такой и остаётся
      scores[k] = Math.max(v > 0 ? scores[k] : -Infinity, Math.min(cap, scores[k] + v));
    }
  };

  /**
   * Отвечает на очередь выборов. Выбранные варианты и черты добавляют свои выборы в ту же очередь.
   * @param {string} path @param {Due[]} queue @param {any} picks @param {{cls?:string, k:number, kind:string}} at
   * @returns {Set<string>} на какие ключи ответили
   */
  const resolve = (path, queue, picks, at) => {
    /** @type {Set<string>} */
    const used = new Set();
    for (let qi = 0; qi < queue.length; qi++) {
      const d = queue[qi];
      used.add(d.id);
      let a = picks?.[d.id];
      // выбрано после отдыха (state.pick): ответ уровня лежит нетронутым, действует новый
      const today = dayPick(d.id);
      if (today !== undefined && a !== undefined) {
        for (const o of d.from.opts || []) if ([].concat(a).includes(/** @type {never} */ (o.id))) for (const c of o.choose || []) used.add(c.id);
      }
      if (today !== undefined) a = today;
      // «Каждую черту берут один раз» (PHB, гл. 6): предыстория обещает черту, которую герой уже взял от расы. Второй
      // ничего не добавит, и отвечать не на что: вопрос закрыт, а не стоит пустым обязательным
      if (a === undefined && Array.isArray(d.from?.feats) && d.from.feats.every((/** @type {string} */ id) => feats.includes(id) && !rules.feats.get(id)?.again)) {
        d.n = 0;
        d.got = true;
        continue;
      }
      const recs = answer(today !== undefined ? `state.pick.${d.id}` : `${path}.${d.id}`, today !== undefined ? { ...d, day: true } : d, a);
      for (const rec of recs) {
        if (!rec?.id || rec.school !== undefined || rec.cr !== undefined) continue; // заклинание или существо — не умение
        const isFeat = rules.feats.get(rec.id) === rec;
        owned.push({ f: rec, kind: isFeat ? 'feat' : 'option', id: rec.id, cls: isFeat ? undefined : at.cls, k0: at.k, ch: d.id, ...(at.cls ? { by: at.cls } : {}) });
        for (const c of rec.choose || []) {
          const n = dueCount(c, at.k, at.k, true, at.cls);
          // черта названа вместе с её выбором (Астральный бродяга — только жрец): остаётся один вариант
          const set = d.from.set?.[c.id];
          const from = set ? { ...c.from, opts: c.from.opts.filter((/** @type {any} */ o) => o.id === set) } : c.from;
          if (n > 0) queue.push({ id: c.id, n, from, cls: at.cls, k: at.k, up: d.id, ...(c.late ? { late: true } : {}) });
        }
      }
    }
    return used;
  };

  // ——— создание: раса, предыстория ———
  if (!race) r.add('build.race', `расы «${b.race}» нет`);
  else {
    useRec('build.race', race);
    if (race.subs?.length && !sub) r.add('build.sub', `у расы «${race.id}» нужно выбрать разновидность: ${race.subs.map((/** @type {any} */ s) => s.id).join(', ')}`);
    if (!race.subs?.length && b.sub !== undefined) r.add('build.sub', `у расы «${race.id}» разновидностей нет`);
    if (sub) useRec('build.sub', sub, race.book);
  }
  const bg = rules.backgrounds.get(b.bg);
  if (!bg) r.add('build.bg', `предыстории «${b.bg}» нет`);
  else {
    useRec('build.bg', bg);
    for (const x of bg.skills) skillSrc.push([x, `bg:${b.bg}`]);
    for (const x of bg.tools || []) toolSrc.push([x, `bg:${b.bg}`]);
  }

  /** @type {Record<string, number>} */
  const raceAsi = { ...(race?.asi || {}), ...(sub?.asi || {}) };
  for (const [k, v] of Object.entries(sub?.asi || {})) if (race?.asi?.[k]) raceAsi[k] = race.asi[k] + v;
  const picks0 = isObj(b.picks) ? b.picks : {};
  /** @type {Set<string>} */
  const used0 = new Set();
  // прибавки даёт предыстория: перенос прибавок расы ждёт, пока их снова даст раса
  if (picks0.origin !== undefined) used0.add('origin');
  if (picks0.origin !== undefined && rules.play?.origin !== 'bg') {
    if (!opt('origin')) r.add('build.picks.origin', 'своё происхождение выключено (house.opt.origin)');
    // переносятся только прибавки; уменьшение (кобольд, Сила −2) остаётся на своей характеристике
    const want = Object.values(raceAsi).filter((v) => v > 0).sort().join(',');
    const got = Object.values(picks0.origin || {}).sort().join(',');
    if (want !== got) r.add('build.picks.origin', `прибавки расы переносятся как есть: ${want}, а тут ${got}`);
    addScores('build.picks.origin', picks0.origin, 20, true);
    addScores('build.race', Object.fromEntries(Object.entries(raceAsi).filter(([, v]) => v < 0)));
  } else addScores('build.race', raceAsi, 20, true); // мастер назвал 20: прибавка расы упирается в предел, это не ошибка

  /** @type {Owned[]} */
  const raceOwned = [];
  for (const f of race?.feats || []) raceOwned.push({ f, kind: 'race', id: race.id, k0: 1 });
  for (const f of sub?.feats || []) raceOwned.push({ f, kind: 'race', id: `${race.id}/${sub.id}`, k0: 1 });
  for (const f of bg?.feats || []) raceOwned.push({ f, kind: 'bg', id: bg.id, k0: 1 });
  owned.push(...raceOwned);
  /** @type {Due[]} */
  const q0 = [];
  for (const c of [...(race?.choose || []), ...(sub?.choose || []), ...(bg?.choose || []), ...raceOwned.flatMap((o) => o.f.choose || [])]) {
    const n = dueCount(c, 1, 1, true, undefined);
    if (n > 0) q0.push({ id: c.id, n, from: c.from, k: 1 });
  }
  for (const o of raceOwned) {
    if (!o.f.asi) continue;
    used0.add(o.f.id);
    const a = picks0[o.f.id];
    if (!inBase() && !plusFits(o.f.asi, a)) r.add(`build.picks.${o.f.id}`, o.f.asi.flex ? `+1 к ${o.f.asi.n} из ${o.f.asi.from.join(', ')} или +2 к одной и +1 к другой` : `+1 к ${o.f.asi.n} из ${o.f.asi.from.join(', ')}`);
    else addScores(`build.picks.${o.f.id}`, a, o.f.asi.max ?? 20, true);
  }
  preLater = [];
  for (const id of resolve('build.picks', q0, picks0, { k: 1, kind: 'build' })) used0.add(id);
  asleep = Object.keys(picks0).some((k) => !used0.has(k) && rests(k));
  plan.push(q0);

  /**
   * Решения мастера (build.gm), принятые на этом уровне: действуют со следующего шага пути, сыгранного раньше не меняют.
   * @param {(at: number) => boolean} now
   */
  const gmStep = (now) => {
    for (const [j, g] of (Array.isArray(b.gm) ? b.gm : []).entries()) {
      if (!now(g?.at)) continue;
      const bad = gmBad(g, rules);
      if (bad) {
        r.add(`build.gm[${j}]`, bad);
        continue;
      }
      // требование черты, взятой при создании: выполнено и до слова мастера — оно его уже не отменит
      if (preLater) preLater = preLater.filter(([, f]) => !meets(f.pre, f.id));
      const key = gmKey(g);
      if (g.k === 'ab') scores[g.id] = Math.max(1, Math.min(30, scores[g.id] + g.v - (said.get(key)?.v ?? 0)));
      said.set(key, g);
    }
  };
  if (b.gm !== undefined && !Array.isArray(b.gm)) r.add('build.gm', 'ждал список решений мастера');

  // ——— одно и то же владение из двух источников ———
  // «If a character would gain the same proficiency from two different sources, he or she can choose a different proficiency
  // of the same kind (skill or tool) instead» (PHB, гл. 4; SRD 5.1 beyond-1st-level.md). Повторы создания меняют при создании
  // (build.picks['dup-skill'|'dup-tool']), пришедшие с уровнем (плут даёт воровские инструменты, а они уже есть) — тем же
  // уровнем, под теми же именами. Второй раз тот же повтор не спрашивают
  /** @type {Array<'skill'|'tool'>} */
  const KINDS = ['skill', 'tool'];
  /** Все владения этого рода сейчас, по одному на источник. Забранное мастером не в счёт. @param {'skill'|'tool'} kind @returns {string[]} */
  const profNow = (kind) => [
    ...(kind === 'skill' ? skillSrc : [...toolSrc, ...classTools()]),
    ...owned.flatMap((o) => teaches(o.f).filter((x) => x.kind === kind && !(x.other && instead.has(o.f))).map((x) => /** @type {[string, string]} */ ([x.id, `${o.kind}:${o.f.id}`]))),
  ].filter(([x, src]) => !took(`${kind}.${x}`, src)).map(([x]) => x);
  /** То же вместе с тем, чему научил мастер: новый уровень может дать это снова. @param {'skill'|'tool'} kind @returns {string[]} */
  const profAll = (kind) => [
    ...(Array.isArray(b.gain) ? b.gain : []).filter((/** @type {any} */ g) => g?.kind === kind).map((/** @type {any} */ g) => String(g.id)),
    ...[...said.values()].filter((g) => g.k === kind && g.v > 0).map((g) => g.id),
    ...profNow(kind),
  ];
  /** Что в списке ещё раз, по разу на каждый лишний источник. @param {string[]} all @returns {string[]} */
  const again = (all) => all.filter((x, i) => all.indexOf(x) < i);
  /** Повтор просто пропадает, другое взамен не берут. Замена, которую взяли раньше, остаётся: она в записи. @param {any} got её ответ */
  const gone = (got) => rules.play?.profTwice === 'none' && got === undefined;
  /** Повторы, которые уже видели (и предложили сменить). @type {{skill: string[], tool: string[]}} */
  const seen = { skill: [], tool: [] };
  const look = () => { for (const kind of KINDS) seen[kind] = again(profAll(kind)); };
  /** Сколько владений пришло дважды при создании: их меняют на другие. @type {{skill: number, tool: number} | null} */
  let born = null;
  /** @param {string} path @param {'skill'|'tool'} kind @param {any} list @param {Set<string>} have что уже есть */
  const swapsFit = (path, kind, list, have) => {
    for (const x of list) {
      if (kind === 'skill' ? !(x in D.SKILLS) : rules.items.get(x)?.cat !== 'tool') r.add(path, `${kind === 'skill' ? 'навыка' : 'инструмента'} «${x}» нет`);
      else if (have.has(x)) r.add(path, `«dup-${kind}»: «${x}» уже есть — замена должна быть новой`);
      have.add(x);
    }
  };
  /** Повторы создания: раса, предыстория и класс 1 уровня. */
  const bornDups = () => {
    if (born) return;
    born = { skill: again(profNow('skill')).length, tool: again(profNow('tool')).length };
    for (const kind of KINDS) {
      const key = `dup-${kind}`;
      if (picks0[key] === undefined) continue;
      used0.add(key);
      const list = Array.isArray(picks0[key]) ? picks0[key] : [];
      swapsFit(`build.picks.${key}`, kind, list, new Set(profNow(kind)));
      for (const x of list) (kind === 'skill' ? skillSrc : toolSrc).push([x, `pick:${key}`]);
      picked.set(key, [...list]);
    }
  };

  // ——— уровни ———
  const lv = Array.isArray(b.lv) ? b.lv : [];
  if (!lv.length) r.add('build.lv', 'нет ни одного уровня');
  if (lv.length > 20) r.add('build.lv', 'уровней больше 20');
  lv.forEach((/** @type {any} */ e, /** @type {number} */ i) => {
    if (i === 1) flushPre();
    const path = `build.lv[${i}]`;
    charLvl = i + 1;
    if (!shape(r, path, e, ['cls', 'hp'], ['sub', 'picks', 'swap'])) return plan.push([]);
    const cls = rules.classes.get(e.cls);
    if (!cls) {
      r.add(path, `класса «${e.cls}» нет`);
      return plan.push([]);
    }
    useRec(path, cls);
    const fresh = !levels[e.cls];
    if (fresh && i > 0) {
      if (!opt('multi')) r.add(path, 'мультикласс выключен (house.opt.multi)');
      // мастер разрешил этот класс и так (build.gm, cls): не держат ни его требование, ни требования прежних классов
      if (!gave(`cls.${e.cls}`)) for (const id of [...Object.keys(levels), e.cls]) {
        if (!gave(`cls.${id}`) && !meets(rules.classes.get(id)?.multi?.need)) r.add(path, `мультикласс: не хватает характеристик для «${id}»`);
      }
    }
    const k = (levels[e.cls] = (levels[e.cls] || 0) + 1);
    // хиты
    if (i === 0) {
      if (e.hp !== 'max') r.add(path + '.hp', "на 1 уровне хиты всегда максимум: 'max'");
    } else if (hero.house?.rules?.hp_avg && e.hp !== 'avg') r.add(path + '.hp', "мастер велел брать средние хиты: 'avg'");
    else if (e.hp !== 'avg' && !(isInt(e.hp) && e.hp >= 1 && e.hp <= cls.hd)) r.add(path + '.hp', `'avg' или выпавшее на к${cls.hd}: 1–${cls.hd}`);
    // подкласс
    if (k === cls.sub.at) {
      const s = rules.subclasses.get(e.sub);
      if (!s || s.cls !== e.cls) r.add(path + '.sub', `на ${k} уровне класса «${e.cls}» выбирают ${cls.sub.n}`);
      else {
        useRec(path + '.sub', s);
        subs[e.cls] = s.id;
      }
    } else if (e.sub !== undefined) r.add(path + '.sub', `${cls.sub.n} выбирают на ${cls.sub.at} уровне класса, а это ${k}`);

    // что выбрать на этом уровне
    /** @type {Due[]} */
    const q = [], acted = [];
    if (k === 1) {
      const n = i === 0 ? cls.skills.n : cls.multi?.skills ?? 0;
      if (n) q.push({ id: `${e.cls}-skills`, n, from: { skills: cls.skills.from }, cls: e.cls, k });
    }
    const s = subs[e.cls] ? rules.subclasses.get(subs[e.cls]) : null;
    for (const src of [cls, s]) {
      if (!src) continue;
      for (const [f, k0] of featuresAt(rules, src, k)) {
        // «Защита без доспехов» уже есть от другого класса: второй раз её не получают (PHB гл. 6)
        if (f.sole && owned.some((o) => o.f.sole === f.sole && o.f !== f)) continue;
        if (e.cls !== lv[0]?.cls && onlyFirst(f)) continue;
        const appears = (src.levels[k] || []).includes(f.id);
        if (k0 === k) owned.push({ f, kind: src === cls ? (rules.common.get(f.id) === f ? 'common' : 'class') : 'subclass', id: f.id, cls: e.cls, k0 });
        for (const c of f.choose || []) {
          const n = dueCount(c, k, k0, appears, e.cls, f);
          // выбор делает само умение (Спиритический сеанс): уровень о нём не спрашивает, старый ответ в записи не мешает
          if (c.swap === 'act') {
            if (n > 0) acted.push({ id: c.id, n, from: c.from, cls: e.cls, k });
          } else if (n > 0) q.push({ id: c.id, n, from: c.from, cls: e.cls, k, asi: !!c.from.asi, ...(c.from.asi ? { of: f.id } : {}) });
        }
      }
    }
    for (const o of owned) {
      if (o.cls !== e.cls || (o.kind !== 'option' && o.kind !== 'feat') || o.k0 >= k) continue;
      for (const c of o.f.choose || []) {
        const n = dueCount(c, k, o.k0, false, e.cls);
        if (n > 0) q.push({ id: c.id, n, from: c.from, cls: e.cls, k });
      }
    }
    // выбор черты, который растёт с уровнем персонажа («Ваятель рун»: рун — половина бонуса мастерства)
    for (const o of owned) {
      if (o.kind !== 'feat' || i === 0) continue;
      for (const c of o.f.choose || []) {
        if (c.total === undefined) continue;
        const n = (safeEval(c.total, vars(undefined, k, charLvl)) ?? 0) - (safeEval(c.total, vars(undefined, k, charLvl - 1)) ?? 0);
        if (n > 0) q.push({ id: c.id, n, from: c.from, cls: e.cls, k });
      }
    }
    // выбор расы, который открывается с уровнем персонажа (Животное усиление гибрида Симик на 5, Небесное откровение аасимара на 3)
    if (i > 0) for (const c of [...(race?.choose || []), ...(sub?.choose || []), ...raceOwned.flatMap((o) => o.f.choose || [])]) {
      const n = isObj(c.count) ? c.count[charLvl] ?? 0 : 0;
      if (n > 0) q.push({ id: c.id, n, from: c.from, cls: e.cls, k, ...(c.late ? { late: true } : {}) });
    }
    const picks = isObj(e.picks) ? e.picks : {};
    const used = resolve(path + '.picks', q, picks, { cls: e.cls, k, kind: 'level' });
    for (const d of acted) {
      used.add(d.id);
      if (dayPick(d.id) !== undefined) answer(`state.pick.${d.id}`, { ...d, day: true }, dayPick(d.id));
    }
    plan.push(q);

    // замены
    /** @type {Set<string>} */
    const swapped = new Set();
    // общую замену (Grant.swap.with) не даёт взять дважды само окно уровня: старых героев из-за неё не бракуем
    for (const [j, sw] of (Array.isArray(e.swap) ? e.swap : []).entries()) {
      const p = `${path}.swap[${j}]`;
      if (!shape(r, p, sw, ['c', 'out', 'in'], [])) continue;
      const gone = rules.options.get(sw.out)?.pre;
      // право на вариант пропало от другой замены этого же уровня: его меняют сверх обычной одной
      if (swapped.has(sw.c) && !(gone && !meets(gone))) r.add(p, `«${sw.c}»: за уровень меняют только одно`);
      swapped.add(sw.c);
      const ch = rules.choices.get(sw.c);
      if (!ch && swapGrant(p, sw, e.cls, k)) continue;
      const synth = sw.c === `${e.cls}-skills`;
      if (!ch || synth) {
        r.add(p, `выбор «${sw.c}» заменять нельзя`);
        continue;
      }
      const c = ch.c;
      const owner = ch.owner;
      const ways = Array.isArray(c.swap) ? c.swap : c.swap ? [c.swap] : [];
      // чей выбор: класса; варианта, взятого в классе («Благословенный воин» паладина: его заговоры меняют на новом уровне
      // паладина); у черты класса нет — её меняют на новом уровне любого («Мистический адепт», «Адепт метамагии»)
      const own = owner.kind === 'feat' || (owner.cls || owned.find((x) => x.kind === 'option' && x.id === owner.id)?.cls) === e.cls;
      const hasAsi = own && q.some((d) => d.asi);
      const ok =
        (ways.includes('level') && own) ||
        (ways.includes('learn') && own && q.some((d) => d.id === sw.c)) ||
        (ways.includes('asi') && hasAsi) ||
        // замену сделали, пока стол их разрешал: она остаётся; новую без согласия не предложит levelup.js
        (ways.includes('asi-tce') && hasAsi && (opt('swaps') || !!rules.table));
      if (!ok) {
        const when = ways.filter((x) => x !== 'long' && x !== 'never');
        r.add(p, when.length ? `«${sw.c}» на этом уровне менять нельзя (можно: ${when.join(', ')})` : `«${sw.c}» при новом уровне не меняют`);
      }
      const had = picked.get(sw.c) || [];
      if (!had.includes(sw.out)) r.add(p, `«${sw.out}» не выбрано раньше — менять нечего`);
      if (had.includes(sw.in)) r.add(p, `«${sw.in}» уже выбрано`);
      // «Тайны магии»: выбирали из любого списка, а меняют, как все заклинания барда, на заклинание из его списка
      if (c.swapFrom && rules.spells.get(sw.out)?.lvl === 0) r.add(p, `«${sw.out}» — заговор, его так не меняют`);
      validPick(p, { id: sw.c, n: 1, from: c.swapFrom || c.from, cls: owner.cls, k }, sw.in);
      picked.set(sw.c, [...had.filter((x) => x !== sw.out), sw.in]);
      const oldOpt = owned.findIndex((o) => o.kind === 'option' && o.id === sw.out && o.ch === sw.c);
      // вариант ушёл вместе со своими выборами (заговоры «Договора гримуара»)
      if (oldOpt >= 0) for (const x of owned.splice(oldOpt, 1)) for (const c1 of x.f.choose || []) picked.delete(c1.id);
      const rec = c.from.grp ? rules.options.get(sw.in) : c.from.opts?.find((/** @type {any} */ o) => o.id === sw.in);
      if (!rec) continue;
      owned.push({ f: rec, kind: 'option', id: rec.id, cls: e.cls, k0: k, ch: sw.c });
      // у нового варианта свои выборы: отвечают на них этим же уровнем
      /** @type {Due[]} */
      const more = [];
      for (const c1 of rec.choose || []) {
        const n = picked.get(c1.id)?.length ? 0 : dueCount(c1, k, k, true, e.cls);
        if (n > 0) more.push({ id: c1.id, n, from: c1.from, cls: e.cls, k });
      }
      for (const id of resolve(path + '.picks', more, picks, { cls: e.cls, k, kind: 'level' })) used.add(id);
      q.push(...more);
    }
    // уровень дал то, чем герой уже владеет
    if (i === 0) bornDups();
    else for (const kind of KINDS) {
      const old = [...seen[kind]], id = `dup-${kind}`;
      if (gone(picks[id])) continue;
      const what = again(profAll(kind)).filter((x) => { const j = old.indexOf(x); if (j >= 0) old.splice(j, 1); return j < 0; });
      if (!what.length) continue;
      const have = new Set(profAll(kind));
      // герой уже умеет всё (мастер научил всем навыкам): другого не осталось, и спрашивать не о чем
      const left = kind === 'skill' ? Object.keys(D.SKILLS).filter((x) => !have.has(x)) : offered(rules.items, true).filter((x) => x.cat === 'tool' && !have.has(x.id));
      const n = Math.min(what.length, left.length);
      if (!n) continue;
      /** @type {Due} */
      const d = { id, n, what, from: D.DUP_CHOICES[`dup-${kind}`].from, cls: e.cls, k, late: true };
      for (const key of resolve(path + '.picks', [d], picks, { cls: e.cls, k, kind: 'level' })) used.add(key);
      if (picks[id] !== undefined) swapsFit(`${path}.picks.${id}`, kind, [].concat(picks[id]), have);
      q.push(d);
    }
    spare(path + '.picks', picks, used, 'лишний ответ: такого выбора на этом уровне нет');
    gmStep((at) => at === charLvl);
    look();
  });
  flushPre();
  bornDups();
  // уровень отменили в прежней версии приложения, а решение записано позже: действует и на нынешнем
  gmStep((at) => !(at >= 1 && at <= lv.length));

  const dups = /** @type {{skill: number, tool: number}} */ (born || { skill: 0, tool: 0 });
  /** Сколько замен спросить при создании. */
  const asks = { skill: gone(picks0['dup-skill']) ? 0 : dups.skill, tool: gone(picks0['dup-tool']) ? 0 : dups.tool };
  // особые подарки мастера; прибавки к характеристикам входят в них самих
  for (const a of Object.keys(gift)) delete gift[a];
  for (const [j, g] of (Array.isArray(b.gain) ? b.gain : []).entries()) {
    const p = `build.gain[${j}]`;
    if (!shape(r, p, g, ['kind', 'id'], ['n', 'by', 'cls', 'picks', 'ab'])) continue;
    if (g.kind === 'feat') {
      const f = rules.feats.get(g.id);
      if (!f) r.add(p, `черты «${g.id}» нет`);
      else {
        feats.push(f.id);
        owned.push({ f, kind: 'feat', id: f.id, k0: charLvl });
        // подаренная полуторная черта тоже поднимает характеристику, от неё же считаются её Сл и броски ($черта)
        if (f.asi && isObj(g.ab)) {
          const keys = Object.keys(g.ab);
          if (keys.length !== f.asi.n || !keys.every((k) => f.asi.from.includes(k) && g.ab[k] === 1)) r.add(p, `черта «${f.id}»: +1 к ${f.asi.n} из ${f.asi.from.join(', ')} (ab)`);
          else {
            addScores(p, g.ab, f.asi.max ?? 20, true);
            picked.set(f.id, keys);
          }
        } else if (g.ab !== undefined && !rests(`plus:${f.id}`)) r.add(p, `черта «${f.id}» не увеличивает характеристики`);
        /** @type {Due[]} */
        const q = [];
        for (const c of f.choose || []) q.push({ id: c.id, n: dueCount(c, 1, 1, true, undefined), from: c.from, k: charLvl });
        const used = resolve(p + '.picks', q, g.picks, { k: charLvl, kind: 'gain' });
        for (const key of Object.keys(g.picks || {})) if (!used.has(key) && !rests(key)) r.add(`${p}.picks.${key}`, 'лишний ответ');
      }
    } else if (g.kind === 'ab') {
      if (!(g.id in D.ABILITY_NAMES) || !isInt(g.n)) r.add(p, 'характеристика и прибавка n');
      else addScores(p, { [g.id]: g.n }, 30);
    } else if (g.kind === 'spell') {
      if (!rules.spells.has(g.id)) r.add(p, `заклинания «${g.id}» нет`);
    } else if (g.kind === 'lang') {
      if (!(g.id in D.LANGS)) r.add(p, `языка «${g.id}» нет`);
    } else if (g.kind === 'skill') {
      if (!(g.id in D.SKILLS)) r.add(p, `навыка «${g.id}» нет`);
      else skillSrc.push([g.id, 'gain']);
    } else if (g.kind === 'tool') {
      if (rules.items.get(g.id)?.cat !== 'tool') r.add(p, `инструмента «${g.id}» нет`);
      else toolSrc.push([g.id, 'gain']);
    } else r.add(p, `вид подарка «${g.kind}»: feat, ab, spell, lang, skill, tool`);
  }

  for (const kind of KINDS) {
    const list = [].concat(picks0[`dup-${kind}`] ?? []), max = Math.max(dups[kind], again(profAll(kind)).length);
    if (list.length > max) r.add(`build.picks.dup-${kind}`, `повторов владения ${kind === 'skill' ? 'навыками' : 'инструментами'} ${max}, а замен ${list.length}`);
  }
  spare('build.picks', picks0, used0, 'лишний ответ: такого выбора при создании нет');

  // мастер забрал то, на чём держалась черта: «требование черты больше не выполнено — пользоваться ею нельзя, пока не
  // выполнено снова» (PHB, гл. 6, «Черты»). Герой остаётся верным, об этом говорит окно «Мастер разрешил»
  const lost = said.size ? owned.filter((o) => o.kind === 'feat' && o.f.pre && !meets(o.f.pre, o.id)).map((o) => o.f) : [];

  // варианты, на которые у героя больше нет права (сменил дар договора — «Жаждущий клинок» не по нему): окно уровня просит
  // тут же выбрать другое. Запись от этого не портится: правило проверяют, когда вариант берут
  const unfit = owned.filter((o) => o.kind === 'option' && o.ch && o.f.pre && !meets(o.f.pre)).map((o) => ({ ch: String(o.ch), id: o.id }));

  // вместе с выбранным приходит и это (освоенный длинный меч — «Ослабляющее»): одно на героя, от кого бы ни пришло
  for (const o of [...owned]) for (const id of o.f.brings || []) {
    const f = rules.options.get(id);
    if (f && !owned.some((x) => x.f === f)) owned.push({ f, kind: 'option', id, k0: o.k0, ...(o.cls ? { cls: o.cls } : {}), ...(o.by ? { by: o.by } : {}) });
  }

  // заклинания черт, подготовленные у класса героя (Grant.cls 'own'): чьи они и какие сейчас есть
  const main = mainCaster(rules, levels, subs), top = topSlot(rules, levels, subs);
  const gifts = !main ? [] : owned.flatMap((o) => (o.f.spells || []).filter((/** @type {any} */ g) => g.cls === 'own' && charLvl >= (g.at ?? 1) &&
    (g.have !== 'slot' || (rules.spells.get(g.id)?.lvl ?? 9) <= top) && (!g.if || g.if.slice(4).split('|').some((/** @type {string} */ id) => owned.some((x) => x.f.id === id)))));

  return { scores, levels, subs, owned, picked, feats, plan, gswap, lvl: charLvl, dups: asks, lost, unfit, main, gifts };
}

/**
 * Умения класса или подкласса, которые есть на уровне k: [умение, с какого уровня].
 * Общие умения (увеличение характеристик) берутся из rules.common.
 * @param {Rules} rules @param {any} src @param {number} k
 * @returns {Array<[any, number]>}
 */
export function featuresAt(rules, src, k) {
  /** @type {Map<string, number>} */
  const first = new Map();
  for (const [lv, ids] of Object.entries(src.levels || {})) {
    if (Number(lv) > k) continue;
    for (const id of ids) if (!first.has(id) || /** @type {number} */ (first.get(id)) > Number(lv)) first.set(id, Number(lv));
  }
  /** @type {Array<[any, number]>} */
  const out = [];
  for (const [id, k0] of first) {
    const f = (src.feats || []).find((/** @type {any} */ x) => x.id === id) || rules.common.get(id);
    if (f) out.push([f, k0]);
  }
  return out;
}

/**
 * Что выбрать на каждом уровне героя: [создание, уровень 1, уровень 2, …]. Для экрана создания и повышения уровня.
 * @param {any} hero @param {Rules} rules
 */
export function heroPlan(hero, rules) {
  return walkHero(hero, rules, new Report()).plan;
}

// ——— состояние, сумка ———

/**
 * Годится ли вариант группы для этого выбора: список only, а для класса onlyNot — вся группа («Адепт таинств»: воззвания
 * с требованием может взять только колдун, который ему отвечает).
 * Вариант с wide годится всем, кому группа положена (Магический воин: стиль из книги, о которой списки классов не знают).
 * @param {any} f from выбора @param {string} id @param {Record<string, number>} levels уровни классов героя @param {any} [rec] сам вариант
 */
export function grpFits(f, id, levels, rec) {
  return !f.only || f.only.includes(id) || !!rec?.wide || !!(f.onlyNot && levels[f.onlyNot] > 0);
}

/**
 * Проверяет героя целиком. Пустой список — герой годится.
 * @param {any} hero @param {Rules} rulesIn
 * @returns {string[]}
 */
export function checkHero(hero, rulesIn) {
  const r = new Report();
  const rules = tableOf(rulesIn, hero);
  if (!shape(r, 'hero', hero, ['fmt', 'id', 'edition', 'books', 'who', 'build', 'state', 'bag'], ['prefs', 'house', 'over', 'log', 'camp'])) return r.errs;
  if (hero.camp !== undefined && (typeof hero.camp !== 'string' || (rules.campaigns?.size && !rules.campaigns.has(hero.camp)))) r.add('hero.camp', 'мир или приключение из rules.campaigns');
  if (hero.fmt !== 1) r.add('hero.fmt', 'формат записи 1');
  if (typeof hero.id !== 'string' || !hero.id) r.add('hero.id', 'нет id');
  if (hero.edition !== rules.edition) r.add('hero.edition', `основа «${hero.edition}», а набор правил собран для «${rules.edition}»`);
  if (hero.books !== 'all' && !(Array.isArray(hero.books) && hero.books.length && hero.books.every((/** @type {string} */ x) => x in D.BOOKS))) r.add('hero.books', "'all' или список книг из dict.BOOKS");
  if (shape(r, 'hero.who', hero.who, ['name'], ['portrait', 'align', 'look', 'about', 'notes']) && (typeof hero.who.name !== 'string' || !hero.who.name.trim())) r.add('hero.who.name', 'нет имени');
  if (hero.who?.align !== undefined && !(hero.who.align in D.ALIGNMENTS)) r.add('hero.who.align', 'мировоззрение из dict.ALIGNMENTS');
  if (hero.who?.notes !== undefined) {
    const ns = hero.who.notes;
    if (!Array.isArray(ns)) r.add('hero.who.notes', 'свои записи — список');
    else {
      const ids = new Set();
      for (const x of ns) {
        if (!isObj(x) || ['id', 'cat', 'n', 't'].some((k) => typeof x[k] !== 'string') || !x.id || !x.cat.trim() || !x.n.trim()) r.add('hero.who.notes', 'запись: id, категория, название и текст строками');
        else if (ids.has(x.id)) r.add('hero.who.notes', `id записи «${x.id}» дважды`);
        else ids.add(x.id);
      }
    }
  }
  if (hero.house !== undefined && shape(r, 'hero.house', hero.house, [], ['opt', 'rules', 'mix', 'kept'])) {
    for (const [k, v] of Object.entries(hero.house.opt || {})) if (!(k in D.OPTIONAL) || typeof v !== 'boolean') r.add('hero.house.opt', `«${k}» — нет такого необязательного правила или не да/нет`);
    for (const k of Object.keys(hero.house.rules || {})) if (!(k in D.HOUSE_RULES)) r.add('hero.house.rules', `домашнего правила «${k}» нет в dict.HOUSE_RULES`);
    const mix = hero.house.mix;
    if (mix !== undefined) {
      if (!isObj(mix) || !Object.keys(mix).length) r.add('hero.house.mix', 'решения стола: запись {что: «год», «yes» или «no»}, пустую не хранят');
      else for (const [k, v] of Object.entries(mix)) if (!D.TABLE_KEY.test(k) || typeof v !== 'string' || !D.TABLE_SAY.test(v)) r.add('hero.house.mix', `«${k}»: «${v}» — не решение стола`);
      // решения есть, а собрать по ним набор нечем: числа были бы от чужих правил
      if (!rules.table) r.add('hero.house.mix', 'у этого набора правил нет справочника столов (rules/table.js)');
    }
    // что осталось от прежней основы: только год и только у того, у чего две версии
    const { kept } = hero.house;
    if (kept !== undefined) {
      if (!isObj(kept) || !Object.keys(kept).length) r.add('hero.house.kept', 'что осталось от прежней основы: запись {что: «год»}, пустую не хранят');
      else if (!rules.table) r.add('hero.house.kept', 'у этого набора правил нет справочника столов (rules/table.js)');
      else for (const [k, v] of Object.entries(kept)) if (!rules.table.keeps(k, v)) r.add('hero.house.kept', `«${k}»: «${v}» — у этой вещи такого года нет`);
    }
  }
  const b = hero.build;
  if (!shape(r, 'build', b, ['gen', 'base', 'race', 'bg', 'picks', 'lv'], ['sub', 'gain', 'gm', 'now', 'sum'])) return r.errs;
  abilities(r, b);
  const w = walkHero(hero, rules, r);
  state(r, hero, rules, w);
  bag(r, hero, rules, attuneMax(rules, w));
  if (hero.over !== undefined) {
    if (!Array.isArray(hero.over)) r.add('hero.over', 'ждал список правок');
    else r.errs.push(...checkModList(rules, 'hero.over', hero.over.map((/** @type {any} */ m) => {
      const { note, ...rest } = m || {};
      if (note !== undefined && typeof note !== 'string') r.add('hero.over', 'note строкой');
      return rest;
    })));
  }
  if (hero.log !== undefined && !Array.isArray(hero.log)) r.add('hero.log', 'журнал — список');
  if (hero.prefs?.onMe !== undefined) {
    const ids = hero.prefs.onMe;
    if (!Array.isArray(ids) || ids.length > 18 || ids.some((x) => typeof x !== 'string' || !x)) r.add('hero.prefs.onMe', 'свои плитки «Де/бафф» — список до 18 id');
  }
  /** Набор плиток «Боя» по полям. @param {string} at @param {any} f */
  const fightSet = (at, f) => {
    if (!isObj(f)) r.add(at, 'плитки «Боя» — запись по полям');
    else for (const [k, ids] of Object.entries(f)) {
      if (!['action', 'bonus', 'reaction', 'cls'].includes(k)) r.add(`${at}.${k}`, 'поле: action, bonus, reaction, cls');
      else if (!Array.isArray(ids) || ids.length > 24 || ids.some((x) => typeof x !== 'string' || !x)) r.add(`${at}.${k}`, 'список до 24 ключей плиток');
    }
  };
  if (hero.prefs?.fight !== undefined) fightSet('hero.prefs.fight', hero.prefs.fight);
  if (hero.prefs?.drake !== undefined && !(typeof hero.prefs.drake === 'string' && hero.prefs.drake === hero.prefs.drake.trim() && hero.prefs.drake && hero.prefs.drake.length <= D.DRAKE_N_MAX)) r.add('hero.prefs.drake', `имя дрейка: до ${D.DRAKE_N_MAX} знаков`);
  if (hero.prefs?.loved !== undefined && !(Array.isArray(hero.prefs.loved) && hero.prefs.loved.length && new Set(hero.prefs.loved).size === hero.prefs.loved.length && hero.prefs.loved.every((/** @type {any} */ x) => rules.creatures.has(x)))) r.add('hero.prefs.loved', 'любимые облики: существа из правил, без повторов');
  if (hero.prefs?.vessel !== undefined && !(hero.prefs.vessel in D.VESSEL_LOOKS)) r.add('hero.prefs.vessel', 'облика сосуда с таким именем нет');
  // у каждого облика свой набор: существо или облик своего тела
  if (hero.prefs?.forms !== undefined) {
    const forms = hero.prefs.forms;
    if (!isObj(forms)) r.add('hero.prefs.forms', 'наборы плиток по обликам — запись');
    else for (const [id, f] of Object.entries(forms)) {
      if (!rules.creatures.has(id) && !rules.forms.looks.includes(id)) r.add(`hero.prefs.forms.${id}`, 'облика с таким именем нет');
      else fightSet(`hero.prefs.forms.${id}`, f);
    }
  }
  if (hero.prefs?.grow !== undefined) {
    const g = hero.prefs.grow;
    if (!isObj(g) || !isInt(g.lvl) || !isInt(g.d) || !isInt(g.v) || typeof g.cls !== 'string' || g.v < 1 || g.v > g.d) r.add('hero.prefs.grow', 'кость хитов нового уровня: {lvl, cls, d, v}');
  }
  if (hero.prefs?.back !== undefined) {
    // отменённые уровни: что из состояния ждёт, когда уровень возьмут снова (core/level-fit.js)
    const back = hero.prefs.back;
    if (!Array.isArray(back) || back.length > 20 || back.some((/** @type {any} */ x) => !isObj(x) || !isInt(x.lvl) || x.lvl < 2 || x.lvl > 21)) r.add('hero.prefs.back', 'отложенное до нового уровня: список {lvl, …}');
  }
  if (hero.prefs?.moved !== undefined) {
    // перекладывания с партией, учтённые в этой записи (store/post.js)
    const moved = hero.prefs.moved;
    if (!Array.isArray(moved) || moved.length > 30 || moved.some((/** @type {any} */ x) => !isObj(x) || typeof x.op !== 'string' || !isObj(x.move) || !isInt(x.at))) r.add('hero.prefs.moved', 'перекладывания с партией: список до 30, {op, move, at}');
  }
  if (hero.prefs?.see !== undefined) {
    // что героя видит партия (core/see.js)
    const see = hero.prefs.see;
    if (!isObj(see) || Object.entries(see).some(([k, v]) => !['fight', 'things', 'me'].includes(k) || typeof v !== 'boolean')) r.add('hero.prefs.see', 'что видит партия: {fight, things, me}, каждое да или нет');
  }
  if (hero.prefs?.hide !== undefined) {
    const hide = hero.prefs.hide;
    if (!Array.isArray(hide) || !hide.length || new Set(hide).size !== hide.length || hide.some((/** @type {any} */ x) => typeof x !== 'string' || !/^(item|act):./.test(x))) r.add('hero.prefs.hide', 'что партии не показывать: список «item:…» и «act:…» без повторов');
  }
  if (hero.prefs !== undefined && !isObj(hero.prefs)) r.add('hero.prefs', 'привычки — запись');
  else if (hero.prefs?.pins !== undefined) {
    const pins = hero.prefs.pins;
    if (!Array.isArray(pins) || pins.length > 6) r.add('hero.prefs.pins', 'любимые — список до 6');
    else pins.forEach((/** @type {any} */ p, /** @type {number} */ i) => {
      if (!isObj(p) || !['act', 'spell', 'atk', 'item', 'skill', 'save'].includes(p.k) || typeof p.id !== 'string' || !p.id) r.add(`hero.prefs.pins[${i}]`, '{k, id}');
    });
  }
  return r.errs;
}

/** Значения характеристик при создании. @param {Report} r @param {any} b */
function abilities(r, b) {
  const base = b.base;
  if (b.now !== undefined && (!isInt(b.now) || b.now < 1 || b.now > 20)) r.add('build.now', 'уровень от 1 до 20');
  if (b.sum !== undefined && (b.sum !== true || b.gen !== 'manual')) r.add('build.sum', "готовыми бывают только вписанные числа: true при gen 'manual'");
  if (!isObj(base) || !D.ABILITIES.every((a) => isInt(base[a]))) return r.add('build.base', 'шесть целых значений str … cha');
  const vals = D.ABILITIES.map((a) => base[a]);
  if (Object.keys(base).length !== 6) r.add('build.base', 'только шесть характеристик');
  if (b.gen === 'buy') {
    if (!vals.every((v) => v >= 8 && v <= 15)) r.add('build.base', 'покупка: значения 8–15');
    else {
      const cost = vals.reduce((s, v) => s + D.POINT_BUY[v], 0);
      if (cost > D.POINT_BUY_TOTAL) r.add('build.base', `покупка: потрачено ${cost} очков, а есть ${D.POINT_BUY_TOTAL}`);
    }
  } else if (b.gen === 'array') {
    if ([...vals].sort((x, y) => y - x).join() !== D.STANDARD_ARRAY.join()) r.add('build.base', `стандартный набор: ${D.STANDARD_ARRAY.join(', ')}`);
  } else if (b.gen === 'roll') {
    if (!vals.every((v) => v >= 3 && v <= 18)) r.add('build.base', 'бросок 4к6: значения 3–18');
  } else if (b.gen === 'manual') {
    if (!vals.every((v) => v >= 1 && v <= 30)) r.add('build.base', 'значения 1–30');
  } else r.add('build.gen', "способ: 'buy', 'array', 'roll' или 'manual'");
}

/** Заклинания, у которых в эффекте есть действия со своим эффектом: список один на набор правил. @type {WeakMap<object, any[]>} */
const effActs = new WeakMap();
/** @param {Rules} rules @returns {any[]} */
function effActSpells(rules) {
  let list = effActs.get(rules);
  if (!list) {
    list = [...rules.spells.values()].filter((sp) => sp.eff?.acts?.some((/** @type {any} */ x) => x.eff || x.use));
    effActs.set(rules, list);
  }
  return list;
}

/**
 * Текущее состояние: потраченное, состояния, концентрация, облик, призванные, подготовленные заклинания.
 * @param {Report} r @param {any} hero @param {Rules} rules @param {ReturnType<typeof walkHero>} w
 */
function state(r, hero, rules, w) {
  const s = hero.state;
  if (!shape(r, 'state', s, ['hp'], ['hd', 'slots', 'res', 'cond', 'exh', 'conc', 'concDue', 'fallen', 'act', 'death', 'insp', 'form', 'sum', 'sumRoll', 'turn', 'prep', 'prepOpen', 'pick', 'pickOpen', 'modes', 'modesOpen', 'surge', 'ride', 'emp', 'book', 'dice', 'foes', 'rays', 'slip', 'did', 'blow', 'shot', 'hue', 'wait', 'allies', 'ills', 'souls', 'runes', 'shades', 'met', 'wake', 'store', 'flasks', 'rest', 'shots', 'nock', 'thrown'])) return;
  // чем кончился последний отдых: повод для умений «в конце отдыха» (core/rested.js)
  if (s.shots !== undefined && !(isObj(s.shots) && Object.entries(s.shots).every(([k, v]) => rules.items.has(k) && isInt(v) && Number(v) > 0))) r.add('state.shots', 'ждал {id боеприпаса: сколько выпущено}');
  if (s.thrown !== undefined && typeof s.thrown !== 'string') r.add('state.thrown', 'ждал uid метнувшегося оружия');
  if (s.nock !== undefined && !rules.items.has(s.nock)) r.add('state.nock', 'такого боеприпаса нет');
  if (s.rest !== undefined && !(isObj(s.rest) && ['short', 'long', 'no'].includes(s.rest.k) && (s.rest.hd === undefined || isInt(s.rest.hd)) && (s.rest.done === undefined || Array.isArray(s.rest.done)))) r.add('state.rest', 'ждал {k: short|long|no, hd?, done?}');
  // что было до потери сознания, пока игрок не ответил на 0 хитов (life.stayAwake)
  if (s.wake !== undefined && !(isObj(s.wake) && isObj(s.wake.st) && isObj(s.wake.eq) && isInt(s.wake.dmg))) r.add('state.wake', 'ждал {st, eq, dmg}');
  // спасброски концентрации, которые ждут броска: сложность за каждый урон (life.concCheck)
  if (s.concDue !== undefined && !(s.conc && Array.isArray(s.concDue) && s.concDue.length && s.concDue.every((/** @type {any} */ x) => isInt(x) && x >= 1))) r.add('state.concDue', 'ждал список сложностей, пока держится концентрация');
  // на ком умения уже были и до отдыха больше не действуют (Act.sameFoe): {id умения: [имена целей]}
  if (s.met !== undefined && (!isObj(s.met) || Object.values(s.met).some((v) => !Array.isArray(v) || !v.length || v.some((x) => typeof x !== 'string' || !x)))) r.add('state.met', 'ждал {умение: [имена целей]}');
  // заранее брошенные кости умений (Знамение): {id умения: [числа к20]}
  for (const [k, v] of Object.entries(s.dice || {})) if (!Array.isArray(v) || !v.every((x) => isInt(x) && x >= 1 && x <= 20)) r.add(`state.dice.${k}`, 'ждал список чисел 1–20');
  /** @param {string} p @param {any} hp */
  const hpOk = (p, hp) => {
    // from — от какого эффекта временные хиты (Героизм): с его концом они пропадают
    if (shape(r, p, hp, ['cur', 'temp'], ['from']) && !(isInt(hp.cur) && hp.cur >= 0 && isInt(hp.temp) && hp.temp >= 0)) r.add(p, 'хиты: целые не меньше 0');
  };
  hpOk('state.hp', s.hp);
  /** @param {string} p @param {any} v */
  const count = (p, v) => {
    if (!(isInt(v) && v >= 0)) r.add(p, 'целое не меньше 0');
  };
  // кости хитов
  /** @type {Record<string, number>} */
  const hd = {};
  for (const [id, k] of Object.entries(w.levels)) {
    const die = String(rules.classes.get(id)?.hd);
    hd[die] = (hd[die] || 0) + k;
  }
  for (const [die, v] of Object.entries(s.hd || {})) {
    if (!(die in hd)) r.add('state.hd', `костей к${die} у героя нет`);
    else if (!(isInt(v) && v >= 0 && v <= hd[die])) r.add(`state.hd.${die}`, `потрачено 0–${hd[die]}`);
  }
  // ячейки
  const slots = spellSlots(rules, w.levels, w.subs);
  if (s.slots !== undefined && shape(r, 'state.slots', s.slots, [], ['used', 'extra'])) {
    for (const [lv, v] of Object.entries(s.slots.used || {})) {
      const have = slots[Number(lv) - 1] ?? 0;
      if (!(isInt(v) && v >= 0)) r.add(`state.slots.used.${lv}`, 'целое не меньше 0');
      else if (v > have + (s.slots.extra?.[lv] ?? 0)) r.add(`state.slots.used.${lv}`, `потрачено ${v}, а ячеек ${lv} круга ${have}`);
    }
    for (const [lv, v] of Object.entries(s.slots.extra || {})) {
      if (!(isInt(Number(lv)) && Number(lv) >= 1 && Number(lv) <= 9)) r.add('state.slots.extra', 'круг 1–9');
      count(`state.slots.extra.${lv}`, v);
    }
  }
  // ресурсы, режимы, действия героя
  /** @type {Set<string>} */
  const res = new Set();
  /** запасы, которые копят @type {Set<string>} */
  const gains = new Set();
  /** @type {Map<string, any>} */
  const modes = new Map();
  /** @type {Set<string>} */
  const acts = new Set();
  /** @param {any[]} list */
  const scan = (list) => {
    for (const a of list || []) {
      acts.add(a.id);
      if (a.use) res.add(a.id);
      if (a.use?.gain) gains.add(a.id);
      scan(a.eff?.acts);
    }
  };
  for (const o of w.owned) {
    for (const x of o.f.res || []) {
      res.add(x.id);
      if (x.gain) gains.add(x.id);
    }
    // врождённое заклинание с ограничением: ресурс по id заклинания; второй источник того же заклинания — «id@источник»
    for (const g of o.f.spells || []) if (g.use) res.add(g.id).add(`${g.id}@${o.f.id}`);
    // выбранное заклинание с ограничением (черты, «Фирменные заклинания»): ресурс по id заклинания
    for (const ch of o.f.choose || []) if (ch.use && ch.from?.spells) for (const id of w.picked.get(ch.id) || []) res.add(id).add(`${id}@${o.f.id}`);
    for (const m of o.f.modes || []) modes.set(m.id, m);
    scan(o.f.acts);
    scan(rowsOf(o.f.table));
  }
  for (const it of hero.bag?.items || []) scan(rules.items.get(it.id)?.acts);
  // действия внутри эффекта заклинания (Рывок «Поспешного отступления»): их свой эффект может пережить само заклинание до конца хода
  for (const sp of effActSpells(rules)) scan(sp.eff.acts);
  // действия эффекта вещи, которой в сумке уже нет (выпитое зелье огненного дыхания: три выдоха)
  for (const a of s.act || []) if (a.src === 'item') scan(rules.acts?.get(a.id)?.a?.eff?.acts);
  // действия тела, чей облик принят (Чернильное облако осьминога)
  const body = s.form ? rules.creatures.get(s.form.id) : undefined;
  for (const k of ['actions', 'bonus', 'reactions']) scan(body?.[k]);
  for (const [id, v] of Object.entries(s.res || {})) {
    if (!res.has(id)) r.add('state.res', `ресурса «${id}» у героя нет`);
    // запас, который копят (gain), помнит накопленное с минусом
    count(`state.res.${id}`, gains.has(id) && typeof v === 'number' ? Math.abs(v) : v);
  }
  if (s.prepOpen !== undefined && s.prepOpen !== true) r.add('state.prepOpen', 'ждал true: подготовку ещё можно сменить');
  if (s.pick !== undefined) {
    if (!isObj(s.pick)) r.add('state.pick', 'ждал {выбор: ответ}');
    else for (const id of Object.keys(s.pick)) if (![].concat(rules.choices.get(id)?.c.swap ?? []).some((x) => x === 'long' || x === 'act') || !w.picked.has(id)) r.add(`state.pick.${id}`, 'такого выбора после отдыха у героя нет');
  }
  if (s.pickOpen !== undefined && !(Array.isArray(s.pickOpen) && s.pickOpen.every((/** @type {any} */ id) => rules.choices.has(id)))) r.add('state.pickOpen', 'ждал список выборов');
  if (s.modesOpen !== undefined && !(Array.isArray(s.modesOpen) && s.modesOpen.every((/** @type {any} */ id) => modes.has(id)))) r.add('state.modesOpen', 'ждал список режимов героя');
  for (const [id, v] of Object.entries(s.modes || {})) {
    const m = modes.get(id);
    if (!m) r.add('state.modes', `режима «${id}» у героя нет`);
    else if (!m.opts.some((/** @type {any} */ o) => o.id === v)) r.add(`state.modes.${id}`, `варианта «${v}» нет`);
  }
  // состояния
  /** @type {Set<string>} */
  const seen = new Set();
  for (const [j, c] of (s.cond || []).entries()) {
    const p = `state.cond[${j}]`;
    if (!shape(r, p, c, ['id'], ['src', 'left', 'by', 'far', 'sp'])) continue;
    if (!(c.id in D.CONDITIONS) || c.id === 'exhaustion') r.add(p, `состояния «${c.id}» нет (истощение — state.exh)`);
    // то же состояние от другого источника — своя запись со своей длительностью (core/life.js, condOn)
    const key = `${c.id}|${c.src === 'zero' ? 'zero' : ''}|${c.by || ''}`;
    if (seen.has(key)) r.add(p, `«${c.id}» уже есть`);
    seen.add(key);
  }
  // болезни по названиям (яд — «Отравленный» с названием в by)
  if (s.ills !== undefined && !(Array.isArray(s.ills) && s.ills.length && new Set(s.ills).size === s.ills.length && s.ills.every((/** @type {any} */ x) => typeof x === 'string' && x.trim() && x.length <= 40))) r.add('state.ills', 'болезни: названия до 40 знаков, без повторов');
  // чьи души в безделушках (Фантом), по одной строке на безделушку, '' — безымянная
  if (s.souls !== undefined && !(Array.isArray(s.souls) && s.souls.some(Boolean) && s.souls.every((/** @type {any} */ x) => typeof x === 'string' && x === x.trim() && x.length <= 40))) r.add('state.souls', 'души: имена до 40 знаков, хоть одно не пустое');
  // хранящий заклинания предмет: uid — в какой вещи ('other' — у друга), off — вещь пустая
  if (s.store !== undefined && shape(r, 'state.store', s.store, [], ['uid', 'off'])) {
    if (s.store.uid !== undefined && !(typeof s.store.uid === 'string' && s.store.uid)) r.add('state.store.uid', 'uid вещи или other');
    if (s.store.off !== undefined && s.store.off !== true) r.add('state.store.off', 'только true');
  }
  // эликсиры, которые герой отдал друзьям: строки таблицы, как на полке
  if (s.flasks !== undefined && !(Array.isArray(s.flasks) && s.flasks.length && s.flasks.every((/** @type {any} */ x) => acts.has(x)))) r.add('state.flasks', 'ждал список отданных эликсиров');
  // руны Рыцаря рун: на какой вещи какая ('' — ни на какой); одна вещь — одна руна
  if (s.runes !== undefined) {
    const on = isObj(s.runes) ? Object.values(s.runes).filter((x) => x !== '') : [];
    if (!isObj(s.runes) || Object.entries(s.runes).some(([id, x]) => rules.options.get(id)?.grp !== 'rune' || typeof x !== 'string') || new Set(on).size !== on.length) r.add('state.runes', 'руны на вещах: {руна: uid вещи}, на одной вещи одна');
  }
  // записи о чужих тенях (Мантия шёпотов): чья и что герой о нём знает
  if (s.shades !== undefined && !(Array.isArray(s.shades) && s.shades.length && s.shades.length <= 30 && s.shades.every((/** @type {any} */ x) => isObj(x) && typeof x.n === 'string' && x.n.length <= 40 && typeof x.know === 'string' && x.know.length <= 600))) r.add('state.shades', 'записи о тенях: до 30, {n до 40 знаков, know до 600}');
  if (s.exh !== undefined && !(isInt(s.exh) && s.exh >= 0 && s.exh <= 6)) r.add('state.exh', 'истощение 0–6');
  // действующее
  /** @param {string} id */
  // «ready» — подготовленное заклинание держится концентрацией (общее действие Подготовка)
  const known = (id) => rules.spells.has(id) || acts.has(id) || rules.acts.has(id) || D.BASIC_ACTS.some((x) => x.id === id);
  if (s.conc != null && shape(r, 'state.conc', s.conc, ['id'], ['slot'])) {
    if (!known(s.conc.id)) r.add('state.conc', `«${s.conc.id}» — нет такого заклинания или умения`);
    if (s.conc.slot !== undefined && !(isInt(s.conc.slot) && s.conc.slot >= 1 && s.conc.slot <= 9)) r.add('state.conc.slot', 'круг 1–9');
  }
  // цели боя (тред Б3): {id: f1…, n: имя, down?: у цели 0 хитов}; отметка эффекта (act[].opts.foe) — только на цель из списка
  const foeIds = new Set();
  if (s.emp !== undefined && !(s.emp && typeof s.emp.spell === 'string' && Number.isInteger(s.emp.left) && s.emp.left >= 0)) r.add('state.emp', 'ждал {spell, left}: сколько костей Усиленного заклинания осталось лучам');
  if (s.ride !== undefined && !(s.ride && typeof s.ride.with === 'string' && typeof s.ride.by === 'string' && Array.isArray(s.ride.d))) r.add('state.ride', 'ждал {with, by, d}: кость к урону брошенной атаки');
  if (s.blow !== undefined) {
    const y = s.blow;
    if (!y || typeof y !== 'object' || typeof y.act !== 'string' || !Number.isInteger(y.n) || y.n < 1 || !y.more || typeof y.more !== 'object') r.add('state.blow', 'ждал {act, n, more}: удар вещью, чей урон ещё не бросили');
  }
  if (s.shot !== undefined) {
    const y = s.shot;
    if (!y || typeof y !== 'object' || typeof y.spell !== 'string' || !Number.isInteger(y.slot) || !y.own || typeof y.own !== 'object') r.add('state.shot', 'ждал {spell, slot, own}: атака заклинания, наложенного вещью');
  }
  // умения, которые только что применили и к которым ждут «вместе с» (условие did:)
  if (s.did !== undefined && !(Array.isArray(s.did) && s.did.length && s.did.every((x) => typeof x === 'string'))) r.add('state.did', 'ждал список id умений');
  // сколько ещё продолжительных отдыхов до возвращения умения (use.rests)
  if (s.wait !== undefined && (!isObj(s.wait) || Object.values(s.wait).some((x) => !isInt(x) || x < 1))) r.add('state.wait', 'ждал {умение: отдыхов}');
  // вид урона, который сменили при накладывании заклинания с атакой: ждёт броска урона (Пробуждённая книга)
  if (s.hue !== undefined && (!isObj(s.hue) || [s.hue.spell, s.hue.from, s.hue.to].some((x) => typeof x !== 'string' || !x))) r.add('state.hue', 'ждал {spell, from, to}');
  // заклинание, которое кончилось на промахе: бросок ещё могут сделать попаданием (life.hitBack)
  if (s.slip !== undefined && !(isObj(s.slip) && isObj(s.slip.act) && typeof s.slip.act.id === 'string' && (s.slip.conc === undefined || isObj(s.slip.conc)))) r.add('state.slip', 'ждал {act, conc}');
  if (s.rays !== undefined) {
    const y = s.rays;
    if (!y || typeof y !== 'object' || typeof y.spell !== 'string' || !Number.isInteger(y.left) || !Number.isInteger(y.n) || y.left < 1 || y.left > y.n) r.add('state.rays', 'ждал {spell, left, n}: лучи заклинания, которые ещё не бросили');
    else if (rules && !rules.spells?.get?.(y.spell)) r.add('state.rays.spell', `заклинания «${y.spell}» нет в правилах`);
  }
  if (s.foes !== undefined) {
    if (!Array.isArray(s.foes)) r.add('state.foes', 'ждал список целей');
    else {
      for (const [j, f] of s.foes.entries()) {
        const p = `state.foes[${j}]`;
        if (!shape(r, p, f, ['id', 'n'], ['down', 'hp', 'ac', 'cond', 'kind', 'res', 'vul', 'imm', 'surp', 'acted'])) continue;
        if (f.hp !== undefined && !(f.hp && isInt(f.hp.cur) && isInt(f.hp.max) && f.hp.max >= 1 && f.hp.cur >= 0 && f.hp.cur <= f.hp.max)) r.add(p + '.hp', 'хиты цели: {cur, max}, 0 ≤ cur ≤ max');
        if (f.ac !== undefined && !(isInt(f.ac) && f.ac >= 1)) r.add(p + '.ac', 'класс доспеха: целое от 1');
        if (f.cond !== undefined && !(Array.isArray(f.cond) && f.cond.every((/** @type {any} */ x) => x in D.CONDITIONS && x !== 'exhaustion'))) r.add(p + '.cond', 'состояния: список из 14');
        if (f.kind !== undefined && !(f.kind in D.CREATURE_TYPES)) r.add(p + '.kind', 'вид существа из словаря');
        for (const k of ['res', 'vul', 'imm']) if (f[k] !== undefined && !(Array.isArray(f[k]) && f[k].every((/** @type {any} */ x) => x in D.DAMAGE))) r.add(`${p}.${k}`, 'виды урона списком');
        for (const k of ['surp', 'acted']) if (f[k] !== undefined && f[k] !== true) r.add(`${p}.${k}`, 'только true');
        if (typeof f.id !== 'string' || !/^f[1-9][0-9]*$/.test(f.id)) r.add(p + '.id', 'id цели: f1, f2 …');
        else if (foeIds.has(f.id)) r.add(p + '.id', `цель «${f.id}» дважды`);
        foeIds.add(f.id);
        if (typeof f.n !== 'string' || !f.n.trim() || f.n.length > 40) r.add(p + '.n', 'имя цели: 1–40 знаков');
        if (f.down !== undefined && f.down !== true) r.add(p + '.down', 'только true');
      }
    }
  }
  // союзники на поле боя: {id: a1…, n, hp?: {cur, max, temp?}, ac?, cond?, eff?: [{n, by?}], live?: {hero, at}}
  const allyIds = new Set();
  if (s.allies !== undefined) {
    if (!Array.isArray(s.allies)) r.add('state.allies', 'ждал список союзников');
    else {
      for (const [j, a] of s.allies.entries()) {
        const p = `state.allies[${j}]`;
        if (!shape(r, p, a, ['id', 'n'], ['hp', 'ac', 'cond', 'eff', 'live'])) continue;
        if (typeof a.id !== 'string' || !/^a[1-9][0-9]*$/.test(a.id)) r.add(p + '.id', 'id союзника: a1, a2 …');
        else if (allyIds.has(a.id)) r.add(p + '.id', `союзник «${a.id}» дважды`);
        allyIds.add(a.id);
        if (typeof a.n !== 'string' || !a.n.trim() || a.n.length > 40) r.add(p + '.n', 'имя союзника: 1–40 знаков');
        if (a.hp !== undefined && !(a.hp && isInt(a.hp.cur) && isInt(a.hp.max) && a.hp.max >= 1 && a.hp.cur >= 0 && a.hp.cur <= a.hp.max && (a.hp.temp === undefined || (isInt(a.hp.temp) && a.hp.temp >= 0)))) r.add(p + '.hp', 'хиты союзника: {cur, max, temp?}');
        if (a.ac !== undefined && !(isInt(a.ac) && a.ac >= 1)) r.add(p + '.ac', 'класс доспеха: целое от 1');
        if (a.cond !== undefined && !(Array.isArray(a.cond) && a.cond.every((/** @type {any} */ x) => x in D.CONDITIONS && x !== 'exhaustion'))) r.add(p + '.cond', 'состояния: список из 14');
        if (a.eff !== undefined && !(Array.isArray(a.eff) && a.eff.every((/** @type {any} */ x) => x && typeof x.n === 'string' && x.n.trim()))) r.add(p + '.eff', 'эффекты: [{n, by?}]');
        if (a.live !== undefined && !(a.live && typeof a.live.hero === 'string' && typeof a.live.at === 'string')) r.add(p + '.live', 'живая связь: {hero, at}');
      }
    }
  }
  for (const [j, a] of (s.act || []).entries()) {
    if (a?.opts?.part !== undefined && !(a.opts.part in D.ARMOR_PARTS && typeof a.opts.uid === 'string')) r.add(`state.act[${j}].opts.part`, 'часть доспеха, вместе с uid');
    if (a?.opts?.foe !== undefined && !foeIds.has(a.opts.foe)) r.add(`state.act[${j}].opts.foe`, `цели «${a.opts.foe}» нет в state.foes`);
    if (a?.opts?.foe2 !== undefined && !(foeIds.has(a.opts.foe2) && a.opts.foe && a.opts.foe2 !== a.opts.foe)) r.add(`state.act[${j}].opts.foe2`, 'вторая цель метки: другая цель из state.foes, вместе с foe');
    // цели, провалившие спасбросок от эффекта (группа), и состояния, которые эффект на них положил
    if (a?.opts?.foes !== undefined && !(Array.isArray(a.opts.foes) && a.opts.foes.every((/** @type {any} */ x) => typeof x === 'string' && /^f[1-9][0-9]*$/.test(x)))) r.add(`state.act[${j}].opts.foes`, 'цели эффекта: f1, f2 …');
    if (a?.opts?.fcond !== undefined && !(Array.isArray(a.opts.fcond) && a.opts.fcond.every((/** @type {any} */ x) => x in D.CONDITIONS))) r.add(`state.act[${j}].opts.fcond`, 'состояния эффекта на целях');
    if (a?.opts?.allies !== undefined && !(Array.isArray(a.opts.allies) && a.opts.allies.every((/** @type {any} */ x) => allyIds.has(x)))) r.add(`state.act[${j}].opts.allies`, 'союзники эффекта — из state.allies');
  }
  let concActs = 0;
  for (const [j, a] of (s.act || []).entries()) {
    const p = `state.act[${j}]`;
    if (!shape(r, p, a, ['id', 'src'], ['slot', 'left', 'conc', 'opts', 'spell', 'n', 'by', 'held', 'gift', 'die', 'num', 'go'])) continue;
    // кость «потрачу сам» (Вдохновение барда, Указание) встала в ближайший бросок (eff.spend без roll)
    if (a.go !== undefined && a.go !== true) r.add(`${p}.go`, 'только true');
    // эффект от другого (eff.add): заклинание из правил или название своими словами; концентрацию держит не герой
    if (a.src === 'other') {
      if (a.spell !== undefined && !rules.spells.has(a.spell)) r.add(p, `заклинания «${a.spell}» нет`);
      if (a.spell === undefined && !(typeof a.n === 'string' && a.n.trim())) r.add(p, 'эффект от другого: spell или n');
      if (a.conc) r.add(p, 'концентрацию эффекта от другого держит не герой: conc не ставится');
      if (a.gift !== undefined && !(a.gift in D.GIFTS)) r.add(`${p}.gift`, `дара «${a.gift}» нет (dict.GIFTS)`);
      const g = a.gift !== undefined ? /** @type {any} */ (D.GIFTS)[a.gift] : undefined;
      if (g && (g.dice ? !g.dice.includes(a.die) : a.die !== undefined)) r.add(`${p}.die`, 'кость дара: из dict.GIFTS');
      if (g && (g.nums ? !g.nums.includes(a.num) : a.num !== undefined)) r.add(`${p}.num`, 'число дара: из dict.GIFTS');
      if (a.gift === undefined && (a.die !== undefined || a.num !== undefined)) r.add(`${p}.die`, 'кость и число только у дара (gift)');
      continue;
    }
    for (const k of ['spell', 'n', 'by', 'held', 'gift', 'die', 'num']) if (a[k] !== undefined) r.add(`${p}.${k}`, "только у эффекта от другого (src 'other')");
    if (a.src === 'spell' && !rules.spells.has(a.id)) r.add(p, `заклинания «${a.id}» нет`);
    else if (a.src === 'act' && !acts.has(a.id)) r.add(p, `умения «${a.id}» у героя нет`);
    else if (a.src === 'item' && !rules.acts.has(a.id)) r.add(p, `действия вещи «${a.id}» нет`);
    else if (a.src === 'basic' && !D.BASIC_ACTS.some((x) => x.id === a.id)) r.add(p, `общего действия «${a.id}» нет (dict.BASIC_ACTS)`);
    else if (!['spell', 'act', 'item', 'basic'].includes(a.src)) r.add(p, "src: 'spell', 'act', 'item', 'basic' или 'other'");
    if (a.conc) {
      concActs++;
      if (s.conc?.id !== a.id) r.add(p, 'эффект с концентрацией, а state.conc о другом');
    }
  }
  if (concActs > 1) r.add('state.act', 'концентрация только на одном');
  if (s.conc != null && !concActs) r.add('state.conc', 'концентрация есть, а действующего эффекта с conc нет в state.act');
  if (s.death !== undefined && shape(r, 'state.death', s.death, ['ok', 'fail'], ['stable', 'dead'])) {
    if (!(isInt(s.death.ok) && s.death.ok >= 0 && s.death.ok <= 3 && isInt(s.death.fail) && s.death.fail >= 0 && s.death.fail <= 3)) r.add('state.death', 'успехи и провалы 0–3');
  }
  if (s.insp !== undefined) count('state.insp', s.insp);
  // волна дикой магии ждёт выбора: выпавшее на к100 (одно или два при «Контролируемом хаосе»); due — ждёт самого броска к100
  if (s.surge != null && shape(r, 'state.surge', s.surge, ['table', 'rolls'], ['again', 'due', 'auto'])) {
    const t = rules.tables.get(s.surge.table)?.t;
    if (!t) r.add('state.surge.table', `таблицы «${s.surge.table}» нет`);
    if (!Array.isArray(s.surge.rolls) || (!s.surge.rolls.length && s.surge.due !== true) || s.surge.rolls.length > 2 || !s.surge.rolls.every((/** @type {any} */ v) => isInt(v) && v >= 1 && v <= (t?.die ?? 100))) {
      r.add('state.surge.rolls', 'одно или два выпавших на кости таблицы');
    }
  }
  if (s.form != null && shape(r, 'state.form', s.form, ['id', 'via'], ['hp', 'left', 'by', 'gear', 'rc', 'kind', 'hardy'])) {
    if (s.form.hardy !== undefined && s.form.hardy !== true) r.add('state.form.hardy', 'только true');
    if (s.form.kind !== undefined && !rules.forms.kinds[s.form.kind]) r.add('state.form.kind', `вида облика «${s.form.kind}» нет`);
    if (!rules.creatures.has(s.form.id)) r.add('state.form', `существа «${s.form.id}» нет`);
    if (s.form.gear !== undefined && s.form.gear !== 'on' && s.form.gear !== 'melt') r.add('state.form.gear', 'on (надето) или melt (слилось)');
    if (s.form.rc !== undefined && !(Array.isArray(s.form.rc) && s.form.rc.every((/** @type {any} */ x) => rules.acts.has(x)))) r.add('state.form.rc', 'список действий существа, что перезаряжаются');
    // вещь уже отдали или продали, а облик от неё ещё держится (Плащ адского пса)
    if (!acts.has(s.form.via) && !rules.spells.has(s.form.via) && rules.acts?.get(s.form.via)?.owner?.kind !== 'item') r.add('state.form.via', `«${s.form.via}» — у героя нет такого умения или заклинания`);
    // своих хитов у облика может не быть: тратятся хиты героя (form.thp: 'own' | 'out')
    if (s.form.hp !== undefined) hpOk('state.form.hp', s.form.hp);
  }
  /** @type {Set<string>} */
  const uids = new Set();
  for (const [j, x] of (s.sum || []).entries()) {
    const p = `state.sum[${j}]`;
    if (!shape(r, p, x, ['uid', 'id', 'via', 'hp'], ['opts', 'slot', 'cls', 'pick', 'turn', 'order', 'on', 'used', 'ord', 'go', 'cond', 'uses', 'rc', 'hpMax',
      'kind', 'group', 'as', 'pb', 'hpMin', 'atks', 'chain', 'invest', 'move', 'ride', 'away', 'lim', 'atkOk', 'loose', 'free', 'named', 'met', 'left', 'add', 'hitAdd', 'dmgAdd', 'dmgT', 'ctrl', 'wild', 'plus', 'pool', 'ab'])) continue;
    if (x.ab !== undefined && !D.ABILITIES.includes(x.ab)) r.add(p + '.ab', 'характеристика заклинания, которым призван');
    if (x.kind !== undefined && !(x.kind in D.SUMMON_KINDS)) r.add(p + '.kind', `«${x.kind}» — нет такого вида призванного`);
    if (x.as !== undefined && !(x.as in D.CREATURE_TYPES)) r.add(p + '.as', `«${x.as}» — нет такого вида существа`);
    if (x.lim !== undefined && !['move', 'attack'].includes(x.lim)) r.add(p + '.lim', 'приказ: move или attack');
    if (x.atkOk !== undefined && !['react', 'turn'].includes(x.atkOk)) r.add(p + '.atkOk', 'атака фамильяра: react или turn');
    for (const k of ['pb', 'chain', 'invest', 'ride', 'away', 'loose', 'free', 'wild', 'named', 'met']) if (x[k] !== undefined && x[k] !== true) r.add(`${p}.${k}`, 'только true');
    if (x.move !== undefined && !['fly', 'swim'].includes(x.move)) r.add(p + '.move', 'скорость фамильяра: fly или swim');
    // срок власти над поднятой или связанной нежитью (Восставший труп, Планарные узы); wild — срок вышел, не слушается
    if (x.ctrl !== undefined && !/^\d+ (round|min|h|d)$/.test(String(x.ctrl))) r.add(p + '.ctrl', 'срок власти: «24 h»');
    if (x.add !== undefined && typeof x.add !== 'string' && !isInt(x.add)) r.add(p + '.add', 'прибавка к атакам и урону: формула');
    if (x.hitAdd !== undefined && typeof x.hitAdd !== 'string' && !isInt(x.hitAdd)) r.add(p + '.hitAdd', 'прибавка только к атакам: формула');
    if (x.plus !== undefined && !(isInt(x.plus) && x.plus >= 0)) r.add(p + '.plus', 'хиты, которыми поделился герой: целое число');
    // сколько потрачено из общего запаса существа: легендарные действия, урон Стража веры (core/being.js)
    if (x.pool !== undefined && !(isInt(x.pool) && x.pool >= 0)) r.add(p + '.pool', 'потрачено из запаса существа: целое число');
    if (x.slot !== undefined && !(isInt(x.slot) && x.slot >= 0 && x.slot <= 9)) r.add(p + '.slot', 'круг 0–9');
    if (x.turn !== undefined && !(x.turn in D.SUMMON_TURNS)) r.add(p + '.turn', `«${x.turn}» — нет такого правила хода`);
    if (x.order !== undefined && !(x.order in D.SUMMON_ORDERS)) r.add(p + '.order', `«${x.order}» — нет такого приказа`);
    for (const k of x.cond || []) if (!(k in D.CONDITIONS)) r.add(p + '.cond', `состояния «${k}» нет`);
    if (uids.has(x.uid)) r.add(p, `uid «${x.uid}» повторяется`);
    uids.add(x.uid);
    if (!rules.creatures.has(x.id)) r.add(p, `существа «${x.id}» нет`);
    // призванный вещью остаётся, даже если саму вещь продали или отдали (зверь из сумки фокусов живёт до рассвета)
    if (!acts.has(x.via) && !rules.spells.has(x.via) && !['item', 'spell'].includes(rules.acts?.get(x.via)?.owner?.kind)) r.add(p + '.via', `«${x.via}» — у героя нет такого умения или заклинания`);
    if (x.left !== undefined && !/^\d+ (round|min|h)$/.test(String(x.left))) r.add(p + '.left', 'срок: «3 round», «10 min», «1 h»');
    hpOk(p + '.hp', x.hp);
  }
  // погибшие, которых умение ещё может вернуть (Оживить защитника): чем призван → каким он был, left — сколько ещё можно
  for (const [via, f] of Object.entries(s.fallen || {})) {
    const p = `state.fallen.${via}`;
    if (!isObj(f) || !rules.creatures.has(f.id) || f.via !== via) r.add(p, 'ждал погибшего призванного: {id, via, left}');
    else if (!/^\d+ (round|min|h)$/.test(String(f.left))) r.add(p + '.left', 'срок: «1 h»');
  }
  // бросок призыва ждёт выбора существа (Призыв низших демонов): via → {d выпало, cr, n, slot?, cls?}
  for (const [via, g] of Object.entries(s.sumRoll || {})) {
    const p = `state.sumRoll.${via}`;
    if (!shape(r, p, g, ['d', 'cr', 'n'], ['slot', 'cls'])) continue;
    if (!rules.spells.has(via) && !acts.has(via)) r.add(p, `«${via}» — у героя нет такого заклинания`);
    if (!(isInt(g.n) && g.n > 0)) r.add(p + '.n', 'сколько — целое больше 0');
  }
  // бой: round — сколько своих ходов начато (0 — бой начался, свой ход ещё не пришёл), me — сейчас свой ход, used — что потрачено в ходу
  if (s.turn != null && shape(r, 'state.turn', s.turn, ['round'], ['init', 'used', 'me', 'surp', 'second', 'was', 'fury']) && !(isInt(s.turn.round) && s.turn.round >= 0)) r.add('state.turn.round', 'раунд с 0');
  // что было с конца прошлого хода, для Ярости (core/rage.js)
  const fury = s.turn?.fury;
  if (fury !== undefined && !(isObj(fury) && Object.keys(fury).length && Object.keys(fury).every((k) => k === 'atk' || k === 'hurt') && (fury.atk === undefined || typeof fury.atk === 'string') && (fury.hurt === undefined || fury.hurt === true))) r.add('state.turn.fury', 'ждал {atk?, hurt?}');
  // книга заклинаний: что переписано в игре (свитки, чужие книги) — заклинание списка класса, круг, который класс может готовить
  const tomes = s.book ? tomesOf(w) : {};
  for (const [cid, list] of Object.entries(s.book || {})) {
    const p = `state.book.${cid}`;
    const k = w.levels[cid];
    const cast = castOf(rules, cid, w.subs[cid]);
    const tome = tomes[cid];
    if (!tome && (!k || cast?.kind !== 'book')) {
      r.add(p, `«${cid}» — у героя нет книги заклинаний`);
      continue;
    }
    if (!Array.isArray(list)) {
      r.add(p, 'ждал список заклинаний');
      continue;
    }
    const max = tome ? tome.max : maxSpellLvl(cast, rules.classes.get(cid), k);
    const fromLevels = new Set(tome ? tome.base : bookOf(w, cid));
    const adds = tome ? new Set() : classAdds(w.owned, cast.list);
    /** @type {(sp: any) => boolean} */
    const fits = tome ? (sp) => !!sp.ritual && (tome.lists === 'any' || wasOnList(hero, rules, sp, tome.lists, adds)) : (sp) => wasOnList(hero, rules, sp, cast.list, adds) || (cid === 'wizard' && takenSpells(rules).has(sp.id));
    // что записано дважды: считаем один раз на список, а не поиском по списку у каждого заклинания (книга бывает в сотни строк)
    /** @type {Set<any>} */
    const once = new Set();
    /** @type {Set<any>} */
    const twice = new Set();
    for (const id of list) if (id === id) (once.has(id) ? twice : once).add(id);
    for (const id of list) {
      const sp = rules.spells.get(id);
      if (!sp) r.add(p, `заклинания «${id}» нет`);
      else if (!fits(sp)) r.add(p, tome ? `«${id}» — не ритуал из списков этой книги` : `«${id}» нет в списке «${cast.list}»`);
      else if (sp.lvl < 1 || sp.lvl > max) r.add(p, `«${id}» ${sp.lvl} круга, а переписать можно 1–${max}`);
      if (twice.has(id) || fromLevels.has(id)) r.add(p, `«${id}» уже есть в книге`);
    }
  }
  // подготовленные заклинания
  for (const [cid, list] of Object.entries(s.prep || {})) {
    const p = `state.prep.${cid}`;
    const k = w.levels[cid];
    const cls = rules.classes.get(cid);
    const cast = castOf(rules, cid, w.subs[cid]);
    if (!k || !cast || (cast.kind !== 'prepared' && cast.kind !== 'book')) {
      r.add(p, `«${cid}» — у героя нет такого готовящего класса`);
      continue;
    }
    if (!Array.isArray(list)) {
      r.add(p, 'ждал список заклинаний');
      continue;
    }
    const max = maxSpellLvl(cast, cls, k);
    // волшебник готовит только из своей книги заклинаний (умения кладут туда и не из списка класса: «Нежить в услужении»)
    const book = cast.kind === 'book' ? new Set(bookOf(w, cid, s)) : null;
    const adds = classAdds(w.owned, cast.list);
    for (const id of list) {
      const sp = rules.spells.get(id);
      if (book) {
        if (!sp) r.add(p, `заклинания «${id}» нет`);
        else if (!book.has(id)) r.add(p, `«${id}» нет в книге заклинаний: сначала перепишите его (book.copy)`);
        else if (sp.lvl < 1 || sp.lvl > max) r.add(p, `«${id}» ${sp.lvl} круга, а готовить можно 1–${max}`);
      } else if (!sp) r.add(p, `заклинания «${id}» нет`);
      else if (!wasOnList(hero, rules, sp, cast.list, adds)) r.add(p, `«${id}» нет в списке «${cast.list}»`);
      else if (sp.lvl < 1 || sp.lvl > max) r.add(p, `«${id}» ${sp.lvl} круга, а готовить можно 1–${max}`);
      if (list.indexOf(id) !== list.lastIndexOf(id)) r.add(p, `«${id}» дважды`);
    }
    const always = new Set(alwaysPrepared(w, cid));
    const own = list.filter((/** @type {string} */ id) => !always.has(id));
    const lim = prepLimit(rules, w, cid);
    if (lim !== null && own.length > lim) r.add(p, `подготовлено ${own.length}, а больше ${lim} не бывает ни с какой вещью`);
  }
}

/**
 * Сколько вещей можно настроить: 3, больше — только умением с изменением x.attune (изобретатель: 4, 5, 6).
 * @param {Rules} rules @param {any} w walkHero
 */
function attuneMax(rules, w) {
  let max = 3;
  for (const [cid, k] of Object.entries(w.levels || {})) {
    const cls = rules.classes.get(cid);
    if (!cls) continue;
    for (const [f] of featuresAt(rules, cls, /** @type {number} */ (k))) {
      for (const m of f.mods || []) if (m.k === 'x.attune' && typeof m.v === 'number') max = Math.max(max, m.v);
    }
  }
  return max;
}

/** Сумка и деньги. @param {Report} r @param {any} hero @param {Rules} rules @param {number} [attMax] */
function bag(r, hero, rules, attMax = 3) {
  const g = hero.bag;
  if (!shape(r, 'bag', g, ['items', 'money'], [])) return;
  if (!Array.isArray(g.items)) return r.add('bag.items', 'ждал список');
  /** @type {Map<string, any>} */
  const byUid = new Map();
  for (const it of g.items) if (it && typeof it.uid === 'string') byUid.set(it.uid, it);
  /** @type {Map<string, string>} */
  const slots = new Map();
  let att = 0;
  g.items.forEach((/** @type {any} */ it, /** @type {number} */ j) => {
    const p = `bag.items[${j}]`;
    if (!shape(r, p, it, ['uid'], ['id', 'name', 'n', 'eq', 'att', 'ch', 'base', 'in', 'note', 'comp', 'hid', 'mg', 'price', 'found', 'sp', 'cu', 'rdy', 'away', 'via', 'kin', 'sum'])) return;
    if (it.sum !== undefined && !(isInt(it.sum) && it.sum >= 0)) r.add(p + '.sum', 'сколько зарядов вещь приняла за всё время: целое');
    if (it.hid !== undefined && it.hid !== true) r.add(p + '.hid', 'true: находка не изучена');
    if (it.kin !== undefined && !(rules.items.get(it.id)?.acts || []).some((/** @type {any} */ a) => a.kins && it.kin in a.kins.from)) r.add(p + '.kin', 'такого вида у этой вещи нет');
    if (it.via !== undefined && !rules.acts.get(it.via)?.a?.eff?.gives && !rules.acts.get(it.via)?.a?.eff?.weapon?.make && !(rules.acts.get(it.via)?.a?.give && rules.acts.get(it.via)?.a?.eff)) r.add(p + '.via', 'какое вливание создало эту копию вещи');
    if (it.cu !== undefined && it.cu !== true) r.add(p + '.cu', 'true: проклятие вещи сработало');
    if (it.mg !== undefined && typeof it.mg !== 'boolean') r.add(p + '.mg', 'волшебная: да/нет');
    if (it.price !== undefined && !(typeof it.price === 'number' && it.price >= 0)) r.add(p + '.price', 'цена в зм за штуку, 0 и больше');
    if (it.found !== undefined && (typeof it.found !== 'string' || !it.found)) r.add(p + '.found', 'как называлась находка, строкой');
    if (it.sp !== undefined && !rules.spells.has(it.sp)) r.add(p + '.sp', `заклинания «${it.sp}» нет в правилах`);
    if (it.comp !== undefined && !rules.spells.get(it.comp)?.mat?.gp) r.add(p + '.comp', `у заклинания «${it.comp}» нет компонента с ценой`);
    if (g.items.filter((/** @type {any} */ x) => x?.uid === it.uid).length > 1) r.add(p, `uid «${it.uid}» повторяется`);
    const rec = it.id !== undefined ? rules.items.get(it.id) : null;
    if (it.id !== undefined && !rec) r.add(p, `вещи «${it.id}» нет в правилах`);
    if (it.id === undefined && (typeof it.name !== 'string' || !it.name)) r.add(p, 'своей вещи нужно имя name');
    if (it.n !== undefined && !(isInt(it.n) && it.n >= 1)) r.add(p + '.n', 'сколько штук: 1 и больше');
    if (it.ch !== undefined && !(isInt(it.ch) && it.ch >= 0)) r.add(p + '.ch', 'потрачено зарядов: целое');
    if (it.base !== undefined && !rules.items.has(it.base)) r.add(p + '.base', `основы «${it.base}» нет`);
    const cat = rec?.cat ?? (it.base ? rules.items.get(it.base)?.cat : undefined) ?? rec?.base?.cat;
    if (it.eq !== undefined) {
      if (!D.EQ_SLOTS.includes(it.eq)) r.add(p + '.eq', `места «${it.eq}» нет (dict.EQ_SLOTS)`);
      if (cat === 'armor' && it.eq !== 'armor') r.add(p + '.eq', 'доспех надевают в armor');
      if (cat === 'shield' && it.eq !== 'shield') r.add(p + '.eq', 'щит держат в shield');
      if (cat === 'weapon' && !['main', 'off', 'both'].includes(it.eq)) r.add(p + '.eq', 'оружие держат в main, off или both');
      if (it.eq === 'armor' && cat !== undefined && cat !== 'armor') r.add(p + '.eq', 'в armor только доспех');
      if (it.eq !== 'worn') {
        for (const want of it.eq === 'both' ? ['main', 'off', 'both'] : it.eq === 'main' || it.eq === 'off' ? [it.eq, 'both'] : [it.eq]) {
          if (slots.has(want)) r.add(p + '.eq', `место «${it.eq}» уже занято вещью «${slots.get(want)}»`);
        }
        slots.set(it.eq, it.uid);
      }
      if (it.in !== undefined) r.add(p, 'надетая вещь не лежит в сумке');
    }
    if (it.att !== undefined) {
      if (typeof it.att !== 'boolean') r.add(p + '.att', 'да/нет');
      if (it.att) {
        att++;
        if (rec && !rec.magic?.attune) r.add(p + '.att', 'на эту вещь настраиваться не нужно');
      }
    }
    if (it.in !== undefined) {
      if (!byUid.has(it.in) || it.in === it.uid) r.add(p + '.in', `сумки «${it.in}» нет`);
      let cur = it, hops = 0;
      while (cur?.in !== undefined && hops++ <= g.items.length) cur = byUid.get(cur.in);
      if (hops > g.items.length) r.add(p + '.in', 'вещи лежат друг в друге по кругу');
    }
  });
  if (att > attMax) r.add('bag.items', `настроено ${att} вещей, а можно ${attMax}`);
  if (!isObj(g.money)) return r.add('bag.money', 'ждал {gp: 10, …}');
  for (const [k, v] of Object.entries(g.money)) {
    if (!(k in D.COINS)) r.add('bag.money', `монеты «${k}» нет: cp, sp, ep, gp, pp`);
    else if (!(isInt(v) && v >= 0)) r.add(`bag.money.${k}`, 'целое не меньше 0');
  }
}

/**
 * Замена заклинания умения, которая тратит обычную замену класса (Grant.swap.with, «Божественная душа»): id того выбора.
 * @param {any} rules @param {string} c id умения или варианта @param {any[]} owned
 * @returns {string|undefined}
 */
export function sharedSwap(rules, c, owned) {
  if (rules.choices.has(c)) return undefined;
  return (owned.find((x) => x.id === c)?.f.spells || []).find((/** @type {any} */ g) => g.swap?.with)?.swap.with;
}
