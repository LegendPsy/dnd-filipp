// @ts-check
// Чьё заклинание. Герой двух классов может знать одно заклинание от обоих, а ещё от расы или черты, и числа у них разные.
// Правило 2014 (PHB, гл. 6, «Мультиклассирование: использование заклинаний»; SRD 5.1 beyond-1st-level.md): «Each spell you
// know and prepare is associated with one of your classes, and you use the spellcasting ability of that class when you cast
// the spell». В наборе 2024 то же самое слово в слово (SRD 5.2.1 character-creation.md, «Multiclassing»).
// Одно место для листа (derive.js), команды cast (actions.js), списка способов (gather.js) и экранов: чьё оно, что взять,
// если игрок не сказал, и из каких классов ему выбирать.
import { slotOwn } from './ritual.js';
import { parseToken } from './mods.js';

/** Лучше ли числа a, чем у b: сложность, потом атака, потом сам модификатор. @param {any} a @param {any} b */
const better = (a, b) => (a.dc ?? 0) - (b.dc ?? 0) || (a.atk ?? 0) - (b.atk ?? 0) || (a.mod ?? 0) - (b.mod ?? 0);

/**
 * Заклинательный класс с лучшими числами. Им считается то, что не принадлежит ни одному классу: вещь, черта («If you have
 * more than one spellcasting ability, you choose which one to use with the item», DMG, гл. 7). При равных — взятый раньше.
 * @param {any[]} list записи sheet.spellcasting @returns {any}
 */
export const bestCast = (list) => list.reduce((a, x) => (!a || better(x, a) > 0 ? x : a), undefined);

/** Накладывают как заклинание класса: заговор или то, на что тратят ячейку. @param {any} s */
const castable = (s) => s.lvl === 0 || slotOwn(s);

/**
 * Порядок заклинаний листа: у одного заклинания из двух источников первым стоит тот, у кого числа лучше. Всё, что берёт
 * «заклинание по имени», само получает лучшее. Врождённое с бесплатным разом остаётся на своём месте: у него свой счёт.
 * @template T @param {T[]} list @returns {T[]}
 */
export function bestFirst(list) {
  /** @type {Map<string, number[]>} */
  const at = new Map();
  list.forEach((/** @type {any} */ s, i) => { if (castable(s)) at.set(s.id, [...(at.get(s.id) || []), i]); });
  const out = [...list];
  for (const ix of at.values()) {
    if (ix.length < 2) continue;
    const own = ix.map((i) => list[i]).sort((a, b) => better(b, a));
    ix.forEach((i, j) => { out[i] = own[j]; });
  }
  return out;
}

/**
 * Классы героя, которые знают или подготовили это заклинание: по записи на класс, первый — с лучшими числами. Двое и больше —
 * игрок выбирает, чьим накладывать (cast {cls}).
 * @param {any} sh лист героя @param {string} id @returns {any[]}
 */
export function ownersOf(sh, id) {
  /** @type {Map<string, any>} */
  const out = new Map();
  for (const s of sh?.spells || []) if (s.id === id && s.cls && castable(s) && !out.has(s.cls)) out.set(s.cls, s);
  return [...out.values()];
}

/**
 * Запись заклинания в листе: того класса, чьим его накладывают или наложили (cast {cls}, opts.cls у действующего эффекта);
 * не сказано или класс его больше не держит — первая, с лучшими числами.
 * @param {any} sh @param {string|undefined} id @param {string|undefined} [cls] @returns {any}
 */
export function entryOf(sh, id, cls) {
  const list = (sh?.spells || []).filter((/** @type {any} */ s) => s.id === id);
  return (cls && list.find((/** @type {any} */ s) => s.cls === cls)) || list[0] || null;
}

/**
 * Строка атаки заклинания в листе: у заклинания двух классов строк две, у каждой своя атака и своя Сл.
 * @param {any} sh @param {string|undefined} id @param {string|undefined} [cls] чьим накладывают; не сказано или такого
 *   уже нет — первая строка, та, где числа лучше (bestFirst) @returns {any}
 */
export function spellRow(sh, id, cls) {
  const rows = (sh?.attacks || []).filter((/** @type {any} */ a) => a.kind === 'spell' && a.with === id);
  return (cls && rows.find((/** @type {any} */ a) => a.cls === cls)) || rows[0] || null;
}

/**
 * Чьим классом бросили последнюю атаку этого заклинания. Урон бросают после ответа мастера «Попал», и чей он, помнит сам
 * бросок в журнале (так же он помнит круг ячейки). Записано, только когда заклинание знают два класса.
 * @param {any[]|undefined} log журнал героя @param {string|undefined} id @returns {string|undefined}
 */
export const shotCls = (log, id) => [...(log || [])].reverse().find((/** @type {any} */ x) => x.kind === 'attack' && x.of === id)?.cls;

/**
 * Чем заплатили за последнюю атаку этого заклинания, если не ячейкой: свиток, свой запас, бесплатный раз (slots.js bySlot).
 * Записано в самом броске, поэтому урон после «Попал» узнаёт это, откуда бы заклинание ни наложили.
 * @param {any[]|undefined} log @param {string|undefined} id @returns {string|undefined}
 */
export const shotVia = (log, id) => [...(log || [])].reverse().find((/** @type {any} */ x) => x.kind === 'attack' && x.of === id)?.via;

/**
 * Чьим классом идёт команда attack: сказано в ней самой, помнит луч (state.rays) или уже брошенная атака (урон, промах).
 * Одно место для ядра и для окна броска: число на кубике и его разбор берутся у одного и того же класса.
 * @param {any} hero @param {{with?: string, cls?: string, ray?: boolean, mode?: string}} cmd @returns {string|undefined}
 */
export const attackCls = (hero, cmd) => cmd.cls ?? (cmd.ray ? hero?.state?.rays?.cls : (cmd.mode || 'hit') !== 'hit' ? shotCls(hero?.log, cmd.with) : undefined);

/** Подходит ли одно слово условия к заклинанию, не глядя на класс. Что решится потом (круг ячейки, вид урона на выбор), считаем подходящим. @param {string} raw @param {any} rec */
function mayFit(raw, rec) {
  const t = parseToken(raw);
  const is = (/** @type {boolean} */ ok) => ok !== t.neg;
  switch (t.key) {
    case 'cantrip': return is(rec.lvl === 0);
    case 'school': return is(t.vals.includes(rec.school));
    case 'spell': return t.val === undefined ? !t.neg : is(t.vals.includes(rec.id));
    // ячейкой выше круг растёт: «не ниже 1» закрыто только заговору, «ниже 6» — только тому, что и само не ниже
    case 'lvl': return t.neg ? rec.lvl < Number(t.val) : rec.lvl > 0 || Number(t.val) <= 0;
    case 'has': return t.vals.includes('dmg') ? is(!!rec.dmg?.length) : true;
    case 'type': return !t.neg && (rec.dmg || []).some((/** @type {any} */ d) => [].concat(d.t).some((/** @type {string} */ x) => t.vals.includes(x)));
    case 'time': return is(t.vals.includes(String(rec.time)));
    default: return true;
  }
}

/** Когда урон или лечение обязательны: прибавка к урону не меняет заклинание без урона. */
const NEEDS = /** @type {[RegExp, (rec: any) => boolean][]} */ ([
  [/^(dmg|ignore)\.|^cast-dmg$|^dmg-roll$/, (rec) => !!(rec.dmg?.length || rec.later?.dmg?.length)],
  [/^heal\.|^heal-roll$/, (rec) => rec.heal !== undefined],
]);

/**
 * Что у героя действует на это заклинание, только когда оно наложено как заклинание такого-то класса: «Перегрузка» (заклинание
 * волшебника с уроном), «Мощное колдовство» (заговор жреца), удар «Боевой магии» (заклинание барда действием), волна дикой
 * магии (заклинание чародея, имя — 'surge'). Числа атаки и сложности сюда не входят: они уже стоят в записи класса.
 * @param {any} sh @param {any} rules @param {any} rec @returns {Record<string, string[]>} класс → имена умений
 */
export function clsPerks(sh, rules, rec) {
  /** @type {Record<string, string[]>} */
  const out = {};
  const put = (/** @type {string} */ cls, /** @type {string} */ n) => { if (n && !out[cls]?.includes(n)) (out[cls] ||= []).push(n); };
  /** @param {string[]} cond @param {string[]} what ключ изменения или моменты умения @param {string} n */
  const look = (cond, what, n) => {
    const own = cond.map(parseToken).find((t) => t.key === 'cls' && !t.neg);
    if (!own || !cond.every((raw) => mayFit(raw, rec))) return;
    if (what.every((w) => NEEDS.some(([re, has]) => re.test(w) && !has(rec)))) return;
    for (const cls of own.vals) put(cls, n);
  };
  for (const e of [...(sh.changes?.all || []), ...(sh.changes?.hints || [])]) if (!/^spell\./.test(e.k)) look([...e.roll, ...e.ask], [e.k], e.src?.n);
  for (const a of sh.acts || []) {
    if (a.ok === false) continue; // сейчас не действует: дух книги ещё не проявлен
    const raw = rules.acts.get(a.id)?.a;
    if (raw?.if) look(String(raw.if).split(' & '), [].concat(raw.when ?? []), a.n || a.src?.n);
    if (raw?.afterAct === 'spell' && rec.time === 'action' && a.src?.cls) put(a.src.cls, a.n || a.src.n);
  }
  if (rec.lvl > 0 && sh.hooks?.['wild-surge']) put('sorcerer', 'surge');
  return out;
}
