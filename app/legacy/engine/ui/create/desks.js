// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/create/desks.js
export function desksOf(rules) {
    var _a;
    const years = (((_a = rules.table) === null || _a === void 0 ? void 0 : _a.ready) || []);
    return years.length > 1 ? years.map((y) => ({ id: y, n: `Правила ${y} года`, s: 'Целиком, как в книгах этого года.', edition: y, house: {} })) : undefined;
}
export function deskNote(rules, d, asks) {
    const t = rules.table;
    if (!t)
        return '';
    const where = 'можно потом: «Настройки», «Правила стола».';
    if (Object.keys(d.house || {}).length)
        return `Правила, которые вы уже собрали, останутся. Сменить ${where}`;
    return asks ? `Отдельные правила и книги сменить ${where}` : `Правила ${t.base(d)} года. Сменить ${where}`;
}
