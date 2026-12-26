// Окно «Обучение» («Настройки» → «Обучение»): чего игрок ещё не пробовал, темы с уроками, справка по разделам.
// Обычные карточки листа из готовых деталей (rows.js, heads.js, buttons.js); «‹ откуда пришли» ставит сама карточка.
import { say } from '../tabs/parts.js';
import { pickRow, rowList } from '../rows.js';
import { partHead } from '../heads.js';
import { goldBtn, softBtn } from '../buttons.js';
import { HELP, tabHelp } from '../tabs/help.js';
import { fightTop } from '../tabs/fight.js';
import { PLAN } from './plan.js';
import { doneSet, untried } from './seen.js';

/** @typedef {import('./plan.js').Lesson} Lesson @typedef {import('./plan.js').Topic} Topic */

/** Справа у темы: сколько в ней уроков, а когда начали, сколько пройдено. @param {Topic} t @param {Set<string>} done */
const score = (t, done) => {
  const n = t.lessons.length, d = t.lessons.filter((l) => done.has(l.id)).length;
  if (d) return `${d} из ${n}`;
  return `${n} ${n % 10 === 1 && n !== 11 ? 'урок' : n % 10 > 1 && n % 10 < 5 && (n < 10 || n > 20) ? 'урока' : 'уроков'}`;
};

/** Строка в «Настройках». @param {any} ctx */
export function learnRow(ctx) {
  return pickRow('Обучение', 'уроки на пробном герое и справка', () => learnSheet(ctx), { go: true, cls: 'set-learn' });
}

/** @param {any} ctx */
export function learnSheet(ctx) {
  ctx.drawer.show({
    title: 'Обучение',
    body: (/** @type {HTMLElement} */ box) => {
      say(box, 'Каждый урок около минуты. Вы нажимаете сами, на настоящем листе, но герой пробный: с вашим ничего не случится.');
      const done = doneSet();
      const miss = untried(3);
      if (miss.length) box.append(partHead('Вы ещё не пробовали', { s: true, cls: 'learn-part' }), rowList(miss.map((l) => pickRow(l.n, '', () => lessonSheet(ctx, l), { go: true }))));
      box.append(partHead('Темы', { s: true, cls: 'learn-part' }), rowList(PLAN.map((t) => pickRow(t.n, t.s, () => topicSheet(ctx, t), { go: true, side: score(t, done) }))));
      const help = rowList([pickRow('Что на каждой вкладке', 'коротко, словами', () => helpList(ctx), { go: true })]);
      help.dataset.stay = ''; // строка списка, а не дело: в полосу действий карточки не поднимать
      box.append(partHead('Справка', { s: true, cls: 'learn-part' }), help);
    },
  });
}

/** Тема: её уроки. @param {any} ctx @param {Topic} t */
export function topicSheet(ctx, t) {
  ctx.drawer.show({
    title: t.n, sub: 'обучение',
    body: (/** @type {HTMLElement} */ box) => {
      const done = doneSet();
      box.append(rowList(t.lessons.map((l) => lessonRow(ctx, l, done))));
    },
  });
}

/** @param {any} ctx @param {Lesson} l @param {Set<string>} done */
const lessonRow = (ctx, l, done) => pickRow(l.n, l.s, () => lessonSheet(ctx, l), { go: true, side: done.has(l.id) ? 'пройден' : l.steps ? '' : 'скоро' });

/** Урок до начала: о чём он и как пройти. @param {any} ctx @param {Lesson} l */
function lessonSheet(ctx, l) {
  ctx.drawer.show({
    title: l.n, sub: 'урок',
    body: (/** @type {HTMLElement} */ box) => {
      say(box, l.s);
      if (!l.steps) { say(box, 'Этот урок ещё не собран.'); return; }
      box.append(goldBtn('Попробую сам', () => ctx.learn.start(l, 'try')), softBtn('Сначала покажите', () => ctx.learn.start(l, 'show')));
    },
  });
}

/** Прежняя справка «?» по вкладкам, собранная в одном месте. @param {any} ctx */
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
