// МАГИЧЕСКИЕ ВЫСТРЕЛЫ (Мистический лучник): полоса на «Бое» со стрелами и окно с выученными выстрелами по тому, когда они
// нужны (показ одобрен Алексеем 2026-12-25). После попадания из лука их предлагает само окно броска.
import { stripBar } from '../kit.js';
import { fixPart, resFixes } from '../fix.js';
import { el, svg, p, note, foot, head, win, acts, actOf, strikeBtn } from './own-kit.js';

const SHOTS = 'arcane-shot', CURVE = 'curving-shot';

/** Стрела; st: is-off — уже выпущена. @param {string} [st] */
const arrow = (st = '') => svg('ow-arrow' + (st ? ' ' + st : ''), '0 0 44 14', '<path class="s" d="M8 7h28"/><path class="h" d="M43 7l-10-4.5 2.5 4.5-2.5 4.5z"/><path class="f" d="M1 2.5h7L12 7l-4 4.5H1L4.5 7z"/><path class="ow-lit" d="M43 7l-10-4.5 2.5 4.5zM1 2.5h7L12 7H4.5zM8 6h26v.8H8z"/><path class="ow-dim" d="M43 7l-10 4.5 2.5-4.5zM1 11.5h7L12 7H4.5z"/>');
/** Запас стрелами. @param {any} r @param {string} [cls] */
function arrows(r, cls = '') {
  const s = el('span', 'ow-arrows' + (cls ? ' ' + cls : ''));
  for (let i = 0; i < r.max; i++) s.append(arrow(i < r.left ? '' : 'is-off'));
  return s;
}
const isBow = (/** @type {any} */ a) => /^(shortbow|longbow)$/.test(a.with || '') || (a.range === 'ranged' && /bow/.test(a.with || '') && !/crossbow/.test(a.with));

/** Полоса на «Бое». @param {any} ctx @returns {HTMLElement[]} */
export function shotBar(ctx) {
  const r = ctx.sheet.res?.[SHOTS];
  return r ? [stripBar('Магические выстрелы', [arrows(r)], () => shotSheet(ctx), { cls: 'is-soul', say: `Магические выстрелы: ${r.left} из ${r.max}. Открыть` })] : [];
}

/** Окно «Магические выстрелы». @param {any} ctx @param {{fix?: boolean}} [o] fix — открыто из «Запасов» */
export function shotSheet(ctx, o = {}) {
  const r = ctx.sheet.res[SHOTS];
  const all = (ctx.sheet.acts || []).filter((/** @type {any} */ a) => a.src?.kind === 'option' && ctx.rules.options.get(a.src.id)?.grp === SHOTS);
  const hit = all.filter((/** @type {any} */ a) => [].concat(a.when || []).includes(/** @type {never} */ ('my-hit')));
  const aim = all.filter((/** @type {any} */ a) => !hit.includes(a));
  const ids = (/** @type {any[]} */ l) => l.map((a) => a.id);
  win(ctx, 'Магические выстрелы', `вы знаете ${all.length}`, (box, top) => {
    const h = el('div', 'ps-top');
    h.append(arrows(r, 'is-big'), p(`Осталось ${r.left} из ${r.max}. За ход одна такая стрела.`, 'ps-left'));
    box.append(h);
    if (hit.length) box.append(head('Когда стрела попала'), note('Попали из лука, и окно удара само предложит эти стрелы.'), acts(ctx, 'own.shot-hit', ids(hit)));
    if (aim.length) box.append(head('Вместо броска атаки'), note('Попадание не бросают: цель сама пробует увернуться.'), acts(ctx, 'own.shot-aim', ids(aim)));
    if (actOf(ctx, CURVE)) box.append(head('Если промахнулись'), acts(ctx, 'own.shot-miss', [CURVE]));
    if (o.fix) fixPart(ctx, box, resFixes(ctx, SHOTS), () => shotSheet(ctx, o));
    const b = strikeBtn(ctx, isBow, 'Выстрелить');
    if (b) top.append(b);
    top.append(foot('Стрелы вернёт любой отдых, короткий тоже. С 15 уровня одна появится сама, если начался бой, а у вас пусто.'));
  });
}
