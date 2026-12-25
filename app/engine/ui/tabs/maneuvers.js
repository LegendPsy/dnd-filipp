// ПРИЁМЫ (Мастер боевых искусств, «Превосходящая техника», «Воинский адепт»): полоса на «Бое» с костями и окно со всеми
// взятыми приёмами по тому, когда они нужны (показ одобрен Алексеем 2026-12-25). Что подходит к удару, окно броска предлагает
// само. Когда приём случается, говорят правила: when и цена хода.
import { stripBar } from '../kit.js';
import { fixPart, resFixes } from '../fix.js';
import { el, p, note, foot, head, win, pips, acts, strikeBtn } from './own-kit.js';

/** Когда нужен приём. @type {Array<[string, string]>} */
const MOMENTS = [['hit', 'Когда вы попали'], ['roll', 'Чтобы попасть'], ['self', 'В свой ход'], ['foe', 'Когда бьют вас'], ['check', 'К проверке вне боя']];
/** @param {any} ctx @param {any} a */
function momentOf(ctx, a) {
  if (ctx.rules.acts.get(a.id)?.a?.check) return 'check';
  const w = [].concat(a.when || []);
  const has = (/** @type {string[]} */ ...l) => l.some((x) => /** @type {string[]} */ (w).includes(x));
  return has('my-hit') ? 'hit' : has('attack', 'miss') ? 'roll' : a.cost === 'reaction' ? 'foe' : 'self';
}
/** Приёмы, взятые героем. @param {any} ctx @returns {any[]} */
const mine = (ctx) => (ctx.sheet.acts || []).filter((/** @type {any} */ a) => a.src?.kind === 'option' && ctx.rules.options.get(a.src.id)?.grp === 'maneuver');
/** Запасы костей, которыми их оплачивают: свой, стиля, черты. @param {any} ctx @returns {Array<[string, any]>} */
const pools = (ctx) => [...new Set(mine(ctx).flatMap((a) => (a.pay || []).flatMap((/** @type {any} */ x) => x.res || [])))].filter((id) => ctx.sheet.res?.[id]).map((id) => [id, ctx.sheet.res[id]]);

/** Полоса на «Бое». @param {any} ctx @returns {HTMLElement[]} */
export function manBar(ctx) {
  const l = pools(ctx);
  if (!l.length) return [];
  return [stripBar('Приёмы', l.flatMap(([id, r]) => [pips(id, r), el('span', 'ps-bar-k', `к${r.die}`)]), () => manSheet(ctx),
    { say: `Приёмы: ${l.map(([, r]) => `костей к${r.die} ${r.left} из ${r.max}`).join(', ')}. Открыть все приёмы` })];
}

/** Окно «Приёмы». @param {any} ctx @param {{fix?: boolean}} [o] fix — открыто из «Запасов» */
export function manSheet(ctx, o = {}) {
  const l = mine(ctx), rs = pools(ctx);
  win(ctx, 'Приёмы', `кости и все ваши приёмы: ${l.length}`, (box, top) => {
    for (const [id, r] of rs) {
      const h = el('div', 'ps-top');
      h.append(pips(id, r, 'is-big'), p(`Осталось ${r.left} из ${r.max}. Каждый приём бросает одну кость к${r.die}, и она потрачена.`, 'ps-left'));
      box.append(h);
    }
    for (const [k, n] of MOMENTS) {
      const g = l.filter((a) => momentOf(ctx, a) === k);
      if (!g.length) continue;
      box.append(head(n));
      if (k === 'hit') box.append(note('Искать их здесь не нужно: попали, и окно удара само предложит подходящие.'));
      box.append(acts(ctx, 'own.man-' + k, g.map((a) => a.id)));
    }
    if (o.fix) fixPart(ctx, box, rs.flatMap(([id]) => resFixes(ctx, id)), () => manSheet(ctx, o));
    const b = strikeBtn(ctx);
    if (b) top.append(b);
    top.append(foot('Все кости вернёт любой отдых, короткий тоже.'));
  });
}
