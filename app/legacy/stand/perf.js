// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: stand/perf.js
export const SAMPLES = [2, 5, 9, 15, 24, 36, 54, 80, 120, 180, 260];
const FRAME = 1000 / 60;
const START = 8;
const STORE = 'app-stand-bench';
const r = (v, d = 2) => Number(v.toFixed(d));
function target(S) {
    var _a;
    const b = (_a = S.world.bodies.find((x) => x.name === 'dex')) !== null && _a !== void 0 ? _a : S.world.bodies.find((x) => x.kind === 'card');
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
    const play = async (at, each) => {
        var _a;
        start = [];
        calm(S);
        const p = target(S);
        S.strikeAt({ kind, x: p.x, y: p.y, power: (_a = o.power) !== null && _a !== void 0 ? _a : 3 });
        const frames = [];
        M.sync();
        for (let f = 1; f <= 900; f++) {
            const t0 = performance.now();
            S.clock.advance(FRAME);
            if (f <= START) {
                M.sync();
                start.push(performance.now() - t0);
            }
            const tick = performance.now() - t0;
            const L = M.last;
            if (L.items)
                frames.push({ tick, js: L.js, calls: L.calls, verts: L.verts, px: L.px });
            if (at.includes(f) && S.strikes.overlay.busy) {
                const stop = each(f);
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
    const samples = [];
    const frames = await play(SAMPLES, (f) => {
        var _a;
        const px = M.last.px;
        const p = M.profile({ ms: (_a = o.ms) !== null && _a !== void 0 ? _a : 10, runs: false });
        if (p)
            samples.push({ f, ms: p.frame, blank: p.blank, unit: p.unit, js: p.js, px });
    });
    const begin = start;
    const heavy = samples.reduce((a, b) => (!a || b.ms > a.ms ? b : a), (null));
    let runs = [];
    const scale = [];
    if (heavy) {
        await play([heavy.f], () => {
            var _a, _b;
            const p = M.profile({ ms: (_a = o.ms) !== null && _a !== void 0 ? _a : 10, budget: o.budget });
            if (p)
                runs = p.runs;
            if (o.scale !== false) {
                const full = M.cap;
                const native = Math.min(full, globalThis.devicePixelRatio || 1);
                for (const d of [native, 2, 1.5, 1].filter((d, i) => i === 0 || d < native)) {
                    M.cap = d;
                    const q = M.profile({ ms: (_b = o.ms) !== null && _b !== void 0 ? _b : 10, runs: false });
                    if (q)
                        scale.push([d, r(q.frame)]);
                }
                M.cap = full;
                M.profile({ ms: 1, runs: false });
            }
            return true;
        });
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
export function realRun(S) {
    if (S.clock.virtual)
        throw new Error('Замер плавности идёт в настоящем времени: открой стенд без ?clock=virtual');
    const { world, strikes } = S;
    S.setMode('dmg');
    const gaps = [];
    const where = {};
    let first = true;
    let t = 0;
    const offWake = world.on('wake', () => (first = true));
    const offFrame = world.on('frame', (dt) => {
        var _a;
        if (!first) {
            gaps.push(dt);
            t += dt;
            if (dt > world.slowLimit) {
                const kind = S.DAMAGE_ORDER[Math.min(S.DAMAGE_ORDER.length - 1, Math.floor(t / 1250))];
                where[kind] = ((_a = where[kind]) !== null && _a !== void 0 ? _a : 0) + 1;
            }
        }
        first = false;
    });
    return new Promise((resolve) => {
        (document.getElementById('all')).click();
        const done = () => {
            if (world.awake || strikes.busy)
                return void setTimeout(done, 300);
            offWake();
            offFrame();
            const sorted = [...gaps].sort((a, b) => a - b);
            const at = (q) => { var _a; return (_a = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))]) !== null && _a !== void 0 ? _a : 0; };
            const slow = gaps.filter((g) => g > world.slowLimit).length;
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
                weak: strikes.overlay.slow,
                dpr: strikes.overlay.dpr,
                where,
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
const breath = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
async function benchLayers(S) {
    const ui = panel();
    const kinds = {};
    let i = 0;
    for (const kind of S.DAMAGE_ORDER) {
        ui.text.textContent = `Шаг 1 из 2: меряю слои, ${++i} из ${S.DAMAGE_ORDER.length} (${S.DAMAGE[kind].name}).\nЭкран мигает, это нормально. Не сворачивай страницу.`;
        await breath();
        kinds[kind] = await profileKind(S, kind, { ms: 8, budget: 700, rest: breath });
    }
    const L = S.strikes.overlay.meter.last;
    try {
        sessionStorage.setItem(STORE, JSON.stringify({ v: 1, when: new Date().toISOString(), ...deviceInfo(S), canvas: [L.w, L.h], kinds }));
    }
    catch (_a) {
    }
    const q = new URLSearchParams(location.search);
    q.delete('clock');
    q.set('bench', '2');
    location.search = q.toString();
}
export function summary(rep, S) {
    var _a, _b, _c, _d;
    const lines = [];
    const real = rep.real;
    if (real) {
        lines.push(`Плавность: ${real.frames} кадров, долгих ${real.slow} (${real.share}%). Обычный кадр ${real.p50} мс, худший ${real.max} мс.`);
        lines.push(`Чёткость в конце: ${real.dpr}. ${real.weak ? 'Телефон признан слабым.' : 'Слабым телефон не признан.'}`);
    }
    if (rep.kinds) {
        const worst = Object.entries(rep.kinds)
            .map(([kind, k]) => { var _a; return ([kind, Math.max(0, ...((_a = k.start) !== null && _a !== void 0 ? _a : []))]); })
            .sort((a, b) => b[1] - a[1])[0];
        if (worst)
            lines.push(`Самое тяжёлое начало удара: ${(_b = (_a = S.DAMAGE[worst[0]]) === null || _a === void 0 ? void 0 : _a.name) !== null && _b !== void 0 ? _b : worst[0]}, ${worst[1]} мс на кадр.`);
        lines.push('', 'Самый тяжёлый кадр каждого вида (мс вместе с видеокартой) и что в нём дороже всего:');
        const rows = Object.entries(rep.kinds)
            .filter(([, k]) => k.heavy)
            .sort((a, b) => b[1].heavy.ms - a[1].heavy.ms);
        for (const [kind, k] of rows) {
            const top = k.heavy.top[0];
            lines.push(`${(_d = (_c = S.DAMAGE[kind]) === null || _c === void 0 ? void 0 : _c.name) !== null && _d !== void 0 ? _d : kind}: ${k.heavy.ms} мс, ${k.mpx[1]} млн точек` + (top ? `\n    дороже всего ${top[0]}: ${top[1]} мс` : ''));
        }
    }
    return lines.join('\n');
}
async function benchReal(S) {
    var _a;
    const ui = panel();
    ui.box.style.bottom = 'auto';
    ui.text.textContent = 'Шаг 2 из 2: все 13 видов подряд в настоящем времени. Около 20 секунд, экран не трогай.';
    let rep = {};
    try {
        rep = JSON.parse((_a = sessionStorage.getItem(STORE)) !== null && _a !== void 0 ? _a : '{}');
    }
    catch (_b) {
        rep = {};
    }
    if (!rep.ua)
        rep = { v: 1, when: new Date().toISOString(), ...deviceInfo(S) };
    await breath();
    rep.real = await realRun(S);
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
    if (bench === '1')
        void benchLayers(S);
    else if (bench === '2')
        void benchReal(S);
    else
        hud(S);
}
