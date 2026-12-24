// @ts-check
// Волна дикой магии (волна 1): чародей с происхождением «Дикая магия». Мастер просит к20 после заклинания —
// одна кнопка; «1» — таблица к100, строка своим текстом. Мастер вернул «Поток хаоса» — сразу таблица.
// При «Контролируемом хаосе» (два броска) или когда строке не хватает числа (сколько существ) выпавшее ждёт выбора.
// Экран ничего не считает: броски, лечение, урон, заклинание строки — ядро (surge, surge.pick).

import { el, say } from './tabs/parts.js';
import { fixPart, resFixes } from './fix.js';
import { deedBtn, softBtn, stepBtn } from './kit.js';
import { tileEl } from './tile.js';
import { tray, settle } from './picks.js';
import { stepRow } from './fields.js';
import { surgeResult, surgePeek, surgeRow } from './surge-result.js';

/** У героя есть волна. @param {any} ctx */
export const hasSurge = (ctx) => !!ctx.sheet?.hooks?.['wild-surge'];

/**
 * Вопрос под заклинанием, после которого мастер может попросить к20.
 * flow — узел шагов заклинания: волна доигрывается здесь же, шагом того же применения (Алексей 2026-12-23: кнопка
 * «Мастер попросил кинуть 20-ку» «не работает»: она закрывала окно применения и открывала шторку, где та же кнопка
 * стояла ещё раз, а бросок назывался просто «Бросок»). Без flow (лечение из окна хитов) — шторка волны.
 * @param {any} ctx @param {HTMLElement} [flow]
 */
export function surgeAsk(ctx, flow) {
  const box = el('div', 'sg-ask');
  box.dataset.more = ''; // карточка ждёт ответа (sheet.js cardWaits)
  const b = tileEl({ kind: 'opt', id: 'surge', n: 'Дикая магия', lvl: 0, cost: '', gist: 'мастер попросил к20', res: null, spent: false }, () => (flow ? surgeRoll(ctx, { flow, box, ask: b }, { t: 'surge', how: 'd20', step: true }) : surgeSheet(ctx)), { cls: 'sg-go' });
  box.append(settle(tray('surge.ask', [b])));
  return box;
}

/** @typedef {{flow: HTMLElement, box: HTMLElement, ask: HTMLElement}} SurgeAt узел шагов заклинания, место волны в нём, кнопка-вопрос */

/**
 * Бросок волны из шагов заклинания: к20, на единице — к100 по таблице, итог здесь же. В окне применения
 * кубик летит в том же окне.
 * @param {any} ctx @param {SurgeAt} at @param {any} cmd
 */
function surgeRoll(ctx, at, cmd) {
  const r = ctx.play(cmd, (/** @type {any} */ r2) => {
    ctx.redraw();
    // «Отменить бросок» («бросаю сам»): снова ждёт тот же бросок
    if (r2.cancelled) surgeShow(ctx, at, cmd.how === 'due' ? { d20: 1, due: true } : null);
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
 * В окне применения заклинание уже закончено и на стекле лежит кубик волны: прежний итог уступает ей место.
 * @param {any} ctx @param {SurgeAt} at @param {any} s out.surge
 */
function surgeShow(ctx, at, s) {
  const { flow, box, ask } = at;
  const win = !!flow.closest('.r2-dock');
  if (win && (flow.children.length !== 1 || flow.firstChild !== box)) flow.replaceChildren(box);
  const pend = !!s && !!(s.due || s.wait);
  if (win) {
    if (pend) flow.dataset.pend = '1'; else delete flow.dataset.pend;
    // строка шагов окна: «Попадание — Урон — Волна»
    if (s) { flow.dataset.stepMore = 'Волна'; flow.dataset.step = '9'; }
  }
  if (!s) { box.replaceChildren(ask); return; }
  box.replaceChildren();
  if (s.due) {
    box.append(el('p', 'ft-note', 'Единица: случается волна дикой магии. Что именно, решит бросок к100 по таблице.'));
    const b = deedBtn('Бросить к100', () => surgeRoll(ctx, at, { t: 'surge', how: 'due' }));
    box.append(b);
    ctx.trayAsk?.([{ n: 'Бросить к100', main: true, go: () => b.click() }]);
  } else if (s.wait) {
    pickBlock(ctx, box, ctx.hero.state.surge, s.diff, (/** @type {any} */ x) => surgeShow(ctx, at, x));
  } else if (s.row === undefined) box.append(el('p', 'ft-note', `к20: ${s.d20}. Волны нет.`));
  else surgeResult(ctx, box, s);
}

/**
 * Шторка волны дикой магии («Поток хаоса» на «Персонаже»).
 * @param {any} ctx @param {any} [last] итог только что сделанного броска (out.surge)
 */
export function surgeSheet(ctx, last) {
  const wait = ctx.hero.state?.surge;
  const tides = ctx.sheet.res?.['tides-of-chaos'];
  ctx.drawer.show({
    title: 'Волна дикой магии', sub: wait ? (wait.due ? 'ждёт броска' : 'ждёт выбора') : tides ? `Поток хаоса ${tides.left ? 'готов' : 'потрачен'}` : '',
    body: (box) => {
      const out = el('p', 'gr-todo');
      /** @param {any} cmd */
      const play = (cmd) => {
        const r = ctx.play(cmd, (/** @type {any} */ r2) => { ctx.redraw(); if (r2.cancelled) surgeSheet(ctx); });
        if (r.no) { out.textContent = r.no.n; return; }
        ctx.redraw();
        surgeSheet(ctx, r.out.surge);
        // единица: к100 бросают в том же окне, следующей кнопкой
        if (r.out.surge?.due) ctx.trayAsk?.([{ n: 'Бросить к100', main: true, go: () => play({ t: 'surge', how: 'due' }) }]);
      };
      if (last && !wait) {
        if (last.row === undefined) box.append(el('p', 'gr-note', `к20: ${last.d20}. Волны нет.`));
        else surgeResult(ctx, box, last);
      }
      if (wait?.due) {
        say(box, 'На к20 выпала единица: случается волна дикой магии. Что именно, решит бросок к100 по таблице.');
        const b = deedBtn('Бросить к100', () => play({ t: 'surge', how: 'due' }));
        box.append(b, out);
        return;
      }
      if (wait) {
        pickBlock(ctx, box, wait, last?.diff, (/** @type {any} */ s) => surgeSheet(ctx, s));
        return;
      }
      if (!last) {
        say(box, 'После вашего заклинания 1 круга и выше мастер может попросить бросить к20. На «1» случается волна: бросок по таблице к100, и строка срабатывает сразу. «Поток хаоса» после волны возвращается.');
        if (tides) say(box, '«Поток хаоса»: один раз дать себе преимущество на атаку, проверку или спасбросок. Вернётся после долгого отдыха или после волны.');
      }
      const d20 = deedBtn(last ? 'Мастер снова попросил к20: бросить' : 'Мастер попросил к20: бросить', () => play({ t: 'surge', how: 'd20', step: true }));
      box.append(d20);
      if (tides && !tides.left) {
        const tb = softBtn('Мастер вернул «Поток хаоса»: бросок по таблице', () => play({ t: 'surge', how: 'table' }));
        box.append(tb);
      }
      box.append(out);
      if (tides) fixPart(ctx, box, resFixes(ctx, 'tides-of-chaos'), () => surgeSheet(ctx));
    },
  });
}

/**
 * Выпавшее ждёт игрока: какой из двух исходов случится («Контролируемый хаос») и сколько существ рядом, если исход
 * считает по ним. Вопрос стоит сразу, без лишнего «Дальше»; кнопка выбора названа самим исходом.
 * @param {any} ctx @param {HTMLElement} box @param {{rolls: number[]}} wait @param {any[] | undefined} diff что бросок уже поменял
 * @param {(s: any) => void} done строка сыграна (out.surge)
 */
function pickBlock(ctx, box, wait, diff, done) {
  const need = (/** @type {number} */ v) => /\bn\b/.test(String(surgeRow(ctx, v)?.heal ?? ''));
  const out = el('p', 'gr-todo');
  /** @param {number} v @param {any} [opts] */
  const take = (v, opts) => {
    const r = ctx.play({ t: 'surge.pick', roll: v, ...(opts ? { opts } : {}) }, () => ctx.redraw());
    if (r.no) { out.textContent = r.no.n; return; }
    ctx.redraw();
    done({ ...r.out.surge, diff: [...(r.out.surge.diff || []), ...(diff || [])] });
  };
  /** @param {number} v */
  const ask = (v) => {
    let n = 1;
    const val = el('b', 'step-v nq-n');
    val.setAttribute('aria-live', 'polite');
    const go = deedBtn('', () => take(v, { n }));
    const less = stepBtn(-1, () => set(n - 1), { say: 'Меньше на 1' });
    const more = stepBtn(1, () => set(n + 1), { say: 'Больше на 1' });
    const set = (/** @type {number} */ to) => {
      n = Math.max(0, Math.min(20, to));
      val.textContent = String(n);
      go.textContent = n ? 'Бросить урон' : 'Рядом никого';
      less.disabled = !n;
      more.disabled = n === 20;
    };
    set(1);
    const w = surgePeek(ctx, v);
    w.append(el('p', 'sgn-q', 'Сколько существ в 30 футах от вас?'), stepRow([less, more], val, { cls: 'nq-row' }));
    box.replaceChildren(w, go, out);
  };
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
