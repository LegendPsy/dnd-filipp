// @ts-check
// РОБОТ СМЕСЕЙ («Правила стола», часть Ф4): сам собирает столы из правил двух годов и разных книг, сажает за них героев и играет.
// Ловит то, что по одной вещи не видно: у вещи не тот год, «Не берём» всё равно предлагают, смена правил портит героя.
//
//   node tools/mix-walk.js                 полный обход: 2014, каждая тема 2024, все темы, каждая книга «Не берём», 200 случайных столов
//   node tools/mix-walk.js --quick         быстрый (пара минут на четырёх ядрах): он же идёт в каждой проверке (tests/rules/mix-walk.test.js)
//   node tools/mix-walk.js --random 50 --seed 7     сколько случайных столов и от какого числа их считать
//   node tools/mix-walk.js --only feat:lucky=2024,book:tce=no [--sub wild-magic]   один стол, все подклассы (или один): разобрать находку
//        «всё из 2024» — --only all; основа 2024 — --base 2024 (--only '' — без исключений); прежнее согласие на Ташу — --opt tce
//   node tools/mix-walk.js --feats [id,id]           каждую черту 2024 года берёт герой, которому она подходит: игра, смена правил
//   node tools/mix-walk.js --part 2/4      четверть работы (без этого ключа работа сама делится по ядрам процессора)
//
// Что проверяется на каждом столе:
//  1. Набор: у каждой вещи тот год и то «берём / не берём», которые следуют из решений (считает свой счёт ruleOf, а не сборщик);
//     чего решения не касаются, то слово в слово прежнее.
//  2. Герой собран и выращен за этим столом случайными ответами: ничего из «Не берём» не предложено, тупиков нет.
//  3. Игра: каждое умение и заклинание нажаты, раунды и отдых прошли; после каждого дела герой верен (checkHero), в листе нет
//     дыр вместо чисел, запасов не больше предела.
//  4. Смена правил у готового героя, и свежего, и с потраченными запасами и действующими эффектами: взятое не пропало, «Отменить»
//     вернуло всё, дорога туда и обратно вернула тот же лист. Смена основы — то же самое: взятое помнит свой год.
//  5. Тема 2024 не задевает листы тех, у кого этой вещи нет.
//
// Тем и книг робот не знает: берёт их у справочника столов (list). Новая запись в rules/2024/ попадает в обход сама.
// Всё случайное идёт от числа (seed), поэтому находка повторяется той же командой.
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { rules2014 } from '../rules/2014/index.js';
import { quick as advice } from '../rules/2014/create/quick.js';
import { KINDS, makeTables, tableRules } from '../rules/table.js';
import { rule as RULE24 } from '../rules/2024/rule.js';
import { creator } from '../engine/create/create.js';
import { lateAnswer, tableAsks, tableLeveler } from '../engine/create/levelup.js';
import { COMMANDS } from '../engine/format/dict.js';
import { checkHero } from '../engine/format/hero.js';
import { apply } from '../engine/core/apply.js';
import { derive } from '../engine/core/derive.js';
import { journal, play as step } from '../engine/core/journal.js';
import { offers, moments, AROUND } from '../engine/core/offers.js';

/** @typedef {any} Any */
/** @typedef {{k: string, v?: string}} Say одно решение стола */
/** @typedef {{n: string, list: Say[], opt?: Record<string, boolean>, base?: string, whole?: 'all'|'subs'}} Table стол: имя, решения по порядку, основа; whole — за ним сидят все подклассы (all — на всех уровнях) */
/** @typedef {{edition?: string, house?: Any}} Desk чем стол записан у героя */
/** @typedef {{what: string, table: string, hero: string, n: number}} Found находка: что, где впервые, сколько раз */

/** Один герой робота сидит за десятком столов по очереди: столько и держим собранными, иначе набор собирался бы заново на каждом деле. */
export const T = makeTables(16);
const PLAIN = T.of({}), BUNDLE = rules2014();
const J = (/** @type {Any} */ v) => JSON.stringify(v);
/** Уровни, на которых играют. */
const LEVELS = [1, 3, 5, 11, 20];
const YEARS = ['2014', '2024'];

/** Случайность от числа: тот же seed — те же столы и герои. @param {number} seed */
function dice(seed) {
  let a = (seed * 2654435761) >>> 0;
  const next = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const int = (/** @type {number} */ n) => Math.floor(next() * n);
  return { next, int, one: (/** @type {Any[]} */ l) => l[int(l.length)], mix: (/** @type {Any[]} */ l) => l.map((x) => [next(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]) };
}
/** @typedef {ReturnType<typeof dice>} Dice */
/** Число из слов: у каждого героя свои ответы, но всегда одни и те же. @param {string} s */
const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7) >>> 0;

// ————— столы —————

const LIST = T.list(), TOPICS = [...LIST.years, ...LIST.fresh], FRESH = new Set(LIST.fresh), BOOKS = Object.keys(LIST.books);
/** Стол из решений. Решения принимают по одному, как игрок. @param {Table} t @returns {Desk & {house: Any}} */
function deskOf(t) {
  /** @type {Any} */
  let desk = { edition: t.base || '2014', house: { opt: { feats: true, ...t.opt } } };
  for (const x of t.list) { const y = T.turn(desk, x); desk = { edition: y.edition || '2014', house: y.house || {} }; }
  return desk;
}
const baseOf = (/** @type {Desk} */ x) => x.edition || '2014';
const all24 = TOPICS.map((k) => ({ k, v: '2024' })), all14 = LIST.years.map((k) => ({ k, v: '2014' }));
/**
 * Заклинаний, черт и вещей 2024 года сотни, и каждая живёт сама по себе: за один стол их садится по дюжине. Остальное — по одному.
 * @returns {Table[]}
 */
const alone = () => {
  const crowd = /** @type {const} */ ([['spell:', 'заклинания'], ['feat:', 'черты'], ['item:', 'вещи']]);
  const one = TOPICS.filter((k) => !crowd.some(([p]) => k.startsWith(p)));
  return [...one.map((k) => ({ n: `${k} из 2024`, list: [{ k, v: '2024' }] })),
    ...crowd.flatMap(([p, n]) => {
      const many = TOPICS.filter((k) => k.startsWith(p)), packs = Math.ceil(many.length / 12);
      return Array.from({ length: packs }, (_, i) => ({ n: `${n} из 2024, ${i + 1}`, list: many.filter((__, j) => j % packs === i).map((k) => ({ k, v: '2024' })) }));
    })];
};
/** Столы полного обхода, кроме случайных. @returns {Table[]} */
const named = () => [
  { n: 'всё 2014', list: [], whole: 'all' },
  { n: 'всё 2014 и согласие на Ташу', list: [], opt: { tce: true, swaps: true }, whole: 'subs' },
  { n: 'всё из 2024', list: all24, whole: 'all' },
  { n: 'основа 2024', base: '2024', list: [], whole: 'all' },
  { n: 'основа 2024, всё из 2014', base: '2024', list: all14 },
  { n: 'основа 2024, прибавки от расы', base: '2024', list: [{ k: 'rule:origin', v: '2014' }] },
  ...alone(),
  { n: 'Таша целиком', list: [{ k: 'book:tce', v: 'yes' }] },
  ...Object.keys(LIST.books.tce).flatMap((p) => [{ n: `book:tce/${p} берём`, list: [{ k: `book:tce/${p}`, v: 'yes' }] }, { n: `book:tce/${p} не берём`, list: [{ k: `book:tce/${p}`, v: 'no' }] }]),
  // без Книги игрока не собрать героя (в ней сами классы): её берут разделами, среди случайных
  ...BOOKS.filter((b) => b !== 'phb').map((b) => (T.now({}, `book:${b}`) === 'no' ? { n: `книга ${b} берём`, list: [{ k: `book:${b}`, v: 'yes' }] } : { n: `книга ${b} не берём`, list: [{ k: `book:${b}`, v: 'no' }] })),
];

/** Все вещи, о которых можно решать, по видам. */
const THINGS = Object.fromEntries(Object.entries(KINDS).map(([kind, list]) => [kind, [.../** @type {Any} */ (PLAIN)[list].keys()].filter((id) => T.can(`${kind}:${id}`, 'no'))]));
/** Умения внутри классов, подклассов, рас, о которых решают отдельно (ключ cf). */
const INNER = BUNDLE.classes.concat(BUNDLE.subclasses, BUNDLE.races, BUNDLE.backgrounds)
  .flatMap((/** @type {Any} */ r) => (Array.isArray(r.feats) ? r.feats : []).map((/** @type {Any} */ f) => `cf:${r.id}:${f.id}`)).filter((/** @type {string} */ k) => T.can(k, 'no'));

/** Случайный стол: от одного до двенадцати решений подряд. @param {number} seed @returns {Table} */
export function randomTable(seed) {
  const d = dice(seed), n = 1 + d.int(12);
  /** @type {Say[]} */
  const list = [];
  for (let i = 0; i < n; i++) {
    const x = d.next();
    if (x < 0.45) list.push({ k: d.one(TOPICS), v: d.one(['2024', '2024', '2014']) });
    else if (x < 0.65) {
      const b = d.one(['tce', 'xge', 'tce', ...BOOKS]), parts = Object.keys(LIST.books[b]).filter((p) => b !== 'phb' || !['cls', 'sub', 'race', 'bg', 'spell', 'opt'].includes(p));
      list.push({ k: b === 'phb' || d.next() < 0.5 ? `book:${b}/${d.one(parts)}` : `book:${b}`, v: d.one(['no', 'no', 'yes']) });
    } else if (x < 0.8) list.push({ k: d.one(INNER), v: d.one(['yes', 'no']) });
    else {
      const kind = d.one(['feat', 'spell', 'sub', 'race', 'bg', 'opt', 'item']);
      list.push({ k: `${kind}:${d.one(THINGS[kind])}`, v: d.one(['no', 'no', 'yes']) });
    }
  }
  return { n: `случайный ${seed}`, list: list.filter((x) => T.can(x.k, x.v || '')), opt: d.next() < 0.3 ? { tce: true, swaps: d.next() < 0.5 } : undefined, ...(d.next() < 0.4 ? { base: '2024' } : {}) };
}
const words = (/** @type {Table} */ t) => `${t.n}${t.base && !t.n.includes('основа') ? `, основа ${t.base}` : ''}${t.list.length && /^(случайный|заклинания)/.test(t.n) ? ` [${t.list.map((x) => `${x.k}=${x.v}`).join(',')}]` : ''}${t.opt?.tce ? ` --opt tce${t.opt.swaps ? ',swaps' : ''}` : ''}`;

// ————— находки —————

/** Собранное за обход. */
export class Log {
  constructor() {
    /** @type {Map<string, Found>} */
    this.found = new Map();
    this.n = { tables: 0, heroes: 0, acts: 0, swaps: 0, refused: 0 };
    /** Отказы сменить правила: код и слова → сколько раз. @type {Map<string, number>} */
    this.refuse = new Map();
    /** Говорить о находке сразу (--say). @type {((s: string) => void) | undefined} */
    this.tell = undefined;
  }
  /** @param {string} what @param {string} table @param {string} [hero] */
  add(what, table, hero = '') {
    const x = this.found.get(what);
    if (x) { x.n++; return; }
    this.tell?.(`НАХОДКА ${what} — ${hero} · ${table}`);
    this.found.set(what, { what, table, hero, n: 1 });
  }
}

// ————— 1. набор —————

/** Что решено о вещи: своё слово, раздел книги, книга. Считается здесь отдельно от сборщика: им его и проверяем. @param {Any} mix @param {string} kind @param {string} id @param {string} [book] */
function ruleOf(mix, kind, id, book) {
  for (const k of [`${kind}:${id}`, ...(book ? [`book:${book}/${kind}`, `book:${book}`] : [])]) if (mix[k]) return mix[k] === 'no' ? 'no' : 'yes';
  return undefined;
}
/**
 * Вещь, которую открывает хозяин из той же книги (вливания изобретателя, руны): раздел книги о ней не решает, только её собственное
 * слово. Хозяев робот ищет сам, по вопросам «выберите из группы».
 */
const OWN = (() => {
  const homes = new Set();
  const look = (/** @type {Any} */ f, /** @type {string} */ book) => { for (const c of f.choose || []) { if (c.from?.grp) homes.add(`${c.from.grp}@${book}`); for (const o of c.from?.opts || []) look(o, book); } };
  for (const r of [...BUNDLE.classes, ...BUNDLE.subclasses, ...BUNDLE.feats]) { look(r, r.book); for (const f of Array.isArray(r.feats) ? r.feats : []) if (typeof f === 'object') look(f, r.book); }
  return new Set(BUNDLE.options.filter((/** @type {Any} */ o) => !o.opt && homes.has(`${o.grp}@${o.book}`)).map((/** @type {Any} */ o) => `opt:${o.id}`));
})();
const BASE_JSON = new Map(Object.entries(KINDS).flatMap(([kind, list]) => BUNDLE[list].map((/** @type {Any} */ r) => [`${kind}:${r.id}`, J(r)])));

/** Записи по видам: что из названного стол берёт. @type {WeakMap<object, Map<string, Any>>} */
const byId = new WeakMap();
const mapOf = (/** @type {Any[]} */ l) => { let m = byId.get(l); if (!m) byId.set(l, (m = new Map(l.map((x) => [x.id, x])))); return m; };
/**
 * Предыстория или раса велит выбрать из названного, а стол этого не берёт: создание обязано дать ответить и сказать об этом словами.
 * @param {'bg'|'race'} kind @param {Any} r @param {Any} set @param {Desk} desk @param {(s: string) => void} bad
 */
function deadEnds(kind, r, set, desk, bad) {
  const short = [r, ...(Array.isArray(r.feats) ? r.feats : [])].flatMap((/** @type {Any} */ f) => (f.off ? [] : f.choose || [])).filter((/** @type {Any} */ c) => {
    const ids = Array.isArray(c.from?.feats) ? c.from.feats.map((/** @type {string} */ x) => mapOf(set.feats).get(x)) : c.from?.opts;
    return ids && ids.filter((/** @type {Any} */ x) => x && !x.off).length < (Number(c.count ?? 1) || 1);
  });
  if (!short.length) return;
  const C = creator(PLAIN, { quick: advice }), qs = C.questions(C.answer(C.start(desk), kind, r.id));
  for (const c of short) {
    const q = /** @type {Any} */ (qs.find((x) => x.id === c.id));
    if (q && q.options.filter((/** @type {Any} */ o) => o.ok).length < q.n) bad(`спрашивает «${c.n || r.n}» (${c.id}), а ответить нечем`);
  }
}

/**
 * Класс без того, что положило в него мастерство оружия. Остаток обязан быть прежним. Вещи сверяет `wide` ниже.
 * Для записи, которой раньше не было (fresh), — от взятого ли она правила.
 * @param {Any} mix @param {string} kind @param {Any} r @param {boolean} [fresh]
 */
function ruled(mix, kind, r, fresh) {
  const on = (/** @type {string} */ k) => mix[`rule:${k}`] === '2024';
  if (fresh) return kind === 'opt' && on('mastery') && /mastery$/.test(r.grp);
  let x = r;
  if (on('mastery') && kind === 'cls') {
    const no = (/** @type {Any} */ f) => (f.id ?? f) !== `${r.id}-weapon-mastery`;
    x = { ...x, levels: { ...x.levels, 1: x.levels[1].filter(no) }, feats: x.feats.filter(no) };
  }
  return x;
}

/**
 * Прибавки даёт предыстория: у рас их нет совсем, у каждой предыстории есть они, черта и языки. Остальное у записи не сверяем: вещь
 * переписана правилом целиком. @param {'race'|'bg'} kind @param {Any} r @returns {string}
 */
function bornBad(kind, r) {
  const all = [r, ...(r.feats || [])], choose = all.flatMap((/** @type {Any} */ x) => x.choose || []);
  if (kind === 'race') return [...all, ...(r.subs || []).flatMap((/** @type {Any} */ x) => [x, ...(x.feats || [])])].some((/** @type {Any} */ x) => x.asi) ? 'прибавки даёт предыстория, а у расы они остались' : '';
  const plus = all.filter((/** @type {Any} */ x) => x !== r && x.asi);
  return plus.length !== 1 ? `умений с прибавками ${plus.length}, а нужно одно` : !choose.some((/** @type {Any} */ c) => c.from?.feats) ? 'предыстория не даёт черты' : !choose.some((/** @type {Any} */ c) => c.id === 'origin-langs') ? 'не выбрать языки' : '';
}
/** Записи основы 2024 без единого исключения, словами. @type {Map<string, string> | undefined} */
let next24;
const nextJson = () => (next24 ||= new Map(Object.entries(KINDS).flatMap(([kind, list]) => tableRules({ edition: '2024' })[list].map((/** @type {Any} */ r) => [`${kind}:${r.id}`, J(r)]))));

/** Набор этого стола против решений. @param {Desk & {house: Any}} desk @param {Table} t @param {Log} log */
function checkSet(desk, t, log) {
  const { house } = desk, base = baseOf(desk), late = base === '2024', mix = house.mix || {}, set = tableRules(desk), at = words(t);
  if (set.edition !== base) log.add(`набор говорит «${set.edition}», а основа ${base}`, at);
  const origin = (mix['rule:origin'] ?? base) === '2024';
  const said = Object.keys(mix);
  // общее правило задаёт год всем вещам разом (rule:items); своё решение о вещи сильнее
  const yearOf = (/** @type {string} */ kind, /** @type {string} */ key) => (YEARS.includes(mix[key]) ? mix[key] : undefined) ?? (kind === 'item' && T.years(key).length ? mix['rule:items'] : undefined) ?? (T.years(key).length ? base : undefined);
  const bookSaid = new Set(said.filter((k) => k.startsWith('book:')).map((k) => k.slice(5).split('/')[0]));
  const innerSaid = said.some((k) => k.startsWith('cf:')) || [...bookSaid].some((b) => LIST.books[b]?.cf);
  // общее правило, взятое из 2024, само меняет много вещей сразу (зелья бонусным действием): их прежняя запись — уже с этой правкой
  const wide = Object.entries(RULE24).filter(([id]) => (mix[`rule:${id}`] ?? (late ? '2024' : '')) === '2024').map(([, x]) => /** @type {Any} */ (x).items).filter(Boolean);
  for (const [kind, list] of Object.entries(KINDS)) {
    for (const r of set[list]) {
      const key = `${kind}:${r.id}`;
      // новое из 2024: в основе 2014 его нет, пока не взяли его само или его книгу
      if (FRESH.has(key)) {
        const said24 = ruleOf(mix, kind, r.id, T.item(key)?.book), yes = late ? said24 !== 'no' : said24 === 'yes';
        if (r.year !== '2024' || (yes ? r.off : r.off !== 'new') || (T.now(desk, key) !== 'no') !== yes) log.add(`${key}: новое ${yes ? 'взято' : 'не взято'}, а метка ${r.off}`, at);
        continue;
      }
      if (!BASE_JSON.has(key)) { if (!late && !ruled(mix, kind, r, true)) log.add(`${key}: новая запись, а её правило не взято`, at); continue; }
      const was = JSON.parse((late ? nextJson() : BASE_JSON).get(key) || '{}'), year = yearOf(kind, key) === '2024' ? '2024' : undefined, say = ruleOf(mix, kind, r.id, OWN.has(key) ? undefined : was.book);
      if (r.year !== year) log.add(`${key}: год ${r.year || '2014'}, а решено ${year || '2014'}`, at);
      if (say === 'no' ? r.off !== 'new' : r.off) log.add(`${key}: решено «${say || 'как в основе'}», а метка ${r.off}`, at);
      if (say === 'yes' && r.opt) log.add(`${key}: стол берёт, а умение всё ещё ждёт согласия`, at);
      if (T.now(desk, key) === 'no' !== (r.off === 'new' || (!!r.opt && !house.opt?.[r.opt]))) log.add(`${key}: справочник и набор расходятся в «Не берём»`, at);
      if (origin && (kind === 'race' || kind === 'bg')) { const no = bornBad(kind, r); if (no) log.add(`${key}: ${no}`, at); if (!late) continue; }
      // о вещи не сказано ничего — она слово в слово прежняя
      if (late) {
        if (!say && !innerSaid && !(key in mix) && !(kind === 'race' && bookSaid.size) && !said.some((k) => k.startsWith('rule:') || k.startsWith(`${key}/`)) && !(kind === 'sub' && mix[`cls:${was.cls}`]) && J(r) !== nextJson().get(key)) log.add(`${key}: о ней не решали, а запись другая`, at);
      } else if (!year && !say && !innerSaid && !(kind === 'race' && bookSaid.size) && !said.some((k) => k.startsWith(`${key}/`)) && !(kind === 'sub' && mix[`cls:${was.cls}`]) && J(ruled(mix, kind, r)) !== (kind === 'item' && wide.length ? J(wide.reduce((/** @type {Any} */ x, f) => f(x), mapOf(BUNDLE.items).get(r.id))) : BASE_JSON.get(key))) log.add(`${key}: о ней не решали, а запись другая`, at);
    }
    if (kind === 'bg' || kind === 'race') for (const r of set[list]) if (!r.off && !r.archive) deadEnds(kind, r, set, desk, (w) => log.add(`${kind}:${r.id}: ${w}`, at));
    const old = set[list].filter((/** @type {Any} */ r) => BASE_JSON.has(`${kind}:${r.id}`));
    if (old.length !== BUNDLE[list].length) log.add(`${list}: записей ${old.length} вместо ${BUNDLE[list].length}`, at);
    for (const k of LIST.fresh.filter((x) => x.startsWith(`${kind}:`))) if (!set[list].some((/** @type {Any} */ r) => `${kind}:${r.id}` === k)) log.add(`${k}: новой записи нет в наборе`, at);
  }
}

// ————— 2. герой за столом —————

const MAPS = /** @type {Any} */ ({ grp: 'options', feats: 'feats', spells: 'spells', tools: 'items' });
/** Предлагают ли то, чего стол не берёт. Можно, только если иначе на обязательный вопрос ответить нечем, и об этом сказано. @param {Any} R @param {Any} q @param {(s: string) => void} bad */
function offeredOff(R, q, bad) {
  const from = q.from || {}, map = { class: 'classes', sub: 'subclasses', race: 'races', bg: 'backgrounds' }[/** @type {'class'} */ (q.kind)] || Object.keys(MAPS).filter((k) => from[k]).map((k) => MAPS[k])[0];
  const offOf = (/** @type {Any} */ o) => (from.opts ? from.opts.find((/** @type {Any} */ x) => x.id === o.id) : map && R[map].get(o.id))?.off;
  const ok = (q.options || []).filter((/** @type {Any} */ o) => o.ok), no = ok.filter(offOf);
  if (no.length && !(q.need && ok.length - no.length < q.n && /не берёт/.test(q.about || ''))) bad(`предложено то, чего стол не берёт: ${map || 'вариант'} ${no[0].id}`);
  if (q.kind === 'asi') for (const o of q.feats || []) if (o.ok && R.feats.get(o.id)?.off) bad(`предложено то, чего стол не берёт: черта ${o.id}`);
}
const TWO = (/** @type {Any[]} */ ok, /** @type {number} */ n) => Object.fromEntries(ok.slice(0, n).map((x) => [x.id, 1]));

/** Случайный ответ на вопрос создания или уровня. want — вещи, ради которых стол собран. @param {Any} q @param {Dice} d @param {Set<string>} want @param {Any} ctx @returns {Any} */
function answer(q, d, want, ctx) {
  const ok = q.options.filter((/** @type {Any} */ o) => o.ok), list = d.mix(ok), wish = list.filter((o) => want.has(o.id));
  if (q.id === 'class') return ctx.cls;
  if (q.kind === 'sub') return ok.some((/** @type {Any} */ o) => o.id === ctx.sub) ? ctx.sub : list[0]?.id;
  if (q.kind === 'hp') return 'avg';
  if (q.kind === 'scores' || q.id === 'gen' || q.id === 'gear-mode') return q.rec;
  if (q.id === 'name') return 'Проба';
  if (q.kind === 'yesno') return 'yes';
  if (q.kind === 'level') return 1;
  if (q.kind === 'asi') {
    const feats = (q.feats || []).filter((/** @type {Any} */ o) => o.ok), mine = feats.find((/** @type {Any} */ o) => want.has(o.id) && !ctx.got.has(o.id));
    const f = mine || (d.next() < 0.4 && d.one(feats));
    if (f) { ctx.got.add(f.id); return { feat: f.id }; }
    const two = ok.find((/** @type {Any} */ o) => o.v + 2 <= (q.cap?.[o.id] || 20));
    return ok.length ? { ab: two ? { [two.id]: 2 } : TWO(ok, 2) } : undefined;
  }
  if (q.kind === 'plus') return q.flex && ok.length > 1 && d.next() < 0.5 ? { [list[0].id]: 2, [list[1].id]: 1 } : ok.length >= q.n ? TWO(list, q.n) : undefined;
  if (q.step && !wish.length && q.rec !== null && q.rec !== undefined && q.kind !== 'race' && q.kind !== 'bg') return q.rec;
  // заклинания: сначала по два каждого круга, которого ещё мало: «Мастерству заклинателя» и «Фирменному заклинанию» нужно из чего взять
  const few = (/** @type {Any} */ o) => Number(o.lvl === undefined || (ctx.lvls?.[o.lvl] || 0) >= 2);
  // желанное идёт первым, но волшебнику эти два нужны обязательно: стол, собранный ради сотни заклинаний, иначе займёт ими всю книгу
  const lack = (/** @type {Any} */ o) => (ctx.cls === 'wizard' ? few(o) : 0), rank = (/** @type {Any} */ o) => (wish.includes(o) ? lack(o) * 2 : 1 + few(o) * 2);
  const got = [...list].sort((a, b) => rank(a) - rank(b)).slice(0, q.n);
  if (got.length < q.n) return undefined;
  if (ctx.lvls) for (const o of got) if (o.lvl !== undefined) ctx.lvls[o.lvl] = (ctx.lvls[o.lvl] || 0) + 1;
  return q.n > 1 ? got.map((o) => o.id) : got[0].id;
}

/**
 * Герой, собранный и выращенный за этим столом. Каждый новый уровень из LEVELS отдают each.
 * @param {Desk} desk @param {{id: string, cls: string}} sub @param {string} at @param {Log} log @param {(h: Any, lvl: number) => void} each @param {number} top
 * @param {string} [salt] другие случайные ответы
 */
export function grow(desk, sub, at, log, each, top = 20, salt = '') {
  const house = desk.house || {}, R = T.of(desk), L = tableLeveler(R), K = creator(R, { quick: advice });
  const d = dice(hash(`${sub.id}|${J(house.mix)}|${salt}${baseOf(desk) === '2014' ? '' : baseOf(desk)}`)), want = new Set(Object.keys(house.mix || {}).filter((k) => YEARS.includes(house.mix[k]) || (FRESH.has(k) && house.mix[k] === 'yes')).map((k) => k.slice(k.indexOf(':') + 1)));
  const ctx = { ...sub, sub: sub.id, got: new Set(), lvls: {} }, tag = `${sub.cls}/${sub.id}`;
  const bad = (/** @type {number} */ l) => (/** @type {string} */ s) => log.add(s, at, `${tag}@${l}`);
  let dr = K.start(desk);
  for (let i = 0; i < 150; i++) {
    const qs = K.questions(dr), q = qs.find((/** @type {Any} */ x) => x.need && !x.done);
    if (!q) break;
    offeredOff(R, q, bad(1));
    const v = answer(q, d, want, ctx);
    if (v === undefined) { bad(1)(`создание: «${q.title}» (${q.id}) — выбирать не из чего`); return; }
    dr = K.answer(dr, q.id, v);
  }
  const made = K.finish(dr);
  if (made.problems.length) { bad(1)(`герой не собрался: ${made.problems.join('; ')}`); return; }
  let h = made.hero;
  if (LEVELS.includes(1)) each(h, 1);
  for (let lvl = 2; lvl <= top; lvl++) {
    let x = L.start(h, sub.cls);
    for (let i = 0; i < 60; i++) {
      const q = L.questions(h, x).find((/** @type {Any} */ y) => y.need && !y.done);
      if (!q) break;
      offeredOff(R, { ...q, from: q.data?.from }, bad(lvl));
      const v = answer(q, d, want, ctx);
      if (v === undefined) { bad(lvl)(`уровень: «${q.title}» (${q.id}) — выбирать не из чего, нужно ${q.n}`); return; }
      x = L.answer(h, x, q.id, v);
    }
    const { entry, problems } = L.finish(h, x);
    const r = problems.length ? { no: { n: problems.join('; ') } } : apply(h, { t: 'level.up', entry }, R, {});
    if (/** @type {Any} */ (r).no) { bad(lvl)(`уровень не взят: ${/** @type {Any} */ (r).no.n}`); return; }
    h = /** @type {Any} */ (r).hero;
    if (LEVELS.includes(lvl)) each(h, lvl);
  }
}

// ————— 3. игра —————

const BAD = /\(id\)|undefined|NaN|\[object/;
/** Дыра вместо числа в листе: NaN в JSON становится null, поэтому ищем сами. @param {Any} v @param {string} p @param {number} [deep] @returns {string} */
function hole(v, p, deep = 0) {
  if (typeof v === 'number') return Number.isNaN(v) ? p : '';
  if (typeof v === 'string') return BAD.test(v) ? `${p} «${v.slice(0, 60)}»` : '';
  if (!v || typeof v !== 'object' || deep > 5) return '';
  for (const k of Object.keys(v)) { const x = hole(v[k], `${p}.${Array.isArray(v) ? '#' : k}`, deep + 1); if (x) return x; }
  return '';
}

/** Посчитанное: ядро героя не меняет, а отдаёт нового. @type {WeakMap<object, string[]>} */
const checked = new WeakMap();
/** Верен ли герой: запись, числа листа, запасы. @param {Any} h @returns {string[]} */
export function sound(h) {
  const old = checked.get(h);
  if (old) return old;
  const errs = checkHero(h, PLAIN).map((e) => `запись героя: ${e}`);
  const s = derive(h, PLAIN);
  errs.push(...(s.problems || []).map((/** @type {string} */ p) => `лист: ${p}`));
  const no = hole({ ...s, own: undefined }, 'лист');
  if (no) errs.push(`дыра вместо числа: ${no}`);
  for (const r of /** @type {Any[]} */ (Object.values(s.res))) if (!(r.left >= 0 && (r.left <= r.max) && r.used >= 0)) errs.push(`запас ${r.id}: осталось ${r.left} из ${r.max}`);
  // и в самой записи потрачено не больше, чем есть: лист лишнее прячет
  // (запас кончившегося заклинания остаётся в записи до нового накладывания и ни на что не влияет: его здесь не считаем)
  for (const [id, u] of Object.entries(h.state.res || {})) if (s.res[id] && !(u <= s.res[id].max)) errs.push(`запас ${id}: потрачено ${u}, а всего ${s.res[id].max}`);
  for (const [id, u] of Object.entries(h.state.hd || {})) if (!(u <= s.hd[id]?.max)) errs.push(`кости хитов к${id}: потрачено ${u}, а всего ${s.hd[id]?.max ?? 0}`);
  for (const x of s.slots) if (!(x.left >= 0 && x.left <= x.max + x.extra)) errs.push(`ячейки ${x.lvl} круга: ${x.left} из ${x.max}`);
  if (!(h.state.hp.cur <= s.hp.max) || !(s.hp.max > 0)) errs.push(h.state.hp.cur > s.hp.max ? 'хитов больше максимума' : `хиты ${h.state.hp.cur} из ${s.hp.max}`);
  checked.set(h, errs);
  return errs;
}

/** Дело с ответами на вопросы ядра. @param {Any} h @param {Any} cmd @param {Dice} d @returns {Any} */
function press(h, cmd, d) {
  const c = { ...cmd };
  let last = '';
  for (let i = 0; i < 12; i++) {
    const r = /** @type {Any} */ (apply(h, c, PLAIN, { src: /** @type {Any} */ ((/** @type {number} */ n) => d.int(n)) }));
    const need = r.no?.need;
    if (!need) return r;
    const v = need.from?.length ? need.from[0]?.id ?? need.from[0] : need.field === 'n' ? 1 : undefined;
    const now = J([need.field, v]);
    if (v === undefined || now === last) return r;
    last = now;
    // ответ кладут туда, куда его кладёт окно: в своё поле команды (ярость в конце хода) или в общие ответы
    const own = /** @type {Record<string, {f?: object}>} */ (COMMANDS)[c.t]?.f || {};
    if (Object.hasOwn(own, need.field)) c[need.field] = v;
    if (Object.hasOwn(own, 'opts')) c.opts = { ...c.opts, [need.field]: v };
  }
  return { no: { code: 'loop', n: 'вопросы не кончаются' } };
}
/** id в словах находки — одна строка на одну причину. @param {string} s */
const short = (s) => s.replace(/build\.lv\[\d+\]/g, 'уровень').replace(/\[\d+\]/g, '[n]').slice(0, 260);

/**
 * Дело и проверка после него. Отказ — не ошибка, если сказан словами.
 * @param {Any} h @param {Any} cmd @param {Dice} d @param {(s: string) => void} bad @returns {Any} герой после дела (прежний, если отказ)
 */
function act(h, cmd, d, bad) {
  const name = [cmd.t, cmd.act || cmd.spell || cmd.with || cmd.k || ''].join(' ').trim();
  let r;
  try { r = press(h, cmd, d); } catch (e) { bad(`${name}: ядро упало — ${/** @type {Error} */ (e).message.split('\n')[0]}`); return h; }
  if (r.no) { if (BAD.test(r.no.n) || r.no.code === 'loop') bad(`${name}: отказ служебными словами — ${r.no.n}`); return h; }
  const no = hole(r.out, 'итог') || hole(r.events, 'событие');
  if (no) bad(`${name}: ${no}`);
  // что было неверно и до дела, не его вина
  const was = new Set(sound(h));
  const on = new Set((r.hero.state.act || []).map((/** @type {Any} */ x) => x.id)), over = (h.state.act || []).filter((/** @type {Any} */ x) => !on.has(x.id)).map((/** @type {Any} */ x) => x.id);
  for (const e of sound(r.hero)) if (!was.has(e)) bad(short(`${name}: ${e}${over.length ? ` (кончилось: ${over.join(', ')})` : ''}`));
  return r.hero;
}

const EVS = ['hit', 'damage', 'zero', 'attack', 'miss', 'my-hit', 'turn-start', 'turn-end', 'fail-save', 'fail-check', ...AROUND];
/** Всё, что герой может нажать. @param {Any} h @returns {Any[]} */
function buttons(h) {
  const s = derive(h, PLAIN), R = T.of(h);
  return [
    ...s.acts.map((/** @type {Any} */ a) => ({ t: 'use', act: a.id })),
    ...s.attacks.slice(0, 2).map((/** @type {Any} */ a) => ({ t: 'attack', with: a.uid || a.with })),
    ...s.spells.map((/** @type {Any} */ x) => {
      const lvl = R.spells.get(x.id).lvl, slot = lvl ? s.slots.find((/** @type {Any} */ y) => y.lvl >= lvl && y.max > 0)?.lvl ?? (s.pact?.lvl >= lvl ? s.pact.lvl : undefined) : undefined;
      return { t: 'cast', spell: x.id, ...(slot ? { slot } : {}) };
    }),
  ];
}

/**
 * Бой и отдых. each — каждое дело порознь с полными запасами; потом несколько подряд, раунды и отдых.
 * @param {Any} h0 @param {Dice} d @param {(s: string) => void} bad @param {Log} log @param {{each: boolean, chain: number}} o
 * @returns {Any} герой посреди боя: запасы потрачены, эффекты действуют
 */
function fight(h0, d, bad, log, o) {
  let h = act(h0, { t: 'fight.start' }, d, bad);
  h = act(h, { t: 'turn.start' }, d, bad);
  const all = buttons(h);
  if (o.each) for (const c of all) { log.n.acts++; act(h, c, d, bad); }
  for (const t of EVS) try { offers(h, { t }, T.of(h)); } catch (e) { bad(`предложения ${t}: ядро упало — ${/** @type {Error} */ (e).message}`); }
  try { moments(h, T.of(h)); } catch (e) { bad(`моменты: ядро упало — ${/** @type {Error} */ (e).message}`); }
  for (const c of d.mix(all).slice(0, o.chain)) { log.n.acts++; h = act(h, c, d, bad); if (d.next() < 0.3) { h = act(h, { t: 'turn.end' }, d, bad); h = act(h, { t: 'turn.start' }, d, bad); } }
  return h;
}
/** Совсем без сил: всё, что тратится, потрачено до конца, и несколько ступеней истощения. @param {Any} h @param {Dice} d @param {(s: string) => void} bad */
function drained(h, d, bad) {
  const s = derive(h, PLAIN);
  for (const r of /** @type {Any[]} */ (Object.values(s.res))) if (r.left > 0) h = act(h, { t: 'res.set', res: r.id, used: r.max }, d, bad);
  h = act(h, { t: 'exh.set', n: 1 + d.int(5) }, d, bad);
  return act(h, { t: 'hp.heal', n: 999 }, d, bad);
}
/** Бой кончен, два отдыха: после долгого всё, что на нём возвращается, полно. @param {Any} h @param {Dice} d @param {(s: string) => void} bad */
function rest(h, d, bad) {
  h = act(h, { t: 'hp.damage', n: 3, type: 'fire' }, d, bad);
  for (const c of [{ t: 'fight.end' }, { t: 'rest.short' }, { t: 'rest.long' }]) h = act(h, c, d, bad);
  return h;
}

// ————— 4. смена правил у готового героя —————

/** Лист без того, что меняется само собой. @param {Any} h */
const face = (h) => { const s = derive(h, PLAIN); return J({ ...s, own: undefined, hpOk: undefined }); };
/** В чём листы разошлись. @param {Any} a @param {Any} b */
const apart = (a, b) => {
  const x = JSON.parse(face(a)), y = JSON.parse(face(b));
  return [...new Set([...Object.keys(x), ...Object.keys(y)])].filter((k) => J(x[k]) !== J(y[k])).map((k) => {
    // у списка: чего стало больше или меньше
    if (!Array.isArray(x[k]) || !Array.isArray(y[k])) return k;
    const only = (/** @type {Any[]} */ l, /** @type {Any[]} */ m) => { const have = new Set(m.map(J)); return l.filter((v) => !have.has(J(v))).map((v) => v?.id || J(v)).slice(0, 3); };
    return `${k} (было ${only(x[k], y[k]).join(' ') || '—'}, стало ${only(y[k], x[k]).join(' ') || '—'})`;
  });
};

/** Решения, которыми один стол становится другим: сначала основа. @param {Desk} from нынешний @param {Desk} dest @returns {Say[]} */
const way = (from, dest) => {
  const turn = baseOf(from) === baseOf(dest) ? [] : [{ k: 'base', v: baseOf(dest) }];
  const house = turn.length ? T.turn(from, turn[0]).house : from.house, to = dest.house;
  const a = house?.mix || {}, b = { ...to?.mix };
  // прежнее согласие на Ташу (house.opt.tce) первое же решение о ней переводит в решение стола: назад к нему — «берём»
  if (to?.opt?.tce && !house?.opt?.tce) b['book:tce'] ??= 'yes';
  const out = [...Object.keys(a).filter((k) => !(k in b)).map((k) => ({ k })), ...Object.entries(b).filter(([k, v]) => a[k] !== v).map(([k, v]) => ({ k, v }))];
  // сначала книги, потом частности: слово о книге снимает их
  return [...turn, ...out.sort((x, y) => Number(!x.k.startsWith('book:')) - Number(!y.k.startsWith('book:')) || Number(x.k.includes('/')) - Number(y.k.includes('/')))];
};

/** Решение с ответами на вопросы, которые приходят вместе с ним. @param {Any} h @param {Say[]} list @param {Dice} d @returns {Any} ответ ядра */
function decide(h, list, d) {
  /** @type {Any} */
  const cmd = { t: 'table.set', list };
  const r = /** @type {Any} */ (apply(h, cmd, PLAIN));
  if (r.no?.code !== 'ask') return { r, cmd };
  const turn = T.turn(h, { list });
  for (let i = 0; i < 40; i++) {
    const due = tableAsks(PLAIN, h, turn, cmd.picks);
    cmd.picks = due.picks;
    if (!due.late.length) break;
    // по одному: ответ на первый вопрос меняет остальные (второй уровень того же выбора уже взятого не предложит)
    const { lvl, qs: [q] } = due.late[0], v = answer(q, d, new Set(), {});
    if (v === undefined) break;
    const [id, val] = lateAnswer(q, q.kind === 'plus' ? Object.entries(v).flatMap(([a, n]) => Array.from({ length: n }, () => a)) : [v].flat());
    cmd.picks = { ...cmd.picks, [lvl]: { ...cmd.picks[lvl], [id]: val } };
  }
  return { r: /** @type {Any} */ (apply(h, cmd, PLAIN)), cmd };
}

/**
 * Сменить правила и вернуть назад. fresh — запасы целы: лист обязан вернуться тем же.
 * @param {Any} h @param {Desk} to новый стол @param {Dice} d @param {(s: string) => void} bad @param {Log} log @param {boolean} fresh
 */
function swap(h, to, d, bad, log, fresh) {
  const list = way(h, to);
  if (!list.length) return;
  log.n.swaps++;
  let x;
  try { x = decide(h, list, d); } catch (e) { bad(`смена правил: ядро упало — ${/** @type {Error} */ (e).message.split('\n')[0]}`); return; }
  const { r, cmd } = x;
  if (r.no) {
    log.n.refused++;
    log.refuse.set(`${r.no.code}: ${r.no.n}`, (log.refuse.get(`${r.no.code}: ${r.no.n}`) || 0) + 1);
    if (!['in-use', 'same'].includes(r.no.code) || BAD.test(r.no.n)) bad(`смена правил: отказ — ${r.no.n}`);
    return;
  }
  const g = r.hero;
  for (const e of sound(g)) bad(short(`после смены правил: ${e}`));
  // запас ушёл вместе с правилом — ушло и потраченное из него
  const had = derive(h, PLAIN).res, has = derive(g, PLAIN).res;
  for (const id of Object.keys(g.state.res || {})) if (had[id] && !has[id]) bad(`после смены правил запаса ${id} нет, а потраченное из него осталось в записи`);
  // взятое не пропало: ответы на прежние вопросы те же. Заново отвечают только там, где прежний ответ в этих правилах не годится
  let redone = false;
  // ответы создания (номер 0) такие же: черта происхождения и её заклинания
  for (const [i, e] of [h.build, ...h.build.lv].entries()) for (const [id, v] of Object.entries(e.picks || {})) {
    if (J((i ? g.build.lv[i - 1] : g.build).picks?.[id]) === J(v)) continue;
    const mine = cmd.picks?.[i]?.[id];
    if (mine === undefined) bad(`смена правил изменила взятое: ${id}`);
    // прибавка черты была другой (в 2014 «Знаток тяжёлых доспехов» поднимает только Силу) — назад вернётся новая
    else if (mine?.feat !== (v?.feat ?? v) || v?.ab) redone = true;
  }
  const u = /** @type {Any} */ (step(/** @type {Any} */ (step(journal(h), cmd, PLAIN)).journal, { t: 'undo' }, PLAIN));
  if (J(u.journal?.hero) !== J(h)) bad('«Отменить» после смены правил вернуло другого героя');
  const back = decide(g, way(g, h), d).r;
  if (back.no) {
    // чем именно держит: у каждой причины своя строка находки
    const { house: _was, ...rest } = g, old = { ...rest, edition: h.edition, ...(h.house ? { house: h.house } : {}) };
    bad(short(`назад к прежним правилам: отказ — ${back.no.n.split('.')[0]} (${checkHero(old, T.of(old)).join('; ')})`));
    return;
  }
  for (const e of sound(back.hero)) bad(short(`после дороги назад: ${e}`));
  if (fresh && !redone) { const diff = apart(h, back.hero); if (diff.length) bad(`дорога туда и обратно изменила лист: ${diff.join(', ')}`); }
  else {
    // игра за новым столом продолжается
    let y = act(g, { t: 'turn.end' }, d, bad);
    y = rest(act(y, { t: 'turn.start' }, d, bad), d, bad);
    fight(y, d, bad, log, { each: false, chain: 3 });
  }
}

// ————— 5. чужих не задевает —————

/** Есть ли у героя вещь темы: выбрал сам или, если это заклинание, подготовил либо получил от класса. @param {Any} h @param {string} topic @param {Set<string>} spells */
const holds = (h, topic, spells) => topic.startsWith('rule:') || J([h.build, h.bag]).includes(`"${topic.slice(topic.lastIndexOf(':') + 1)}"`) || (topic.startsWith('spell:') && spells.has(topic.slice(6)));
/**
 * Сначала все чужие темы разом: лист прежний — значит, ни одна его не трогает. По одной они идут, только если что-то изменилось: тем уже
 * сотни, и по листу на каждую полный обход длился бы часами. @param {Any} h герой за столом 2014 @param {(s: string) => void} bad
 */
function strangers(h, bad) {
  const spells = new Set(derive(h, PLAIN).spells.map((/** @type {Any} */ s) => s.id));
  // вместе с вещью приходит связанное с ней (TIED): общее правило («Мастер оружия» и мастерство) касается всех, а вторая черта
  // связки может быть и у героя («Знаток лёгких доспехов» ведёт за собой средние) — такую тему здесь не спрашиваем
  const alien = TOPICS.filter((k) => !Object.keys(T.set(h, { k, v: '2024' }).mix).some((x) => holds(h, x, spells)));
  const taken = (/** @type {string[]} */ list) => list.reduce((x, k) => ({ ...x, house: T.set(x, { k, v: '2024' }) }), h), all = taken(alien);
  if (face(h) === face(all)) return;
  let found = false;
  for (const k of alien) {
    const diff = apart(h, taken([k]));
    if (diff.length) { found = true; bad(`${k} из 2024 меняет лист героя, у которого её нет: ${diff.join(', ')}`); }
  }
  if (!found) bad(`чужие темы 2024 по одной лист не меняют, а все вместе меняют: ${apart(h, all).join(', ')}`);
}

// ————— обход —————

const SUBS = [...PLAIN.subclasses.values()].filter((s) => !s.archive);
const CLASSES = [...PLAIN.classes.keys()];
/** По герою каждого класса; подкласс у каждого стола другой, а тот, ради которого стол собран, идёт всегда. @param {Desk} desk @param {number} turn */
function team(desk, turn) {
  const R = T.of(desk);
  return CLASSES.filter((c) => !R.classes.get(c)?.off).flatMap((c) => {
    const l = SUBS.filter((s) => s.cls === c && !R.subclasses.get(s.id)?.off);
    return l.length ? [...new Set([l[turn % l.length], ...l.filter((s) => R.subclasses.get(s.id)?.year)])] : [];
  });
}

/**
 * @param {{quick?: boolean, random?: number, seed?: number, part?: [number, number], only?: Table, sub?: string, tell?: (s: string) => void}} [o]
 * @returns {Log}
 */
export function mixWalk(o = {}) {
  const log = new Log(), { quick = false, seed = 1, part: [nth, of] = [1, 1] } = o;
  log.tell = o.tell;
  const some = Array.from({ length: o.random ?? (quick ? 12 : 200) }, (_, i) => randomTable(seed + i));
  const list = o.only ? [o.only] : [...(quick ? named().filter((t) => !/^(книга|book)/.test(t.n) || /tce|xge/.test(t.n)) : named()), ...some];
  list.forEach((t, i) => {
    // за столом со всеми подклассами сидит тысяча героев: их делят между частями поровну, иначе одна часть идёт втрое дольше других
    const whole = !quick && !o.only ? t.whole : undefined, mine = i % of === nth - 1;
    if (!mine && !whole) return;
    const desk = deskOf(t), at = words(t), R = T.of(desk);
    if (mine) { log.n.tables++; checkSet(desk, t, log); }
    // весь 2014 и весь 2024 — все подклассы на всех уровнях, согласие на Ташу — все подклассы на одном; остальные столы — по герою на класс, каждый раз другому
    const all = o.only || whole ? SUBS.filter((s) => (!o.sub || s.id === o.sub) && !R.subclasses.get(s.id)?.off) : team(desk, i).filter((_, k) => !quick || (k + i) % 4 === 0 || R.subclasses.get(_.id)?.year);
    // в книге одни вещи и умения: новый герой от неё не зависит, хватит троих
    const thin = !t.opt && t.list.length === 1 && /^book:[^/]+$/.test(t.list[0].k) && !['cls', 'sub', 'race', 'bg', 'feat', 'spell', 'opt'].some((p) => LIST.books[t.list[0].k.slice(5)]?.[p]);
    const heroes = whole ? all.filter((_, k) => (k + i) % of === nth - 1) : thin ? all.filter((_, k) => k % 4 === i % 4) : all;
    const levels = o.only || whole === 'all' ? LEVELS : [LEVELS[quick ? 1 + (i % 4) : i % 5]];
    for (const s of heroes) {
      const bad = (/** @type {number} */ l) => (/** @type {string} */ w) => log.add(w, at, `${s.cls}/${s.id}@${l}`);
      try {
        grow(desk, s, at, log, (h, lvl) => {
          if (!levels.includes(lvl)) return;
          log.n.heroes++;
          const say = bad(lvl);
          // кости и чужой стол — от самого стола и героя, а не от места в обходе: находку повторяют --only и --sub
          const own = hash(`${J(desk.house)}|${s.id}|${lvl}`), d = dice(own);
          const other = deskOf(t.list.length ? { n: '', list: [], opt: t.opt } : { n: '', list: own % 2 ? [{ k: 'book:tce', v: 'no' }, ...all24] : all24, opt: t.opt });
          for (const e of sound(h)) say(short(`новый герой: ${e}`));
          if (!t.list.length && !t.base) strangers(h, say);
          swap(h, other, d, say, log, true);
          const random = deskOf({ ...randomTable(own), opt: t.opt });
          // другая основа без исключений: взятое помнит свой год, остальное меняется. В быстром обходе — у каждого третьего героя
          const flip = !quick || own % 3 === 0 ? deskOf({ n: '', list: [], opt: t.opt, ...(t.base ? {} : { base: '2024' }) }) : null;
          swap(h, random, d, say, log, true);
          if (flip) swap(h, flip, d, say, log, true);
          const tired = drained(fight(h, d, say, log, { each: true, chain: 8 }), d, say);
          swap(tired, other, d, say, log, false);
          swap(tired, random, d, say, log, false);
          if (flip) swap(tired, flip, d, say, log, false);
          rest(tired, d, say);
        }, Math.max(...levels));
      } catch (e) { bad(0)(`робот остановился: ${/** @type {Error} */ (e).stack?.split('\n').slice(0, 3).join(' ')}`); }
    }
    o.tell?.(`${i + 1}/${list.length} ${at}: находок ${log.found.size}`);
  });
  return log;
}

/** Кому дают черту: первый, кто смог её взять. */
const TAKERS = ['champion', 'school-of-evocation', 'war-domain', 'lore', 'fiend'].map((id) => SUBS.find((s) => s.id === id)).filter((s) => s !== undefined);
/**
 * Каждую черту 2024 года берёт герой, которому она подходит: играет ею, тратит запасы и меняет правила туда и обратно.
 * Простой обход черт не называет: их сотни, и случайный герой почти любую пропустит.
 * @param {{ids?: string[], part?: [number, number], tell?: (s: string) => void}} [o] @returns {Log}
 */
export function featWalk(o = {}) {
  const log = new Log(), [nth, of] = o.part || [1, 1];
  const all = TOPICS.filter((k) => k.startsWith('feat:') && (!o.ids?.length || o.ids.includes(k.slice(5))));
  all.forEach((k, i) => {
    if (i % of !== nth - 1) return;
    const id = k.slice(5), rec = T.of({ edition: '2024' }).feats.get(id), pre = rec?.pre || {};
    const need = (pre.has || []).filter((/** @type {string} */ x) => x !== id).slice(0, 1).map((/** @type {string} */ x) => `feat:${x}`).filter((/** @type {string} */ x) => TOPICS.includes(x));
    const t = { n: `${rec?.n || id} из 2024`, list: [...need, k].map((x) => ({ k: x, v: '2024' })) }, desk = deskOf(t), tops = (pre.lvl || 1) > 11 ? [20] : need.length ? [11] : [5, 11];
    log.n.tables++;
    // за первую возможность могли взять связанную черту («Знаток лёгких доспехов»): тогда эту берут на следующем уровне роста
    for (const [s, lvl] of tops.flatMap((l) => TAKERS.map((x) => /** @type {const} */ ([x, l])))) {
      /** @type {Any} */
      let h;
      const own = new Log();
      try { grow(desk, s, t.n, own, (x, l) => { if (l === lvl) h = x; }, lvl); } catch (e) { log.add(`робот остановился: ${/** @type {Error} */ (e).stack?.split('\n').slice(0, 2).join(' ')}`, t.n, s.id); }
      if (!h || !J(h.build).includes(`"${id}"`)) continue;
      const say = (/** @type {string} */ w) => log.add(w, t.n, `${s.cls}/${s.id}@${lvl}`);
      for (const f of own.found.values()) say(f.what);
      log.n.heroes++;
      const d = dice(hash(id)), old = { edition: '2014', house: { opt: desk.house.opt } }, next = deskOf({ n: '', list: all24 });
      for (const e of sound(h)) say(short(`новый герой: ${e}`));
      for (const to of [old, next]) swap(h, to, d, say, log, true);
      const tired = drained(fight(h, d, say, log, { each: true, chain: 8 }), d, say);
      for (const to of [old, next]) swap(tired, to, d, say, log, false);
      rest(tired, d, say);
      o.tell?.(`${k}: ${s.id}@${lvl}, находок ${log.found.size}`);
      return;
    }
    log.add('черту никто не смог взять', t.n, k);
  });
  return log;
}

/** Итог словами. @param {Log} log */
export const report = (log) => [
  `Столов ${log.n.tables}, героев ${log.n.heroes}, дел ${log.n.acts}, смен правил ${log.n.swaps} (отказов ${log.n.refused}).`,
  ...[...log.refuse].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([w, n]) => `  отказ ×${n}: ${w}`),
  `Находок: ${log.found.size}.`,
  ...[...log.found.values()].sort((a, b) => b.n - a.n).slice(0, 80).map((f) => `  ×${f.n} ${f.what}\n      ${f.hero} · ${f.table}`),
].join('\n');

/** Сложить итоги частей. @param {Any[]} list @returns {Log} */
function joined(list) {
  const log = new Log();
  for (const x of list) {
    for (const k of Object.keys(log.n)) /** @type {Any} */ (log.n)[k] += x.n[k];
    for (const [w, n] of x.refuse) log.refuse.set(w, (log.refuse.get(w) || 0) + n);
    for (const f of x.found) { const was = log.found.get(f.what); if (was) was.n += f.n; else log.found.set(f.what, { ...f }); }
  }
  return log;
}

/**
 * Весь обход, по части на каждое ядро процессора. share — доля этой машины: [1, 2] — первая половина.
 * @param {string[]} args ключи командной строки @param {[number, number]} [share] @returns {Promise<Log>}
 */
export async function spread(args, [nth, of] = [1, 1]) {
  const n = Math.max(1, availableParallelism());
  return joined(await Promise.all(Array.from({ length: n }, (_, i) => new Promise((ok, no) => {
    const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...args, '--part', `${i * of + nth}/${n * of}`, '--json'], { stdio: ['ignore', 'pipe', 'inherit'] });
    let out = '';
    c.stdout.on('data', (b) => { out += b; });
    c.on('close', () => { try { ok(JSON.parse(out)); } catch { no(new Error(`часть ${i + 1} из ${n} не досчитала`)); } });
  }))));
}

if (process.argv[1] && import.meta.url === new URL('file://' + process.argv[1]).href) {
  const args = process.argv.slice(2), val = (/** @type {string} */ k) => { const i = args.indexOf(k); return i < 0 ? undefined : args[i + 1]; };
  const only = val('--only'), part = val('--part')?.split('/').map(Number), json = args.includes('--json');
  /** @type {Log} */
  let log;
  const say = args.includes('--say') ? (/** @type {string} */ s) => console.error(s) : undefined, feats = args.includes('--feats'), ids = val('--feats')?.replace(/^--.*/, '').split(',').filter(Boolean);
  if (feats && (part || ids?.length)) log = featWalk({ ids, tell: say, ...(part ? { part: /** @type {[number, number]} */ ([part[0], part[1]]) } : {}) });
  else if (part || only !== undefined) {
    log = mixWalk({
      quick: args.includes('--quick'), random: val('--random') === undefined ? undefined : Number(val('--random')), seed: Number(val('--seed') || 1), sub: val('--sub'),
      ...(part ? { part: /** @type {[number, number]} */ ([part[0], part[1]]) } : {}),
      ...(only !== undefined ? { only: { n: `стол ${only}`, ...(val('--base') ? { base: val('--base') } : {}), opt: val('--opt') ? Object.fromEntries(String(val('--opt')).split(',').map((x) => [x, true])) : undefined, list: only === 'all' ? all24 : only.split(',').filter(Boolean).map((x) => { const i = x.lastIndexOf('='); return { k: x.slice(0, i), v: x.slice(i + 1) }; }) } } : {}),
      tell: say,
    });
  } else log = await spread(args);
  process.exitCode = log.found.size ? 1 : 0;
  console.log(json ? J({ n: log.n, refuse: [...log.refuse], found: [...log.found.values()] }) : report(log));
  if (json) process.exitCode = 0;
}
