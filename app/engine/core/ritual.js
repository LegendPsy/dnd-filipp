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
// В наборе 2024 умение не нужно: любое подготовленное заклинание с пометкой — ритуалом (SRD 5.2.1 spells.md «Rituals»),
// у волшебника — и неподготовленное из книги. Герои 2024 пока не создаются; для них у классов будет cast.ritual.
import { castOf } from '../format/hero.js';

/** Заклинание, которое герой накладывает ячейкой: своё у класса или врождённое, которое по книге можно и ячейками. @param {any} s */
export const slotOwn = (s) => s.ritual !== 'only' && (s.how !== 'innate' || !!s.slots);

/**
 * Чем герой накладывает заклинание ритуалом: запись заклинания (Сл, класс) и из книги ли оно. null — не может.
 * @param {any} sh лист героя @param {any} rules @param {any} rec заклинание
 * @returns {{entry: any, book: boolean} | null}
 */
export function ritualOf(sh, rules, rec) {
  if (!rec?.ritual || !rec.lvl) return null;
  const cast = (/** @type {string|undefined} */ cls) => (cls ? castOf(rules, cls, sh.subs?.[cls]) : null);
  // «Книга древних секретов» касается только заклинаний колдуна
  const tome = (/** @type {string|undefined} */ cls) => !!sh.flags?.ritualBook && cast(cls)?.slots === 'pact';
  const own = (sh.spells || []).find((/** @type {any} */ s) => s.id === rec.id && (s.ritual || (slotOwn(s) && (cast(s.cls)?.ritual || tome(s.cls)))));
  if (own) return { entry: own, book: false };
  const sc = (sh.spellcasting || []).find((/** @type {any} */ x) => sh.book?.[x.cls]?.includes(rec.id) && (cast(x.cls)?.ritual === 'book' || tome(x.cls)));
  return sc ? { entry: { id: rec.id, cls: sc.cls, how: 'book', ab: sc.ab, dc: sc.dc, atk: sc.atk }, book: true } : null;
}

/** Умение «Быстрый ритуал» (Орден писцов): ритуал волшебника за обычное время, раз до продолжительного отдыха. */
export const QUICK_RITUAL = 'awakened-ritual';

/** Запас «Быстрого ритуала», если он подходит к этому ритуалу. @param {any} sh @param {{entry: any} | null} rit */
export const quickRitual = (sh, rit) => (rit?.entry.cls === 'wizard' ? sh.res?.[QUICK_RITUAL] ?? null : null);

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
