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
// СМЕНА ОСНОВЫ у готового героя меняет общие правила и всё, что он возьмёт дальше; взятое остаётся того года, с каким он создан.
// Это не решения стола, а память о герое, и лежит она отдельно: house.kept {'cls:sorcerer': '2014', 'rule:origin': '2014'} (turn).
//
// Записи 2024 года — rules/2024/index.js: только отличия, правкой записи 2014, а чего в 2014 не было — целиком. Как добавить: rules/README.md.
// НОВАЯ ВЕЩЬ есть в наборе всегда: в основе 2014 она с меткой off, пока стол не взял её саму или её книгу ('yes'), — так взятое
// остаётся у героя, даже если стол передумал.
//
//   tableRules(hero)   набор правил (RulesBundle) этого стола
//   makeTables()       справочник столов: .of(hero) → собранные правила (makeRules), .set(hero, команда) → новый house …
//                      Он же лежит в каждом собранном наборе полем table: ядро берёт правила героя через tableOf (format/allow.js)

import { makeRules, collectChoices } from '../engine/format/check.js';
import { BASIC_ACTS } from '../engine/format/dict.js';
import { altId } from '../engine/format/kin.js';
import { creatures as beings14 } from './2014/creatures/index.js';
import { rules2014 } from './2014/index.js';
import { creatures, needs24, R24, SAME24, TIED } from './2024/index.js';
import { secondBeings } from './2024/beings/index.js';
import { BG_ASI, origins, RACE_ASI } from './2024/origin.js';
import { LISTS } from './2024/spells/lists.js';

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
/** Новое в главных книгах 2024 года берут отдельно от самих книг: «Книга игрока» у стола одна, а новое из неё — «phb24». @type {Record<string, string>} */
const NEWS = { phb: 'phb24', dmg: 'dmg24', mm: 'mm24' };
/** Существа, которых в 2014 году не было, и вторые версии прежних: в наборе есть всегда. Кого зовут, решает тот, кто зовёт (modern). */
const SECOND = secondBeings(beings14).map((r) => ({ ...r, year: NEXT }));
const BORN = [...Object.values(creatures).filter((r) => !r.by).map((r) => ({ ...r, year: NEXT })), ...SECOND.filter((r) => r.alt === true)];
/** Вторая версия стоит в списке сразу за первой: порядок в выборе тот же. @type {Map<string, any>} */
const twins = new Map(SECOND.filter((r) => r.alt !== true).map((r) => [r.alt, r]));

/** Запись с другим полем; поле то же — та же запись. @param {any} r @param {string} k @param {any} v */
const field = (r, k, v) => (v === r[k] ? r : { ...r, [k]: v });

/**
 * Призывает и превращает по правилам 2024 года — значит, и существа оттуда: названные поимённо меняются на свою вторую версию, а
 * выбор по виду получает метку alt (engine/format/kin.js). Ищем только там, где бывают призыв и облик.
 * @template T @param {T} x запись, умение или действие @returns {T}
 */
function modern(x) {
  const second = (/** @type {any} */ id) => (typeof id === 'string' ? (twins.has(id) ? altId(id) : id) : each(id, (/** @type {any} */ i) => second(i)));
  const from = (/** @type {any} */ f) => f && { ...f, alt: true, ...(f.only ? { only: second(f.only) } : {}) };
  /** @param {any} s */
  const call = (s) => {
    if (!s || typeof s !== 'object') return s;
    const o = { ...s };
    if (s.creature) o.creature = second(s.creature);
    if (s.from) o.from = from(s.from);
    for (const k of ['by', 'more']) if (Array.isArray(s[k])) o[k] = s[k].map(call);
    return o;
  };
  /** @param {any} r */
  const deep = (r) => {
    let o = r;
    for (const k of ['summon', 'form']) if (r[k] && typeof r[k] === 'object') o = field(o, k, call(r[k]));
    for (const k of ['acts', 'feats', 'choose']) if (Array.isArray(r[k])) o = field(o, k, each(r[k], (/** @type {any} */ y) => (y && typeof y === 'object' ? deep(y) : y)));
    if (r.eff?.acts) o = field(o, 'eff', deep(r.eff));
    if (r.from?.opts) o = field(o, 'from', field(r.from, 'opts', each(r.from.opts, deep)));
    if (r.from?.creatures) o = field(o, 'from', { ...o.from, creatures: from(r.from.creatures) });
    return o;
  };
  return deep(x);
}
/** Вещи, которых в 2014 году не было: записи целиком. В основе 2014 стоят с меткой off. @type {Record<string, {on: any[], off: any[]}>} */
const FRESH = Object.fromEntries(Object.keys(KINDS).map((kind) => {
  const on = Object.values(/** @type {any} */ (R24)[kind] || {}).filter((r) => typeof r === 'object').map((r) => modern({ .../** @type {any} */ (r), year: NEXT }));
  return [kind, { on, off: on.map((r) => ({ ...r, off: 'new' })) }];
}));
const freshIds = new Set(Object.entries(FRESH).flatMap(([kind, { on }]) => on.map((r) => `${kind}:${r.id}`)));
/** Книги 2024 года по порядку, как их показывать. */
const LATE = ['phb24', 'dmg24', 'mm24', 'frhof', 'efa', 'rhw', 'au'];
/** Книги, в которых всё новое: пока стол молчит, в основе 2014 их не берут. */
const freshBooks = new Set(Object.values(FRESH).flatMap(({ on }) => on.map((r) => NEWS[r.book] || r.book)));
/** Виды черт, для которых у героя 2014 года нет своего места (dict.FEAT_CATS), и слова об этом на карточке. */
const FIRST = new Set(['origin', 'mark', 'gift']);
const PLACE = 'Саму черту берут на обычном месте: там, где растут характеристики.';
/** Появилась ли вещь или книга только в 2024 году. @param {string} k ключ решения */
const isFresh = (k) => (k.startsWith('book:') ? freshBooks.has(k.slice(5).split('/')[0]) : freshIds.has(k));

/** Разделы книги: те же виды и ещё умения, которые она добавила к чужим классам. */
const PARTS = [...Object.keys(KINDS), 'cf'];

/** @typedef {Record<string, string>} Mix исключения из основы: ключ → '2014' | '2024' | 'yes' | 'no' */
/** @typedef {{edition?: string, house?: any}} Who герой или черновик создания */

/** @param {Who} hero @returns {Mix} */
const mixOf = (hero) => hero.house?.mix || {};
/** Что у героя осталось от прежней основы: ключ → год. @param {Who} hero @returns {Mix} */
const keptOf = (hero) => hero.house?.kept || {};
/** Год, о котором сказано у самой вещи: решение стола или память о прежней основе. @param {Who} hero @param {string} k */
const saidYear = (hero, k) => [mixOf(hero)[k], keptOf(hero)[k]].find((y) => YEARS.includes(y));

/** По чему узнать, что это тот же стол: порядок, в котором решения принимали, не важен. @param {Who} hero @returns {string} */
export const tableKey = (hero) => [hero.edition || BASE, ...[mixOf(hero), keptOf(hero)].map((m) => Object.entries(m).map(([k, v]) => `${k}=${v}`).sort().join('|'))].join('|');

/**
 * Берёт ли стол вещь: самое частное решение из тех, что приняты. undefined — о ней никто не говорил.
 * @param {Mix} mix @param {string} kind @param {string} id @param {string} [book] @returns {boolean | undefined}
 */
function takes(mix, kind, id, book) {
  const v = mix[`${kind}:${id}`] ?? (book && (mix[`book:${book}/${kind}`] ?? mix[`book:${book}`]));
  return v ? v !== 'no' : undefined;
}
/** То же с основой: нового в основе 2014 нет, пока стол его не взял. @param {Who} hero @param {string} kind @param {string} id @param {string} [book] */
const takesAt = (hero, kind, id, book) => takes(mixOf(hero), kind, id, book) ?? (freshIds.has(`${kind}:${id}`) && (hero.edition || BASE) === BASE ? false : undefined);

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
const bookFor = (b, kind, r, own) => ((kind === 'opt' && bornIn(b, r.id)) || (own && own.book === r.book) ? undefined : freshIds.has(`${kind}:${r.id}`) ? NEWS[r.book] || r.book : r.book);

/** Общее правило, которое задаёт год всем вещам этого вида (вещи — rule:items). @type {Map<string, string>} */
const OVER = new Map(Object.entries(R24.rule).flatMap(([id, x]) => (x.years ? [[x.years, `rule:${id}`]] : [])));

/** Какого года вещь: своё решение, затем общее о её виде, иначе основа; второй версии нет — всегда первая. @param {Who} hero @param {string} kind @param {string} id */
function yearOf(hero, kind, id) {
  if (kind === 'rule' && Object.hasOwn(R24.rule, id) && !asked24(id)) return hero.edition || BASE; // мелочь идёт за основой
  if (!versions(kind, id)) return BASE;
  return saidYear(hero, `${kind}:${id}`) ?? yearsBase(hero.edition, mixOf(hero), kind);
}
/** Год вещи, о которой самой не решали. @param {string | undefined} edition @param {Mix} mix @param {string} kind */
const yearsBase = (edition, mix, kind) => mix[OVER.get(kind) || ''] ?? edition ?? BASE;
/** Общие правила, о которых стол решает: мелкие (small) идут за основой, и строки на экране у них нет. @param {string} id */
const asked24 = (id) => Object.hasOwn(R24.rule, id) && !R24.rule[id].small;
/** Есть ли у вещи две версии на выбор. @param {string} kind @param {string} id */
const versions = (kind, id) => (kind === 'rule' ? asked24(id) : Object.hasOwn(/** @type {any} */ (R24)[kind] || {}, id) && !freshIds.has(`${kind}:${id}`));

/**
 * Вещь глазами основы 2024: прежняя вещь, напечатанная в новой книге заново, — уже её вещь (страница, уровень черты, без согласия
 * на дополнение). Решение о годе у неё не бывает: она не изменилась.
 * @param {Who} hero @param {string} kind @param {any} r
 */
const moved = (hero, kind, r) => ((hero.edition || BASE) === NEXT && SAME24[kind]?.[r.id] ? SAME24[kind][r.id](r) : r);
/** Запись, какой её видит основа 2024: своя версия, перепечатанная или прежняя. @param {string} kind @param {any} r */
const late = (kind, r) => (versions(kind, r.id) ? /** @type {any} */ (R24)[kind][r.id](r, NEXT) : moved({ edition: NEXT }, kind, r));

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
  return { ...rest, ...(yes.length ? { lists: [...(s.lists || []), ...yes] } : {}), ...(no.length ? { listsWas: [...(s.listsWas || []), ...no] } : {}), ...(wait.length ? { listsOpt: wait } : {}) };
}

/**
 * Какого года список, по которому это заклинание достаётся классу. Память о прежней основе бывает и у заклинания с одной версией: его
 * взяли, когда оно было в списке. @param {Who} hero @param {string} id заклинание @param {string} cls
 */
const listYear = (hero, id, cls) => (versions('spell', id) ? saidYear(hero, `spell:${id}`) : keptOf(hero)[`spell:${id}`])
  ?? (versions('cls', cls) ? saidYear(hero, `cls:${cls}`) : undefined) ?? hero.edition ?? BASE;

/**
 * Чьё заклинание: списки классов 2024 года другие, и у того, что играется по-прежнему, тоже. Решено о самом заклинании — список того
 * же года; нет — года класса; нет — основы. Чего в списке больше нет, класс помнит (listsWas): взятое раньше остаётся верным.
 * @param {Who} hero @param {any} s
 */
function lists24(hero, s) {
  const next = LISTS[s.id];
  if (!next) return s;
  const was = s.lists || [], opt = s.listsOpt || [];
  const moved = [...new Set([...was, ...opt, ...next])].filter((l) => listYear(hero, s.id, l) === NEXT);
  if (!moved.length) return s;
  const { lists: _l, listsOpt: _o, ...rest } = s;
  const stay = (/** @type {string[]} */ l) => l.filter((x) => !moved.includes(x));
  const gone = moved.filter((l) => !next.includes(l)), wait = stay(opt);
  return { ...rest, lists: [...stay(was), ...next.filter((l) => moved.includes(l))].sort(), ...(wait.length ? { listsOpt: wait } : {}), ...(gone.length ? { listsWas: gone } : {}) };
}

/**
 * Подкласс другого года, чем класс: первые умения приходят тогда, когда этот класс берёт подкласс, и всё, что подкласс давал раньше, — тогда
 * же. Домен 2014 года даёт умения на 1 и 2 уровне, у жреца 2024 года они оба приходят на 3; школа магии 2024 года у волшебника 2014 — на 2.
 * @param {any} s @param {any} cls
 */
function atClass(s, cls) {
  const at = cls?.sub.at, own = Object.keys(s.levels).map(Number).sort((a, b) => a - b);
  const moved = own[0] > at ? [own[0]] : own.filter((l) => l < at);
  if (!cls || !moved.length) return s;
  /** @type {Record<string, string[]>} */
  const levels = {};
  for (const l of own) { const to = moved.includes(l) ? at : l; levels[to] = [...(levels[to] || []), ...s.levels[l]]; }
  const ids = new Set(levels[at]), edge = Math.max(at, ...moved);
  // сколько выбирают на уровнях, которые пришли вместе
  const feats = each(s.feats, (/** @type {any} */ f) => (!ids.has(f.id) ? f : field(f, 'choose', each(f.choose, (/** @type {any} */ c) => {
    const early = typeof c.count === 'object' ? Object.entries(c.count).filter(([l]) => Number(l) !== at && Number(l) <= edge) : [];
    if (!early.length) return c;
    const count = { ...c.count };
    for (const [l, n] of early) { delete count[l]; count[at] = (count[at] || 0) + Number(n); }
    return { ...c, count };
  }))));
  return { ...s, levels, feats };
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
 * «Эпический дар» (19 уровень у классов 2024 года): черта, как на 4 уровне, только можно взять и дар. Выбор ТОТ ЖЕ, что у «Увеличения
 * характеристик»: ответ остаётся верным, когда классу меняют год. @param {any} asi
 */
const epic = (asi) => ({
  id: 'epic-boon', n: 'Эпический дар', en: 'Epic Boon', book: 'phb', srd: true, year: NEXT, choose: asi.choose,
  text: {
    s: 'Эпический дар или другая черта, для которой вы подходите.',
    f: 'На 19 уровне вы берёте эпический дар: черту, которая раньше недоступна никому. Он даёт +1 к характеристике, и поднять её можно даже до 30, и ещё одно сильное умение.\nВместо дара можно взять и любую другую черту, для которой вы подходите, или +2 к характеристикам.',
  },
});

/**
 * Черты происхождения: их даёт предыстория. За столом 2014 года черты те же, только записаны по-старому, без вида: узнаём по записи
 * 2024 года. @type {Set<string> | undefined}
 */
let firstFeats;
const isFirst = (/** @type {any} */ f) => {
  firstFeats ||= new Set([...rules2014().feats, ...FRESH.feat.on].filter((/** @type {any} */ x) => late('feat', x).cat === 'origin').map((/** @type {any} */ x) => x.id));
  return firstFeats.has(f.id);
};
/** Последнее в сборке: основа и чьи в ней прибавки. @param {any} b набор @param {string} base */
function finish(b, base) {
  b.edition = base;
  origins(b, NEXT, isFirst);
  return b;
}

/**
 * Набор правил этого стола. Без исключений — точно rules2014(), а за ним новое из 2024 года с меткой off.
 * @param {Who} [hero] @returns {any}
 */
export function tableRules(hero = {}) {
  /** @type {any} */
  const b = rules2014();
  const mix = mixOf(hero), base = hero.edition || BASE;
  const plain = base === BASE && !Object.keys(mix).length && !Object.keys(keptOf(hero)).length;
  for (const [kind, list] of Object.entries(KINDS)) if (FRESH[kind].on.length) b[list] = [...b[list], ...FRESH[kind][plain ? 'off' : 'on']];
  b.creatures = [...b.creatures.flatMap((/** @type {any} */ c) => (twins.has(c.id) ? [c, twins.get(c.id)] : [c])), ...BORN];
  if (plain) return finish(b, base);
  for (const [kind, list] of Object.entries(KINDS)) {
    b[list] = each(b[list], (/** @type {any} */ r) => {
      const take = takesAt(hero, kind, r.id, bookFor(b, kind, base === NEXT ? late(kind, r) : r));
      const own = yearOf(hero, kind, r.id) === NEXT ? { .../** @type {any} */ (R24)[kind][r.id](r, base), year: NEXT } : moved(hero, kind, r);
      const x = inside(mix, ruled(own, take, 'new'));
      return kind === 'race' ? race(mix, x) : x;
    });
  }
  b.forms = { ...b.forms, needs: Object.fromEntries(Object.entries(b.forms.needs).map(([k, l]) => [k, [...l, ...(needs24[k] || [])]])) };
  // черту, которую в 2024 году даёт предыстория, стол 2014 года берёт обычным местом черты: карточка говорит об этом сама
  if (base === BASE) b.feats = each(b.feats, (/** @type {any} */ f) => (f.year === NEXT && FIRST.has(f.cat) ? { ...f, text: { ...f.text, f: `${f.text.f}\n${PLACE}` } } : f));
  // Существа того же года, что и призвавший. У чего одна версия (заклинания и вещи прочих книг) — года основы, у подкласса — года класса
  for (const [kind, list] of Object.entries(KINDS)) {
    const late = (/** @type {any} */ r) => !!r.year || (!versions(kind, r.id) && !['cls', 'sub'].includes(kind) && base === NEXT);
    b[list] = each(b[list], (/** @type {any} */ r) => (late(r) ? modern(r) : r));
  }
  const classes = new Map(b.classes.map((/** @type {any} */ c) => [c.id, c]));
  b.subclasses = each(b.subclasses, (/** @type {any} */ s) => {
    const at = classes.get(s.cls);
    return s.year || at?.year ? atClass(at?.year ? modern(s) : s, at) : s;
  });
  b.spells = each(b.spells, (/** @type {any} */ s) => lists(mix, lists24(hero, s), classes));
  // дух, которого зовёт ровно одно заклинание: того же года, что и оно
  b.creatures = each(b.creatures, (/** @type {any} */ c) => {
    const x = creatures[c.id];
    if (!x?.by) return c;
    const [kind, ...id] = x.by.split(':');
    return yearOf(hero, kind, id.join(':')) === NEXT ? { ...x.edit(c), year: NEXT } : c;
  });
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
  b.common = [...b.common, epic(b.common.find((/** @type {any} */ f) => f.id === 'asi'))];
  return finish(b, base);
}

/** Сколько собранных столов держать: свой, стол друга по партии и тот, что примеряют в «Правилах стола». */
const KEEP = 4;

/** Справочник столов: собирает набор один раз на каждый стол. @param {number} [keep] сколько собранных держать @returns {import('../engine/format/allow.js').Tables} */
export function makeTables(keep = KEEP) {
  /** @type {Map<string, any>} */
  const sets = new Map();
  /** @type {{kinds: Map<string, Map<string, any>>, spellLists: Map<string, string[]>, choices: Set<string>, homes: Map<string, string | undefined>, now: Map<string, {r: any, book: string | undefined}>, owners: Map<string, {by: string, of: string, from: string, ch: string}>, pres: Map<string, any[]>} | null} */
  let all = null;
  /** Всё, о чём можно решать: вещи по видам (и умения внутри них), книги, которым они подчиняются, вопросы обеих версий. */
  const index = () => {
    if (all) return all;
    const b = rules2014();
    /** @type {Map<string, Map<string, any>>} */
    const kinds = new Map(PARTS.map((k) => [k, new Map()]));
    /** @type {Set<string>} */
    const choices = new Set();
    /** Из чьих списков выбирают заклинания: вопрос → классы. @type {Map<string, string[]>} */
    const spellLists = new Map();
    /** @type {Map<string, string | undefined>} */
    const homes = new Map();
    const add = (/** @type {string} */ kind, /** @type {string} */ id, /** @type {any} */ r, /** @type {string | undefined} */ book) => { kinds.get(kind)?.set(id, r); homes.set(`${kind}:${id}`, book); };
    /** @type {Map<string, {by: string, of: string, from: string, ch: string}>} */
    const owners = new Map();
    /** Вещи, которые в основе 2024 живут в другой книге или больше не ждут согласия. @type {Map<string, {r: any, book: string | undefined}>} */
    const now = new Map();
    for (const [kind, list] of Object.entries(KINDS)) for (const r of [...b[list], ...FRESH[kind].on]) {
      add(kind, r.id, r, bookFor(b, kind, r));
      const x = late(kind, r);
      if (x.book !== r.book || x.opt !== r.opt) now.set(`${kind}:${r.id}`, { r: x, book: bookFor(b, kind, x) });
      if (kind === 'race') for (const s of r.subs || []) add(kind, `${r.id}/${s.id}`, s, bookFor(b, kind, s, r));
      const deep = (/** @type {any} */ f) => { for (const c of f.choose || []) for (const o of c.from?.opts || []) { put(o, c); deep(o); } };
      const put = (/** @type {any} */ f, /** @type {any} */ c = {}) => { if (!added(f, r)) return; add('cf', `${r.id}:${f.id}`, f, f.book); owners.set(`${r.id}:${f.id}`, { by: r.n, of: kind, from: c.n || '', ch: c.id || '' }); };
      for (const own of [r, ...(r.subs || [])]) { deep(own); for (const f of Array.isArray(own.feats) ? own.feats : []) { put(f); deep(f); } }
    }
    const both = [b, tableRules({ edition: NEXT })];
    /** @type {Map<string, any[]>} */
    // черта, перепечатанная в новой книге, тоже просит другого: у неё появился уровень
    const pres = new Map([...new Set([...Object.keys(R24.feat), ...Object.keys(SAME24.feat || {})])].filter((id) => b.feats.some((/** @type {any} */ f) => f.id === id)).map((id) => [id, both.map((s) => s.feats.find((/** @type {any} */ f) => f.id === id)?.pre)]));
    for (const set of both) {
      for (const [id, x] of collectChoices(set).map) { choices.add(id); if (x.c.from?.spells?.lists) spellLists.set(id, x.c.from.spells.lists); }
      for (const f of set.feats) if (f.asi) choices.add(`plus:${f.id}`);
      // прибавки создания: умение расы или предыстории с asi, ответ лежит под его id
      for (const r of [...set.races, ...set.races.flatMap((/** @type {any} */ x) => x.subs || []), ...set.backgrounds]) for (const f of r.feats || []) if (f.asi) choices.add(f.id);
    }
    for (const id of [BG_ASI, RACE_ASI, 'race-lang']) choices.add(id);
    return (all = { kinds, choices, spellLists, homes, now, owners, pres });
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
    if (sets.size > keep) sets.delete(/** @type {string} */ (sets.keys().next().value));
    return r;
  };

  /** @param {string} k @param {string} v @returns {boolean} */
  const can = (k, v) => {
    const [kind, ...more] = k.split(':'), id = more.join(':');
    if (k === 'base') return YEARS.includes(v);
    if (kind === 'rule') return versions('rule', id) && YEARS.includes(v);
    if (kind === 'book') {
      const [book, part] = id.split('/');
      return ['yes', 'no'].includes(v) && [...index().kinds].some(([p, m]) => (!part || p === part) && [...m.keys()].some((x) => bookOf(`${p}:${x}`) === book));
    }
    const r = index().kinds.get(kind)?.get(id);
    return !!r && r.opt !== 'swaps' && (YEARS.includes(v) ? versions(kind, id) || (v === NEXT && isFresh(k)) : ['yes', 'no'].includes(v));
  };

  /** Вещь глазами стола: ключ, имя, к чему относится. @param {string} kind @param {string} id @param {any} r @returns {import('../engine/format/allow.js').TableItem} */
  const itemOf = (kind, id, r) => ({
    k: `${kind}:${id}`, kind, id, n: r.n, ...(bookOf(`${kind}:${id}`) ? { book: bookOf(`${kind}:${id}`) } : {}), ...(typeof r.cls === 'string' ? { cls: r.cls } : {}),
    ...(kind === 'spell' ? { lvl: r.lvl } : {}), ...(r.grp ? { grp: r.grp } : {}), ...(kind === 'cf' ? index().owners.get(id) : {}),
    ...(kind === 'race' && id.includes('/') ? { by: index().kinds.get('race')?.get(id.split('/')[0])?.n } : {}),
  });

  /** Запись по ключу исключения. @param {string} k */
  const recOf = (k) => { const i = k.indexOf(':'); return index().kinds.get(k.slice(0, i))?.get(k.slice(i + 1)); };
  /** Книга вещи: ей подчиняется вещь, если о ней самой не сказано. В основе 2024 перепечатанное — уже в новой книге. @param {string} k @param {string} [edition] основа стола @returns {string | undefined} */
  const bookOf = (k, edition) => ((edition === NEXT && index().now.get(k)) || { book: index().homes.get(k) }).book;
  /** Какого согласия вещь ждёт за этим столом. @param {string} k @param {any} r @param {string} [edition] */
  const optAt = (k, r, edition) => ((edition === NEXT && index().now.get(k)?.r) || r)?.opt;
  /** Есть ли в книге (в её разделе) необязательное: без согласия стола оно не действует. @param {string} book @param {string | undefined} part @param {string} [edition] */
  const asks = (book, part, edition) => [...index().kinds].some(([p, m]) => (!part || p === part) && [...m].some(([x, r]) => bookOf(`${p}:${x}`, edition) === book && optAt(`${p}:${x}`, r, edition) === 'tce'));

  /** Одно решение стола. @param {{edition?: string, kept: Mix, mix: Mix, opt: Record<string, boolean>}} s @param {string} k @param {string | undefined} v */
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
        if (part ? x.startsWith(`${part}:`) && bookOf(x, s.edition) === book : x.startsWith(`${k}/`) || bookOf(x, s.edition) === book) if (!YEARS.includes(mix[x])) delete mix[x];
      }
      // замены при росте — часть тех же умений «Котла Таши»; раздел «как в книге» — как решено о книге
      if (book === 'tce' && (!part || part === 'cf')) { if ((v ?? (part && mix['book:tce'])) === 'yes') opt.swaps = true; else delete opt.swaps; }
    }
    delete mix[k];
    // год всего вида решён позже, чем год отдельных вещей: те решения больше не действуют
    for (const [of, rule] of OVER) if (rule === k) for (const x of Object.keys(mix)) if (x.startsWith(`${of}:`) && YEARS.includes(mix[x])) delete mix[x];
    if (v === undefined) return;
    if (isFresh(k) && v === NEXT) v = 'yes'; // версия у неё одна: взять из 2024 — просто взять
    // решение, которое и так действует (основа, книга), исключением не записываем: меньше исключений — тот же набор
    const [book, part] = kind === 'book' ? k.slice(5).split('/') : [bookOf(k, s.edition)];
    const over = (kind === 'book' ? (part ? mix[`book:${book}`] : undefined) : book && (mix[`book:${book}/${kind}`] ?? mix[`book:${book}`]))
      || (isFresh(k) && (s.edition || BASE) === BASE ? 'no' : undefined);
    if (YEARS.includes(v) ? v === (s.kept[k] ?? yearsBase(s.edition, mix, kind)) && over !== 'no' : v === over) return;
    if (v === 'yes' && !over && (kind === 'book' ? !asks(book || '', part, s.edition) : optAt(k, recOf(k), s.edition) !== 'tce')) return;
    mix[k] = v;
  };

  /** Что герой уже взял и у чего две версии: ключи. Ответы на выборы обходим целиком: черта и вариант лежат в них своим id. @param {any} hero @returns {string[]} */
  const taken = (hero) => {
    const b = hero.build;
    if (!b) return [];
    /** @type {Set<string>} */
    const keys = new Set();
    const add = (/** @type {string} */ kind, /** @type {any} */ id) => { if (typeof id === 'string' && versions(kind, id)) keys.add(`${kind}:${id}`); };
    const deep = (/** @type {any} */ x) => { if (typeof x === 'string') { add('feat', x); add('opt', x); } else if (x && typeof x === 'object') Object.values(x).forEach(deep); };
    add('race', b.race);
    add('bg', b.bg);
    for (const e of b.lv || []) { add('cls', e.cls); add('sub', e.sub); deep(e.picks); }
    for (const g of b.gain || []) { add('feat', g.kind === 'feat' ? g.id : undefined); deep(g.picks); }
    deep(b.picks);
    // черты одной связки — про одно и то же: остаются вместе
    for (const pair of TIED) if (pair.some((k) => keys.has(k))) for (const k of pair) if (!k.startsWith('rule:')) keys.add(k);
    return [...keys, 'rule:origin'];
  };

  /**
   * Взятые заклинания, которых в списке класса на новой основе больше нет: они помнят год, когда были в нём.
   * @param {any} hero @param {Who} next он же на новой основе @returns {Mix}
   */
  const keptSpells = (hero, next) => {
    /** @type {Mix} */
    const out = {};
    const has = (/** @type {Who} */ h, /** @type {any} */ s, /** @type {string} */ l) => (listYear(h, s.id, l) === NEXT ? LISTS[s.id] : [...(s.lists || []), ...(s.listsOpt || [])]).includes(l);
    const look = (/** @type {string} */ ch, /** @type {any} */ v) => {
      const from = index().spellLists.get(ch);
      if (from) for (const id of [v].flat()) {
        const s = Object.hasOwn(LISTS, id) && index().kinds.get('spell')?.get(id);
        if (!s || from.some((l) => has(next, s, l))) continue;
        const l = from.find((x) => has(hero, s, x));
        if (l) out[`spell:${id}`] = listYear(hero, id, l);
      }
    };
    const b = hero.build;
    for (const e of [b, ...(b?.lv || []), ...(b?.gain || [])]) {
      for (const [ch, v] of Object.entries(e?.picks || {})) look(ch, v);
      for (const x of e?.swap || []) look(x.c, x.in);
    }
    return out;
  };

  /** Тот же герой на другой основе: взятое помнит свой год, решения стола записаны заново, какие ещё что-то меняют. @param {any} hero @param {string} year */
  const rebase = (hero, year) => {
    const { mix, kept: _k, rules: r0, ...rest } = hero.house || {};
    const kept = Object.fromEntries(taken(hero).map((k) => [k, yearOf(hero, k.slice(0, k.indexOf(':')), k.slice(k.indexOf(':') + 1))]).filter(([, y]) => y !== year));
    Object.assign(kept, keptSpells(hero, { edition: year, house: { ...hero.house, kept } }));
    const s = { edition: year, kept, mix: /** @type {Mix} */ ({}), opt: { ...(rest.opt || {}) } };
    // сначала общие решения: они снимают частные, принятые раньше
    const rank = (/** @type {string} */ k) => (k.startsWith('rule:') ? 0 : !k.startsWith('book:') ? 3 : k.includes('/') ? 2 : 1);
    for (const [k, v] of Object.entries(mix || {}).sort((a, b) => rank(a[0]) - rank(b[0]))) put(s, k, v);
    const { insp_any, ...rules } = r0 || {};
    if (insp_any && year === BASE) Object.assign(rules, { insp_any });
    const { opt: _o, ...more } = rest;
    return { edition: year, house: housed(more, { rules, opt: s.opt, mix: s.mix, kept }) };
  };
  /** Поле house без пустых частей. @param {any} rest @param {Record<string, any>} parts */
  const housed = (rest, parts) => {
    const house = { ...rest, ...Object.fromEntries(Object.entries(parts).filter(([, v]) => Object.keys(v).length)) };
    return Object.keys(house).length ? house : undefined;
  };

  /** @type {import('../engine/format/allow.js').Tables} */
  const tables = {
    of,
    can,
    set: (hero, cmd) => {
      const { mix: m0, opt: o0, rules: r0, ...rest } = hero.house || {};
      const rules = { ...(r0 || {}) };
      const s = { edition: hero.edition, kept: keptOf(hero), mix: { ...(m0 || {}) }, opt: { ...(o0 || {}) } };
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
      return housed(rest, { rules, opt: s.opt, mix: s.mix });
    },
    turn: (hero, cmd) => {
      const list = /** @type {any[]} */ (cmd.list || [cmd]), year = list.find((x) => x.k === 'base')?.v, more = list.filter((x) => x.k !== 'base');
      const next = year && year !== (hero.edition || BASE) ? rebase(hero, year) : { edition: hero.edition, house: hero.house };
      return more.length ? { ...next, house: tables.set({ ...hero, ...next }, { list: more }) } : next;
    },
    kept: (hero) => keptOf(hero),
    keeps: (k, v) => YEARS.includes(v) && (tables.years(k).length > 0 || (k.startsWith('spell:') && Object.hasOwn(LISTS, k.slice(6)))),
    now: (hero, k) => {
      const mix = mixOf(hero), kind = k.slice(0, k.indexOf(':')), id = k.slice(kind.length + 1);
      if (kind === 'rule') return k === INSP && rerolls(hero) ? NEXT : yearOf(hero, 'rule', id);
      if (kind !== 'book') {
        const opt = optAt(k, index().kinds.get(kind)?.get(id), hero.edition), t = takesAt(hero, kind, id, bookOf(k, hero.edition));
        return t === false || (t === undefined && !!opt && hero.house?.opt?.[opt] !== true) ? 'no' : versions(kind, id) ? yearOf(hero, kind, id) : 'yes';
      }
      const [book, part] = id.split('/');
      const say = new Set([...index().kinds].filter(([p]) => !part || p === part).flatMap(([p, m]) => [...m].filter(([x, r]) => bookOf(`${p}:${x}`, hero.edition) === book && r.opt !== 'swaps').map(([x]) => (tables.now(hero, `${p}:${x}`) === 'no' ? 'no' : 'yes'))));
      return say.size > 1 ? 'part' : say.has('no') ? 'no' : 'yes';
    },
    list: () => {
      /** @type {Record<string, Record<string, number>>} */
      const books = {};
      for (const [p, m] of index().kinds) for (const [x, r] of m) {
        const book = bookOf(`${p}:${x}`);
        if (book && r.opt !== 'swaps' && !r.archive) (books[book] ||= {})[p] = (books[book][p] || 0) + 1;
      }
      return { years: Object.entries(R24).flatMap(([kind, m]) => Object.keys(m).filter((id) => versions(kind, id)).map((id) => `${kind}:${id}`)), fresh: [...freshIds], next: { n: NEXT, books: LATE.filter((b) => books[b]) }, books };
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
    pres: (id) => index().pres.get(id) || [],
  };
  return tables;
}
