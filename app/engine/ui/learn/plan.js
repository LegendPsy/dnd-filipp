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
import { SECOND, TWO } from './two.js';
import { SHARE } from './share.js';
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
  { id: 'grow', n: 'Новый уровень', s: 'вырасти и не ошибиться', lessons: [...GROW, SECOND] },
  { id: 'role', n: 'Отыгрыш и записи', s: 'характер, обещания, имена', lessons: ROLE },
  { id: 'friends', n: 'Партия', s: 'друзья, казна, общие вещи', lessons: FRIENDS },
  { id: 'beings', n: 'Облики и призванные', s: 'когда вы не один или не вы', lessons: BEINGS },
  { id: 'two', n: 'Два класса', s: 'чьё заклинание, чем платить, свой список на день', lessons: TWO },
  { id: 'app', n: 'Приложение под себя', s: 'настройки, другой телефон, экран', lessons: APP },
];

/** Все уроки без повторов: общие и классов. @type {Lesson[]} */
export const LESSONS = [...PLAN.flatMap((t) => t.lessons), ...Object.values(CLASS).flatMap((c) => [...c.lessons, ...(c.subs || [])])];
/** @param {string} id @returns {Lesson | null} */
export const lessonOf = (id) => LESSONS.find((l) => l.id === id) || null;

/** Для каких классов есть уроки. */
export const CLASSES = Object.keys(CLASS);

/** Урок к месту на этом экране: телефон, планшет или компьютер. @param {Lesson} l */
export const fits = (l) => !l.on || (l.on === 'phone' ? !wide() : !!wide());

/**
 * ДВЕРИ: короткие ответы на «чему научиться», вместо одного длинного списка тем (Алексей 2026-12-26: «из-за того, что огромный
 * список, не хочется ничему учиться… к примеру, уроки по интерфейсу, по боёвке, по классу»). w — короткое имя темы на половинке.
 * own — дверь самого героя, во всю ширину рядом с дверью класса.
 * @typedef {{ id: string, n: string, s: string, ic?: string, cls?: string, own?: boolean, topics: (Topic & {w: string, door?: string})[] }} Door
 */
const DOORS = [
  { id: 'fight', n: 'Бой и броски', s: 'ударить, защититься, выжить', ic: 'tab-fight', topics: { rolls: 'Броски', fight: 'Ход', hp: 'Раны', state: 'На мне' } },
  { id: 'sheet', n: 'Понимать лист', s: 'жесты, цвета, значки', ic: 'act-search', topics: { first: 'Начало', signs: 'Подсказки', app: 'Под себя' } },
  { id: 'spells', n: 'Магия и облики', s: 'заклинания, звери, призыв', ic: 'tab-magic', topics: { magic: 'Колдовать', beings: 'Облики' } },
  { id: 'camp', n: 'Между боями', s: 'отдых, вещи, друзья', ic: 'rest-long', topics: { rest: 'Отдых', things: 'Вещи', grow: 'Уровень', role: 'Записи', friends: 'Друзья' } },
];
/** Кем играть. @type {Record<string, string>} */
const BE = {
  sorcerer: 'чародеем', wizard: 'волшебником', cleric: 'жрецом', druid: 'друидом', barbarian: 'варваром', fighter: 'воином', monk: 'монахом',
  paladin: 'паладином', ranger: 'следопытом', rogue: 'плутом', bard: 'бардом', warlock: 'колдуном', artificer: 'изобретателем',
};
/** В чём особенность класса, одной строкой. @type {Record<string, string>} */
const FEEL = {
  sorcerer: 'единицы чародейства и метамагия', wizard: 'книга, подготовка и ритуалы', cleric: 'божественный канал и лечение', druid: 'звериные облики и спутник',
  barbarian: 'ярость и безрассудство', fighter: 'второе дыхание и лишние удары', monk: 'очки ци и шквал ударов', paladin: 'кара и наложение рук',
  ranger: 'метка, враги и земли', rogue: 'скрытая атака и увёртки', bard: 'вдохновение и навыки', warlock: 'ячейки договора и воззвания', artificer: 'вливания и изобретения',
};
/** Тема под своим коротким именем, только с уроками для этого экрана. @param {Topic} t @param {string} w @param {string} door */
const short = (t, w, door) => ({ ...t, w, door, lessons: t.lessons.filter(fits) });
/** Общие уроки словами этого класса. @param {[string, string][]} [list] @returns {Lesson[]} */
const shared = (list = []) => list.map(([id, s]) => ({ .../** @type {Lesson} */ (lessonOf(id)), s }));

/**
 * ДВЕРЬ КЛАССА: только его особенности и все подклассы, а не то, что умеют все (Алексей 2026-12-26: «смысл обучения чародеям именно
 * особенностями чародея»). Две половинки у всех одни: «Класс» и «Подкласс».
 * @param {string} cls @returns {Door}
 */
export function classDoor(cls) {
  const own = CLASS[cls], add = SHARE[cls], id = 'cls-' + cls;
  const part = (/** @type {string} */ k, /** @type {string} */ w, /** @type {string} */ n, /** @type {Lesson[]} */ lessons) => short({ id: `${id}-${k}`, n, s: '', cls, lessons }, w, id);
  return { id, cls, n: `Играть ${BE[cls]}`, s: FEEL[cls], topics: [
    part('own', 'Класс', `Умения ${WHOSE[cls]}`, [...shared(add.lead), ...own.lessons, ...shared(add.more)]),
    part('subs', 'Подкласс', `Подклассы ${WHOSE[cls]}`, own.subs || []),
  ] };
}
/** Двери для всех: бой, лист, привал. @returns {Door[]} */
const commonDoors = () => DOORS.map((d) => ({ ...d, topics: Object.entries(d.topics).map(([id, w]) => short(/** @type {Topic} */ (PLAN.find((t) => t.id === id)), w, d.id)).filter((t) => t.lessons.length) }));
/** ДВЕРЬ ДВУХ КЛАССОВ: то, чего нет ни у одного из них порознь. Видна только герою нескольких классов. @returns {Door} */
const twoDoor = () => {
  const t = /** @type {Topic} */ (PLAN.find((x) => x.id === 'two'));
  return { id: 'two', n: TWO_N, s: 'чьё заклинание и какой ячейкой', ic: 'tab-char', own: true, topics: [short({ ...t, lessons: [SECOND, ...t.lessons] }, 'Два класса', 'two')] };
};
const TWO_N = 'Играть двумя классами';
/** Двери героя: его класс (у многоклассового каждый и общая), бой, лист, привал. @param {string[]} classes @returns {Door[]} */
export const doorsFor = (classes) => {
  const own = classes.filter((c) => CLASS[c]);
  return [...own.map(classDoor), ...(own.length > 1 ? [twoDoor()] : []), ...commonDoors()];
};
/** Дверь по её имени. @param {string} id @returns {Door | undefined} */
export const doorOf = (id) => (id.startsWith('cls-') ? classDoor(id.slice(4)) : id === 'two' ? twoDoor() : commonDoors().find((d) => d.id === id));

/** Где урок уже пройден, если не здесь: «у друида» или «в разделе „Бой и броски“». @param {string} door */
export const whereDone = (door) => (door.startsWith('cls-') ? `у ${WHOSE[door.slice(4)]}` : `в разделе «${door === 'two' ? TWO_N : DOORS.find((d) => d.id === door)?.n}»`);
/** У каких ещё классов есть этот урок: пройти его надо один раз. @param {string} id @param {string} [but] класс, у которого смотрим */
export function alsoAt(id, but) {
  const at = CLASSES.filter((c) => c !== but && Object.values(SHARE[c]).flat().concat(CLASS[c].lessons.map((l) => [l.id, ''])).some(([x]) => x === id)).map((c) => WHOSE[c]);
  return !at.length ? '' : at.length > 3 ? 'Засчитается и у других классов' : `Засчитается и у ${at.length > 1 ? at.slice(0, -1).join(', ') + ' и ' + at.at(-1) : at[0]}`;
}
