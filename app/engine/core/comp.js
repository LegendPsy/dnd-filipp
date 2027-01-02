// Компонент заклинания с ценой: какая вещь из сумки подходит (Алексей 2026-12-23: окно предлагало всю сумку, вместе с
// посохами, кольцами и зельями). Правило мастера: компонент — вещь в сумке, золото не списывается; пропадает, только
// если заклинание его расходует. Подходит:
//  1. вещь, положенная для этого заклинания (comp);
//  2. положенная для другого заклинания, если это то же самое и не дешевле (алмаз за 1000 зм вместо алмаза за 500);
//  3. вещь правил, которую заклинание называет прямо (mat.by): любой священный символ ('focus:holy'), фляга святой воды;
//  4. вещь сумки с тем же названием («Алмаз»), если её цена неизвестна или не ниже нужной.
// Остальное подойдёт, только если так решил мастер: ядро отдаёт такие вещи отдельным списком (rest).

/** Слова без регистра, «ё» и последней буквы множественного числа: «алмазы» = «Алмаз». @param {string} s */
const plain = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[ыи]$/, '').trim();

/**
 * Свободные вещи сумки по порядку: сначала своя для заклинания. Надетое и то, что в руках, не предлагаем.
 * @param {any} rec заклинание с mat.gp @param {any[]} items вещи сумки @param {any} rules
 * @returns {{fit: string[], rest: string[]}} uid вещей
 */
export function compFor(rec, items, rules) {
  const what = plain(rec.mat.what);
  /** @param {any} it */
  const rank = (it) => {
    if (it.comp === rec.id) return 0;
    const of = it.comp !== undefined ? rules.spells.get(it.comp)?.mat : undefined;
    if (of) return what && plain(of.what) === what && of.gp >= rec.mat.gp ? 1 : 9;
    const base = it.id !== undefined ? rules.items.get(it.id) : undefined;
    if (isNamed(rec, base)) return 1;
    if (!what || base?.magic || it.hid || plain(it.name ?? base?.n) !== what) return 9;
    const gp = priceGp(base?.cost);
    return gp === undefined || gp >= rec.mat.gp ? 2 : 9;
  };
  const free = items.filter((x) => x.eq === undefined).map((x) => ({ uid: x.uid, r: rank(x) }));
  return {
    fit: free.filter((x) => x.r < 9).sort((a, b) => a.r - b.r).map((x) => x.uid),
    rest: free.filter((x) => x.r === 9).map((x) => x.uid),
  };
}

/** Вещь, которую заклинание называет прямо (mat.by): 'focus:holy' или id вещи. @param {any} rec @param {any} base запись вещи */
const isNamed = (rec, base) => !!base && !!rec.mat.by && (rec.mat.by.startsWith('focus:') ? base.focus === rec.mat.by.slice(6) : base.id === rec.mat.by);

/**
 * Компонент, о котором не спрашивают: вещь отмечена для этого заклинания или это названная им вещь, которая не тратится
 * (священный символ Благословения 2024 года, и надетый тоже). @param {any} rec @param {any[]} items @param {any} rules @returns {string|undefined} uid
 */
export function compSelf(rec, items, rules) {
  return (items.find((x) => x.comp === rec.id) || (!rec.mat.eat && items.find((x) => isNamed(rec, rules.items.get(x.id ?? '')))) || undefined)?.uid;
}

/** Цена правил в золотых: «50 gp», «5 sp». @param {string} [cost] */
function priceGp(cost) {
  const m = /^([\d.,]+)\s*(cp|sp|ep|gp|pp)$/.exec(String(cost || '').trim());
  if (!m) return undefined;
  return Number(m[1].replace(/,/g, '')) * /** @type {Record<string, number>} */ ({ cp: 0.01, sp: 0.1, ep: 0.5, gp: 1, pp: 10 })[m[2]];
}
