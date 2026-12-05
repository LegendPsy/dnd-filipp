// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: stand/perf.js
export const SAMPLES = [2, 5, 9, 15, 24, 36, 54, 80, 120, 180, 260];
const FRAME = 1000 / 60;
const START = 8;
const HEAD = 10;
const LATE = 24;
const STORE = 'app-stand-bench';
const LOADS = 'app-stand-loads';
const WAKE = 8;
const WAKE_PAUSE = 300;
const VERSION = 5;
const TUNES = [
    ['off', []],
    ['scissor', ['scissor']],
    ['kids', ['scissor', 'kids']],
    ['cache', ['scissor', 'kids', 'cache']],
    ['all', ['scissor', 'kids', 'cache', 'early']],
    ['split', ['scissor', 'kids', 'cache', 'early', 'split']],
];
const SWITCHES = ['scissor', 'kids', 'split', 'cache', 'early'];
const ALL_OFF = SWITCHES.join(',');
export const PANEL_KINDS = ['acid', 'blunt', 'cold'];
const r = (v, d = 2) => Number(v.toFixed(d));
function target(S, panel = false) {
    var _a;
    const find = (name) => S.world.bodies.find((x) => x.name === name);
    const b = (_a = find('dex')) !== null && _a !== void 0 ? _a : S.world.bodies.find((x) => x.kind === 'card');
    const P = find('panel');
    const first = find('str');
    if (panel && P && first)
        return { x: (first.rect.x + first.rect.w + b.rect.x) / 2, y: P.rect.y + (first.rect.y - P.rect.y) / 2 + first.rect.h * 0.5 };
    return { x: b.rect.x + b.rect.w * 0.55, y: b.rect.y + b.rect.h * 0.4 };
}
function calm(S) {
    S.strikes.clear();
    for (let i = 0; i < 900 && (S.world.awake || S.strikes.busy); i++)
        S.clock.advance(FRAME);
}
export async function profileKind(S, kind, o = {}) {
    var _a;
    if (!S.clock.virtual)
        throw new Error('Замер по слоям идёт по шагам: открой стенд с ?clock=virtual&seed=3');
    const M = S.strikes.overlay.meter;
    M.on = true;
    S.setMode('dmg');
    let start = [];
    let page = [];
    let firsts = 0;
    const play = async (at, each) => {
        var _a;
        start = [];
        page = [];
        firsts = 0;
        calm(S);
        const p = target(S, o.panel);
        S.strikeAt({ kind, x: p.x, y: p.y, power: (_a = o.power) !== null && _a !== void 0 ? _a : 3 });
        const frames = [];
        M.sync();
        for (let f = 1; f <= 900; f++) {
            const t0 = performance.now();
            S.clock.advance(FRAME);
            const L = M.last;
            const self = L.items ? L.self : 0;
            if (f <= START) {
                page.push(Math.max(0, performance.now() - t0 - self));
                M.sync();
                start.push(Math.max(0, performance.now() - t0 - self));
                firsts += L.firsts;
            }
            const tick = Math.max(0, performance.now() - t0 - self);
            if (L.items)
                frames.push({ tick, js: L.js, calls: L.calls, verts: L.verts, px: L.px });
            if (at.includes(f) && S.strikes.overlay.busy) {
                const stop = await each(f);
                if (o.rest)
                    await o.rest();
                if (stop)
                    break;
            }
            if (!S.world.awake && !S.strikes.busy)
                break;
        }
        return frames;
    };
    let begin = null;
    let beginJs = [];
    let beginFirsts = 0;
    if (o.starts !== false) {
        await play([START], () => true);
        begin = start;
        beginJs = page;
        beginFirsts = firsts;
    }
    const samples = [];
    const frames = await play(SAMPLES, (f) => {
        var _a;
        const px = M.last.px;
        const p = M.profile({ ms: (_a = o.ms) !== null && _a !== void 0 ? _a : 10, runs: false });
        if (p)
            samples.push({ f, ms: p.frame, blank: p.blank, unit: p.unit, js: p.js, px });
    });
    if (!begin) {
        begin = start;
        beginJs = page;
        beginFirsts = firsts;
    }
    const heavy = samples.reduce((a, b) => (!a || b.ms > a.ms ? b : a), (null));
    let runs = [];
    const scale = [];
    const tune = [];
    let wake = [];
    if (heavy) {
        await play([heavy.f], async () => {
            var _a, _b, _c, _d;
            if (o.runs !== false) {
                const p = M.profile({ ms: (_a = o.ms) !== null && _a !== void 0 ? _a : 10, budget: o.budget });
                if (p)
                    runs = p.runs;
            }
            if (o.tune !== false) {
                const T = M.tune;
                const keep = { ...T };
                const got = {};
                for (const [name, on] of [...TUNES, ...[...TUNES].reverse()]) {
                    for (const k of SWITCHES)
                        T[k] = on.includes(k);
                    const q = M.profile({ ms: (_b = o.ms) !== null && _b !== void 0 ? _b : 10, runs: false });
                    if (q)
                        ((_c = got[name]) !== null && _c !== void 0 ? _c : (got[name] = [])).push([q.frame, q.js, M.last.px / 1e6, M.last.calls]);
                }
                for (const [name] of TUNES) {
                    const g = got[name];
                    if (!g)
                        continue;
                    const mean = (i) => g.reduce((s, x) => s + x[i], 0) / g.length;
                    tune.push([name, r(mean(0)), r(mean(1)), r(g[0][2]), g[0][3], r(Math.abs(g[0][0] - g[g.length - 1][0]))]);
                }
                Object.assign(T, keep);
                M.profile({ ms: 1, runs: false });
            }
            if (o.scale !== false) {
                const full = M.cap;
                const native = Math.min(full, globalThis.devicePixelRatio || 1);
                for (const d of [native, 2, 1.5, 1].filter((d, i) => i === 0 || d < native)) {
                    M.cap = d;
                    const q = M.profile({ ms: (_d = o.ms) !== null && _d !== void 0 ? _d : 10, runs: false });
                    if (q)
                        scale.push([d, r(q.frame)]);
                }
                M.cap = full;
                M.profile({ ms: 1, runs: false });
            }
            if (o.wake !== false && typeof M.once === 'function') {
                const row = () => Array.from({ length: WAKE }, () => r(M.once(), 1));
                M.once();
                const busy = row();
                await new Promise((resolve) => setTimeout(resolve, WAKE_PAUSE));
                wake = [busy, row()];
            }
            return true;
        });
    }
    let again = [];
    let fresh = [];
    let againJs = [];
    let freshJs = [];
    if (o.starts !== false) {
        await play([START], () => true);
        again = start;
        againJs = page;
        M.forget();
        if (M.presnapping)
            M.presnap();
        await play([START], () => true);
        fresh = start;
        freshJs = page;
    }
    calm(S);
    const by = {};
    for (const x of runs) {
        const k = `${x.tag}/${x.prog}${x.add ? '+' : ''}`;
        (_a = by[k]) !== null && _a !== void 0 ? _a : (by[k] = { ms: 0, px: 0, n: 0 });
        by[k].ms += x.ms;
        by[k].px += x.px;
        by[k].n++;
    }
    const n = Math.max(1, frames.length);
    const avg = (k) => frames.reduce((s, x) => s + x[k], 0) / n;
    const max = (k) => frames.reduce((s, x) => Math.max(s, x[k]), 0);
    return {
        frames: frames.length,
        start: begin.map((v) => r(v, 1)),
        startJs: beginJs.map((v) => r(v, 1)),
        firsts: beginFirsts,
        again: again.map((v) => r(v, 1)),
        againJs: againJs.map((v) => r(v, 1)),
        fresh: fresh.map((v) => r(v, 1)),
        freshJs: freshJs.map((v) => r(v, 1)),
        js: [r(avg('js')), r(max('js'))],
        tick: [r(avg('tick')), r(max('tick'))],
        calls: [Math.round(avg('calls')), max('calls')],
        verts: [Math.round(avg('verts')), max('verts')],
        mpx: [r(avg('px') / 1e6), r(max('px') / 1e6)],
        curve: samples.map((s) => [s.f, r(s.ms)]),
        heavy: heavy
            ? {
                f: heavy.f,
                ms: r(heavy.ms),
                blank: r(heavy.blank),
                unit: r(heavy.unit, 3),
                fills: r(Math.max(0, heavy.ms - heavy.blank) / Math.max(heavy.unit, 1e-3), 1),
                js: r(heavy.js),
                mpx: r(heavy.px / 1e6),
                top: Object.entries(by)
                    .sort((a, b) => b[1].ms - a[1].ms)
                    .slice(0, 8)
                    .map(([k, v]) => [k, r(v.ms), r(v.px / 1e6, 3), v.n]),
            }
            : null,
        scale,
        tune,
        wake,
    };
}
export function deviceInfo(S) {
    const M = S.strikes.overlay.meter;
    return {
        ua: navigator.userAgent,
        screen: [innerWidth, innerHeight, r(devicePixelRatio || 1)],
        gpu: M.gpu,
        cores: navigator.hardwareConcurrency || 0,
    };
}
function spread(a) {
    if (!a.length)
        return [0, 0, 0];
    const s = [...a].sort((x, y) => x - y);
    const at = (q) => s[Math.min(s.length - 1, Math.floor(s.length * q))];
    return [r(at(0.5), 1), r(at(0.95), 1), r(s[s.length - 1], 1)];
}
export function realRun(S) {
    if (S.clock.virtual)
        throw new Error('Замер плавности идёт в настоящем времени: открой стенд без ?clock=virtual');
    const { world, strikes } = S;
    S.setMode('dmg');
    const gaps = [];
    const where = {};
    const head = {};
    let peak = 0;
    const late = [];
    const cost = { work: ([]), render: ([]), lag: ([]) };
    let prev = null;
    let pending = null;
    let lag = 0;
    const chan = new MessageChannel();
    chan.port1.onmessage = () => {
        if (!pending)
            return;
        pending.render = performance.now() - pending.end;
        cost.render.push(pending.render);
        pending = null;
    };
    const tick = world._tick;
    world._tick = (t) => {
        const a = performance.now();
        lag = Math.max(0, a - t);
        tick(t);
        const b = performance.now();
        prev = { work: b - a, render: -1, end: b };
        cost.work.push(prev.work);
        cost.lag.push(lag);
        pending = prev;
        chan.port2.postMessage(0);
    };
    const hist = {};
    const snaps0 = strikes.overlay.meter.snaps;
    let first = true;
    let lastAt = 0;
    const t0 = world.time;
    const offWake = world.on('wake', () => (first = true));
    const offFrame = world.on('frame', (dt) => {
        var _a, _b, _c;
        const now = performance.now();
        if (!first) {
            gaps.push(dt);
            const real = now - lastAt;
            if (real > peak)
                peak = real;
            const i = Math.min(S.DAMAGE_ORDER.length - 1, Math.floor((world.time - t0) / 1250));
            const kind = S.DAMAGE_ORDER[i];
            const h = ((_a = head[kind]) !== null && _a !== void 0 ? _a : (head[kind] = []));
            const ms = Math.round(real);
            if (h.length < HEAD)
                h.push(ms);
            hist[ms] = ((_b = hist[ms]) !== null && _b !== void 0 ? _b : 0) + 1;
            if (real > world.slowLimit) {
                const p = prev;
                late.push([kind, Math.round(world.time - t0 - i * 1250), ms, p ? Math.round(p.work) : -1, p ? Math.round(p.render) : -1, Math.round(lag)]);
            }
            if (dt > world.slowLimit)
                where[kind] = ((_c = where[kind]) !== null && _c !== void 0 ? _c : 0) + 1;
        }
        lastAt = now;
        first = false;
    });
    return new Promise((resolve) => {
        (document.getElementById('all')).click();
        const done = () => {
            if (world.awake || strikes.busy)
                return void setTimeout(done, 300);
            offWake();
            offFrame();
            world._tick = tick;
            chan.port1.close();
            chan.port2.close();
            const sorted = [...gaps].sort((a, b) => a - b);
            const at = (q) => { var _a; return (_a = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))]) !== null && _a !== void 0 ? _a : 0; };
            const slow = gaps.filter((g) => g > world.slowLimit).length;
            const snaps = strikes.overlay.meter.snaps;
            resolve({
                frames: gaps.length,
                step: r(Number.isFinite(world.frameStep) ? world.frameStep : 0),
                limit: r(world.slowLimit),
                slow,
                share: r((slow / Math.max(1, gaps.length)) * 100, 1),
                p50: r(at(0.5), 1),
                p95: r(at(0.95), 1),
                p99: r(at(0.99), 1),
                max: r(at(1), 1),
                peak: r(peak, 0),
                weak: strikes.overlay.slow,
                dpr: strikes.overlay.dpr,
                where,
                head,
                late: late.sort((a, b) => b[2] - a[2]).slice(0, LATE),
                cost: { work: spread(cost.work), render: spread(cost.render), lag: spread(cost.lag) },
                hist: Object.entries(hist)
                    .map(([ms, n]) => [Number(ms), n])
                    .sort((a, b) => a[0] - b[0]),
                snaps: [snaps.hot - snaps0.hot, snaps.calm - snaps0.calm],
            });
        };
        setTimeout(done, S.DAMAGE_ORDER.length * 1250 + 1500);
    });
}
function el(tag, style, text = '') {
    const e = document.createElement(tag);
    Object.assign(e.style, style);
    if (text)
        e.textContent = text;
    return e;
}
const BOX = ({
    position: 'fixed',
    left: '0',
    right: '0',
    top: '0',
    zIndex: '60',
    padding: 'calc(env(safe-area-inset-top, 0px) + 4px) 8px 4px',
    font: '11px/1.35 ui-monospace, Menlo, Consolas, monospace',
    color: '#f4ecd8',
    background: 'rgba(21, 19, 27, 0.9)',
    pointerEvents: 'none',
    whiteSpace: 'pre-wrap',
});
const BTN = ({
    pointerEvents: 'auto',
    font: '600 13px/1 system-ui, sans-serif',
    color: '#15131b',
    background: '#f6deac',
    border: '0',
    borderRadius: '8px',
    padding: '8px 12px',
    margin: '4px 6px 0 0',
});
function hud(S) {
    const { world, strikes } = S;
    const M = strikes.overlay.meter;
    M.on = true;
    const box = el('div', BOX);
    const text = el('div', {});
    const go = el('button', BTN, 'Замер');
    box.append(text, go);
    document.body.append(box);
    go.addEventListener('click', () => {
        const q = new URLSearchParams(location.search);
        q.delete('perf');
        q.set('clock', 'virtual');
        q.set('seed', '3');
        q.set('bench', '1');
        location.search = q.toString();
    });
    let frames = 0;
    let slow = 0;
    let ema = 0;
    let peak = { gap: 0, px: 0, calls: 0, verts: 0, js: 0 };
    let shownAt = 0;
    const show = () => {
        const L = M.last;
        const screen = Math.max(1, L.w * L.h);
        text.textContent =
            `кадр ${ema.toFixed(1)} мс (шаг экрана ${Number.isFinite(world.frameStep) ? world.frameStep.toFixed(1) : '?'}) · долгих ${slow} из ${frames}` +
                ` · чёткость ${r(L.dpr)}${strikes.overlay.slow ? ' (телефон признан слабым)' : ''}\n` +
                `рисунков ${L.items} · вызовов ${L.calls} · вершин ${L.verts} · закрашено ${(L.px / 1e6).toFixed(2)} млн точек (${(L.px / screen).toFixed(1)} экрана) · страница ${L.js.toFixed(1)} мс\n` +
                `пик: кадр ${peak.gap.toFixed(0)} мс · ${(peak.px / 1e6).toFixed(2)} млн точек · ${peak.calls} вызовов · ${peak.verts} вершин · страница ${peak.js.toFixed(1)} мс`;
    };
    world.on('wake', () => {
        frames = 0;
        slow = 0;
        peak = { gap: 0, px: 0, calls: 0, verts: 0, js: 0 };
    });
    world.on('frame', (dt) => {
        frames++;
        if (frames > 1) {
            ema = ema ? ema * 0.9 + dt * 0.1 : dt;
            if (dt > world.slowLimit)
                slow++;
            peak.gap = Math.max(peak.gap, dt);
        }
        const L = M.last;
        peak.px = Math.max(peak.px, L.px);
        peak.calls = Math.max(peak.calls, L.calls);
        peak.verts = Math.max(peak.verts, L.verts);
        peak.js = Math.max(peak.js, L.js);
        const now = performance.now();
        if (now - shownAt > 250) {
            shownAt = now;
            show();
        }
    });
    world.on('sleep', show);
    show();
}
function panel() {
    const box = el('div', { ...BOX, bottom: '0', overflow: 'auto', pointerEvents: 'auto', fontSize: '12px' });
    const head = el('div', { font: '600 15px/1.3 system-ui, sans-serif', marginBottom: '6px' }, 'Замер скорости');
    const text = el('div', {});
    box.append(head, text);
    document.body.append(box);
    return { box, head, text };
}
function noteLoad(S, tag) {
    var _a;
    const L = S.loaded;
    if (!L)
        return;
    try {
        const list = tag === 'perf' ? [] : JSON.parse((_a = sessionStorage.getItem(LOADS)) !== null && _a !== void 0 ? _a : '[]');
        list.push([tag, Math.round(L.warm), Math.round(L.ready)]);
        sessionStorage.setItem(LOADS, JSON.stringify(list.slice(-8)));
    }
    catch (_b) {
    }
}
function loads() {
    var _a;
    try {
        const list = JSON.parse((_a = sessionStorage.getItem(LOADS)) !== null && _a !== void 0 ? _a : '[]');
        return Array.isArray(list) ? list : [];
    }
    catch (_b) {
        return [];
    }
}
const breath = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
async function benchLayers(S) {
    const ui = panel();
    const kinds = {};
    let i = 0;
    for (const kind of S.DAMAGE_ORDER) {
        ui.text.textContent = `Шаг 1 из 3: меряю слои, ${++i} из ${S.DAMAGE_ORDER.length} (${S.DAMAGE[kind].name}).\nЭкран мигает, это нормально. Не сворачивай страницу.`;
        await breath();
        kinds[kind] = await profileKind(S, kind, { ms: 8, budget: 700, rest: breath });
    }
    const onPanel = {};
    for (const kind of PANEL_KINDS) {
        ui.text.textContent = `Шаг 1 из 3: удар по панели (${S.DAMAGE[kind].name}).\nЭкран мигает, это нормально. Не сворачивай страницу.`;
        await breath();
        const k = await profileKind(S, kind, { ms: 8, runs: false, scale: false, starts: false, wake: false, panel: true, power: 5, rest: breath });
        onPanel[kind] = { heavy: k.heavy && { f: k.heavy.f, ms: k.heavy.ms, mpx: k.heavy.mpx }, mpx: k.mpx, calls: k.calls, tune: k.tune };
    }
    const L = S.strikes.overlay.meter.last;
    try {
        sessionStorage.setItem(STORE, JSON.stringify({ v: VERSION, when: new Date().toISOString(), ...deviceInfo(S), canvas: [L.w, L.h], kinds, panel: onPanel }));
    }
    catch (_a) {
    }
    const q = new URLSearchParams(location.search);
    q.delete('clock');
    q.set('bench', '2');
    q.set('off', ALL_OFF);
    location.search = q.toString();
}
export function summary(rep, S) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u;
    const lines = [];
    const real = rep.real;
    if (real) {
        lines.push(`Плавность: ${real.frames} кадров, долгих ${real.slow} (${real.share}%). Обычный кадр ${real.p50} мс, худший ${(_a = real.peak) !== null && _a !== void 0 ? _a : real.max} мс.`);
        lines.push(`Чёткость в конце: ${real.dpr}. ${real.weak ? 'Телефон признан слабым.' : 'Слабым телефон не признан.'}`);
    }
    if (real === null || real === void 0 ? void 0 : real.head) {
        const jerk = Object.entries(real.head)
            .map(([kind, h]) => ([kind, Math.max(0, ...(h))]))
            .sort((a, b) => b[1] - a[1])[0];
        if (jerk)
            lines.push(`Самый долгий кадр в начале удара (настоящее время): ${(_c = (_b = S.DAMAGE[jerk[0]]) === null || _b === void 0 ? void 0 : _b.name) !== null && _c !== void 0 ? _c : jerk[0]}, ${jerk[1]} мс.`);
    }
    if ((_d = real === null || real === void 0 ? void 0 : real.late) === null || _d === void 0 ? void 0 : _d.length) {
        const [kind, at, ms, work, render] = real.late[0];
        lines.push(`Самый долгий кадр за прогон: ${(_f = (_e = S.DAMAGE[kind]) === null || _e === void 0 ? void 0 : _e.name) !== null && _f !== void 0 ? _f : kind}, через ${at} мс после начала удара, ${ms} мс.`);
        if (work >= 0) {
            const rest = Math.max(0, ms - work - Math.max(0, render));
            lines.push(`Из них страница ${work} мс, вёрстка ${render < 0 ? 'нет замера' : render + ' мс'}, ожидание экрана и видеокарты ${rest} мс.`);
        }
    }
    if (real === null || real === void 0 ? void 0 : real.snaps)
        lines.push(`Карточку пришлось снимать в миг удара: ${real.snaps[0]} раз.`);
    const was = rep.realOff;
    if (was)
        lines.push(`Без ускорений движка было: долгих ${was.slow} из ${was.frames} (${was.share}%), худший кадр ${(_g = was.peak) !== null && _g !== void 0 ? _g : was.max} мс.`);
    if ((_h = rep.loads) === null || _h === void 0 ? void 0 : _h.length) {
        const [, warm, ready] = rep.loads[0];
        const rest = rep.loads.slice(1).map((l) => l[1]);
        lines.push(`Подготовка эффектов при открытии страницы: ${warm} мс (страница готова через ${ready} мс)` + (rest.length ? `; при перезагрузках ${rest.join(', ')} мс.` : '.'));
    }
    if (rep.kinds) {
        let off = 0;
        let on = 0;
        for (const k of Object.values(rep.kinds)) {
            const a = (_j = k.tune) === null || _j === void 0 ? void 0 : _j.find((t) => t[0] === 'off');
            const b = (_k = k.tune) === null || _k === void 0 ? void 0 : _k.find((t) => t[0] === 'all');
            if (a && b) {
                off += a[1];
                on += b[1];
            }
        }
        if (off > 0)
            lines.push(`Самые тяжёлые кадры всех видов вместе: ${r(off, 0)} мс без ускорений, ${r(on, 0)} мс с ними.`);
    }
    if (rep.panel) {
        for (const [kind, k] of Object.entries(rep.panel)) {
            const t = (Object.fromEntries(((_l = k.tune) !== null && _l !== void 0 ? _l : []).map((x) => [x[0], x])));
            if (t.off && t.all)
                lines.push(`Удар по панели, ${(_o = (_m = S.DAMAGE[kind]) === null || _m === void 0 ? void 0 : _m.name) !== null && _o !== void 0 ? _o : kind}: ${t.off[1]} мс без ускорений, ${t.all[1]} мс с ними` + (t.split ? `, ${t.split[1]} мс двумя вызовами.` : '.'));
        }
    }
    if (rep.kinds) {
        const worst = Object.entries(rep.kinds)
            .map(([kind, k]) => { var _a; return ([kind, Math.max(0, ...((_a = k.start) !== null && _a !== void 0 ? _a : []))]); })
            .sort((a, b) => b[1] - a[1])[0];
        if (worst) {
            const k = rep.kinds[worst[0]];
            const top = (a) => ((a === null || a === void 0 ? void 0 : a.length) ? `${Math.max(...a)} мс` : 'нет замера');
            lines.push(`Самое тяжёлое начало удара: ${(_q = (_p = S.DAMAGE[worst[0]]) === null || _p === void 0 ? void 0 : _p.name) !== null && _q !== void 0 ? _q : worst[0]}, ${worst[1]} мс на кадр (первый удар после открытия страницы).`);
            lines.push(`Тот же удар повторно: ${top(k.again)}. По новой карточке: ${top(k.fresh)}.`);
        }
        const woke = Object.entries(rep.kinds)
            .filter(([, k]) => { var _a; return ((_a = k.wake) === null || _a === void 0 ? void 0 : _a.length) === 2 && k.wake[0].length && k.wake[1].length; })
            .map(([kind, k]) => {
            const busy = [...k.wake[0]].sort((a, b) => a - b);
            return ([kind, k.wake[1][0], busy[busy.length >> 1]]);
        })
            .sort((a, b) => b[1] - b[2] - (a[1] - a[2]))[0];
        if (woke)
            lines.push(`Тяжёлый кадр после паузы: ${woke[1]} мс, подряд ${woke[2]} мс (${(_s = (_r = S.DAMAGE[woke[0]]) === null || _r === void 0 ? void 0 : _r.name) !== null && _s !== void 0 ? _s : woke[0]}).`);
        lines.push('', 'Самый тяжёлый кадр каждого вида (мс вместе с видеокартой) и что в нём дороже всего:');
        const rows = Object.entries(rep.kinds)
            .filter(([, k]) => k.heavy)
            .sort((a, b) => b[1].heavy.ms - a[1].heavy.ms);
        for (const [kind, k] of rows) {
            const top = k.heavy.top[0];
            lines.push(`${(_u = (_t = S.DAMAGE[kind]) === null || _t === void 0 ? void 0 : _t.name) !== null && _u !== void 0 ? _u : kind}: ${k.heavy.ms} мс, ${k.mpx[1]} млн точек` + (top ? `\n    дороже всего ${top[0]}: ${top[1]} мс` : ''));
        }
    }
    return lines.join('\n');
}
async function benchReal(S, last) {
    var _a;
    const ui = panel();
    ui.box.style.bottom = 'auto';
    ui.text.textContent = `Шаг ${last ? 3 : 2} из 3: все 13 видов подряд в настоящем времени${last ? '' : ', пока без ускорений'}. Около 20 секунд, экран не трогай.`;
    let rep = {};
    try {
        rep = JSON.parse((_a = sessionStorage.getItem(STORE)) !== null && _a !== void 0 ? _a : '{}');
    }
    catch (_b) {
        rep = {};
    }
    if (!rep.ua)
        rep = { v: VERSION, when: new Date().toISOString(), ...deviceInfo(S) };
    await breath();
    if (!last) {
        rep.realOff = await realRun(S);
        try {
            sessionStorage.setItem(STORE, JSON.stringify(rep));
        }
        catch (_c) {
        }
        const q = new URLSearchParams(location.search);
        q.delete('off');
        q.set('bench', '3');
        location.search = q.toString();
        return;
    }
    rep.real = await realRun(S);
    rep.loads = loads();
    ui.box.style.bottom = '0';
    ui.head.textContent = 'Замер готов';
    const json = JSON.stringify(rep);
    const copy = el('button', BTN, 'Скопировать отчёт');
    const again = el('button', BTN, 'Ещё раз');
    const note = el('div', { margin: '6px 0' }, 'Нажми «Скопировать отчёт» и вставь его в чат.');
    const area = (el('textarea', { width: '100%', height: '90px', font: 'inherit', marginTop: '8px', boxSizing: 'border-box' }));
    area.value = json;
    area.readOnly = true;
    ui.text.textContent = summary(rep, S);
    ui.box.append(note, copy, again, area);
    copy.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(json);
            copy.textContent = 'Скопировано';
        }
        catch (_a) {
            area.focus();
            area.select();
            note.textContent = 'Не получилось скопировать само. Текст ниже выделен: скопируй его и вставь в чат.';
        }
    });
    again.addEventListener('click', () => {
        const q = new URLSearchParams(location.search);
        q.delete('bench');
        q.set('perf', '1');
        location.search = q.toString();
    });
    (window).__bench = rep;
}
export function start(S, q) {
    const bench = q.get('bench');
    noteLoad(S, bench !== null && bench !== void 0 ? bench : 'perf');
    if (bench === '1')
        void benchLayers(S);
    else if (bench === '2')
        void benchReal(S, false);
    else if (bench === '3')
        void benchReal(S, true);
    else
        hud(S);
}
