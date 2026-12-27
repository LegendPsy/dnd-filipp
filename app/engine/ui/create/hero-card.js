// «Ваш герой»: каким он выходит. Одна карточка на итог создания, соседнюю страницу широкого экрана и уровни внутри создания.
import * as D from '../../format/dict.js';
import { el } from '../tabs/parts.js';
import { numTile } from '../nums.js';
import { signed } from '../words.js';

/** @param {{name: string, sub: string, sheet?: any, hp?: number}} o sheet — посчитанный лист (нет — числа ещё не расставлены); hp — хиты, если они ещё не те, что в листе */
export function heroCard({ name, sub, sheet, hp }) {
  const card = el('div', 'mk-card');
  card.append(el('h2', 'mk-card-n', name || 'Без имени'), el('p', 'mk-card-s', sub));
  if (!sheet) return card;
  const abs = el('div', 'mk-card-abs');
  for (const a of D.ABILITIES) {
    abs.append(numTile({ n: D.ABILITY_NAMES[/** @type {keyof typeof D.ABILITY_NAMES} */ (a)], v: String(sheet.scores[a]), mod: signed(sheet.mod[a]), ab: true }, null));
  }
  card.append(abs, el('p', 'mk-card-s', `Хиты ${hp ?? sheet.hp.max} · Класс доспеха ${sheet.ac} · Скорость ${sheet.speed?.walk ?? 30} футов`));
  return card;
}
