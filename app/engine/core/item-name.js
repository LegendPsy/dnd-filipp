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
  // щит бывает один: «Щит +3: щит» ничего не добавляет (ВП-58)
  if (!b || rec.base.cat === 'shield') return n;
  const plus = /^(?:Оружие|Доспех|Боеприпасы) (\+\d)$/.exec(n);
  if (!plus) return `${n}: ${b.toLowerCase()}`;
  // «Арбалет, ручной» в каталоге стоит рядом с другими арбалетами; с прибавкой это «Ручной арбалет +1»
  const [thing, kind] = b.split(', ');
  return `${kind ? `${kind[0].toUpperCase()}${kind.slice(1)} ${thing.toLowerCase()}` : b} ${plus[1]}`;
}
