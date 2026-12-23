// Переходы нижнего ряда листа: «Отдых», «На меня наложили…», «Состояния», «Все умения»; у призванного «Броски»,
// «Состояния», «О существе».
//
// ЗАКОН (Алексей 2026-12-23): одна и та же кнопка на всех экранах одинаковая — тот же размер, то же место, значок, шрифт
// и слова. Раньше «Состояния» на «Бое» и на «Персонаже» рисовались каждая своим кодом и разошлись. Теперь переход
// делается только здесь, вид — .foot-row и .foot-b (foot.css). Экран выбирает, какие переходы стоят в ряду, и ничего
// в них не меняет. «Состояния» всегда в середине, «Все умения» всегда справа.
// Место без кнопки остаётся пустым, соседи на него не растягиваются (на «Персонаже» справа: Алексей 2026-12-23).
import { CONDITIONS } from '../format/dict.js';
import { lineIcon } from './icons.js';
import { tabIcon } from './magic-tabs.js';
import { el, btn } from './tabs/parts.js';
import { condSheet } from './tabs/character.js';
import { othersSheet } from './tabs/fight.js';

/**
 * Один переход: значок, название, «›»; под названием — что сейчас включено.
 * @param {string} cls имя перехода (по нему его находят проверки и подсветка отказа)
 * @param {Element} icon @param {string} name @param {() => void} tap @param {string} [on] включено сейчас
 */
export function footBtn(cls, icon, name, tap, on = '') {
  const b = btn(`foot-b ${cls}`, tap);
  icon.classList.add('foot-ic');
  const t = el('span', 'foot-t');
  t.append(el('span', 'foot-n', name));
  if (on) { b.classList.add('has-on'); t.append(el('span', 'foot-on', on)); }
  b.append(icon, t, el('span', 'foot-more', '›'));
  return b;
}

/** Мягкий перенос в длинных названиях: в треть ряда «Бессознательный» одной строкой не входит. @param {string} s */
const soft = (s) => s.replace(/^(Бессозна|Парализо|Ошелом|Недееспо|Окаме|Ослеп|Очаро|Отрав|Схва|Неви|Опу|Испу)(?=[а-яё]{4})/, '$1\u00AD');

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

/** «На меня наложили…»: чужое заклинание или дар; цифры листа меняются сами. @param {any} ctx @param {() => void} [done] что открыть, когда добавлено */
export function onMeBtn(ctx, done = () => {}) {
  return footBtn('foot-onme', lineIcon('act-on-me'), 'На меня наложили…', () => othersSheet(ctx, done));
}

/** «Все умения»: правая шторка «Умения и магия» (одним жестом её не находили). Нет шторки — нет кнопки. @param {any} ctx */
export function allBtn(ctx) {
  return ctx.openMagic ? footBtn('foot-all', tabIcon('book'), 'Все умения', () => ctx.openMagic()) : null;
}

/** Ряд переходов: три равных места. @param {(HTMLElement|null)[]} list */
export function footRow(...list) {
  const row = el('div', 'foot-row');
  row.append(.../** @type {HTMLElement[]} */ (list.filter(Boolean)));
  return row;
}
