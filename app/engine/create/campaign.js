// Мир или приключение героя (hero.camp): что из правил показывать в выборах.
// Данные — rules/<редакция>/campaigns.js, в наборе правил поле campaigns.
// Фильтр только прячет варианты в выборах (создание, новый уровень, подготовка заклинаний).
// Вещи, которые даёт мастер, и уже сделанные выборы он не трогает: книга hero.books для этого не меняется.

// Сами правила мира (campaignOf, campAllows) живут в общем ответе «можно ли это взять»: engine/format/allow.js.

/**
 * Список для экрана: «Не знаю / Общая» первой, потом миры, потом приключения.
 * @param {any} rules собранные правила
 * @returns {Array<{id: string, n: string, kind: string, about: string, world?: string}>}
 */
export function campaignList(rules) {
  const list = [...(rules?.campaigns?.values() || [])];
  const rank = (/** @type {any} */ c) => (c.kind === 'any' ? 0 : c.kind === 'world' ? 1 : 2);
  return list
    .map((c, i) => ({ c, i }))
    .sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i)
    .map(({ c }) => ({ id: c.id, n: c.n, kind: c.kind, about: c.about, ...(c.world ? { world: c.world } : {}) }));
}
