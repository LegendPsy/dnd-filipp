// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/kin-way.js
const FROM = { 'chromatic-warding': 'chromatic-ancestry', 'gem-flight': 'gem-ancestry', 'metallic-breath-weapon': 'metallic-ancestry', 'repulsion-breath': 'metallic-ancestry' };
const NOW = { 'fey-step-2022': 'eladrin-season-2022' };
export const kinOf = (hero, id) => { var _a, _b, _c, _d, _e, _f; return (FROM[id] ? [(_b = (_a = hero === null || hero === void 0 ? void 0 : hero.build) === null || _a === void 0 ? void 0 : _a.picks) === null || _b === void 0 ? void 0 : _b[FROM[id]]].flat()[0] : NOW[id] ? (_f = (_e = (_d = (_c = hero === null || hero === void 0 ? void 0 : hero.state) === null || _c === void 0 ? void 0 : _c.act) === null || _d === void 0 ? void 0 : _d.find((x) => x.id === NOW[id])) === null || _e === void 0 ? void 0 : _e.opts) === null || _f === void 0 ? void 0 : _f.way : undefined); };
