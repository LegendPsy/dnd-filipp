// МЕТКА НА ВРАГЕ (Метка охотника, Сглаз, Клятва вражды, Добыча убийцы): один знак на всё приложение.
// Флажок стоит на плитке самой метки, на плитке удара, которому она помогает, и на половинке «Отмеченный» перед ударом
// (Алексей 2026-12-24 одобрил показ). Что метка даёт удару, считает ядро (offers.js markGain), здесь только слова и знак.
// Карточка стоящей метки и выбор «по кому бьёте» — tabs/mark.js.
import { el } from './tabs/parts.js';
import { markGain } from '../core/offers.js';
import { markedBy } from '../core/foes.js';
import { actRec } from '../core/ctx.js';
import { artAttr } from './sign-art.js';

/** Флажок. @returns {HTMLElement} */
export function flagSign() {
  const i = el('i', 'tk-mk tk-mk-flag');
  i.innerHTML = `<svg${artAttr('foe')} viewBox="0 0 16 16" aria-hidden="true"><path d="M4 1.6v12.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M4.9 2h8.6l-2.7 3.3 2.7 3.3H4.9z" fill="currentColor"/></svg>`;
  return i;
}

/** Враг, на котором стоит эффект. @param {any} ctx @param {any} a запись state.act */
export const foeOf = (ctx, a) => (ctx.hero.state?.foes || []).find((/** @type {any} */ f) => f.id === a.opts?.foe);

/** Все враги, на которых стоит эффект: метка с «Удвоенным заклинанием» лежит на двоих. @param {any} ctx @param {any} a @returns {any[]} */
export const foesOn = (ctx, a) => markedBy(a).map((id) => (ctx.hero.state?.foes || []).find((/** @type {any} */ f) => f.id === id)).filter(Boolean);

/** Имя, которое дал игрок; «Враг», «Враг 2» придумало приложение. @param {any} f */
export const foeName = (f) => (!f?.n || /^Враг( \d+)?$/.test(f.n) ? '' : f.n);

/** Метки героя, которые сейчас на живом враге: opts.foe — этот враг; метка на двоих — две записи. @param {any} ctx @returns {any[]} */
export const marksNow = (ctx) => (ctx.hero.state?.act || []).flatMap((/** @type {any} */ a) => foesOn(ctx, a).filter((f) => !f.down).map((f) => ({ ...a, opts: { ...a.opts, foe: f.id } })));

/**
 * Своя метка (умение или заклинание с выбранным врагом), если она стоит: и на том, кто уже упал, — её переносят.
 * @param {any} ctx @param {string} id
 */
export const markOf = (ctx, id) => (ctx.hero.state?.act || []).find((/** @type {any} */ a) => a.id === id && a.opts?.foe && foeOf(ctx, a) && actRec(ctx.rules, a)?.eff?.foe);

/** Подпись плитки метки: на ком стоит. @param {any} ctx @param {any} a */
export function markWho(ctx, a) {
  const on = foesOn(ctx, a), f = on[0];
  if (on.length > 1) return on.some((x) => x.down) ? 'один враг упал' : on.every(foeName) ? `на: ${on.map(foeName).join(', ')}` : 'на двух врагах';
  return f?.down ? 'враг упал' : foeName(f) ? `на: ${foeName(f)}` : 'на враге';
}

/** @type {WeakMap<object, Map<string, string>>} */
const GAIN = new WeakMap();

/**
 * Что удар получает от меток на этом враге, словами: «+1к6 к урону», «преимущество». Пусто — ничего.
 * @param {any} ctx @param {any} a строка sheet.attacks @param {string} foe
 */
export function gainWords(ctx, a, foe) {
  const by = a.uid || a.with, key = `${by}|${foe}`;
  let m = GAIN.get(ctx.hero);
  if (!m) GAIN.set(ctx.hero, m = new Map());
  const was = m.get(key);
  if (was !== undefined) return was;
  const g = markGain(ctx.hero, { with: by, foe }, ctx.rules);
  // две метки по 1к6 — «2к6»
  /** @type {Map<string, number>} */
  const sum = new Map();
  const rest = [];
  for (const d of g?.dice || []) { const x = /^(\d*)d(\d+)$/.exec(d); if (x) sum.set(x[2], (sum.get(x[2]) || 0) + Number(x[1] || 1)); else rest.push(d.replace(/d/g, 'к')); }
  const dmg = [...[...sum].map(([f, n]) => `${n}к${f}`), ...rest, ...(g && g.plus > 0 ? [String(g.plus)] : [])];
  const w = !g ? '' : [dmg.length ? `+${dmg.join(' + ')} к урону` : '', g.adv ? 'преимущество' : '', g.crit ? 'критический удар' : ''].filter(Boolean).join(', ');
  m.set(key, w);
  return w;
}

/** Лучшее, что дают удару стоящие метки: словами для знака на его плитке. @param {any} ctx @param {any} a */
export function flagFor(ctx, a) {
  if (a.away) return '';
  for (const m of marksNow(ctx)) { const w = gainWords(ctx, a, m.opts.foe); if (w) return w; }
  return '';
}

/** Флажок с плитки словами, для описания (tile.js tileMarks). @param {string} w */
export const flagMark = (w) => ({
  k: /** @type {const} */ ('mark'), mark: flagSign, say: w, title: 'Метка на враге',
  text: `Флажок: на враге стоит ваша метка. ${w === 'метка стоит' ? 'Нажмите плитку, чтобы сменить врага или снять метку.' : `По отмеченному врагу: ${w}. Перед ударом выберите, по кому бьёте.`}`,
});
