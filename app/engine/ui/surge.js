// @ts-check
// Волна дикой магии: чародей с происхождением «Дикая магия». В чужие броски она не заходит (Алексей 2026-12-25: «мне не
// нравится, что она находится в этих бросках… надо её из бросков вынести»): своя плитка в «Запасах», своя карточка.
// На ней «Бросить 1к20» (попросил мастер), «Сразу 1к100» (мастер сразу назвал таблицу) и выбор, кто начинает к20 после
// заклинания: игрок, вопрос или сам кубик (surge-way.js; ждёт конца заклинания sheet.js surgeWatch).
// На каком числе волна и зовёт ли её «Поток хаоса» сам, говорит таблица героя (at, slot, auto): слова здесь берут числа у неё.
// «Укрощённая волна» (18 уровень по правилам 2024 года): вместо броска исход выбирают из списка.
// При «Контролируемом хаосе» (два броска) или когда строке не хватает числа (сколько существ) выпавшее ждёт выбора.
// Экран ничего не считает: броски, лечение, урон, заклинание строки — ядро (surge, surge.pick).

import { el } from './tabs/parts.js';
import { deedBtn, softBtn, stepBtn } from './kit.js';
import { throwCard } from './throw-card.js';
import { modeSwitch } from './modes.js';
import { surgeWay, setSurgeWay } from './surge-way.js';
import { stepRow } from './fields.js';
import { surgeResult, surgePeek, surgeRow, surgeTable } from './surge-result.js';
import { actsOf } from './drawer.js';
import { chooseOne, pickList } from './picks.js';
import { pickRow } from './rows.js';
import { textsOf } from './texts.js';

/** Умение волны: плитка в «Запасах» и в правой шторке, бросок просит мастер. */
export const SURGE_ACT = 'wild-magic-surge';

/** Умение, с которым исход выбирают, не бросая. */
export const TAME_ACT = 'tamed-surge';

/** Число волны на к20 словами: начало фразы. @param {any} ctx */
const atWord = (ctx) => (surgeTable(ctx)?.at ? String(surgeTable(ctx).at) : 'Единица');

/** К100 по таблице словами кнопки: при «Контролируемом хаосе» их два. @param {any} ctx */
const tableDie = (ctx) => (ctx.sheet.hooks?.['controlled-chaos'] ? '2к100' : '1к100');

/**
 * Низ карточки «Волна дикой магии»: бросок начинается здесь и только здесь, в чужие броски волна не заходит. Прошлая
 * волна не доиграна (закрыли окно после единицы) — карточка продолжает с того же места.
 * @param {any} ctx @param {HTMLElement} flow узел шагов карточки @param {boolean} [short] вопрос после заклинания: только кнопки
 */
export function surgeCard(ctx, flow, short) {
  const box = el('div', 'sg-own'), ask = el('div', 'sg-own-ask');
  const at = { flow, box, ask };
  const wait = ctx.hero.state?.surge;
  flow.append(box);
  if (wait && !wait.due) { box.dataset.more = ''; surgeShow(ctx, at, { wait: true }); return; }
  const roll = (/** @type {string} */ how) => () => surgeRoll(ctx, at, { t: 'surge', how, step: true });
  const how = wait?.due ? 'due' : 'd20';
  if (wait?.due) ask.append(el('p', 'ft-note', `${wait.auto ? '«Поток хаоса» вернулся к вам, и волна пришла сама.' : surgeTable(ctx)?.at ? `На к20 выпало ${surgeTable(ctx).at}.` : 'На к20 выпала единица.'} Что случится, решит бросок по таблице.`));
  else if (!short) ask.append(wayPart(ctx));
  const T = throwCard(ctx, { cmds: () => [{ t: 'surge', how, step: true }], fire: roll(how), ...(wait ? {} : { all: { n: `Сразу ${tableDie(ctx)}`, fire: roll('table') } }) });
  if (T.draw()) ask.append(T.zone, T.row);
  else {
    // к20 просят не чаще раза за ход; к100 мастер может назвать когда угодно
    const no = ctx.peek([{ t: 'surge', how, step: true }]).no;
    ask.append(el('p', 'ft-note', no?.code === 'once' ? 'В этот ход к20 на волну уже бросали. В следующий ход можно снова.' : no?.n || 'Сейчас бросить нельзя'));
    if (!wait) {
      const D = throwCard(ctx, { cmds: () => [{ t: 'surge', how: 'table', step: true }], fire: roll('table') });
      if (D.draw()) ask.append(D.zone, D.row);
    }
  }
  const tame = tameBtn(ctx);
  if (tame) ask.append(tame);
  box.append(ask);
}

/** «Укрощённая волна» ещё не потрачена: кнопка к списку исходов. @param {any} ctx @returns {HTMLElement | null} */
export function tameBtn(ctx) {
  const a = (ctx.sheet.acts || []).find((/** @type {any} */ x) => x.id === TAME_ACT);
  if (!a || a.ok === false || !ctx.sheet.res?.[TAME_ACT]?.left) return null;
  return softBtn('Выбрать исход', () => tameOpen(ctx, a), 'sg-tame');
}

/** Окно «Укрощённая волна»: исходы таблицы списком, нажали и подтвердили, итог здесь же. @param {any} ctx @param {any} a */
function tameOpen(ctx, a) {
  ctx.drawer.push({
    title: a.n || ctx.rules.acts.get(TAME_ACT)?.a?.n || '', sub: 'вместо броска по таблице, раз до продолжительного отдыха',
    stay: { use: 'исход читают в этом же окне' },
    body: (/** @type {HTMLElement} */ box) => {
      const at = el('div', 'sg-own'), list = surgeTable(ctx).rows.slice(0, -1), W = textsOf(ctx.rules), out = el('p', 'gr-todo');
      /** @param {any} row @param {any} [opts] */
      const take = (row, opts) => {
        const r = ctx.play({ t: 'use', act: TAME_ACT, opts: { row: row.id, ...opts } }, () => ctx.redraw());
        if (r.no) { out.textContent = r.no.n; return; }
        ctx.redraw();
        at.replaceChildren();
        actsOf(box).replaceChildren();
        surgeResult(ctx, at, r.out.surge);
      };
      const pick = chooseOne(actsOf(box), {
        wait: 'Выберите исход', word: (/** @type {any} */ x) => x.n,
        run: (x) => { if (!asksN(x)) { take(x); return; } actsOf(box).replaceChildren(); countBlock(ctx, at, x, (n) => take(x, { n }), out); },
      });
      const rows = list.map((/** @type {any} */ x) => {
        const b = pickRow(x.n, plainWords(W.row(x.id).f), () => pick(b, x));
        return { el: b, n: x.n };
      });
      at.append(pickList('surge.tame', rows, { rows: true }), out);
      box.append(at);
    },
  });
}
/** Слова таблицы без пометок кубиков: в строке списка бросать нечего. @param {string} s */
const plainWords = (s) => s.replace(/\{[a-z:]+\|([^}]*)\}/g, '$1');

/** Кто начинает к20 после заклинания. @param {any} ctx @returns {Record<string, string>} */
function waySay(ctx) {
  const t = surgeTable(ctx), after = t?.slot ? 'После заклинания чародея с ячейкой' : 'После заклинания 1 круга и выше';
  return {
    self: t?.slot ? `${after} нажимаете сами, раз в ход.` : 'Мастер попросил, и вы нажимаете сами.',
    ask: `${after} появится вопрос, бросать ли.`,
    auto: `${after} к20 полетит сам. ${t?.at ? `Выпало ${t.at}` : 'Выпала единица'}, и останется бросить по таблице.`,
  };
}
/** @param {any} ctx */
function wayPart(ctx) {
  const w = el('div', 'sg-way'), WAY_SAY = waySay(ctx);
  w.append(el('p', 'sg-way-t', 'К20 после заклинания'));
  const say1 = el('p', 'sg-way-say', WAY_SAY[surgeWay()]);
  say1.setAttribute('aria-live', 'polite');
  w.append(modeSwitch([{ v: 'self', n: 'Нажму сам' }, { v: 'ask', n: 'Спросить' }, { v: 'auto', n: 'Летит сам' }], surgeWay(), (v) => { setSurgeWay(v); say1.textContent = WAY_SAY[v]; ctx.redraw(); }, { label: 'К20 после заклинания', hide: true, key: 'surge-way' }), say1);
  return w;
}

/** @typedef {{flow: HTMLElement, box: HTMLElement, ask: HTMLElement}} SurgeAt узел шагов карточки, место волны в нём, кнопки броска */

/**
 * Бросок волны: к20, на единице к100 по таблице, итог на той же карточке.
 * @param {any} ctx @param {SurgeAt} at @param {any} cmd
 */
function surgeRoll(ctx, at, cmd) {
  const r = ctx.play(cmd, (/** @type {any} */ r2) => {
    ctx.redraw();
    // «Отменить бросок» («бросаю сам»): снова ждёт тот же бросок
    if (r2.cancelled) surgeShow(ctx, at, cmd.how === 'due' ? { due: true } : null);
  });
  if (r.no) {
    at.box.querySelector('.sg-no')?.remove();
    at.box.append(el('p', 'ft-note ft-no sg-no', r.no.n));
    return;
  }
  ctx.redraw();
  surgeShow(ctx, at, r.out.surge);
}

/**
 * Что показать после броска волны: ничего не случилось, ждёт к100, ждёт выбора, строка таблицы; null — снова вопрос.
 * @param {any} ctx @param {SurgeAt} at @param {any} s out.surge
 */
function surgeShow(ctx, at, s) {
  const { flow, box, ask } = at;
  const win = !!flow.closest('.r2-dock');
  if (win && (flow.children.length !== 1 || flow.firstChild !== box)) flow.replaceChildren(box);
  const pend = !!s && !!(s.due || s.wait);
  if (win) { if (pend) flow.dataset.pend = '1'; else delete flow.dataset.pend; }
  if (!s) { box.replaceChildren(ask); return; }
  box.replaceChildren();
  if (s.due) {
    box.append(el('p', 'ft-note', `${atWord(ctx)}: случается волна дикой магии. Что именно, решит бросок к100 по таблице.`));
    const b = deedBtn(`Бросить ${tableDie(ctx)}`, () => surgeRoll(ctx, at, { t: 'surge', how: 'due' }));
    box.append(b);
    ctx.trayAsk?.([{ n: b.textContent || '', main: true, go: () => b.click() }]);
  } else if (s.wait) {
    pickBlock(ctx, box, ctx.hero.state.surge, s.diff, (/** @type {any} */ x) => surgeShow(ctx, at, x));
  } else if (s.row === undefined) {
    // в окне броска это уже стоит под кубиком; без окна карточка остаётся на месте и ждёт следующей просьбы мастера
    if (!win) box.append(el('p', 'ft-note', `к20: ${s.d20}. Волны нет.`), ask);
  }
  else surgeResult(ctx, box, s);
}

/** Исход считает по числу существ: спросить, сколько их. @param {any} row */
const asksN = (row) => /\bn\b/.test(String(row?.heal ?? ''));

/**
 * Вопрос «сколько существ»: что случится, счётчик и бросок урона.
 * @param {any} ctx @param {HTMLElement} box @param {any} row @param {(n: number) => void} done @param {HTMLElement} out место отказа
 */
function countBlock(ctx, box, row, done, out) {
  const most = row.upTo?.n ?? 20;
  let n = 1;
  const val = el('b', 'step-v nq-n');
  val.setAttribute('aria-live', 'polite');
  const go = deedBtn('', () => done(n));
  const less = stepBtn(-1, () => set(n - 1), { say: 'Меньше на 1' });
  const more = stepBtn(1, () => set(n + 1), { say: 'Больше на 1' });
  const set = (/** @type {number} */ to) => {
    n = Math.max(0, Math.min(most, to));
    val.textContent = String(n);
    go.textContent = n ? 'Бросить урон' : 'Рядом никого';
    less.disabled = !n;
    more.disabled = n === most;
  };
  set(1);
  const w = surgePeek(ctx, row.lo);
  w.append(el('p', 'sgn-q', row.upTo ? `Сколько существ вы выбрали? До ${GEN[most] || most}, в 30 футах` : 'Сколько существ в 30 футах от вас?'), stepRow([less, more], val, { cls: 'nq-row' }));
  box.replaceChildren(w, go, out);
}
/** @type {Record<number, string>} */
const GEN = { 2: 'двух', 3: 'трёх', 4: 'четырёх' };

/**
 * Выпавшее ждёт игрока: какой из двух исходов случится («Контролируемый хаос») и сколько существ рядом, если исход
 * считает по ним. Вопрос стоит сразу, без лишнего «Дальше»; кнопка выбора названа самим исходом.
 * @param {any} ctx @param {HTMLElement} box @param {{rolls: number[]}} wait @param {any[] | undefined} diff что бросок уже поменял
 * @param {(s: any) => void} done строка сыграна (out.surge)
 */
function pickBlock(ctx, box, wait, diff, done) {
  const need = (/** @type {number} */ v) => asksN(surgeRow(ctx, v));
  const out = el('p', 'gr-todo');
  /** @param {number} v @param {any} [opts] */
  const take = (v, opts) => {
    const r = ctx.play({ t: 'surge.pick', roll: v, ...(opts ? { opts } : {}) }, () => ctx.redraw());
    if (r.no) { out.textContent = r.no.n; return; }
    ctx.redraw();
    done({ ...r.out.surge, diff: [...(r.out.surge.diff || []), ...(diff || [])] });
  };
  /** @param {number} v */
  const ask = (v) => countBlock(ctx, box, surgeRow(ctx, v), (n) => take(v, { n }), out);
  if (wait.rolls.length === 1) { ask(wait.rolls[0]); return; }
  box.append(el('p', 'sgn-q', 'Выпало два исхода. Какой случится?'));
  for (const v of wait.rolls) {
    const c = surgePeek(ctx, v);
    c.append(softBtn(surgeRow(ctx, v)?.n || '', () => (need(v) ? ask(v) : take(v))));
    box.append(c);
  }
  box.append(out);
}

/**
 * Волна в начале хода (исход «Хаос не утихает»): что дорисовать в шторке хода; нечего — undefined.
 * @param {any} ctx @param {any} r ответ ядра на turn.start @param {(draw: (box: HTMLElement) => void) => void} redo показать шторку хода заново
 * @returns {((box: HTMLElement) => void) | undefined}
 */
export function surgeTurn(ctx, r, redo) {
  const s = r?.out?.surge;
  if (!s) return undefined;
  if (!s.wait) return (box) => surgeResult(ctx, box, s);
  return (box) => {
    const at = el('div', 'sg-ask');
    box.append(at);
    if (ctx.hero.state.surge) pickBlock(ctx, at, ctx.hero.state.surge, s.diff, (x) => redo((b) => surgeResult(ctx, b, x)));
  };
}
