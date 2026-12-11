// @ts-check
// Волна дикой магии (волна 1): чародей с происхождением «Дикая магия». Мастер просит к20 после заклинания —
// одна кнопка; «1» — таблица к100, строка своим текстом. Мастер вернул «Поток хаоса» — сразу таблица.
// При «Контролируемом хаосе» (два броска) или когда строке не хватает числа (сколько существ) выпавшее ждёт выбора.
// Экран ничего не считает: броски, лечение, урон, заклинание строки — ядро (surge, surge.pick).

import { surgeTexts } from '../../texts/ru/features/index.js';
import { el, btn, say, sayMarked } from './tabs/parts.js';
import { resFix } from './fix.js';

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
  box.append(el('h3', 'gr-h', `к100: ${s.roll} · строка ${rowName(ctx, s.row)}`));
  const t = surgeTexts[s.row]?.f;
  if (t) sayMarked(box, t);
  const f = factsOf(ctx, s);
  if (f) box.append(el('p', 'gr-note', f));
}

/**
 * Кнопка под заклинанием, после которого мастер может попросить к20.
 * @param {any} ctx
 */
export function surgeAsk(ctx) {
  const p = el('p', 'drawer-foot sg-ask');
  const b = btn('cond-b sg-go', () => surgeSheet(ctx));
  b.textContent = 'Мастер попросил к20 на волну ›';
  p.append(b);
  return p;
}

/**
 * Шторка волны дикой магии.
 * @param {any} ctx @param {any} [last] итог только что сделанного броска (out.surge)
 */
export function surgeSheet(ctx, last) {
  const wait = ctx.hero.state?.surge;
  const tides = ctx.sheet.res?.['tides-of-chaos'];
  ctx.drawer.show({
    title: 'Волна дикой магии', sub: wait ? 'ждёт выбора' : tides ? `Поток хаоса ${tides.left ? 'готов' : 'потрачен'}` : '',
    body: (box) => {
      const out = el('p', 'gr-todo');
      if (last && !wait) {
        if (last.d20 !== undefined && last.d20 !== 1) box.append(el('p', 'gr-note', `к20: ${last.d20}. Волны нет.`));
        else {
          if (last.d20 === 1) box.append(el('p', 'gr-note', 'к20: 1. Волна дикой магии!'));
          rowBlock(ctx, box, last);
        }
      }
      if (wait) {
        pickBlock(ctx, box, wait, out);
        return;
      }
      if (!last) {
        say(box, 'После вашего заклинания 1 круга и выше мастер может попросить бросить к20. На «1» случается волна: бросок по таблице к100, и строка срабатывает сразу. «Поток хаоса» после волны возвращается.');
        if (tides) say(box, '«Поток хаоса»: один раз дать себе преимущество на атаку, проверку или спасбросок. Вернётся после долгого отдыха или после волны.');
      }
      const d20 = btn('go', () => play({ t: 'surge', how: 'd20' }));
      d20.textContent = last ? 'Мастер снова попросил к20' : 'Мастер попросил к20';
      box.append(d20);
      if (tides && !tides.left) {
        const tb = btn('go go-2', () => play({ t: 'surge', how: 'table' }));
        tb.textContent = 'Мастер вернул «Поток хаоса»: бросок по таблице';
        box.append(tb);
      }
      box.append(out);
      if (tides) resFix(ctx, box, 'tides-of-chaos', () => surgeSheet(ctx));
      /** @param {any} cmd */
      function play(cmd) {
        const r = ctx.play(cmd);
        if (r.no) { out.textContent = r.no.n; return; }
        ctx.redraw();
        surgeSheet(ctx, r.out.surge);
      }
    },
  });
}

/**
 * Выбор из двух бросков («Контролируемый хаос») и число существ, если строке его не хватает.
 * @param {any} ctx @param {HTMLElement} box @param {{table:string, rolls:number[]}} wait @param {HTMLElement} out
 */
function pickBlock(ctx, box, wait, out) {
  const t = ctx.rules.tables.get(wait.table)?.t;
  const rowOf = (/** @type {number} */ v) => t?.rows.find((/** @type {any} */ r) => v >= r.lo && v <= r.hi);
  say(box, wait.rolls.length > 1 ? 'Выпало два броска по таблице: выберите, какой случится.' : 'Строке нужно ещё одно число, чтобы сработать.');
  for (const v of wait.rolls) {
    const row = rowOf(v);
    const card = el('div', 'sg-card');
    rowBlock(ctx, card, { roll: v, row: row?.id });
    const take = btn('go', () => pick(v));
    take.textContent = wait.rolls.length > 1 ? `Взять ${v}` : 'Дальше';
    card.append(take);
    box.append(card);
  }
  box.append(out);
  /** @param {number} v @param {any} [opts] */
  function pick(v, opts) {
    const r = ctx.play({ t: 'surge.pick', roll: v, ...(opts ? { opts } : {}) });
    if (r.no?.need) {
      out.replaceChildren(el('span', '', r.no.n));
      const nums = el('div', 'sg-nums');
      for (const n of r.no.need.from) {
        const b = btn('cond-b', () => pick(v, { [r.no.need.field]: n }));
        b.textContent = String(n);
        nums.append(b);
      }
      out.append(nums);
      return;
    }
    if (r.no) { out.textContent = r.no.n; return; }
    ctx.redraw();
    surgeSheet(ctx, r.out.surge);
  }
}
