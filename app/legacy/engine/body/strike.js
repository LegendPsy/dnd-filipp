// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/strike.js
import { DAMAGE } from './react.js';
import { strikeMotion, strikeById, lockTimes } from './damage.js';
import { createOverlay } from './overlay.js';
import { LAND } from './gl/land/index.js';
import { createMotes } from './motes.js';
const DIE_COAT_MIN = 0.3;
const BUZZ = ({
    blunt: [34],
    pierce: [9],
    slash: [6, 20, 14],
    fire: [12, 30, 8],
    cold: [10, 380, 22],
    elec: [5, 25, 5, 25, 5, 25, 5],
    snd: [24, 40, 14, 40, 8],
    acid: [16, 60, 8],
    poi: [8, 300, 8, 300, 8],
    necro: [20, 80, 10],
    rad: [16],
    psy: [6, 120, 6],
    force: [28],
});
export function createStrikes(scene, opts = {}) {
    var _a;
    const world = scene.world;
    const over = createOverlay(scene, { gl: opts.gl });
    const dice = (_a = opts.dice) !== null && _a !== void 0 ? _a : null;
    let seq = 1;
    const motes = createMotes(world, over);
    world.on('reach', (b, info) => {
        if (!info.kind || info.src === 'dice')
            return;
        if (info.type !== 'hit' && info.type !== 'cut')
            return;
        const s = strikeById(world, info.strike);
        if (!s)
            return;
        coatBody(b, info, s);
    });
    if (dice) {
        dice.react = (d, info) => dieReact(d, info);
        dice.onCrack = (d) => over.sprite('shards', { K: DAMAGE.cold, P: 3, die: d, seed: seq++ });
        dice.onStrike = (d, o) => strike(fromDie(d, o));
        dice.onLand = (d, o) => land(d, o);
        dice.onClear = () => motes.dissolve();
    }
    function coatBody(b, info, s) {
        var _a;
        const K = s.K;
        const L = K.look;
        if (!L.coat)
            return;
        if (s.target && isAncestor(b, s.target) && L.coat !== 'scratch')
            return;
        const f = info.direct ? 1 : info.fall;
        if (f < L.min - 1e-6)
            return;
        const P = s.power;
        const lock = K.move.lock && f >= K.move.lock.min ? lockTimes(K, P) : null;
        const o = {
            K,
            P,
            f,
            at: s.at,
            dir: s.dir,
            line: s.line,
            ctrl: s.line ? ctrlOf(s.line) : null,
            grow: L.grow,
            lock,
            crackSeed: (s.id * 7.13) % 40,
            strike: s.id,
            t0: s.t0,
            target: s.target,
            src: (_a = s.src) !== null && _a !== void 0 ? _a : null,
            seed: seq++,
        };
        const it = over.coat(b, L.coat, o, { life: L.life });
        if (L.coat === 'ghost')
            psyText(b, it);
        if (lock && !world.still) {
            world.after(lock.crack, () => {
                var _a, _b;
                const M = over.mat(b);
                const first = (_b = (_a = (it.data.cracks)) === null || _a === void 0 ? void 0 : _a.find((c) => c.o)) === null || _b === void 0 ? void 0 : _b.o;
                const q = first !== null && first !== void 0 ? first : nearestIn(b, s.at);
                over.sprite('shards', { K, P, x: M[0] * q.x + M[2] * q.y + M[4], y: M[1] * q.x + M[3] * q.y + M[5], seed: seq++ });
            });
        }
    }
    function dieReact(d, info) {
        const K = DAMAGE[(info.kind)];
        if (!K || !dice)
            return;
        const s = strikeById(world, info.strike);
        const near = s ? Math.hypot(d.x + d.offX - s.at.x, d.y + d.offY - s.at.y) : Infinity;
        const R = 60 + 14 * info.power;
        const f = Math.max(info.direct ? 0.55 : 0, 1 / (1 + (near / R) * (near / R)));
        dice.kickKind(d, { ...info, fall: Math.max(info.fall * 0.6, f) }, K.die.move);
        if (f < DIE_COAT_MIN)
            return;
        dice.coat(d, K.die.coat, f);
        for (const name of K.die.around)
            over.sprite(name, { K, P: info.power * Math.min(1, f + 0.2), die: d, seed: seq++ });
    }
    const shadows = new Map();
    function psyText(b, it) {
        const el = (b.el);
        if (!el)
            return;
        let sh = shadows.get(el);
        if (!sh)
            shadows.set(el, (sh = { orig: el.style.textShadow, live: [] }));
        const rec = sh;
        rec.live.push(it);
        const K = DAMAGE.psy;
        it.after = (x) => {
            var _a;
            if (rec.live[rec.live.length - 1] !== x)
                return;
            const d = ((_a = x.data.d) !== null && _a !== void 0 ? _a : 0);
            const k = x.t / x.life;
            const a = (0.75 * (1 - k * k)).toFixed(3);
            el.style.textShadow =
                Math.abs(d) < 0.05
                    ? rec.orig
                    : `${d.toFixed(2)}px ${(-d * 0.25).toFixed(2)}px 0 rgba(${K.glow.join(',')},${a}), ${(-d).toFixed(2)}px ${(d * 0.25).toFixed(2)}px 0 rgba(${K.core.join(',')},${a})`;
        };
        it.end = (x) => {
            const i = rec.live.indexOf(x);
            if (i >= 0)
                rec.live.splice(i, 1);
            if (rec.live.length)
                return;
            el.style.textShadow = rec.orig;
            shadows.delete(el);
        };
    }
    const cutEnd = new WeakMap();
    function fromDie(d, o) {
        if (o.kind === 'slash') {
            const r = world.rand;
            const a = o.dir ? Math.atan2(o.dir.y, o.dir.x) : r() * Math.PI * 2;
            const dir = { x: Math.cos(a), y: Math.sin(a) };
            const len = 50 + 12 * o.power + d.r * 0.8;
            cutEnd.set(d, { x: o.x + dir.x * len, y: o.y + dir.y * len });
            return { ...o, x: o.x + (dir.x * len) / 2, y: o.y + (dir.y * len) / 2, dir, len, src: 'dice' };
        }
        return { ...o, src: 'dice' };
    }
    function land(d, o) {
        const name = LAND[o.kind];
        if (!name)
            return;
        const K = DAMAGE[o.kind];
        const body = world.bodyAt(o.x, o.y);
        const end = o.first ? cutEnd.get(d) : undefined;
        cutEnd.delete(d);
        over.sprite(name, { K, x: o.x, y: o.y, s: o.s, dir: o.dir, r: d.r, first: o.first, end, die: d, seed: seq++ }, body ? { body } : {});
    }
    function strike(o) {
        var _a, _b, _c;
        const s = strikeMotion(world, o);
        const K = s.K;
        if (scene.vibrate && !world.still) {
            try {
                (_a = navigator.vibrate) === null || _a === void 0 ? void 0 : _a.call(navigator, (_b = BUZZ[K.id]) !== null && _b !== void 0 ? _b : [12]);
            }
            catch (_d) {
            }
        }
        for (const name of K.look.burst) {
            if (o.src === 'dice' && (name === 'needle' || name === 'streak'))
                continue;
            const attach = name === 'rays' || name === 'pane';
            if (attach && !s.target)
                continue;
            over.sprite(name, { K, P: s.power, f: 1, x: o.x, y: o.y, src: (_c = o.src) !== null && _c !== void 0 ? _c : null, dir: s.dir, line: s.line, ctrl: s.line ? ctrlOf(s.line) : null, target: s.target, world, strike: s.id, t0: s.t0, seed: seq++ }, attach ? { body: s.target } : {});
        }
        return s;
    }
    return {
        strike,
        overlay: over,
        motes,
        kinds: DAMAGE,
        get busy() {
            return over.busy || world.awake;
        },
        clear() {
            over.clear();
        },
        destroy() {
            over.destroy();
            if (dice) {
                dice.react = null;
                dice.onCrack = null;
                dice.onStrike = null;
                dice.onLand = null;
            }
        },
    };
}
function ctrlOf(line) {
    const mx = (line.a.x + line.b.x) / 2;
    const my = (line.a.y + line.b.y) / 2;
    const dx = line.b.x - line.a.x;
    const dy = line.b.y - line.a.y;
    return { x: mx + dy * 0.08, y: my - dx * 0.08 };
}
function isAncestor(a, b) {
    for (let q = b.parent; q; q = q.parent)
        if (q === a)
            return true;
    return false;
}
function nearestIn(b, p) {
    const r = b.rect;
    return { x: Math.min(r.x + r.w - 3, Math.max(r.x + 3, p.x)), y: Math.min(r.y + r.h - 3, Math.max(r.y + 3, p.y)) };
}
