// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/words.js
export function signed(n) {
    return (n < 0 ? '−' : '+') + Math.abs(n);
}
export function plural(n, one, few, many) {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20)
        return many;
    if (b === 1)
        return one;
    if (b >= 2 && b <= 4)
        return few;
    return many;
}
export const ABILITY_OF = {
    str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы',
};
