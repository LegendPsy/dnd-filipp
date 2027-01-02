// @ts-check
// Подсказки правил по нажатию (идея 2 из сравнения с Foundry, 2026-12-12).
// tipSheet — шторка с правилом целиком; tipLink — слово с тонким подчёркиванием, нажатие открывает шторку;
// tipRow — строка «Правило: …» внизу любой шторки. Тексты: texts/ru/rules.js, состояния — features/conditions.js.
// Шторка правила открывается поверх (drawer.push): то, что было открыто, откладывается как есть,
// и «Назад» возвращает ровно туда, где нажали (раскрытая строка, выпавший кубик, прокрутка).

import { CONDITIONS } from '../format/dict.js';
import { textsOf } from './texts.js';
import { el, btn, sayMarked } from './tabs/parts.js';
import { tableFoot } from './table.js';

/** Текст подсказки: правило или состояние. @param {any} ctx чей лист (его правила стола) @param {string} key @returns {{n: string, s: string, f: string}|undefined} */
export function tipOf(ctx, key) {
  const W = textsOf(ctx?.rules), r = W.rule(key);
  if (r) return r;
  const c = W.cond(key);
  const n = /** @type {Record<string, string>} */ (CONDITIONS)[key];
  return c && n ? { n, s: c.s ?? '', f: c.f ?? c.s ?? '' } : undefined;
}

/**
 * Шторка правила. Открыта из другой шторки — ложится поверх неё, и внизу появляется «Назад».
 * @param {any} ctx @param {string} key
 */
export function tipSheet(ctx, key) {
  const t = tipOf(ctx, key);
  if (!t) return;
  ctx.drawer.push({
    title: t.n, sub: 'правило', read: true,
    body: (/** @type {HTMLElement} */ box) => {
      const text = el('div'), say = () => { text.replaceChildren(); sayMarked(text, tipOf(ctx, key)?.f || ''); };
      // правило другого года выбирают тут же («Правила стола»)
      const foot = tableFoot(ctx, `rule:${key}`, false, say) || tableFoot(ctx, `cond:${key}`, false, say);
      if (!foot) { sayMarked(box, t.f); return; }
      say();
      box.append(text, foot);
    },
  });
}

/**
 * Слово-подсказка внутри текста: нажатие открывает правило.
 * @param {any} ctx @param {string} key @param {string} [label]
 */
export function tipLink(ctx, key, label) {
  const t = tipOf(ctx, key);
  const b = btn('tip-link', () => tipSheet(ctx, key));
  b.textContent = label ?? t?.n ?? key;
  return b;
}

/**
 * Строка внизу шторки: «Правило: Концентрация · Временные хиты» — каждое слово открывает своё правило.
 * @param {any} ctx @param {HTMLElement} box @param {string[]} keys
 */
export function tipRow(ctx, box, keys) {
  const known = keys.filter((k) => tipOf(ctx, k));
  if (!known.length) return;
  const row = el('p', 'tip-row');
  row.append(el('span', 'tip-row-l', known.length > 1 ? 'Правила:' : 'Правило:'));
  for (const k of known) row.append(' ', tipLink(ctx, k));
  box.append(row);
}
