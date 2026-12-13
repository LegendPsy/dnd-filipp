// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: stand/tray-dmg.js
import { createTray3d } from '../engine/body/dice/box3d.js';
import { rollDie } from '../engine/core/dice.js';
import { DAMAGE_ORDER } from '../engine/body/index.js';
const CARRY_MAX = 3;
const CARRY_OUT = 900;
const LAND_MAX = 2;
const LAND_MIN = 0.3;
const LAND_GAP = 160;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function mountTrayDmg(o) {
    const { scene, root, board, dice: flat } = o;
    const world = scene.world;
    const floor = (board.querySelector('.tray-floor'));
    const cv = document.createElement('canvas');
    cv.className = 'tray3d-cv';
    cv.setAttribute('aria-label', 'Лоток: кубик можно взять пальцем и бросить');
    cv.hidden = true;
    root.append(cv);
    const recs = new Map();
    let seq = 0;
    let fired = 0;
    let all = false;
    let shown = false;
    let tray = null;
    const off = { x: 0, y: 0 };
    function make() {
        if (tray)
            return tray;
        tray = createTray3d(cv, {
            tilt: 0,
            colors: { floor: [46, 40, 60, 255], rim: [62, 54, 80, 255], corner: [0, 0, 0, 0] },
            clearFloor: true,
            manual: o.manual,
            onImpact: impact,
        });
        return tray;
    }
    function place() {
        if (!shown || !tray)
            return;
        const R = root.getBoundingClientRect();
        const B = board.getBoundingClientRect();
        off.x = B.left - R.left;
        off.y = B.top - R.top;
        Object.assign(cv.style, { left: `${off.x - root.clientLeft}px`, top: `${off.y - root.clientTop}px`, width: `${B.width}px`, height: `${B.height}px` });
        tray.fit();
        const A = tray.arena;
        const a = tray.toScreen([A.x0, A.y0, 0]);
        const b = tray.toScreen([A.x1, A.y1, 0]);
        const x0 = Math.min(a[0], b[0]);
        const y0 = Math.min(a[1], b[1]);
        Object.assign(floor.style, { left: `${x0 - board.clientLeft}px`, top: `${y0 - board.clientTop}px`, width: `${Math.abs(b[0] - a[0])}px`, height: `${Math.abs(b[1] - a[1])}px` });
        world.dirty = true;
    }
    new ResizeObserver(() => place()).observe(board);
    new MutationObserver(() => {
        if (shown)
            cv.style.transform = board.style.transform;
    }).observe(board, { attributes: true, attributeFilter: ['style'] });
    function follow() {
        if (!tray)
            return false;
        const list = tray.dice;
        let live = false;
        list.forEach((d, i) => {
            const r = d.tag ? recs.get(d.tag) : null;
            if (!r || !tray)
                return;
            const s = tray.dieScreen(i);
            if (!s)
                return;
            r.proxy.x = off.x + s.x;
            r.proxy.y = off.y + s.y;
            r.proxy.r = s.r;
            r.proxy.box = s.r * 2;
            if (d.state !== 'rest')
                live = true;
        });
        return live;
    }
    let raf = 0;
    function loop() {
        raf = 0;
        const live = follow();
        if (live || (tray === null || tray === void 0 ? void 0 : tray.busy))
            raf = requestAnimationFrame(loop);
    }
    function kick() {
        if (!raf && !o.manual)
            raf = requestAnimationFrame(loop);
    }
    function indexOf(r) {
        return tray ? tray.dice.findIndex((d) => d.tag === r.tag) : -1;
    }
    function fire(r, x, y, power, dir, hit) {
        var _a, _b, _c;
        r.fired = true;
        if (hit) {
            (_a = flat.onStrike) === null || _a === void 0 ? void 0 : _a.call(flat, (r.proxy), { kind: r.kind, x, y, power: clamp(1.2 + power * 0.7, 1.2, 4), dir });
            r.struck = true;
            r.lands = 0;
            r.landT = world.time;
            (_b = flat.onLand) === null || _b === void 0 ? void 0 : _b.call(flat, (r.proxy), { kind: r.kind, x, y, s: clamp(0.8 + power * 0.25, 0.8, 1.2), dir, first: true });
        }
        const i = indexOf(r);
        if (i < 0 || !tray)
            return;
        if (r.kind === 'cold' && !world.still) {
            tray.carry(i, null);
            (_c = flat.onCrack) === null || _c === void 0 ? void 0 : _c.call(flat, (r.proxy));
        }
        else
            tray.carry(i, r.kind, world.still ? 1 : CARRY_OUT);
    }
    function impact(im) {
        var _a;
        const r = im.tag ? recs.get(im.tag) : null;
        if (!r)
            return;
        follow();
        const x = off.x + im.x;
        const y = off.y + im.y;
        const power = (im.j / 280) * (im.r / 30);
        if (!r.fired) {
            const hit = all || fired < CARRY_MAX;
            if (hit)
                fired++;
            fire(r, x, y, power, im.dir, hit);
        }
        else if (r.struck && r.lands < LAND_MAX && power >= LAND_MIN && world.time - r.landT > LAND_GAP) {
            r.lands++;
            r.landT = world.time;
            (_a = flat.onLand) === null || _a === void 0 ? void 0 : _a.call(flat, (r.proxy), { kind: r.kind, x, y, s: clamp(0.22 + power * 0.12, 0.22, 0.42), dir: im.dir, first: false });
        }
    }
    return {
        show() {
            shown = true;
            board.classList.add('in-tray');
            floor.hidden = false;
            cv.hidden = false;
            make();
            place();
        },
        hide() {
            shown = false;
            board.classList.remove('in-tray');
            floor.hidden = true;
            cv.hidden = true;
            tray === null || tray === void 0 ? void 0 : tray.clear();
            world.dirty = true;
        },
        set all(v) {
            all = v;
        },
        async throw(kind, sides, n) {
            const t = make();
            fired = 0;
            recs.clear();
            const list = [];
            for (let i = 0; i < n; i++) {
                const k = kind === 'mix' ? DAMAGE_ORDER[(seq + i) % DAMAGE_ORDER.length] : kind;
                const tag = `t${++seq}`;
                recs.set(tag, { tag, kind: k, fired: false, struck: false, lands: 0, landT: 0, proxy: { x: 0, y: 0, offX: 0, offY: 0, r: 20, box: 40, el: null, kind: k } });
                list.push({ sides, value: rollDie(sides), tag });
            }
            const done = t.throw({ dice: list }).done;
            t.dice.forEach((d, i) => {
                const r = d.tag ? recs.get(d.tag) : null;
                if (r)
                    t.carry(i, r.kind);
            });
            kick();
            await done;
            follow();
            t.dice.forEach((d) => {
                const r = d.tag ? recs.get(d.tag) : null;
                if (r && !r.fired) {
                    const hit = all || fired < CARRY_MAX;
                    if (hit)
                        fired++;
                    fire(r, r.proxy.x, r.proxy.y, 0.6, null, hit);
                }
            });
            const vals = t.dice.filter((d) => d.tag && recs.has(d.tag)).map((d) => d.shown);
            return vals.length === 1 ? `${vals[0]}` : `${vals.reduce((a, b) => a + b, 0)} (${vals.join(' ')})`;
        },
        get tray() {
            return tray;
        },
        get recs() {
            return recs;
        },
    };
}
