// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/create/steps.js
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
export const stepIndex = (id) => STEPS.findIndex((s) => s.id === id);
