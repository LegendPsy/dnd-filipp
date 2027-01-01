// СИЛЫ ПСИОНИКИ И ДИСЦИПЛИНЫ СТИХИЙ: что о них знает экран (показ одобрен Алексеем 2026-12-24). Здесь только смысл: какая
// это сила, сколько стоит, даром ли сейчас, что скажет плитка; рисуют общие детали (tile.js), окна — tabs/power.js.
// Числа берём из листа и правил, слова — из texts/ru/features/powers.js.

import { evaluate } from '../format/formula.js';
import { PSI_POOLS, isElement } from '../core/places.js';
import { psiTexts, elementTexts } from '../../texts/ru/features/powers.js';
import { gistDice } from './tile.js';
import { artAttr } from './sign-art.js';

/** Знаки стихий. */
const GLYPH = /** @type {Record<string, string>} */ ({
  fire: '<path d="M12.300 2c.6 3.800 5.900 6 5.900 12a6.200 6.200 0 0 1-12.400 0c0-2.600 1.300-4.300 2.600-5.700.3 1.500.9 2.300 1.700 2.700C9.700 7.600 10.600 4.400 12.300 2z"/>',
  water: '<path d="M12 2.500c3.200 4.200 6 7.500 6 11.200a6 6 0 0 1-12 0C6 10 8.800 6.700 12 2.500z"/>',
  air: '<path fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2.300 2.300 0 1 1-2.300 2.300"/>',
  earth: '<path d="M2.500 19.500 9 7l3.500 6L15 9.500l6.500 10z"/>',
});
GLYPH.all = `<g transform="scale(.5)">${GLYPH.fire}</g><g transform="translate(12) scale(.5)">${GLYPH.water}</g><g transform="translate(0 12) scale(.5)">${GLYPH.air}</g><g transform="translate(12 12) scale(.5)">${GLYPH.earth}</g>`;
/** Знак стихии на плитке. @param {string} e */
const elementGlyph = (e) => `<svg${artAttr(`el-${e}`)} class="el-${e}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${GLYPH[e]}</svg>`;

/** Кости псионики героя: у воина-плута с обеими силами запасов два. @param {any} ctx @returns {string[]} */
export const psiPools = (ctx) => PSI_POOLS.filter((id) => ctx.sheet.res?.[id]?.max > 0);

/**
 * Сила псионики: чей запас, цена костями, даром ли сейчас.
 * @param {any} ctx @param {any} a умение листа или заклинание листа (Телекинез)
 * @returns {{id: string, t: import('../../texts/ru/features/powers.js').PsiText, pool: string, r: any, price: number, free: boolean, open: boolean, v: import('../../texts/ru/features/powers.js').PsiNums} | null}
 */
export function psiOf(ctx, a) {
  const t = psiTexts[a?.id];
  if (!t || a.item) return null;
  const raw = ctx.rules.acts?.get?.(a.id)?.a;
  const pay = [...(raw?.pay || []), ...(raw?.payAlt || [])].find((/** @type {any} */ p) => PSI_POOLS.includes(p.res));
  const pool = pay?.res || PSI_POOLS.find((id) => ctx.sheet.res?.[id]?.src?.cls === a.src?.cls && ctx.sheet.res[id]) || psiPools(ctx)[0];
  const r = ctx.sheet.res?.[pool];
  if (!r) return null;
  const int = ctx.sheet.mod?.int ?? 0, die = r.die || 6, price = pay ? pay.n ?? 1 : 0;
  const free = !!t.free && (ctx.sheet.res?.[a.res || a.id]?.left || 0) > 0;
  return {
    id: a.id, t, pool, r, price, free, open: free || r.left >= price,
    v: { die: `к${die}`, roll: `1к${die}${int ? ` ${int > 0 ? '+' : '−'} ${Math.abs(int)}` : ''}`, ten: die * 10, pb: ctx.sheet.pb, some: Math.max(1, int) },
  };
}

/** Все силы этого запаса по порядку листа. @param {any} ctx @param {string} pool @returns {any[]} */
export const psiActs = (ctx, pool) => (ctx.sheet.acts || []).filter((/** @type {any} */ a) => psiOf(ctx, a)?.pool === pool);

/**
 * Приём стихий: сколько ци самое меньшее и самое большее (по уровню), урон словами на столько ци.
 * @param {any} ctx @param {any} a
 * @returns {{id: string, t: import('../../texts/ru/features/powers.js').ElementText, ki: any, min: number, max: number, dice: (n: number) => string, next: {lvl: number, n: number} | null} | null}
 */
export function elementOf(ctx, a) {
  const t = a && !a.item && isElement(ctx.rules, a) ? elementTexts[a.id] : undefined;
  if (!t) return null;
  const raw = ctx.rules.acts.get(a.id)?.a || {}, pay = (a.pay || [])[0], rawPay = (raw.pay || [])[0];
  const min = typeof pay?.n === 'number' ? pay.n : pay?.min ?? 0;
  // поднимать цену есть смысл, только когда от этого что-то растёт («Оседлать ветер» несёт одного монаха)
  const max = t.up && typeof pay?.max === 'number' ? Math.max(min, pay.max) : min;
  const rec = a.spell ? ctx.rules.spells.get(a.spell) : null;
  const dice = (/** @type {number} */ n) => {
    const slot = rec ? (raw.slot ? evaluate(String(raw.slot), { n }) : rec.lvl) : 0;
    const list = /** @type {any[]} */ ([]).concat((rec || raw).dmg || []);
    return list.map((x) => gistDice(String(x.d).replace(/\bn\b/g, String(n)), slot, ctx.sheet.lvl)).filter(Boolean).join(' + ');
  };
  /** На каком уровне монаха предел вырастет. */
  const next = () => {
    if (!t.up || typeof rawPay?.max !== 'string') return null;
    for (let lvl = (ctx.sheet.levels?.monk || 0) + 1; lvl <= 20; lvl++) {
      const n = evaluate(rawPay.max, { 'lvl.monk': lvl });
      if (n > max) return { lvl, n };
    }
    return null;
  };
  return { id: a.id, t, ki: ctx.sheet.res?.ki, min, max, dice, next: next() };
}

/**
 * Что плитка силы или приёма говорит иначе, чем обычная плитка умения: подпись, цена знаком, знак стихии.
 * @param {any} ctx @param {any} a @returns {Partial<import('./tile.js').Tile> | null}
 */
export function powerTile(ctx, a) {
  const e = elementOf(ctx, a);
  if (e) return { ...(e.t.tn ? { n: e.t.tn } : {}), glyph: elementGlyph(e.t.e), more: [], pay: [], ...elementNow(e, e.min), spent: !!e.min && (e.ki?.left ?? 0) < e.min };
  const p = psiOf(ctx, a);
  if (!p) return null;
  return { gist: p.free ? 'первый раз даром' : p.t.g(p.v), res: p.free || !p.price ? null : { id: p.pool, r: p.r, price: p.price }, more: [], pay: [], spent: !p.open };
}

/** Плитка приёма, в который вложено n ци: подпись и цена. @param {NonNullable<ReturnType<typeof elementOf>>} e @param {number} n */
export const elementNow = (e, n) => ({ gist: e.t.g(e.dice(n), n), res: n && e.ki ? { id: 'ki', r: e.ki, price: n } : null });
