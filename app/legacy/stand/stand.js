// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: stand/stand.js
var _a, _b;
import { createScene, realClock, virtualClock, createStrikes, DAMAGE, DAMAGE_ORDER } from '../engine/body/index.js';
import { createDice, splitD100 } from '../engine/body/dice/index.js';
import { rollDie } from '../engine/core/dice.js';
import { seeded } from '../engine/body/rand.js';
import { acidSplash } from './proba/acid-splash.js';
import { throwChalk } from './proba/chalk.js';
import { mountTrayDmg } from './tray-dmg.js';
const q = new URLSearchParams(location.search);
const clock = q.get('clock') === 'virtual' ? virtualClock() : realClock();
const seed = q.has('seed') ? Number(q.get('seed')) : undefined;
const still = q.has('still') ? q.get('still') === '1' : undefined;
const root = (document.getElementById('scene'));
const scene = createScene(root, { clock, seed, still });
const world = scene.world;
const board = (document.querySelector('.board'));
const dice = createDice(scene, { table: board, seed: seed === undefined ? undefined : seed + 101 });
const strikes = createStrikes(scene, { dice, gl: q.get('gl') !== '0' });
{
    const tune = (strikes.overlay.meter.tune);
    for (const k of ((_a = q.get('off')) !== null && _a !== void 0 ? _a : '').split(','))
        if (k in tune)
            tune[k] = false;
    for (const k of ((_b = q.get('on')) !== null && _b !== void 0 ? _b : '').split(','))
        if (k in tune)
            tune[k] = true;
}
let power = 3;
const segs = (document.querySelectorAll('.seg[data-power]'));
function showPower() {
    for (const s of segs)
        s.setAttribute('aria-checked', String(Number(s.dataset.power) === power));
}
for (const s of segs) {
    s.addEventListener('click', () => {
        power = Number(s.dataset.power);
        showPower();
    });
}
showPower();
const btnQuake = (document.getElementById('quake'));
const btnSlow = (document.getElementById('slow'));
const btnVibro = (document.getElementById('vibro'));
const status = (document.getElementById('status'));
btnQuake.addEventListener('click', () => scene.quake({ power }));
btnSlow.addEventListener('click', () => {
    const on = btnSlow.getAttribute('aria-pressed') !== 'true';
    btnSlow.setAttribute('aria-pressed', String(on));
    world.timeScale = on ? 0.25 : 1;
});
if (!('vibrate' in navigator))
    btnVibro.hidden = true;
btnVibro.addEventListener('click', () => {
    var _a;
    scene.vibrate = !scene.vibrate;
    btnVibro.setAttribute('aria-pressed', String(scene.vibrate));
    if (scene.vibrate)
        (_a = navigator.vibrate) === null || _a === void 0 ? void 0 : _a.call(navigator, 15);
});
let mode = 'dice';
let kind = 'fire';
let strikeText = '';
const modes = (document.querySelectorAll('.mode'));
const panes = (document.querySelectorAll('.pane'));
const kindBtns = (document.querySelectorAll('.kind[data-kind]'));
function setMode(m) {
    mode = m;
    for (const b of modes)
        b.setAttribute('aria-selected', String(b.dataset.mode === m));
    for (const p of panes)
        p.hidden = !(p.dataset.pane === m || (p.dataset.pane === 'dmg' && (m === 'carry' || m === 'tray')));
    if (m === 'tray') {
        dice.clear();
        trayDmg.show();
    }
    else
        trayDmg.hide();
    status.textContent = m === 'dice' ? 'Нажми: удар · Проведи: толчок · Держи: тянет' : m === 'world' ? toolHint() : kindHint();
}
function kindHint() {
    if (mode === 'tray')
        return `Нажми на вид урона: летит ${trayCount} к${traySides} · «Все» — смесь видов`;
    return mode === 'carry' ? `Нажми на вид урона: летит к8 этого вида` : `${DAMAGE[kind].name} · нажми на панель или проведи пальцем`;
}
function setKind(k) {
    kind = k;
    for (const b of kindBtns)
        b.setAttribute('aria-checked', String(b.dataset.kind === k));
}
for (const b of modes)
    b.addEventListener('click', () => setMode((b.dataset.mode)));
const trayDmg = mountTrayDmg({ scene, root, board, dice });
let traySides = 8;
let trayText = '';
let trayCount = 1;
const tSides = (document.querySelectorAll('.tsides'));
const tCount = (document.querySelectorAll('.tcount'));
function showTray() {
    for (const b of tSides)
        b.setAttribute('aria-checked', String(Number(b.dataset.sides) === traySides));
    for (const b of tCount)
        b.setAttribute('aria-checked', String(Number(b.dataset.count) === trayCount));
    if (mode === 'tray')
        status.textContent = kindHint();
}
for (const b of tSides)
    b.addEventListener('click', () => ((traySides = Number(b.dataset.sides)), showTray()));
for (const b of tCount)
    b.addEventListener('click', () => ((trayCount = Number(b.dataset.count)), showTray()));
const btnTAll = (document.getElementById('tall'));
btnTAll.addEventListener('click', () => {
    const on = btnTAll.getAttribute('aria-pressed') !== 'true';
    btnTAll.setAttribute('aria-pressed', String(on));
    trayDmg.all = on;
});
showTray();
function trayThrow(k) {
    const name = k === 'mix' ? 'смесь видов' : DAMAGE[k].name;
    const label = `${trayCount} к${traySides}, ${name}`;
    status.textContent = trayText = label;
    trayDmg.throw(k, traySides, trayCount).then((v) => {
        trayText = `${label}: ${v} · кубик можно взять пальцем и бросить`;
        if (mode === 'tray')
            status.textContent = trayText;
    });
}
(window).__trayDmg = { api: trayDmg, throw: trayThrow, set: (s, n) => ((traySides = s), (trayCount = n), showTray()), mode: setMode };
for (const b of kindBtns) {
    const K = DAMAGE[String(b.dataset.kind)];
    b.style.setProperty('--k', K.glow.join(', '));
    b.title = K.name;
    b.addEventListener('click', () => {
        setKind(K.id);
        if (mode === 'carry')
            throwSet([8], b, 'one', `к8, ${K.name}`, K.id);
        else if (mode === 'tray')
            trayThrow(K.id);
        else if (!world.awake)
            status.textContent = kindHint();
    });
}
setKind(kind);
function strikeAt(o) {
    strikeText = DAMAGE[o.kind].name;
    resultText = '';
    return strikes.strike(o);
}
let tool = 'acid';
const toolBtns = (document.querySelectorAll('.tool[data-tool]'));
function toolHint() {
    return tool === 'acid' ? 'Брызги кислоты · нажми на карточку: туда полетит пузырь' : 'Мел · проведи пальцем: мел полетит по взмаху';
}
for (const b of toolBtns) {
    b.addEventListener('click', () => {
        tool = (b.dataset.tool);
        for (const x of toolBtns)
            x.setAttribute('aria-checked', String(x === b));
        if (!world.awake)
            status.textContent = toolHint();
    });
}
const fxRnd = seeded(seed === undefined ? (Math.random() * 1e9) | 0 : seed + 404);
const fxWorld = { scene, motes: strikes.motes, rnd: fxRnd };
function handPoint() {
    const F = world.frame;
    return { x: F.x + F.w * 0.5, y: F.y + F.h + 14 };
}
function castAcid(p) {
    strikeText = 'Брызги кислоты';
    resultText = '';
    return acidSplash(fxWorld, { from: handPoint(), to: p, body: world.bodyAt(p.x, p.y) });
}
function flingChalk(p, v) {
    strikeText = 'Мел';
    resultText = '';
    return throwChalk(fxWorld, { from: p, v });
}
const btnAll = (document.getElementById('all'));
let running = false;
btnAll.addEventListener('click', () => {
    if (running)
        return;
    if (mode === 'tray') {
        trayThrow('mix');
        return;
    }
    if (mode === 'carry') {
        running = true;
        btnAll.setAttribute('aria-pressed', 'true');
        DAMAGE_ORDER.forEach((k, i) => {
            world.after(i * 1700, () => {
                setKind(k);
                throwSet([8], btnAll, 'one', `к8, ${DAMAGE[k].name}`, k);
                if (i === DAMAGE_ORDER.length - 1) {
                    running = false;
                    btnAll.setAttribute('aria-pressed', 'false');
                }
            });
        });
        return;
    }
    running = true;
    btnAll.setAttribute('aria-pressed', 'true');
    const spots = world.bodies.filter((b) => b.kind === 'card' && b.rect.w > 0);
    DAMAGE_ORDER.forEach((k, i) => {
        world.after(i * 1250, () => {
            setKind(k);
            const b = spots[i % spots.length];
            const r = b.rect;
            strikeAt({ kind: k, x: r.x + r.w * (0.35 + 0.3 * ((i * 7) % 5) / 4), y: r.y + r.h * 0.45, power });
            if (i === DAMAGE_ORDER.length - 1) {
                running = false;
                btnAll.setAttribute('aria-pressed', 'false');
            }
        });
    });
});
let last = null;
let resultText = '';
function fromButton(btn) {
    const r = btn.getBoundingClientRect();
    return scene.toLocal(r.left + r.width / 2, r.top);
}
function throwSet(sides, btn, mode, label, carry = null) {
    dice.clear();
    const core = sides.map((n) => rollDie(n));
    const roll = dice.throw({ dice: sides.map((n, i) => ({ sides: n, value: core[i], kind: carry })), from: fromButton(btn), dir: { x: 0, y: -1 } });
    const values = sides.flatMap((n, i) => (n === 100 ? splitD100(core[i]) : [core[i]]));
    const me = { label, mode, dice: roll.dice, values };
    last = me;
    resultText = '';
    strikeText = '';
    roll.done.then(() => {
        if (last !== me)
            return;
        if (mode === 'adv' || mode === 'dis') {
            const [a, b] = roll.dice;
            const keepA = mode === 'adv' ? dice.read(a) >= dice.read(b) : dice.read(a) <= dice.read(b);
            const keep = keepA ? a : b;
            dice.dim(keepA ? b : a);
            dice.hop(keep, 1.2);
        }
        resultText = describe(me);
        if (!world.awake)
            showResult();
    });
}
function describe(r) {
    const shown = r.dice.filter((d) => !(d.pair && d.shape.id === 'd10u'));
    const vals = shown.map((d) => dice.read(d));
    if (r.mode === 'adv' || r.mode === 'dis') {
        const keep = r.mode === 'adv' ? Math.max(...vals) : Math.min(...vals);
        return `${r.label}: ${vals[0]} и ${vals[1]} → ${keep}`;
    }
    if (vals.length === 1)
        return `${r.label}: ${vals[0]}`;
    const sum = vals.reduce((a, b) => a + b, 0);
    return `${r.label}: ${sum} (${vals.join(' ')})`;
}
function showResult() {
    status.textContent = resultText ? `${resultText} · кубик можно взять пальцем и бросить` : status.textContent;
}
for (const btn of (document.querySelectorAll('.die-btn[data-roll]'))) {
    btn.addEventListener('click', () => {
        const v = String(btn.dataset.roll);
        if (v === '6x8')
            throwSet([6, 6, 6, 6, 6, 6, 6, 6], btn, 'many', '8к6');
        else
            throwSet([Number(v)], btn, 'one', `к${v}`);
    });
}
const btnAdv = (document.getElementById('adv'));
const btnDis = (document.getElementById('dis'));
const btnReroll = (document.getElementById('reroll'));
btnAdv.addEventListener('click', () => throwSet([20, 20], btnAdv, 'adv', 'Преимущество'));
btnDis.addEventListener('click', () => throwSet([20, 20], btnDis, 'dis', 'Помеха'));
btnReroll.addEventListener('click', () => {
    const r = last;
    const live = r ? r.dice.filter((d) => d.state === 'rest' && !d.dim && !(d.pair && d.shape.id === 'd10u')) : [];
    if (!r || !live.length) {
        throwSet([20], btnReroll, 'one', 'к20');
        return;
    }
    let d = live[0];
    for (const x of live)
        if (dice.read(x) < dice.read(d))
            d = x;
    const before = dice.read(d);
    const value = rollDie(d.pair ? 100 : d.shape.sides);
    if (d.pair) {
        const [t, u] = splitD100(value);
        r.values[r.dice.indexOf(d)] = t;
        r.values[r.dice.indexOf(d.pair)] = u;
    }
    else
        r.values[r.dice.indexOf(d)] = value;
    resultText = '';
    dice.reroll(d, value).done.then(() => {
        if (last !== r)
            return;
        resultText = `Переброс: ${before} → ${dice.read(d)} · ${describe(r)}`;
        if (!world.awake)
            showResult();
    });
});
world.on('wake', () => {
    status.textContent = 'Движется…';
});
world.on('sleep', (s) => {
    const sec = (s.ms / 1000).toFixed(2).replace('.', ',');
    if (mode === 'tray') {
        if (trayText)
            status.textContent = trayText;
        return;
    }
    if (strikeText) {
        status.textContent = `${strikeText}: всё угасло и встало на место за ${sec} с`;
        strikeText = '';
        return;
    }
    status.textContent = resultText
        ? `${resultText} · встало за ${sec} с`
        : `Встало на место за ${sec} с · кадров ${s.frames}, долгих ${s.slow}`;
});
const HOLD_MS = 320;
const MOVE_PX = 12;
let touch = null;
root.addEventListener('pointerdown', (e) => {
    if (touch || mode === 'tray')
        return;
    root.setPointerCapture(e.pointerId);
    const p = scene.toLocal(e.clientX, e.clientY);
    const t = performance.now();
    touch = { id: e.pointerId, x: p.x, y: p.y, t, lx: p.x, ly: p.y, lt: t, px: p.x, py: p.y, pt: t, moved: false, timer: 0, field: null, grab: null };
    const die = dice.pick(p.x, p.y);
    if (die) {
        touch.grab = { die, hand: dice.grab(die, p.x, p.y) };
        return;
    }
    const my = touch;
    touch.timer = window.setTimeout(() => {
        if (touch !== my || my.moved)
            return;
        my.field = scene.hold({ x: my.lx, y: my.ly, power });
    }, HOLD_MS);
});
root.addEventListener('pointermove', (e) => {
    if (!touch || e.pointerId !== touch.id)
        return;
    const p = scene.toLocal(e.clientX, e.clientY);
    const t = performance.now();
    touch.px = touch.lx;
    touch.py = touch.ly;
    touch.pt = touch.lt;
    touch.lx = p.x;
    touch.ly = p.y;
    touch.lt = t;
    if (touch.grab)
        touch.grab.hand.move(p.x, p.y);
    else if (touch.field)
        touch.field.move(p.x, p.y);
    else if (Math.hypot(p.x - touch.x, p.y - touch.y) > MOVE_PX)
        touch.moved = true;
});
function finish(e) {
    if (!touch || e.pointerId !== touch.id)
        return;
    const t = touch;
    touch = null;
    clearTimeout(t.timer);
    if (t.grab) {
        const { die, hand } = t.grab;
        if (e.type === 'pointercancel') {
            hand.cancel();
            return;
        }
        const value = rollDie(die.pair ? 10 : die.shape.sides);
        const r = last && last.dice.includes(die) ? last : null;
        if (r)
            r.values[r.dice.indexOf(die)] = value;
        resultText = '';
        hand.release(value).done.then(() => {
            if (!r || last !== r)
                return;
            resultText = describe(r);
            if (!world.awake)
                showResult();
        });
        return;
    }
    if (t.field) {
        t.field.end();
        return;
    }
    if (e.type === 'pointercancel')
        return;
    if (t.moved) {
        const dx = t.lx - t.x;
        const dy = t.ly - t.y;
        const dt = Math.max(8, t.lt - t.pt);
        const speed = Math.hypot(t.lx - t.px, t.ly - t.py) / dt;
        const whole = Math.hypot(dx, dy) / Math.max(16, t.lt - t.t);
        const s = Math.max(speed, whole);
        if (mode === 'world') {
            const sp = Math.min(2.2, Math.max(0.5, s)) * 1000;
            const l = Math.hypot(dx, dy) || 1;
            if (tool === 'chalk')
                flingChalk({ x: t.lx, y: t.ly }, { x: (dx / l) * sp, y: (dy / l) * sp });
            else
                castAcid({ x: t.lx, y: t.ly });
        }
        else if (mode === 'dmg') {
            const mid = kind === 'slash' ? { x: (t.x + t.lx) / 2, y: (t.y + t.ly) / 2 } : { x: t.x, y: t.y };
            strikeAt({ kind, x: mid.x, y: mid.y, dir: { x: dx, y: dy }, power: Math.min(5, Math.max(power, 0.8 + s * 2.4)) });
        }
        else
            scene.push({ x: t.x, y: t.y, dir: { x: dx, y: dy }, power: Math.min(5, Math.max(1, 0.8 + s * 2.4)) });
    }
    else if (mode === 'dmg') {
        strikeAt({ kind, x: t.x, y: t.y, power });
    }
    else if (mode === 'world') {
        if (tool === 'acid')
            castAcid({ x: t.x, y: t.y });
        else {
            const h = handPoint();
            const dx = t.x - h.x;
            const dy = t.y - h.y;
            const l = Math.hypot(dx, dy) || 1;
            flingChalk({ x: h.x, y: h.y - 20 }, { x: (dx / l) * 1100, y: (dy / l) * 1100 });
        }
    }
    else {
        scene.hit({ x: t.x, y: t.y, power });
    }
}
root.addEventListener('pointerup', finish);
root.addEventListener('pointercancel', finish);
root.addEventListener('contextmenu', (e) => e.preventDefault());
Object.assign(window, {
    __stand: {
        scene,
        world,
        clock,
        dice,
        strikes,
        DAMAGE,
        DAMAGE_ORDER,
        setMode,
        setKind,
        strikeAt,
        castAcid,
        flingChalk,
        get last() {
            return last;
        },
    },
});
const loading = (window).appLoading;
const warmStep = loading === null || loading === void 0 ? void 0 : loading.step('Готовлю эффекты');
const warmDraw = q.has('warm') ? q.get('warm') !== '0' : !clock.virtual || q.has('perf') || q.has('bench');
const warmAt = performance.now();
const warmed = strikes.overlay
    .warmup((done, total) => warmStep === null || warmStep === void 0 ? void 0 : warmStep.set(done / total), undefined, { draw: warmDraw })
    .then(() => {
    warmStep === null || warmStep === void 0 ? void 0 : warmStep.done();
    const now = performance.now();
    (window).__stand.loaded = { warm: now - warmAt, ready: now, draw: warmDraw };
});
if (q.has('perf') || q.has('bench')) {
    Promise.all([import('./perf.js'), warmed]).then(([m]) => {
        const S = (window).__stand;
        S.perf = m;
        m.start(S, q);
    });
}
document.documentElement.dataset.ready = '1';
