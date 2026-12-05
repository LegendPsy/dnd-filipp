// Девять шагов создания героя (этап E). На экране всегда один вопрос; шаг может задать несколько вопросов подряд.
// Порядок и вопросы — из плана движка, раздел «Этап E по частям».

/**
 * @typedef {'class'|'source'|'race'|'abilities'|'past'|'skills'|'magic'|'gear'|'name'} StepId
 */

/** @type {Array<{id: StepId, q: string, n: string}>} */
export const STEPS = [
  { id: 'class', n: 'Класс', q: 'Кем ты будешь?' },
  { id: 'source', n: 'Источник силы', q: 'Откуда твоя сила?' },
  { id: 'race', n: 'Род', q: 'Кто ты по крови?' },
  { id: 'abilities', n: 'Характеристики', q: 'В чём ты силён?' },
  { id: 'past', n: 'Прошлое', q: 'Кем ты был раньше?' },
  { id: 'skills', n: 'Умения', q: 'Что ты умеешь?' },
  { id: 'magic', n: 'Магия', q: 'Какая магия у тебя в руках?' },
  { id: 'gear', n: 'Снаряжение', q: 'Что берёшь с собой?' },
  { id: 'name', n: 'Имя', q: 'Как тебя зовут?' },
];

/** Номер шага по id (0–8). @param {StepId} id */
export const stepIndex = (id) => STEPS.findIndex((s) => s.id === id);
