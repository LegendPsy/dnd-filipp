// @ts-check
// Чьё заклинание. Герой двух классов может знать одно заклинание от обоих, а ещё от расы или черты, и числа у них разные.
// Правило 2014 (PHB, гл. 6, «Мультиклассирование: использование заклинаний»; SRD 5.1 beyond-1st-level.md): «Each spell you
// know and prepare is associated with one of your classes, and you use the spellcasting ability of that class when you cast
// the spell». В наборе 2024 то же самое слово в слово (SRD 5.2.1 character-creation.md, «Multiclassing»).
// Одно место для листа (derive.js), команды cast (actions.js), списка способов (gather.js) и экранов: чьё оно, что взять,
// если игрок не сказал, и из каких классов ему выбирать.
import { slotOwn } from './ritual.js';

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
