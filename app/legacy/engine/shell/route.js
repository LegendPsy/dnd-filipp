// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/shell/route.js
export function readRoute(loc) {
    const h = new URLSearchParams(loc.search).get('h');
    const heroId = h && /^[a-z0-9_-]{1,64}$/i.test(h) ? h : null;
    const make = new URLSearchParams(loc.search).get('make') === '1';
    const sm = new URLSearchParams(loc.search).get('sample');
    const sample = sm && /^[a-z0-9]{1,20}$/.test(sm) ? sm : null;
    return { heroId, make, sample };
}
