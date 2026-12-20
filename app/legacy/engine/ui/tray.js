// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tray.js
import { createTray3d } from '../body/dice/box3d.js';
import { drawBoost, drawBoostDone, drawAfter } from './tray-boost.js';
import { rollMeaning } from './roll-meaning.js';
import { explainRoll, explainShort } from './roll-explain.js';
import { DAMAGE } from '../format/dict.js';
const KIND = ({
    attack: 'Попадание', dmg: 'Урон', save: 'Спасбросок', check: 'Проверка', skill: 'Проверка', heal: 'Лечение',
    init: 'Инициатива', death: 'Спасбросок от смерти', hd: 'Кость хитов', thp: 'Временные хиты', conc: 'Концентрация',
});
const FLY_MS = 420;
const SINK_MS = 460;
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
    const askRow = document.createElement('div');
    askRow.className = 'tray-foot-ask';
    askRow.hidden = true;
    const backB = document.createElement('button');
    backB.type = 'button';
    backB.className = 'tray-foot-back';
    backB.textContent = 'Назад';
    backB.setAttribute('aria-label', 'Назад: вернуться до броска, выпавшие кубики останутся теми же');
    backB.hidden = true;
    foot.append(backB, footB, askRow);
    box.append(stage, zone, foot);
    if (opts.boost)
        box.classList.add('has-zone');
    layer.append(dim, box);
    const hideSt = document.createElement('style');
    const hideNums = (rolls) => {
        const ids = rolls.map((e) => e.id).filter((id) => /^[\w-]+$/.test(String(id)));
        hideSt.textContent = ids.length ? `${ids.map((id) => `[data-roll-at~="${id}"]`).join(', ')} { visibility: hidden; }` : '';
    };
    app.append(layer, hideSt);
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
    let evs = ([]);
    let curRolls = ([]);
    let curGroups = ([]);
    let moreFn = (null);
    let moreThrow = false;
    let moreUsed = (new Set());
    let answers = (null);
    let keep = false;
    const footSet = (st) => {
        footB.dataset.st = st;
        footB.textContent = st === 'close' ? 'Закрыть' : 'Отменить бросок';
        footB.disabled = st === 'wait' || (st === 'cancel' && !undo);
        const asking = st === 'close' && !!(answers === null || answers === void 0 ? void 0 : answers.length);
        footB.hidden = asking;
        askRow.hidden = !asking;
        backB.hidden = st !== 'close' || !opts.back;
        foot.classList.toggle('has-back', !backB.hidden);
        askRow.replaceChildren();
        if (!asking)
            return;
        for (const a of (answers)) {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'tray-foot-b' + (a.main ? ' is-main' : '');
            b.textContent = a.n;
            b.addEventListener('click', (ev) => {
                var _a;
                ev.stopPropagation();
                const t0 = turn;
                answers = null;
                keep = false;
                a.go();
                if (turn === t0 && open && keep) {
                    keep = false;
                    footSet('close');
                }
                else if (turn === t0 && open) {
                    flyRows();
                    close(true);
                    (_a = opts.done) === null || _a === void 0 ? void 0 : _a.call(opts);
                }
            });
            askRow.append(b);
        }
    };
    backB.addEventListener('click', (ev) => {
        var _a;
        ev.stopPropagation();
        if (!open || !landed)
            return;
        close();
        (_a = opts.back) === null || _a === void 0 ? void 0 : _a.call(opts);
    });
    footB.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (footB.dataset.st === 'close') {
            leave();
            return;
        }
        if (footB.dataset.st !== 'cancel' || !(tray === null || tray === void 0 ? void 0 : tray.holding) || landed)
            return;
        const u = undo;
        undo = null;
        close();
        u === null || u === void 0 ? void 0 : u();
    });
    const close = (sink = false) => {
        if (!open)
            return;
        open = false;
        turn++;
        hideSt.textContent = '';
        answers = null;
        if (sink)
            layer.classList.add('is-sinking');
        layer.classList.remove('is-open');
        setTimeout(() => {
            if (open)
                return;
            layer.hidden = true;
            layer.classList.remove('is-sinking');
            tray === null || tray === void 0 ? void 0 : tray.clear();
        }, sink ? SINK_MS + 20 : 240);
    };
    dim.addEventListener('click', () => { if (landed)
        leave();
    else
        close(); });
    cv.addEventListener('pointerdown', () => { if (open && !landed && (tray === null || tray === void 0 ? void 0 : tray.holding))
        footSet('wait'); });
    cv.addEventListener('click', () => { if (landed)
        leave(); });
    sum.addEventListener('click', () => { if (landed)
        leave(); });
    function leave() {
        var _a;
        if (!open || !landed)
            return;
        flyRows();
        close(true);
        (_a = opts.done) === null || _a === void 0 ? void 0 : _a.call(opts);
    }
    function flyRows() {
        if (matchMedia === null || matchMedia === void 0 ? void 0 : matchMedia('(prefers-reduced-motion: reduce)').matches)
            return;
        const ar = app.getBoundingClientRect();
        for (const row of ([...sum.querySelectorAll('.tray-sum-r')])) {
            const ids = (row.dataset.ids || '').split(' ').filter(Boolean);
            const v = (row.querySelector('.tray-sum-v'));
            if (!v || !ids.length)
                continue;
            const to = (ids.map((id) => app.querySelector(`[data-roll-at~="${id}"]`)).find(Boolean) || null);
            if (!to || to.closest('[hidden], [inert]'))
                continue;
            const a = v.getBoundingClientRect();
            const b = to.getBoundingClientRect();
            if (!b.height || b.bottom < ar.top || b.top > ar.bottom)
                continue;
            const fly = (v.cloneNode(true));
            fly.className = 'tray-fly';
            fly.textContent = to.textContent;
            const cs = getComputedStyle(to);
            Object.assign(fly.style, {
                left: `${b.left - ar.left}px`, top: `${b.top - ar.top}px`, width: `${b.width}px`, height: `${b.height}px`,
                font: cs.font, color: cs.color, lineHeight: cs.lineHeight, textAlign: cs.textAlign,
            });
            app.append(fly);
            (globalThis).APP_TRAY_FLOWN = ((globalThis).APP_TRAY_FLOWN || 0) + 1;
            const k = a.height / b.height || 1;
            const dx = a.left + a.width / 2 - (b.left + b.width / 2);
            const dy = a.top + a.height / 2 - (b.top + b.height / 2);
            to.style.visibility = 'hidden';
            v.style.visibility = 'hidden';
            const an = fly.animate([
                { transform: `translate(${dx}px, ${dy}px) scale(${k})`, opacity: 1 },
                { transform: `translate(${dx * 0.85}px, ${dy * 0.85 - 6}px) scale(${k * 1.06})`, opacity: 1, offset: 0.18 },
                { transform: 'translate(0, 0) scale(1)', opacity: 1 },
            ], { duration: FLY_MS, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'forwards' });
            const land = () => {
                to.style.visibility = '';
                fly.remove();
            };
            an.finished.then(land, land);
        }
    }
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
            mode: (v, o) => applyNow({ adv: v, drop: o === null || o === void 0 ? void 0 : o.drop, end: o === null || o === void 0 ? void 0 : o.end }),
        });
    };
    function show(events, spec, cancel, same = false) {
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
        evs = events;
        hideNums(rolls);
        if ((spec === null || spec === void 0 ? void 0 : spec.redo) && open && t3.holding && !landed) {
            const my = ++turn;
            cur = spec;
            curRolls = rolls;
            drawZone();
            t3.hold({ dice, keep: true }).done.then((got) => afterLand(my, rolls, got, t3));
            return;
        }
        const my = ++turn;
        landed = false;
        layer.classList.remove('is-sinking');
        answers = null;
        moreFn = null;
        moreUsed = new Set();
        curRolls = rolls;
        curGroups = [];
        undo = cancel || null;
        footSet('cancel');
        cur = spec || null;
        drawZone();
        sum.replaceChildren();
        sum.classList.remove('is-shown');
        (_a = box.querySelector('.tray-hist')) === null || _a === void 0 ? void 0 : _a.remove();
        hint.textContent = same ? 'Кубики те же, что до «Назад»: лягут так же. Смахните или нажмите' : 'Смахните кубики пальцем или просто нажмите';
        layer.hidden = false;
        if (!open) {
            open = true;
            requestAnimationFrame(() => requestAnimationFrame(() => { if (open)
                layer.classList.add('is-open'); }));
        }
        t3.fit();
        t3.hold({ dice, ready: true }).done.then((got) => afterLand(my, rolls, got, t3));
    }
    function afterLand(my, rolls, got, t3, groups) {
        if (my !== turn || !got.length)
            return;
        landed = true;
        undo = null;
        footSet('close');
        curRolls = rolls;
        drawDone();
        const spots = drawSum(rolls, got, t3, groups);
        hint.textContent = '';
        t3.place(spots);
    }
    function drawDone() {
        if (!opts.boost)
            return;
        drawBoostDone(zone, model);
        drawWhy(zone, curRolls);
        if (!moreFn)
            return;
        let list = ([]);
        try {
            list = moreFn().filter((it) => !moreUsed.has(it.key));
        }
        catch (_a) {
            list = [];
        }
        drawAfter(zone, list, (it) => {
            var _a, _b;
            if (!open || !landed)
                return 'Лоток уже закрыт';
            moreThrow = !!it.throw;
            moreUsed.add(it.key);
            const r = (_b = (_a = opts.boost) === null || _a === void 0 ? void 0 : _a.play) === null || _b === void 0 ? void 0 : _b.call(_a, it.cmd);
            moreThrow = false;
            if (!r || r.no)
                moreUsed.delete(it.key);
            if (!r)
                return 'Сейчас нельзя';
            if (r.no)
                return r.no.n;
            if (it.then) {
                close();
                it.then();
                return undefined;
            }
            if (landed)
                drawDone();
            return undefined;
        });
    }
    function more(roll, list, stay = false) {
        if (!open || !opts.boost || !curRolls.some((e) => e.id === roll))
            return false;
        moreFn = list;
        if (stay)
            keep = true;
        if (landed)
            drawDone();
        return true;
    }
    function again(events) {
        var _a, _b, _c;
        if (!open || !landed || !tray)
            return false;
        const ids = new Set(curRolls.map((e) => e.id));
        const re = events.filter((e) => e.t === 'roll' && e.re && ids.has(e.id));
        if (!re.length)
            return false;
        const t3 = tray;
        const was = new Map(curRolls.map((e) => [e.id, e]));
        const rolls = curRolls.map((e) => re.find((x) => x.id === e.id) || e);
        const fresh = [];
        if (moreThrow) {
            for (const e of re) {
                const old = was.get(e.id);
                const n0 = fresh.length;
                e.dice.forEach((d, i) => {
                    var _a;
                    const o = (_a = old === null || old === void 0 ? void 0 : old.dice) === null || _a === void 0 ? void 0 : _a[i];
                    if (!o || o.v !== d.v || o.d !== d.d || o.was !== d.was)
                        fresh.push({ sides: d.d, value: Math.abs(d.v) });
                });
                if (fresh.length === n0 && (e.re || 0) > ((old === null || old === void 0 ? void 0 : old.re) || 0)) {
                    const d = e.dice.find((x) => x.was !== undefined) || e.dice[0];
                    if (d)
                        fresh.push({ sides: d.d, value: Math.abs(d.v) });
                }
                for (const p of (e.plus || []).slice(((_a = old === null || old === void 0 ? void 0 : old.plus) === null || _a === void 0 ? void 0 : _a.length) || 0))
                    if (p.d)
                        fresh.push({ sides: p.d, value: p.v });
            }
            for (const e of events)
                if (e.t === 'roll' && !e.re && ((_b = e.dice) === null || _b === void 0 ? void 0 : _b.length))
                    fresh.push(...e.dice.map((d) => ({ sides: d.d, value: d.v })));
        }
        evs = events;
        hideNums(rolls);
        if (!fresh.length) {
            curRolls = rolls;
            drawDone();
            drawSum(rolls, [], t3, curGroups);
            return true;
        }
        const my = ++turn;
        landed = false;
        footSet('wait');
        sum.replaceChildren();
        sum.classList.remove('is-shown');
        (_c = box.querySelector('.tray-hist')) === null || _c === void 0 ? void 0 : _c.remove();
        zone.replaceChildren();
        zone.classList.remove('is-desc', 'has-why');
        zone.append(Object.assign(document.createElement('p'), { className: 'tb-calm', textContent: fresh.length > 1 ? 'Бросьте новые кубики' : `Бросьте новый к${fresh[0].sides}` }));
        hint.textContent = 'Смахните кубик пальцем или просто нажмите';
        t3.hold({ dice: fresh, ready: true }).done.then((got) => {
            if (my !== turn || !got.length)
                return;
            const changed = new Set(re.map((e) => e.id));
            afterLand(my, rolls, got, t3, rolls.map((e) => (changed.has(e.id) && e === rolls.find((x) => changed.has(x.id)) ? got : [])));
        });
        return true;
    }
    function drawSum(rolls, got, t3, given) {
        var _a;
        sum.replaceChildren();
        let k = 0;
        const groups = given || rolls.map((e) => {
            const n = e.dice.reduce((a, d) => a + (d.d === 100 ? 2 : 1), 0);
            const g = got.slice(k, k + n);
            k += n;
            return g;
        });
        curGroups = groups;
        const W = cv.clientWidth;
        const H = cv.clientHeight;
        const many = rolls.length > 1 && rolls.every((e) => e.kind === 'dmg');
        const rows = rolls.map((e, i) => {
            var _a;
            const row = document.createElement('div');
            row.className = 'tray-sum-r';
            const top = document.createElement('div');
            top.className = 'tray-sum-t';
            const kindW = many && ((_a = e.tags) === null || _a === void 0 ? void 0 : _a[0]) ? String((DAMAGE)[e.tags[0]] || '') : '';
            const name = kindW || KIND[e.kind] || '';
            if (name && rolls.length > 1)
                top.append(Object.assign(document.createElement('span'), { className: 'tray-sum-n', textContent: name }));
            top.append(Object.assign(document.createElement('b'), { className: 'tray-sum-v', textContent: String(e.total) }));
            if (e.id)
                row.dataset.ids = e.id;
            row.append(top);
            const m = rollMeaning(e, evs);
            if (m && !many && !(rolls.slice(i + 1).some((x) => rollMeaning(x, evs) === m)))
                row.append(Object.assign(document.createElement('span'), { className: 'tray-sum-m', textContent: m }));
            row.append(Object.assign(document.createElement('small'), { className: 'tray-sum-d', textContent: diceLine(e) }));
            sum.append(row);
            const rs = Math.max(8, ...groups[i].map((d) => t3.restR(d) * (d.shape.rCol || 1)));
            return { row, g: groups[i], step: rs * 2.05 + 6, per: 1, lines: 1 };
        });
        if (many) {
            const all = document.createElement('div');
            all.className = 'tray-sum-all';
            const t = document.createElement('div');
            t.className = 'tray-sum-t';
            t.append(Object.assign(document.createElement('span'), { className: 'tray-sum-n', textContent: 'Всего' }), Object.assign(document.createElement('b'), { className: 'tray-sum-v', textContent: String(rolls.reduce((a, e) => a + e.total, 0)) }));
            all.append(t);
            const m = rollMeaning(rolls[rolls.length - 1], evs);
            if (m)
                all.append(Object.assign(document.createElement('span'), { className: 'tray-sum-m', textContent: m }));
            sum.append(all);
        }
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
        const allEl = (sum.querySelector('.tray-sum-all'));
        const tall = rows.reduce((a, r) => a + Math.max(r.lines * r.step, r.row.offsetHeight) + 6, -6) + (allEl ? allEl.offsetHeight + 10 : 0);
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
        if (allEl) {
            allEl.style.left = `${left + diceW + gap}px`;
            allEl.style.maxWidth = `${Math.max(120, inn.x1 - 8 - (left + diceW + gap))}px`;
            allEl.style.top = `${y + 4}px`;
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
    function ask(list) {
        if (!open)
            return;
        answers = (list === null || list === void 0 ? void 0 : list.length) ? list : null;
        if (landed)
            footSet('close');
    }
    const api = { show, close, ask, more, again, get isOpen() { return open; } };
    (globalThis).APP_TRAY_WIN = api;
    return api;
}
function drawWhy(zone, rolls) {
    const box = document.createElement('div');
    box.className = 'tray-why';
    const fill = (short) => {
        box.replaceChildren();
        for (const e of rolls) {
            const lines = short ? explainShort(e) : explainRoll(e);
            if (!lines.length)
                continue;
            const r = document.createElement('div');
            r.className = 'tray-why-r';
            if (e.id)
                r.dataset.ids = e.id;
            const h = document.createElement('b');
            h.className = 'tray-why-h';
            h.textContent = `${rolls.length > 1 && KIND[e.kind] ? `${KIND[e.kind]} ${e.total}` : `Откуда ${e.total}`}`;
            r.append(h);
            lines.forEach((t, n) => {
                const l = document.createElement('span');
                l.className = t.startsWith('Итого') ? 'tray-why-l is-total' : n === 0 ? 'tray-why-l is-dice' : 'tray-why-l';
                l.textContent = t;
                r.append(l);
            });
            box.append(r);
        }
    };
    fill(false);
    if (!box.childElementCount)
        return;
    zone.classList.add('has-why');
    zone.prepend(box);
    if (zone.scrollHeight > zone.clientHeight + 1 && rolls.length > 1) {
        fill(true);
        box.classList.add('is-short');
    }
}
function diceLine(e) {
    const on = e.dice.filter((d) => !d.off).map((d) => d.v);
    const off = e.dice.filter((d) => d.off).map((d) => d.v);
    const sides = [...new Set(e.dice.map((d) => d.d))].map((d) => 'к' + d).join(', ');
    const mod = e.mod ? (e.mod > 0 ? ` + ${e.mod}` : ` − ${-e.mod}`) : '';
    const nb = (t) => t.replace(/ ([+−]) /g, ' $1\u00a0').replace(/: /, ':\u00a0');
    return nb(`${sides}: ${on.join(' + ')}${off.length ? ` (${off.join(', ')} не в счёт)` : ''}${mod}`);
}
