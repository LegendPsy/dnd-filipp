// @ts-check
// Подсказки правил по нажатию (идея 2 из сравнения с Foundry, 2026-12-12).
// tipSheet — шторка с правилом целиком; tipLink — слово с тонким подчёркиванием, нажатие открывает шторку;
// tipRow — строка «Правило: …» внизу любой шторки. Тексты: texts/ru/rules.js, состояния — features/conditions.js.
// Шторка правила не теряет то, что было открыто: «Назад» возвращает прошлую шторку (spec.back).

import { CONDITIONS } from '../format/dict.js';
import { ruleTips } from '../../texts/ru/rules.js';
import { conditionTexts } from '../../texts/ru/features/conditions.js';
import { el, btn, sayMarked } from './tabs/parts.js';

/** Текст подсказки: правило или состояние. @param {string} key @returns {{n: string, s: string, f: string}|undefined} */
export function tipOf(key) {
  if (ruleTips[key]) return ruleTips[key];
  const c = conditionTexts[key];
  const n = /** @type {Record<string, string>} */ (CONDITIONS)[key];
  return c && n ? { n, s: c.s ?? '', f: c.f ?? c.s ?? '' } : undefined;
}

/**
 * Шторка правила. back — что открыть по «Назад» (прошлая шторка), если подсказку открыли из неё.
 * @param {any} ctx @param {string} key @param {() => void} [back]
 */
export function tipSheet(ctx, key, back) {
  const t = tipOf(key);
  if (!t) return;
  ctx.drawer.show({
    title: t.n, sub: 'правило',
    body: (/** @type {HTMLElement} */ box) => {
      sayMarked(box, t.f);
      if (back) {
        const b = btn('go go-2', back);
        b.textContent = 'Назад';
        box.append(b);
      }
    },
  });
}

/**
 * Слово-подсказка внутри текста: нажатие открывает правило.
 * @param {any} ctx @param {string} key @param {string} [label] @param {() => void} [back]
 */
export function tipLink(ctx, key, label, back) {
  const t = tipOf(key);
  const b = btn('tip-link', () => tipSheet(ctx, key, back));
  b.textContent = label ?? t?.n ?? key;
  return b;
}

/**
 * Строка внизу шторки: «Правило: Концентрация · Временные хиты» — каждое слово открывает своё правило.
 * @param {any} ctx @param {HTMLElement} box @param {string[]} keys @param {() => void} [back]
 */
export function tipRow(ctx, box, keys, back) {
  const known = keys.filter((k) => tipOf(k));
  if (!known.length) return;
  const row = el('p', 'tip-row');
  row.append(el('span', 'tip-row-l', known.length > 1 ? 'Правила:' : 'Правило:'));
  for (const k of known) row.append(' ', tipLink(ctx, k, undefined, back));
  box.append(row);
}
