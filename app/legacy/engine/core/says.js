// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/says.js
const BY_WHEN = {
    kill: ['kill'], fall: ['fall'], attacked: ['attacked'], ally: ['ally-damage', 'ally-hit', 'ally-attacked'],
    other: ['other-roll', 'adv-roll', 'ally-fail', 'ally-save', 'see-cast'],
};
const listOf = (x) => ([]).concat(x !== null && x !== void 0 ? x : []);
const SEEN = new Set(['hit', 'hit-melee', 'damage', 'damage-elemental', 'zero', 'kept', 'turn-start', 'turn-end', 'my-hit', 'miss', 'attack', 'fail-save',
    'fail-check', 'save', 'check', 'crit', 'my-dmg', 'dmg-roll', 'cast-dmg', 'edge', 'half-save', 'my-heal', 'magic-missile', 'cast', 'dead']);
export function shownBy(raw) {
    const w = listOf(raw === null || raw === void 0 ? void 0 : raw.when).flatMap((x) => x.split(','));
    if ((raw === null || raw === void 0 ? void 0 : raw.cost) === 'auto' || w.some((x) => SEEN.has(x)))
        return 'fight';
    return w.some((x) => x === 'rest-short' || x === 'rest-long') ? 'rest' : '';
}
export function says(sheet, when, c = {}) {
    var _a, _b, _c, _d, _e;
    const out = [];
    for (const m of ((_a = sheet.changes) === null || _a === void 0 ? void 0 : _a.get(`say.${when}`, c, sheet.hpOk)) || []) {
        const n = ((_b = m.src) === null || _b === void 0 ? void 0 : _b.n) || '';
        if (!out.some((x) => x.n === n && x.v === m.v))
            out.push({ n, v: m.v, src: m.src });
    }
    for (const a of BY_WHEN[when] ? sheet.acts || [] : []) {
        if (!a.item || a.ok === false || a.cost === 'auto' || !listOf(a.when).some((w) => BY_WHEN[when].includes(w)))
            continue;
        if (a.res !== undefined && ((_d = (_c = sheet.res) === null || _c === void 0 ? void 0 : _c[a.res]) === null || _d === void 0 ? void 0 : _d.left) === 0)
            continue;
        const n = ((_e = a.src) === null || _e === void 0 ? void 0 : _e.n) || '', v = `можно «${a.n}»${a.cost === 'reaction' ? ', это ваша реакция' : ''}`;
        if (!out.some((x) => x.n === n))
            out.push({ n, v, src: a.src });
    }
    return out;
}
