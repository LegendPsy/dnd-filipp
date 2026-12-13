// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tray.js
import { createTray3d } from '../body/dice/box3d.js';
import { drawBoost, drawBoostDone } from './tray-boost.js';
import { leanOn, hasSensor, mustAsk, askSensor, watchLean } from './lean-sensor.js';
const KIND = ({
    attack: 'Попадание', dmg: 'Урон', save: 'Спасбросок', check: 'Проверка', skill: 'Проверка', heal: 'Лечение',
    init: 'Инициатива', death: 'Спасбросок от смерти', hd: 'Кость хитов', thp: 'Временные хиты', conc: 'Концентрация',
});
const IMG = new URL('../../skins/diary/img/', import.meta.url).href;
export function mountTray(app, opts = {}) {
    const layer = document.createElement('div');
    layer.className = 'tray-layer';
    layer.hidden = true;
    const dim = document.createElement('div');
    dim.className = 'tray-dim';
    const box = document.createElement('div');
    box.className = 'tray-box';
    const sum = document.createElement('div');
    sum.className = 'tray-sum';
    const cv = document.createElement('canvas');
    cv.className = 'tray-cv';
    const hint = document.createElement('p');
    hint.className = 'tray-hint';
    const stage = document.createElement('div');
    stage.className = 'tray-stage';
    stage.append(sum, cv, hint);
    const zone = document.createElement('section');
    zone.className = 'tray-zone';
    zone.setAttribute('aria-label', 'Что можно применить к броску');
    const foot = document.createElement('div');
    foot.className = 'tray-foot';
    const footB = document.createElement('button');
    footB.type = 'button';
    footB.className = 'tray-foot-b';
    foot.append(footB);
    box.append(stage, zone, foot);
    if (opts.boost)
        box.classList.add('has-zone');
    layer.append(dim, box);
    app.append(layer);
    for (const t of ['touchstart', 'touchmove', 'touchend'])
        layer.addEventListener(t, (e) => e.stopPropagation());
    let tray = null;
    let broken = false;
    let open = false;
    let landed = false;
    let turn = 0;
    let cur = (null);
    let model = null;
    let undo = (null);
    const footSet = (st) => {
        footB.dataset.st = st;
        footB.textContent = st === 'close' ? 'Закрыть' : 'Отменить бросок';
        footB.disabled = st === 'wait' || (st === 'cancel' && !undo);
    };
    footB.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (footB.dataset.st === 'close') {
            close();
            return;
        }
        if (footB.dataset.st !== 'cancel' || !(tray === null || tray === void 0 ? void 0 : tray.holding) || landed)
            return;
        const u = undo;
        undo = null;
        close();
        u === null || u === void 0 ? void 0 : u();
    });
    let stopLean = () => { };
    const leanEnd = () => {
        stopLean();
        stopLean = () => { };
        tray === null || tray === void 0 ? void 0 : tray.lean(null);
    };
    const leanStart = () => {
        leanEnd();
        if (!tray || !leanOn() || !hasSensor())
            return;
        const t3 = tray;
        const go = () => { stopLean = watchLean((g) => t3.lean(g)); };
        if (mustAsk())
            askSensor().then((ok) => { if (ok && open && t3.holding)
                go(); });
        else
            go();
    };
    const close = () => {
        if (!open)
            return;
        open = false;
        turn++;
        leanEnd();
        layer.classList.remove('is-open');
        setTimeout(() => {
            if (open)
                return;
            layer.hidden = true;
            tray === null || tray === void 0 ? void 0 : tray.clear();
        }, 240);
    };
    dim.addEventListener('click', close);
    cv.addEventListener('pointerdown', () => { if (open && !landed && (tray === null || tray === void 0 ? void 0 : tray.holding))
        footSet('wait'); });
    cv.addEventListener('click', () => { if (landed)
        close(); });
    sum.addEventListener('click', () => { if (landed)
        close(); });
    const applyNow = (change) => {
        var _a;
        if (!(tray === null || tray === void 0 ? void 0 : tray.holding) || landed)
            return 'Кубик уже брошен';
        const r = (_a = opts.boost) === null || _a === void 0 ? void 0 : _a.apply(cur, change);
        return (r === null || r === void 0 ? void 0 : r.no) ? r.no.n : undefined;
    };
    const drawZone = () => {
        if (!opts.boost)
            return;
        try {
            model = cur ? opts.boost.model(cur) : null;
        }
        catch (_a) {
            model = null;
        }
        drawBoost(zone, model, {
            apply: (it) => applyNow({ add: it }),
            drop: (key) => applyNow({ drop: key }),
            mode: (v) => applyNow({ adv: v }),
        });
    };
    function show(events, spec, cancel) {
        var _a;
        const rolls = events.filter((e) => { var _a; return e.t === 'roll' && ((_a = e.dice) === null || _a === void 0 ? void 0 : _a.length); });
        if (!rolls.length || broken || (globalThis).APP_TRAY_OFF)
            return;
        layer.hidden = false;
        if (!tray) {
            try {
                tray = createTray3d(cv, {
                    tilt: 0, lock: true,
                    ...(app.classList.contains('skin-diary')
                        ? { tex: { floor: IMG + 'tray-floor.webp', rim: IMG + 'tray-rim.webp', corner: IMG + 'tray-corner.webp' } }
                        : { colors: { floor: [46, 40, 60, 255], rim: [62, 54, 80, 255], corner: [0, 0, 0, 0] } }),
                });
            }
            catch (_b) {
                broken = true;
                layer.hidden = true;
                return;
            }
            (globalThis).APP_TRAY = tray;
        }
        const t3 = tray;
        const dice = rolls.flatMap((e) => e.dice.map((d) => ({ sides: d.d, value: d.v })));
        if ((spec === null || spec === void 0 ? void 0 : spec.redo) && open && t3.holding && !landed) {
            const my = ++turn;
            cur = spec;
            drawZone();
            t3.hold({ dice, keep: true }).done.then((got) => afterLand(my, rolls, got, t3));
            return;
        }
        const my = ++turn;
        landed = false;
        undo = cancel || null;
        footSet('cancel');
        cur = spec || null;
        drawZone();
        sum.replaceChildren();
        sum.classList.remove('is-shown');
        (_a = box.querySelector('.tray-hist')) === null || _a === void 0 ? void 0 : _a.remove();
        hint.textContent = 'Смахни кубики пальцем или просто нажми';
        layer.hidden = false;
        if (!open) {
            open = true;
            requestAnimationFrame(() => requestAnimationFrame(() => { if (open)
                layer.classList.add('is-open'); }));
        }
        t3.fit();
        t3.hold({ dice, ready: true }).done.then((got) => afterLand(my, rolls, got, t3));
        leanStart();
    }
    function afterLand(my, rolls, got, t3) {
        if (my !== turn || !got.length)
            return;
        landed = true;
        undo = null;
        footSet('close');
        leanEnd();
        if (opts.boost)
            drawBoostDone(zone, model);
        const spots = drawSum(rolls, got, t3);
        hint.textContent = '';
        t3.place(spots);
    }
    function drawSum(rolls, got, t3) {
        var _a;
        sum.replaceChildren();
        let k = 0;
        const groups = rolls.map((e) => {
            const n = e.dice.reduce((a, d) => a + (d.d === 100 ? 2 : 1), 0);
            const g = got.slice(k, k + n);
            k += n;
            return g;
        });
        const W = cv.clientWidth;
        const H = cv.clientHeight;
        const rows = rolls.map((e, i) => {
            const row = document.createElement('div');
            row.className = 'tray-sum-r';
            const top = document.createElement('div');
            top.className = 'tray-sum-t';
            const name = KIND[e.kind] || '';
            if (name && rolls.length > 1)
                top.append(Object.assign(document.createElement('span'), { className: 'tray-sum-n', textContent: name }));
            top.append(Object.assign(document.createElement('b'), { className: 'tray-sum-v', textContent: String(e.total) }));
            row.append(top, Object.assign(document.createElement('small'), { className: 'tray-sum-d', textContent: diceLine(e) }));
            sum.append(row);
            const rs = Math.max(8, ...groups[i].map((d) => t3.restR(d) * (d.shape.rCol || 1)));
            return { row, g: groups[i], step: rs * 2.05 + 6, per: 1, lines: 1 };
        });
        sum.classList.add('is-shown');
        const pad = 22;
        const maxDice = W * 0.5;
        for (const r of rows) {
            const most = Math.max(1, Math.floor(maxDice / r.step));
            r.lines = Math.ceil(r.g.length / most) || 1;
            r.per = Math.max(1, Math.ceil(r.g.length / r.lines));
        }
        const diceW = Math.max(...rows.map((r) => r.per * r.step));
        const textW = Math.max(...rows.map((r) => r.row.offsetWidth));
        const gap = 12;
        const inn = t3.inner();
        const left = Math.max(pad, inn.x0 + 6, (W - diceW - gap - textW) / 2);
        const spots = [];
        const tall = rows.reduce((a, r) => a + Math.max(r.lines * r.step, r.row.offsetHeight) + 6, -6);
        const top = Math.max(34, inn.y0 + 10);
        let y = Math.max(top, Math.min(H * 0.36 - tall / 2, H - 110 - tall));
        for (const r of rows) {
            const h = Math.max(r.lines * r.step, r.row.offsetHeight);
            r.row.style.left = `${left + diceW + gap}px`;
            r.row.style.maxWidth = `${Math.max(120, inn.x1 - 8 - (left + diceW + gap))}px`;
            r.row.style.top = `${y + (h - r.row.offsetHeight) / 2}px`;
            const x0 = left + diceW - r.per * r.step;
            const y0 = y + (h - r.lines * r.step) / 2;
            r.g.forEach((d, n) => {
                const sy = y0 + Math.floor(n / r.per) * r.step + r.step / 2;
                if (sy + r.step / 2 < H - 90)
                    spots.push({ die: d, sx: x0 + (n % r.per) * r.step + r.step / 2, sy });
            });
            y += h + 6;
        }
        (_a = box.querySelector('.tray-hist')) === null || _a === void 0 ? void 0 : _a.remove();
        if (opts.history) {
            const h = document.createElement('button');
            h.type = 'button';
            h.className = 'tray-hist';
            h.textContent = 'История бросков';
            h.addEventListener('click', (ev) => { var _a; ev.stopPropagation(); close(); (_a = opts.history) === null || _a === void 0 ? void 0 : _a.call(opts); });
            stage.append(h);
        }
        return spots;
    }
    const api = { show, close, get isOpen() { return open; } };
    (globalThis).APP_TRAY_WIN = api;
    return api;
}
function diceLine(e) {
    const on = e.dice.filter((d) => !d.off).map((d) => d.v);
    const off = e.dice.filter((d) => d.off).map((d) => d.v);
    const sides = [...new Set(e.dice.map((d) => d.d))].map((d) => 'к' + d).join(', ');
    const mod = e.mod ? (e.mod > 0 ? ` + ${e.mod}` : ` − ${-e.mod}`) : '';
    const nb = (t) => t.replace(/ ([+−]) /g, ' $1\u00a0').replace(/: /, ':\u00a0');
    return nb(`${sides}: ${on.join(' + ')}${off.length ? ` (${off.join(', ')} не в счёт)` : ''}${mod}`);
}
