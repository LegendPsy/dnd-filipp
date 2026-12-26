// Окно «Обучение» («?» на портрете): справка открытой вкладки, чего игрок ещё не пробовал, темы с уроками.
// Обычные карточки листа из готовых деталей (rows.js, heads.js); «‹ откуда пришли» ставит сама карточка.
import { say } from '../tabs/parts.js';
import { pickRow, rowList } from '../rows.js';
import { plural } from '../words.js';
import { partHead } from '../heads.js';
import { HELP, tabHelp } from '../tabs/help.js';
import { fightTop } from '../tabs/fight.js';
import { topicsFor, classTopic, lessonOf, fits, CLASSES, EASY_TO_MISS } from './plan.js';
import { doneSet, usedSet } from './seen.js';

/** @typedef {import('./steps.js').Lesson} Lesson @typedef {import('./steps.js').Topic} Topic */

/** Справа у темы: сколько в ней уроков, а когда начали, сколько пройдено. @param {Topic} t @param {Set<string>} done */
const score = (t, done) => {
  const n = t.lessons.length, d = t.lessons.filter((l) => done.has(l.id)).length;
  return d ? `${d} из ${n}` : `${n} ` + plural(n, 'урок', 'урока', 'уроков');
};
/** Строка справки: остаётся в списке, а не уходит в полосу действий карточки. @param {string} n @param {() => void} open */
const wordsRow = (n, open) => {
  const list = rowList([pickRow(n, 'коротко, словами', open, { go: true })]);
  list.dataset.stay = '';
  return list;
};
/** Чего игрок ещё не проходил и чем у себя не пользовался. @param {number} n @returns {Lesson[]} */
function untried(n) {
  const done = doneSet(), used = usedSet();
  return EASY_TO_MISS.map((id) => /** @type {Lesson} */ (lessonOf(id)))
    .filter((l) => fits(l) && !done.has(l.id) && !l.use?.some((u) => used.has(u))).slice(0, n);
}
/** Классы героя. @param {any} ctx @returns {string[]} */
const classesOf = (ctx) => Object.keys(ctx.sheet.levels || {});

/** Какой урок предложить после этого: следующий непройденный в его теме. @param {Lesson} l @param {Topic} [t] @returns {Lesson | null} */
export function nextOf(l, t) {
  if (!t) return null;
  const done = doneSet(), i = t.lessons.findIndex((x) => x.id === l.id);
  return t.lessons.slice(i + 1).find((x) => !done.has(x.id)) || null;
}

/** @param {any} ctx @param {() => void} [own] справка открытой вкладки */
export function learnSheet(ctx, own) {
  ctx.drawer.show({
    title: 'Обучение',
    body: (/** @type {HTMLElement} */ box) => {
      const done = doneSet();
      box.append(own ? wordsRow('Что на этой вкладке', own) : wordsRow('Что на каждой вкладке', () => helpList(ctx)));
      const miss = untried(3);
      if (miss.length) box.append(partHead('Вы ещё не пробовали', { s: true, cls: 'learn-part' }), rowList(miss.map((l) => pickRow(l.n, l.s, () => ctx.learn.start(l), { go: true }))));
      box.append(partHead('Уроки по темам', { s: true, cls: 'learn-part' }));
      say(box, 'Каждый около минуты, на настоящем листе. Герой пробный, с вашим ничего не случится.');
      const topics = topicsFor(classesOf(ctx)).map((t) => pickRow(t.n, t.s, () => topicSheet(ctx, t), { go: true, side: score(t, done) }));
      topics.push(pickRow('Другие классы', 'если выбираете нового героя', () => classList(ctx), { go: true }));
      box.append(rowList(topics));
      if (own) box.append(partHead('Справка', { s: true, cls: 'learn-part' }), wordsRow('Что на каждой вкладке', () => helpList(ctx)));
    },
  });
}

/** Тема: её уроки. Нажали строку, и урок начался. @param {any} ctx @param {Topic} t */
export function topicSheet(ctx, t) {
  ctx.drawer.push({
    title: t.n, sub: t.s,
    body: (/** @type {HTMLElement} */ box) => {
      const done = doneSet();
      box.append(rowList(t.lessons.map((l) => pickRow(l.n, l.s, () => ctx.learn.start(l, t), { go: true, side: done.has(l.id) ? 'пройден' : '' }))));
    },
  });
}

/** Умения остальных классов. @param {any} ctx */
function classList(ctx) {
  ctx.drawer.show({
    title: 'Другие классы', sub: 'что умеет каждый',
    body: (/** @type {HTMLElement} */ box) => {
      const done = doneSet(), mine = classesOf(ctx);
      box.append(rowList(CLASSES.filter((c) => !mine.includes(c)).map(classTopic).map((t) => pickRow(t.n, t.s, () => topicSheet(ctx, t), { go: true, side: score(t, done) }))));
    },
  });
}

/** Справка по вкладкам, собранная в одном месте. @param {any} ctx */
function helpList(ctx) {
  ctx.drawer.show({
    title: 'Что на каждой вкладке', sub: 'справка',
    body: (/** @type {HTMLElement} */ box) => {
      const row = (/** @type {string} */ n, /** @type {() => void} */ open) => pickRow(n, '', open, { go: true });
      const tab = (/** @type {string} */ id) => row(HELP[id].title, () => tabHelp(ctx, id));
      box.append(rowList([tab('char'), tab('talk'), row('Бой', () => fightTop(ctx).help()), tab('bag'), tab('gear'), tab('summon'), tab('party')]));
    },
  });
}
