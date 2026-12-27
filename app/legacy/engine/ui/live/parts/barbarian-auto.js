// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/barbarian-auto.js
import { deed } from '../deed.js';
import { landed, tileFor } from '../panel.js';
import { seen } from '../kit.js';
const ACT = 'ancestral-protectors';
let done = '';
export const kin = {
    ...deed,
    id: 'kin.guard',
    own: undefined,
    when: ({ a, b, cmds, app }) => {
        var _a, _b;
        const hit = cmds.find(landed), act = (_a = a.sheet.acts) === null || _a === void 0 ? void 0 : _a.find((x) => x.id === ACT);
        if (!hit || !act || act.ok === false || a.tab !== b.tab)
            return null;
        const turn = (_b = a.hero.state) === null || _b === void 0 ? void 0 : _b.turn, key = turn ? `${a.hero.id}:${turn.round}` : '';
        if (key && key === done && !cmds.some((c) => c.kin))
            return null;
        const pane = seen(app, '.sheet-pane');
        if (!pane || !tileFor(pane, hit.with))
            return null;
        done = key;
        hit.kin = true;
        return { d: { kind: 'pay', id: ACT, pool: hit.with }, keep: true };
    },
};
