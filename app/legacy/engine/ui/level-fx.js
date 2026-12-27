// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/level-fx.js
import { el } from './tabs/parts.js';
import { medal, plusSign } from './level-sign.js';
const NS = 'http://www.w3.org/2000/svg';
const can = () => typeof document.body.animate === 'function' && !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const mid = (n, box) => { const r = n.getBoundingClientRect(); return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2, w: r.width }; };
const LINE = 3.5, HALF_AXIS = 20.5;
const gem = (n, box) => {
    const m = n.matches('.lv-m') ? n : n.querySelector('.lv-m');
    const c = mid(m || n, box), k = c.w / 48;
    return m ? { x: c.x, y: c.y + LINE * k, r: HALF_AXIS * k } : { x: c.x, y: c.y, r: c.w / 2 };
};
const rhomb = (c, r) => `polygon(${c.x}px ${c.y - r}px, ${c.x + r}px ${c.y}px, ${c.x}px ${c.y + r}px, ${c.x - r}px ${c.y}px)`;
const reach = (c, b) => Math.max(c.x, b.width - c.x) + Math.max(c.y, b.height - c.y) + 6;
function rim(layer) {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'lv-rim');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<path d="M0 -1L1 0L0 1L-1 0Z" fill="none" stroke="#120d15" stroke-width="7" vector-effect="non-scaling-stroke" opacity=".55"/>'
        + '<path d="M0 -1L1 0L0 1L-1 0Z" fill="none" stroke="#f3d9a4" stroke-width="2.6" vector-effect="non-scaling-stroke"/>';
    layer.append(svg);
    return { el: svg, go: (c, a, b, o) => {
            for (const p of svg.children)
                p.animate([{ transform: `translate(${c.x}px, ${c.y}px) scale(${a})` }, { transform: `translate(${c.x}px, ${c.y}px) scale(${b})` }], { fill: 'both', ...o });
        } };
}
export function openFx({ layer, win, from, still }) {
    var _a;
    for (const a of ((_a = win.getAnimations) === null || _a === void 0 ? void 0 : _a.call(win)) || [])
        a.cancel();
    if (still || !can())
        return;
    const box = layer.getBoundingClientRect();
    if (!(from === null || from === void 0 ? void 0 : from.isConnected)) {
        win.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.2,.8,.3,1)' });
        return;
    }
    const c = gem(from, box);
    const r = reach(c, box);
    const o = { duration: 340, easing: 'cubic-bezier(.45,.05,.25,1)' };
    const frame = rim(layer);
    frame.go(c, c.r, r, o);
    layer.classList.toggle('is-lift', !!from.closest('.drawer-layer'));
    const a = win.animate([{ clipPath: rhomb(c, c.r) }, { clipPath: rhomb(c, r) }], { ...o, fill: 'backwards' });
    const face = plusSign('lv-face');
    const m = (from.querySelector('.lv-m') || from);
    const f = mid(m, box);
    Object.assign((face).style, { left: `${f.x - f.w / 2}px`, top: `${f.y - f.w / 2}px`, width: `${f.w}px`, height: `${f.w}px` });
    layer.append(face);
    face.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .3 }, { transform: 'scale(5)', opacity: 0 }], { duration: 150, easing: 'cubic-bezier(.5,.02,.8,.6)', fill: 'both' });
    a.onfinish = a.oncancel = () => { frame.el.remove(); face.remove(); layer.classList.remove('is-lift'); };
}
export function shutFx({ layer, win, to, still, done, ms = 250 }) {
    if (still || !can()) {
        done();
        return;
    }
    const box = layer.getBoundingClientRect();
    if (!(to === null || to === void 0 ? void 0 : to.isConnected)) {
        const a = win.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(14px)' }], { duration: 150, easing: 'ease-in', fill: 'forwards' });
        a.onfinish = () => { done(); a.cancel(); };
        return;
    }
    const c = gem(to, box);
    const o = { duration: ms, easing: 'cubic-bezier(.5,.05,.75,.5)' };
    const frame = rim(layer);
    frame.go(c, reach(c, box), c.r, o);
    const a = win.animate([{ clipPath: rhomb(c, reach(c, box)) }, { clipPath: rhomb(c, c.r) }], { ...o, fill: 'forwards' });
    a.onfinish = () => {
        frame.el.remove();
        done();
        a.cancel();
        to.animate([{ transform: 'scale(.88)' }, { transform: 'scale(1.03)', offset: .6 }, { transform: 'none' }], { duration: 170, easing: 'ease-out' });
    };
}
function splash(layer, at) {
    const cv = (el('canvas', 'lv-splash'));
    const b = layer.getBoundingClientRect();
    const k = Math.min(3, devicePixelRatio || 1);
    cv.width = Math.round(b.width * k);
    cv.height = Math.round(b.height * k);
    layer.append(cv);
    const g = (cv.getContext('2d'));
    const drops = Array.from({ length: 34 }, (_, i) => {
        const way = i % 3;
        const a = way === 0 ? Math.PI * (.86 + Math.random() * .5) : (way === 1 ? -1 : 1) * Math.PI * (.17 + Math.random() * .17);
        const m = Math.random() ** 2.6;
        const v = (way === 0 ? 90 : 170) + (1 - m) * Math.random() * 260;
        return { x: at.x, y: at.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: .55 + m * 1.7, life: .34 + Math.random() * .36 };
    });
    let t0 = 0;
    let last = 0;
    const step = (t) => {
        if (!cv.isConnected)
            return;
        if (!t0) {
            t0 = last = t;
        }
        const s = (t - t0) / 1000, dt = Math.min(.034, (t - last) / 1000);
        last = t;
        g.setTransform(k, 0, 0, k, 0, 0);
        g.clearRect(0, 0, b.width, b.height);
        let any = false;
        for (const d of drops) {
            const q = s / d.life;
            if (q >= 1)
                continue;
            any = true;
            d.vy += 1250 * dt;
            d.x += d.vx * dt;
            d.y += d.vy * dt;
            g.strokeStyle = q < .18 ? '#fff8e4' : q < .5 ? '#f6d391' : q < .78 ? '#c98f3e' : '#6f4a22';
            g.globalAlpha = q > .8 ? (1 - q) / .2 : 1;
            g.lineWidth = d.r * 2;
            g.lineCap = 'round';
            const len = .019;
            g.beginPath();
            g.moveTo(d.x - d.vx * len, d.y - d.vy * len);
            g.lineTo(d.x, d.y);
            g.stroke();
        }
        if (any)
            requestAnimationFrame(step);
        else
            cv.remove();
    };
    requestAnimationFrame(step);
    return cv;
}
const heavy = (s) => s ** 2.4;
function gather(layer, head, { x0, x1, y, stop }) {
    const left = layer.getBoundingClientRect().left;
    const segs = ([...head.querySelectorAll('.st-seg > i')]).map((el) => { const r = el.getBoundingClientRect(); return { el, l: r.left - left, w: r.width }; });
    const nodes = ([...head.querySelectorAll('.st-node')]).map((el) => { const r = el.getBoundingClientRect(); return { el, x: r.left - left + r.width / 2 }; });
    const bead = el('i', 'lv-bead');
    bead.innerHTML = '<svg viewBox="0 0 24 10" aria-hidden="true"><defs><linearGradient id="lvbead" x1="0" x2="1"><stop offset="0" stop-color="#a87632" stop-opacity="0"/><stop offset=".4" stop-color="#d9a452"/><stop offset=".8" stop-color="#ffe3a4"/><stop offset="1" stop-color="#fff6dc"/></linearGradient></defs>'
        + '<path d="M0 5C8 4.3 11 .2 18.5 .2A4.8 4.8 0 0 1 18.5 9.8C11 9.8 8 5.7 0 5Z" fill="url(#lvbead)"/><path d="M12 2.9C14 1.9 16.5 1.5 19 1.9" fill="none" stroke="#fffdf4" stroke-width="1.1" stroke-linecap="round" opacity=".85"/></svg>';
    bead.style.top = `${y}px`;
    layer.append(bead);
    const RUN = 360;
    return new Promise((done) => {
        let t0 = 0;
        const step = (t) => {
            if (!t0)
                t0 = t;
            const s = Math.min(1, (t - t0) / RUN);
            if (stop() || !layer.isConnected) {
                bead.remove();
                done(undefined);
                return;
            }
            const x = x0 + (x1 - x0) * heavy(s);
            bead.style.transform = `translateX(${x}px) scale(${.75 + 1.35 * s * s}, ${.8 + .7 * s})`;
            for (const g of segs)
                g.el.style.clipPath = `inset(0 0 0 ${Math.max(0, Math.min(100, (x - g.l) / g.w * 100))}%)`;
            for (const n of nodes)
                if (x > n.x - 6)
                    n.el.classList.remove('is-done', 'is-now');
            if (s < 1) {
                requestAnimationFrame(step);
                return;
            }
            bead.remove();
            done(undefined);
        };
        requestAnimationFrame(step);
    });
}
async function strike(layer, win, head) {
    var _a;
    const to = (head.querySelector('.lv-to'));
    let skip = false;
    let hurry = () => { };
    const rush = new Promise((r) => { hurry = () => { skip = true; r(undefined); }; });
    const pause = (ms) => (skip ? Promise.resolve() : Promise.race([wait(ms), rush]));
    layer.addEventListener('pointerdown', hurry, { capture: true, once: true });
    layer.classList.add('is-taking');
    const box = layer.getBoundingClientRect();
    const a = mid((head.querySelector('.lv-from')), box), b = mid(to, box);
    const trash = [];
    const hitX = b.x - b.w * .42;
    await gather(layer, head, { x0: a.x + a.w * .42, x1: hitX, y: b.y + LINE, stop: () => skip });
    to.classList.add('is-won');
    if (!skip) {
        (_a = to.querySelector('.lv-m-g')) === null || _a === void 0 ? void 0 : _a.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 110, easing: 'ease-out' });
        trash.push(splash(layer, { x: hitX, y: b.y + LINE }));
        to.animate([{ transform: 'none' }, { transform: 'translateX(7px) rotate(5deg)', offset: .22 }, { transform: 'translateX(-2px) rotate(-1.5deg)', offset: .6 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
        win.animate([{ transform: 'none' }, { transform: 'translateX(2.5px)', offset: .25 }, { transform: 'translateX(-1px)', offset: .6 }, { transform: 'none' }], { duration: 200, easing: 'ease-out' });
    }
    return { to, a, b, trash, rush, pause, skipped: () => skip, end: () => layer.removeEventListener('pointerdown', hurry, { capture: true }) };
}
export async function takeNext({ layer, win, head, last, done }) {
    var _a;
    if (!can()) {
        done();
        return;
    }
    const { to, a, b, trash, pause, skipped, end } = await strike(layer, win, head);
    await pause(last ? 620 : 380);
    if (!last && !skipped()) {
        (_a = head.querySelector('.lv-from')) === null || _a === void 0 ? void 0 : _a.animate([{ opacity: .78 }, { opacity: 0 }], { duration: 160, fill: 'forwards' });
        to.animate([{ transform: 'none' }, { transform: `translateX(${a.x - b.x}px) scale(${a.w / b.w})` }], { duration: 300, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
        await pause(300);
    }
    end();
    for (const x of trash)
        x.remove();
    layer.classList.remove('is-taking');
    done();
}
export async function takeFx({ app, layer, win, head, lvl, plus, grew, done }) {
    var _a;
    if (!can()) {
        done();
        warm(app, grew);
        return;
    }
    const { to, trash, rush, pause, skipped, end } = await strike(layer, win, head);
    await pause(420);
    const sign = plus();
    const spot = ((sign === null || sign === void 0 ? void 0 : sign.querySelector('.lv-m')) || app.querySelector('.hero-top .who-lvl b'));
    const fly = el('span', 'lv-fly');
    fly.append(medal(lvl, { cls: 'is-won', up: true }));
    if (spot && !skipped()) {
        const abox = app.getBoundingClientRect();
        const p = mid(to, abox), q = mid(spot, abox);
        if (!sign)
            q.y -= LINE * p.w / 48;
        fly.style.width = fly.style.height = `${p.w}px`;
        fly.style.left = `${q.x - p.w / 2}px`;
        fly.style.top = `${q.y - p.w / 2}px`;
        app.append(fly);
        trash.push(fly);
        to.style.visibility = 'hidden';
        if (sign)
            sign.style.visibility = 'hidden';
        const dx = p.x - q.x, dy = p.y - q.y;
        const end = sign ? q.w / p.w : 1;
        fly.animate([
            { transform: `translate(${dx}px, ${dy}px) scale(1)`, easing: 'cubic-bezier(.35,.0,.6,1)' },
            { transform: `translate(${dx * .5}px, ${Math.min(0, dy * .5) - 26}px) scale(1.32)`, offset: .5, easing: 'cubic-bezier(.45,0,.9,.6)' },
            { transform: `translate(0, 0) scale(${end})` },
        ], { duration: 330, fill: 'both' });
        await new Promise((r) => { shutFx({ layer, win, to: spot, still: false, done: () => { win.style.visibility = 'hidden'; r(undefined); }, ms: 312 }); rush.then(r); });
        await pause(16);
    }
    end();
    if (!sign && !skipped() && fly.isConnected) {
        trash.splice(trash.indexOf(fly), 1);
        fly.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' }).onfinish = () => fly.remove();
    }
    for (const x of trash)
        x.remove();
    for (const x of ((_a = win.getAnimations) === null || _a === void 0 ? void 0 : _a.call(win)) || [])
        x.cancel();
    for (const x of layer.querySelectorAll('.lv-rim'))
        x.remove();
    to.classList.remove('is-won');
    to.style.visibility = '';
    layer.classList.remove('is-taking');
    done();
    win.style.visibility = '';
    if (sign)
        sign.style.visibility = '';
    if (skipped()) {
        warm(app, grew);
        return;
    }
    const seat = (app.querySelector('.hero-top .ch-right'));
    seat === null || seat === void 0 ? void 0 : seat.animate([{ transform: 'none' }, { transform: 'translateY(2px)', offset: .3 }, { transform: 'none' }], { duration: 190, easing: 'ease-out' });
    warm(app, grew);
    if (!(sign === null || sign === void 0 ? void 0 : sign.isConnected))
        return;
    const back = sign.querySelector('.lv-m');
    const face = medal(lvl, { cls: 'is-won', up: true });
    back === null || back === void 0 ? void 0 : back.replaceWith(face);
    await wait(950);
    if (!face.isConnected)
        return;
    const toss = (from, to2, turn) => Array.from({ length: 7 }, (_, i) => {
        const t = from + (to2 - from) * i / 6;
        return { transform: `perspective(150px) translateY(${(-40 * t * (1 - t)).toFixed(2)}px) rotateY(${(180 * t + turn).toFixed(1)}deg)`, filter: `brightness(${(1 - .35 * Math.sin(Math.PI * t)).toFixed(2)})` };
    });
    const HALF = 135;
    await face.animate(toss(0, .5, 0), { duration: HALF, fill: 'forwards' }).finished.catch(() => { });
    const p2 = plusSign();
    face.replaceWith(p2);
    await p2.animate(toss(.5, 1, -180), { duration: HALF }).finished.catch(() => { });
    p2.animate([{ transform: 'scale(1.03, .9)' }, { transform: 'none' }], { duration: 110, easing: 'cubic-bezier(.3,1.5,.6,1)' });
    seat === null || seat === void 0 ? void 0 : seat.animate([{ transform: 'translateY(1px)' }, { transform: 'none' }], { duration: 110, easing: 'ease-out' });
}
function warm(app, keys) {
    if (!can())
        return;
    const find = (k) => app.querySelector(`.sheet-pane [data-k="${CSS.escape(k)}"], .sheet-pane [data-res="${CSS.escape(k.replace(/^res\./, ''))}"]`);
    const list = [...new Set([...keys.map(find), app.querySelector('.hero-top .who-lvl'), app.querySelector('.hero-top .hp-bar')])].filter(Boolean);
    for (const n of list)
        (n).animate([{ filter: 'brightness(1.7) sepia(.35)' }, { filter: 'brightness(1.25) sepia(.15)', offset: .35 }, { filter: 'none' }], { duration: 1300, easing: 'ease-out' });
}
export function flyTo(layer, src, slot) {
    if (!can())
        return;
    const box = layer.getBoundingClientRect();
    const a = src.getBoundingClientRect(), b = slot.getBoundingClientRect();
    if (!b.width)
        return;
    const g = el('div', 'lv-go-tile pk-tray ft-new');
    const twin = (slot.cloneNode(true));
    g.append(twin);
    Object.assign(g.style, { left: `${b.left - box.left}px`, top: `${b.top - box.top}px`, width: `${b.width}px`, height: `${b.height}px` });
    layer.append(g);
    slot.style.visibility = 'hidden';
    const dx = a.left + Math.min(a.width, b.width) / 2 - (b.left + b.width / 2), dy = a.top + a.height / 2 - (b.top + b.height / 2);
    const t = Math.min(260, 150 + Math.hypot(dx, dy) * .16);
    const move = g.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(.98)` },
        { transform: `translate(${dx}px, ${dy - 4}px) scale(1.04)`, offset: .18, easing: 'cubic-bezier(.5,0,.85,.6)' },
        { transform: 'none' },
    ], { duration: t });
    const end = () => {
        if (!g.isConnected)
            return;
        g.remove();
        slot.style.visibility = '';
        slot.animate([{ transform: 'scale(.955)' }, { transform: 'none' }], { duration: 110, easing: 'cubic-bezier(.3,1.5,.6,1)' });
    };
    move.onfinish = end;
    move.oncancel = end;
}
export function nudge(n) {
    if (!n || !can())
        return;
    n.animate([{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-2px)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
}
