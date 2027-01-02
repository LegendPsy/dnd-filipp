// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/deed.js
import { stage, oldParts, holdParts, press, warm, seen, nowRow } from './kit.js';
import { hpOf } from './body.js';
import { SCENE, bleeds, counts, deedOf, giver, gone, landed, named, oneBlow, quit, spent, standIn, strikes, tileFor, waits } from './panel.js';
import { pressed } from './ties.js';
import { PART_WAYS } from './parts/index.js';
import { PART_META } from './parts/rolls.js';
import { KIN_ACTS } from './item-kin.js';
import { put, stay } from './stay.js';
const mine = (cmd) => !!PART_WAYS[cmd.spell || cmd.act];
const atRest = (a) => { var _a; const w = [(_a = a === null || a === void 0 ? void 0 : a.when) !== null && _a !== void 0 ? _a : []].flat(); return w.length > 0 && w.every((x) => x.startsWith('rest-')); };
const PARTS = '.ft-card, .ft-now, .tk-slot, .ps-bar', KINDS = ['act', 'wait', 'pay'];
export const addedTo = (item, spec) => { var _a, _b, _c; const c = (item === null || item === void 0 ? void 0 : item.mute) && ((_b = (_a = item.patch) === null || _a === void 0 ? void 0 : _a.add) === null || _b === void 0 ? void 0 : _b[0]); return c && PART_WAYS[c.act] ? { t: 'use', act: c.act, with: (_c = spec.cmd) === null || _c === void 0 ? void 0 : _c.with, added: true } : null; };
export const rider = (cmd, dice, rules) => {
    var _a, _b, _c;
    const s = cmd.t === 'cast' && rules.spells.get(cmd.spell);
    if (!s || s.conc || (PART_WAYS[cmd.spell] && (!dice || counts(cmd, rules))))
        return null;
    const id = (((_a = cmd.opts) === null || _a === void 0 ? void 0 : _a.with) || []).find((x) => PART_WAYS[x] && !(dice && PART_META[x]));
    return id ? { t: 'use', act: id, with: cmd.spell, opts: { type: (_c = (_b = s.dmg) === null || _b === void 0 ? void 0 : _b[0]) === null || _c === void 0 ? void 0 : _c.t }, added: true } : null;
};
const below = (cmd, rules) => { var _a, _b, _c; return (cmd.t === 'use' && mine(cmd) && [(_b = (_a = rules.acts.get(cmd.act)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.when].flat().includes('cast-dmg') && ((_c = cmd.opts) === null || _c === void 0 ? void 0 : _c.spell)) || ''; };
export const deed = {
    id: 'tile.deed',
    when: ({ a, b, cmds, dice, tap, app, rules }) => {
        var _a, _b, _c;
        const cmd = [...cmds].reverse().find((c) => (c.t === 'cast' || c.t === 'use') && !c.off), under = cmd ? below(cmd, rules) : '', pane = cmd && (!dice || cmd.added || counts(cmd, rules)) && a.tab === b.tab ? seen(app, '.sheet-pane') : null, d = pane && deedOf(a, b, cmd, dice);
        if (!pane || !d || !KINDS.includes(d.kind))
            return null;
        if (cmd.added)
            return named(pane, d, a, b, cmd) ? { d, keep: true } : tileFor(pane, cmd.with) ? { d: { ...d, pool: cmd.with }, keep: true } : null;
        const keep = strikes(cmd, rules) || waits(cmd, rules, b, cmds);
        if (!keep && quit(cmds, cmd.act))
            return null;
        const flat = mine(cmd) && ((_a = a.sheet.look) === null || _a === void 0 ? void 0 : _a.key) !== ((_b = b.sheet.look) === null || _b === void 0 ? void 0 : _b.key);
        if (under && !named(pane, d, a, b, cmd) && tileFor(pane, under))
            return { d: { ...d, pool: under } };
        const act = (_c = rules.acts.get(cmd.act)) === null || _c === void 0 ? void 0 : _c.a, lodged = mine(cmd) && (cmd.soak || (act === null || act === void 0 ? void 0 : act.spot) === 'window' || atRest(act)) && !!nowRow(app);
        if (named(pane, d, a, b, cmd) || gone(b, cmd) || lodged || flat)
            return { d, flat, keep };
        if (tap && tileFor(pane, tap))
            return { d: { ...d, pool: tap }, flat };
        const by = PART_WAYS[d.id] ? giver(pane, rules, d.id) : '';
        return by ? { d: { ...d, pool: by }, flat } : null;
    },
    own: ({ a, b, cmds }, { d }) => spent(a, b, cmds, d.id),
    pre: ({ app, b, cmds }, { d }) => {
        const cmd = [...cmds].reverse().find((c) => c.t === 'use' && !c.off), host = cmd && gone(b, cmd) && KIN_ACTS.has(cmd.act) ? seen(app, '.sheet-pane') : null;
        return { parts: oldParts(app, PARTS), left: host && stay(host, tileFor(host, cmd.act)) };
    },
    post: ({ app, rules, cmds }, { d }, was) => {
        const pane = was.left && seen(app, '.sheet-pane');
        const back = pane && !tileFor(pane, d.id) ? put(pane, was.left) : null, h = holdParts(app, was.parts, PARTS), off = () => { h.drop(); back === null || back === void 0 ? void 0 : back.drop(); };
        return { drop: off, go: () => {
                if (cmds.some((c) => strikes(c, rules) || (oneBlow(c, rules) && cmds.some((x) => x.t === 'attack'))) && !cmds.some(landed)) {
                    off();
                    return;
                }
                const host = seen(app, '.sheet-pane'), id = host ? standIn(host, rules, d.id, d.pool || d.id) : '', own = (back === null || back === void 0 ? void 0 : back.n) || (host && tileFor(host, id));
                const tile = own || (host && PART_WAYS[d.id] ? seen(app, '.sm2-pic') || nowRow(app) : null);
                if (!host || !tile || (own && !pressed(app, [id]))) {
                    off();
                    return;
                }
                const S = stage(app, { end: off }), now = h.list.find((x) => x.n.matches('.ft-now')), turn = now === null || now === void 0 ? void 0 : now.turn;
                if (now && turn)
                    now.turn = () => { if (!now.on) {
                        turn();
                        press(S, now.n, .5);
                        warm(S, now.n);
                    } };
                SCENE[(d.kind)]({ S, g: S.g, host, tile, h, d, rules });
            } };
    },
};
export const gift = {
    ...deed,
    when: (n) => {
        const cmd = [...n.cmds].reverse().find((c) => (c.t === 'cast' || c.t === 'use') && !c.off), x = hpOf(n.a), y = hpOf(n.b);
        return cmd && mine(cmd) && ((y.temp || 0) > (x.temp || 0) || y.cur > x.cur || (y.cur > 0 && y.cur < x.cur && bleeds(cmd, n.rules))) ? deed.when(n) : null;
    },
};
export const turned = {
    ...deed,
    when: (n) => { var _a, _b; const cmd = [...n.cmds].reverse().find((c) => c.t === 'use' && !c.off); return cmd && mine(cmd) && ((_b = (_a = n.rules.acts.get(cmd.act)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.ends) ? deed.when(n) : null; },
};
export const rescue = {
    ...deed,
    when: (n) => {
        const cmd = [...n.cmds].reverse().find((c) => c.t === 'use' && !c.off), up = cmd && !n.dice && mine(cmd) && hpOf(n.a).cur <= 0 && hpOf(n.b).cur > 0, d = up ? deedOf(n.a, n.b, cmd) : null;
        return d ? deed.when(n) || { d, flat: true } : null;
    },
};
