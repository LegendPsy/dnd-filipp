// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/gl/snap.js
import { picOf, urlOf } from './pics.js';
export function snapBody(b, scale = Math.min(3, globalThis.devicePixelRatio || 1), skip) {
    const el = (b.el);
    if (!el)
        return null;
    const saved = [];
    for (let e = (el); e && e !== document.body; e = e.parentElement) {
        if (e.style.transform) {
            saved.push([e, e.style.transform]);
            e.style.transform = '';
        }
    }
    try {
        const R = el.getBoundingClientRect();
        if (R.width < 2 || R.height < 2)
            return null;
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(R.width * scale);
        cv.height = Math.ceil(R.height * scale);
        const ctx = (cv.getContext('2d'));
        ctx.scale(scale, scale);
        ctx.translate(-R.left, -R.top);
        paintEl(ctx, el, 1, skip !== null && skip !== void 0 ? skip : null, true);
        return { canvas: cv, x: b.rect.x, y: b.rect.y, w: b.rect.w, h: b.rect.h };
    }
    finally {
        for (const [e, t] of saved)
            e.style.transform = t;
    }
}
export function awayFace(el) {
    const face = el.closest('.ft-face');
    if (!(face === null || face === void 0 ? void 0 : face.parentElement))
        return false;
    const turned = new DOMMatrix(getComputedStyle(face.parentElement).transform).multiply(new DOMMatrix(getComputedStyle(face).transform)).m33 < 0;
    return turned && getComputedStyle(face).backfaceVisibility === 'hidden';
}
function paintEl(ctx, el, alpha, skip, top = false) {
    var _a;
    if (!top && skip && skip(el))
        return;
    if (awayFace(el))
        return;
    const cs = getComputedStyle(el);
    if (cs.display === 'none')
        return;
    const a = alpha * (parseFloat(cs.opacity) || 0);
    if (a <= 0.003)
        return;
    const hidden = cs.visibility === 'hidden';
    const r = el.getBoundingClientRect();
    const cut = (_a = cs.clipPath.match(/^path\(["'](.*)["']\)$/)) === null || _a === void 0 ? void 0 : _a[1];
    if (cut) {
        ctx.save();
        const p = new Path2D();
        p.addPath(new Path2D(cut), new DOMMatrix([1, 0, 0, 1, r.left, r.top]));
        ctx.clip(p);
    }
    if (!hidden)
        paintBox(ctx, cs, r, a);
    if (!hidden && el instanceof HTMLCanvasElement && el.width && el.height)
        paintCanvas(ctx, el, cs, r, a);
    if (!hidden && el instanceof HTMLImageElement)
        paintPhoto(ctx, el, cs, r, a);
    for (const n of el.childNodes) {
        if (n.nodeType === Node.TEXT_NODE) {
            if (!hidden)
                paintText(ctx, (n), cs, a);
        }
        else if (n instanceof HTMLElement)
            paintEl(ctx, n, a, skip);
    }
    if (cut)
        ctx.restore();
}
function paintCanvas(ctx, el, cs, r, a) {
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    rr(ctx, r.left, r.top, r.width, r.height, Math.min(parseFloat(cs.borderTopLeftRadius) || 0, r.width / 2, r.height / 2));
    ctx.clip();
    ctx.drawImage(el, r.left, r.top, r.width, r.height);
    ctx.restore();
}
function paintPhoto(ctx, el, cs, r, a) {
    const W = el.naturalWidth;
    const H = el.naturalHeight;
    if (!el.complete || !W || !H || !(/^(data|blob):/.test(el.currentSrc) || el.currentSrc.startsWith(location.origin)))
        return;
    const k = cs.objectFit === 'cover' ? Math.max(r.width / W, r.height / H) : 0;
    const w = k ? r.width / k : W;
    const h = k ? r.height / k : H;
    const spot = pair(cs.objectPosition);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    rr(ctx, r.left, r.top, r.width, r.height, Math.min(parseFloat(cs.borderTopLeftRadius) || 0, r.width / 2, r.height / 2));
    ctx.clip();
    ctx.drawImage(el, len(spot[0], W - w), len(spot[1], H - h), w, h, r.left, r.top, r.width, r.height);
    ctx.restore();
}
export function paintBox(ctx, cs, r, a) {
    var _a, _b, _c, _d;
    const rad = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, r.width / 2, r.height / 2);
    const bg = cs.backgroundColor;
    const bi = urlOf(cs.borderImageSource);
    const sizes = splitTop(cs.backgroundSize);
    const spots = splitTop(cs.backgroundPosition);
    const reps = splitTop(cs.backgroundRepeat);
    const layers = splitTop(cs.backgroundImage)
        .map((css, i) => ({ css, size: sizes[i % sizes.length], spot: spots[i % spots.length], rep: reps[i % reps.length] }))
        .filter((l) => /gradient\(/.test(l.css) || /^url\((["']?)(?!data:)/.test(l.css));
    const bw = parseFloat(cs.borderTopWidth) || 0;
    const bc = cs.borderTopColor;
    const shadow = cs.boxShadow;
    if (!visible(bg) && !layers.length && !(bw && visible(bc)) && !bi && !/inset|0px 0px 0px [\d.]+px/.test(shadow))
        return;
    ctx.save();
    ctx.globalAlpha = a;
    for (const sh of splitTop(shadow).reverse()) {
        const m = sh.match(/^(rgba?\([^)]*\)) 0px 0px 0px ([\d.]+)px$/);
        if (!m || !visible(m[1]))
            continue;
        const w = parseFloat(m[2]);
        ctx.fillStyle = m[1];
        ctx.beginPath();
        rr(ctx, r.left - w, r.top - w, r.width + 2 * w, r.height + 2 * w, rad + w);
        rr(ctx, r.left, r.top, r.width, r.height, rad);
        ctx.fill('evenodd');
    }
    ctx.beginPath();
    rr(ctx, r.left, r.top, r.width, r.height, rad);
    ctx.save();
    ctx.clip();
    if (visible(bg)) {
        ctx.fillStyle = bg;
        ctx.fillRect(r.left, r.top, r.width, r.height);
    }
    for (let i = layers.length - 1; i >= 0; i--) {
        const { css, size, spot, rep } = layers[i];
        if (/^url/.test(css)) {
            const pic = picOf(urlOf(css));
            if (!pic)
                continue;
            const q = place(r, bw, size, spot, pic);
            if (/^repeat\b/.test(rep) && (q.width < r.width - 1 || q.height < r.height - 1))
                tiled(ctx, pic, r, q);
            else
                ctx.drawImage(pic, q.left, q.top, q.width, q.height);
            continue;
        }
        const q = place(r, bw, size, spot);
        const g = gradient(ctx, css, q);
        if (!g)
            continue;
        ctx.fillStyle = g;
        ctx.fillRect(q.left, q.top, q.width, q.height);
    }
    for (const sh of splitTop(shadow)) {
        if (!/inset/.test(sh))
            continue;
        const col = (_a = sh.match(/rgba?\([^)]*\)|#[0-9a-f]{3,8}/i)) === null || _a === void 0 ? void 0 : _a[0];
        const nums = (_c = (_b = sh.replace(/rgba?\([^)]*\)/g, '').match(/-?[\d.]+px/g)) === null || _b === void 0 ? void 0 : _b.map(parseFloat)) !== null && _c !== void 0 ? _c : [];
        const dy = (_d = nums[1]) !== null && _d !== void 0 ? _d : 0;
        if (!col || dy <= 0)
            continue;
        ctx.fillStyle = col;
        ctx.beginPath();
        rr(ctx, r.left, r.top, r.width, r.height, rad);
        rr(ctx, r.left, r.top + dy, r.width, r.height, rad);
        ctx.fill('evenodd');
    }
    ctx.restore();
    const edge = bi && picOf(bi);
    if (edge)
        stretch(ctx, edge, cs, r);
    else if (bw && visible(bc)) {
        ctx.lineWidth = bw;
        ctx.strokeStyle = bc;
        ctx.beginPath();
        rr(ctx, r.left + bw / 2, r.top + bw / 2, r.width - bw, r.height - bw, Math.max(0, rad - bw / 2));
        ctx.stroke();
    }
    ctx.restore();
}
function len(s, all) {
    var _a;
    const c = (_a = s.match(/^clamp\((.*)\)$/)) === null || _a === void 0 ? void 0 : _a[1].split(',').map((v) => len(v, all));
    if (c)
        return Math.max(c[0], Math.min(c[1], c[2]));
    let v = 0;
    for (const m of s.matchAll(/([+-]?)\s*([\d.]+)(%|px)/g))
        v += (m[1] === '-' ? -1 : 1) * (m[3] === '%' ? (parseFloat(m[2]) / 100) * all : parseFloat(m[2]));
    return v;
}
const pair = (s) => { var _a, _b, _c, _d; const p = (_a = s.match(/(?:calc|clamp)\([^)]*\)|[^\s]+/g)) !== null && _a !== void 0 ? _a : []; return [(_b = p[0]) !== null && _b !== void 0 ? _b : '', (_d = (_c = p[1]) !== null && _c !== void 0 ? _c : p[0]) !== null && _d !== void 0 ? _d : '']; };
export function place(r, bw, size, spot, pic) {
    const W = r.width - 2 * bw;
    const H = r.height - 2 * bw;
    const fit = (pic === null || pic === void 0 ? void 0 : pic.naturalWidth) && /^(cover|contain)$/.test(size) ? (size === 'cover' ? Math.max : Math.min)(W / pic.naturalWidth, H / pic.naturalHeight) : 0;
    if (fit && pic)
        size = `${pic.naturalWidth * fit}px ${pic.naturalHeight * fit}px`;
    if (!/\d/.test(size))
        return r;
    const [sw, sh] = pair(size);
    const [px, py] = pair(spot);
    const k = (pic === null || pic === void 0 ? void 0 : pic.naturalWidth) && pic.naturalHeight ? pic.naturalHeight / pic.naturalWidth : 0;
    const one = !/\s/.test(size.replace(/\([^)]*\)/g, ''));
    const wide = /\d/.test(sw) ? len(sw, W) : 0;
    const tall = /\d/.test(sh) && !(k && one) ? len(sh, H) : 0;
    const width = wide || (k && tall ? tall / k : W);
    const height = tall || (k && wide ? wide * k : H);
    const left = r.left + bw + len(px, W - width);
    const top = r.top + bw + len(py, H - height);
    return { left, top, width, height, right: left + width, bottom: top + height };
}
function tiled(ctx, pic, r, q) {
    const p = q.width > 1 && q.height > 1 ? ctx.createPattern(pic, 'repeat') : null;
    if (!p)
        return;
    p.setTransform(new DOMMatrix([q.width / pic.naturalWidth, 0, 0, q.height / pic.naturalHeight, q.left, q.top]));
    ctx.fillStyle = p;
    ctx.fillRect(r.left, r.top, r.width, r.height);
}
function sides(s, unit) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    const n = [...s.matchAll(/([\d.]+)(px)?/g)].map((m) => parseFloat(m[1]) * (m[2] ? 1 : unit));
    return [(_a = n[0]) !== null && _a !== void 0 ? _a : 0, (_c = (_b = n[1]) !== null && _b !== void 0 ? _b : n[0]) !== null && _c !== void 0 ? _c : 0, (_e = (_d = n[2]) !== null && _d !== void 0 ? _d : n[0]) !== null && _e !== void 0 ? _e : 0, (_h = (_g = (_f = n[3]) !== null && _f !== void 0 ? _f : n[1]) !== null && _g !== void 0 ? _g : n[0]) !== null && _h !== void 0 ? _h : 0];
}
function stretch(ctx, pic, cs, r) {
    const bw = parseFloat(cs.borderTopWidth) || 0;
    const fill = /fill/.test(cs.borderImageSlice);
    const round = /round/.test(cs.borderImageRepeat);
    const s = sides(cs.borderImageSlice, 1);
    const o = sides(cs.borderImageOutset, bw);
    const w = sides(cs.borderImageWidth, bw);
    const L = r.left - o[3];
    const T = r.top - o[0];
    const R = r.right + o[1];
    const B = r.bottom + o[2];
    const k = Math.min(1, (R - L) / (w[1] + w[3] || 1), (B - T) / (w[0] + w[2] || 1));
    const W = pic.naturalWidth;
    const H = pic.naturalHeight;
    const X = [0, s[3], W - s[1], W];
    const Y = [0, s[0], H - s[2], H];
    const x = [L, L + w[3] * k, R - w[1] * k, R];
    const y = [T, T + w[0] * k, B - w[2] * k, B];
    for (let j = 0; j < 3; j++) {
        for (let i = 0; i < 3; i++) {
            if (i === 1 && j === 1 && !fill)
                continue;
            const sw = X[i + 1] - X[i];
            const sh = Y[j + 1] - Y[j];
            const dw = x[i + 1] - x[i], dh = y[j + 1] - y[j];
            if (sw <= 0 || sh <= 0 || dw <= 0 || dh <= 0)
                continue;
            const nx = round && i === 1 && j !== 1 ? Math.max(1, Math.round(dw / (sw * dh / sh))) : 1;
            const ny = round && j === 1 && i !== 1 ? Math.max(1, Math.round(dh / (sh * dw / sw))) : 1;
            for (let n = 0; n < nx * ny; n++)
                ctx.drawImage(pic, X[i], Y[j], sw, sh, x[i] + (nx > 1 ? n * dw / nx : 0), y[j] + (ny > 1 ? n * dh / ny : 0), dw / nx, dh / ny);
        }
    }
}
function paintText(ctx, node, cs, a) {
    var _a, _b;
    const raw = node.data;
    if (!raw.trim())
        return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    ctx.fillStyle = cs.color;
    ctx.textBaseline = 'alphabetic';
    const ls = parseFloat(cs.letterSpacing);
    if ('letterSpacing' in ctx && ls)
        (ctx).letterSpacing = `${ls}px`;
    const tt = cs.textTransform;
    const fix = (t) => (tt === 'uppercase' ? t.toUpperCase() : tt === 'lowercase' ? t.toLowerCase() : t);
    const range = document.createRange();
    range.setStart(node, raw.length - raw.trimStart().length);
    range.setEnd(node, raw.trimEnd().length);
    const rects = range.getClientRects();
    const parts = [];
    if (rects.length <= 1) {
        if (rects.length)
            parts.push([raw.trim(), rects[0]]);
    }
    else {
        const re = /\S+/g;
        let m;
        while ((m = re.exec(raw))) {
            range.setStart(node, m.index);
            range.setEnd(node, m.index + m[0].length);
            const rr0 = range.getBoundingClientRect();
            if (range.getClientRects().length > 1) {
                let from = m.index;
                for (let i = m.index + 1; i <= m.index + m[0].length; i++) {
                    range.setStart(node, from);
                    range.setEnd(node, i);
                    const over = range.getClientRects().length > 1;
                    if (!over && i < m.index + m[0].length)
                        continue;
                    if (over)
                        range.setEnd(node, i - 1);
                    const r1 = range.getBoundingClientRect();
                    if (r1.width)
                        parts.push([raw.slice(from, over ? i - 1 : i), r1]);
                    if (over)
                        from = i - 1;
                }
                continue;
            }
            if (rr0.width)
                parts.push([m[0], rr0]);
        }
    }
    for (const [t, r] of parts) {
        const s = fix(t.replace(/\s+/g, ' '));
        const mt = ctx.measureText(s);
        const asc = (_a = mt.fontBoundingBoxAscent) !== null && _a !== void 0 ? _a : mt.actualBoundingBoxAscent;
        const desc = (_b = mt.fontBoundingBoxDescent) !== null && _b !== void 0 ? _b : mt.actualBoundingBoxDescent;
        const y = r.top + (r.height - (asc + desc)) / 2 + asc;
        ctx.fillText(s, r.left, y);
    }
    ctx.restore();
}
function gradient(ctx, css, r) {
    var _a, _b, _c;
    const m = css.match(/^(repeating-)?(linear|radial|conic)-gradient\((.*)\)$/s);
    if (!m || m[1])
        return null;
    const args = splitTop(m[3]);
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    let g;
    let one = 1;
    if (m[2] === 'linear') {
        let ang = Math.PI;
        const first = args[0];
        if (/^-?[\d.]+(deg|turn|rad)$/.test(first)) {
            const v = parseFloat(first);
            ang = first.endsWith('turn') ? v * 2 * Math.PI : first.endsWith('rad') ? v : (v * Math.PI) / 180;
            args.shift();
        }
        else if (/^to /.test(first)) {
            const s = first.slice(3);
            const dx = (s.includes('right') ? 1 : 0) - (s.includes('left') ? 1 : 0);
            const dy = (s.includes('bottom') ? 1 : 0) - (s.includes('top') ? 1 : 0);
            ang = Math.atan2(dx * r.height, -dy * r.width);
            args.shift();
        }
        const sx = Math.sin(ang);
        const sy = -Math.cos(ang);
        const L = Math.abs(r.width * sx) + Math.abs(r.height * sy);
        one = L;
        g = ctx.createLinearGradient(cx - (sx * L) / 2, cy - (sy * L) / 2, cx + (sx * L) / 2, cy + (sy * L) / 2);
    }
    else if (m[2] === 'conic') {
        let from = 0;
        if (/^(from|at)\s/.test(args[0]))
            from = parseFloat((_c = (_b = (_a = args.shift()) === null || _a === void 0 ? void 0 : _a.match(/from\s+(-?[\d.]+)deg/)) === null || _b === void 0 ? void 0 : _b[1]) !== null && _c !== void 0 ? _c : '0');
        one = 360;
        g = ctx.createConicGradient ? ctx.createConicGradient(((from - 90) * Math.PI) / 180, cx, cy) : null;
    }
    else {
        let near = false;
        let px = cx;
        let py = cy;
        const first = args[0];
        if (!isColor(first)) {
            const at = first.match(/at\s+(.+)$/);
            if (at) {
                const [x, y] = pair(at[1]);
                px = r.left + len(x, r.width);
                py = r.top + len(y, r.height);
            }
            near = /closest-side/.test(first);
            args.shift();
        }
        const R = near ? Math.min(Math.abs(px - r.left), Math.abs(r.right - px), Math.abs(py - r.top), Math.abs(r.bottom - py)) : Math.max(Math.hypot(px - r.left, py - r.top), Math.hypot(px - r.right, py - r.top), Math.hypot(px - r.left, py - r.bottom), Math.hypot(px - r.right, py - r.bottom));
        one = R;
        g = ctx.createRadialGradient(px, py, 0, px, py, R);
    }
    const stops = args.flatMap((s) => {
        var _a, _b;
        const c = (_b = (_a = s.match(/rgba?\([^)]*\)|#[0-9a-f]{3,8}|[a-z]+/i)) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : 'transparent';
        const p = [...s.replace(c, '').matchAll(/(-?[\d.]+)(%|px|deg)/g)].map((v) => parseFloat(v[1]) / (v[2] === '%' ? 100 : one || 1));
        return p.length ? p.map((v) => ({ c, p: v })) : [{ c, p: NaN }];
    });
    if (!stops.length)
        return null;
    if (!g)
        return stops[0].c;
    if (isNaN(stops[0].p))
        stops[0].p = 0;
    if (isNaN(stops[stops.length - 1].p))
        stops[stops.length - 1].p = 1;
    for (let i = 1; i < stops.length - 1; i++) {
        if (!isNaN(stops[i].p))
            continue;
        let j = i;
        while (isNaN(stops[j].p))
            j++;
        const p0 = stops[i - 1].p;
        for (let k = i; k < j; k++)
            stops[k].p = p0 + ((stops[j].p - p0) * (k - i + 1)) / (j - i + 1);
    }
    let last = 0;
    for (const s of stops) {
        last = Math.max(last, Math.min(1, Math.max(0, s.p)));
        try {
            g.addColorStop(last, s.c);
        }
        catch (_d) {
            return null;
        }
    }
    return g;
}
function splitTop(s) {
    const out = [];
    let depth = 0;
    let cur = '';
    for (const ch of s) {
        if (ch === '(')
            depth++;
        if (ch === ')')
            depth--;
        if (ch === ',' && depth === 0) {
            out.push(cur.trim());
            cur = '';
        }
        else
            cur += ch;
    }
    if (cur.trim())
        out.push(cur.trim());
    return out;
}
function isColor(s) {
    return /^(rgba?\(|#|transparent\b|[a-z]+\s*(\d|$))/i.test(s) && !/^(circle|ellipse|at|closest|farthest)/.test(s);
}
function visible(c) {
    if (!c || c === 'transparent')
        return false;
    const m = c.match(/rgba\([^)]*,\s*([\d.]+)\)/);
    return !m || parseFloat(m[1]) > 0.003;
}
function rr(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}
