// @ts-check
// Вещи, которые перешли в «Книгу игрока» 2024 года без перемен: играют так же, поэтому второй версии и переключателя года у них
// нет. Но в основе 2024 это уже вещь этой книги: её страница, её вид и уровень черты, и согласия на «Котёл Таши» она не ждёт.
// {вид: {id: правка записи 2014}}; правит набор rules/table.js, только в основе 2024. Сюда же — заклинания и подклассы из
// дополнений, напечатанные в новой книге заново.

/** Общая черта: в 2024 году её берут с 4 уровня. @param {number} page */
const general = (page) => (/** @type {any} */ r) => ({ ...r, book: 'phb', page, cat: 'general', pre: { lvl: 4, ...r.pre } });
/** Вариант, который больше не ждёт отдельного согласия. @param {number} page */
const at = (page) => (/** @type {any} */ { opt: _opt, ...r }) => ({ ...r, book: 'phb', page });

/** @type {Record<string, Record<string, (r: any) => any>>} */
export const SAME24 = {
  feat: {
    tough: (r) => ({ ...r, page: 202, cat: 'origin' }),
    chef: general(202), crusher: general(203), 'fey-touched': general(204), piercer: general(206), resilient: general(206), 'shadow-touched': general(207),
    'skill-expert': general(207), slasher: general(208), telekinetic: general(208), telepathic: general(208),
  },
  // боевые стили: с. 209–210, два особых — у паладина и следопыта
  opt: {
    archery: at(209), defense: at(209), dueling: at(209), 'blind-fighting': at(209), interception: at(209), 'two-weapon-fighting': at(210), 'unarmed-fighting': at(210),
    'blessed-warrior': at(110), 'druidic-warrior': at(120),
  },
};
