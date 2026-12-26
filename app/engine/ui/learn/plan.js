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

/**
 * ДВЕРИ: четыре ответа на «чему научиться», вместо одного длинного списка тем (Алексей 2026-12-26: «из-за того, что огромный
 * список, не хочется ничему учиться… к примеру, уроки по интерфейсу, по боёвке, по классу»). w — короткое имя темы на половинке.
 * @typedef {{ id: string, n: string, s: string, ic?: string, cls?: string, topics: (Topic & {w: string})[] }} Door
 */
const DOORS = [
  { id: 'fight', n: 'Бой и броски', s: 'ударить, защититься, выжить', ic: 'tab-fight', topics: { rolls: 'Броски', fight: 'Ход', hp: 'Хиты', state: 'На мне' } },
  { id: 'sheet', n: 'Понимать лист', s: 'жесты, цвета, значки', ic: 'act-search', topics: { first: 'Начало', signs: 'Подсказки', app: 'Под себя' } },
  { id: 'camp', n: 'Между боями', s: 'отдых, вещи, друзья', ic: 'rest-long', topics: { rest: 'Отдых', things: 'Вещи', grow: 'Уровень', role: 'Записи', friends: 'Партия' } },
];
/** Кем играть. @type {Record<string, string>} */
const BE = {
  sorcerer: 'чародеем', wizard: 'волшебником', cleric: 'жрецом', druid: 'друидом', barbarian: 'варваром', fighter: 'воином', monk: 'монахом',
  paladin: 'паладином', ranger: 'следопытом', rogue: 'плутом', bard: 'бардом', warlock: 'колдуном', artificer: 'изобретателем',
};
/** Тема под своим коротким именем, только с уроками для этого экрана. @param {Topic} t @param {string} w */
const short = (t, w) => ({ ...t, w, lessons: t.lessons.filter(fits) });
const common = (/** @type {string} */ id, /** @type {string} */ w) => short(/** @type {Topic} */ (PLAN.find((t) => t.id === id)), w);
/** Заклинания, облики и призванные: у того, кто колдует, они рядом с его умениями. */
export const magicTopics = () => [common('magic', 'Заклинания'), common('beings', 'Облики')];

/** Дверь одного класса. @param {string} cls @returns {Door} */
export const classDoor = (cls) => ({ id: 'cls-' + cls, cls, n: `Играть ${BE[cls]}`, s: 'что умеет только он', topics: [short(classTopic(cls), 'Умения')] });
/** Четыре двери героя: его класс, бой, лист, привал. @param {string[]} classes @param {boolean} casts @returns {Door[]} */
export function doorsFor(classes, casts) {
  const own = classes.filter((c) => CLASS[c]);
  const mine = { id: 'mine', cls: own[0], n: own.length === 1 ? `Играть ${BE[own[0]]}` : 'Ваши классы', s: casts ? 'ваши умения и заклинания' : 'ваши умения и приёмы',
    topics: [...own.map((c) => short(classTopic(c), own.length > 1 ? 'Умения ' + WHOSE[c] : 'Умения')), ...(casts ? magicTopics() : [])] };
  return [...(own.length ? [mine] : []), ...DOORS.map((d) => ({ ...d, topics: Object.entries(d.topics).map(([id, w]) => common(id, w)).filter((t) => t.lessons.length) }))];
}

/** Что пригодится на открытой вкладке: с этого «Обучение» начинает. @type {Record<string, string[]>} */
export const BY_TAB = {
  fight: ['frames', 'attack', 'hurt', 'react', 'marks'], char: ['check', 'save', 'ac', 'why'], talk: ['who', 'notes'],
  bag: ['ready', 'drink', 'pin', 'add'], gear: ['wear', 'attune', 'ready'], party: ['join', 'share'], summon: ['summon'],
};

/** Что пропускают чаще всего, по порядку: окно предложит то, чем игрок у себя ещё не пользовался (seen.js). */
export const EASY_TO_MISS = ['shades', 'frames', 'hurt', 'attack', 'undo', 'dim', 'onme', 'places', 'ready', 'react', 'marks', 'after', 'boosts', 'short', 'ac', 'pin', 'notes', 'conds'];
