// Нижний ряд листа. У героя он один и тот же на «Персонаже» и на «Бое»: звезда вдохновения, «Де/бафф»,
// «Состояния», «Запасы», луна отдыха (heroRow). У призванного свой: «Броски», «Состояния», «О существе».
//
// ЗАКОН (Алексей 2026-12-23): одна и та же кнопка на всех экранах одинаковая — тот же размер, то же место, шрифт и слова.
// Раньше «Состояния» на «Бое» и на «Персонаже» рисовались каждая своим кодом и разошлись. Теперь переход один
// (buttons.js footBtn), ряд из них — здесь, вид — .foot-row и .foot-b (foot.css). Экран ничего в них не меняет.
// В ряду переходы без значка и без «›»: место отдано словам, знаки стоят по краям (звезда и луна).
// Кнопки «Все умения» нет нигде (Алексей 2026-12-24: «для этого есть шторка»).
import { CONDITIONS } from '../format/dict.js';
import { lineIcon } from './icons.js';
import { footBtn, infoEl } from './buttons.js';
import { btn, el } from './tabs/parts.js';
import { condSheet } from './tabs/character.js';
import { inspStar } from './insp.js';
import { moonSign } from './moon-sign.js';
import { nowSheet } from './now.js';
import { restSheet } from './rest.js';
import { pickState } from './repick.js';
import { stocksSheet } from './tabs/character2.js';
import { othersSheet } from './tabs/fight.js';

/** Мягкий перенос в длинных названиях: в треть ряда «Бессознательный» одной строкой не входит. @param {string} s */
export const soft = (s) => s.replace(/^(Бессозна|Парализо|Ошелом|Недееспо|Окаме|Ослеп|Очаро|Отрав|Схва|Неви|Опу|Испу)(?=[а-яё]{4})/, '$1\u00AD');

/**
 * «Состояния»: на кнопке первое включённое и сколько ещё; все — в окне и для чтения вслух.
 * @param {string[]} on включённые состояния @param {() => void} tap
 */
export function statesBtn(on, tap) {
  const b = footBtn('foot-cond', lineIcon('cond'), 'Состояния', tap, on.length ? soft(on[0]) + (on.length > 1 ? `\u2009+${on.length - 1}` : '') : '');
  if (on.length) b.setAttribute('aria-label', `Состояния: ${on.join(', ')}`);
  return b;
}

/** Состояния героя. @param {any} ctx */
export function condBtn(ctx) {
  const on = [...(ctx.hero.state?.cond || []).map((/** @type {any} */ c) => CONDITIONS[c.id]), ctx.sheet.exh ? `Истощение ${ctx.sheet.exh}` : ''].filter(Boolean);
  return statesBtn(on, () => condSheet(ctx));
}

/** «Де/бафф» (так назвал Алексей 2026-12-24, прежде „На меня наложили“): чужое заклинание или дар; цифры листа меняются сами. @param {any} ctx @param {() => void} [done] что открыть, когда добавлено */
export function onMeBtn(ctx, done = () => {}) {
  return footBtn('foot-onme', lineIcon('act-on-me'), 'Де/бафф', () => othersSheet(ctx, done));
}

/** «Запасы»: кости хитов, всё, что возвращает отдых, «Враги и земли» — одним окном (Алексей 2026-12-24: «кнопка будет всегда видна»). @param {any} ctx */
export function stocksBtn(ctx) {
  const b = footBtn('foot-stocks', lineIcon('stocks'), 'Запасы', () => stocksSheet(ctx));
  // волна дикой магии случилась и не доиграна: она ждёт в этом окне
  if (ctx.hero.state?.surge) { b.append(infoEl({ must: true, in: true })); b.setAttribute('aria-label', 'Запасы: волна дикой магии ждёт броска'); }
  return b;
}

/** «Отдых»: луна без слов. После отдыха ничего не спрашиваем, а знаком на ней говорим: есть что выбрать или сменить. Что именно, сказано в окне у такого же знака; посмотрели — знак гаснет (repick.js). @param {any} ctx */
export function restMoon(ctx) {
  const picks = pickState(ctx), open = picks === 'none' ? 'есть несделанный выбор' : picks === 'open' ? 'есть что сделать после отдыха' : '';
  const b = btn('rest-moon', () => { restSheet(ctx); if (picks === 'open') { b.querySelector('.i-b')?.remove(); b.setAttribute('aria-label', 'Отдых'); } });
  b.setAttribute('aria-label', 'Отдых' + (open ? `: ${open}` : ''));
  b.append(moonSign());
  if (open) b.append(infoEl({ must: true, in: true }));
  return b;
}

export { footBtn };

/** Ряд переходов: три равных места. @param {(HTMLElement|null)[]} list */
export function footRow(...list) {
  const row = el('div', 'foot-row');
  row.append(.../** @type {HTMLElement[]} */ (list.filter(Boolean)));
  return row;
}

/**
 * Нижний ряд героя, один и тот же на «Персонаже» и на «Бое» (Алексей 2026-12-24): по краям звезда вдохновения и луна
 * отдыха, между ними три перехода.
 * @param {any} ctx
 */
export function heroRow(ctx) {
  const row = footRow(inspStar(ctx), onMeBtn(ctx, () => nowSheet(ctx)), condBtn(ctx), stocksBtn(ctx), restMoon(ctx));
  row.classList.add('is-hero');
  return row;
}
