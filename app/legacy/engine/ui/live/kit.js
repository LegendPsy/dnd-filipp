// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/kit.js
import { el } from '../tabs/parts.js';
import { settle } from '../picks.js';
import { refit } from '../fit-words.js';
import { wholeWords } from '../place.js';
import { kick } from './glass.js';
export const can = () => typeof document.body.animate === 'function' && !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const part = (t, a, b) => clamp((t - a) / (b - a));
export const mix = (a, b, q) => a + (b - a) * q;
export const inn = (q, n = 2) => q ** n;
export const out = (q, n = 2) => 1 - (1 - q) ** n;
export const both = (q) => q * q * (3 - 2 * q);
export const rnd = (a, b) => a + Math.random() * (b - a);
export const RAMP = {
    gold: [[.2, '#fff8e4'], [.52, '#f6d391'], [.8, '#c98f3e'], [1, '#8f6430']],
    steel: [[.16, '#ffffff'], [.4, '#ffe9b8'], [.72, '#ffb45c'], [1, '#c8642c']],
    blood: [[.5, '#ff8a78'], [.8, '#d9574c'], [1, '#a5413c']],
    heal: [[.3, '#ffffff'], [.65, '#ffd9c8'], [1, '#e7a29a']],
    mana: [[.25, '#f2feff'], [.6, '#8fe9ff'], [1, '#3fa9d8']],
    ice: [[.3, '#ffffff'], [.7, '#cfe6ff'], [1, '#86aee0']],
    pink: [[.25, '#ffffff'], [.6, '#ff9bd8'], [1, '#c34f9a']],
    paper: [[1, '#cdbfa6']],
};
const tint = (r, q) => (r.find(([to]) => q <= to) || r[r.length - 1])[1];
let cur = null;
export function stage(app, o = {}) {
    cur === null || cur === void 0 ? void 0 : cur.end();
    const box = app.getBoundingClientRect();
    const layer = el('div', 'live-fx');
    layer.setAttribute('aria-hidden', 'true');
    const k = Math.min(2, devicePixelRatio || 1);
    const cv = document.createElement('canvas');
    const g = (cv.getContext('2d'));
    if (!o.bare) {
        cv.width = Math.round(box.width * k);
        cv.height = Math.round(box.height * k);
        layer.append(cv);
    }
    app.append(layer);
    let live = true;
    const undo = [];
    let later = [];
    const crumbs = [];
    let now = 0;
    const skip = () => { setTimeout(() => S.end(), 60); };
    const S = {
        app, layer, cv, g, k, w: box.width, h: box.height,
        get now() { return now; },
        get live() { return live; },
        crumbs,
        at(n) { const r = n.getBoundingClientRect(); return { l: r.left - box.left, t: r.top - box.top, w: r.width, h: r.height, x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 }; },
        back(f) { undo.push(f); },
        hide(n) {
            if (!n)
                return () => { };
            const st = (n).style, was = st.visibility;
            st.visibility = 'hidden';
            const show = () => { st.visibility = was; };
            undo.push(show);
            return show;
        },
        move(n, kf, op) {
            if (!n)
                return null;
            const a = n.animate(kf, op);
            undo.push(() => a.cancel());
            return a;
        },
        when(ms, f) { later.push({ at: ms, f }); },
        crumb(x, y, vx, vy, p = {}) {
            crumbs.push({ x, y, vx, vy, t: now, r: .5 + Math.random() ** 2.4 * 1.3, life: rnd(.32, .72), ramp: RAMP.gold, fall: 1100, drag: 1.6, len: .016, ...p });
        },
        light(x, y, r, a, rgb = '255, 222, 150') {
            if (a <= .004 || r <= 0)
                return;
            const l = g.createRadialGradient(x, y, 0, x, y, r);
            l.addColorStop(0, `rgba(${rgb}, ${a})`);
            l.addColorStop(.4, `rgba(${rgb}, ${a * .42})`);
            l.addColorStop(1, `rgba(${rgb}, 0)`);
            g.fillStyle = l;
            g.fillRect(x - r, y - r, r * 2, r * 2);
        },
        run(step) {
            let t0 = 0, last = 0;
            const tick = (t) => {
                if (!live)
                    return;
                if (!layer.isConnected) {
                    S.end();
                    return;
                }
                if (!t0)
                    t0 = last = t;
                now = o.steady ? now + Math.min(40, t - last) : t - t0;
                const dt = Math.min(.034, (t - last) / 1000);
                last = t;
                requestAnimationFrame(tick);
                const go = later.filter((x) => x.at <= now);
                if (go.length) {
                    later = later.filter((x) => x.at > now);
                    for (const x of go)
                        if (live)
                            x.f();
                }
                if (!live)
                    return;
                if (!o.bare) {
                    g.setTransform(k, 0, 0, k, 0, 0);
                    g.globalAlpha = 1;
                    g.globalCompositeOperation = 'source-over';
                    g.clearRect(0, 0, box.width, box.height);
                }
                const more = step(now, dt) !== false;
                if (!live)
                    return;
                S.dust(dt);
                if (!more && !crumbs.length && !later.length)
                    S.end();
            };
            requestAnimationFrame(tick);
        },
        dust(dt) {
            var _a;
            g.lineCap = 'round';
            for (let i = crumbs.length - 1; i >= 0; i--) {
                const d = crumbs[i], q = (now - d.t) / 1000 / d.life;
                if (q >= 1) {
                    crumbs.splice(i, 1);
                    (_a = d.die) === null || _a === void 0 ? void 0 : _a.call(d, d);
                    continue;
                }
                if (q < 0)
                    continue;
                d.vx *= 1 - d.drag * dt;
                d.vy = d.vy * (1 - d.drag * dt) + d.fall * dt;
                d.x += d.vx * dt;
                d.y += d.vy * dt;
                g.strokeStyle = tint(d.ramp, q);
                g.globalAlpha = q > .8 ? (1 - q) / .2 : 1;
                g.lineWidth = d.r * 2;
                g.beginPath();
                g.moveTo(d.x - d.vx * d.len, d.y - d.vy * d.len);
                g.lineTo(d.x, d.y);
                g.stroke();
            }
            g.globalAlpha = 1;
        },
        end() {
            var _a;
            if (!live)
                return;
            live = false;
            if (cur === S)
                cur = null;
            app.removeEventListener('click', S.end, true);
            app.removeEventListener('pointerup', skip, true);
            app.removeEventListener('pointercancel', S.end, true);
            for (const f of undo.reverse())
                f();
            layer.remove();
            (_a = o.end) === null || _a === void 0 ? void 0 : _a.call(o);
        },
    };
    app.addEventListener('click', S.end, true);
    app.addEventListener('pointerup', skip, true);
    app.addEventListener('pointercancel', S.end, true);
    cur = S;
    return S;
}
export const playing = () => cur;
export const TILES = '.sheet-pane :is(.ft-card, .ps-bar, .num-t, .ft-start, .ft-turn-coin, .ft-now, .ft-basic, .ft-slotbar, .foot-b, .cond-tile, .p2-st, .insp-star, .rest-moon, .b2-money, .b2-load, .p2-cell, .fld, .go-add, .ft-gem, .vit-hp, .ch-pic)';
export const tiles = (app) => ([...app.querySelectorAll(TILES)]).filter((n) => { var _a; return n.getClientRects().length && !((_a = n.parentElement) === null || _a === void 0 ? void 0 : _a.closest(TILES)); });
export function shove(S, c, { far = 230, push = 13, ms = 300, speed = 2.6, skip, list } = {}) {
    for (const n of list || tiles(S.app)) {
        if (skip === null || skip === void 0 ? void 0 : skip(n))
            continue;
        const p = S.at(n), dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy) || 1;
        const f = push * Math.exp(-d / far);
        if (f < .5)
            continue;
        const x = dx / d * f, y = dy / d * f;
        S.move(n, [{ transform: 'none' }, { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`, offset: .2 }, { transform: `translate(${(-x * .22).toFixed(1)}px, ${(-y * .22).toFixed(1)}px)`, offset: .58 }, { transform: 'none' }], { duration: ms, delay: d / speed / 2, easing: 'ease-out' });
    }
}
export const press = (S, n, k = 1) => S.move(n, [{ transform: `scale(${1 - .14 * k})` }, { transform: `scale(${1 + .04 * k})`, offset: .55 }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });
export const warm = (S, n, delay = 0) => S.move(n, [{ filter: 'brightness(1)' }, { filter: 'brightness(1.75) sepia(.3)', offset: .12 }, { filter: 'brightness(1.25) sepia(.12)', offset: .45 }, { filter: 'brightness(1)' }], { duration: 760, delay, easing: 'ease-out' });
const onSheet = (app, q) => ([...app.querySelectorAll(q)]).filter((n) => { const l = n.closest('.drawer-layer, .side-layer, .mg-layer, .r2-layer, .party-layer, .app-notice'); return !l || l.contains(app); });
export const seen = (app, q) => onSheet(app, q).find((n) => n.getClientRects().length) || (STAND[q] ? seen(app, STAND[q]) : null);
const STAND = {
    '.foot-cond': '.op-b[data-open="conds"] .cond-tile.is-on',
    '.foot-stocks': '.op-b[data-open="stocks"] .p2-st',
    '.ft-basic': '.op-b[data-open="basics"] [data-basic="ready"]',
};
export const NOW = '.ft-now';
export const nowRow = (app) => seen(app, NOW);
const keyOf = (n, i) => { const d = (n).dataset || {}; return `${n.classList[0]}|${d.k || d.act || d.spell || d.atk || d.item || d.basic || d.lvl || d.res || `#${i}`}`; };
const faceOf = (n) => n.outerHTML.replace(/<canvas class="lv-gl"[^>]*><\/canvas>/g, '').replace(/ (style|data-(fit|mk))="[^"]*"/g, '').replace(/(id="|#)[a-z]+\d+/g, '');
export function oldParts(app, q) {
    var _a;
    const nth = {};
    const m = new Map();
    for (const n of onSheet(app, q)) {
        const c = n.classList[0];
        nth[c] = ((_a = nth[c]) !== null && _a !== void 0 ? _a : -1) + 1;
        if (n.getClientRects().length)
            m.set(keyOf(n, nth[c]), n);
    }
    return m;
}
export function holdParts(app, was, q) {
    const list = [];
    const each = (f) => {
        var _a;
        const nth = {};
        for (const n of onSheet(app, q)) {
            const c = n.classList[0];
            nth[c] = ((_a = nth[c]) !== null && _a !== void 0 ? _a : -1) + 1;
            f(n, keyOf(n, nth[c]));
        }
    };
    const dress = (x, n) => { x.n = n; x.mine = [...n.childNodes]; x.cls = n.className; n.replaceChildren(...x.keep); n.className = x.look; };
    each((n, key) => {
        const old = was.get(key);
        if (!old || old === n || faceOf(old) === faceOf(n))
            return;
        const x = { key, n, get old() { return x.n; }, from: old, on: false, keep: [...old.childNodes], look: old.className, mine: [], cls: '', turn() { if (x.on)
                return; x.on = true; kick(); x.from.replaceChildren(...x.keep); x.n.replaceChildren(...x.mine); x.n.className = x.cls; const box = (x.n.closest('.pk-tray, .is-roomy') || x.n.querySelector('.nw-groups')); if (box)
                settle(box);
            else if (x.n.matches('.ft-card') && x.n.closest('.sheet-pane'))
                wholeWords(x.n);
            else if (x.n.matches('.foot-b, .num-t'))
                refit(x.n); } };
        dress(x, n);
        list.push(x);
    });
    const eye = new MutationObserver(() => {
        const lost = list.filter((x) => !x.on && !x.n.isConnected);
        if (lost.length)
            each((n, key) => { const x = lost.find((y) => y.key === key && !y.n.isConnected); if (x)
                dress(x, n); });
    });
    if (list.length)
        eye.observe(app, { childList: true, subtree: true });
    return { list, drop() { eye.disconnect(); for (const x of list)
            x.turn(); } };
}
export function hpLook(app) {
    var _a;
    const b = seen(app, '.vit-hp');
    const n = b === null || b === void 0 ? void 0 : b.querySelector('.tile-v b');
    return b && n ? { cur: parseFloat(n.textContent || '0'), fill: parseFloat((_a = (b.querySelector('.hp-fill'))) === null || _a === void 0 ? void 0 : _a.style.width) || 0 } : null;
}
export function hpHold(app, was) {
    const z = hpLook(app), b = seen(app, '.vit-hp');
    if (!was || !z || !b)
        return null;
    const n = (b.querySelector('.tile-v b')), seal = (b.querySelector('.hp-seal'));
    const fill = (b.querySelector('.hp-fill')), bar = (b.querySelector('.hp-bar'));
    const put = (q) => {
        const f = mix(was.fill, z.fill, q);
        fill.style.width = `${f}%`;
        seal === null || seal === void 0 ? void 0 : seal.style.setProperty('--hp-fill', `${Math.round(f)}%`);
        n.textContent = `${Math.round(mix(was.cur, z.cur, q))}`;
    };
    return { b, seal, bar, fill, a: was, z, put };
}
export function tabGap(tab) {
    const w = tab.getBoundingClientRect().width, st = tab.style;
    return {
        w,
        put(q) { st.flex = `0 0 ${(w * q).toFixed(1)}px`; st.minWidth = '0'; st.padding = '0'; st.overflow = q > .9 ? 'visible' : 'hidden'; },
        free() { st.flex = st.minWidth = st.padding = st.overflow = ''; },
    };
}
