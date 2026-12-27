// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/cards.js
import { wide } from './wide-mode.js';
const EDGE = 8;
const GAP = 8;
const MAX_W = 480;
const GLANCE_MIN = 236;
const BESIDE_MIN = 344;
const CLIP_MIN = 112;
const MORE_H = 4;
const FACT_LONG = 38;
const TAP_AGE = 1200;
const TAP_SEL = 'button, [role="button"], [data-desc], [data-tip], [data-press], a[href], summary, label';
const tap = { el: null, box: null, x: 0, y: 0, at: 0 };
let forced = null;
const boxOf = (n) => {
    const r = n.getBoundingClientRect();
    return { l: r.left, t: r.top, r: r.right, b: r.bottom };
};
const restBox = (n) => {
    const b = boxOf(n);
    if (!(n instanceof HTMLElement))
        return b;
    const k = (b.r - b.l) / (n.offsetWidth || 1);
    if (!(k > 0.9 && k < 0.999))
        return b;
    const x = (b.l + b.r) / 2, y = (b.t + b.b) / 2, w = n.offsetWidth / 2, h = n.offsetHeight / 2;
    return { l: x - w, t: y - h, r: x + w, b: y + h };
};
export function watchTaps(doc) {
    const w = (doc.defaultView);
    if (!w || w.__appTaps)
        return;
    w.__appTaps = true;
    const note = (e) => {
        const t = e.target instanceof Element ? e.target.closest(TAP_SEL) : null;
        if (!t)
            return;
        tap.el = t;
        tap.box = restBox(t);
        const p = (e);
        if (typeof p.clientX === 'number' && (p.clientX || p.clientY)) {
            tap.x = p.clientX;
            tap.y = p.clientY;
        }
        tap.at = Date.now();
    };
    doc.addEventListener('pointerdown', note, true);
    doc.addEventListener('click', note, true);
}
export function anchorNext(n) { forced = { el: n, at: Date.now() }; }
export function forgetTap() { tap.el = null; }
export const tapPoint = () => ({ x: tap.x, y: tap.y, fresh: Date.now() - tap.at < TAP_AGE });
export function tapAnchor(layer) {
    const f = forced;
    forced = null;
    if (f && Date.now() - f.at < TAP_AGE && f.el.isConnected) {
        return layer.contains(f.el) ? null : { el: f.el, box: restBox(f.el) };
    }
    if (!tap.el || !tap.box || Date.now() - tap.at > TAP_AGE)
        return null;
    if (layer.contains(tap.el))
        return null;
    const box = tap.el.isConnected ? restBox(tap.el) : tap.box;
    if (box.r - box.l < 1 || box.b - box.t < 1)
        return null;
    return { el: tap.el, box };
}
export function cardState(a) {
    let radius = '';
    if (a) {
        const cs = getComputedStyle(a.el);
        radius = cs.display === 'inline' ? '5px' : cs.borderRadius || '';
        if (radius === '0px')
            radius = '6px';
    }
    return { anchor: a ? a.box : null, el: a ? a.el : null, radius, side: '', full: false, top: NaN };
}
function safeOf(layer) {
    let probe = (layer.querySelector(':scope > .card-probe'));
    if (!probe) {
        probe = document.createElement('i');
        probe.className = 'card-probe';
        probe.setAttribute('aria-hidden', 'true');
        layer.append(probe);
    }
    const cs = getComputedStyle(probe);
    return { t: parseFloat(cs.paddingTop) || 0, b: parseFloat(cs.paddingBottom) || 0 };
}
export function readOnly(body) {
    if (body.querySelector('input, select, textarea, canvas, details, video'))
        return false;
    for (const b of body.querySelectorAll('button, [role="button"]')) {
        if (!(b instanceof HTMLElement))
            return false;
        if (b.dataset.desc || b.dataset.tip || b.classList.contains('drawer-more'))
            continue;
        return false;
    }
    return true;
}
export function dressFacts(sec) {
    var _a, _b;
    const said = new Set(String(((_a = sec.querySelector('.drawer-sub, .dghost-sub')) === null || _a === void 0 ? void 0 : _a.textContent) || '').toLowerCase().split('·').map((x) => x.trim()).filter(Boolean));
    for (const dl of sec.querySelectorAll('dl.tk-facts')) {
        if (dl.querySelector(':scope > .fact'))
            continue;
        dl.classList.add('is-chips');
        let cell = null;
        for (const n of [...dl.children]) {
            if (n.tagName === 'DT') {
                cell = document.createElement('div');
                cell.className = 'fact num-t is-sm';
                n.before(cell);
                n.classList.add('num-l');
                cell.append(n);
            }
            else if (cell) {
                cell.append(n);
                const said1 = String(n.textContent || '').trim();
                if (said.has(said1.toLowerCase()))
                    cell.hidden = true;
                if (said1.length > FACT_LONG) {
                    cell.className = 'fact is-long';
                    (_b = cell.querySelector('dt')) === null || _b === void 0 ? void 0 : _b.classList.remove('num-l');
                }
            }
        }
    }
}
export function placeCard(layer, sec, body, more, st) {
    const L = layer.getBoundingClientRect();
    const vw = L.width, vh = L.height;
    if (!vw || !vh)
        return;
    const safe = safeOf(layer);
    const topLim = safe.t + EDGE, botLim = vh - safe.b - EDGE;
    const room = Math.max(120, botLim - topLim);
    let w = Math.min(vw - EDGE * 2, MAX_W);
    const a = st.anchor ? {
        l: st.anchor.l - L.left, r: st.anchor.r - L.left,
        t: Math.min(st.anchor.t - L.top, botLim + GAP), b: Math.max(st.anchor.b - L.top, topLim - GAP),
    } : null;
    let x = a ? Math.max(EDGE, Math.min((a.l + a.r) / 2 - w / 2, vw - w - EDGE)) : (vw - w) / 2;
    const y = body.scrollTop;
    const was = sec.getBoundingClientRect();
    sec.style.setProperty('--cx', `${x}px`);
    sec.style.setProperty('--cw', `${w}px`);
    sec.style.maxHeight = 'none';
    body.style.maxHeight = '';
    body.classList.remove('is-clip');
    more.hidden = true;
    let hN = sec.offsetHeight;
    let hBody = body.offsetHeight;
    const up = a ? a.t - GAP - topLim : 0;
    const down = a ? botLim - (a.b + GAP) : 0;
    const canClip = !st.full && readOnly(body);
    const fits = (space) => hN <= space || (canClip && space >= GLANCE_MIN && hBody - (hN - space) - MORE_H >= CLIP_MIN);
    const beside = () => {
        if (!a)
            return '';
        const l = a.l - GAP - EDGE, r = vw - a.r - GAP - EDGE;
        return Math.max(l, r) < BESIDE_MIN ? '' : r >= l ? 'right' : 'left';
    };
    let side = st.side;
    const apart = wide() === 'desk' ? !a || a.r < 0 || a.l > vw : !!wide();
    if (st.full || !a || apart)
        side = 'free';
    else if (!side) {
        if (hN <= up)
            side = 'up';
        else if (hN <= down)
            side = 'down';
        else if (wide() === 'desk' && beside())
            side = beside();
        else if (fits(up) && up >= down)
            side = 'up';
        else if (fits(down))
            side = 'down';
        else if (fits(up))
            side = 'up';
        else
            side = 'free';
    }
    else if (side === 'left' || side === 'right') {
        if (!beside())
            side = 'free';
    }
    else if (side !== 'free' && !fits(side === 'up' ? up : down))
        side = 'free';
    if (a && (side === 'left' || side === 'right')) {
        w = Math.min(MAX_W, (side === 'right' ? vw - a.r : a.l) - GAP - EDGE);
        x = side === 'right' ? a.r + GAP : a.l - GAP - w;
        sec.style.setProperty('--cx', `${x}px`);
        sec.style.setProperty('--cw', `${w}px`);
        hN = sec.offsetHeight;
        hBody = body.offsetHeight;
    }
    let top = 0;
    if (side === 'up' || side === 'down') {
        const space = side === 'up' ? up : down;
        if (hN > space) {
            body.classList.add('is-clip');
            body.style.maxHeight = `${Math.floor(hBody - (hN - space) - MORE_H)}px`;
            more.hidden = false;
        }
        sec.style.maxHeight = `${Math.floor(space)}px`;
        if (side === 'up' && a) {
            sec.style.top = 'auto';
            sec.style.bottom = `${Math.round(vh - (a.t - GAP))}px`;
        }
        else if (a) {
            top = a.b + GAP;
            sec.style.bottom = 'auto';
            sec.style.top = `${Math.round(top)}px`;
        }
    }
    else {
        const h = Math.min(hN, room);
        let want = a ? (a.t + a.b) / 2 - h / 2 : topLim + (room - h) * 0.42;
        if (st.side === 'up')
            want = was.bottom - L.top - h;
        else if (st.side === 'down' || (st.side === 'free' && Number.isFinite(st.top)))
            want = st.top;
        top = Math.max(topLim, Math.min(want, botLim - h));
        sec.style.maxHeight = `${Math.floor(room)}px`;
        sec.style.bottom = 'auto';
        sec.style.top = `${Math.round(top)}px`;
    }
    if (y && body.scrollTop !== y)
        body.scrollTop = y;
    st.side = (side);
    st.top = top;
    sec.dataset.side = side;
    if (a)
        sec.style.setProperty('--ax', `${Math.max(24, Math.min(w - 24, (a.l + a.r) / 2 - x))}px`);
}
export function growFrom(sec, from) {
    var _a;
    const to = sec.getBoundingClientRect();
    if (typeof sec.animate !== 'function' || Math.abs(to.height - from.height) + Math.abs(to.top - from.top) < 2)
        return;
    if ((_a = globalThis.matchMedia) === null || _a === void 0 ? void 0 : _a.call(globalThis, '(prefers-reduced-motion: reduce)').matches)
        return;
    sec.animate([{ maxHeight: `${from.height}px`, transform: `translateY(${from.top - to.top}px)` }, { maxHeight: `${to.height}px`, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2, .8, .25, 1)' });
}
export function dressMarks(box, list = []) {
    box.replaceChildren();
    let n = 0;
    for (const m of list) {
        const mark = m.mark();
        if (!mark)
            continue;
        n += 1;
        const b = document.createElement('span');
        b.className = 'card-mk';
        b.setAttribute('role', 'button');
        b.tabIndex = 0;
        b.dataset.k = m.k;
        b.dataset.hintT = m.title;
        b.dataset.hintX = m.text;
        if (m.more)
            b.dataset.hintMore = m.more;
        const sign = document.createElement('span');
        sign.className = 'card-mk-i';
        sign.setAttribute('aria-hidden', 'true');
        sign.append(mark);
        const [first, ...rest] = m.say.split(' ');
        const head = document.createElement('span');
        head.className = 'card-mk-h';
        const w1 = document.createElement('span');
        w1.className = 'card-mk-w';
        w1.textContent = first;
        head.append(sign, w1);
        b.append(head);
        if (rest.length) {
            const w2 = document.createElement('span');
            w2.className = 'card-mk-w';
            w2.textContent = ' ' + rest.join(' ');
            b.append(w2);
        }
        box.append(b);
    }
    box.hidden = !n;
}
export function edgeFade(body) {
    const top = body.scrollTop > 1;
    const end = body.scrollHeight - body.clientHeight - body.scrollTop > 1;
    if (body.classList.contains('is-cut-top') !== top)
        body.classList.toggle('is-cut-top', top);
    if (body.classList.contains('is-cut-end') !== end)
        body.classList.toggle('is-cut-end', end);
}
const ASK_EDGE = 10;
export function placeAsk(layer, box) {
    var _a;
    const L = layer.getBoundingClientRect();
    if (!L.height)
        return;
    const safe = safeOf(layer);
    let nb = parseFloat(layer.style.getPropertyValue('--nb'));
    if (!Number.isFinite(nb)) {
        nb = 0;
        if (tap.box && Date.now() - tap.at < TAP_AGE)
            nb = L.bottom - (((_a = tap.el) === null || _a === void 0 ? void 0 : _a.isConnected) ? boxOf(tap.el) : tap.box).b - 8;
    }
    layer.dataset.at = 'tap';
    const low = safe.b + ASK_EDGE;
    const room = L.height - safe.t - ASK_EDGE;
    const h = Math.min(box.scrollHeight + 2, room - low);
    layer.style.setProperty('--nb', `${Math.round(Math.max(low, Math.min(nb, room - h)))}px`);
}
export function spotAnchor(layer, st) {
    let spot = (layer.querySelector(':scope > .card-spot'));
    if (!st.anchor || st.side === 'free' || !stands(layer, st)) {
        clearSpot(layer);
        return;
    }
    if (!spot) {
        spot = document.createElement('i');
        spot.className = 'card-spot';
        spot.setAttribute('aria-hidden', 'true');
        layer.append(spot);
    }
    const L = layer.getBoundingClientRect();
    const a = st.anchor;
    spot.style.left = `${Math.round(a.l - L.left)}px`;
    spot.style.top = `${Math.round(a.t - L.top)}px`;
    spot.style.width = `${Math.round(a.r - a.l)}px`;
    spot.style.height = `${Math.round(a.b - a.t)}px`;
    if (st.radius)
        spot.style.borderRadius = st.radius;
    layer.classList.add('has-spot');
}
function stands(layer, st) {
    const el = st.el, a = st.anchor;
    if (!el || !a)
        return true;
    const same = (n) => {
        const b = restBox(n);
        return Math.abs(b.l - a.l) < 4 && Math.abs(b.t - a.t) < 4 && Math.abs(b.r - a.r) < 4 && Math.abs(b.b - a.b) < 4;
    };
    if (el.isConnected)
        return same(el);
    const kind = el.tagName + (el.classList[0] ? `.${el.classList[0]}` : '');
    const twin = [...layer.ownerDocument.querySelectorAll(kind)].find((n) => !layer.contains(n) && same(n));
    if (twin)
        st.el = twin;
    return !!twin;
}
export function moveAnchor(layer, st) {
    st.side = '';
    st.top = NaN;
    let el = st.el;
    if (!el)
        return;
    if (!el.isConnected) {
        const was = el;
        const like = was.classList[0] ? [...layer.ownerDocument.getElementsByClassName(was.classList[0])] : [];
        el = like.find((n) => !layer.contains(n) && n.tagName === was.tagName && n.textContent === was.textContent && n.getClientRects().length) || null;
        if (el)
            st.el = el;
    }
    const b = el && restBox(el), L = layer.getBoundingClientRect();
    st.anchor = b && b.r - b.l >= 1 && b.b > L.top && b.t < L.bottom ? b : null;
}
export function clearSpot(layer) {
    var _a;
    (_a = layer.querySelector(':scope > .card-spot')) === null || _a === void 0 ? void 0 : _a.remove();
    layer.classList.remove('has-spot');
}
