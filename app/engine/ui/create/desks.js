// «По каким правилам играет ваша компания?» — первый вопрос создания: целый набор одного года, и только он (Алексей, 02.01).
// Смесь по частям здесь не собирают: она живёт у готового героя, «Настройки» → «Правила стола» (ui/table.js).
// Спрашиваем, когда есть из чего выбрать: годы, готовые целиком, знает rules/table.js (READY). Один год — вопроса нет.

/** Стол на выбор. @typedef {import('../../create/create.js').Desk} Desk */

/** @param {any} rules собранный набор со справочником столов @returns {Desk[] | undefined} нет — спрашивать не о чем */
export function desksOf(rules) {
  const years = /** @type {string[]} */ (rules.table?.ready || []);
  return years.length > 1 ? years.map((y) => ({ id: y, n: `Правила ${y} года`, s: 'Целиком, как в книгах этого года.', edition: y, house: {} })) : undefined;
}

/** Строка под первым вопросом: по каким правилам герой и где их менять. @param {any} rules @param {any} d черновик @param {boolean} asks есть ли вопрос о правилах */
export function deskNote(rules, d, asks) {
  const t = rules.table;
  if (!t) return '';
  const where = 'можно потом: «Настройки», «Правила стола».';
  // черновик начат, когда набор собирали прямо здесь: собранное остаётся
  if (Object.keys(d.house || {}).length) return `Правила, которые вы уже собрали, останутся. Сменить ${where}`;
  return asks ? `Отдельные правила и книги сменить ${where}` : `Правила ${t.base(d)} года. Сменить ${where}`;
}
