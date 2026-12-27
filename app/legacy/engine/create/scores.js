// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/create/scores.js
import * as D from '../format/dict.js';
import { rollDice, cryptoSource } from '../core/dice.js';
export const GEN = {
    array: { n: 'Стандартный набор', about: `Шесть готовых чисел: ${D.STANDARD_ARRAY.join(', ')}. Раздайте их по характеристикам.` },
    buy: { n: 'Покупка очками', about: `${D.POINT_BUY_TOTAL} очков, каждая характеристика от 8 до 15.` },
    roll: { n: 'Бросок кубиков', about: 'Шесть раз по четыре к6, младший кубик откладывается. Бросок один, переиграть нельзя.' },
    manual: { n: 'Вручную', about: 'Числа назвал мастер.' },
};
export function buyCost(base) {
    let sum = 0;
    for (const a of D.ABILITIES) {
        const c = (D.POINT_BUY)[base[a]];
        if (c === undefined)
            return null;
        sum += c;
    }
    return sum;
}
export function roll4d6(src = cryptoSource) {
    const dice = rollDice(4, 6, src);
    const drop = dice.indexOf(Math.min(...dice));
    const total = dice.reduce((s, v, i) => (i === drop ? s : s + v), 0);
    return { dice, drop, total };
}
export function rollSix(src = cryptoSource) {
    return Array.from({ length: 6 }, () => roll4d6(src));
}
export function poolOf(gen, rolls) {
    if (gen === 'array')
        return [...D.STANDARD_ARRAY];
    if (gen === 'roll' && rolls)
        return rolls.map((r) => r.total).sort((a, b) => b - a);
    return null;
}
export function spread(pool, order) {
    const out = {};
    order.forEach((a, i) => (out[a] = pool[i]));
    return out;
}
export function buySuggest(order) {
    return spread([...D.STANDARD_ARRAY], order);
}
export function scoresProblem(gen, base, rolls) {
    if (!base || !D.ABILITIES.every((a) => Number.isInteger(base[a])))
        return 'Поставьте число каждой из шести характеристик.';
    const vals = D.ABILITIES.map((a) => base[a]);
    const pool = poolOf(gen, rolls);
    if (gen === 'roll' && !rolls)
        return 'Сначала бросьте кубики.';
    if (pool) {
        const want = [...pool].sort((a, b) => b - a).join();
        if ([...vals].sort((a, b) => b - a).join() !== want)
            return `Раздайте ровно эти числа: ${pool.join(', ')}.`;
        return '';
    }
    if (gen === 'buy') {
        const c = buyCost(base);
        if (c === null)
            return 'При покупке каждая характеристика от 8 до 15.';
        if (c > D.POINT_BUY_TOTAL)
            return `Потрачено ${c} очков из ${D.POINT_BUY_TOTAL}: убавьте где-нибудь ${c - D.POINT_BUY_TOTAL}.`;
        return '';
    }
    if (gen === 'manual')
        return vals.every((v) => v >= 1 && v <= 30) ? '' : 'Числа от 1 до 30.';
    return 'Выберите способ.';
}
