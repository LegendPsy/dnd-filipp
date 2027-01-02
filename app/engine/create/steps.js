// Шаги создания героя (этап E): мир (если в правилах есть миры) и девять шагов героя. На экране всегда один вопрос; шаг может задать несколько вопросов подряд.
// Порядок и вопросы — из плана движка, раздел «Этап E по частям».

/**
 * @typedef {'world'|'class'|'source'|'race'|'abilities'|'past'|'skills'|'grow'|'magic'|'gear'|'name'} StepId
 */

/** @type {Array<{id: StepId, q: string, n: string}>} */
export const STEPS = [
  { id: 'world', n: 'Мир', q: 'Где будет ваша история?' },
  { id: 'class', n: 'Класс', q: 'Кем вы будете?' },
  { id: 'source', n: 'Источник силы', q: 'Откуда ваша сила?' },
  { id: 'race', n: 'Род', q: 'Кто вы по крови?' },
  { id: 'abilities', n: 'Характеристики', q: 'В чём вы сильны?' },
  { id: 'past', n: 'Прошлое', q: 'Кем вы были раньше?' },
  { id: 'skills', n: 'Умения', q: 'Что вы умеете?' },
  // только у героя, который начинает не с 1 уровня (now.js): хиты, черты и умения следующих уровней
  { id: 'grow', n: 'Рост', q: 'Чему вы научились?' },
  { id: 'magic', n: 'Магия', q: 'Какая магия у вас в руках?' },
  { id: 'gear', n: 'Снаряжение', q: 'Что берёте с собой?' },
  { id: 'name', n: 'Имя', q: 'Как вас зовут?' },
];

/**
 * Порядок шагов. Прибавки и черту даёт предыстория (play.origin 'bg') — о прошлом спрашивают до рода: после класса важнее всего она.
 * @param {any} rules собранные правила
 */
export const stepsOf = (rules) => {
  if (rules?.play?.origin !== 'bg') return STEPS;
  const past = STEPS.filter((s) => s.id === 'past'), rest = STEPS.filter((s) => s.id !== 'past');
  return rest.flatMap((s) => (s.id === 'race' ? [...past, s] : [s]));
};

/** Номер шага по id (0–9). @param {StepId} id */
export const stepIndex = (id) => STEPS.findIndex((s) => s.id === id);
