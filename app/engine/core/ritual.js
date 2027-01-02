// Ритуалы: кто и какое заклинание накладывает ритуалом. Одно место для списка способов (gather.js castWays) и для самой
// команды cast {via: 'ritual'} (actions.js), чтобы экран не предлагал того, что ядро не разрешит, и наоборот.
//
// Правила 2014 (PHB, гл. 10 «Ритуалы»; SRD 5.1 spellcasting.md): «The ritual version of a spell takes 10 minutes longer
// to cast than normal. It also doesn't expend a spell slot, which means the ritual version of a spell can't be cast at
// a higher level». Нужно умение, которое это разрешает:
//  — бард (известное), жрец, друид, изобретатель (подготовленное) — поле класса cast.ritual;
//  — волшебник — прямо из книги, готовить не нужно (cast.ritual 'book');
//  — колдун с «Книгой древних секретов» — записанное в Книгу теней и известные заклинания колдуна (флаг ritual.book);
//  — поле заклинания героя ritual: true — можно ЕЩЁ И ритуалом (Договор цепи: Поиск фамильяра);
//    ritual: 'only' — ТОЛЬКО ритуалом (черта «Ритуальный заклинатель», тотемный воин): ни ячейкой, ни действием.
// Там, где rules.play.ritual 'prepared' (2024, SRD 5.2.1 spells.md «Rituals»), умение не нужно: ритуалом идёт любое готовое
// заклинание с пометкой, которое герой накладывает и ячейкой. Прежние способы остаются: волшебник и без подготовки, из книги.
import { castOf } from '../format/hero.js';

/** Заклинание, которое герой накладывает ячейкой: своё у класса или врождённое, которое по книге можно и ячейками. @param {any} s */
export const slotOwn = (s) => s.ritual !== 'only' && (s.how !== 'innate' || !!s.slots);

/**
 * Чем герой накладывает заклинание ритуалом: записи заклинания (Сл, класс) и из книги ли оно, по одной на класс.
 * Пусто — не может. Два класса могут оба («Обнаружение магии» жреца и книга волшебника).
 * @param {any} sh лист героя @param {any} rules @param {any} rec заклинание @param {string} [cls] только этого класса
 * @returns {Array<{entry: any, book: boolean}>}
 */
export function ritualsOf(sh, rules, rec, cls) {
  if (!rec?.ritual || !rec.lvl) return [];
  const cast = (/** @type {string|undefined} */ c) => (c ? castOf(rules, c, sh.subs?.[c]) : null);
  // «Книга древних секретов» касается только заклинаний колдуна
  const tome = (/** @type {string|undefined} */ c) => !!sh.flags?.ritualBook && cast(c)?.slots === 'pact';
  const ready = rules.play?.ritual === 'prepared';
  /** @type {Array<{entry: any, book: boolean}>} */
  const out = [];
  const add = (/** @type {any} */ entry, /** @type {boolean} */ book) => { if ((cls === undefined || entry.cls === cls) && !out.some((x) => x.entry.cls === entry.cls)) out.push({ entry, book }); };
  for (const s of sh.spells || []) if (s.id === rec.id && (s.ritual || (slotOwn(s) && (ready || cast(s.cls)?.ritual || tome(s.cls))))) add(s, false);
  for (const x of sh.spellcasting || []) {
    if (sh.book?.[x.cls]?.includes(rec.id) && (cast(x.cls)?.ritual === 'book' || tome(x.cls))) add({ id: rec.id, cls: x.cls, how: 'book', ab: x.ab, dc: x.dc, atk: x.atk }, true);
  }
  return out;
}

/** Ритуал по умолчанию: первый из способов. @param {any} sh @param {any} rules @param {any} rec @param {string} [cls] */
export const ritualOf = (sh, rules, rec, cls) => ritualsOf(sh, rules, rec, cls)[0] || null;

/**
 * «Быстрый ритуал»: за обычное время, раз до продолжительного отдыха. Их два, у каждого свой запас: awakened-ritual (Орден писцов) —
 * ритуал волшебника, и прямо из книги; quick-ritual (Ритуальный заклинатель 2024 года) — любой подготовленный.
 * @param {any} sh @param {{entry: any, book?: boolean} | null} rit @returns {any} запас, который подходит к этому ритуалу: сначала тот, где ещё есть
 */
export function quickRitual(sh, rit) {
  const mine = [rit?.entry.cls === 'wizard' ? sh.res?.['awakened-ritual'] : null, rit && !rit.book ? sh.res?.['quick-ritual'] : null].filter(Boolean);
  return mine.find((r) => r.left > 0) ?? mine[0] ?? null;
}

/**
 * Накладывается дольше действия: ритуал и заклинания в минутах и часах. Всё это время нужна концентрация, поэтому
 * прежняя кончается, даже если само заклинание её не требует (SRD 5.1: «you must maintain your concentration while you do so»).
 * @param {any} rec @param {{via?: string, quick?: boolean, held?: boolean}} cmd
 */
export const longCast = (rec, cmd) => !cmd.held && ((cmd.via === 'ritual' && !cmd.quick) || /\d/.test(String(rec?.time || '')));

/** Сколько минут занимает ритуал: обычное время и ещё 10 минут (действие — просто 10 минут). @param {any} rec */
export function ritualMins(rec) {
  const m = /^(\d+) (min|h)$/.exec(String(rec?.time || ''));
  return 10 + (m ? Number(m[1]) * (m[2] === 'h' ? 60 : 1) : 0);
}
