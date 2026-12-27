// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/shell/route.js
export function readRoute(loc) {
    const h = new URLSearchParams(loc.search).get('h');
    const heroId = h && /^[a-z0-9_-]{1,64}$/i.test(h) ? h : null;
    const make = new URLSearchParams(loc.search).get('make') === '1';
    const sm = new URLSearchParams(loc.search).get('sample');
    const sample = sm && /^[a-z0-9]{1,20}$/.test(sm) ? sm : null;
    const pt = new URLSearchParams(loc.search).get('party');
    const party = pt && /^[2-9A-HJKMNP-Z]{6}$/i.test(pt) ? pt.toUpperCase() : null;
    const dr = new URLSearchParams(loc.search).get('door');
    const door = dr && /^[0-9a-f]{64}$/.test(dr) ? dr : null;
    return { heroId, make, sample, party, ...(door ? { door } : {}) };
}
