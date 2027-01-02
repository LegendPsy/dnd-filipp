// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2024/spells/edit.js
export const edit = (r, more) => {
    const o = { ...r, ...more };
    for (const k of Object.keys(more))
        if (more[k] === undefined)
            delete o[k];
    return o;
};
