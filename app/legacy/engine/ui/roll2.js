// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/roll2.js
import { createTray3d } from '../body/dice/box3d.js';
import { shapeFor, splitD100, SHAPES } from '../body/dice/shapes.js';
import { rollMeaning, whomRow, ROLL_NAMES } from './roll-meaning.js';
import { drawBoost, drawBoostDone, drawAfter, pairAfter, read, readLink, zoneUp } from './tray-boost.js';
import { explainRoll, explainShort, luckyLine } from './roll-explain.js';
import { DAMAGE } from '../format/dict.js';
import { rollWay } from './roll-way.js';
import { diceWay } from './dice-way.js';
import { deedBtn, softBtn, closeBtn, linkBtn } from './buttons.js';
import { advSwitch } from './kit.js';
import { plural } from './words.js';
import { stepNode, stepSeg, stepIc, stepMark } from './steps.js';
import { formula, dressThrow, flick } from './throw-card.js';
import { mountRollFx } from './roll-fx/index.js';
const stepIcon = (n) => {
    if (n === 'Попадание')
        return stepIc('', '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.6"/><path d="M12 2.6v4M12 17.4v4M2.6 12h4M17.4 12h4"/>');
    if (n === 'Урон')
        return stepIc('', '<path d="M12 3l1.9 5.2 5-2.4-2.4 5l4.700 1.200-4.700 1.200 2.400 5-5-2.400L12 21l-1.900-5.400-5 2.400 2.400-5L2.800 11.800l4.700-1.200-2.400-5 5 2.400z"/>');
    return stepIc('chaos');
};
const KIND = { ...ROLL_NAMES, attack: 'Попадание' };
const KINDS = ({ hd: 'Кости хитов', charges: 'Заряды вещей' });
const D20 = new Set(['attack', 'save', 'check', 'skill', 'init', 'conc', 'death']);
export const RAYS = new WeakMap();
const WIDE = 0.56;
const RES_H = 108;
const ROWS_H = 58;
const LEAVE_MS = 260;
const RUN_MS = 1100;
const LEAVING = ['is-leaving', 'is-run', 'is-fade', 'is-bare'];
let lastPt = (null);
if (typeof document !== 'undefined') {
    document.addEventListener('pointerdown', (e) => { lastPt = { x: e.clientX, y: e.clientY, t: performance.now() }; }, true);
}
const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    n.className = cls;
    if (text !== undefined)
        n.textContent = text;
    return n;
};
export function quitCard(text, stay, on) {
    const card = el('div', 'r2-quit-card');
    card.setAttribute('role', 'alertdialog');
    card.setAttribute('aria-label', 'Применение не закончено');
    const tap = (f) => (e) => { e.stopPropagation(); f(); };
    card.append(el('b', 'r2-quit-t', 'Применение не закончено'), el('p', 'r2-quit-p', text), deedBtn(stay, tap(on.stay), 'r2-quit-b r2-quit-stay'));
    if (on.undo)
        card.append(softBtn(['Отменить всё', 'Как будто не нажимали: потраченное вернётся, кубики лягут теми же числами'], tap(on.undo), 'r2-quit-b r2-quit-undo'));
    card.append(softBtn(['Оборвать здесь', 'Потраченное не вернётся, остальное брошено не будет'], tap(on.drop), 'r2-quit-b r2-quit-drop'));
    return card;
}
let lastScene = null;
export function mountRoll2(app, opts = {}) {
    const layer = el('div', 'r2-layer r3');
    layer.hidden = true;
    layer.setAttribute('role', 'dialog');
    layer.setAttribute('aria-label', 'Бросок');
    const veil = el('div', 'r2-veil');
    const pool = el('div', 'r2-pool');
    const ui = el('div', 'r2-ui');
    const stage = el('div', 'r2-stage');
    const head = el('header', 'r2-head');
    const title = el('b', 'r2-title');
    const histB = (linkBtn('История', (ev) => { var _a; ev.stopPropagation(); close(); (_a = opts.history) === null || _a === void 0 ? void 0 : _a.call(opts); }, 'r2-hist'));
    histB.setAttribute('aria-label', 'История бросков');
    histB.hidden = true;
    const tileBox = el('div', 'r2-tile ft-new');
    tileBox.hidden = true;
    const xB = closeBtn((ev) => { ev.stopPropagation(); xTap(); }, 'r2-x', 'Закрыть');
    xB.hidden = true;
    const track = el('div', 'r2-track');
    track.setAttribute('role', 'img');
    track.hidden = true;
    head.append(title, tileBox, track, histB, xB);
    const field = el('div', 'r2-field');
    const res = el('div', 'r2-res');
    res.setAttribute('aria-live', 'polite');
    const hint = el('p', 'r2-hint');
    stage.append(field, res, hint);
    const panel = el('div', 'r2-panel r3-card');
    const plate = el('i', 'r3-plate');
    const zone = el('section', 'tray-zone r2-zone ft-new');
    zone.setAttribute('aria-label', 'Что можно применить к броску');
    const dock = el('section', 'r2-dock');
    dock.setAttribute('aria-label', 'Шаг применения');
    dock.hidden = true;
    const foot = el('div', 'r2-foot');
    panel.append(plate, head, zone, dock, foot);
    ui.append(stage, panel);
    let cv = (el('canvas', 'r2-cv'));
    const quit = el('div', 'r2-quit');
    quit.hidden = true;
    layer.append(veil, pool, ui, cv, quit);
    const hideSt = document.createElement('style');
    const hideNums = (rolls) => {
        const ids = rolls.map((e) => e.id).filter((id) => /^[\w-]+$/.test(String(id)));
        hideSt.textContent = ids.length ? `${ids.map((id) => `[data-roll-at~="${id}"]`).join(', ')} { visibility: hidden; }` : '';
    };
    app.append(layer, hideSt);
    for (const t of ['touchstart', 'touchmove', 'touchend'])
        layer.addEventListener(t, (e) => e.stopPropagation());
    let t3 = null;
    let broken = false;
    let open = false;
    let shut = 0;
    let landed = false;
    let turn = 0;
    let cur = (null);
    let model = null;
    let undo = (null);
    let evs = ([]);
    let curRolls = ([]);
    let curGroups = ([]);
    let picking = (null);
    let again3 = (null);
    let lying = ([]);
    let nameOf = ({});
    let sumOf = null;
    let extra = (new Map());
    let moved = false;
    let moreFn = (null);
    let moreThrow = false;
    let moreUsed = (new Set());
    let said = '';
    let answers = (null);
    let keep = false;
    let use = (null);
    let footQ = false;
    const footSoon = () => {
        if (footQ)
            return;
        footQ = true;
        queueMicrotask(() => { footQ = false; if (use && open) {
            useFoot();
            useTrack();
        } });
    };
    const changed = (list) => {
        const bare = (c) => (c || '').split(/\s+/).filter((x) => x && x !== 'is-down').sort().join(' ');
        if (list.some((m) => m.attributeName !== 'class' || bare(m.oldValue) !== bare((m.target).getAttribute('class'))))
            footSoon();
    };
    let capNow = Infinity;
    const mo = typeof MutationObserver === 'function' ? new MutationObserver(changed) : null;
    const descFit = () => {
        const l = zone.classList.contains('is-desc') && !layer.classList.contains('is-idle') ? res.querySelector('.r2-line') : null;
        const free = l ? layer.getBoundingClientRect().bottom - l.getBoundingClientRect().bottom - 6 : 0;
        panel.style.maxHeight = l ? `${Math.max(280, free)}px` : '';
        layer.classList.toggle('is-tight', !!l && panel.getBoundingClientRect().top < res.getBoundingClientRect().bottom - 4);
    };
    panel.addEventListener('click', (e) => {
        var _a, _b, _c, _d;
        const t = (_d = (_c = (_b = (_a = (e.target)) === null || _a === void 0 ? void 0 : _a.closest) === null || _b === void 0 ? void 0 : _b.call(_a, 'button')) === null || _c === void 0 ? void 0 : _c.textContent) === null || _d === void 0 ? void 0 : _d.trim();
        if ((t !== 'Попал' && t !== 'Мимо') || curRolls.length !== 1)
            return;
        said = t === 'Попал' ? 'попали' : 'мимо';
        const t0 = turn;
        const fn0 = moreFn;
        setTimeout(() => {
            var _a;
            if (!open || turn !== t0 || !said || ((_a = curRolls[0]) === null || _a === void 0 ? void 0 : _a.kind) !== 'attack')
                return;
            const m0 = res.querySelector('.r2-mean');
            if (m0)
                m0.textContent = `Мастер сказал: ${said}`;
            if (moreFn && moreFn !== fn0) {
                drawLanded();
                return;
            }
            zone.replaceChildren();
            tools = [];
            drawTaps();
        }, 0);
    }, true);
    if (typeof MutationObserver === 'function')
        new MutationObserver(descFit).observe(zone, { attributes: true, attributeFilter: ['class'] });
    const rays = () => (use && RAYS.get(use.flow)) || null;
    const rayHit = () => { var _a; return !!rays() && !!((_a = cur === null || cur === void 0 ? void 0 : cur.cmd) === null || _a === void 0 ? void 0 : _a.ray); };
    let idle = (null);
    const inHand = () => !!idle || !!(t3 === null || t3 === void 0 ? void 0 : t3.holding);
    const idleSay = () => footSet('cancel');
    const clearIdle = () => {
        var _a;
        (_a = field.querySelector('.r2-idle')) === null || _a === void 0 ? void 0 : _a.remove();
        layer.classList.remove('is-idle');
    };
    const throwNow = (k = 0) => {
        const go = idle;
        if (!go || !open || landed)
            return;
        idle = null;
        power = k;
        clearIdle();
        go();
    };
    let power = 0;
    let solo = null;
    let armed = (null);
    let forgot = false;
    let thrown = false;
    let stepVals = [];
    const calm = () => !!(matchMedia === null || matchMedia === void 0 ? void 0 : matchMedia('(prefers-reduced-motion: reduce)').matches);
    const peek = () => head.offsetHeight + 20 + (parseFloat(getComputedStyle(foot).paddingBottom) || 0) * 0;
    const snap = () => {
        var _a;
        if (armed) {
            const a = armed;
            armed = null;
            return a;
        }
        if (!open || layer.classList.contains('is-fold') || !layer.classList.contains('is-open'))
            return null;
        const node = (panel.cloneNode(true));
        (_a = node.getAnimations) === null || _a === void 0 ? void 0 : _a.call(node).forEach((a) => a.cancel());
        return { node, rect: panel.getBoundingClientRect() };
    };
    let laying = false;
    let ghost = null;
    function fold(was) {
        const L = layer.getBoundingClientRect();
        const h = panel.offsetHeight;
        const y1 = Math.max(0, h - peek());
        layer.classList.add('is-fold');
        panel.style.transform = `translateY(${y1}px)`;
        ghost === null || ghost === void 0 ? void 0 : ghost.remove();
        ghost = null;
        if (!was || calm())
            return;
        const top = was.rect.top - L.top;
        const go = { duration: 230, easing: 'cubic-bezier(.45, .05, .25, 1)' };
        panel.animate([{ transform: `translateY(${top - (L.height - h)}px)` }, { transform: `translateY(${y1}px)` }], go);
        panel.animate([{ opacity: 0 }, { opacity: 0, offset: .3 }, { opacity: 1 }], { duration: 170 });
        const g = was.node;
        g.classList.add('r3-ghost');
        g.setAttribute('aria-hidden', 'true');
        g.inert = true;
        Object.assign(g.style, { left: `${was.rect.left - L.left}px`, top: `${top}px`, width: `${was.rect.width}px`, height: `${was.rect.height}px`, transform: 'none' });
        ui.insertBefore(g, panel);
        ghost = g;
        g.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${L.height - peek() - top}px)` }], { ...go, fill: 'forwards' }).finished.then(() => g.remove(), () => g.remove());
    }
    function lift() {
        if (!layer.classList.contains('is-fold'))
            return;
        const y = Math.max(0, panel.offsetHeight - peek());
        layer.classList.remove('is-fold');
        panel.style.transform = '';
        ghost === null || ghost === void 0 ? void 0 : ghost.remove();
        ghost = null;
        if (!calm())
            panel.animate([{ transform: `translateY(${y}px)` }, { transform: 'translateY(0)' }], { duration: 240, easing: 'cubic-bezier(.2, .75, .25, 1)' });
    }
    function hold3(was) {
        panel.style.transform = '';
        const down = layer.classList.contains('is-fold');
        layer.classList.remove('is-fold');
        if (calm())
            return;
        const L = layer.getBoundingClientRect();
        const h = panel.offsetHeight;
        const y = was && !down ? was.top - L.top - (L.height - h) : down ? h - peek() : h;
        if (Math.abs(y) > 1)
            panel.animate([{ transform: `translateY(${y}px)` }, { transform: 'translateY(0)' }], { duration: 230, easing: 'cubic-bezier(.2, .75, .25, 1)' });
        if (was)
            for (const n of [zone, dock, foot])
                n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
    }
    const setTable = () => {
        const H = ui.clientHeight;
        const own = topPad() + tableNeed(curRolls) + 10;
        panel.style.setProperty('--r3-max', `${Math.floor(H - Math.min(H * 0.5, own))}px`);
        fitEach();
        stage.style.height = `${H - panel.offsetHeight}px`;
        const low = topPad() + (H - panel.offsetHeight - topPad() + tableNeed(curRolls)) / 2 + 8;
        panel.style.setProperty('--r3-max', `${Math.floor(Math.max(panel.offsetHeight, H - low))}px`);
    };
    const topPad = () => parseFloat(getComputedStyle(stage).paddingTop) || 10;
    const tableNeed = (rolls) => { const f = fitOf(rolls); return f.need(f.R) + (f.rows ? rowsH(rolls) : RES_H); };
    const rowsH = (rolls) => (rayHit() && rolls.every((e) => e.kind === 'attack') ? 14 : ROWS_H);
    const fitEach = () => {
        panel.classList.remove('no-rest');
        if (panel.classList.contains('is-each') && zone.scrollHeight > zone.clientHeight + 2)
            panel.classList.add('no-rest');
    };
    function layLanded() {
        laying = true;
        landed = true;
        try {
            footSet('close');
            drawLanded();
        }
        finally {
            landed = false;
            laying = false;
        }
        foot.dataset.st = 'wait';
        for (const b of ([...foot.children]))
            b.disabled = true;
        useTrack();
        setTable();
    }
    function hop(x, y, k) {
        if (calm() || k < 0.05)
            return;
        const c = cv.getBoundingClientRect();
        if (!hopSet)
            hopSet = [...app.querySelectorAll('.ft-card, .side2 button, .hd-btn, .res-tile, .tk-card, .ch-tile, .slots i, .ft-now, .foot-b')].filter((n) => !layer.contains(n)).map((n) => ({ n, r: n.getBoundingClientRect() }))
                .filter((o) => o.r.width > 24 && o.r.height > 14 && o.r.width < c.width * 0.98 && o.r.bottom > c.top && o.r.top < c.bottom);
        for (const { n, r } of hopSet) {
            const dx = Math.max(r.left - c.left - x, 0, x - (r.right - c.left));
            const dy = Math.max(r.top - c.top - y, 0, y - (r.bottom - c.top));
            const d = Math.hypot(dx, dy);
            const a = 7 * k * Math.exp(-d / 95);
            if (a < 0.6)
                continue;
            const side = Math.sign((r.left + r.right) / 2 - c.left - x) || 1;
            const turn = side * a * 0.16;
            n.animate([
                { transform: 'translateY(0) rotate(0deg)' },
                { transform: `translateY(${-a}px) rotate(${turn}deg)`, offset: 0.3, easing: 'cubic-bezier(.5, 0, .9, .5)' },
                { transform: 'translateY(0) rotate(0deg)', offset: 0.62 },
                { transform: `translateY(${-a * 0.22}px) rotate(${-turn * 0.2}deg)`, offset: 0.78 },
                { transform: 'translateY(0) rotate(0deg)' },
            ], { duration: 250, delay: d / 1.5, easing: 'cubic-bezier(.15, .6, .4, 1)', composite: 'add' });
        }
    }
    let hopSet = null;
    const hurry = (rolls) => {
        if (!use || rolls.some((e) => D20.has(e.kind)))
            return false;
        let m = null;
        try {
            m = cur && opts.boost ? opts.boost.model(cur) : null;
        }
        catch (_a) {
            m = null;
        }
        return !m || !(m.items || []).some((x) => !x.pick);
    };
    const quietSet = (on) => {
        var _a;
        if (layer.classList.contains('is-wait') === on)
            return;
        layer.classList.toggle('is-wait', on);
        if (!on)
            layer.classList.remove('is-idle');
        (_a = opts.quiet) === null || _a === void 0 ? void 0 : _a.call(opts, on, !!use);
    };
    const button = (main, cls, text, go) => (main ? deedBtn : softBtn)(text, (ev) => { ev.stopPropagation(); go(); }, cls);
    const throwBtn = (pre = '') => {
        const f = formula(curRolls);
        const b = button(true, 'r2-btn r2-throw', '', () => throwNow());
        if (pre)
            dressThrow(b, `Бросить ${pre}`, f.t);
        else
            dressThrow(b, `${f.do} ${f.dmg ? 'урон ' : ''}${f.t}`, f.sub);
        flick(b, throwNow);
        return b;
    };
    const footSet = (st) => {
        foot.dataset.st = st;
        if (use) {
            useFoot();
            useTrack();
            return;
        }
        foot.replaceChildren();
        histB.hidden = st !== 'close' || !opts.history;
        xB.hidden = st !== 'cancel';
        if (st === 'cancel') {
            foot.append(throwBtn());
            return;
        }
        if (opts.back) {
            const b = button(false, 'r2-btn r2-back', 'Отменить', () => {
                var _a;
                if (!open || !landed)
                    return;
                close();
                (_a = opts.back) === null || _a === void 0 ? void 0 : _a.call(opts);
            });
            b.setAttribute('aria-label', 'Назад: вернуться до броска, выпавшие кубики останутся теми же');
            foot.append(b);
        }
        if (!(answers === null || answers === void 0 ? void 0 : answers.length))
            foot.append(button(true, 'r2-btn r2-done', 'Готово', leave));
        for (const a of answers || []) {
            foot.append(button(!!a.main, 'r2-btn r2-ans', a.n, () => {
                var _a;
                const t0 = turn;
                answers = null;
                keep = false;
                a.go();
                if (turn === t0 && open && keep) {
                    keep = false;
                    footSet('close');
                }
                else if (turn === t0 && open) {
                    close();
                    (_a = opts.done) === null || _a === void 0 ? void 0 : _a.call(opts);
                }
            }));
        }
        if (st === 'wait')
            for (const b of ([...foot.children]))
                b.disabled = true;
    };
    const close = () => {
        if (!open)
            return;
        open = false;
        turn++;
        idle = null;
        quietSet(false);
        hideSt.textContent = '';
        answers = null;
        fx.clear();
        use = null;
        mo === null || mo === void 0 ? void 0 : mo.disconnect();
        quit.hidden = true;
        const run = diceWay() === 'run' && !calm() && !!t3 && !t3.lost;
        const my = ++shut;
        layer.classList.add('is-leaving', run ? 'is-run' : 'is-fade');
        if (run) {
            layer.classList.remove('is-open');
            panel.animate([{ transform: panel.style.transform || 'translateY(0)' }, { transform: `translateY(${panel.offsetHeight + 20}px)` }], { duration: 200, easing: 'cubic-bezier(.5, 0, .9, .6)', fill: 'forwards' });
            t3 === null || t3 === void 0 ? void 0 : t3.scatter();
        }
        setTimeout(() => { if (!open)
            app.classList.remove('has-roll3'); }, LEAVE_MS + 120);
        const end = () => {
            if (open || my !== shut)
                return;
            layer.hidden = true;
            layer.classList.remove(...LEAVING);
            t3 === null || t3 === void 0 ? void 0 : t3.clear();
        };
        setTimeout(() => {
            if (open || my !== shut)
                return;
            layer.classList.remove('is-open', 'is-fold', 'is-hold');
            layer.classList.add('is-bare');
            panel.getAnimations().forEach((a) => a.cancel());
            panel.style.transform = '';
            ghost === null || ghost === void 0 ? void 0 : ghost.remove();
            useClear();
            if (!run)
                end();
        }, LEAVE_MS);
        if (run)
            setTimeout(end, RUN_MS);
    };
    function useClear() {
        if (use)
            return;
        layer.classList.remove('is-use');
        dock.replaceChildren();
        dock.hidden = true;
        tileBox.replaceChildren();
        tileBox.hidden = true;
        title.hidden = false;
        xB.hidden = true;
        track.hidden = true;
        quit.hidden = true;
    }
    function useStart(spec) {
        var _a;
        if ((use === null || use === void 0 ? void 0 : use.flow) === spec.flow)
            return;
        use = null;
        useClear();
        use = spec;
        layer.classList.add('is-use');
        dock.hidden = false;
        dock.replaceChildren(spec.flow);
        const t = ((_a = spec.tile) === null || _a === void 0 ? void 0 : _a.call(spec, spec.slot)) || null;
        tileBox.hidden = !t;
        title.hidden = !!t;
        if (t)
            tileBox.replaceChildren(t);
        answers = null;
        stepVals = [];
        trackKey = '';
        track.replaceChildren();
        mo === null || mo === void 0 ? void 0 : mo.observe(dock, { subtree: true, childList: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'disabled', 'hidden', 'data-pend', 'data-step'] });
        useTrack();
    }
    const usePend = () => !!dock.querySelector('[data-pend="1"]');
    function useFoot() {
        if (!use)
            return;
        const st = foot.dataset.st;
        foot.replaceChildren();
        histB.hidden = true;
        const pend = usePend();
        xB.hidden = !pend && st === 'close';
        foot.classList.remove('is-many');
        const R = rays();
        if (st === 'cancel' && idle && R && rayHit()) {
            const left = R.n - R.cur;
            xB.hidden = false;
            foot.append(throwBtn(R.one(R.cur)));
            if (left > 1)
                foot.append(button(false, 'r2-btn r2-step', left === R.n ? (left === 2 ? 'Оба вместе' : 'Все вместе') : left === 2 ? 'Оба вместе' : 'Все вместе', () => {
                    var _a;
                    if (!idle || landed)
                        return;
                    const r = (_a = opts.boost) === null || _a === void 0 ? void 0 : _a.apply(cur, { cmd: { count: left } });
                    if (!(r === null || r === void 0 ? void 0 : r.no))
                        throwNow();
                }));
            return;
        }
        if (st === 'cancel') {
            foot.append(throwBtn());
            return;
        }
        const wait = st === 'wait';
        const gos = ([...dock.querySelectorAll('button.go')]).filter((g) => !g.closest('[hidden], .fix, .ft-offer, .r3-rest'));
        for (const g of gos) {
            const main = pend && !g.classList.contains('go-soft') && g === gos.find((x) => !x.classList.contains('go-soft'));
            const b = button(main, 'r2-btn r2-step', (g.querySelector('.use-btn-t') || g).textContent || '', () => {
                if (foot.dataset.st === 'wait' || !g.isConnected)
                    return;
                g.click();
            });
            b.disabled = wait || g.disabled;
            if (g.classList.contains('r3-go')) {
                b.classList.add('r3-go');
                const w = g.querySelector('.use-btn-t');
                if (w)
                    b.replaceChildren(w.cloneNode(true));
            }
            foot.append(b);
        }
        if (!pend) {
            if (use.undo) {
                const u = button(false, 'r2-btn r2-undo', 'Отменить всё', () => { if (foot.dataset.st !== 'wait')
                    useEnd('undo'); });
                u.setAttribute('aria-label', 'Отменить всё: как будто не нажимали, потраченное вернётся, кубики лягут теми же числами');
                u.disabled = wait;
                foot.append(u);
            }
            const b = button(true, 'r2-btn r2-done', 'Готово', () => { if (landed || foot.dataset.st !== 'wait')
                useEnd('done'); });
            b.disabled = wait;
            foot.append(b);
        }
        foot.classList.toggle('is-many', foot.children.length > 2);
    }
    let trackKey = '';
    function rayTrack(R) {
        track.classList.toggle('is-four', R.n === 4);
        track.classList.toggle('is-lots', R.n > 4);
        if (R.n > 4) {
            trackKey = 'lots';
            track.hidden = false;
            const say = `${Math.min(R.n, R.at() + 1)} из ${R.n}`;
            track.replaceChildren(el('b', 'ray-of', say), el('small', 'ray-of-t', R.twin ? 'цель' : 'луч'));
            track.setAttribute('aria-label', `${R.twin ? 'Цель' : 'Луч'} ${say}`);
            return;
        }
        const key = 'rays' + R.n;
        if (key !== trackKey) {
            trackKey = key;
            track.replaceChildren();
            for (let i = 0; i < R.n; i++) {
                if (i)
                    track.append(stepSeg());
                track.append(stepNode({ icon: el('b', 'ray-num', String(i + 1)), n: ' ' }));
            }
            track.classList.add('is-many');
        }
        track.hidden = false;
        const segs = track.querySelectorAll('.st-seg');
        const say = [];
        track.querySelectorAll('.st-node').forEach((b, i) => {
            var _a;
            const x = R.mark(i);
            stepMark(b, { now: x.now, done: x.done });
            b.classList.toggle('is-miss', !!x.miss);
            const w = b.querySelector('.st-n');
            if (w)
                w.textContent = x.t;
            (_a = segs[i]) === null || _a === void 0 ? void 0 : _a.classList.toggle('is-on', x.done);
            if (x.t)
                say.push(`${i + 1}: ${x.t}`);
        });
        track.setAttribute('aria-label', `${R.twin ? 'Цели' : 'Лучи'} по порядку. ${say.join(', ')}`);
    }
    function useTrack() {
        var _a, _b;
        const R = rays();
        track.classList.toggle('is-rays', !!R);
        if (!R)
            track.classList.remove('is-four', 'is-lots');
        if (R) {
            rayTrack(R);
            return;
        }
        const steps = (use === null || use === void 0 ? void 0 : use.steps) || [];
        if (landed && !laying && curRolls.length) {
            const k = curRolls[0].kind;
            const at0 = k === 'attack' ? steps.indexOf('Попадание') : k === 'dmg' ? steps.indexOf('Урон') : -1;
            if (at0 >= 0)
                stepVals[at0] = String(k === 'dmg' ? ((_a = sumOf === null || sumOf === void 0 ? void 0 : sumOf.total) !== null && _a !== void 0 ? _a : curRolls.reduce((a, e) => a + e.total, 0)) : curRolls[0].total);
        }
        track.hidden = steps.length < 2;
        if (track.hidden)
            return;
        const at = Math.min(steps.length - 1, Number(((_b = (dock.querySelector('[data-step]'))) === null || _b === void 0 ? void 0 : _b.dataset.step) || 0));
        const done = !usePend() && foot.dataset.st === 'close';
        const key = steps.join();
        if (key !== trackKey) {
            trackKey = key;
            const old = track.querySelectorAll('.st-node, .st-seg');
            const keep = old.length && steps.length * 2 - 1 > old.length && steps.slice(0, (old.length + 1) / 2).every((n, i) => old[i * 2].textContent === n);
            if (!keep)
                track.replaceChildren();
            for (let i = keep ? (old.length + 1) / 2 : 0; i < steps.length; i++) {
                if (i)
                    track.append(stepSeg());
                track.append(stepNode({ icon: stepIcon(steps[i]), n: steps[i] }));
            }
            track.classList.toggle('is-many', steps.length > 2);
        }
        const nodes = track.querySelectorAll('.st-node');
        const segs = track.querySelectorAll('.st-seg');
        nodes.forEach((b, i) => {
            var _a;
            const ok = i < at || (done && i === at);
            stepMark(b, { now: i === at && !done, done: ok });
            (_a = segs[i]) === null || _a === void 0 ? void 0 : _a.classList.toggle('is-on', i < at);
            const v = stepVals[i];
            const n = b.querySelector('.ray-num');
            if (v !== undefined) {
                if (n)
                    n.textContent = v;
                else {
                    const ic = b.querySelector('.st-ic');
                    const num = el('b', 'ray-num', v);
                    if (ic)
                        ic.replaceWith(num);
                    else
                        b.prepend(num);
                }
            }
            else if (n)
                n.replaceWith(stepIcon(steps[i]));
            b.classList.toggle('is-num', v !== undefined);
        });
        track.setAttribute('aria-label', `Шаг ${Math.min(at + 1, steps.length)} из ${steps.length}: ${steps[Math.min(at, steps.length - 1)]}`);
    }
    function useEnd(how) {
        var _a, _b, _c;
        const u = use;
        if (!u || !open)
            return;
        const held = inHand() && undo;
        const R = rays();
        if (R)
            R.dead = true;
        close();
        if (held && how !== 'done')
            held();
        if (how === 'undo') {
            (_a = u.undo) === null || _a === void 0 ? void 0 : _a.call(u);
            return;
        }
        (_b = opts.done) === null || _b === void 0 ? void 0 : _b.call(opts);
        (_c = u.done) === null || _c === void 0 ? void 0 : _c.call(u);
    }
    function xTap() {
        if (!open || (layer.classList.contains('is-fold') && !layer.classList.contains('is-hold')))
            return;
        if (inHand() && !thrown) {
            if (use) {
                useEnd('undo');
                return;
            }
            const u = undo;
            undo = null;
            idle = null;
            close();
            u === null || u === void 0 ? void 0 : u();
            return;
        }
        if (use)
            quitAsk();
        else
            leave();
    }
    function quitAsk() {
        if (!use || !open)
            return;
        quit.replaceChildren(quitCard(`Вы закрываете «${use.name}», не дойдя до конца. Что сделать?`, 'Продолжить применение', { stay: () => { quit.hidden = true; }, undo: use.undo && (() => useEnd('undo')), drop: () => useEnd('drop') }));
        quit.hidden = false;
    }
    for (const box of [dock, tileBox]) {
        box.addEventListener('click', (e) => {
            const t = e.target instanceof Element ? (e.target.closest('[data-tip], [data-desc]')) : null;
            if (!t || !use)
                return;
            e.stopPropagation();
            e.preventDefault();
            readLink(zone, t, opts.rules);
        }, true);
    }
    function leave() {
        var _a;
        if (!open || !landed)
            return;
        close();
        (_a = opts.done) === null || _a === void 0 ? void 0 : _a.call(opts);
    }
    const local = (e) => {
        const r = cv.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top];
    };
    stage.addEventListener('pointerdown', (e) => {
        var _a;
        if (!open || landed || !(t3 === null || t3 === void 0 ? void 0 : t3.holding))
            return;
        if (e.target instanceof Element && e.target.closest('button'))
            return;
        const [sx, sy] = local(e);
        if (!t3.finger.down(sx, sy, e.pointerId))
            return;
        e.preventDefault();
        (_a = stage.setPointerCapture) === null || _a === void 0 ? void 0 : _a.call(stage, e.pointerId);
        layer.classList.remove('is-hold');
        hint.textContent = '';
    });
    stage.addEventListener('pointermove', (e) => {
        if (!t3)
            return;
        const [sx, sy] = local(e);
        t3.finger.move(sx, sy, e.pointerId);
    });
    const up = (e) => t3 === null || t3 === void 0 ? void 0 : t3.finger.up(e.pointerId);
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
    const fromPoint = () => {
        const c = cv.getBoundingClientRect();
        if (lastPt && performance.now() - lastPt.t < 4000)
            return { sx: lastPt.x - c.left, sy: lastPt.y - c.top };
        return { sx: c.width / 2, sy: c.height - 24 };
    };
    const aim = (one = false) => {
        const c = cv.getBoundingClientRect();
        const f = field.getBoundingClientRect();
        return { sx: f.left + f.width / 2 - c.left, sy: f.top + f.height / 2 - c.top, rx: Math.max(24, Math.min(Math.min(f.width, 440) / 2 - 62, one ? 22 : Infinity)), ry: Math.max(10, f.height / 2 - 32) };
    };
    const applyNow = (change) => {
        var _a, _b, _c;
        if (!open)
            return 'Бросок уже закрыт';
        if (landed) {
            if (moved)
                return 'Бросок уже изменён после броска: это к нему больше не применить';
            because = change.die ? 'insp-die' : String(((_a = change.add) === null || _a === void 0 ? void 0 : _a.key) || '').replace(/^(act|add|meta|with|spend):/, '');
            const r = (_b = opts.boost) === null || _b === void 0 ? void 0 : _b.apply(cur, change, curRolls);
            because = '';
            return (r === null || r === void 0 ? void 0 : r.no) ? r.no.n : undefined;
        }
        if (!inHand())
            return 'Кубик уже летит';
        const r = (_c = opts.boost) === null || _c === void 0 ? void 0 : _c.apply(cur, change);
        return (r === null || r === void 0 ? void 0 : r.no) ? r.no.n : undefined;
    };
    const drawZone = (after = []) => {
        var _a;
        if (!opts.boost)
            return after;
        try {
            model = cur ? opts.boost.model(cur) : null;
        }
        catch (_b) {
            model = null;
        }
        const R = rays();
        if (model && R && rayHit())
            model.kept = !landed && R.cur > 0 && !!R.word && model.adv === R.word;
        const rest = pairAfter(model, after);
        picking = null;
        if (!landed && ((_a = model === null || model === void 0 ? void 0 : model.items) === null || _a === void 0 ? void 0 : _a.some((x) => x.pick))) {
            const late = model.items.filter((x) => x.pick);
            model.items = model.items.filter((x) => !x.pick);
            model.afterInfo = [...late.map((x) => ({ n: x.n, cost: (x.cost || []).join(', '), text: x.text, src: x.osrc })), ...(model.afterInfo || [])];
            model.after = model.afterInfo.map((x) => x.n);
        }
        drawBoost(zone, model, {
            apply: (it) => (it.pick ? applyPick() : applyNow({ add: it })),
            pick: pickOn,
            drop: (key) => applyNow({ drop: key }),
            mode: (v, o) => applyNow({ adv: v, drop: o === null || o === void 0 ? void 0 : o.drop, end: o === null || o === void 0 ? void 0 : o.end }),
            again: () => { if (landed) {
                drawLanded();
                paint(curRolls, curGroups);
                drawTaps();
            }
            else
                drawZone(); },
        });
        return rest;
    };
    const ownDice = (of) => curRolls.flatMap((e, ri) => (e.kind === 'dmg' && (of === undefined || e.of === of) ? e.dice.map((d, di) => { var _a; return ({ ri, di, v: d.v, sides: d.d, die: (_a = curGroups[ri]) === null || _a === void 0 ? void 0 : _a[di] }); }) : []));
    const tableDice = () => curRolls.flatMap((e, ri) => e.dice.map((d, di) => { var _a; return ({ ref: `${ri}:${di}`, ri, di, v: d.v, sides: d.d, die: (_a = curGroups[ri]) === null || _a === void 0 ? void 0 : _a[di] }); }));
    const canOf = (it) => new Set(it.pick.refs ? [...it.pick.refs.keys()] : ownDice(it.pick.of).map((o) => `${o.ri}:${o.di}`));
    let tools = ([]);
    let touched = '';
    function gather20(list, ri) {
        const insp = list.filter((x) => /^insp:\d+(@\d+)?$/.test(x.key));
        tools = [];
        let out = list;
        if (insp.length) {
            const one = { ...insp[0], key: 'insp-d20', what: 'перебросить один кубик', text: insp[0].text.replace(/^На к20 выпало \d+\. /, ''), pick: { max: 1, refs: new Map(insp.map((x) => [`${ri}:${parseInt(x.key.slice(5), 10)}`, x])) } };
            out = list.filter((x) => !insp.includes(x) || x === insp[0]).map((x) => (x === insp[0] ? one : x));
            tools.push({ it: one, can: canOf(one) });
        }
        for (const x of list) {
            const m = /^take:(\d+):/.exec(x.key);
            if (m)
                tools.push({ it: x, can: new Set([`${ri}:${m[1]}`]) });
        }
        return out;
    }
    const pickApi = {
        on: (it, go) => pickOn(it, go),
        apply: () => applyPick(),
        again: () => { picking = null; touched = ''; drawLanded(); paint(curRolls, curGroups); drawTaps(); },
    };
    function drawTaps() {
        var _a;
        (_a = field.querySelector('.r2-taps')) === null || _a === void 0 ? void 0 : _a.remove();
        if (!landed || laying || !t3)
            return;
        const can = picking ? canOf(picking.it) : new Set(tools.flatMap((t) => [...t.can]));
        if (!can.size)
            return;
        const c = cv.getBoundingClientRect();
        const f = field.getBoundingClientRect();
        const at = tableDice().filter((o) => can.has(o.ref)).map((o) => ({ ...o, p: o.die ? t3 === null || t3 === void 0 ? void 0 : t3.look(o.die) : null }));
        const box = el('div', 'r2-taps');
        at.forEach((o, n) => {
            if (!o.p)
                return;
            const p = o.p;
            const near = Math.min(...at.filter((x, k) => k !== n && x.p).map((x) => Math.max(Math.abs((x.p).x - p.x), Math.abs((x.p).y - p.y))));
            const w = Math.max(24, Math.min(Math.max(44, p.r * 2), near));
            const b = (el('button', 'r2-die'));
            b.type = 'button';
            if (w < 44)
                b.dataset.small = 'кубики лежат тесно';
            b.dataset.ref = o.ref;
            b.setAttribute('aria-pressed', String(!!(picking === null || picking === void 0 ? void 0 : picking.chosen.has(o.ref))));
            b.setAttribute('aria-label', `Кубик к${o.sides}, выпало ${o.v}: перебросить`);
            Object.assign(b.style, { left: `${p.x + c.left - f.left - w / 2}px`, top: `${p.y + c.top - f.top - w / 2}px`, width: `${w}px`, height: `${w}px` });
            b.addEventListener('click', (ev) => { ev.stopPropagation(); pickDie(o.ref); });
            box.append(b);
        });
        field.append(box);
    }
    function pickOn(it, go) {
        const can = canOf(it);
        picking = { it, chosen: new Set(can.has(touched) ? [touched] : can.size === 1 ? can : []), go };
        touched = '';
        drawTaps();
        pickSay();
    }
    function pickDie(ref) {
        var _a;
        if (!landed || foot.dataset.st === 'wait')
            return;
        if (picking) {
            const { chosen, it } = picking;
            if (chosen.has(ref))
                chosen.delete(ref);
            else {
                if (chosen.size >= it.pick.max)
                    chosen.delete([...chosen][0]);
                chosen.add(ref);
            }
            pickSay();
            return;
        }
        if (zone.classList.contains('is-desc'))
            drawLanded();
        const fit = tools.filter((t) => t.can.has(ref));
        if (!fit.length)
            return;
        const was = panel.getBoundingClientRect();
        touched = ref;
        if (fit.length === 1) {
            (_a = (zone.querySelector(`.tb-item[data-key="${CSS.escape(fit[0].it.key)}"]`))) === null || _a === void 0 ? void 0 : _a.click();
            touched = '';
        }
        else {
            const o = tableDice().find((x) => x.ref === ref);
            zone.replaceChildren();
            zone.classList.remove('has-why');
            zone.classList.add('is-desc');
            zone.append(zoneUp(pickApi.again), el('p', 'tb-pick', `Что сделать с кубиком «${o === null || o === void 0 ? void 0 : o.v}»?`));
            drawAfter(zone, fit.map((t) => ({ ...t.it, cost: t.it.cost || [] })), (x) => playMore(x), pickApi);
            paint(curRolls, curGroups);
            if (o === null || o === void 0 ? void 0 : o.die)
                t3 === null || t3 === void 0 ? void 0 : t3.tone(o.die, 'gold');
        }
        if (Math.abs(panel.getBoundingClientRect().top - was.top) > 1)
            hold3(was);
    }
    function pickSay() {
        if (!picking)
            return;
        const { it, chosen, go } = picking;
        paint(curRolls, curGroups);
        for (const o of tableDice())
            if (o.die && chosen.has(o.ref))
                t3 === null || t3 === void 0 ? void 0 : t3.tone(o.die, 'gold');
        for (const b of ([...field.querySelectorAll('.r2-die')]))
            b.setAttribute('aria-pressed', String(chosen.has(b.dataset.ref || '')));
        const k = chosen.size;
        go.textContent = k ? `Перебросить ${k} ${plural(k, 'кубик', 'кубика', 'кубиков')}` : it.pick.max === 1 ? 'Выберите кубик' : 'Выберите кубики';
        go.disabled = !k;
    }
    function applyPick() {
        if (!picking || !picking.chosen.size)
            return 'Нажмите на кубик, который перебросить';
        const { it, chosen } = picking;
        if (it.pick.refs) {
            const one = it.pick.refs.get([...chosen][0]);
            picking = null;
            return playMore(one);
        }
        const own = ownDice(it.pick.of);
        const redice = own.map((o, n) => (chosen.has(`${o.ri}:${o.di}`) ? n : -1)).filter((n) => n >= 0);
        again3 = new Set(chosen);
        const no = applyNow(it.key === 'insp-die' ? { die: own[redice[0]] } : { add: { ...it, patch: { ...it.patch, redice } } });
        again3 = null;
        return no;
    }
    let advTurn = false;
    function rayZone() {
        var _a, _b, _c, _d, _e;
        const R = rays();
        if (!R)
            return;
        const many = curRolls.length > 1;
        picking = null;
        tools = [];
        zone.replaceChildren();
        zone.classList.remove('is-desc', 'has-why');
        zone.classList.add('is-landed');
        panel.classList.toggle('is-each', many);
        if (many)
            rayMarks(R);
        if (many && R.sel === null) {
            zone.append(el('p', 'ray-back', `Ошиблись с ответом? Коснитесь кубика ${R.twin ? 'этой цели' : 'этого луча'}`));
            paint(curRolls, curGroups);
            drawTaps();
            return;
        }
        const i = many ? (R.sel) : 0;
        const e = R.roll(i);
        if (many)
            zone.append(el('p', 'ray-say', (e === null || e === void 0 ? void 0 : e.crit) ? `${R.name(i)}: крит, кости урона вдвое` : (e === null || e === void 0 ? void 0 : e.fumble) ? `${R.name(i)}: единица, это промах` : `${R.name(i)}: назовите мастеру ${(_a = e === null || e === void 0 ? void 0 : e.total) !== null && _a !== void 0 ? _a : ''}`));
        const list = gather20(R.items(i).filter((it) => !moreUsed.has(it.key)), i);
        if (e && !e.crit && !e.luck && !e.fate && !R.closed(i) && !said)
            zone.append(advRow((_e = (_c = (_b = e.word) !== null && _b !== void 0 ? _b : cur === null || cur === void 0 ? void 0 : cur.adv) !== null && _c !== void 0 ? _c : (_d = cur === null || cur === void 0 ? void 0 : cur.cmd) === null || _d === void 0 ? void 0 : _d.adv) !== null && _e !== void 0 ? _e : 0, (v) => rayAdv(e.id, v)));
        drawAfter(zone, list, playMore, pickApi);
        paint(curRolls, curGroups);
        if (!laying)
            fitEach();
        drawTaps();
    }
    function rayMarks(R) {
        field.querySelectorAll('.r2-row.is-ray').forEach((x, k) => {
            const w = R.say(k);
            x.classList.toggle('is-sel', R.sel === k);
            x.classList.toggle('is-lost', w === 'мимо');
            const n = x.querySelector('.r2-row-n');
            if (n)
                n.replaceChildren(R.name(k), ...(w ? [el('b', 'ray-word', w)] : []));
        });
        useTrack();
    }
    function rayAdv(roll, adv) {
        var _a, _b;
        if (!open || !landed)
            return;
        moreThrow = true;
        advTurn = true;
        const r = (_b = (_a = opts.boost) === null || _a === void 0 ? void 0 : _a.play) === null || _b === void 0 ? void 0 : _b.call(_a, { t: 'roll.adv', roll, adv });
        moreThrow = false;
        advTurn = false;
        if (r === null || r === void 0 ? void 0 : r.no)
            hint.textContent = r.no.n;
    }
    function drawLanded() {
        var _a, _b, _c, _d, _e, _f, _g;
        if (!opts.boost)
            return;
        panel.classList.remove('is-each');
        if (rayHit() && ((_a = curRolls[0]) === null || _a === void 0 ? void 0 : _a.kind) === 'attack') {
            rayZone();
            return;
        }
        picking = null;
        tools = [];
        let list = ([]);
        try {
            list = ((moreFn === null || moreFn === void 0 ? void 0 : moreFn()) || []).filter((it) => !moreUsed.has(it.key));
        }
        catch (_h) {
            list = [];
        }
        const d20 = curRolls.length > 0 && curRolls.every((e) => D20.has(e.kind));
        if (moved)
            drawBoostDone(zone, model);
        else {
            const raw = list.slice();
            list = drawZone(list);
            if (d20)
                list = raw;
        }
        zone.classList.add('is-landed');
        if (d20) {
            const m = (model);
            const late = !moved && m && !said ? m.items.filter((x) => x.spend) : [];
            const done = ((_b = m === null || m === void 0 ? void 0 : m.on) === null || _b === void 0 ? void 0 : _b.filter((x) => !x.hide)) || [];
            if (!moved && m) {
                m.items = late;
                m.asks = [];
                m.on = [];
            }
            const lit = m && !moved ? advOf(m).by : [];
            const used = done.map((x) => x.n).filter((n) => !lit.includes(n));
            const say = used.length ? `В этом броске: ${used.join(', ')}` : '';
            zone.replaceChildren();
            zone.classList.remove('is-desc', 'has-why');
            const crit = curRolls.some((e) => e.crit && (e.kind === 'attack' || e.kind === 'death'));
            if (say)
                zone.append(el('p', 'r3-used', say));
            if (crit)
                list = [];
            if (curRolls.length === 1)
                list = gather20(list, 0);
            const twin = new Set(list.map((x) => x.key));
            for (const x of late) {
                const y = list.find((z) => z.key === x.key);
                if (y && x.text)
                    y.text = x.text;
            }
            drawAfter(zone, [...late.filter((x) => !twin.has(x.key) && !moreUsed.has(x.key)).map((x) => ({ ...x, cost: x.cost || [], late: true })), ...list], (it) => ((it).late ? applyNow({ add: it }) : playMore(it)), pickApi);
            const e0 = curRolls.length === 1 ? curRolls[0] : null;
            if (!moved && m && !crit && !said)
                zone.prepend(forgotRow(m, done));
            else if (moved && (e0 === null || e0 === void 0 ? void 0 : e0.id) && ((_c = e0.dice) === null || _c === void 0 ? void 0 : _c.length) && !crit && !said && !e0.luck && !e0.fate)
                zone.prepend(advRow((_g = (_e = (_d = e0.word) !== null && _d !== void 0 ? _d : cur === null || cur === void 0 ? void 0 : cur.adv) !== null && _e !== void 0 ? _e : (_f = cur === null || cur === void 0 ? void 0 : cur.cmd) === null || _f === void 0 ? void 0 : _f.adv) !== null && _g !== void 0 ? _g : 0, (v) => rayAdv(e0.id, v)));
            drawTaps();
            return;
        }
        drawAfter(zone, list, playMore);
        if (!moved)
            tools = ((model === null || model === void 0 ? void 0 : model.items) || []).filter((x) => x.pick).map((it) => ({ it, can: canOf(it) }));
        drawTaps();
    }
    const forgotRow = (m, used) => {
        const { eff, by } = advOf(m);
        return advRow(eff, (v) => {
            const clash = (d) => !!d && d !== v;
            applyNow({ adv: v, drop: used.filter((x) => clash(x.dir)).map((x) => x.key), end: (m.armed || []).filter((a) => clash(a.dir)).map((a) => a.id) });
        }, by);
    };
    const advOf = (m) => { var _a; const eff = (_a = m.eff) !== null && _a !== void 0 ? _a : m.adv; return { eff, by: eff && m.adv !== eff ? m.by || [] : [] }; };
    function advRow(on, set, by = []) {
        const box = el('div', 'r3-forgot');
        box.append(advSwitch({ on, by }, set));
        return box;
    }
    function playMore(it) {
        var _a, _b, _c, _d;
        if (!open || !landed)
            return 'Бросок уже закрыт';
        moreThrow = !!it.throw;
        moreUsed.add(it.key);
        because = String(((_a = it.cmd) === null || _a === void 0 ? void 0 : _a.act) || ((_b = it.cmd) === null || _b === void 0 ? void 0 : _b.via) || it.key || 'more').replace(/^(act|add|meta|with|spend):/, '');
        const r = (_d = (_c = opts.boost) === null || _c === void 0 ? void 0 : _c.play) === null || _d === void 0 ? void 0 : _d.call(_c, it.cmd);
        because = '';
        moreThrow = false;
        if (!r || r.no)
            moreUsed.delete(it.key);
        if (!r)
            return 'Сейчас нельзя';
        if (r.no)
            return r.no.n;
        if (it.then) {
            if (use)
                stepVals = [];
            else
                close();
            it.then();
            return undefined;
        }
        if (landed)
            drawLanded();
        return undefined;
    }
    let reborn = false;
    const scene = () => {
        unpark();
        const bare = !!t3 && !t3.heal() && !reborn;
        if (t3 && !open && (t3.lost || bare)) {
            if (bare)
                reborn = true;
            t3.clear();
            t3.dispose();
            t3 = null;
            const fresh = (el('canvas', 'r2-cv'));
            cv.replaceWith(fresh);
            cv = fresh;
            warmed = false;
        }
        if (t3 || broken) {
            dressDice();
            return t3;
        }
        if (lastScene && !lastScene.cv.isConnected)
            lastScene.t3.dispose();
        const still = calm();
        try {
            t3 = createTray3d(cv, {
                lock: true, tilt: 0, size: 0.0925, sizeMax: 38, many: [0.92, 0.84, 0.76, 0.7], shade: 0.55, speed: 1.28,
                hit: (x, y, k, die) => { hop(x, y, k); fx.hit(x, y, k, die); },
                drawn: (now) => fx.beat(now),
                bottom: () => ui.clientHeight - stage.offsetHeight,
                home: 0.7,
                jolt: (x, y, z) => { if (!still)
                    ui.style.transform = x || y || z ? `translate3d(${(x * 0.5).toFixed(2)}px, ${(y * 0.5 - z * 0.28).toFixed(2)}px, 0)` : ''; },
            });
        }
        catch (_a) {
            broken = true;
            layer.hidden = true;
            return null;
        }
        lastScene = { t3, cv };
        dieLook = '';
        dressDice();
        (globalThis).APP_TRAY = t3;
        return t3;
    };
    let dieLook = '';
    function dressDice() {
        const cs = getComputedStyle(layer), v = (n) => cs.getPropertyValue(n).trim();
        const now = ['--die-mat', '--die-lit', '--die-ink', '--die-rim', '--die-font'].map(v), key = now.join('|');
        if (!t3 || key === dieLook)
            return;
        dieLook = key;
        if (!+now[0]) {
            t3.dress();
            return;
        }
        const rgb = (s) => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number), font = now[4];
        const put = () => { if (dieLook === key)
            t3 === null || t3 === void 0 ? void 0 : t3.dress({ lit: rgb(now[1]), ink: rgb(now[2]), rim: rgb(now[3]), mat: +now[0], font }); };
        document.fonts.load(font, '0123456789').then(put, put);
    }
    let because = '', shown = '';
    const fx = mountRollFx({ layer, cube: () => cv, tray: () => t3, get rules() { return opts.rules; }, hop, calm, name: (e) => { var _a; return ((_a = opts.name) === null || _a === void 0 ? void 0 : _a.call(opts, e)) || ''; }, active: opts.active });
    let warmed = false;
    let parked = false;
    const unpark = () => {
        if (!parked)
            return;
        parked = false;
        layer.style.transform = '';
    };
    function warm() {
        if (open || broken || warmed || (globalThis).APP_TRAY_OFF)
            return false;
        if (!t3)
            return !!scene();
        warmed = true;
        layer.classList.add('is-leaving');
        layer.style.transform = 'translateX(-101%)';
        parked = true;
        layer.hidden = false;
        const r = cv.getBoundingClientRect();
        t3.warm(r.width, r.height);
        requestAnimationFrame(() => requestAnimationFrame(() => {
            if (!parked)
                return;
            unpark();
            layer.hidden = true;
            layer.classList.remove('is-leaving');
        }));
        return false;
    }
    const unitsOf = (rolls) => rolls.map((e) => [
        ...e.dice.map((d) => ({ sides: d.d, value: Math.abs(d.v) })),
        ...(e.plus || []).filter((p) => p.d).map((p) => ({ sides: p.d, value: Math.abs(p.v) })),
        ...(extra.get(String(e.id)) || []),
    ]);
    const pieces = (u) => {
        if (u.sides !== 100)
            return [{ id: shapeFor(u.sides).id, value: u.value }];
        const [t, n] = splitD100(u.value);
        return [{ id: 'd10t', value: t }, { id: 'd10u', value: n }];
    };
    function await3(my, start, done, bare) {
        const fail = () => { if (my === turn && open && !landed)
            bare(); };
        try {
            start().done.then((got) => { if (my !== turn)
                return; if (got.length)
                done(got);
            else
                fail(); }, fail);
        }
        catch (_a) {
            fail();
        }
    }
    function settle(rolls, force = null) {
        var _a;
        const s = (t3);
        const left = lying.slice();
        const units = unitsOf(rolls);
        const own = new Map();
        units.forEach((us, ri) => {
            let k = 0;
            us.forEach((u, di) => {
                const ps = pieces(u);
                const was = (curGroups[ri] || []).slice(k, (k += ps.length));
                if ((force === null || force === void 0 ? void 0 : force.has(`${ri}:${di}`)) || !ps.every((p, n) => was[n] && left.includes(was[n]) && was[n].shape.id === p.id && was[n].value === p.value))
                    return;
                for (const d of was)
                    left.splice(left.indexOf(d), 1);
                own.set(`${ri}:${di}`, was);
            });
        });
        const plan = units.map((us, ri) => us.map((u, di) => {
            if (force === null || force === void 0 ? void 0 : force.has(`${ri}:${di}`))
                return { u, dice: (null) };
            const mine = own.get(`${ri}:${di}`);
            if (mine)
                return { u, dice: mine };
            const ps = pieces(u);
            const got = [];
            for (const p of ps) {
                const i = left.findIndex((d) => d.shape.id === p.id && d.value === p.value);
                if (i < 0)
                    break;
                got.push(left.splice(i, 1)[0]);
            }
            if (got.length === ps.length)
                return { u, dice: got };
            left.push(...got);
            return { u, dice: null };
        }));
        const fresh = plan.flat().filter((x) => !x.dice).map((x) => x.u);
        const why = shown || because;
        because = shown = '';
        const same = fresh.flatMap(pieces);
        const struck = why && !calm() && rollWay() !== 'self' && left.length && left.length === same.length && left.every((d, i) => d.shape.id === same[i].id) ? left.slice() : null;
        if (!struck)
            s.drop(left);
        lying = lying.filter((d) => !left.includes(d));
        for (const d of lying)
            s.tone(d, '');
        const groupsOf = (got) => {
            let k = 0;
            return plan.map((us) => us.flatMap((x) => x.dice || got.slice(k, (k += x.u.sides === 100 ? 2 : 1))));
        };
        s.scale(lying.length + fresh.reduce((a, u) => a + (u.sides === 100 ? 2 : 1), 0));
        if (!fresh.length) {
            afterLand(turn, rolls, groupsOf([]), why);
            return;
        }
        const my = ++turn;
        const was = snap();
        landed = false;
        quietSet(true);
        clearRes();
        curRolls = rolls;
        layLanded();
        roomFor(rolls);
        s.fit();
        fold(was);
        hopSet = null;
        pool.style.top = `${aim().sy}px`;
        const go = { dice: fresh, from: fromPoint(), to: aim() };
        const done = (got) => {
            if (my !== turn || !got.length)
                return;
            afterLand(my, rolls, groupsOf(got), why);
        };
        const bare = () => afterLand(my, rolls, groupsOf([]), why);
        const made = (got) => fx.more(got);
        if (rollWay() === 'self') {
            take(fresh.length, fresh.length > 1 ? 'новые кубики' : 'новый кубик');
            await3(my, () => s.hold({ ...go, stay: true, made }), done, bare);
        }
        else {
            hint.textContent = '';
            if (struck) {
                const star = why.startsWith('insp') ? (_a = [...app.querySelectorAll('.insp-star')].find((n) => n.getClientRects().length)) === null || _a === void 0 ? void 0 : _a.getBoundingClientRect() : null;
                const kick = (w) => {
                    var _a, _b;
                    if (my !== turn || !open)
                        return;
                    const f = go.to, c = cv.getBoundingClientRect(), d = w ? 96 * w.k : 0;
                    const to = { ...f, sx: Math.max(50, Math.min(c.width - 50, s.look(struck[0]).x + Math.cos((_a = w === null || w === void 0 ? void 0 : w.a) !== null && _a !== void 0 ? _a : 0) * d)), sy: Math.max(50, Math.min(c.height * 0.6, s.look(struck[0]).y + Math.sin((_b = w === null || w === void 0 ? void 0 : w.a) !== null && _b !== void 0 ? _b : 0) * d)) };
                    await3(my, () => s.toss({ ...go, to, at: struck, keep: true, power: 0.12, made }), done, bare);
                };
                if (fx.redo({ why, old: struck, from: go.from, star, m: (rolls[0].tags || [])[0] }, kick))
                    return;
                kick(undefined);
                return;
            }
            const birth = (d) => { if (my === turn && open)
                await3(my, () => s.toss({ ...go, ...(d ? { from: { sx: d.x, sy: d.y } } : {}), keep: true, power: d ? .15 : 0, made }), done, bare); };
            if (why && lying.length && !calm() && fx.grow(why, lying, birth))
                return;
            birth(undefined);
        }
    }
    const take = (n, what) => {
        layer.classList.add('is-hold');
        xB.hidden = false;
        hint.textContent = `Смахните ${what || (n > 1 ? 'кубики' : 'кубик')} пальцем или просто нажмите`;
    };
    const roomFor = (rolls) => {
        const s = (t3);
        stage.classList.toggle('is-rows', rolls.length > 1);
        const { rows, need, R: R0 } = fitOf(rolls);
        let R = R0;
        const free = stage.clientHeight - topPad() - 6 - (rows ? rowsH(curRolls) : RES_H);
        while (R > 20 && need(R) > free)
            R *= 0.94;
        s.cap((capNow = R));
        field.style.height = '';
        field.style.minHeight = `${Math.ceil(need(R))}px`;
    };
    const fitOf = (rolls) => {
        const s = (t3);
        const sets = unitsOf(rolls).map((us) => us.flatMap((u) => (u.sides === 100 ? ['d10t', 'd10u'] : [shapeFor(u.sides).id])));
        const n = sets.flat().length;
        const fw = Math.min(field.clientWidth, 440);
        const rows = rolls.length > 1;
        const two = pairs(rolls);
        const need = (R) => {
            let h = 0;
            let half = 0;
            let lines = 0;
            for (const set of sets) {
                const step = Math.max(8, ...set.map((id) => { const f = SHAPES[id]; return R * f.size * (f.rCol || 1); })) * 2.05 + 6;
                const k = Math.ceil(set.length / Math.max(1, Math.floor((rows ? fw * WIDE : fw) / step))) || 1;
                const row = Math.max(rows ? 44 : 0, k * step);
                if (two && set.length <= halfOf(rolls)) {
                    half = 1 - half;
                    if (!half)
                        continue;
                }
                else
                    half = 0;
                h += row;
                lines++;
            }
            return rows ? h + 12 + 6 * (lines - 1) : h + 8;
        };
        s.cap(Infinity);
        let R = s.sizeFor(n);
        s.cap(capNow);
        if (rows)
            for (const set of sets) {
                const per = set.length > 4 ? 3 : Math.min(2, set.length);
                const f = Math.max(...set.map((id) => SHAPES[id].size * (SHAPES[id].rCol || 1)));
                R = Math.min(R, ((fw * WIDE) / per - 6.5) / 2.05 / f);
            }
        return { rows, need, R };
    };
    const pairs = (rolls) => {
        if (rolls.length > (rayHit() ? 1 : 2) && rolls.every((e) => e.kind === 'attack'))
            return true;
        const dmg = rolls.filter((e) => e.kind !== 'surge-table');
        return dmg.length > 5 && dmg.every((e) => e.kind === 'dmg' && e.of === dmg[0].of);
    };
    const halfOf = (rolls) => { var _a; return (((_a = rolls[0]) === null || _a === void 0 ? void 0 : _a.kind) === 'dmg' ? 2 : 1); };
    const clearRes = () => {
        res.replaceChildren();
        res.classList.remove('is-shown');
        field.replaceChildren();
        field.style.height = '';
        field.classList.remove('is-rows');
        pool.classList.remove('is-gold', 'is-red');
    };
    function show(events, spec, cancel, same = false, useSpec) {
        var _a, _b, _c, _d;
        const last = new Map();
        for (const e of events)
            if (e.t === 'roll' && ((_a = e.dice) === null || _a === void 0 ? void 0 : _a.length))
                last.set(String(e.id), e);
        const rolls = [...last.values()];
        if (!rolls.length || broken || (globalThis).APP_TRAY_OFF)
            return;
        layer.hidden = false;
        const s = scene();
        if (!s)
            return;
        if (!open && !solo) {
            layer.classList.remove('is-solo');
        }
        const inHandNow = open ? panel.getBoundingClientRect() : null;
        if (!open) {
            thrown = false;
            stepVals = [];
            landed = false;
            curRolls = [];
            forgot = false;
        }
        if (useSpec)
            useStart(useSpec);
        else if (!use && !open)
            useClear();
        evs = events;
        hideNums(rolls);
        if ((spec === null || spec === void 0 ? void 0 : spec.redo) && open && idle && !landed) {
            const my = ++turn;
            cur = spec;
            curRolls = rolls;
            idle = thrower(my, rolls, same);
            const old = panel.getBoundingClientRect();
            drawZone();
            idleSay();
            if (!armed && Math.abs(panel.getBoundingClientRect().top - old.top) > 1)
                hold3(old);
            return;
        }
        if ((spec === null || spec === void 0 ? void 0 : spec.redo) && open && landed && lying.length) {
            cur = spec;
            settle(rolls, again3);
            return;
        }
        const curRolls0 = curRolls;
        const was0 = armed ? null : snap();
        const my = ++turn;
        idle = null;
        landed = false;
        quietSet(true);
        moved = false;
        answers = null;
        moreFn = null;
        moreUsed = new Set();
        extra = new Map();
        nameOf = {};
        sumOf = null;
        curRolls = rolls;
        curGroups = [];
        undo = cancel || null;
        cur = spec || null;
        const stay = open && !!use && !armed && lying.length > 0 && !hurry(rolls);
        layer.classList.toggle('has-lying', stay);
        if (!stay)
            clearRes();
        else {
            (_b = field.querySelector('.r2-taps')) === null || _b === void 0 ? void 0 : _b.remove();
            const m0 = res.querySelector('.r2-mean');
            if (m0 && said && ((_c = curRolls0 === null || curRolls0 === void 0 ? void 0 : curRolls0[0]) === null || _c === void 0 ? void 0 : _c.kind) === 'attack')
                m0.textContent = `Мастер сказал: ${said}`;
        }
        said = '';
        title.textContent = (use && !tileBox.firstChild ? use.name : '') || (rolls.length > 1 && KINDS[rolls[0].kind]) || ((_d = opts.name) === null || _d === void 0 ? void 0 : _d.call(opts, rolls[0])) || KIND[rolls[0].kind] || 'Бросок';
        zone.replaceChildren();
        zone.classList.remove('is-desc', 'has-why', 'is-landed');
        if (!open) {
            panel.getAnimations().forEach((a) => a.cancel());
            layer.classList.remove('is-fold');
            panel.style.transform = '';
        }
        layer.classList.remove(...LEAVING);
        if (!open)
            layer.classList.remove('is-open');
        if (!open) {
            open = true;
            app.classList.add('has-roll3');
            requestAnimationFrame(() => requestAnimationFrame(() => { if (open)
                layer.classList.add('is-open'); }));
        }
        s.fit();
        if (!stay) {
            s.gather();
            lying = [];
        }
        const go = thrower(my, rolls, same);
        if (!armed && hurry(rolls)) {
            armed = was0;
            queueMicrotask(() => { if (my === turn && open && !landed)
                go(); });
            return;
        }
        idle = go;
        layer.classList.add('is-idle');
        footSet('cancel');
        drawZone();
        hint.textContent = '';
        if (!armed)
            hold3(inHandNow);
    }
    const thrower = (my, rolls, same) => () => {
        const s = t3;
        if (!s || my !== turn)
            return;
        const dice = unitsOf(rolls).flat();
        const done = (got) => {
            if (my !== turn || !got.length)
                return;
            let k = 0;
            afterLand(my, rolls, unitsOf(rolls).map((us) => us.flatMap((u) => got.slice(k, (k += u.sides === 100 ? 2 : 1)))));
        };
        const bare = () => afterLand(my, rolls, rolls.map(() => []));
        fx.clear();
        const was = snap();
        layer.classList.remove('is-idle', 'has-lying');
        if (lying.length) {
            s.gather();
            lying = [];
        }
        clearRes();
        curRolls = rolls;
        layLanded();
        roomFor(rolls);
        s.fit();
        fold(was);
        hopSet = null;
        const to = aim(dice.length === 1);
        pool.style.top = `${to.sy}px`;
        const k = power;
        power = 0;
        const from = fromPoint();
        const parts = unitsOf(rolls).map((us) => us.reduce((n, u) => n + (u.sides === 100 ? 2 : 1), 0));
        const made = (got) => { let n = 0; fx.fly(rolls, parts.map((c) => got.slice(n, (n += c))), from, cur, evs); };
        if (rollWay() === 'self' && !solo) {
            take(dice.length);
            if (same)
                hint.textContent = `Кубики те же, что до «Отменить»: лягут так же. Смахните или нажмите`;
            await3(my, () => s.hold({ dice, from, to, stay: true, made }), done, bare);
            return;
        }
        thrown = true;
        hint.textContent = same ? 'Кубики те же, что до «Отменить»' : '';
        await3(my, () => s.toss({ dice, from, to, keep: true, power: k, ...fx.fan(rolls, parts, cur), made }), done, bare);
    };
    function afterLand(my, rolls, groups, why = '') {
        var _a, _b;
        if (my !== turn || !t3)
            return;
        landed = true;
        thrown = true;
        layer.classList.remove('is-hold');
        quietSet(false);
        const R = rays();
        if (R && rayHit())
            R.word = (_b = (_a = cur.adv) !== null && _a !== void 0 ? _a : cur.cmd.adv) !== null && _b !== void 0 ? _b : 0;
        (globalThis).APP_ROLL2_LANDS = ((globalThis).APP_ROLL2_LANDS || 0) + 1;
        undo = null;
        curRolls = rolls;
        curGroups = groups;
        lying = groups.flat();
        hint.textContent = '';
        const spots = drawSum(rolls, groups);
        footSet('close');
        drawLanded();
        if (!solo)
            lift();
        if (spots.length)
            t3.place(spots).then(() => { if (my === turn && open && landed)
                drawTaps(); });
        else
            drawTaps();
        paint(rolls, groups);
        fate(rolls);
        fx.land(rolls, groups, why);
        if (solo)
            soloOut(my, rolls[0]);
    }
    function fate(rolls) {
        var _a;
        if (calm())
            return;
        const n = (res.querySelector('.r2-total'));
        if (!n || rolls.length > 1)
            return;
        if (rolls[0].crit || (rolls[0].kind === 'surge' && rolls[0].total === ((_a = rolls[0].wave) !== null && _a !== void 0 ? _a : 1))) {
            n.animate([{ transform: 'translateY(-10px) scale(2.1)', opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'translateY(0) scale(1)', opacity: 1 }], { duration: 190, easing: 'cubic-bezier(.6, 0, .95, .5)' });
            const my = turn;
            setTimeout(() => {
                if (my !== turn || !open)
                    return;
                const c = cv.getBoundingClientRect();
                const r = n.getBoundingClientRect();
                hop(r.left + r.width / 2 - c.left, r.top + r.height / 2 - c.top, 1.5);
                ui.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(5px)', offset: .2 }, { transform: 'translateY(-1.5px)', offset: .5 }, { transform: 'translateY(0)' }], { duration: 220, easing: 'ease-out' });
            }, 190);
        }
        else if (rolls[0].fumble) {
            n.animate([{ transform: 'translateY(-24px) rotate(0)', opacity: 0 }, { transform: 'translateY(-9px) rotate(0)', opacity: 1, offset: .4, easing: 'cubic-bezier(.5, 0, .9, .6)' }, { transform: 'translateY(3px) rotate(-9deg)', offset: .8 }, { transform: 'translateY(2px) rotate(-7deg)', opacity: 1 }], { duration: 420, fill: 'forwards' });
        }
    }
    function paint(rolls, groups) {
        var _a;
        if (!t3)
            return;
        let gold = false;
        let red = false;
        const R = rolls.length > 1 && rayHit() && ((_a = rolls[0]) === null || _a === void 0 ? void 0 : _a.kind) === 'attack' ? rays() : null;
        const lost = (i) => (R === null || R === void 0 ? void 0 : R.say(i)) === 'мимо';
        rolls.forEach((e, i) => {
            const twenty = D20.has(e.kind) && e.dice.every((d) => d.d === 20);
            e.dice.forEach((d, n) => {
                var _a;
                const die = (_a = groups[i]) === null || _a === void 0 ? void 0 : _a[n];
                if (!die || d.d === 100)
                    return;
                const v = Math.abs(d.v);
                t3 === null || t3 === void 0 ? void 0 : t3.tone(die, d.off || lost(i) ? 'dim' : twenty && v === 20 ? 'gold' : twenty && v === 1 ? 'red' : '');
            });
            if (e.crit)
                gold = true;
            if (e.fumble)
                red = true;
        });
        pool.classList.toggle('is-gold', gold);
        pool.classList.toggle('is-red', red && !gold);
    }
    const diceLine = (e) => {
        const on = e.dice.filter((d) => !d.off).map((d) => (d.by ? `${d.v} (${d.by}: была ${d.was})` : e.kind === 'dmg' && d.was !== undefined ? `${d.v} (было ${d.was})` : d.v));
        const off = e.dice.filter((d) => d.off).map((d) => d.v);
        const sides = [...new Set(e.dice.map((d) => d.d))].map((d) => 'к' + d).join(', ');
        const mod = e.mod ? (e.mod > 0 ? ` + ${e.mod}` : ` − ${-e.mod}`) : '';
        const nb = (t) => t.replace(/ ([+−]) /g, ' $1\u00a0').replace(/: /, ':\u00a0');
        return nb(`${sides}: ${on.join(' + ')}${off.length ? ` (${off.join(', ')} не в счёт)` : ''}${mod}`);
    };
    const why = (e) => {
        const lines = explainRoll(e);
        if (!lines.length)
            return;
        read(zone, { title: `Откуда ${e.total}`, sub: KIND[e.kind] || '', text: lines.join('\n') }, opts.rules);
    };
    function drawSum(rolls, groups) {
        var _a;
        const s = (t3);
        res.replaceChildren();
        field.replaceChildren();
        if (rolls.length > 1)
            field.style.height = '';
        const c = cv.getBoundingClientRect();
        const spots = [];
        const stepOf = (g) => Math.max(8, ...g.map((d) => s.restR(d) * (d.shape.rCol || 1))) * 2.05 + 6;
        const grid = (g, box, step, per) => {
            const lines = Math.ceil(g.length / per) || 1;
            const y0 = box.top - c.top + (box.height - lines * step) / 2;
            g.forEach((d, n) => {
                const row = Math.floor(n / per);
                const inRow = Math.min(per, g.length - row * per);
                const x0 = box.left - c.left + (box.width - inRow * step) / 2;
                spots.push({ die: d, sx: x0 + (n % per) * step + step / 2, sy: y0 + row * step + step / 2 });
            });
        };
        if (rolls.length === 1) {
            const e = rolls[0];
            const g = groups[0] || [];
            field.classList.remove('is-rows');
            const step = stepOf(g);
            const fw = Math.min(field.clientWidth, 440);
            const per = Math.max(1, Math.min(g.length, Math.floor(fw / step)));
            const lines = Math.ceil(g.length / per) || 1;
            if (lines * step + 8 > field.clientHeight)
                field.style.height = `${Math.ceil(lines * step + 8)}px`;
            const f = field.getBoundingClientRect();
            const inside = g.every((d) => {
                const p = s.look(d);
                return Math.abs(p.x - (f.left + f.width / 2 - c.left)) <= Math.min(f.width, 440) / 2 - p.r - 4 && Math.abs(p.y - (f.top + f.height / 2 - c.top)) <= f.height / 2 - p.r * 0.92;
            });
            if (!inside)
                grid(g, f, step, per);
            const total = el('b', 'r2-total r2-v' + (e.crit ? ' is-crit' : e.fumble ? ' is-fumble' : ''), String(e.total));
            if (e.id)
                total.dataset.ids = e.id;
            const line = el('div', 'r2-line');
            line.append(total);
            const m = rollMeaning(e, evs);
            if (m)
                line.append(el('span', 'r2-mean', m));
            res.append(line, sumLine(e));
            (_a = opts.after) === null || _a === void 0 ? void 0 : _a.call(opts, res, e);
        }
        else {
            const many = sums(rolls);
            field.classList.add('is-rows');
            field.style.height = 'auto';
            const two = pairs(rolls);
            const list = el('div', 'r2-rows' + (two ? ' is-two' : ''));
            const rows = rolls.map((e, i) => {
                const g = groups[i] || [];
                const row = el('div', 'r2-row' + (two && g.length > halfOf(rolls) ? ' is-wide' : '') + (two && e.kind === 'dmg' ? ' is-mini' : ''));
                if (e.id)
                    row.dataset.ids = e.id;
                const step = stepOf(g);
                const most = Math.max(1, Math.floor((Math.min(field.clientWidth, 440) * WIDE) / step));
                const lines = Math.ceil(g.length / most) || 1;
                const per = Math.max(1, Math.ceil(g.length / lines));
                const slot = el('div', 'r2-slot');
                slot.style.width = `${per * step}px`;
                slot.style.height = `${lines * step}px`;
                const t = el('button', 'r2-row-t');
                (t).type = 'button';
                t.setAttribute('aria-label', `Откуда ${e.total}`);
                const R = rayHit() && e.kind === 'attack' ? rays() : null;
                const pickRay = () => {
                    if (!R || !landed)
                        return;
                    if (R.sel === i)
                        return;
                    const was = panel.getBoundingClientRect();
                    R.tap(i);
                    rayZone();
                    if (Math.abs(panel.getBoundingClientRect().top - was.top) > 1)
                        hold3(was);
                };
                if (R) {
                    row.classList.add('is-ray');
                    slot.addEventListener('click', (ev) => { ev.stopPropagation(); pickRay(); });
                    t.setAttribute('aria-label', `${R.name(i)}: ${e.total}. Что с ним можно сделать`);
                }
                t.addEventListener('click', (ev) => { ev.stopPropagation(); if (R && R.sel !== i)
                    pickRay();
                else
                    why(e); });
                const h = el('span', 'r2-row-h');
                const name = R ? R.name(i) : two && nameOf[String(e.id)] ? nameOf[String(e.id)] : rowName(e, many);
                if (name && (!two || R || nameOf[String(e.id)]))
                    h.append(el('span', 'r2-row-n', name));
                h.append(el('b', 'r2-v', String(e.total)));
                t.append(h);
                const m = rollMeaning(e, evs);
                if (m && !many && !two && !rolls.slice(i + 1).some((x) => rollMeaning(x, evs) === m))
                    t.append(el('span', 'r2-row-m', m));
                t.append(el('small', 'r2-row-d', diceLine(e)));
                row.append(slot, t);
                list.append(row);
                return { g, slot, step, per };
            });
            const even = two ? rows.filter((r) => r.g.length <= halfOf(rolls)) : rows;
            const wide = Math.max(...even.map((r) => r.per * r.step));
            for (const r of even)
                r.slot.style.width = `${wide}px`;
            field.append(list);
            for (const r of rows)
                grid(r.g, r.slot.getBoundingClientRect(), r.step, r.per);
            if (many) {
                const line = el('div', 'r2-line');
                line.append(el('span', 'r2-total-l', 'Всего'), el('b', 'r2-total', String(rolls.reduce((a, e) => a + e.total, 0))));
                res.append(line);
                const m = rollMeaning(rolls[rolls.length - 1], evs);
                if (m)
                    line.append(el('span', 'r2-mean', m));
            }
            else if (two && rolls.every((e) => e.kind === 'attack') && rayHit()) {
            }
            else if (two) {
                const m = rollMeaning(rolls[rolls.length - 1], evs);
                if (m)
                    res.append(el('span', 'r2-mean is-all', m));
            }
        }
        drawTotal();
        res.classList.add('is-shown');
        s.fit();
        const inn = s.inner();
        return spots.filter((p) => p.sy < inn.y1 - 8);
    }
    const sums = (rolls) => ['dmg', 'heal', 'hd'].some((k) => rolls.every((e) => e.kind === k));
    function rowName(e, many) {
        var _a, _b, _c, _d, _e, _f, _g;
        if (many && whomRow(e))
            return whomRow(e);
        const what = (many && ((_a = e.tags) === null || _a === void 0 ? void 0 : _a[0]) ? String((DAMAGE)[e.tags[0]] || '') : '') || KIND[e.kind] || 'Кость';
        const away = many && ((sumOf === null || sumOf === void 0 ? void 0 : sumOf.apart) || []).includes(String(e.id)) ? ', отдельно' : '';
        let own = nameOf[String(e.id)];
        if (!own && curRolls.length > 1 && e.of && (e.kind === 'charges' || e.kind === 'die')) {
            const t = ((_b = opts.name) === null || _b === void 0 ? void 0 : _b.call(opts, e)) || '', at = t.indexOf(': '), n = at > 0 ? t.slice(at + 2) : '';
            const kin = curRolls.filter((x) => x.kind === e.kind && x.of === e.of);
            if (n)
                return kin.length > 1 ? `${n}, ${kin.findIndex((x) => x.id === e.id) + 1}` : n;
        }
        if (!KIND[e.kind])
            return own || (curRolls.some((x) => x.kind === 'surge-table') ? 'Для исхода' : curRolls.length > 1 ? `Кубик ${curRolls.findIndex((x) => x.id === e.id) + 1}` : what);
        if (!own && many && curRolls.some((x) => { var _a, _b; return x !== e && ((_a = x.tags) === null || _a === void 0 ? void 0 : _a[0]) === ((_b = e.tags) === null || _b === void 0 ? void 0 : _b[0]); }))
            own = ((_g = (_f = (_e = (_d = (_c = opts.rules) === null || _c === void 0 ? void 0 : _c.acts) === null || _d === void 0 ? void 0 : _d.get) === null || _e === void 0 ? void 0 : _e.call(_d, e.of)) === null || _f === void 0 ? void 0 : _f.a) === null || _g === void 0 ? void 0 : _g.n) || '';
        return (own ? `${own}, ${what.charAt(0).toLowerCase()}${what.slice(1)}` : what) + away;
    }
    function total(o) {
        if (!open)
            return;
        sumOf = o;
        if (landed)
            drawTotal();
    }
    function drawTotal() {
        const o = sumOf;
        if (!o || !curRolls.length || !sums(curRolls))
            return;
        for (const row of ([...field.querySelectorAll('.r2-row')])) {
            const e = curRolls.find((x) => String(x.id) === row.dataset.ids);
            const n = row.querySelector('.r2-row-n');
            if (e && n)
                n.textContent = rowName(e, true);
        }
        if (landed)
            useTrack();
        const all = res.querySelector('.r2-total');
        if (!all)
            return;
        for (const x of res.querySelectorAll('.r2-all'))
            x.remove();
        if (curRolls.length > 1)
            all.textContent = String(o.total);
        else if (o.late && (o.apart || []).includes(String(curRolls[0].id))) {
            all.textContent = String(o.total);
        }
        else if (o.total !== curRolls[0].total && !(o.apart || []).includes(String(curRolls[0].id))) {
            res.append(el('span', 'r2-all', `Всего ${o.total}${o.plus ? `: ${o.plus}` : ''}`));
        }
        if (o.late)
            res.append(el('span', 'r2-all r2-late', o.late));
    }
    function flat(v, text, e) {
        var _a, _b;
        if (!open || !use || !t3 || broken)
            return false;
        turn++;
        idle = null;
        landed = true;
        undo = null;
        moreFn = null;
        cur = null;
        quietSet(false);
        t3.drop(lying);
        lying = [];
        curRolls = [];
        curGroups = [];
        sumOf = null;
        clearRes();
        field.style.minHeight = '';
        const at = (_b = (_a = use.steps) === null || _a === void 0 ? void 0 : _a.indexOf('Урон')) !== null && _b !== void 0 ? _b : -1;
        if (at >= 0)
            stepVals[at] = String(v);
        stage.classList.remove('is-rows');
        hint.textContent = '';
        const line = el('div', 'r2-line');
        line.append(el('b', 'r2-total r2-v', String(v)), el('span', 'r2-mean', text));
        res.append(line);
        if (e) {
            const from = sumLine(e);
            const l = from.querySelector('.r2-sum-l');
            if (l)
                l.textContent = (l.textContent || '').replace(/^0\s*\+\s*/, '');
            res.append(from);
        }
        res.classList.add('is-shown');
        zone.replaceChildren(el('p', 'tb-calm', 'Кубиков у этого урона нет: число всегда одно'));
        zone.classList.remove('is-desc', 'has-why');
        zone.classList.add('is-landed');
        footSet('close');
        t3.fit();
        return true;
    }
    function mean(text) {
        if (!open || !landed)
            return;
        const m = res.querySelector('.r2-mean');
        if (m)
            m.textContent = text;
    }
    function names(map) {
        if (!open)
            return;
        nameOf = map;
        if (!landed)
            return;
        const many = sums(curRolls);
        for (const row of ([...field.querySelectorAll('.r2-row')])) {
            const e = curRolls.find((x) => String(x.id) === row.dataset.ids);
            const n = row.querySelector('.r2-row-n');
            if (e && n)
                n.textContent = rowName(e, many);
        }
    }
    function sumLine(e) {
        var _a, _b;
        const b = (el('button', 'r2-sum'));
        b.type = 'button';
        b.setAttribute('aria-label', `Откуда ${e.total}`);
        const sum = (explainShort(e)[1] || '').replace(/^Итого:\s*/, '');
        const off = e.dice.filter((d) => d.off);
        if (off.length && D20.has(e.kind)) {
            const on = e.dice.find((d) => !d.off);
            const by = e.luck ? 'Везунчик' : e.adv > 0 ? 'преимущество' : e.adv < 0 ? 'помеха' : '';
            b.append(el('span', 'r2-sum-d', `к20: ${e.dice.map((d) => d.v).join(' и ')}${by ? ` · ${by}` : ''}, в счёт ${(_b = (_a = on === null || on === void 0 ? void 0 : on.v) !== null && _a !== void 0 ? _a : e.nat) !== null && _b !== void 0 ? _b : ''}`));
        }
        const lucky = luckyLine(e);
        if (lucky)
            b.append(el('span', 'r2-sum-d', lucky));
        const line = sum && sum !== String(e.total) ? sum : e.dice.length ? diceLine(e) : '';
        b.append(el('span', 'r2-sum-l', line || 'откуда число'));
        b.addEventListener('click', (ev) => { ev.stopPropagation(); why(e); });
        return b;
    }
    function more(roll, list, stay = false) {
        if (!open || !opts.boost || !curRolls.some((e) => e.id === roll))
            return false;
        moreFn = list;
        if (stay)
            keep = true;
        if (landed)
            drawLanded();
        return true;
    }
    function again(events, cmd) {
        if (!open || !landed || !t3)
            return false;
        const born = (cmd === null || cmd === void 0 ? void 0 : cmd.t) === 'use' && (fx.grows(cmd.act) || fx.redoes(cmd.act)) && !calm();
        const ids = new Set(curRolls.map((e) => e.id));
        const re = events.filter((e) => e.t === 'roll' && e.re && ids.has(e.id));
        if (!re.length) {
            if ((cmd === null || cmd === void 0 ? void 0 : cmd.t) === 'use' && events.some((e) => e.t === 'roll') && !events.some((e) => { var _a; return (_a = e.dice) === null || _a === void 0 ? void 0 : _a.length; }))
                fx.gift(cmd.act, curGroups.at(-1) || []);
            return false;
        }
        const was = new Map(curRolls.map((e) => [e.id, e]));
        const rolls = curRolls.map((e) => re.find((x) => x.id === e.id) || e);
        moved = true;
        evs = events;
        hideNums(rolls);
        if (born)
            because = cmd.act;
        if (!moreThrow && !born) {
            curRolls = rolls;
            drawLanded();
            const spots = drawSum(rolls, curGroups);
            if (spots.length)
                t3.place(spots);
            paint(rolls, curGroups);
            fx.gift(because || ((cmd === null || cmd === void 0 ? void 0 : cmd.t) === 'use' ? cmd.act : ''), curGroups[rolls.findIndex((e) => re.includes(e))] || [], cmd === null || cmd === void 0 ? void 0 : cmd.opts);
            return true;
        }
        const own = events.filter((e) => { var _a; return e.t === 'roll' && !e.re && ((_a = e.dice) === null || _a === void 0 ? void 0 : _a.length); }).flatMap((e) => e.dice.map((d) => ({ sides: d.d, value: Math.abs(d.v) })));
        if (own.length)
            extra.set(String(re[0].id), [...(extra.get(String(re[0].id)) || []), ...own]);
        let force = null;
        for (const e of re) {
            const old = was.get(e.id);
            const sig = (x) => JSON.stringify([((x === null || x === void 0 ? void 0 : x.dice) || []).map((d) => [d.d, d.v, d.was]), ((x === null || x === void 0 ? void 0 : x.plus) || []).map((p) => [p.d, p.v])]);
            if (own.length || (e.re || 0) <= ((old === null || old === void 0 ? void 0 : old.re) || 0))
                continue;
            const same = e.dice.findIndex((x, i) => {
                var _a;
                const o = (_a = old === null || old === void 0 ? void 0 : old.dice) === null || _a === void 0 ? void 0 : _a[i];
                return !!o && x.was !== undefined && o.d === x.d && o.v === x.v && o.was !== x.was;
            });
            if (!advTurn && (same >= 0 || sig(e) === sig(old))) {
                const n = same >= 0 ? same : e.dice.findIndex((x) => x.was !== undefined);
                force = new Set([`${rolls.indexOf(e)}:${Math.max(0, n)}`]);
                break;
            }
        }
        settle(rolls, force);
        return true;
    }
    function ask(list) {
        if (!open)
            return;
        if (use)
            return;
        answers = (list === null || list === void 0 ? void 0 : list.length) ? list : null;
        if (landed)
            footSet('close');
        else if (foot.dataset.st === 'wait')
            footSet('wait');
    }
    function arm(was) { armed = was || { node: document.createElement('div'), rect: new DOMRect(8, layer.clientHeight, 10, 10) }; }
    function fire(list, k) {
        var _a;
        if (!open || !idle) {
            armed = null;
            return;
        }
        for (const it of list) {
            if (!open || !idle)
                break;
            (_a = opts.boost) === null || _a === void 0 ? void 0 : _a.apply(cur, { add: it });
        }
        throwNow(k);
    }
    function together() {
        var _a;
        const R = rays();
        if (open && idle && R && rayHit())
            (_a = opts.boost) === null || _a === void 0 ? void 0 : _a.apply(cur, { cmd: { count: R.n - R.cur } });
    }
    function alone(play, then) {
        if (open)
            return;
        solo = then;
        layer.classList.add('is-solo');
        arm(null);
        play();
        if (!open || !idle) {
            solo = null;
            armed = null;
            layer.classList.remove('is-solo');
            return;
        }
        fire([], 0);
    }
    function soloOut(my, e) {
        const go = () => {
            var _a;
            clearTimeout(t);
            layer.removeEventListener('click', go, true);
            if (my !== turn || !open || !solo)
                return;
            const f = solo;
            solo = null;
            close();
            (_a = opts.done) === null || _a === void 0 ? void 0 : _a.call(opts);
            setTimeout(() => { layer.classList.remove('is-solo'); f(e); }, 240);
        };
        const t = setTimeout(go, e.total === 1 ? 1700 : 1400);
        layer.addEventListener('click', go, true);
    }
    const api = {
        cause(w) { shown = w; },
        arm, fire, together, alone,
        show, close, ask, names, total, flat, mean, more, again, warm,
        get isOpen() { return open; },
        get useFlow() { return open && use ? use.flow : null; },
        useDock: () => (open && use ? dock : null),
        endUse: () => { if (use)
            close(); },
    };
    (globalThis).APP_TRAY_WIN = api;
    return api;
}
