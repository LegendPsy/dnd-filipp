// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/gl/necro.js
import { TAU, LIGHT_MIN, MAX_SPOTS, clamp01, ease, smooth } from './kit.js';
import { cells, clipRect, centroid, uvOf } from './shatter.js';
import { seeded } from '../rand.js';
export const RIFT_T = {
    run: 650,
    settle: 1500,
    settleMs: 600,
    fade: 450,
    melt: 1900,
    meltMs: 1100,
    still: 700,
};
const LX = -0.6;
const LY = -0.8;
const RIM_LIGHT = [246, 252, 248];
const RIM_MINT = [150, 246, 206];
const FACE = [236, 248, 240];
const FOG = [214, 230, 220];
const FOG_LIT = [163, 242, 204];
const CHIP = [237, 245, 237];
export const NECRO_MATS = {
    riftLava: `
// uA = (прозрачность, время с, только швы (без движения), слабый); vK.z — до кромки плитки, px; vK.y — 1 у выбитой плитки
vec4 shade(){
  bool low = uA.w > 0.5;
  float n = low ? 0.55 : fbm3(vUV * 0.18 + vec2(uA.y * 0.8, -uA.y * 0.5));
  float hot = smoothstep(0.35, 0.8, n);
  // у кромки плитки (шов) энергия ярче — светится сама трещина
  float seam = exp(-vK.z / 1.4);
  vec3 c = mix(uK1, uK2, clamp(hot * 0.85 + seam * 0.35, 0.0, 1.0));
  float only = uA.z * (1.0 - vK.y);
  float A = mix(1.0, smoothstep(1.3, 0.2, vK.z), only);
  return vec4(c, A * vCol.a * uA.x);
}`,
    riftFog: `
// uA = (прозрачность, время с, слабый, зерно); uB = (бегущий конец x, y, радиус клуба, сила);
// uC = (точка удара x, y, сила облака у удара, 0); uS[i] = отрезки полосы (x1, y1, x2, y2)
float segd(vec2 p, vec2 a, vec2 b){ vec2 ba = b - a; float t = clamp(dot(p - a, ba) / max(dot(ba, ba), 1e-4), 0.0, 1.0); return length(p - a - ba * t); }
vec4 shade(){
  vec2 p = vUV;
  float bd = 1e3;
  for (int i = 0; i < ${MAX_SPOTS}; i++) { if (i >= uSN) break; bd = min(bd, segd(p, uS[i].xy, uS[i].zw)); }
  // каждый клуб сходит на нет внутри своего прямоугольника (поля 36 px): края не видно
  float fogM = exp(-pow(bd / 10.0, 2.0)) * smoothstep(30.0, 18.0, bd);
  vec2 dh = p - uC.xy;
  fogM = max(fogM, exp(-dot(dh, dh) / 440.0) * uC.z * smoothstep(42.0, 30.0, length(dh)));
  vec2 df = p - uB.xy - vec2(0.0, -3.0);
  fogM = max(fogM, exp(-dot(df, df) / (2.0 * uB.z * uB.z + 1e-3)) * uB.w * smoothstep(34.0, 22.0, length(df)));
  bool low = uA.z > 0.5;
  // крошка у бегущего конца: светлые ячейки, не все
  float chip = 0.0;
  if (!low && uB.w > 0.01) {
    float r = length(p - uB.xy);
    if (r < 18.0) {
      vec3 cc = cells(p * 0.55 + uA.w, 0.0);
      chip = step(hash12(vec2(cc.z * 91.7, 5.5)), 0.22 * (1.0 - r / 18.0)) * smoothstep(0.0, 0.12, cc.y - cc.x) * (0.5 + 0.5 * hash12(vec2(cc.z, 1.7))) * uB.w;
    }
  }
  if (fogM < 0.01 && chip < 0.01) return vec4(0.0);
  float fn = low ? 0.6 : fbm3(p * 0.06 + vec2(uA.y * 0.3 + uA.w, -uA.y * 0.15));
  float fn2 = low ? 0.6 : fbm3(p * 0.15 + vec2(-uA.y * 0.25, uA.y * 0.1) + 31.0 + uA.w);
  float fog = fogM * smoothstep(0.25, 0.8, fn * 0.75 + fn2 * 0.45);
  float lit = exp(-pow(bd / 6.0, 2.0));
  vec3 fc = mix(uK1, uK2, lit * 0.45);
  float A = fog * 0.55;
  float ca = chip * 0.85;
  float outA = ca + A * (1.0 - ca);
  if (outA < 0.002) return vec4(0.0);
  vec3 rgb = (uK3 * ca + fc * A * (1.0 - ca)) / outA;
  return vec4(rgb, outA * uA.x);
}`,
};
const plans = new Map();
export function riftPlan(o) {
    var _a;
    const id = ((_a = o.strike) !== null && _a !== void 0 ? _a : -1);
    const got = plans.get(id);
    if (got)
        return got;
    const plan = makePlan(o);
    if (id >= 0) {
        plans.set(id, plan);
        if (plans.size > 8)
            plans.delete((plans.keys().next().value));
    }
    return plan;
}
function boxOf(target, at) {
    let c = target !== null && target !== void 0 ? target : null;
    while (c && c.parent && c.parent.rect.w > 0 && c.parent.rect.h > 0)
        c = c.parent;
    const r = c && c.rect.w > 0 ? c.rect : { x: at.x - 170, y: at.y - 170, w: 340, h: 340 };
    return { x: r.x + 3, y: r.y + 3, w: r.w - 6, h: r.h - 6 };
}
function makePlan(o) {
    var _a, _b, _c, _d;
    const rnd = seeded((((_a = o.strike) !== null && _a !== void 0 ? _a : 0) + 1) * 7919 + 13);
    const at = (_b = o.at) !== null && _b !== void 0 ? _b : { x: o.x, y: o.y };
    const P = Math.max(0.5, Math.min(5, (_c = o.P) !== null && _c !== void 0 ? _c : 3));
    const box = boxOf(o.target, at);
    const R0 = 10 + 1.4 * P;
    const seeds = [];
    const fence = [];
    const meta = [];
    const rows = [];
    const bands = [];
    const hairs = [];
    const N = 4 + (P >= 3 ? 1 : 0) + (P >= 5 ? 1 : 0);
    const base = rnd() * TAU;
    const short = Math.floor(rnd() * N);
    const w0 = 8 + 0.8 * P;
    const w1 = 3 + 0.2 * P;
    for (let bi = 0; bi < N; bi++) {
        const ang = base + (bi / N) * TAU + (rnd() - 0.5) * 0.6 * (TAU / N);
        let want = (55 + 22 * P) * (0.65 + 0.6 * rnd());
        if (bi === short)
            want *= 0.45;
        const ph0 = rnd() * TAU;
        const ph1 = rnd() * TAU;
        const amp = 7 + rnd() * 6;
        const pts = [at.x, at.y];
        const Ls = [0];
        let x = at.x;
        let y = at.y;
        for (let L = 2; L <= want; L += 2) {
            const a = ang + (amp / 30) * Math.sin(L * 0.045 + ph0) + 0.25 * Math.sin(L * 0.11 + ph1);
            const nx = x + Math.cos(a) * 2;
            const ny = y + Math.sin(a) * 2;
            if (nx < box.x || ny < box.y || nx > box.x + box.w || ny > box.y + box.h)
                break;
            x = nx;
            y = ny;
            pts.push(x, y);
            Ls.push(L);
        }
        const len = Ls[Ls.length - 1];
        const speed = 0.9 + 0.3 * rnd();
        if (len < 12)
            continue;
        const tAt = (L) => (RIFT_T.run / speed) * (1 - Math.cbrt(1 - clamp01(L / len)));
        const n = Ls.length;
        for (let j = 0; j < n - 1; j += 2) {
            const px = pts[j * 2];
            const py = pts[j * 2 + 1];
            const L = Ls[j];
            const a = Math.atan2(pts[j * 2 + 3] - py, pts[j * 2 + 2] - px);
            const nx = -Math.sin(a);
            const ny = Math.cos(a);
            let hw = (w0 + (w1 - w0) * (L / len)) * (0.8 + 0.4 * rnd());
            hw *= Math.min(1, (len - L) / 9 + 0.15);
            rows.push({ x: px, y: py, hw });
            const tb = tAt(L);
            for (let q = -hw; q <= hw; q += 4.2 + rnd() * 1.6) {
                if (rnd() < 0.55) {
                    seeds.push(px + nx * (q + (rnd() - 0.5) * 2) + (rnd() - 0.5) * 2, py + ny * (q + (rnd() - 0.5) * 2) + (rnd() - 0.5) * 2);
                    meta.push({ tb: tb + rnd() * 25, lift: 0.55 + 0.45 * rnd() });
                }
            }
            for (const sd of [-1, 1])
                if (rnd() < 0.7)
                    fence.push(px + nx * sd * (hw + 2.5 + rnd() * 3), py + ny * sd * (hw + 2.5 + rnd() * 3));
        }
        for (let q = 0; q < 10; q++) {
            const a = (q / 10) * TAU;
            fence.push(x + Math.cos(a) * 4.5, y + Math.sin(a) * 4.5);
        }
        const nh = 3 + Math.floor(rnd() * 3);
        for (let h = 0; h < nh; h++) {
            const j = Math.floor((0.2 + 0.7 * rnd()) * (n - 2));
            const px = pts[j * 2];
            const py = pts[j * 2 + 1];
            const a0 = Math.atan2(pts[j * 2 + 3] - py, pts[j * 2 + 2] - px);
            const sd = rnd() < 0.5 ? -1 : 1;
            const L = Ls[j];
            const hw = (w0 + (w1 - w0) * (L / len)) * Math.min(1, (len - L) / 9 + 0.15);
            const tb = tAt(L) + 30;
            const sx = px - Math.sin(a0) * sd * hw;
            const sy = py + Math.cos(a0) * sd * hw;
            const hl = 6 + 14 * rnd();
            const hp = hairPath(rnd, sx, sy, a0 + sd * (0.7 + 0.6 * rnd()), hl);
            hairs.push({ pts: hp, tb, w: 0.75 + 0.25 * rnd() });
            if (hl > 12 && rnd() < 0.6) {
                const m = (hp.length >> 2) * 2;
                const b = hairPath(rnd, hp[m], hp[m + 1], a0 + sd * (0.2 + 0.5 * rnd()) - sd * 0.9, hl * 0.45);
                hairs.push({ pts: b, tb: tb + 60, w: 0.6 });
            }
        }
        const stepN = Math.max(5, Math.ceil(len / 2 / 15));
        const fog = [];
        for (let j = 0; j < n; j += stepN)
            fog.push(pts[j * 2], pts[j * 2 + 1], Ls[j]);
        if ((n - 1) % stepN)
            fog.push(pts[(n - 1) * 2], pts[(n - 1) * 2 + 1], Ls[n - 1]);
        bands.push({ pts, Ls, len, speed, fog, quad: quadAround(pts, 38), puff: 11 + 3 * rnd() });
    }
    const nd = Math.round(22 + 2 * P);
    for (let i = 0; i < nd; i++) {
        const r = R0 * Math.sqrt(rnd());
        const a = rnd() * TAU;
        seeds.push(at.x + Math.cos(a) * r, at.y + Math.sin(a) * r);
        meta.push({ tb: 40 * (r / R0), lift: 0.4 });
    }
    const keep = [];
    for (let i = 0; i < fence.length; i += 2) {
        const fx = fence[i];
        const fy = fence[i + 1];
        if (Math.hypot(fx - at.x, fy - at.y) < R0 + 2)
            continue;
        let inside = false;
        for (const rw of rows) {
            const dx = fx - rw.x;
            const dy = fy - rw.y;
            if (dx * dx + dy * dy < rw.hw * rw.hw * 0.8) {
                inside = true;
                break;
            }
        }
        if (!inside)
            keep.push(fx, fy);
    }
    for (let i = 0; i < 18; i++) {
        const a = (i / 18) * TAU;
        keep.push(at.x + Math.cos(a) * (R0 + 5), at.y + Math.sin(a) * (R0 + 5));
    }
    const polys = cells(seeds, keep, 9);
    const shards = [];
    for (let i = 0; i < polys.length; i++) {
        const poly = polys[i];
        if (!poly)
            continue;
        const c = centroid(poly);
        let x0 = Infinity;
        let y0 = Infinity;
        let x1 = -Infinity;
        let y1 = -Infinity;
        for (let k = 0; k < poly.length; k += 2) {
            x0 = Math.min(x0, poly[k]);
            x1 = Math.max(x1, poly[k]);
            y0 = Math.min(y0, poly[k + 1]);
            y1 = Math.max(y1, poly[k + 1]);
        }
        const m = meta[i];
        shards.push({
            poly,
            cx: c.cx,
            cy: c.cy,
            x0,
            y0,
            x1,
            y1,
            tb: m.tb,
            lift: m.lift,
            tilt: rnd(),
            rot: (rnd() - 0.5) * 2,
            ox: rnd() - 0.5,
            oy: rnd() - 0.5,
            gone: rnd() < 0.08 + 0.1 * m.lift,
        });
    }
    return { t0: (_d = o.t0) !== null && _d !== void 0 ? _d : 0, at, bands, shards, hairs };
}
function hairPath(rnd, x, y, a, len) {
    const pts = [x, y];
    for (let L = 2; L <= len; L += 2) {
        a += (rnd() - 0.5) * 0.5;
        x += Math.cos(a) * 2;
        y += Math.sin(a) * 2;
        pts.push(x, y);
    }
    return pts;
}
function quadAround(pts, m) {
    const n = pts.length >> 1;
    let dx = pts[n * 2 - 2] - pts[0];
    let dy = pts[n * 2 - 1] - pts[1];
    const dl = Math.hypot(dx, dy) || 1;
    dx /= dl;
    dy /= dl;
    let a0 = Infinity;
    let a1 = -Infinity;
    let b0 = Infinity;
    let b1 = -Infinity;
    for (let i = 0; i < n; i++) {
        const x = pts[i * 2] - pts[0];
        const y = pts[i * 2 + 1] - pts[1];
        const a = x * dx + y * dy;
        const b = -x * dy + y * dx;
        a0 = Math.min(a0, a);
        a1 = Math.max(a1, a);
        b0 = Math.min(b0, b);
        b1 = Math.max(b1, b);
    }
    a0 -= m;
    a1 += m;
    b0 -= m;
    b1 += m;
    const P = (a, b) => [pts[0] + a * dx - b * dy, pts[1] + a * dy + b * dx];
    return [...P(a0, b0), ...P(a1, b0), ...P(a1, b1), ...P(a0, b1)];
}
function piecesOn(plan, r) {
    const out = [];
    const X1 = r.x + r.w;
    const Y1 = r.y + r.h;
    const on = (v, e) => Math.abs(v - e) < 0.01;
    for (const s of plan.shards) {
        if (s.x1 < r.x || s.x0 > X1 || s.y1 < r.y || s.y0 > Y1)
            continue;
        const xy = clipRect(s.poly, r);
        if (!xy)
            continue;
        const c = centroid(xy);
        if (c.area < 0.6)
            continue;
        const n = xy.length >> 1;
        const edges = [];
        const tints = [];
        for (let i = 0; i < n; i++) {
            const j = (i + 1) % n;
            const ax = xy[i * 2];
            const ay = xy[i * 2 + 1];
            const bx = xy[j * 2];
            const by = xy[j * 2 + 1];
            const border = (on(ax, r.x) && on(bx, r.x)) || (on(ax, X1) && on(bx, X1)) || (on(ay, r.y) && on(by, r.y)) || (on(ay, Y1) && on(by, Y1));
            let nx = by - ay;
            let ny = -(bx - ax);
            const nl = Math.hypot(nx, ny) || 1;
            nx /= nl;
            ny /= nl;
            if (nx * ((ax + bx) / 2 - c.cx) + ny * ((ay + by) / 2 - c.cy) < 0) {
                nx = -nx;
                ny = -ny;
            }
            const toL = Math.max(0, nx * LX + ny * LY);
            if (border) {
                edges.push(0);
                tints.push(RIM_LIGHT);
            }
            else if (toL > 0.35) {
                edges.push(0.3 * toL);
                tints.push(RIM_LIGHT);
            }
            else {
                edges.push(0.42);
                tints.push(RIM_MINT);
            }
        }
        out.push({ s, xy, uv: uvOf(xy, r), edges, tints });
    }
    return out;
}
function timeOf(plan, env) {
    return env.still ? RIFT_T.still : env.world.time - plan.t0;
}
const settleOf = (T) => smooth((T - RIFT_T.settle) / RIFT_T.settleMs);
const fadeOf = (T) => 1 - smooth((T - RIFT_T.settle - RIFT_T.settleMs) / RIFT_T.fade);
const stillFade = (it) => {
    const k = it.t / it.life;
    return k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
};
function poseOf(p, tau, S) {
    const s = p.s;
    const open = clamp01(tau / 40) * (1 - S);
    const pop = tau < 90 ? ease(tau / 90) : 0.3 + 0.7 * Math.exp(-(tau - 90) / 220);
    const lift = s.lift * pop * (1 - S);
    let sc = 1 - (0.13 - 0.05 * s.tilt) * open + 0.07 * lift;
    if (s.gone)
        sc += 0.18 * clamp01(tau / 150) * (1 - S);
    const rot = s.rot * (0.05 + 0.2 * lift) * open;
    const ox = s.ox * (0.5 + 2.5 * lift) * open;
    const oy = s.oy * (0.5 + 2.5 * lift) * open - 1.2 * lift;
    const lit = 0.16 * clamp01(0.25 + s.tilt * 0.8 + lift * 0.3) * open;
    return { sc, rot, ox, oy, lit, open };
}
const SCRATCH = [];
function moved(xy, s, q) {
    const c = Math.cos(q.rot) * q.sc;
    const n = Math.sin(q.rot) * q.sc;
    const out = SCRATCH;
    out.length = xy.length;
    for (let i = 0; i < xy.length; i += 2) {
        const dx = xy[i] - s.cx;
        const dy = xy[i + 1] - s.cy;
        out[i] = s.cx + dx * c - dy * n + q.ox;
        out[i + 1] = s.cy + dx * n + dy * c + q.oy;
    }
    return out;
}
function partOf(pts, u) {
    const n = pts.length >> 1;
    const f = clamp01(u) * (n - 1);
    const k = Math.floor(f);
    const out = pts.slice(0, (k + 1) * 2);
    if (k < n - 1) {
        const t = f - k;
        out.push(pts[k * 2] + (pts[k * 2 + 2] - pts[k * 2]) * t, pts[k * 2 + 1] + (pts[k * 2 + 3] - pts[k * 2 + 1]) * t);
    }
    return out;
}
function rgba(c, a) {
    if (Math.max(c[0], c[1], c[2]) < LIGHT_MIN)
        throw new Error(`Тёмный цвет в эффекте: ${c.join(',')}`);
    return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${clamp01(a).toFixed(3)})`;
}
function initRift(it) {
    const b = (it.body);
    const plan = riftPlan(it.o);
    const r = b.rect;
    const pieces = piecesOn(plan, r);
    const hairs = plan.hairs.filter((h) => {
        for (let i = 0; i < h.pts.length; i += 2) {
            const x = h.pts[i];
            const y = h.pts[i + 1];
            if (x >= r.x - 1 && x <= r.x + r.w + 1 && y >= r.y - 1 && y <= r.y + r.h + 1)
                return true;
        }
        return false;
    });
    it.data.rift = { plan, pieces, hairs, snap: null };
}
export const NECRO_2D = {
    rift: {
        clip: true,
        init(it) {
            initRift(it);
        },
        draw(ctx, it, env) {
            const D = it.data.rift;
            if (!D || (!D.pieces.length && !D.hairs.length))
                return;
            const K = it.o.K;
            const T = timeOf(D.plan, env);
            const S = env.still ? 0 : settleOf(T);
            const F = env.still ? stillFade(it) : fadeOf(T);
            if (F <= 0.001)
                return;
            ctx.lineJoin = 'round';
            const seams = new Path2D();
            const holes = new Path2D();
            let open = 0;
            for (const p of D.pieces) {
                const tau = T - p.s.tb;
                if (tau < 0)
                    continue;
                open = Math.max(open, clamp01(tau / 40));
                const path = p.s.gone ? holes : seams;
                path.moveTo(p.xy[0], p.xy[1]);
                for (let i = 2; i < p.xy.length; i += 2)
                    path.lineTo(p.xy[i], p.xy[i + 1]);
                path.closePath();
            }
            const a = open * (1 - S) * F;
            if (a > 0.001) {
                ctx.fillStyle = rgba(K.glow, 0.85 * a);
                ctx.fill(holes);
                ctx.globalCompositeOperation = 'lighter';
                ctx.lineWidth = 1;
                ctx.strokeStyle = rgba(K.glow, 0.75 * a);
                ctx.stroke(seams);
                ctx.lineWidth = 0.5;
                ctx.strokeStyle = rgba(K.core, 0.6 * a);
                ctx.stroke(seams);
            }
            ctx.globalCompositeOperation = 'lighter';
            ctx.lineCap = 'round';
            for (const h of D.hairs) {
                const tau = T - h.tb;
                if (tau < 0)
                    continue;
                const pts = env.still ? h.pts : partOf(h.pts, ease(tau / 120));
                if (pts.length < 4)
                    continue;
                ctx.beginPath();
                ctx.moveTo(pts[0], pts[1]);
                for (let i = 2; i < pts.length; i += 2)
                    ctx.lineTo(pts[i], pts[i + 1]);
                ctx.lineWidth = h.w;
                ctx.strokeStyle = rgba(K.glow, 0.7 * (1 - S) * F);
                ctx.stroke();
            }
        },
    },
    riftFog: {
        life: RIFT_T.melt + RIFT_T.meltMs + 100,
        draw(ctx, it, env) {
            const plan = riftPlan(it.o);
            const T = timeOf(plan, env);
            const aF = env.still ? stillFade(it) : smooth(T / 150) * (1 - smooth((T - RIFT_T.melt) / RIFT_T.meltMs));
            if (aF <= 0.001)
                return;
            const blob = (x, y, R, a) => {
                const g = ctx.createRadialGradient(x, y, 0, x, y, R);
                g.addColorStop(0, rgba(FOG, a));
                g.addColorStop(1, rgba(FOG, 0));
                ctx.fillStyle = g;
                ctx.fillRect(x - R, y - R, R * 2, R * 2);
            };
            blob(plan.at.x, plan.at.y, 28, 0.28 * aF);
            for (const b of plan.bands) {
                const Lf = env.still ? b.len : b.len * ease((T * b.speed) / RIFT_T.run);
                for (let i = 0; i < b.fog.length; i += 3) {
                    if (b.fog[i + 2] > Lf)
                        break;
                    blob(b.fog[i], b.fog[i + 1], 13, 0.14 * aF);
                }
            }
        },
    },
};
export const NECRO = {
    rift: {
        init(it, env) {
            const D = it.data.rift;
            if (D && D.pieces.length && !env.still)
                D.snap = env.snap((it.body));
        },
        draw(g, it, env) {
            var _a;
            const D = it.data.rift;
            if (!D || (!D.pieces.length && !D.hairs.length))
                return;
            const K = it.o.K;
            const T = timeOf(D.plan, env);
            const S = env.still ? 0 : settleOf(T);
            const F = env.still ? stillFade(it) : fadeOf(T);
            if (F <= 0.001)
                return;
            g.over();
            const U = { a: [1, env.still ? 0 : T / 1000, env.still ? 1 : 0, env.low ? 1 : 0], k1: K.glow, k2: K.core };
            for (const p of D.pieces) {
                const tau = T - p.s.tb;
                if (tau < 0)
                    continue;
                g.matPoly('riftLava', p.xy, U, 0.92 * clamp01(tau / 50) * (1 - S) * F, p.s.gone ? 1 : 0);
            }
            const src = (_a = D.snap) === null || _a === void 0 ? void 0 : _a.canvas;
            if (src && !env.still) {
                for (const p of D.pieces) {
                    const tau = T - p.s.tb;
                    if (tau < 0)
                        continue;
                    const q = poseOf(p, tau, S);
                    let a = F;
                    if (p.s.gone)
                        a *= Math.max(1 - clamp01(tau / 150), S);
                    if (a <= 0.001)
                        continue;
                    g.texPoly(src, moved(p.xy, p.s, q), p.uv, a, q.lit, q.open, { tint: FACE, rimTint: p.tints, edges: p.edges });
                }
            }
            g.add();
            for (const h of D.hairs) {
                const tau = T - h.tb;
                if (tau < 0)
                    continue;
                const pts = env.still ? h.pts : partOf(h.pts, ease(tau / 120));
                if (pts.length < 4)
                    continue;
                const a = (1 - S) * F;
                g.line(pts, h.w, K.glow, 0.7 * a, 0.5);
                g.line(pts, h.w * 0.45, K.core, 0.55 * a, 0);
            }
        },
    },
    riftFog: {
        draw(g, it, env) {
            const plan = riftPlan(it.o);
            const T = timeOf(plan, env);
            const aF = env.still ? stillFade(it) : smooth(T / 150) * (1 - smooth((T - RIFT_T.melt) / RIFT_T.meltMs));
            if (aF <= 0.001)
                return;
            const ts = env.still ? 0 : T / 1000;
            const low = env.low ? 1 : 0;
            const seed = ((plan.at.x * 0.37 + plan.at.y * 0.11) % 40) + 3;
            g.over();
            const { x, y } = plan.at;
            g.mat('riftFog', x - 44, y - 44, 88, 88, { a: [aF, ts, low, seed], b: [0, 0, 1, 0], c: [x, y, 1.1, 0], s: [], k1: FOG, k2: FOG_LIT, k3: CHIP });
            for (const b of plan.bands) {
                const tEnd = RIFT_T.run / b.speed;
                const Lf = env.still ? b.len : b.len * ease(T / tEnd);
                const s = [];
                for (let i = 3; i < b.fog.length; i += 3) {
                    const L0 = b.fog[i - 1];
                    const L1 = b.fog[i + 2];
                    if (L0 >= Lf)
                        break;
                    const u = L1 > Lf ? (Lf - L0) / Math.max(1e-3, L1 - L0) : 1;
                    s.push([b.fog[i - 3], b.fog[i - 2], b.fog[i - 3] + (b.fog[i] - b.fog[i - 3]) * u, b.fog[i - 2] + (b.fog[i + 1] - b.fog[i - 2]) * u]);
                }
                if (!s.length)
                    continue;
                const end = s[s.length - 1];
                const fa = env.still ? 0 : 0.95 * (T < tEnd ? 1 : 1 - smooth((T - tEnd) / 300));
                g.matQuad('riftFog', b.quad, { a: [aF, ts, low, seed + b.puff], b: [end[2], end[3], b.puff, fa], c: [0, 0, 0, 0], s, k1: FOG, k2: FOG_LIT, k3: CHIP });
            }
        },
    },
};
