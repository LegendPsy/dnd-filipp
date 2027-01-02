// @ts-check
// ПРАВИЛА СТОЛА: набор правил под игру этой компании. Ядро, экраны и броски получают ГОТОВЫЙ набор и не знают ни года, ни книг:
// каждая вещь в нём одной версии, а то, чего стол не берёт, в выборы не попадает. Год и книги знает только этот файл.
//
// ВЫБОР лежит в записи героя: edition — основа, house.mix — исключения из неё. Нет исключений — набор тот же, что был всегда.
//   'feat:lucky': '2024'        одна вещь другого года         'feat:lucky': 'no'     одну вещь не берём
//   'rule:exhaustion': '2024'   общее правило другого года     'book:tce': 'no'       книгу целиком не берём
//   'book:tce/spell': 'yes'     раздел книги берём             'cf:monk:focused-aim'  умение внутри класса, подкласса, расы, черты
// Частное сильнее общего: вещь → раздел книги → книга → основа. Взятое раньше остаётся у героя, новым не предлагается.
//
// Записи 2024 года — rules/2024/index.js: только отличия, правкой записи 2014. Как добавить свою: rules/README.md.
//
//   tableRules(hero)   набор правил (RulesBundle) этого стола
//   makeTables()       справочник столов: .of(hero) → собранные правила (makeRules), .set(hero, команда) → новый house …
//                      Он же лежит в каждом собранном наборе полем table: ядро берёт правила героя через tableOf (format/allow.js)

import { makeRules, collectChoices } from '../engine/format/check.js';
import { BASIC_ACTS } from '../engine/format/dict.js';
import { rules2014 } from './2014/index.js';
import { R24, TIED } from './2024/index.js';

const BASE = '2014', NEXT = '2024';
const YEARS = [BASE, NEXT];
/** Годы, внесённые целиком: по ним можно создать героя. 2024 добавить сюда, когда готова вся его основа (выпуск 3): вопрос появится сам. */
const READY = [BASE];
/** Вдохновение-переброс раньше было домашним правилом (house.rules.insp_any). Это правило 2024 года: читаем его как решение о нём же. */
const INSP = 'rule:insp';
/** @param {Who} hero */
const rerolls = (hero) => hero.house?.rules?.insp_any === true;

/** Виды вещей: ключ исключения → список набора. */
export const KINDS = /** @type {const} */ ({ cls: 'classes', sub: 'subclasses', feat: 'feats', spell: 'spells', race: 'races', bg: 'backgrounds', opt: 'options', item: 'items' });
/** Разделы книги: те же виды и ещё умения, которые она добавила к чужим классам. */
const PARTS = [...Object.keys(KINDS), 'cf'];

/** @typedef {Record<string, string>} Mix исключения из основы: ключ → '2014' | '2024' | 'yes' | 'no' */
/** @typedef {{edition?: string, house?: any}} Who герой или черновик создания */

/** @param {Who} hero @returns {Mix} */
const mixOf = (hero) => hero.house?.mix || {};

/** По чему узнать, что это тот же стол: порядок, в котором решения принимали, не важен. @param {Who} hero @returns {string} */
export const tableKey = (hero) => `${hero.edition || BASE}|${Object.entries(mixOf(hero)).map(([k, v]) => `${k}=${v}`).sort().join('|')}`;

/**
 * Берёт ли стол вещь: самое частное решение из тех, что приняты. undefined — о ней никто не говорил.
 * @param {Mix} mix @param {string} kind @param {string} id @param {string} [book] @returns {boolean | undefined}
 */
function takes(mix, kind, id, book) {
  const v = mix[`${kind}:${id}`] ?? (book && (mix[`book:${book}/${kind}`] ?? mix[`book:${book}`]));
  return v ? v !== 'no' : undefined;
}

/** Варианты своей книги: раздел «вливания» или «руны» открывает класс, черта или подкласс из неё же. @type {Set<string> | undefined} */
let born;
/** @param {any} b набор @param {string} id */
function bornIn(b, id) {
  if (!born) {
    /** @type {Map<string, Set<string>>} */
    const hosts = new Map();
    const look = (/** @type {any} */ f, /** @type {string} */ book) => {
      for (const c of f.choose || []) {
        if (c.from?.grp) (hosts.get(c.from.grp) || hosts.set(c.from.grp, new Set()).get(c.from.grp))?.add(book);
        for (const o of c.from?.opts || []) look(o, book);
      }
    };
    for (const list of ['classes', 'subclasses', 'feats']) for (const r of b[list]) for (const f of [r, ...(Array.isArray(r.feats) ? r.feats : [])]) look(f, r.book);
    born = new Set(b.options.filter((/** @type {any} */ o) => !o.opt && hosts.get(o.grp)?.has(o.book)).map((/** @type {any} */ o) => o.id));
  }
  return born.has(id);
}
/**
 * Книга, решение о которой относится и к этой вещи. Вещь, пришедшая вместе с хозяином из той же книги (вливания изобретателя,
 * руны рыцаря рун, высший эльф у эльфа), уходит и остаётся только с ним: класс взяли, а выбрать в нём нечего — так не бывает.
 * Убрать её одну можно решением о ней самой.
 * @param {any} b набор @param {string} kind @param {any} r @param {any} [own] раса, если вещь — её разновидность @returns {string | undefined}
 */
const bookFor = (b, kind, r, own) => ((kind === 'opt' && bornIn(b, r.id)) || (own && own.book === r.book) ? undefined : r.book);

/** Общее правило, которое задаёт год всем вещам этого вида (вещи — rule:items). @type {Map<string, string>} */
const OVER = new Map(Object.entries(R24.rule).flatMap(([id, x]) => (x.years ? [[x.years, `rule:${id}`]] : [])));

/** Какого года вещь: своё решение, затем общее о её виде, иначе основа; второй версии нет — всегда первая. @param {Who} hero @param {string} kind @param {string} id */
function yearOf(hero, kind, id) {
  if (!Object.hasOwn(/** @type {any} */ (R24)[kind] || {}, id)) return BASE;
  const own = versions(kind, id) ? mixOf(hero)[`${kind}:${id}`] : '';
  return YEARS.includes(own) ? own : yearsBase(hero.edition, mixOf(hero), kind);
}
/** Год вещи, о которой самой не решали. @param {string | undefined} edition @param {Mix} mix @param {string} kind */
const yearsBase = (edition, mix, kind) => mix[OVER.get(kind) || ''] ?? edition ?? BASE;
/** Общие правила, о которых стол решает: мелкие (small) идут за основой, и строки на экране у них нет. @param {string} id */
const asked24 = (id) => Object.hasOwn(R24.rule, id) && !R24.rule[id].small;
/** Есть ли у вещи две версии на выбор. @param {string} kind @param {string} id */
const versions = (kind, id) => (kind === 'rule' ? asked24(id) : Object.hasOwn(/** @type {any} */ (R24)[kind] || {}, id));

/** Список с правкой записей. Ничего не поменялось — тот же список: нетронутое в наборе остаётся общим. @template T @param {T[]|undefined} list @param {(x: T) => T} f */
function each(list, f) {
  if (!list) return list;
  let hit = false;
  const out = list.map((x) => { const y = f(x); if (y !== x) hit = true; return y; });
  return hit ? out : list;
}

/**
 * Решение стола о записи. Не берём — метка off: 'new' (новым не предлагать, взятое остаётся) или 'all' (выданного умения нет).
 * Необязательное умение, о котором решили, больше не спрашивает общего согласия (opt: house.opt.tce).
 * @param {any} r @param {boolean|undefined} take @param {'new'|'all'} off
 */
function ruled(r, take, off) {
  if (take === undefined || r.opt === 'swaps') return r;
  if (take && !r.opt) return r;
  const { opt: _opt, ...rest } = r;
  return take ? rest : { ...rest, off };
}

/** Чужое ли умение хозяину: необязательное или из другой книги. Своё умение уходит только вместе с хозяином. @param {any} f @param {any} own */
const added = (f, own) => f.opt === 'tce' || (!!f.book && !!own.book && f.book !== own.book);

/** Умения записи и варианты их выборов. @param {Mix} mix @param {any} rec класс, подкласс, раса, предыстория, черта, вариант */
function inside(mix, rec) {
  /** @param {any} f @param {'new'|'all'} off */
  const one = (f, off) => deep(ruled(f, takes(mix, 'cf', `${rec.id}:${f.id}`, added(f, rec) ? f.book : undefined), off));
  /** @param {any} f */
  const deep = (f) => {
    const choose = each(f.choose, (/** @type {any} */ c) => {
      const opts = each(c.from?.opts, (/** @type {any} */ o) => one(o, 'new'));
      return opts === c.from?.opts ? c : { ...c, from: { ...c.from, opts } };
    });
    return choose === f.choose ? f : { ...f, choose };
  };
  const feats = Array.isArray(rec.feats) ? each(rec.feats, (/** @type {any} */ f) => (typeof f === 'string' ? f : one(f, 'all'))) : rec.feats;
  const r = deep(rec);
  return feats === rec.feats ? r : { ...r, feats };
}

/** Раса и её разновидности: у разновидности бывает своя книга. @param {Mix} mix @param {any} r */
function race(mix, r) {
  const subs = each(r.subs, (/** @type {any} */ s) => inside(mix, ruled(s, takes(mix, 'race', `${r.id}/${s.id}`, bookFor(null, 'race', s, r)), 'new')));
  return subs === r.subs ? r : { ...r, subs };
}

/**
 * Расширенные списки заклинаний (Spell.listsOpt): их даёт классу умение «Дополнительные заклинания», и решают о нём.
 * Не берём — класс помнит, что заклинание было его (listsWas): взятое раньше остаётся верным.
 * @param {Mix} mix @param {any} s @param {Map<string, any>} classes
 */
function lists(mix, s, classes) {
  if (!s.listsOpt) return s;
  const say = s.listsOpt.map((/** @type {string} */ l) => {
    const f = classes.get(l)?.feats.find((/** @type {any} */ x) => x.id === `${l}-extra-spells`);
    return [l, takes(mix, 'cf', `${l}:${f?.id}`, f?.book || 'tce')];
  });
  if (say.every((/** @type {any[]} */ [, t]) => t === undefined)) return s;
  const { listsOpt: _l, ...rest } = s;
  const by = (/** @type {any} */ t) => say.filter((/** @type {any[]} */ x) => x[1] === t).map((/** @type {any[]} */ x) => x[0]);
  const yes = by(true), no = by(false), wait = by(undefined);
  return { ...rest, ...(yes.length ? { lists: [...(s.lists || []), ...yes] } : {}), ...(no.length ? { listsWas: no } : {}), ...(wait.length ? { listsOpt: wait } : {}) };
}

/** Подкласс другого года, чем класс: первые умения приходят тогда, когда этот класс берёт подкласс. @param {any} s @param {any} cls */
function atClass(s, cls) {
  const first = Object.keys(s.levels).map(Number).sort((a, b) => a - b)[0];
  if (!cls || first === cls.sub.at) return s;
  const { [first]: start, ...rest } = s.levels;
  return { ...s, levels: { [cls.sub.at]: start, ...rest } };
}

/** Слова правил: записанные заменяют прежние, правка (t) => t ложится поверх — и на слова основы, и на другую правку. @param {Record<string, any>|undefined} was @param {Record<string, any>} more */
function wordsPlus(was, more) {
  const out = { ...was };
  for (const [k, t] of Object.entries(more)) {
    const w = out[k];
    out[k] = typeof t !== 'function' || !w ? t : typeof w === 'function' ? (/** @type {any} */ x) => t(w(x)) : t(w);
  }
  return out;
}

/** Общие действия с правками: своё изменилось, новое — в конце. @param {any[]} list @param {Record<string, (a: any) => any>} fix */
function basics(list, fix) {
  const was = new Set(list.map((a) => a.id));
  return [...list.map((a) => fix[a.id]?.(a) ?? a), ...Object.keys(fix).filter((id) => !was.has(id)).map((id) => ({ id, ...fix[id]({}) }))];
}

/**
 * Набор правил этого стола. Без исключений — точно rules2014().
 * @param {Who} [hero] @returns {any}
 */
export function tableRules(hero = {}) {
  /** @type {any} */
  const b = rules2014();
  const mix = mixOf(hero), base = hero.edition || BASE;
  if (base === BASE && !Object.keys(mix).length) return b;
  for (const [kind, list] of Object.entries(KINDS)) {
    b[list] = each(b[list], (/** @type {any} */ r) => {
      const take = takes(mix, kind, r.id, bookFor(b, kind, r));
      const own = yearOf(hero, kind, r.id) === NEXT ? { .../** @type {any} */ (R24)[kind][r.id](r, base), year: NEXT } : r;
      const x = inside(mix, ruled(own, take, 'new'));
      return kind === 'race' ? race(mix, x) : x;
    });
  }
  const classes = new Map(b.classes.map((/** @type {any} */ c) => [c.id, c]));
  b.subclasses = each(b.subclasses, (/** @type {any} */ s) => (s.year || classes.get(s.cls)?.year ? atClass(s, classes.get(s.cls)) : s));
  b.spells = each(b.spells, (/** @type {any} */ s) => lists(mix, s, classes));
  for (const [id, x] of Object.entries(R24.rule)) {
    if (yearOf(hero, 'rule', id) !== NEXT) continue;
    b.conditions = each(b.conditions, (/** @type {any} */ c) => (x.cond?.[c.id] ? { ...x.cond[c.id](c), year: NEXT } : c));
    if (x.items) b.items = each(b.items, x.items);
    if (x.basic) b.basic = basics(b.basic || BASIC_ACTS, x.basic);
    if (x.play) b.play = { ...b.play, ...x.play };
    const { cls } = x;
    if (cls) b.classes = each(b.classes, (/** @type {any} */ c) => (cls[c.id] ? cls[c.id](c) : c));
    if (x.options) b.options = [...b.options, ...x.options(b.items).map((o) => ({ ...o, year: NEXT }))];
    if (x.text) b.words = wordsPlus(b.words, x.text);
  }
  return b;
}

/** Сколько собранных столов держать: свой, стол друга по партии и тот, что примеряют в «Правилах стола». */
const KEEP = 4;

/** Справочник столов: собирает набор один раз на каждый стол. @returns {import('../engine/format/allow.js').Tables} */
export function makeTables() {
  /** @type {Map<string, any>} */
  const sets = new Map();
  /** @type {{kinds: Map<string, Map<string, any>>, choices: Set<string>, homes: Map<string, string | undefined>, owners: Map<string, {by: string, of: string, from: string, ch: string}>} | null} */
  let all = null;
  /** Всё, о чём можно решать: вещи по видам (и умения внутри них), книги, которым они подчиняются, вопросы обеих версий. */
  const index = () => {
    if (all) return all;
    const b = rules2014();
    /** @type {Map<string, Map<string, any>>} */
    const kinds = new Map(PARTS.map((k) => [k, new Map()]));
    /** @type {Set<string>} */
    const choices = new Set();
    /** @type {Map<string, string | undefined>} */
    const homes = new Map();
    const add = (/** @type {string} */ kind, /** @type {string} */ id, /** @type {any} */ r, /** @type {string | undefined} */ book) => { kinds.get(kind)?.set(id, r); homes.set(`${kind}:${id}`, book); };
    /** @type {Map<string, {by: string, of: string, from: string, ch: string}>} */
    const owners = new Map();
    for (const [kind, list] of Object.entries(KINDS)) for (const r of b[list]) {
      add(kind, r.id, r, bookFor(b, kind, r));
      if (kind === 'race') for (const s of r.subs || []) add(kind, `${r.id}/${s.id}`, s, bookFor(b, kind, s, r));
      const deep = (/** @type {any} */ f) => { for (const c of f.choose || []) for (const o of c.from?.opts || []) { put(o, c); deep(o); } };
      const put = (/** @type {any} */ f, /** @type {any} */ c = {}) => { if (!added(f, r)) return; add('cf', `${r.id}:${f.id}`, f, f.book); owners.set(`${r.id}:${f.id}`, { by: r.n, of: kind, from: c.n || '', ch: c.id || '' }); };
      for (const own of [r, ...(r.subs || [])]) { deep(own); for (const f of Array.isArray(own.feats) ? own.feats : []) { put(f); deep(f); } }
    }
    for (const set of [b, tableRules({ edition: NEXT })]) for (const id of collectChoices(set).map.keys()) choices.add(id);
    return (all = { kinds, choices, homes, owners });
  };

  /** @param {Who} hero */
  const of = (hero) => {
    const key = tableKey(hero);
    let r = sets.get(key);
    if (r) {
      if (sets.size > 1) { sets.delete(key); sets.set(key, r); } // недавнее — в конец очереди
      return r;
    }
    r = makeRules(tableRules(hero));
    r.table = tables;
    sets.set(key, r);
    if (sets.size > KEEP) sets.delete(/** @type {string} */ (sets.keys().next().value));
    return r;
  };

  /** @param {string} k @param {string} v @returns {boolean} */
  const can = (k, v) => {
    const [kind, ...more] = k.split(':'), id = more.join(':');
    if (kind === 'rule') return versions('rule', id) && YEARS.includes(v);
    if (kind === 'book') {
      const [book, part] = id.split('/');
      return ['yes', 'no'].includes(v) && [...index().kinds].some(([p, m]) => (!part || p === part) && [...m.keys()].some((x) => bookOf(`${p}:${x}`) === book));
    }
    const r = index().kinds.get(kind)?.get(id);
    return !!r && r.opt !== 'swaps' && (YEARS.includes(v) ? versions(kind, id) : ['yes', 'no'].includes(v));
  };

  /** Вещь глазами стола: ключ, имя, к чему относится. @param {string} kind @param {string} id @param {any} r @returns {import('../engine/format/allow.js').TableItem} */
  const itemOf = (kind, id, r) => ({
    k: `${kind}:${id}`, kind, id, n: r.n, ...(bookOf(`${kind}:${id}`) ? { book: bookOf(`${kind}:${id}`) } : {}), ...(typeof r.cls === 'string' ? { cls: r.cls } : {}),
    ...(kind === 'spell' ? { lvl: r.lvl } : {}), ...(r.grp ? { grp: r.grp } : {}), ...(kind === 'cf' ? index().owners.get(id) : {}),
    ...(kind === 'race' && id.includes('/') ? { by: index().kinds.get('race')?.get(id.split('/')[0])?.n } : {}),
  });

  /** Запись по ключу исключения. @param {string} k */
  const recOf = (k) => { const i = k.indexOf(':'); return index().kinds.get(k.slice(0, i))?.get(k.slice(i + 1)); };
  /** Книга вещи: ей подчиняется вещь, если о ней самой не сказано. @param {string} k @returns {string | undefined} */
  const bookOf = (k) => index().homes.get(k);
  /** Есть ли в книге (в её разделе) необязательное: без согласия стола оно не действует. @param {string} book @param {string} [part] */
  const asks = (book, part) => [...index().kinds].some(([p, m]) => (!part || p === part) && [...m].some(([x, r]) => bookOf(`${p}:${x}`) === book && r.opt === 'tce'));

  /** Одно решение стола. @param {{edition?: string, mix: Mix, opt: Record<string, boolean>}} s @param {string} k @param {string | undefined} v */
  const put = (s, k, v) => {
    const { mix, opt } = s;
    const kind = k.slice(0, k.indexOf(':'));
    if (kind === 'book') {
      const [book, part] = k.slice(5).split('/');
      // прежнее согласие «Дополнительные умения классов» (house.opt.tce) — решение об этой же книге: переезжает сюда
      if (book === 'tce') {
        if (opt.tce) {
          for (const p of ['cf', 'opt']) mix[`book:tce/${p}`] ??= 'yes';
          opt.swaps = true; // замены при росте входили в то же согласие (optOn)
        }
        delete opt.tce;
      }
      // общее решение принято позже частных: они больше не действуют
      for (const x of Object.keys(mix)) {
        if (part ? x.startsWith(`${part}:`) && bookOf(x) === book : x.startsWith(`${k}/`) || bookOf(x) === book) if (!YEARS.includes(mix[x])) delete mix[x];
      }
      // замены при росте — часть тех же умений «Котла Таши»; раздел «как в книге» — как решено о книге
      if (book === 'tce' && (!part || part === 'cf')) { if ((v ?? (part && mix['book:tce'])) === 'yes') opt.swaps = true; else delete opt.swaps; }
    }
    delete mix[k];
    // год всего вида решён позже, чем год отдельных вещей: те решения больше не действуют
    for (const [of, rule] of OVER) if (rule === k) for (const x of Object.keys(mix)) if (x.startsWith(`${of}:`) && YEARS.includes(mix[x])) delete mix[x];
    if (v === undefined) return;
    // решение, которое и так действует (основа, книга), исключением не записываем: меньше исключений — тот же набор
    const [book, part] = kind === 'book' ? k.slice(5).split('/') : [bookOf(k)];
    const over = kind === 'book' ? (part ? mix[`book:${book}`] : undefined) : book && (mix[`book:${book}/${kind}`] ?? mix[`book:${book}`]);
    if (YEARS.includes(v) ? v === yearsBase(s.edition, mix, kind) && over !== 'no' : v === over) return;
    if (v === 'yes' && !over && (kind === 'book' ? !asks(book || '', part) : recOf(k)?.opt !== 'tce')) return;
    mix[k] = v;
  };

  /** @type {import('../engine/format/allow.js').Tables} */
  const tables = {
    of,
    can,
    set: (hero, cmd) => {
      const { mix: m0, opt: o0, rules: r0, ...rest } = hero.house || {};
      const rules = { ...(r0 || {}) };
      const s = { edition: hero.edition, mix: { ...(m0 || {}) }, opt: { ...(o0 || {}) } };
      for (const x of cmd.list || [cmd]) {
        // решение о вдохновении заменяет прежнее домашнее правило о нём же
        if (x.k === '*' || x.k === INSP) delete rules.insp_any;
        // как в основе: вместе с исключениями уходит и прежнее согласие на умения «Котла Таши» с их заменами
        if (x.k === '*') {
          if (s.opt.tce || s.mix['book:tce'] === 'yes' || s.mix['book:tce/cf'] === 'yes') delete s.opt.swaps;
          delete s.opt.tce;
          s.mix = {};
          continue;
        }
        put(s, x.k, x.v);
        // связка: вещи, которые 2024 год поменял вместе, меняют год вместе
        if (YEARS.includes(x.v ?? '')) for (const pair of TIED) if (pair.includes(x.k)) for (const k of pair) if (k !== x.k && mixOf(hero)[k] !== 'no') put(s, k, x.v);
      }
      const house = { ...rest, ...(Object.keys(rules).length ? { rules } : {}), ...(Object.keys(s.opt).length ? { opt: s.opt } : {}), ...(Object.keys(s.mix).length ? { mix: s.mix } : {}) };
      return Object.keys(house).length ? house : undefined;
    },
    now: (hero, k) => {
      const mix = mixOf(hero), kind = k.slice(0, k.indexOf(':')), id = k.slice(kind.length + 1);
      if (kind === 'rule') return k === INSP && rerolls(hero) ? NEXT : yearOf(hero, 'rule', id);
      if (kind !== 'book') {
        const r = index().kinds.get(kind)?.get(id), t = takes(mix, kind, id, bookOf(k));
        return t === false || (t === undefined && !!r?.opt && hero.house?.opt?.[r.opt] !== true) ? 'no' : versions(kind, id) ? yearOf(hero, kind, id) : 'yes';
      }
      const [book, part] = id.split('/');
      const say = new Set([...index().kinds].filter(([p]) => !part || p === part).flatMap(([p, m]) => [...m].filter(([x, r]) => bookOf(`${p}:${x}`) === book && r.opt !== 'swaps').map(([x]) => (tables.now(hero, `${p}:${x}`) === 'no' ? 'no' : 'yes'))));
      return say.size > 1 ? 'part' : say.has('no') ? 'no' : 'yes';
    },
    list: () => {
      /** @type {Record<string, Record<string, number>>} */
      const books = {};
      for (const [p, m] of index().kinds) for (const [x, r] of m) {
        const book = bookOf(`${p}:${x}`);
        if (book && r.opt !== 'swaps' && !r.archive) (books[book] ||= {})[p] = (books[book][p] || 0) + 1;
      }
      return { years: Object.entries(R24).flatMap(([kind, m]) => Object.keys(m).filter((id) => versions(kind, id)).map((id) => `${kind}:${id}`)), books };
    },
    items: (o = {}) => [...index().kinds].filter(([p]) => !o.kind || p === o.kind)
      .flatMap(([p, m]) => [...m].filter(([id, r]) => (!o.book || bookOf(`${p}:${id}`) === o.book) && r.opt !== 'swaps' && !r.archive).map(([id, r]) => itemOf(p, id, r))),
    item: (k) => { const i = k.indexOf(':'), r = recOf(k); return r && itemOf(k.slice(0, i), k.slice(i + 1), r); },
    refs: (k) => {
      if (!k.startsWith('rule:')) return [k];
      const x = R24.rule[k.slice(5)];
      return x ? [...Object.keys(x.text || {}).map((t) => (t.includes(':') ? t : `rule:${t}`)), ...Object.keys(x.basic || {}).map((a) => `basic:${a}`), ...Object.keys(x.cond || {}).map((c) => `cond:${c}`)] : [];
    },
    base: (hero) => hero.edition || BASE,
    ready: READY,
    years: (k) => { const i = k.indexOf(':'); return versions(k.slice(0, i), k.slice(i + 1)) ? YEARS : []; },
    said: (hero) => ({
      ...(hero.house?.opt?.tce ? { 'book:tce/cf': 'yes', 'book:tce/opt': 'yes' } : {}),
      ...(rerolls(hero) ? { [INSP]: NEXT } : {}),
      ...mixOf(hero),
    }),
    asked: (id) => index().choices.has(id),
  };
  return tables;
}
