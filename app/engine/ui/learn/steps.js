// ИЗ ЧЕГО СОБИРАЮТ УРОК: короткие заготовки шагов. Сами уроки — first.js, fight.js, magic.js, things.js, classes.js; порядок — plan.js.
// Место на листе ищем по словам, которые видит игрок (find.js).
import { q, has, tile, btnOf, shown, tab, wordsOf, x } from './find.js';

/**
 * Шаг. say — что сделать, одной фразой; more — зачем, мелко; at — к чему относится (селектор или функция).
 * act — что делает игрок: tap (нажать at), hold (задержать на at палец), drag (перетащить at на to), swipe (провести по
 * экрану в сторону dir), type (вписать text в at); нет act — прочитать и нажать «Дальше».
 * long — перед тем как тащить, палец задерживают. done — чем шаг кончается, если не самим нажатием; skip — шаг сейчас не нужен;
 * wide — чем заменить шаг на планшете и компьютере, где шторок нет (null — ничем).
 * @typedef {string | (() => Element | null)} Where
 * @typedef {{ say: string, more?: string, at?: Where, to?: Where, act?: 'tap'|'hold'|'drag'|'swipe'|'type', long?: boolean, dir?: 'right'|'left', text?: string, done?: () => boolean, skip?: () => boolean, side?: 'top'|'bottom', wide?: Step | null }} Step
 */
/**
 * Урок. n — имя, s — о чём, can — что теперь умеет игрок (последняя строка урока); hero — класс пробного героя
 * (heroes.js, пусто — чародей), set — в каком он состоянии, before — что ядро делает до показа (бой уже идёт), tab — с какой вкладки начать; dice — что выпадет на кубиках
 * (грани → числа по порядку), чтобы слова урока совпали с экраном; use — команды ядра, по которым видно, что игрок этим
 * уже пользовался у себя (seen.js); party — учебная партия (none — её ещё нет, full — с друзьями), save — в «Настройках» есть
 * перенос на другой телефон; first — плитки, без которых урока нет: на «Бое» они стоят первыми, и на маленьком телефоне
 * тоже видны; on — где урок к месту: 'phone' телефон, 'hand' телефон и планшет, 'wide' планшет и компьютер, пусто — везде.
 * @typedef {{ id: string, n: string, s: string, can: string, steps: Step[], hero?: string, set?: (h: any) => void, before?: any[], tab?: string, dice?: Record<number, number[]>, use?: string[], first?: string[], party?: string, save?: boolean, on?: 'phone'|'hand'|'wide' }} Lesson
 * @typedef {{ id: string, n: string, s: string, lessons: Lesson[], cls?: string }} Topic
 */

/** Нажать. @param {string} say @param {Where} at @param {string} [more] @param {Partial<Step>} [o] @returns {Step} */
export const tap = (say, at, more, o) => ({ say, at, act: 'tap', ...(more ? { more } : {}), ...o });
/** Прочитать и нажать «Дальше». @param {string} say @param {string} more @param {Where} [at] @param {Partial<Step>} [o] @returns {Step} */
export const read = (say, more, at, o) => ({ say, more, ...(at ? { at } : {}), ...o });
/** Вписать. @param {string} say @param {Where} at @param {string} text @param {string} [more] @returns {Step} */
export const type = (say, at, text, more) => ({ say, at, act: 'type', text, ...(more ? { more } : {}) });
/** Закрыть карточку. @param {string} [say] @returns {Step} */
export const shut = (say = 'Закройте окно') => tap(say, x);

const left = () => !!q('.sheet.is-side-open'), right = () => !!q('.mg-layer.is-open');
/** @param {string} say @param {string} [more] @returns {Step} */
export const openLeft = (say, more) => ({ say, act: 'swipe', dir: 'right', done: left, side: 'bottom', wide: null, ...(more ? { more } : {}) });
/** @param {string} say @param {string} [more] @returns {Step} */
export const shutLeft = (say, more) => ({ say, act: 'swipe', dir: 'left', done: () => !left(), wide: null, ...(more ? { more } : {}) });
/** @param {string} say @param {string} [more] @returns {Step} */
export const openRight = (say, more) => ({ say, act: 'swipe', dir: 'left', done: right, side: 'bottom', wide: { say: 'Откройте вкладку «Умения»', at: tab('Умения'), act: 'tap', ...(more ? { more } : {}) }, ...(more ? { more } : {}) });
/** @param {string} say @param {string} [more] @returns {Step} */
export const shutRight = (say, more) => ({ say, act: 'swipe', dir: 'right', done: () => !right(), wide: { say: 'Вернитесь на «Бой»', at: tab('Бой'), act: 'tap' }, ...(more ? { more } : {}) });

/** Зелёная кнопка открытой карточки. */
export const USE = '.drawer.is-in .use-btn';
/** Плитка: нажать, откроется карточка. @param {string} n @param {string} [say] @param {string} [more] */
export const open = (n, say, more) => tap(say || `Нажмите «${n}»`, tile(n), more);
/** Кнопка по словам на ней. @param {string} words @param {string} [say] @param {string} [more] */
export const press = (words, say, more) => tap(say || `Нажмите «${words}»`, btnOf(words), more);

// ── окно броска ──
/** «Бросить …» в окне броска или на карточке. @param {string} [say] @param {string} [more] */
export const toss = (say = 'Бросайте', more = '') => tap(say, () => q('.r2-foot .r3-go') || q('.drawer.is-in .r3-go'), more);
/** Итог броска: кубик лёг, внизу уже есть следующая кнопка. */
export const RES = () => (q('.r2-foot .go:not(.r3-go)') ? q('.r2-res.is-shown') : null);
/** @param {string} say @param {string} more */
export const result = (say, more) => read(say, more, RES);
/** «Попал» или «Мимо». @param {string} w @param {string} say @param {string} [more] */
export const answer = (w, say, more) => tap(say, has('.r2-step', w), more);
/** @param {string} [say] @param {string} [more] */
export const ready = (say = 'Нажмите «Готово»', more = '') => tap(say, '.r2-done', more, { done: () => !q('.r2-layer.is-open') });
/** Плитка ячейки в вопросе «чем наложить». @param {string} n римская цифра круга @returns {() => HTMLElement | null} */
const slotTile = (n) => () => /** @type {HTMLElement[]} */ ([...document.querySelectorAll('.slot-tile')]).find((e) => shown(e) && wordsOf(e).startsWith(n + ' ')) || null;
/** Выбрать ячейку. @param {string} n @param {string} [more] */
export const slot = (n, more = '') => tap(`Выберите ячейку ${n} круга`, slotTile(n), more);
