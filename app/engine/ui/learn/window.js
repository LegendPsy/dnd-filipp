// Окно «Обучение» («?» на портрете): один урок к месту, четыре двери, справка словами. За дверью половинки тем и дорожка уроков.
// Обычные карточки листа из готовых деталей (heads.js, modes.js, steps.js); «‹ откуда пришли» ставит сама карточка.
import { el, btn } from '../tabs/parts.js';
import { pickRow, rowList } from '../rows.js';
import { deedBtn, softBtn } from '../buttons.js';
import { modeSwitch } from '../modes.js';
import { stepNode, stepIc } from '../steps.js';
import { lineIcon } from '../icons.js';
import { classGlyph } from '../class-signs.js';
import { partHead } from '../heads.js';
import { HELP, tabHelp } from '../tabs/help.js';
import { fightTop } from '../tabs/fight.js';
import { doorsFor, classDoor, magicTopics, lessonOf, fits, CLASSES, EASY_TO_MISS, BY_TAB } from './plan.js';
import { doneSet, usedSet } from './seen.js';

/** @typedef {import('./steps.js').Lesson} Lesson @typedef {import('./steps.js').Topic} Topic */

/** Галочка в кружке пройденного. */
const CHECK = '<path d="M6 12.8l4 4L18 8"/>';
/** Уроки, пройденные к прошлому открытию: новые кружки дорожки наполняются на глазах. @type {Set<string>} */
let known = doneSet();
/** Сколько уроков пройдено. @param {Lesson[]} l @param {Set<string>} done */
const passed = (l, done) => l.filter((x) => done.has(x.id)).length;
/** Классы героя. @param {any} ctx @returns {string[]} */
const classesOf = (ctx) => Object.keys(ctx.sheet.levels || {});
/** Герой колдует. @param {any} ctx */
const casts = (ctx) => (ctx.sheet.spells || []).length > 0;
/** Двери этого героя. @param {any} ctx */
const doors = (ctx) => doorsFor(classesOf(ctx), casts(ctx));

/**
 * Что предложить первым: к месту на открытой вкладке, потом что пропускают чаще всего. Пройденное и то, чем игрок
 * уже пользовался у себя, не предлагаем. @param {string} tab @returns {Lesson[]}
 */
function untried(tab) {
  const done = doneSet(), used = usedSet();
  return [...new Set([...(BY_TAB[tab] || []), ...EASY_TO_MISS])].map((id) => /** @type {Lesson} */ (lessonOf(id)))
    .filter((l) => fits(l) && !done.has(l.id) && !l.use?.some((u) => used.has(u)));
}

/** Какой урок предложить после этого: следующий непройденный в его теме. @param {Lesson} l @param {Topic} [t] @returns {Lesson | null} */
export function nextOf(l, t) {
  if (!t) return null;
  const done = doneSet(), i = t.lessons.findIndex((x) => x.id === l.id);
  return t.lessons.slice(i + 1).find((x) => !done.has(x.id)) || null;
}

/** Один урок к месту: «Начать» или «Другой». @param {any} ctx @param {Lesson[]} list */
function nowCard(ctx, list) {
  const box = el('section', 'lr-now');
  let i = 0;
  const draw = () => {
    const l = list[i], acts = el('div', 'lr-acts');
    acts.append(deedBtn('Начать', () => ctx.learn.start(l)));
    if (list.length > 1) acts.append(softBtn('Другой', () => { i = (i + 1) % list.length; draw(); }));
    acts.dataset.stay = '';
    box.replaceChildren(el('small', 'lr-now-t', 'Урок на минуту'), el('b', 'lr-now-n', l.n), el('p', 'lr-now-s', l.s), acts);
  };
  draw();
  return box;
}

/** Большая плитка-дверь: знак, имя, что за ней; полоска снизу появляется, когда начали. @param {import('./plan.js').Door} d @param {Set<string>} done @param {() => void} open */
function doorEl(d, done, open) {
  const all = d.topics.flatMap((t) => t.lessons), n = passed(all, done), b = btn('lr-door', open);
  const ic = el('span', 'lr-door-ic');
  if (d.cls) ic.innerHTML = classGlyph(d.cls); else ic.append(lineIcon(d.ic || ''));
  b.append(ic, el('b', '', d.n), el('span', 'lr-door-s', d.s));
  b.dataset.door = d.id;
  if (n) {
    const bar = el('i', 'lr-door-bar');
    bar.style.setProperty('--p', String(n / all.length));
    b.append(bar);
  }
  return b;
}
/** @param {Node[]} list */
const doorGrid = (list) => { const g = el('div', 'lr-doors'); g.dataset.stay = ''; g.append(...list); return g; };

/** @param {any} ctx @param {() => void} [own] справка открытой вкладки */
export function learnSheet(ctx, own) {
  ctx.drawer.show({
    title: 'Обучение',
    body: (/** @type {HTMLElement} */ box) => {
      const done = doneSet(), list = untried(/** @type {HTMLElement | null} */ (document.querySelector('.sheet'))?.dataset.tab || '');
      if (list.length) box.append(nowCard(ctx, list));
      box.append(partHead('Чему научиться', { s: true, cls: 'learn-part' }), doorGrid(doors(ctx).map((d) => doorEl(d, done, () => doorSheet(ctx, d)))));
      const help = el('div', 'lr-help');
      help.dataset.stay = '';
      if (own) help.append(softBtn('Об этой вкладке', own));
      help.append(softBtn(own ? 'О других' : 'Справка по вкладкам', () => helpList(ctx)));
      box.append(partHead('Прочитать словами', { s: true, cls: 'learn-part' }), help);
    },
  });
}

/** За дверью: половинки тем и дорожка уроков выбранной. @param {any} ctx @param {import('./plan.js').Door} d @param {string} [at] с какой темы */
function doorSheet(ctx, d, at) {
  ctx.drawer.push({
    title: d.n, sub: d.s,
    body: (/** @type {HTMLElement} */ box) => {
      const done = doneSet(), way = el('div', 'lr-way');
      const first = d.topics.find((t) => t.id === at) || d.topics.find((t) => passed(t.lessons, done) < t.lessons.length) || d.topics[0];
      const show = (/** @type {string} */ id) => trail(ctx, way, /** @type {Topic} */ (d.topics.find((t) => t.id === id)));
      if (d.topics.length > 1) box.append(modeSwitch(d.topics.map((t) => ({ v: t.id, n: t.w })), first.id, show, { label: 'Тема', hide: true, key: 'learn' }));
      way.dataset.stay = '';
      box.append(way);
      show(first.id);
      if (d.id === 'mine') box.append(softBtn('Другие классы', () => classList(ctx)));
    },
  });
}

/** Дорожка уроков: раскрыт один, остальные ждут одним словом. @param {any} ctx @param {HTMLElement} way @param {Topic} t */
function trail(ctx, way, t) {
  const done = doneSet(), was = known;
  known = done;
  /** @type {HTMLElement[]} */ const rows = [];
  const turn = (/** @type {number} */ at) => rows.forEach((r, i) => {
    r.classList.toggle('is-open', i === at);
    /** @type {HTMLElement} */ (r.querySelector('.lr-name')).setAttribute('aria-expanded', String(i === at));
  });
  t.lessons.forEach((l, i) => {
    const ok = done.has(l.id), row = el('div', 'lr-step' + (ok ? ' is-done' : '') + (ok && !was.has(l.id) ? ' is-fresh' : ''));
    const node = stepNode({ icon: ok ? stepIc('', CHECK) : el('i', 'st-gl', String(i + 1)) }), name = btn('lr-name', () => turn(row.classList.contains('is-open') ? -1 : i));
    node.classList.toggle('is-done', ok);
    name.append(el('b', '', l.n));
    const more = el('div', 'lr-more'), inner = el('div', 'lr-more-in');
    inner.append(el('p', '', l.s), ok ? softBtn('Пройти ещё раз', () => ctx.learn.start(l, t)) : deedBtn('Начать', () => ctx.learn.start(l, t)));
    more.append(inner);
    row.append(node, name, more);
    rows.push(row);
  });
  way.replaceChildren(...rows);
  const next = t.lessons.findIndex((l) => !done.has(l.id));
  if (next >= 0) rows[next].querySelector('.st-node')?.classList.add('is-now');
  turn(next);
}

/** Вернуться к дорожке темы после урока. @param {any} ctx @param {Topic} t */
export function topicSheet(ctx, t) {
  const d = doors(ctx).find((x) => x.topics.some((y) => y.id === t.id)) || (t.cls ? classDoor(t.cls) : { id: t.id, n: t.n, s: t.s, topics: [{ ...t, w: t.n }] });
  doorSheet(ctx, d, t.id);
}

/** Умения остальных классов: те же двери, помельче. @param {any} ctx */
function classList(ctx) {
  ctx.drawer.show({
    title: 'Другие классы', sub: 'если выбираете нового героя',
    body: (/** @type {HTMLElement} */ box) => {
      const done = doneSet(), mine = classesOf(ctx);
      const grid = doorGrid(CLASSES.filter((c) => !mine.includes(c)).map(classDoor).map((d) => doorEl({ ...d, n: (ctx.rules.classes?.get?.(d.cls)?.n) || d.n, s: '' }, done, () => doorSheet(ctx, d))));
      grid.classList.add('is-small');
      box.append(grid);
      if (!casts(ctx)) box.append(rowList(magicTopics().map((t) => pickRow(t.n, t.s, () => topicSheet(ctx, t), { go: true }))));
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
