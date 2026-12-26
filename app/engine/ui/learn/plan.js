// ПЛАН ОБУЧЕНИЯ: темы и уроки по порядку, от первого касания до редкого. Сами уроки: first.js, signs.js, fight.js, magic.js,
// things.js, classes.js. Что показывать, а что пропускают чаще всего, решает этот файл.
//
// Алексей 2026-12-26: «структурированная по разным тематикам, очень подробное обучение… как не пропустить важные возможности
// интерфейса» и «научить понимать подсказки интерфейса».
import { MAGIC, STATE, REST } from './magic.js';
import { FIGHT, HP } from './fight.js';
import { FIRST, ROLLS } from './first.js';
import { SIGNS } from './signs.js';
import { THINGS, GROW, ROLE, FRIENDS, BEINGS, APP } from './things.js';
import { CLASS, WHOSE } from './classes.js';
import { wide } from '../wide-mode.js';

/** @typedef {import('./steps.js').Lesson} Lesson @typedef {import('./steps.js').Topic} Topic */

/** Темы, общие для всех. @type {Topic[]} */
export const PLAN = [
  { id: 'first', n: 'Первые шаги', s: 'жесты, шторки, вкладки, отмена', lessons: FIRST },
  { id: 'signs', n: 'Понимать подсказки листа', s: 'цвет рамок, пунктир, значки, стрелки', lessons: SIGNS },
  { id: 'rolls', n: 'Броски', s: 'проверки, преимущество, усиления', lessons: ROLLS },
  { id: 'fight', n: 'Бой', s: 'ход, атака, цели, реакции', lessons: FIGHT },
  { id: 'hp', n: 'Хиты и опасность', s: 'ранили, вылечили, ноль хитов', lessons: HP },
  { id: 'magic', n: 'Заклинания', s: 'ячейки, круги, концентрация', lessons: MAGIC },
  { id: 'state', n: 'Что на мне сейчас', s: 'помощь, вред, состояния', lessons: STATE },
  { id: 'rest', n: 'Запасы и отдых', s: 'что потратили и когда вернётся', lessons: REST },
  { id: 'things', n: 'Вещи', s: 'сумка, оружие, волшебные вещи', lessons: THINGS },
  { id: 'grow', n: 'Новый уровень', s: 'вырасти и не ошибиться', lessons: GROW },
  { id: 'role', n: 'Отыгрыш и записи', s: 'характер, обещания, имена', lessons: ROLE },
  { id: 'friends', n: 'Партия', s: 'друзья, казна, общие вещи', lessons: FRIENDS },
  { id: 'beings', n: 'Облики и призванные', s: 'когда вы не один или не вы', lessons: BEINGS },
  { id: 'app', n: 'Приложение под себя', s: 'настройки, другой телефон, экран', lessons: APP },
];

/** Все уроки без повторов: общие и классов. @type {Lesson[]} */
export const LESSONS = [...PLAN.flatMap((t) => t.lessons), ...Object.values(CLASS).flatMap((c) => c.lessons)];
/** @param {string} id @returns {Lesson | null} */
export const lessonOf = (id) => LESSONS.find((l) => l.id === id) || null;

/** Тема «Умения волшебника»: своё и то из общих тем, что этому классу особенно к месту. @param {string} cls @returns {Topic} */
export const classTopic = (cls) => ({
  id: 'cls-' + cls, cls, n: `Умения ${WHOSE[cls]}`, s: CLASS[cls].lessons.slice(0, 2).map((l) => l.n).join(', ').toLowerCase(),
  lessons: [...CLASS[cls].lessons, ...(CLASS[cls].also || []).map((id) => /** @type {Lesson} */ (lessonOf(id)))],
});
/** Для каких классов есть уроки. */
export const CLASSES = Object.keys(CLASS);

/** Урок к месту на этом экране: телефон, планшет или компьютер. @param {Lesson} l */
export const fits = (l) => !l.on || (l.on === 'phone' ? !wide() : l.on === 'hand' ? wide() !== 'desk' : !!wide());

/** Темы для героя: общие, а после «Заклинаний» умения его классов. @param {string[]} classes @returns {Topic[]} */
export function topicsFor(classes) {
  const own = classes.filter((c) => CLASS[c]).map(classTopic);
  const all = PLAN.map((t) => ({ ...t, lessons: t.lessons.filter(fits) })).filter((t) => t.lessons.length);
  const at = all.findIndex((t) => t.id === 'state');
  return [...all.slice(0, at), ...own.map((t) => ({ ...t, lessons: t.lessons.filter(fits) })), ...all.slice(at)];
}

/** Что пропускают чаще всего, по порядку: окно предложит то, чем игрок у себя ещё не пользовался (seen.js). */
export const EASY_TO_MISS = ['shades', 'frames', 'hurt', 'attack', 'undo', 'dim', 'onme', 'places', 'ready', 'react', 'marks', 'after', 'boosts', 'short', 'ac', 'pin', 'notes', 'conds'];
