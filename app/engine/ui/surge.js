// @ts-check
// Волна дикой магии (волна 1): чародей с происхождением «Дикая магия». Мастер просит к20 после заклинания —
// одна кнопка; «1» — таблица к100, строка своим текстом. Мастер вернул «Поток хаоса» — сразу таблица.
// При «Контролируемом хаосе» (два броска) или когда строке не хватает числа (сколько существ) выпавшее ждёт выбора.
// Экран ничего не считает: броски, лечение, урон, заклинание строки — ядро (surge, surge.pick).

import { surgeTexts } from '../../texts/ru/features/index.js';
import { el, say, sayMarked } from './tabs/parts.js';
import { fixPart, resFixes } from './fix.js';
import { deedBtn, softBtn } from './kit.js';
import { tileEl } from './tile.js';
import { tray, settle } from './picks.js';
import { modeSwitch } from './modes.js';
import { partHead } from './heads.js';

/** У героя есть волна. @param {any} ctx */
export const hasSurge = (ctx) => !!ctx.sheet?.hooks?.['wild-surge'];

/** Номер строки словами: «01–02». @param {any} ctx @param {string} id */
function rowName(ctx, id) {
  const tid = ctx.sheet.hooks['wild-surge'];
  const t = ctx.rules.features.get(tid)?.f.table;
  const r = t?.rows.find((/** @type {any} */ x) => x.id === id);
  const p = (/** @type {number} */ n) => String(n).padStart(2, '0');
  return r ? (r.lo === r.hi ? p(r.lo) : `${p(r.lo)}–${p(r.hi)}`) : '';
}

/** Итог волны строкой: что выпало и что ядро уже сделало. @param {any} ctx @param {any} s out.surge */
export function surgeWords(ctx, s) {
  if (!s) return '';
  if (s.d20 !== undefined && s.d20 !== 1) return `к20: ${s.d20}. Волны нет.`;
  const head = s.d20 === 1 ? 'к20: 1. Волна! ' : '';
  if (s.wait) return `${head}к100: ${s.rolls.join(' и ')}. Выберите, что взять: «Поток хаоса» на «Персонаже».`;
  return `${head}к100: ${s.roll}. ${plain(surgeTexts[s.row]?.f || '')}`.trim();
}

/** Текст строки без меток. @param {string} f */
const plain = (f) => f.replace(/\{[dhre](?::[a-z]+)?\|([^{}]*)\}/g, '$1');

/** Что ядро досчитало к строке: кость, урон, лечение, спасбросок. @param {any} ctx @param {any} s */
function factsOf(ctx, s) {
  const log = ctx.hero.log || [];
  const total = (/** @type {string} */ id) => log.find((/** @type {any} */ x) => x.id === id)?.total;
  const out = [];
  if (s.die !== undefined) out.push(`Выпало на кости строки: ${s.die}.`);
  if (s.dmg?.length) out.push(`Урон: ${s.dmg.map(total).filter((/** @type {any} */ x) => x !== undefined).join(' + ')}.`);
  if (s.heal !== undefined) out.push(`Вернулось хитов: ${s.heal}.`);
  if (s.saved !== undefined) out.push(s.saved ? 'Спасбросок удался: эффект не подействовал.' : 'Спасбросок провален.');
  if (s.spell?.missing) out.push('Это заклинание ещё не внесено в приложение: сыграйте его словами с мастером.');
  if (s.skip) out.push('Повторный бросок: эта строка в этот раз ничего не даёт.');
  return out.join(' ');
}

/** Показать строку таблицы: номер, текст, досчитанное. @param {any} ctx @param {HTMLElement} box @param {any} s */
function rowBlock(ctx, box, s) {
  box.append(partHead(`к100: ${s.roll} · строка ${rowName(ctx, s.row)}`));
  const t = surgeTexts[s.row]?.f;
  if (t) sayMarked(box, t);
  const f = factsOf(ctx, s);
  if (f) box.append(el('p', 'gr-note', f));
}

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
    const out = el('p', 'ft-note');
    pickBlock(ctx, box, ctx.hero.state.surge, out, (/** @type {any} */ x) => surgeShow(ctx, at, x));
  } else if (s.row === undefined) box.append(el('p', 'ft-note', `к20: ${s.d20}. Волны нет.`));
  else rowBlock(ctx, box, s);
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
        else rowBlock(ctx, box, last);
      }
      if (wait?.due) {
        say(box, 'На к20 выпала единица: случается волна дикой магии. Что именно, решит бросок к100 по таблице.');
        const b = deedBtn('Бросить к100', () => play({ t: 'surge', how: 'due' }));
        box.append(b, out);
        return;
      }
      if (wait) {
        pickBlock(ctx, box, wait, out, (/** @type {any} */ s) => surgeSheet(ctx, s));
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
 * Выбор из двух бросков («Контролируемый хаос») и число существ, если строке его не хватает.
 * @param {any} ctx @param {HTMLElement} box @param {{table:string, rolls:number[]}} wait @param {HTMLElement} out
 * @param {(s: any) => void} done строка сыграна (out.surge)
 */
function pickBlock(ctx, box, wait, out, done) {
  const t = ctx.rules.tables.get(wait.table)?.t;
  const rowOf = (/** @type {number} */ v) => t?.rows.find((/** @type {any} */ r) => v >= r.lo && v <= r.hi);
  say(box, wait.rolls.length > 1 ? 'Выпало два броска по таблице: выберите, какой случится.' : 'Строке нужно ещё одно число, чтобы сработать.');
  for (const v of wait.rolls) {
    const row = rowOf(v);
    const card = el('div', 'sg-card');
    rowBlock(ctx, card, { roll: v, row: row?.id });
    const take = deedBtn(wait.rolls.length > 1 ? `Взять ${v}` : 'Дальше', () => pick(v));
    card.append(take);
    box.append(card);
  }
  box.append(out);
  /** @param {number} v @param {any} [opts] */
  function pick(v, opts) {
    const r = ctx.play({ t: 'surge.pick', roll: v, ...(opts ? { opts } : {}) }, () => ctx.redraw());
    if (r.no?.need) {
      out.replaceChildren(el('span', '', r.no.n));
      out.append(modeSwitch(r.no.need.from.map((/** @type {any} */ n) => ({ v: n, n: String(n) })), undefined, (n) => pick(v, { [r.no.need.field]: n }), { label: r.no.n, hide: true, again: true, key: 'surge' }));
      return;
    }
    if (r.no) { out.textContent = r.no.n; return; }
    ctx.redraw();
    done(r.out.surge);
  }
}
