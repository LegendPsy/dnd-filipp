// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/dice/tray.js
import { SHAPES, shapeFor, splitD100, joinD100, rot } from './shapes.js';
import { Planner, poseAt, downFace, matToQuat, matMul, axisAngle, alignMat, uprightYaw, GRAVITY, REC, DT } from './sim.js';
import { drawDie, readPalette, TILT } from './draw.js';
import { seeded } from '../rand.js';
const PERSP = 320;
const MAX_SCALE = 1.22;
const FPS = 1 / (DT * REC);
const SLICE = 5;
const LIFT_MS = 210;
const LIFT_Z = 46;
const HAND_Z = 40;
const CARRY_MAX = 3;
const CARRY_OUT = 900;
const LAND_MAX = 2;
const LAND_MIN = 0.3;
const LAND_GAP = 160;
const GLOW_S = 0.75;
export function createDice(scene, opts = {}) {
    var _a;
    const world = scene.world;
    const root = scene.root;
    const rand = seeded((_a = opts.seed) !== null && _a !== void 0 ? _a : Math.floor(world.rand() * 2 ** 32));
    const pal = readPalette(root);
    const layer = document.createElement('div');
    layer.className = 'dice-layer';
    layer.setAttribute('aria-hidden', 'true');
    Object.assign(layer.style, {
        position: 'absolute',
        left: `${-root.clientLeft}px`,
        top: `${-root.clientTop}px`,
        width: '0',
        height: '0',
        overflow: 'visible',
        pointerEvents: 'none',
        zIndex: '5',
    });
    root.append(layer);
    const dice = [];
    const flights = [];
    const spare = new Map();
    let nextId = 1;
    let active = false;
    const actor = { step: (ms) => step(ms) };
    function activate() {
        if (!active) {
            active = true;
            world.addActor(actor);
        }
        else
            world.wake();
    }
    function tableBody() {
        var _a;
        world.prepare();
        const el = opts.table;
        if (el) {
            const b = world.bodies.find((x) => x.el === el);
            if (b)
                return b;
        }
        return (_a = world.bodies.find((x) => x.kind === 'panel')) !== null && _a !== void 0 ? _a : null;
    }
    function arena() {
        const b = tableBody();
        const r = b ? b.rect : world.frame;
        return { x0: r.x + 2, y0: r.y + 2, x1: r.x + r.w - 2, y1: r.y + r.h - 2 };
    }
    function baseR(count) {
        var _a;
        const A = arena();
        const w = A.x1 - A.x0;
        const r0 = (_a = opts.size) !== null && _a !== void 0 ? _a : Math.max(26, Math.min(42, w * 0.1));
        const k = count <= 3 ? 1 : count <= 6 ? 0.84 : count <= 10 ? 0.72 : 0.6;
        return r0 * k;
    }
    function makeDie(shape, value, r) {
        var _a, _b;
        const box = Math.ceil(2 * r * MAX_SCALE * 1.08 + 6);
        let el = (_a = spare.get(box)) === null || _a === void 0 ? void 0 : _a.pop();
        if (!el) {
            el = document.createElement('canvas');
            const dpr = Math.min(3, globalThis.devicePixelRatio || 1);
            el.width = Math.round(box * dpr);
            el.height = Math.round(box * dpr);
            Object.assign(el.style, {
                position: 'absolute',
                left: '0',
                top: '0',
                width: `${box}px`,
                height: `${box}px`,
                opacity: '0',
                willChange: 'transform, opacity',
            });
            (_b = el.getContext('2d')) === null || _b === void 0 ? void 0 : _b.setTransform(dpr, 0, 0, dpr, 0, 0);
            layer.append(el);
        }
        el.dataset.die = shape.id;
        const ctx = el.getContext('2d');
        const d = {
            id: nextId++,
            shape,
            value,
            r,
            state: 'wait',
            x: 0,
            y: 0,
            z: 0,
            M: axisAngle(1, 0, 0, 0),
            zRest: shape.faces[0].rest * r,
            pair: null,
            flight: null,
            fi: 0,
            hop: { vx: 0, vy: 0, vz: 0, wz: 0, ax: 0, ay: 0, avx: 0, avy: 0 },
            opacity: 0,
            opTo: 0,
            opV: 0,
            glow: 0,
            dim: false,
            offX: 0,
            offY: 0,
            support: null,
            el,
            ctx,
            box,
            dirty: true,
            lift: null,
            hand: null,
            coats: {},
            shake: null,
            float: 0,
            kind: null,
            carry: null,
            fired: false,
            struck: false,
            lands: 0,
            landT: -1e9,
        };
        dice.push(d);
        return d;
    }
    function removeDie(d) {
        var _a, _b;
        if (d.el && d.ctx) {
            d.ctx.clearRect(0, 0, d.box, d.box);
            d.el.style.opacity = '0';
            const list = (_a = spare.get(d.box)) !== null && _a !== void 0 ? _a : [];
            list.push(d.el);
            spare.set(d.box, list);
        }
        else
            (_b = d.el) === null || _b === void 0 ? void 0 : _b.remove();
        d.el = null;
        d.ctx = null;
        const i = dice.indexOf(d);
        if (i >= 0)
            dice.splice(i, 1);
    }
    function randomQuat() {
        const u1 = rand();
        const u2 = rand() * 2 * Math.PI;
        const u3 = rand() * 2 * Math.PI;
        const a = Math.sqrt(1 - u1);
        const b = Math.sqrt(u1);
        return [a * Math.sin(u2), a * Math.cos(u2), b * Math.sin(u3), b * Math.cos(u3)];
    }
    function spinFor(vx, vy, r, extra) {
        const k = 0.55 / r;
        const a = [rand() - 0.5, rand() - 0.5, rand() - 0.5];
        const l = Math.hypot(a[0], a[1], a[2]) || 1;
        return [-vy * k + (a[0] / l) * extra, vx * k + (a[1] / l) * extra, (a[2] / l) * extra];
    }
    function throwDice(o) {
        var _a, _b;
        const A = arena();
        const list = [];
        o.dice.forEach((d, gi) => {
            var _a;
            const kind = (_a = d.kind) !== null && _a !== void 0 ? _a : null;
            if (d.sides === 100) {
                const [t, u] = splitD100(d.value);
                list.push({ shape: SHAPES.d10t, value: t, group: gi, kind });
                list.push({ shape: SHAPES.d10u, value: u, group: gi, kind });
            }
            else
                list.push({ shape: shapeFor(d.sides), value: d.value, group: gi, kind });
        });
        const R0 = baseR(list.length);
        const cx = (A.x0 + A.x1) / 2;
        const cy = (A.y0 + A.y1) / 2;
        const from = (_a = o.from) !== null && _a !== void 0 ? _a : { x: cx, y: A.y1 - R0 };
        const fx = clamp(from.x, A.x0 + R0 + 4, A.x1 - R0 - 4);
        const fy = clamp(from.y, A.y0 + R0 + 4, A.y1 - R0 - 4);
        let dir = o.dir;
        if (!dir) {
            const dx = cx - fx;
            const dy = cy - fy;
            dir = Math.hypot(dx, dy) > 40 ? { x: dx, y: dy } : { x: Math.cos(rand() * 6.28), y: Math.sin(rand() * 6.28) };
        }
        const base = Math.atan2(dir.y, dir.x) + (rand() - 0.5) * 0.5;
        const P = clamp((_b = o.power) !== null && _b !== void 0 ? _b : 1, 0.4, 1.8);
        const made = [];
        const pd = [];
        list.forEach((it, i) => {
            const r = R0 * it.shape.size;
            const d = makeDie(it.shape, it.value, r);
            if (it.kind) {
                d.kind = it.kind;
                d.carry = { a: 1, to: 1, v: 0 };
            }
            const a = i * 2.4;
            const rr = R0 * 0.95 * Math.sqrt(i);
            const x = clamp(fx + Math.cos(a) * rr, A.x0 + r, A.x1 - r);
            const y = clamp(fy + Math.sin(a) * rr, A.y0 + r, A.y1 - r);
            const z = 44 + (i % 3) * 7 + rand() * 6;
            const ang = base + (rand() - 0.5) * 0.4;
            const sp = (420 + 300 * rand()) * P * (0.88 + 0.24 * rand());
            const vx = Math.cos(ang) * sp;
            const vy = Math.sin(ang) * sp;
            const vz = (170 + 170 * rand()) * Math.sqrt(P);
            d.x = x;
            d.y = y;
            d.z = z;
            const init = { shape: it.shape, r, x: [x, y, z], v: [vx, vy, vz], q: randomQuat(), w: spinFor(vx, vy, r, 9 + 10 * rand()) };
            pd.push({ init, want: it.shape.downFor[it.value], visible: false });
            made.push(d);
        });
        for (let i = 0; i + 1 < list.length; i++) {
            if (list[i].shape === SHAPES.d10t && list[i + 1].shape === SHAPES.d10u && list[i].group === list[i + 1].group) {
                made[i].pair = made[i + 1];
                made[i + 1].pair = made[i];
            }
        }
        return startFlight(made, new Planner({ arena: A, dice: pd, obstacles: obstaclesFor(made) }));
    }
    function obstaclesFor(moving) {
        return dice
            .filter((d) => !moving.includes(d) && (d.state === 'rest' || d.state === 'hop') && !d.dim)
            .map((d) => ({ x: d.x, y: d.y, z: d.z, r: d.r * d.shape.rCol, id: d.id }));
    }
    function startFlight(made, planner) {
        let resolve = () => { };
        const done = (new Promise((res) => (resolve = res)));
        const fl = { planner, plan: null, dice: made, t: 0, imp: 0, fired: 0, started: false, resolve };
        made.forEach((d, i) => {
            d.flight = fl;
            d.fi = i;
            if (d.state !== 'lift' && d.state !== 'hand')
                d.state = 'wait';
        });
        if (world.still) {
            planner.work(Infinity);
            fl.plan = planner.plan;
            made.forEach((d, i) => placeStill(d, i < CARRY_MAX));
            resolve(made);
            return { dice: made, done };
        }
        flights.push(fl);
        if (made.every((d) => d.state === 'wait')) {
            if (planner.work(SLICE))
                begin(fl);
        }
        activate();
        return { dice: made, done };
    }
    function begin(fl) {
        fl.plan = fl.planner.plan;
        fl.started = true;
        fl.t = 0;
        fl.imp = 0;
        for (const d of fl.dice) {
            d.state = 'fly';
            d.lift = null;
            d.hand = null;
            d.opTo = 1;
            d.opV = d.opacity < 1 ? 16 : 0;
            d.dirty = true;
        }
    }
    function placeStill(d, hit = true) {
        const fl = d.flight;
        const p = fl === null || fl === void 0 ? void 0 : fl.plan;
        if (p) {
            const pose = poseAt(p, d.fi, p.sim.frames - 1);
            d.x = pose[0];
            d.y = pose[1];
            d.z = pose[2];
            d.M = Float64Array.from(pose.subarray(3, 12));
        }
        d.state = 'rest';
        d.flight = null;
        d.opacity = 1;
        d.opTo = 1;
        d.zRest = restZ(d);
        d.support = world.bodyAt(d.x, d.y);
        d.dirty = true;
        if (d.kind && !d.fired)
            fire(d, d.x, d.y, 1.2, null, hit);
        render(d);
    }
    function reroll(d, value) {
        var _a;
        if (d.pair) {
            const [t, u] = splitD100(value);
            const tens = d.shape === SHAPES.d10t ? d : d.pair;
            const units = (_a = tens.pair) !== null && _a !== void 0 ? _a : d;
            return rerollSet([
                [tens, t],
                [units, u],
            ]);
        }
        return rerollSet([[d, value]]);
    }
    function rerollSet(list) {
        const A = arena();
        const ds = list.map(([d]) => d);
        const makers = [];
        const pd = [];
        for (const [d, value] of list) {
            if (d.state === 'gone')
                throw new Error('Этот кубик уже убран');
            crackIce(d);
            charge(d);
            if (d.flight)
                d.flight.dice = d.flight.dice.filter((x) => x !== d);
            d.flight = null;
            d.value = value;
            d.dim = false;
            const yaw = (rand() - 0.5) * 1.4;
            const zl = d.zRest + LIFT_Z;
            const Ml = matMul(axisAngle(0, 0, 1, yaw), d.M);
            d.lift = { t: 0, z0: d.z, M0: Float64Array.from(d.M), yaw };
            d.state = 'lift';
            const q = matToQuat(Ml);
            const x = clamp(d.x, A.x0 + d.r, A.x1 - d.r);
            const y = clamp(d.y, A.y0 + d.r, A.y1 - d.r);
            const mk = () => {
                const cx = (A.x0 + A.x1) / 2 - x;
                const cy = (A.y0 + A.y1) / 2 - y;
                const ang = Math.atan2(cy, cx) + (rand() - 0.5) * 2.2;
                const sp = 140 + 220 * rand();
                const vx = Math.cos(ang) * sp;
                const vy = Math.sin(ang) * sp;
                return ({ shape: d.shape, r: d.r, x: [x, y, zl], v: [vx, vy, 330 + 140 * rand()], q, w: spinFor(vx, vy, d.r, 15 + 13 * rand()) });
            };
            makers.push(mk);
            pd.push({ init: mk(), want: d.shape.downFor[value], visible: true });
        }
        const planner = new Planner({
            arena: A,
            dice: pd,
            obstacles: obstaclesFor(ds),
            vary: (i) => makers[i](),
            budget: 70,
        });
        return startFlight(ds, planner);
    }
    function pick(x, y) {
        let best = null;
        let bd = Infinity;
        for (const d of dice) {
            if (d.state !== 'rest' && d.state !== 'hop')
                continue;
            const dd = Math.hypot(d.x + d.offX - x, d.y + d.offY - y);
            if (dd < d.r * 1.05 && dd < bd) {
                best = d;
                bd = dd;
            }
        }
        return best;
    }
    function grab(d, x, y) {
        crackIce(d);
        charge(d);
        d.state = 'hand';
        d.flight = null;
        d.dim = false;
        d.hand = { tx: x, ty: y, vx: d.hop.vx, vy: d.hop.vy, vz: 0 };
        d.opTo = 1;
        activate();
        const trail = [{ x, y, t: world.clock.now() }];
        return {
            move(nx, ny) {
                if (!d.hand)
                    return;
                d.hand.tx = nx;
                d.hand.ty = ny;
                trail.push({ x: nx, y: ny, t: world.clock.now() });
                if (trail.length > 8)
                    trail.shift();
                activate();
            },
            release(value) {
                const A = arena();
                const last = trail[trail.length - 1];
                let first = trail[0];
                for (const p of trail)
                    if (last.t - p.t <= 90) {
                        first = p;
                        break;
                    }
                const dt = Math.max(0.016, (last.t - first.t) / 1000);
                let vx = (last.x - first.x) / dt;
                let vy = (last.y - first.y) / dt;
                let sp = Math.hypot(vx, vy);
                if (sp > 2400) {
                    vx *= 2400 / sp;
                    vy *= 2400 / sp;
                    sp = 2400;
                }
                if (sp < 160) {
                    const a = rand() * Math.PI * 2;
                    vx = Math.cos(a) * 110;
                    vy = Math.sin(a) * 110;
                    sp = 110;
                }
                const vz = 230 + 0.16 * sp;
                d.value = value;
                const x = clamp(d.x, A.x0 + d.r, A.x1 - d.r);
                const y = clamp(d.y, A.y0 + d.r, A.y1 - d.r);
                const q = matToQuat(d.M);
                const z = Math.max(d.z, d.zRest + 6);
                const mk = () => ({ shape: d.shape, r: d.r, x: [x, y, z], v: [vx, vy, vz], q, w: spinFor(vx, vy, d.r, 10 + 0.012 * sp + 8 * rand()) });
                d.hand = null;
                const planner = new Planner({
                    arena: A,
                    dice: [{ init: mk(), want: d.shape.downFor[value], visible: true }],
                    obstacles: obstaclesFor([d]),
                    vary: () => mk(),
                    budget: 14,
                });
                planner.work(Infinity);
                d.state = 'wait';
                const roll = startFlight([d], planner);
                return roll;
            },
            cancel() {
                d.hand = null;
                d.state = 'hop';
                d.hop.vz = 0;
                activate();
            },
        };
    }
    function hopDie(d, power = 1.4) {
        if (d.state !== 'rest' && d.state !== 'hop')
            return;
        d.state = 'hop';
        d.hop.vz += 150 * power;
        d.hop.wz += (rand() - 0.5) * 1.5;
        activate();
    }
    function dimDie(d) {
        d.dim = true;
        d.opTo = 0.36;
        d.opV = 2.4;
        activate();
    }
    function clear() {
        var _a;
        (_a = api.onClear) === null || _a === void 0 ? void 0 : _a.call(api);
        for (const d of [...dice]) {
            if (d.state === 'gone')
                continue;
            if (d.flight) {
                const fl = d.flight;
                fl.dice = fl.dice.filter((x) => x !== d);
                if (!fl.dice.length) {
                    const i = flights.indexOf(fl);
                    if (i >= 0)
                        flights.splice(i, 1);
                    fl.resolve([]);
                }
            }
            d.flight = null;
            crackIce(d);
            d.state = 'gone';
            d.glow = 0;
            d.opTo = 0;
            d.opV = 6;
            d.hop.vz = 120;
            if (world.still || d.opacity === 0)
                removeDie(d);
        }
        if (dice.length)
            activate();
    }
    world.on('reach', (body, info) => {
        if (info.src === 'dice')
            return;
        for (const d of dice) {
            if (d.state !== 'rest' && d.state !== 'hop')
                continue;
            if (d.support !== body)
                continue;
            if (info.kind && api.react)
                api.react(d, info);
            else if (!world.still)
                kick(d, info);
        }
    });
    function kickKind(d, info, m) {
        if (world.still)
            return;
        const k = info.power * info.fall;
        if (k < 0.12)
            return;
        let hx = d.x - info.at.x;
        let hy = d.y - info.at.y;
        if (info.dir) {
            hx = info.dir.x;
            hy = info.dir.y;
        }
        if (Math.hypot(hx, hy) < 1) {
            const a = rand() * Math.PI * 2;
            hx = Math.cos(a);
            hy = Math.sin(a);
        }
        const l = Math.hypot(hx, hy) || 1;
        const H = d.hop;
        const sp = 42 * k * m.slide;
        H.vx += (hx / l) * sp;
        H.vy += (hy / l) * sp;
        if (!m.stiff)
            H.vz = Math.max(H.vz, 0) + 58 * k * m.up;
        H.wz += (rand() < 0.5 ? -1 : 1) * (0.6 + rand()) * 1.6 * k * m.spin;
        if (!m.flat) {
            H.avx += (-hy / l) * 2.6 * k * m.sway;
            H.avy += (hx / l) * 2.6 * k * m.sway;
        }
        if (m.stiff) {
            H.avx += (rand() - 0.5) * 0.9 * k;
            H.avy += (rand() - 0.5) * 0.9 * k;
        }
        if (m.shake)
            d.shake = { left: m.shake, t: 0, gap: 38, amp: 26 * Math.min(1.6, k) };
        if (m.float)
            d.float = 900;
        d.state = 'hop';
        activate();
    }
    function coatDie(d, c, f = 1) {
        var _a, _b;
        if (!c)
            return;
        const peak = Math.min(1, c.amount * Math.min(1, f * 1.15));
        if (peak < 0.08)
            return;
        if (c.ch === 'heat' && d.coats.ice)
            delete d.coats.ice;
        if (c.ch === 'ice' && d.coats.heat)
            delete d.coats.heat;
        const cur = d.coats[c.ch];
        d.coats[c.ch] = { a: (_a = cur === null || cur === void 0 ? void 0 : cur.a) !== null && _a !== void 0 ? _a : 0, peak: Math.max(peak, (_b = cur === null || cur === void 0 ? void 0 : cur.a) !== null && _b !== void 0 ? _b : 0), t: 0, grow: world.still ? 0 : c.ch === 'ice' ? 280 : 120, life: c.life };
        d.dirty = true;
        activate();
    }
    function crackIce(d) {
        var _a;
        if (!d.coats.ice)
            return;
        delete d.coats.ice;
        d.dirty = true;
        (_a = api.onCrack) === null || _a === void 0 ? void 0 : _a.call(api, d);
    }
    function charge(d) {
        var _a, _b;
        if (!d.kind)
            return;
        d.fired = false;
        d.struck = false;
        d.lands = 0;
        d.carry = { a: (_b = (_a = d.carry) === null || _a === void 0 ? void 0 : _a.a) !== null && _b !== void 0 ? _b : 0, to: 1, v: 1 / LIFT_MS };
        d.dirty = true;
    }
    function fire(d, x, y, power, dir, hit = true) {
        var _a, _b, _c;
        d.fired = true;
        if (!d.kind)
            return;
        const l = dir ? Math.hypot(dir.x, dir.y) : 0;
        const u = dir && l > 1 ? { x: dir.x / l, y: dir.y / l } : null;
        if (hit) {
            (_a = api.onStrike) === null || _a === void 0 ? void 0 : _a.call(api, d, { kind: d.kind, x, y, power: clamp(1.2 + power * 0.7, 1.2, 4), dir: u });
            d.struck = true;
            d.lands = 0;
            d.landT = world.time;
            (_b = api.onLand) === null || _b === void 0 ? void 0 : _b.call(api, d, { kind: d.kind, x, y, s: clamp(0.8 + power * 0.25, 0.8, 1.2), dir: u, first: true });
        }
        if (!d.carry)
            return;
        if (d.kind === 'cold' && !world.still) {
            d.carry = null;
            (_c = api.onCrack) === null || _c === void 0 ? void 0 : _c.call(api, d);
        }
        else
            d.carry = { a: d.carry.a, to: 0, v: world.still ? Infinity : 1 / CARRY_OUT };
        d.dirty = true;
        activate();
    }
    function stepCarry(d, ms) {
        const C = d.carry;
        if (!C || C.a === C.to)
            return false;
        const s = C.v * ms;
        C.a = C.a < C.to ? Math.min(C.to, C.a + s) : Math.max(C.to, C.a - s);
        if (C.a <= 0 && C.to === 0)
            d.carry = null;
        d.dirty = true;
        return true;
    }
    function stepCoats(d, ms) {
        let busy = false;
        for (const ch of Object.keys(d.coats)) {
            const C = d.coats[ch];
            C.t += ms;
            if (C.t < C.grow)
                C.a = C.peak * (1 - Math.pow(1 - C.t / C.grow, 3));
            else if (C.life > 0) {
                const u = (C.t - C.grow) / C.life;
                if (u >= 1) {
                    delete d.coats[ch];
                    d.dirty = true;
                    busy = true;
                    continue;
                }
                C.a = C.peak * Math.pow(1 - u, 1.2);
            }
            else {
                if (C.a !== C.peak) {
                    C.a = C.peak;
                    d.dirty = true;
                }
                continue;
            }
            d.dirty = true;
            busy = true;
        }
        return busy;
    }
    function kick(d, info) {
        const k = info.power * info.fall;
        if (k < 0.12)
            return;
        let hx = 0;
        let hy = 0;
        let vz = 0;
        let sp = 0;
        if (info.type === 'hit') {
            hx = d.x - info.at.x;
            hy = d.y - info.at.y;
            const near = Math.hypot(hx, hy) < d.r * 1.2;
            sp = (near ? 25 : 45) * k;
            vz = (info.direct ? 105 : 60) * k;
            if (info.dir) {
                hx = info.dir.x;
                hy = info.dir.y;
                sp *= 1.4;
            }
        }
        else if (info.type === 'push' && info.dir) {
            hx = info.dir.x;
            hy = info.dir.y;
            sp = 80 * k;
            vz = 30 * k;
        }
        else if (info.type === 'pull') {
            hx = info.at.x - d.x;
            hy = info.at.y - d.y;
            sp = 60 * k;
            vz = 35 * k;
        }
        else {
            const a = rand() * Math.PI * 2;
            hx = Math.cos(a);
            hy = Math.sin(a);
            sp = 38 * k;
            vz = 48 * k;
        }
        const l = Math.hypot(hx, hy) || 1;
        const H = d.hop;
        H.vx += (hx / l) * sp;
        H.vy += (hy / l) * sp;
        H.vz = Math.max(H.vz, 0) + vz;
        H.wz += (rand() - 0.5) * 3.2 * k;
        H.avx += (-hy / l) * 2.6 * k;
        H.avy += (hx / l) * 2.6 * k;
        d.state = 'hop';
        activate();
    }
    function step(ms) {
        const dt = ms / 1000;
        let busy = false;
        for (const fl of [...flights]) {
            if (stepFlight(fl, dt))
                busy = true;
        }
        for (const d of [...dice]) {
            switch (d.state) {
                case 'hop':
                    stepHop(d, dt);
                    busy = true;
                    break;
                case 'lift':
                    stepLift(d, dt);
                    busy = true;
                    break;
                case 'hand':
                    stepHand(d, dt);
                    busy = true;
                    break;
                case 'gone':
                    d.z += d.hop.vz * dt;
                    place(d);
                    busy = true;
                    break;
                default:
            }
            if (d.opacity !== d.opTo) {
                const s = d.opV * dt;
                d.opacity = d.opacity < d.opTo ? Math.min(d.opTo, d.opacity + s) : Math.max(d.opTo, d.opacity - s);
                if (d.el && d.state !== 'wait')
                    d.el.style.opacity = d.opacity >= 1 ? '' : d.opacity.toFixed(3);
                busy = true;
                if (d.state === 'gone' && d.opacity <= 0)
                    removeDie(d);
            }
            if (d.glow > 0) {
                d.glow = Math.max(0, d.glow - dt / GLOW_S);
                d.dirty = true;
                busy = true;
            }
            if (stepCoats(d, ms))
                busy = true;
            if (stepCarry(d, ms))
                busy = true;
        }
        if (!busy)
            active = false;
        return busy;
    }
    function stepFlight(fl, dt) {
        if (!fl.started) {
            const ready = fl.planner.work(fl.dice.some((d) => d.state === 'lift') ? SLICE - 1 : SLICE);
            if (ready && fl.dice.every((d) => d.state !== 'lift'))
                begin(fl);
            else
                return true;
        }
        const p = (fl.plan);
        fl.t += dt;
        const f = fl.t * FPS;
        const imps = p.sim.impacts;
        while (fl.imp < imps.length && imps[fl.imp].t <= fl.t)
            impact(fl, imps[fl.imp++]);
        let all = true;
        for (const d of fl.dice) {
            if (d.state !== 'fly')
                continue;
            const end = p.sim.doneAt[d.fi];
            const pose = poseAt(p, d.fi, f);
            d.x = pose[0];
            d.y = pose[1];
            d.z = pose[2];
            d.M = Float64Array.from(pose.subarray(3, 12));
            d.dirty = true;
            if (f >= end) {
                d.state = 'rest';
                d.flight = null;
                d.zRest = d.z;
                d.support = world.bodyAt(d.x, d.y);
                d.hop.vx = d.hop.vy = d.hop.vz = d.hop.wz = 0;
                d.glow = 1;
                if (d.kind && !d.fired)
                    fire(d, d.x, d.y, 0.6, null, fl.fired++ < CARRY_MAX);
            }
            else
                all = false;
        }
        if (all) {
            const i = flights.indexOf(fl);
            if (i >= 0)
                flights.splice(i, 1);
            fl.resolve(fl.dice);
            return false;
        }
        return true;
    }
    function impact(fl, im) {
        var _a;
        const d = fl.dice.find((x) => x.fi === im.die);
        const w = d ? d.r / 30 : 1;
        if (im.kind === 'table') {
            const power = (im.j / 280) * w;
            if (d && d.kind && !d.fired && api.onStrike && fl.fired < CARRY_MAX) {
                fl.fired++;
                fire(d, im.x, im.y, power, { x: im.nx, y: im.ny });
                return;
            }
            if (d && d.kind && !d.fired)
                fire(d, im.x, im.y, power, null, false);
            else if (d && d.struck && d.lands < LAND_MAX && power >= LAND_MIN && world.time - d.landT > LAND_GAP) {
                d.lands++;
                d.landT = world.time;
                const l = Math.hypot(im.nx, im.ny);
                (_a = api.onLand) === null || _a === void 0 ? void 0 : _a.call(api, d, { kind: (d.kind), x: im.x, y: im.y, s: clamp(0.22 + power * 0.12, 0.22, 0.42), dir: l > 1 ? { x: im.nx / l, y: im.ny / l } : null, first: false });
            }
            if (power >= 0.55)
                scene.hit({ x: im.x, y: im.y, power: Math.min(4, power), src: 'dice' });
        }
        else if (im.kind === 'wall') {
            const power = (im.j / 260) * w;
            if (power >= 0.5)
                scene.hit({ x: im.x, y: im.y, dir: { x: im.nx, y: im.ny }, power: Math.min(4, power), src: 'dice' });
        }
        else if (im.kind === 'rest') {
            const o = dice.find((x) => x.id === im.other);
            if (o && (o.state === 'rest' || o.state === 'hop')) {
                kick(o, { type: 'hit', at: { x: im.x, y: im.y }, power: Math.min(3, im.j / 200), kind: null, dir: { x: im.nx, y: im.ny }, direct: false, fall: 1, src: 'dice' });
            }
        }
    }
    function stepHop(d, dt) {
        const H = d.hop;
        const A = arena();
        if (d.shake) {
            const S = d.shake;
            S.t += dt * 1000;
            while (S.left > 0 && S.t >= S.gap) {
                S.t -= S.gap;
                S.left--;
                H.vx += (rand() - 0.5) * 2 * S.amp;
                H.vy += (rand() - 0.5) * 2 * S.amp;
                H.avx += (rand() - 0.5) * 1.4;
                H.avy += (rand() - 0.5) * 1.4;
            }
            if (S.left <= 0)
                d.shake = null;
        }
        if (d.float > 0)
            d.float = Math.max(0, d.float - dt * 1000);
        H.vz -= GRAVITY * dt * (d.float > 0 ? 0.3 : 1);
        d.z += H.vz * dt;
        if (d.z <= d.zRest) {
            d.z = d.zRest;
            if (H.vz < -150) {
                const power = (-H.vz / 300) * (d.r / 30);
                if (power >= 0.55)
                    scene.hit({ x: d.x, y: d.y, power, src: 'dice' });
            }
            H.vz = H.vz < -80 ? -H.vz * 0.28 : 0;
        }
        const ground = d.z <= d.zRest + 0.5;
        d.x += H.vx * dt;
        d.y += H.vy * dt;
        if (ground) {
            const f = Math.exp(-7 * dt);
            H.vx *= f;
            H.vy *= f;
            H.wz *= Math.exp(-5 * dt);
        }
        const m = d.r * 0.82;
        if (d.x < A.x0 + m) {
            d.x = A.x0 + m;
            H.vx = Math.abs(H.vx) * 0.4;
        }
        else if (d.x > A.x1 - m) {
            d.x = A.x1 - m;
            H.vx = -Math.abs(H.vx) * 0.4;
        }
        if (d.y < A.y0 + m) {
            d.y = A.y0 + m;
            H.vy = Math.abs(H.vy) * 0.4;
        }
        else if (d.y > A.y1 - m) {
            d.y = A.y1 - m;
            H.vy = -Math.abs(H.vy) * 0.4;
        }
        for (const o of dice) {
            if (o === d || (o.state !== 'rest' && o.state !== 'hop'))
                continue;
            const dx = d.x - o.x;
            const dy = d.y - o.y;
            const dist = Math.hypot(dx, dy);
            const need = d.r * d.shape.rCol + o.r * o.shape.rCol;
            if (dist >= need || dist < 1e-6)
                continue;
            const over = need - dist;
            d.x += (dx / dist) * over * 0.5;
            d.y += (dy / dist) * over * 0.5;
            o.x -= (dx / dist) * over * 0.5;
            o.y -= (dy / dist) * over * 0.5;
            o.dirty = true;
            const rel = H.vx * (dx / dist) + H.vy * (dy / dist);
            if (rel < 0) {
                H.vx -= (dx / dist) * rel * 0.6;
                H.vy -= (dy / dist) * rel * 0.6;
                if (o.state === 'rest')
                    o.state = 'hop';
                o.hop.vx += (dx / dist) * rel * 0.6;
                o.hop.vy += (dy / dist) * rel * 0.6;
            }
        }
        if (H.wz)
            d.M = matMul(axisAngle(0, 0, 1, H.wz * dt), d.M);
        const W = 2 * Math.PI * 7;
        H.avx += (-W * W * H.ax - 2 * 0.32 * W * H.avx) * dt;
        H.avy += (-W * W * H.ay - 2 * 0.32 * W * H.avy) * dt;
        H.ax = clamp(H.ax + H.avx * dt, -0.32, 0.32);
        H.ay = clamp(H.ay + H.avy * dt, -0.32, 0.32);
        d.dirty = true;
        const calm = !d.shake &&
            ground &&
            H.vz === 0 && Math.hypot(H.vx, H.vy) < 4 && Math.abs(H.wz) < 0.05 && Math.abs(H.ax) + Math.abs(H.ay) < 0.004 && Math.abs(H.avx) + Math.abs(H.avy) < 0.05;
        if (calm) {
            H.vx = H.vy = H.vz = H.wz = H.ax = H.ay = H.avx = H.avy = 0;
            d.z = d.zRest;
            d.state = 'rest';
            d.support = world.bodyAt(d.x, d.y);
        }
    }
    function stepLift(d, dt) {
        const L = d.lift;
        if (!L)
            return;
        L.t = Math.min(LIFT_MS, L.t + dt * 1000);
        const u = L.t / LIFT_MS;
        const e = 1 - (1 - u) * (1 - u) * (1 - u);
        d.z = L.z0 + (d.zRest + LIFT_Z - L.z0) * e;
        d.M = matMul(axisAngle(0, 0, 1, L.yaw * e), L.M0);
        d.dirty = true;
        if (L.t >= LIFT_MS) {
            d.state = 'wait';
            d.opacity = 1;
            d.opTo = 1;
        }
    }
    function stepHand(d, dt) {
        const h = d.hand;
        if (!h)
            return;
        const A = arena();
        const W = 2 * Math.PI * 6.5;
        const ax = W * W * (h.tx - d.x) - 2 * 0.62 * W * h.vx;
        const ay = W * W * (h.ty - d.y) - 2 * 0.62 * W * h.vy;
        h.vx += ax * dt;
        h.vy += ay * dt;
        d.x = clamp(d.x + h.vx * dt, A.x0 + d.r * 0.8, A.x1 - d.r * 0.8);
        d.y = clamp(d.y + h.vy * dt, A.y0 + d.r * 0.8, A.y1 - d.r * 0.8);
        const zt = d.zRest + HAND_Z;
        const az = W * W * (zt - d.z) - 2 * 0.7 * W * h.vz;
        h.vz += az * dt;
        d.z += h.vz * dt;
        d.hop.vx = h.vx;
        d.hop.vy = h.vy;
        d.dirty = true;
    }
    world.on('frame', () => {
        for (const d of dice) {
            if (d.support && !world.bodies.includes(d.support))
                d.support = world.bodyAt(d.x, d.y);
            let tx = 0;
            let ty = 0;
            if (d.support && (d.state === 'rest' || d.state === 'hop' || d.state === 'fly')) {
                const g = clamp(1 - (d.z - d.zRest) / 8, 0, 1);
                if (g > 0 && d.support) {
                    const o = world.offset(d.support);
                    tx = o.x * g;
                    ty = o.y * g;
                }
            }
            if (d.state === 'fly') {
                const s = world.bodyAt(d.x, d.y);
                if (s)
                    d.support = s;
            }
            const k = 0.55;
            const nx = Math.abs(tx - d.offX) < 0.02 ? tx : d.offX + (tx - d.offX) * k;
            const ny = Math.abs(ty - d.offY) < 0.02 ? ty : d.offY + (ty - d.offY) * k;
            if (nx !== d.offX || ny !== d.offY) {
                d.offX = nx;
                d.offY = ny;
                place(d);
            }
            if (d.dirty)
                render(d);
        }
    });
    function render(d) {
        d.dirty = false;
        const ctx = d.ctx;
        const el = d.el;
        if (!ctx || !el)
            return;
        if (d.state === 'wait' && d.opacity === 0)
            return;
        const sc = Math.min(MAX_SCALE, 1 + Math.max(0, d.z - d.zRest) / PERSP);
        const box = d.box;
        let M = d.M;
        if (d.state === 'hop' && (d.hop.ax || d.hop.ay)) {
            const a = Math.hypot(d.hop.ax, d.hop.ay);
            M = matMul(axisAngle(d.hop.ax / a, d.hop.ay / a, 0, a), d.M);
        }
        ctx.clearRect(0, 0, box, box);
        const res = resultFace(d);
        drawDie(ctx, d.shape, M, box / 2, box / 2, d.r * sc, pal, {
            glow: d.glow,
            result: res.face,
            resultText: res.text,
            px: el.width / box,
            coat: coatAmounts(d),
            carry: d.carry && d.kind ? { kind: d.kind, a: d.carry.a, loose: d.fired ? 0 : 1 } : null,
            seed: d.id,
        });
        el.style.opacity = d.opacity >= 1 ? '' : d.opacity.toFixed(3);
        place(d);
    }
    function coatAmounts(d) {
        let o = null;
        for (const ch of Object.keys(d.coats)) {
            const a = d.coats[ch].a;
            if (a > 0.004)
                (o !== null && o !== void 0 ? o : (o = {}))[ch] = a;
        }
        return o;
    }
    function place(d) {
        if (!d.el)
            return;
        const lift = Math.max(0, d.z - d.zRest) * TILT;
        const t = `translate3d(${(d.x + d.offX - d.box / 2).toFixed(2)}px,${(d.y + d.offY - lift - d.box / 2).toFixed(2)}px,0)`;
        if (t !== d._t) {
            d.el.style.transform = t;
            d._t = t;
        }
    }
    function resultFace(d) {
        const s = d.shape;
        const down = downFace(s, d.M).face;
        const value = s.valueOfDown[down];
        if (s.id === 'd4')
            return { face: -1, text: String(value), value };
        return { face: s.faces[down].opp, text: s.text(value), value };
    }
    function restZ(d) {
        let minz = Infinity;
        for (const p of d.shape.v)
            minz = Math.min(minz, rot(d.M, p)[2]);
        return -minz * d.r;
    }
    function read(d) {
        const v = resultFace(d).value;
        if (d.pair) {
            const t = d.shape === SHAPES.d10t ? v : resultFace(d.pair).value;
            const u = d.shape === SHAPES.d10u ? v : resultFace(d.pair).value;
            return joinD100(t, u);
        }
        return v;
    }
    function destroy() {
        for (const d of [...dice])
            removeDie(d);
        flights.length = 0;
        layer.remove();
    }
    const api = {
        dice,
        layer,
        react: null,
        onCrack: null,
        onStrike: null,
        onLand: null,
        onClear: null,
        kickKind,
        coat: coatDie,
        throw: throwDice,
        reroll,
        pick,
        grab,
        hop: hopDie,
        dim: dimDie,
        clear,
        read,
        destroy,
        get busy() {
            return active;
        },
        arena,
        _uprightYaw: uprightYaw,
        _alignMat: alignMat,
    };
    return api;
}
function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
}
