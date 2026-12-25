// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/roll2.js
import { createTray3d } from '../body/dice/box3d.js';
import { shapeFor, splitD100, SHAPES } from '../body/dice/shapes.js';
import { rollMeaning, whomRow, ROLL_NAMES } from './roll-meaning.js';
import { drawBoost, drawBoostDone, drawAfter, pairAfter, read, readLink, zoneUp } from './tray-boost.js';
import { explainRoll, explainShort } from './roll-explain.js';
import { DAMAGE } from '../format/dict.js';
import { rollWay } from './roll-way.js';
import { deedBtn, softBtn, closeBtn, linkBtn } from './buttons.js';
import { plural } from './words.js';
import { stepNode, stepSeg, stepIc, stepMark } from './steps.js';
const stepIcon = (n) => {
    if (n === 'Попадание')
        return stepIc('', '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.6"/><path d="M12 2.6v4M12 17.4v4M2.6 12h4M17.4 12h4"/>');
    if (n === 'Урон')
        return stepIc('', '<path d="M12 3l1.9 5.2 5-2.4-2.4 5l4.700 1.200-4.700 1.200 2.400 5-5-2.400L12 21l-1.900-5.400-5 2.400 2.400-5L2.800 11.800l4.700-1.200-2.400-5 5 2.400z"/>');
    return stepIc('chaos');
};
const KIND = { ...ROLL_NAMES, attack: 'Попадание' };
const D20 = new Set(['attack', 'save', 'check', 'skill', 'init', 'conc', 'death']);
export const RAYS = new WeakMap();
const FLY_MS = 420;
const LEAVE_MS = 260;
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
let lastScene = null;
export function mountRoll2(app, opts = {}) {
    const layer = el('div', 'r2-layer');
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
    const xB = closeBtn((ev) => { ev.stopPropagation(); quitAsk(); }, 'r2-x', 'Закрыть: применение не закончено, сначала спросим');
    xB.hidden = true;
    const track = el('div', 'r2-track');
    track.setAttribute('role', 'img');
    track.hidden = true;
    head.append(title, tileBox, track, histB, xB);
    const field = el('div', 'r2-field');
    const res = el('div', 'r2-res');
    res.setAttribute('aria-live', 'polite');
    const hint = el('p', 'r2-hint');
    stage.append(head, field, res, hint);
    const panel = el('div', 'r2-panel');
    const zone = el('section', 'tray-zone r2-zone ft-new');
    zone.setAttribute('aria-label', 'Что можно применить к броску');
    const dock = el('section', 'r2-dock');
    dock.setAttribute('aria-label', 'Шаг применения');
    dock.hidden = true;
    const foot = el('div', 'r2-foot');
    panel.append(zone, dock, foot);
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
    let part = false;
    let moreFn = (null);
    let moreThrow = false;
    let moreUsed = (new Set());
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
    const mo = typeof MutationObserver === 'function' ? new MutationObserver(changed) : null;
    const rays = () => (use && RAYS.get(use.flow)) || null;
    const rayHit = () => { var _a; return !!rays() && !!((_a = cur === null || cur === void 0 ? void 0 : cur.cmd) === null || _a === void 0 ? void 0 : _a.ray); };
    let idle = (null);
    const inHand = () => !!idle || !!(t3 === null || t3 === void 0 ? void 0 : t3.holding);
    const idleSay = () => {
        var _a, _b;
        (_a = field.querySelector('.r2-idle')) === null || _a === void 0 ? void 0 : _a.remove();
        const mod = (m) => (m ? ` ${m < 0 ? '−' : '+'} ${Math.abs(m)}` : '');
        const plus = (e) => (e.plus || []).filter((p) => p.d).map((p) => ` ${p.v < 0 ? '−' : '+'} 1к${p.d}`).join('');
        const lines = [];
        let sub = '';
        const twenty = curRolls.filter((e) => D20.has(e.kind));
        for (const e of twenty) {
            const n = e.dice.length;
            const fate = e.fate === true, l = `${fate ? e.dice[0].v : `${n}к20`}${mod(e.mod)}${plus(e)}`;
            if (!lines.includes(l))
                lines.push(l);
            if (fate)
                sub = 'число знамения вместо к20';
            if (n > 1)
                sub = e.adv < 0 ? 'берём меньший' : 'берём больший';
        }
        if (twenty.length > 1)
            sub = [`${twenty.length} ${plural(twenty.length, 'бросок', 'броска', 'бросков')}`, sub].filter(Boolean).join(', ');
        const by = new Map();
        let m = 0;
        for (const e of curRolls.filter((x) => !D20.has(x.kind))) {
            for (const d of [...e.dice, ...(e.plus || []).filter((p) => p.d)])
                by.set(d.d, (by.get(d.d) || 0) + 1);
            m += e.mod || 0;
        }
        if (by.size)
            lines.push([...by].map(([d, n]) => `${n}к${d}`).join(' + ') + mod(m));
        const box = el('div', 'r2-idle');
        if (rayHit())
            box.append(el('span', 'r2-idle-n', (_b = rays()) === null || _b === void 0 ? void 0 : _b.name(0)));
        for (const l of lines)
            box.append(el('b', '', l.replace(/ ([+−]) /g, '\u00a0$1\u00a0')));
        if (sub)
            box.append(el('span', '', sub));
        field.append(box);
    };
    const clearIdle = () => {
        var _a;
        (_a = field.querySelector('.r2-idle')) === null || _a === void 0 ? void 0 : _a.remove();
        layer.classList.remove('is-idle');
    };
    const throwNow = () => {
        const go = idle;
        if (!go || !open || landed)
            return;
        idle = null;
        clearIdle();
        go();
    };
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
        layer.classList.toggle('is-self', on && rollWay() === 'self');
        (_a = opts.quiet) === null || _a === void 0 ? void 0 : _a.call(opts, on, !!use);
    };
    const button = (main, cls, text, go) => (main ? deedBtn : softBtn)(text, (ev) => { ev.stopPropagation(); go(); }, cls);
    const throwBtn = (text = 'Бросить') => button(true, 'r2-btn r2-throw', text, throwNow);
    const footSet = (st) => {
        foot.dataset.st = st;
        if (use) {
            useFoot();
            useTrack();
            return;
        }
        foot.replaceChildren();
        histB.hidden = st !== 'close' || !opts.history;
        if (st === 'cancel') {
            const b = button(false, 'r2-btn r2-cancel', 'Отменить бросок', () => {
                if (!inHand() || landed)
                    return;
                const u = undo;
                undo = null;
                close();
                u === null || u === void 0 ? void 0 : u();
            });
            b.disabled = !undo;
            if (undo || !idle)
                foot.append(b);
            if (idle)
                foot.append(throwBtn());
            return;
        }
        if (opts.back) {
            const b = button(false, 'r2-btn r2-back', 'Назад', () => {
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
            foot.append(button(false, 'r2-btn r2-done', 'Готово', leave));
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
                    flyRows();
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
        use = null;
        mo === null || mo === void 0 ? void 0 : mo.disconnect();
        quit.hidden = true;
        layer.classList.remove('is-open');
        layer.classList.add('is-leaving');
        t3 === null || t3 === void 0 ? void 0 : t3.gather(0.22);
        layer.classList.add('is-gone');
        setTimeout(() => {
            if (open)
                return;
            layer.hidden = true;
            layer.classList.remove('is-leaving', 'is-gone');
            useClear();
            t3 === null || t3 === void 0 ? void 0 : t3.clear();
        }, LEAVE_MS);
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
        const t = ((_a = spec.tile) === null || _a === void 0 ? void 0 : _a.call(spec)) || null;
        tileBox.hidden = !t;
        title.hidden = !!t;
        if (t)
            tileBox.replaceChildren(t);
        answers = null;
        mo === null || mo === void 0 ? void 0 : mo.observe(dock, { subtree: true, childList: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'disabled', 'hidden', 'data-pend', 'data-step', 'data-step-more'] });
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
        xB.hidden = st === 'cancel' || (!pend && st === 'close');
        foot.classList.remove('is-many');
        const R = rays();
        if (st === 'cancel' && idle && R && rayHit()) {
            const left = R.n - R.cur;
            xB.hidden = false;
            foot.append(throwBtn(`Бросить луч ${R.cur + 1}`));
            if (left > 1)
                foot.append(button(false, 'r2-btn r2-step', left === R.n ? (left === 2 ? 'Бросить оба вместе' : `Бросить все ${left} вместе`) : left === 2 ? 'Оба оставшихся вместе' : `Остальные ${left} вместе`, () => {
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
            const b = button(false, 'r2-btn r2-cancel', 'Отменить бросок', () => {
                if (!inHand() || landed || !undo)
                    return;
                const u = undo;
                undo = null;
                idle = null;
                clearIdle();
                turn++;
                t3 === null || t3 === void 0 ? void 0 : t3.gather();
                lying = [];
                curRolls = [];
                cur = null;
                clearRes();
                hint.textContent = 'Бросок отменён';
                zone.replaceChildren();
                zone.classList.remove('is-desc', 'has-why', 'is-landed');
                foot.dataset.st = 'close';
                quietSet(false);
                u();
                if (use && open)
                    useFoot();
            });
            b.disabled = !undo;
            if (undo || !idle)
                foot.append(b);
            if (idle)
                foot.append(throwBtn());
            return;
        }
        const wait = st === 'wait';
        const gos = ([...dock.querySelectorAll('button.go')]).filter((g) => !g.closest('[hidden], .fix, .ft-offer'));
        for (const g of gos) {
            const main = pend && !g.classList.contains('go-soft') && g === gos.find((x) => !x.classList.contains('go-soft'));
            const b = button(main, 'r2-btn r2-step', (g.querySelector('.use-btn-t') || g).textContent || '', () => {
                if (foot.dataset.st === 'wait' || !g.isConnected)
                    return;
                g.click();
            });
            b.disabled = wait || g.disabled;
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
            const b = button(false, 'r2-btn r2-done', 'Готово', () => { if (landed || foot.dataset.st !== 'wait')
                useEnd('done'); });
            b.disabled = wait;
            foot.append(b);
        }
        foot.classList.toggle('is-many', foot.children.length > 2);
    }
    let trackKey = '';
    function rayTrack(R) {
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
        track.setAttribute('aria-label', `Лучи по порядку. ${say.join(', ')}`);
    }
    function useTrack() {
        var _a, _b;
        const R = rays();
        track.classList.toggle('is-rays', !!R);
        if (R) {
            rayTrack(R);
            return;
        }
        const more = (_a = (dock.querySelector('[data-step-more]'))) === null || _a === void 0 ? void 0 : _a.dataset.stepMore;
        const steps = [...((use === null || use === void 0 ? void 0 : use.steps) || []), ...(more ? [more] : [])];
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
        });
        track.setAttribute('aria-label', `Шаг ${Math.min(at + 1, steps.length)} из ${steps.length}: ${steps[Math.min(at, steps.length - 1)]}`);
    }
    function useEnd(how) {
        var _a, _b, _c;
        const u = use;
        if (!u || !open)
            return;
        const held = idle && undo;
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
    function quitAsk() {
        if (!use || !open)
            return;
        const card = el('div', 'r2-quit-card');
        card.setAttribute('role', 'alertdialog');
        card.setAttribute('aria-label', 'Применение не закончено');
        card.append(el('b', 'r2-quit-t', 'Применение не закончено'), el('p', 'r2-quit-p', `Вы закрываете «${use.name}», не дойдя до конца. Что сделать?`));
        card.append(button(true, 'r2-quit-b r2-quit-stay', 'Продолжить применение', () => { quit.hidden = true; }));
        if (use.undo)
            card.append(button(false, 'r2-quit-b r2-quit-undo', ['Отменить всё', 'Как будто не нажимали: потраченное вернётся, кубики лягут теми же числами'], () => useEnd('undo')));
        card.append(button(false, 'r2-quit-b r2-quit-drop', ['Оборвать здесь', 'Потраченное не вернётся, остальное брошено не будет'], () => useEnd('drop')));
        quit.replaceChildren(card);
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
        flyRows();
        close();
        (_a = opts.done) === null || _a === void 0 ? void 0 : _a.call(opts);
    }
    function flyRows() {
        if (matchMedia === null || matchMedia === void 0 ? void 0 : matchMedia('(prefers-reduced-motion: reduce)').matches)
            return;
        const ar = app.getBoundingClientRect();
        for (const row of ([...stage.querySelectorAll('[data-ids]')])) {
            const ids = (row.dataset.ids || '').split(' ').filter(Boolean);
            const v = (row.matches('.r2-v') ? row : row.querySelector('.r2-v'));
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
                { transform: `translate(${dx * 0.85}px, ${dy * 0.85 - 6}px) scale(${k * 1.04})`, opacity: 1, offset: 0.18 },
                { transform: 'translate(0, 0) scale(1)', opacity: 1 },
            ], { duration: FLY_MS, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'forwards' });
            const land = () => {
                to.style.visibility = '';
                fly.remove();
            };
            an.finished.then(land, land);
        }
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
        footSet('wait');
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
        return { sx: f.left + f.width / 2 - c.left, sy: f.top + f.height / 2 - c.top, rx: Math.max(24, Math.min(Math.min(f.width, 440) / 2 - 62, one ? 56 : Infinity)), ry: Math.max(14, f.height / 2 - 54) };
    };
    const applyNow = (change) => {
        var _a, _b;
        if (!open)
            return 'Бросок уже закрыт';
        if (landed) {
            if (moved)
                return 'Бросок уже изменён после броска: это к нему больше не применить';
            const r = (_a = opts.boost) === null || _a === void 0 ? void 0 : _a.apply(cur, change, curRolls);
            return (r === null || r === void 0 ? void 0 : r.no) ? r.no.n : undefined;
        }
        if (!inHand())
            return 'Кубик уже летит';
        if (part)
            return 'Сначала бросьте кубик, который в руке';
        const r = (_b = opts.boost) === null || _b === void 0 ? void 0 : _b.apply(cur, change);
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
    function drawTaps() {
        var _a, _b;
        (_a = field.querySelector('.r2-taps')) === null || _a === void 0 ? void 0 : _a.remove();
        const it = landed && !moved ? (picking === null || picking === void 0 ? void 0 : picking.it) || ((_b = model === null || model === void 0 ? void 0 : model.items) === null || _b === void 0 ? void 0 : _b.find((x) => x.pick)) : null;
        if (!it || !t3)
            return;
        const c = cv.getBoundingClientRect();
        const f = field.getBoundingClientRect();
        const at = ownDice(it.pick.of).map((o) => ({ ...o, p: o.die ? t3 === null || t3 === void 0 ? void 0 : t3.look(o.die) : null }));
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
            b.dataset.n = String(n);
            b.setAttribute('aria-pressed', String(!!(picking === null || picking === void 0 ? void 0 : picking.chosen.has(n))));
            b.setAttribute('aria-label', `Кубик к${o.sides}, выпало ${o.v}: перебросить`);
            Object.assign(b.style, { left: `${p.x + c.left - f.left - w / 2}px`, top: `${p.y + c.top - f.top - w / 2}px`, width: `${w}px`, height: `${w}px` });
            b.addEventListener('click', (ev) => { ev.stopPropagation(); pickDie(n); });
            box.append(b);
        });
        field.append(box);
    }
    function pickOn(it, go) {
        picking = { it, chosen: new Set(), go };
        drawTaps();
        pickSay();
    }
    function pickDie(n) {
        if (!landed || foot.dataset.st === 'wait')
            return;
        const step = () => {
            var _a, _b;
            const it = (_a = model === null || model === void 0 ? void 0 : model.items) === null || _a === void 0 ? void 0 : _a.find((x) => x.pick);
            (_b = (it && zone.querySelector(`.tb-item[data-key="${CSS.escape(it.key)}"]`))) === null || _b === void 0 ? void 0 : _b.click();
        };
        if (!picking)
            step();
        if (!picking) {
            drawLanded();
            step();
        }
        if (!picking)
            return;
        const { chosen, it } = picking;
        if (chosen.has(n))
            chosen.delete(n);
        else {
            if (chosen.size >= it.pick.max)
                chosen.delete([...chosen][0]);
            chosen.add(n);
        }
        pickSay();
    }
    function pickSay() {
        if (!picking)
            return;
        const { it, chosen, go } = picking;
        paint(curRolls, curGroups);
        ownDice(it.pick.of).forEach((o, n) => { if (o.die && chosen.has(n))
            t3 === null || t3 === void 0 ? void 0 : t3.tone(o.die, 'gold'); });
        for (const b of ([...field.querySelectorAll('.r2-die')]))
            b.setAttribute('aria-pressed', String(chosen.has(Number(b.dataset.n))));
        const k = chosen.size;
        go.textContent = k ? `Перебросить ${k} ${plural(k, 'кубик', 'кубика', 'кубиков')}` : 'Выберите кубики';
        go.disabled = !k;
    }
    function applyPick() {
        if (!picking || !picking.chosen.size)
            return 'Нажмите на кубики, которые перебросить';
        const { it, chosen } = picking;
        const redice = [...chosen].sort((a, b) => a - b);
        const own = ownDice(it.pick.of);
        again3 = new Set(redice.map((n) => `${own[n].ri}:${own[n].di}`));
        const no = applyNow(it.key === 'insp-die' ? { die: own[redice[0]] } : { add: { ...it, patch: { ...it.patch, redice } } });
        again3 = null;
        return no;
    }
    function rayZone() {
        var _a;
        const R = rays();
        if (!R)
            return;
        const many = curRolls.length > 1;
        zone.replaceChildren();
        zone.classList.remove('is-desc', 'has-why');
        zone.classList.add('is-landed');
        [...field.querySelectorAll('.r2-row')].forEach((x, i) => x.classList.toggle('is-sel', many && R.sel === i));
        if (many && R.sel === null) {
            zone.append(el('p', 'tb-calm', R.any() ? 'Коснитесь кубика: увидите, что ещё можно сделать с этим лучом' : 'Изменить эти броски уже нечем'));
            return;
        }
        const i = many ? (R.sel) : 0;
        if (many) {
            zone.append(zoneUp(() => { R.sel = null; rayZone(); }, 'Ко всем лучам'));
            zone.append(el('p', 'ray-say', `${R.name(i)}: выпало ${(_a = curRolls[i]) === null || _a === void 0 ? void 0 : _a.total}`));
        }
        const list = R.items(i).filter((it) => !moreUsed.has(it.key));
        if (!list.length)
            zone.append(el('p', 'tb-calm', R.closed(i) ? 'Мастер уже ответил про этот луч: менять бросок поздно' : 'Изменить этот бросок больше нечем'));
        else
            zone.append(el('p', 'tb-mode-l', 'Можно, пока мастер не ответил'));
        drawAfter(zone, list, playMore);
    }
    function drawLanded() {
        var _a;
        if (!opts.boost)
            return;
        if (rayHit() && ((_a = curRolls[0]) === null || _a === void 0 ? void 0 : _a.kind) === 'attack') {
            rayZone();
            return;
        }
        let list = ([]);
        try {
            list = ((moreFn === null || moreFn === void 0 ? void 0 : moreFn()) || []).filter((it) => !moreUsed.has(it.key));
        }
        catch (_b) {
            list = [];
        }
        if (moved)
            drawBoostDone(zone, model);
        else
            list = drawZone(list);
        zone.classList.add('is-landed');
        drawAfter(zone, list, playMore);
    }
    function playMore(it) {
        var _a, _b;
        if (!open || !landed)
            return 'Бросок уже закрыт';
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
        if (t3 || broken)
            return t3;
        if (lastScene && !lastScene.cv.isConnected)
            lastScene.t3.dispose();
        const calm = !!(matchMedia === null || matchMedia === void 0 ? void 0 : matchMedia('(prefers-reduced-motion: reduce)').matches);
        try {
            t3 = createTray3d(cv, {
                lock: true, tilt: 0,
                bottom: () => panel.offsetHeight,
                home: 0.7,
                jolt: (x, y, z) => { if (!calm)
                    ui.style.transform = x || y || z ? `translate3d(${(x * 0.5).toFixed(2)}px, ${(y * 0.5 - z * 0.28).toFixed(2)}px, 0)` : ''; },
            });
        }
        catch (_a) {
            broken = true;
            layer.hidden = true;
            return null;
        }
        lastScene = { t3, cv };
        (globalThis).APP_TRAY = t3;
        return t3;
    };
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
            afterLand(turn, rolls, groupsOf([]));
            return;
        }
        const my = ++turn;
        landed = false;
        quietSet(true);
        clearRes();
        roomFor(rolls);
        s.fit();
        pool.style.top = `${aim().sy}px`;
        const self = rollWay() === 'self';
        const go = { dice: fresh, from: fromPoint(), to: aim() };
        const done = (got) => {
            if (my !== turn || !got.length)
                return;
            afterLand(my, rolls, groupsOf(got));
        };
        const bare = () => afterLand(my, rolls, groupsOf([]));
        if (self) {
            part = true;
            footSet('wait');
            hint.textContent = fresh.length > 1 ? 'Смахните новые кубики пальцем или просто нажмите' : 'Смахните новый кубик пальцем или просто нажмите';
            zone.replaceChildren(el('p', 'tb-calm', fresh.length > 1 ? 'Бросьте новые кубики' : `Бросьте новый к${fresh[0].sides}`));
            zone.classList.remove('is-desc', 'has-why', 'is-landed');
            await3(my, () => s.hold({ ...go, stay: true }), done, bare);
        }
        else {
            footSet('wait');
            hint.textContent = '';
            await3(my, () => s.toss({ ...go, keep: true }), done, bare);
        }
    }
    const roomFor = (rolls) => {
        const s = (t3);
        const sets = unitsOf(rolls).map((us) => us.flatMap((u) => (u.sides === 100 ? ['d10t', 'd10u'] : [shapeFor(u.sides).id])));
        const R = s.sizeFor(sets.flat().length);
        const fw = Math.min(field.clientWidth, 440);
        const rows = rolls.length > 1;
        const two = pairs(rolls);
        let h = 0;
        let half = 0;
        let lines = 0;
        for (const set of sets) {
            const step = Math.max(8, ...set.map((id) => { const f = SHAPES[id]; return R * f.size * (f.rCol || 1); })) * 2.05 + 6;
            const k = Math.ceil(set.length / Math.max(1, Math.floor((rows ? fw * 0.5 : fw) / step))) || 1;
            const row = Math.max(rows ? 50 : 0, k * step);
            if (two && set.length === 1) {
                half = 1 - half;
                if (!half)
                    continue;
            }
            else
                half = 0;
            h += row;
            lines++;
        }
        stage.classList.toggle('is-rows', rows);
        field.style.minHeight = rows ? `${Math.ceil(h + 12 + 6 * (lines - 1))}px` : h + 8 > field.clientHeight ? `${Math.ceil(h + 8)}px` : '';
    };
    const pairs = (rolls) => {
        if (rolls.length > 2 && rolls.every((e) => e.kind === 'attack'))
            return true;
        const dmg = rolls.filter((e) => e.kind !== 'surge-table');
        return dmg.length > 5 && dmg.every((e) => e.kind === 'dmg' && e.of === dmg[0].of);
    };
    const clearRes = () => {
        res.replaceChildren();
        res.classList.remove('is-shown');
        field.replaceChildren();
        field.style.height = '';
        field.classList.remove('is-rows');
        pool.classList.remove('is-gold', 'is-red');
    };
    function show(events, spec, cancel, same = false, useSpec) {
        var _a, _b;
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
        if (useSpec)
            useStart(useSpec);
        else if (!use && !open)
            useClear();
        evs = events;
        hideNums(rolls);
        if ((spec === null || spec === void 0 ? void 0 : spec.redo) && open && (s.holding || idle) && !landed) {
            const my = ++turn;
            cur = spec;
            curRolls = rolls;
            if (idle) {
                idle = thrower(my, rolls, same);
                roomFor(rolls);
                drawZone();
                idleSay();
                return;
            }
            drawZone();
            const dice = unitsOf(rolls).flat();
            await3(my, () => s.hold({ dice, keep: true }), (got) => {
                let k = 0;
                afterLand(my, rolls, unitsOf(rolls).map((us) => us.flatMap((u) => got.slice(k, (k += u.sides === 100 ? 2 : 1)))));
            }, () => afterLand(my, rolls, rolls.map(() => [])));
            return;
        }
        if ((spec === null || spec === void 0 ? void 0 : spec.redo) && open && landed && lying.length) {
            cur = spec;
            settle(rolls, again3);
            return;
        }
        const my = ++turn;
        idle = null;
        landed = false;
        quietSet(true);
        moved = false;
        part = false;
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
        clearRes();
        title.textContent = (use && !tileBox.firstChild ? use.name : '') || ((_b = opts.name) === null || _b === void 0 ? void 0 : _b.call(opts, rolls[0])) || KIND[rolls[0].kind] || 'Бросок';
        zone.replaceChildren();
        zone.classList.remove('is-desc', 'has-why', 'is-landed');
        layer.classList.remove('is-leaving', 'is-gone');
        if (!open) {
            open = true;
            requestAnimationFrame(() => requestAnimationFrame(() => { if (open)
                layer.classList.add('is-open'); }));
        }
        roomFor(rolls);
        s.fit();
        pool.style.top = `${aim(true).sy}px`;
        s.gather();
        lying = [];
        const go = thrower(my, rolls, same);
        if (hurry(rolls)) {
            go();
            return;
        }
        idle = go;
        layer.classList.add('is-idle');
        footSet('cancel');
        drawZone();
        hint.textContent = '';
        idleSay();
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
        const self = rollWay() === 'self';
        footSet(self ? 'cancel' : 'wait');
        drawZone();
        if (!self)
            zone.classList.add('is-landed');
        s.fit();
        const to = aim(dice.length === 1);
        pool.style.top = `${to.sy}px`;
        if (self) {
            hint.textContent = same ? 'Кубики те же, что до «Назад»: лягут так же. Смахните или нажмите' : dice.length > 1 ? 'Смахните кубики пальцем или просто нажмите' : 'Смахните кубик пальцем или просто нажмите';
            await3(my, () => s.hold({ dice, from: fromPoint(), to, stay: true }), done, bare);
        }
        else {
            hint.textContent = same ? 'Кубики те же, что до «Назад»' : '';
            await3(my, () => s.toss({ dice, from: fromPoint(), to, keep: true }), done, bare);
        }
    };
    function afterLand(my, rolls, groups) {
        var _a, _b;
        if (my !== turn || !t3)
            return;
        landed = true;
        quietSet(false);
        part = false;
        const R = rays();
        if (R && rayHit())
            R.word = (_b = (_a = cur.adv) !== null && _a !== void 0 ? _a : cur.cmd.adv) !== null && _b !== void 0 ? _b : 0;
        (globalThis).APP_ROLL2_LANDS = ((globalThis).APP_ROLL2_LANDS || 0) + 1;
        undo = null;
        curRolls = rolls;
        curGroups = groups;
        lying = groups.flat();
        hint.textContent = '';
        footSet('close');
        drawLanded();
        const spots = drawSum(rolls, groups);
        if (spots.length)
            t3.place(spots).then(() => { if (my === turn && open && landed)
                drawTaps(); });
        else
            drawTaps();
        paint(rolls, groups);
    }
    function paint(rolls, groups) {
        if (!t3)
            return;
        let gold = false;
        let red = false;
        rolls.forEach((e, i) => {
            const twenty = D20.has(e.kind) && e.dice.every((d) => d.d === 20);
            e.dice.forEach((d, n) => {
                var _a;
                const die = (_a = groups[i]) === null || _a === void 0 ? void 0 : _a[n];
                if (!die || d.d === 100)
                    return;
                const v = Math.abs(d.v);
                t3 === null || t3 === void 0 ? void 0 : t3.tone(die, d.off ? 'dim' : twenty && v === 20 ? 'gold' : twenty && v === 1 ? 'red' : '');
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
        const on = e.dice.filter((d) => !d.off).map((d) => (e.kind === 'dmg' && d.was !== undefined ? `${d.v} (было ${d.was})` : d.v));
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
        const s = (t3);
        res.replaceChildren();
        field.replaceChildren();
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
        }
        else {
            const many = sums(rolls);
            field.classList.add('is-rows');
            field.style.height = 'auto';
            const two = pairs(rolls);
            const list = el('div', 'r2-rows' + (two ? ' is-two' : ''));
            const rows = rolls.map((e, i) => {
                const g = groups[i] || [];
                const row = el('div', 'r2-row' + (two && g.length > 1 ? ' is-wide' : ''));
                if (e.id)
                    row.dataset.ids = e.id;
                const step = stepOf(g);
                const most = Math.max(1, Math.floor((Math.min(field.clientWidth, 440) * 0.5) / step));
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
                    R.sel = R.sel === i ? null : i;
                    rayZone();
                };
                if (R) {
                    row.classList.add('is-ray');
                    slot.addEventListener('click', (ev) => { ev.stopPropagation(); pickRay(); });
                    t.setAttribute('aria-label', `${R.name(i)}: ${e.total}. Что с ним можно сделать`);
                }
                t.addEventListener('click', (ev) => { ev.stopPropagation(); if (R)
                    pickRay();
                else
                    why(e); });
                const h = el('span', 'r2-row-h');
                const name = R ? R.name(i) : rowName(e, many);
                if (name && (!two || R))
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
            const even = two ? rows.filter((r) => r.g.length < 2) : rows;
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
        var _a, _b, _c, _d, _e, _f;
        if (many && whomRow(e))
            return whomRow(e);
        const what = (many && ((_a = e.tags) === null || _a === void 0 ? void 0 : _a[0]) ? String((DAMAGE)[e.tags[0]] || '') : '') || KIND[e.kind] || 'Кость';
        const away = many && ((sumOf === null || sumOf === void 0 ? void 0 : sumOf.apart) || []).includes(String(e.id)) ? ', отдельно' : '';
        let own = nameOf[String(e.id)];
        if (!KIND[e.kind])
            return own || (curRolls.length > 1 ? `Кубик ${curRolls.findIndex((x) => x.id === e.id) + 1}` : what);
        if (!own && many && curRolls.some((x) => { var _a, _b; return x !== e && ((_a = x.tags) === null || _a === void 0 ? void 0 : _a[0]) === ((_b = e.tags) === null || _b === void 0 ? void 0 : _b[0]); }))
            own = ((_f = (_e = (_d = (_c = (_b = opts.rules) === null || _b === void 0 ? void 0 : _b.acts) === null || _c === void 0 ? void 0 : _c.get) === null || _d === void 0 ? void 0 : _d.call(_c, e.of)) === null || _e === void 0 ? void 0 : _e.a) === null || _f === void 0 ? void 0 : _f.n) || '';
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
        var _a;
        const o = sumOf;
        if (!o || !curRolls.length || !sums(curRolls))
            return;
        for (const row of ([...field.querySelectorAll('.r2-row')])) {
            const e = curRolls.find((x) => String(x.id) === row.dataset.ids);
            const n = row.querySelector('.r2-row-n');
            if (e && n)
                n.textContent = rowName(e, true);
        }
        const all = res.querySelector('.r2-total');
        if (!all)
            return;
        if (curRolls.length > 1)
            all.textContent = String(o.total);
        else if (o.total !== curRolls[0].total && !(o.apart || []).includes(String(curRolls[0].id))) {
            (_a = res.querySelector('.r2-all')) === null || _a === void 0 ? void 0 : _a.remove();
            res.append(el('span', 'r2-all', `Всего ${o.total}${o.plus ? `: ${o.plus}` : ''}`));
        }
    }
    function flat(v, text, e) {
        if (!open || !use || !t3 || broken)
            return false;
        turn++;
        idle = null;
        landed = true;
        part = false;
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
    function again(events) {
        if (!open || !landed || !t3)
            return false;
        const ids = new Set(curRolls.map((e) => e.id));
        const re = events.filter((e) => e.t === 'roll' && e.re && ids.has(e.id));
        if (!re.length)
            return false;
        const was = new Map(curRolls.map((e) => [e.id, e]));
        const rolls = curRolls.map((e) => re.find((x) => x.id === e.id) || e);
        moved = true;
        evs = events;
        hideNums(rolls);
        if (!moreThrow) {
            curRolls = rolls;
            drawLanded();
            const spots = drawSum(rolls, curGroups);
            if (spots.length)
                t3.place(spots);
            paint(rolls, curGroups);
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
            if (same >= 0 || sig(e) === sig(old)) {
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
    const api = {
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
