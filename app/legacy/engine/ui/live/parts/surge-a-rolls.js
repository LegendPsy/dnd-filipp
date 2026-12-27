// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/surge-a-rolls.js
import { inn, part, rnd } from '../kit.js';
const T = 420, TAU = Math.PI * 2;
const heat = (S, d, q) => { var _a, _b; return (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.skin) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, q > .02 ? { a: [.75, .13, .02], b: [1, .72, .2], p: 0, k: .85 * q, g: .9 * q } : null); };
export const GROW = {
    'spell-bombardment'(S, dice, go) {
        var _a, _b;
        const d = dice.find((x) => { var _a; return x.die.value === ((_a = x.die.shape.sides) !== null && _a !== void 0 ? _a : +String(x.die.shape.id).replace(/\D/g, '')); }) || dice[0];
        (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 5, dur: .14, turn: .12, dx: 2 });
        S.when(150, () => { var _a, _b; return (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 8, dur: .13, turn: -.18, dx: -3 }); });
        S.when(290, () => { var _a, _b; return (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 12, dur: .12, turn: .24, dx: 3 }); });
        S.run((t, dt) => {
            if (t < T) {
                heat(S, d, inn(part(t, 0, T), 1.4));
                for (let i = Math.floor(190 * dt + Math.random()); i--;) {
                    const a = rnd(0, TAU), R = rnd(60, 130), s = S.spark(d.x + Math.cos(a) * R, d.y + Math.sin(a) * R, 0, 0, 'fire', { life: .3, fall: 0, len: .045, drag: 2 });
                    s.to = { x: d.x, y: d.y, k: 120 };
                }
                return undefined;
            }
            const q = 1 - part(t, T + 60, T + 620);
            heat(S, d, q);
            return q > 0 ? undefined : false;
        });
        S.when(T, () => {
            var _a, _b, _c, _d;
            S.hop(d.x, d.y, 1.5);
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1);
            (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 46, turn: 1 });
            for (let i = 0; i < 44; i++) {
                const a = i / 44 * TAU + rnd(-.08, .08), v = rnd(180, 640);
                S.spark(d.x + Math.cos(a) * d.r, d.y + Math.sin(a) * d.r, Math.cos(a) * v, Math.sin(a) * v, 'fire', { life: rnd(.25, .7), drag: 3 });
            }
            for (let i = 0; i < 12; i++) {
                const a = rnd(0, TAU), v = rnd(110, 330);
                S.shard(d.x, d.y, Math.cos(a) * v, Math.sin(a) * v, rnd(2.2, 4.6), ['#ffd977', '#c2401a', '#fff1c4']);
            }
            for (let i = 0; i < 9; i++) {
                const a = i / 9 * TAU, v = rnd(90, 210);
                S.puff('fire', d.x + Math.cos(a) * d.r * .8, d.y + Math.sin(a) * d.r * .8, Math.cos(a) * v, Math.sin(a) * v, 8, rnd(22, 34), rnd(.25, .42), { lo: true });
            }
            go(d);
        });
        return (got) => {
            let q = 1;
            S.run((t, dt) => {
                const fly = got.some((n) => n.die.state === 'fly' || n.die.state === 'wait');
                if (!fly && t > 120)
                    q -= dt / .6;
                for (const n of got) {
                    heat(S, n, Math.max(0, q));
                    if (fly)
                        for (let i = Math.floor(80 * dt + Math.random()); i--;)
                            S.spark(n.x + rnd(-6, 6), n.y + rnd(-6, 6), rnd(-50, 50), rnd(-50, 50), 'fire');
                }
                return q > 0 ? undefined : false;
            });
        };
    },
};
