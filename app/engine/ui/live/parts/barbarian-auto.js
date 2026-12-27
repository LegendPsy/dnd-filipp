// ДРЕВНИЕ ЗАЩИТНИКИ (заход 3, порция 5.4): срабатывают сами, нажимать нечего. В Ярости первое в ходу попадание обступает врага
// предками. Играет плитка оружия, которым попали, когда окно броска закрылось; сама сцена: protectors в barbarian.js.

import { deed } from '../deed.js';
import { landed, tileFor } from '../panel.js';
import { seen } from '../kit.js';

const ACT = 'ancestral-protectors';
/** Ход, в котором предки уже вышли: второе попадание того же хода их не зовёт. @type {string} */
let done = '';

/** @type {import('../live.js').Effect} */
export const kin = {
  ...deed,
  id: 'kin.guard',
  own: undefined,
  when: ({ a, b, cmds, app }) => {
    const hit = cmds.find(landed), act = a.sheet.acts?.find((/** @type {any} */ x) => x.id === ACT);
    if (!hit || !act || act.ok === false || a.tab !== b.tab) return null;
    const turn = a.hero.state?.turn, key = turn ? `${a.hero.id}:${turn.round}` : '';
    if (key && key === done && !cmds.some((c) => c.kin)) return null;
    const pane = seen(app, '.sheet-pane');
    if (!pane || !tileFor(pane, hit.with)) return null;
    done = key; hit.kin = true;
    return { d: { kind: 'pay', id: ACT, pool: hit.with }, keep: true };
  },
};
