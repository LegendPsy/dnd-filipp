// ОБЩИЕ ДЕТАЛИ ОКОН СВОИХ МЕХАНИК (показ одобрен Алексеем 2026-12-25). Окно знамения, чародейства, луны, воззваний, книги
// собрано из одних и тех же частей: заголовок с полосой дел, сетка мест «отметить одно», строка с пояснением, плашка
// «что действует», запас знаками. Кнопки, половинки, плитки и поля берутся готовые (kit.js, modes.js, tile.js, fields.js),
// здесь только то, как они складываются. Вид: feature.css (общее) и own.css (рисунки). Новое окно собирать отсюда.
//
// ЗАКОН ЗНАКОВ (Алексей 2026-12-25): «использовать те иконки, которые мы уже разработали… сколько из сколько рисовать
// визуально, а не текстом». Запас рисуют pips и meter, круг и ячейки рисует slotMark, как строка ячеек на «Бое».
import { el, btn, useBtn, sayMarked } from './parts.js';
import { softBtn as soft } from '../kit.js';
import { partHead } from '../heads.js';
import { fromTo } from '../nums.js';
import { roman } from '../words.js';
import { actsOf } from '../drawer.js';
import { resLook, slotGems } from '../res.js';
import { tray, settle } from '../picks.js';
import { tile } from '../tile.js';
import { soulCell } from '../souls.js';
import { optionTexts } from '../../../texts/ru/features/index.js';
import { noLine, askNeed, openPinned, atkSheet } from './fight.js';

export { el, btn, useBtn };

// ——— слова и строки ———
export const p = (/** @type {string} */ t, cls = 'so-p') => el('p', cls, t);
/** Тихое пояснение. @param {string} t */
export const note = (t) => p(t, 'ps-note');
/** Строка под кнопкой. @param {string} t */
export const foot = (t) => p(t, 'drawer-foot');
/** Малый заголовок раздела окна. @param {string} t @param {any} [o] */
export const head = (t, o = {}) => partHead(t, { s: true, cls: 'ps-h', ...o });
export const cap = (/** @type {string} */ t) => (t ? t[0].toUpperCase() + t.slice(1) : t);
export const low = (/** @type {string} */ t) => (t ? t[0].toLowerCase() + t.slice(1) : t);

// ——— что есть у героя ———
export const actOf = (/** @type {any} */ ctx, /** @type {string} */ id) => (ctx.sheet.acts || []).find((/** @type {any} */ a) => a.id === id);
/** Действует ли сейчас. @param {any} ctx @param {string} id */
export const onAct = (ctx, id) => (ctx.hero.state?.act || []).find((/** @type {any} */ a) => a.id === id);
export const lvlOf = (/** @type {any} */ ctx, /** @type {string} */ cls) => ctx.sheet.levels?.[cls] || 0;
export const hasFeat = (/** @type {any} */ ctx, /** @type {string} */ id) => (ctx.sheet.feats || []).some((/** @type {any} */ f) => f.id === id && !f.no);

/** Рисунок. @param {string} cls @param {string} box viewBox @param {string} html */
export function svg(cls, box, html) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', box);
  s.setAttribute('class', cls);
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = html;
  return s;
}

/**
 * Слова кнопки «Использовать». @param {HTMLButtonElement} b @param {string} t
 * @param {boolean} [wait] ещё не выбрано, что сделать: кнопка тусклая (kit.css) и не нажимается, слова говорят, чего не хватает
 */
export const relabel = (b, t, wait) => { const w = b.querySelector('.use-btn-t'); if (w) w.textContent = t; if (wait !== undefined) b.disabled = wait; };

/** Тихая кнопка: со своим классом стоит там, где её поставили, и в полосу дел не поднимается. @param {string} n @param {() => void} fn @param {string} [cls] */
export function softBtn(n, fn, cls) {
  const b = soft(n, fn, cls);
  if (cls) b.dataset.stay = '';
  return b;
}

/**
 * Окно: тело, полоса дел под названием (top) и строка ответа ядра (out).
 * @param {any} ctx @param {string} title @param {string} sub @param {(box: HTMLElement, top: HTMLElement, out: HTMLElement) => void} body
 * @param {Partial<import('../drawer.js').DrawerSpec>} [spec] остальное об окне (stay: leave.js)
 */
export function win(ctx, title, sub, body, spec) {
  ctx.drawer.push({ ...spec, title, sub, body: (/** @type {HTMLElement} */ box) => {
    const out = el('p', 'drawer-foot'), top = actsOf(box);
    out.setAttribute('aria-live', 'polite');
    body(box, top, out);
    top.append(out);
  } });
}

/**
 * Шаг игры из окна. Закрыть ли окно, решает лист (leave.js); со stay шаг не последний, и окно рисует следующий.
 * @param {any} ctx @param {HTMLElement} out @param {any} cmd
 * @param {{stay?: (r: any) => void, why?: string, done?: (r: any) => void, again?: () => void}} [o] why — почему окно остаётся, словами (обязательно к stay); again — открыть окно заново после отказа
 */
export function go(ctx, out, cmd, o = {}) {
  const r = o.stay ? ctx.stay(o.why || 'шаг не последний', () => ctx.play(cmd)) : ctx.play(cmd);
  if (r.no) {
    if (r.no.need) askNeed(ctx, out, r.no, cmd, (c) => go(ctx, out, c, o));
    else noLine(ctx, out, r.no, o.again || (() => out.replaceChildren()));
    return null;
  }
  o.done?.(r);
  ctx.redraw();
  o.stay?.(r);
  return r;
}

/**
 * Сетка мест, где отмечают одно (та же деталь, что места безделушек).
 * @param {Array<{v?: any, pic?: Element | null, n: string, s?: string, off?: boolean, say?: string, empty?: boolean, cls?: string}>} cells
 *   empty — место пустое, не нажимается; off — сейчас нельзя; say — всё место словами
 * @param {any} now @param {(v: any) => void} set @param {{cols?: number, cls?: string, label?: string}} [o]
 */
export function pickGrid(cells, now, set, o = {}) {
  const g = el('div', 'so-grid ow-grid' + (o.cls ? ' ' + o.cls : ''));
  if (o.cols) g.style.gridTemplateColumns = `repeat(${o.cols}, minmax(0, 1fr))`;
  g.dataset.stay = '';
  g.setAttribute('role', 'radiogroup');
  if (o.label) g.setAttribute('aria-label', o.label);
  /** @type {Array<[HTMLElement, any]>} */
  const bs = [];
  const mark = (/** @type {any} */ v) => bs.forEach(([b, x]) => { b.classList.toggle('is-pick', x === v); b.setAttribute('aria-checked', String(x === v)); });
  for (const c of cells) {
    const what = [...(c.pic ? [c.pic] : []), ...(c.n ? [el(c.empty ? 'span' : 'b', '', c.n)] : []), ...(c.s ? [el('small', '', c.s)] : [])];
    if (c.empty) { const f = el('span', 'so-free'); f.append(...what); g.append(f); continue; }
    const b = /** @type {HTMLButtonElement} */ (soulCell(what, () => { mark(c.v); set(c.v); }, true));
    if (c.cls) b.classList.add(c.cls);
    if (c.off) b.disabled = true;
    if (c.say) b.setAttribute('aria-label', c.say);
    bs.push([b, c.v]);
    g.append(b);
  }
  mark(now);
  return g;
}

/**
 * Строка: имя, пометка справа, слова под ними. С tap это кнопка, без него просто строка.
 * @param {string} n @param {string | Element} side @param {string} text @param {(() => void) | null} [tap] @param {string} [cls]
 */
export function row(n, side, text, tap, cls = '') {
  const c = 'as-row' + (cls ? ' ' + cls : ''), b = tap ? btn(c, tap) : el('div', c);
  b.append(el('b', '', n), typeof side === 'string' ? el('small', '', side) : side);
  if (text) b.append(el('span', '', text));
  return b;
}
/** @param {Element[]} list */
export function rows(list) {
  const g = el('div', 'as-rows');
  g.dataset.stay = '';
  g.append(...list);
  return g;
}

/** Плашка: что действует, пока так. @param {string} n @param {string} text @param {boolean} [on] действует сейчас */
export function keep(n, text, on = true) {
  const k = el('div', 'so-keep' + (on ? ' is-on' : ''));
  k.append(el('b', '', n), el('span', '', text));
  return k;
}

// ——— запасы знаками ———
/** Один знак запаса; st: is-spent — потрачен, is-go — сейчас уйдёт, is-new — сейчас придёт. @param {string} id @param {any} r @param {string} [st] */
export const pip = (id, r, st = '') => el('i', `pip ${resLook(id, r?.src)}${st ? ' ' + st : ''}`);
/** Запас рядом знаков; go — сколько сейчас уйдёт. @param {string} id @param {any} r @param {string} [cls] @param {number} [go] */
export function pips(id, r, cls = '', go = 0) {
  const s = el('span', 'so-pips' + (cls ? ' ' + cls : ''));
  s.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < r.max; i++) s.append(pip(id, r, i >= r.left ? 'is-spent' : i >= r.left - go ? 'is-go' : ''));
  return s;
}
/** Запас: было и станет. @param {any} ctx @param {string} id @param {number} d на сколько изменится @param {string} [n] */
export function meter(ctx, id, d, n) {
  const r = ctx.sheet.res?.[id];
  if (!r) return el('span');
  const to = Math.max(0, Math.min(r.max, r.left + d));
  // до десяти знаков видно каждый, больше показывает полоска
  const m = fromTo({ n: '', sign: pip(id, r), kind: 'pool', ...(r.max <= 10 ? { under: pips(id, { ...r, left: Math.max(r.left, to) }, 'is-row', Math.abs(d)) } : {}) });
  m.set(n || r.n || r.src?.n || 'Запас', r.left, to, r.max);
  return m.el;
}
/**
 * Круг и его ячейки тем же видом, что строка ячеек на «Бое». @param {import('../res.js').SlotSet & {lvl: number}} sl строка sheet.slotsPay
 * @param {boolean} [go] одна сейчас уйдёт: та, что заплатит (крайняя горящая, ячейки договора раньше обычных)
 */
export function slotMark(sl, go) {
  const g = el('span', 'tk-slot ow-slot'), ps = el('span', 'pips'), gems = slotGems(sl, { cls: 'pip-gem' });
  if (go) gems.filter((p) => !p.classList.contains('is-spent')).pop()?.classList.add('is-go');
  ps.classList.toggle('is-many', gems.length > 4);
  ps.append(...gems);
  g.append(el('b', '', roman(sl.lvl)), ps);
  return g;
}

/**
 * «Ударить: Длинный меч»: из окна приёмов, выстрелов и рун к удару, на котором они срабатывают.
 * @param {any} ctx @param {(a: any) => boolean} [fit] каким оружием (нет — любым, что наготове) @param {string} [word]
 */
export function strikeBtn(ctx, fit = () => true, word = 'Ударить') {
  const a = (ctx.sheet.attacks || []).find((/** @type {any} */ x) => x.kind === 'weapon' && x.ready && fit(x));
  return a ? useBtn(() => { atkSheet(ctx, a); }, { label: `${word}: ${a.n}` }) : null;
}

/** Плитки умений внутри окна: та же деталь, что на «Бое». @param {any} ctx @param {string} place имя места @param {string[]} ids */
export function acts(ctx, place, ids) {
  const list = ids.map((x) => actOf(ctx, x)).filter(Boolean);
  if (!list.length) return el('span');
  const g = tray(place, list.map((a) => tile(ctx, { kind: 'act', act: a }, () => { openPinned(ctx, { k: 'act', id: a.id }); })));
  g.dataset.stay = '';
  return settle(g);
}

// ——— взятые варианты (метамагия, воззвания) ———
/** @param {string} id @returns {{s?: string, f?: string, up?: string}} */
export const optText = (id) => /** @type {any} */ (optionTexts)[id] || {};
/** Описание варианта целиком. @param {any} ctx @param {any} o @param {string} [sub] */
export function optSheet(ctx, o, sub) {
  win(ctx, o.n, sub || '', (box) => {
    const t = optText(o.id);
    sayMarked(box, t.f || t.s || o.note || '');
    if (t.up) sayMarked(box, t.up);
  });
}
