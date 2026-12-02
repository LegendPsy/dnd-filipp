// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/common.js
export const common = [
    {
        id: 'asi', n: 'Увеличение характеристик', en: 'Ability Score Improvement', book: 'phb', srd: true,
        choose: [{ id: 'asi', n: '+2 к характеристикам или черта', from: { asi: true }, each: true }],
    },
];
