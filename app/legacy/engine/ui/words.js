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
export function roman(n) {
    return ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'][n] || String(n);
}
function span(t) {
    const up = t.startsWith('upto ');
    const m = /^(\d+) (min|h|round)$/.exec(up ? t.slice(5) : t);
    if (!m)
        return t;
    const n = Number(m[1]);
    const word = m[2] === 'min'
        ? (up ? plural(n, 'минуты', 'минут', 'минут') : plural(n, 'минута', 'минуты', 'минут'))
        : m[2] === 'h'
            ? (up ? plural(n, 'часа', 'часов', 'часов') : plural(n, 'час', 'часа', 'часов'))
            : (up ? plural(n, 'раунда', 'раундов', 'раундов') : plural(n, 'раунд', 'раунда', 'раундов'));
    return `${up ? 'до ' : ''}${n} ${word}`;
}
export function spellFacts(rec) {
    const time = { action: 'действие', bonus: 'бонусное действие', reaction: 'реакция' }[(rec.time)] || span(String(rec.time));
    const r = rec.range;
    const range = typeof r === 'number' ? `${r} ${plural(r, 'фут', 'фута', 'футов')}`
        : { self: 'на себя', touch: 'касание', unlimited: 'без ограничений', '1 mi': '1 миля' }[(r)] || String(r);
    const dur = { inst: 'мгновенно', special: 'по-разному' }[(rec.dur)] || span(String(rec.dur));
    const comp = [...String(rec.comp || '')].map((c) => ({ V: 'голос', S: 'жесты', M: 'материал' })[(c)]).filter(Boolean).join(', ');
    return { time, range, dur, comp };
}
