// Недописанное в полях окна: одно правило на все окна, где игрок пишет своими словами («Отыгрыш», «Своя вещь»).
import { el } from './tabs/parts.js';
import { linkBtn } from './kit.js';

/**
 * НЕДОПИСАННОЕ НЕ ТЕРЯЕТСЯ. Слова из полей помнятся, пока их не сохранили: карточку закрыли мимо или крестиком — в
 * следующий раз она откроется с ними и строкой об этом; «Начать заново» возвращает то, что было сохранено.
 * Помнит открытый лист (ctx.ui), как и другие выборы экрана.
 * @template {Record<string, string>} T
 * @param {any} ctx @param {string} key @param {HTMLElement} form поля; строка о недописанном встаёт над ними
 * @param {T} was что сохранено @param {() => T} read @param {(d: T) => void} write
 */
export function keepDraft(ctx, key, form, was, read, write) {
  /** @type {Record<string, T>} */
  const all = (ctx.ui.drafts ||= {});
  const same = (/** @type {T} */ a, /** @type {T} */ b) => Object.keys(b).every((k) => (a[k] || '').trim() === (b[k] || '').trim());
  const drop = () => { delete all[key]; };
  const keep = () => { const d = read(); if (same(d, was)) drop(); else all[key] = d; };
  write(all[key] || was);
  if (all[key]) {
    const line = el('p', 'rl-draft');
    const anew = linkBtn('Начать заново', () => { drop(); write(was); line.remove(); }, 'rl-anew');
    line.append(el('span', '', 'Здесь то, что вы не сохранили в прошлый раз.'), anew);
    form.prepend(line);
  }
  form.addEventListener('input', keep);
  return { drop, keep };
}
