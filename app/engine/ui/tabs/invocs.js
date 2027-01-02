// ВОЗЗВАНИЯ КОЛДУНА: плитка в «Запасах» и окно (показ одобрен Алексеем 2026-12-25). Окно только читают: что взято и что из
// этого нажимают, а что работает само. Выбирают и меняют воззвания в окне нового уровня: «когда будет повышение, тогда
// игрок и изучит варианты, а уже в игре пусть видит, что выбрал».
import { withArt } from '../sign-art.js';
import { svg, head, win, row, rows, optSheet, optText } from './own-kit.js';
import { byScreen } from '../wide-mode.js';

/** Взятые варианты этого выбора. @param {any} ctx @param {string} ch @returns {any[]} */
const taken = (ctx, ch) => (ctx.sheet.feats || []).filter((/** @type {any} */ f) => f.kind === 'option' && f.ch === ch).map((/** @type {any} */ f) => ctx.rules.options.get(f.id)).filter(Boolean);
/** Есть что показать. @param {any} ctx */
export const isLock = (ctx) => !!(taken(ctx, 'invocations').length || taken(ctx, 'pact-boon').length);
export const eyePic = () => withArt(svg('ow-ic', '0 0 24 24', '<path d="M2 12c3-5 6.5-7 10-7s7 2 10 7c-3 5-6.5 7-10 7S5 17 2 12z"/><path d="M12 7c1.8 3 1.8 7 0 10-1.8-3-1.8-7 0-10z"/>'), 'eye');

/** Окно «Воззвания». @param {any} ctx */
export function invocSheet(ctx) {
  const list = taken(ctx, 'invocations'), [boon] = taken(ctx, 'pact-boon');
  win(ctx, 'Воззвания', `взято ${list.length}`, (box) => {
    if (boon) box.append(head('Дар договора'), rows([row(boon.n, 'навсегда', optText(ctx, boon.id).s || '', () => optSheet(ctx, boon, 'дар договора'), 'is-on')]));
    if (!list.length) return;
    box.append(head('Ваши воззвания', { count: list.length }), rows(list.map((o) => {
      const mine = !!(o.acts?.length || o.spells?.length);
      return row(o.n, mine ? 'применяете вы' : 'работает само', optText(ctx, o.id).s || '', () => optSheet(ctx, o, mine ? 'применяете вы: плитка на «Бое» и ' + byScreen('в правой шторке', 'на «Умениях»', 'в правой шторке') : 'работает само, лист уже считает'));
    })));
  });
}
