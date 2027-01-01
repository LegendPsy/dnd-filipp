// @ts-check
// Имя вещи из сумки: одно на всё приложение. Его пишут сумка, плитка на «Бою», окно броска и счёт («откуда число»).

/**
 * «Оружие +1» из двуручного меча: «Двуручный меч +1». У остальных волшебных вещей на разной основе основа стоит
 * после имени («Оружие предупреждения: рапира»).
 * @param {any} rules @param {any} it вещь из сумки ({id, base, name}) @returns {string}
 */
export function itemName(rules, it) {
  const rec = it.id !== undefined ? rules.items.get(it.id) : undefined, n = rec?.n ?? it.name ?? 'Вещь';
  const b = it.base !== undefined && rec?.base && (rec.base.of?.length ?? 2) > 1 ? rules.items.get(it.base)?.n : undefined;
  if (!b) return n;
  const plus = /^(?:Оружие|Доспех|Боеприпасы) (\+\d)$/.exec(n);
  return plus ? `${b} ${plus[1]}` : `${n}: ${b.toLowerCase()}`;
}
