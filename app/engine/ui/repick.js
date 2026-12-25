// @ts-check
// «Выбор после отдыха» в окне «Отдых»: заговор волшебника, время года эладрина, вид урона доспеха, заклинание в
// хранилище. Там же выбор, который герой ещё не сделал (умение появилось в правилах после того, как героя собрали).
// Отдых ни о чём не спрашивает: прежнее остаётся, сменить можно по желанию. Что и когда можно, решает ядро
// (core/repick.js), вопросы те же, что у умений (askNeed): коротким — кнопки, длинным — список с поиском.
// Проверка tests/ui/repick.test.js.

import { walkHero } from '../format/hero.js';
import { Report } from '../format/check.js';
import { restPicks } from '../core/repick.js';
import { el } from './tabs/parts.js';
import { softBtn } from './kit.js';
import { partHead } from './heads.js';
import { go } from './tabs/own-kit.js';

/** Выбор открыт: можно сменить после отдыха или ещё не сделан. @param {any} ctx @returns {'none'|'open'|''} */
export function pickState(ctx) {
  const list = restPicks(ctx.hero, ctx.rules);
  return list.some((x) => x.kind === 'none') ? 'none' : list.some((x) => x.open) ? 'open' : '';
}

/** Почему окно «Отдых» остаётся после выбора. */
export const MORE_PICKS = 'после отдыха остались и другие выборы';

/** Ждёт ли, кроме этого, ещё какой-нибудь выбор после отдыха: режим (Фаза луны) или выбор умения. @param {any} ctx @param {string} id */
export function morePicks(ctx, id) {
  const st = ctx.hero.state || {};
  const modes = walkHero(ctx.hero, ctx.rules, new Report()).owned.flatMap((o) => o.f.modes || []);
  return modes.some((m) => m.id !== id && (st.modes?.[m.id] === undefined || (st.modesOpen || []).includes(m.id)))
    || restPicks(ctx.hero, ctx.rules).some((x) => (x.c !== id ? x.open : x.need > 1));
}

/**
 * Строки выборов. wrap — раздел «Выбор после отдыха», если он уже есть (режимы: Фаза луны, Модель доспеха).
 * @param {any} ctx @param {HTMLElement} box @param {HTMLElement|undefined} wrap @param {() => void} again открыть окно заново
 */
export function picksBlock(ctx, box, wrap, again) {
  /** @type {Set<string>} */
  const seen = new Set();
  const list = restPicks(ctx.hero, ctx.rules).filter((x) => !seen.has(x.c) && seen.add(x.c));
  if (!list.length) return;
  if (!wrap) {
    wrap = el('div', 'rest-kind rest-modes');
    wrap.append(partHead('Выбор после отдыха'));
    box.append(wrap);
  }
  for (const x of list) {
    const row = el('div', 'rest-pick');
    row.dataset.pick = x.c;
    const out = el('div', 'ft-note');
    const t = el('span', 'rest-hd-t');
    const now = x.names.join(', ');
    const words = x.kind === 'none' ? `${now ? `есть: ${now}; ` : ''}ещё не выбрано${x.need > 1 ? `, нужно ${x.need}` : ''}`
      : x.open ? `${now}; сменить можно до боя, первой ячейки и короткого отдыха` : `${now}; меняется после долгого отдыха`;
    t.append(el('b', '', x.n), el('small', 'rest-hd-of', words));
    row.append(t);
    if (x.open) {
      const b = softBtn(x.kind === 'none' ? 'Выбрать' : 'Сменить', () => go(ctx, out, { t: 'pick.set', c: x.c }, { again, ...(morePicks(ctx, x.c) ? { stay: again, why: MORE_PICKS } : {}) }), 'nw-b');
      b.setAttribute('aria-label', `${b.textContent}: ${x.n}`);
      row.append(b);
    }
    wrap.append(row, out);
  }
}
