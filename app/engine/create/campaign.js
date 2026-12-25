// Мир или приключение героя (hero.camp): что из правил показывать в выборах.
// Данные — rules/<редакция>/campaigns.js, в наборе правил поле campaigns.
// Фильтр только прячет варианты в выборах (создание, новый уровень, подготовка заклинаний).
// Вещи, которые даёт мастер, и уже сделанные выборы он не трогает: книга hero.books для этого не меняется.

/**
 * Правило мира по id. 'any', пусто или неизвестный id — null (видно всё).
 * Приключение берёт правило своего мира и добавляет свои книги.
 * @param {any} rules собранные правила (makeRules) @param {string|null|undefined} id
 * @returns {{id: string, books: 'all'|string[], races?: string[], raceBooks?: 'any'}|null}
 */
export function campaignOf(rules, id) {
  if (!id || id === 'any') return null;
  const c = rules?.campaigns?.get(id);
  if (!c) return null;
  const w = c.world ? rules.campaigns.get(c.world) : null;
  if (!w) return { id: c.id, books: c.books || 'all', races: c.races, raceBooks: c.raceBooks };
  const books = w.books === 'all' || c.books === 'all' ? 'all' : [...(w.books || []), ...(c.books || [])];
  return { id: c.id, books, races: c.races || w.races, raceBooks: c.raceBooks || w.raceBooks };
}

/**
 * Можно ли выбирать запись в этом мире.
 * @param {ReturnType<typeof campaignOf>} camp
 * @param {any} rec запись правил (класс, подкласс, раса, разновидность, предыстория, черта, заклинание, вариант)
 * @param {{inherit?: string, race?: string, kin?: string[]}} [o] inherit — книга родителя (разновидность без своей книги);
 *   race — id расы, если rec это раса или её разновидность; kin — кем ещё считается эта раса (Race.kin)
 */
export function campAllows(camp, rec, o = {}) {
  // архив (Алексей 2026-12-25: неофициальное убрать, но не стирать): новым не предлагается нигде, собранный герой живёт как жил
  if (rec?.archive) return false;
  if (!camp || !rec) return true;
  if (o.race !== undefined) {
    const named = !camp.races || camp.races.includes(o.race);
    // мир назвал не саму расу, а ту, кем она считается (эльф → астральный эльф): тогда её книга должна быть книгой мира
    if (!named && !(o.kin || []).some((r) => /** @type {string[]} */ (camp.races).includes(r))) return false;
    if (named && camp.races && rec.id === o.race) return true; // раса названа миром по имени: книга не важна (кентавр Тероса описан в книге Равники)
    if (named && camp.raceBooks === 'any') return true;
  }
  if (camp.books === 'all') return true;
  const bk = rec.book || o.inherit;
  return !bk || camp.books.includes(bk);
}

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
