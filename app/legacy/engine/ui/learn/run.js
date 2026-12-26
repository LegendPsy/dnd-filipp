// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/learn/run.js
import { el } from '../tabs/parts.js';
import { goldBtn, softBtn, closeBtn } from '../buttons.js';
import { apply } from '../../core/apply.js';
import { derive } from '../../core/derive.js';
import { fightPlaces } from '../../core/places.js';
import { mountSheet } from '../sheet.js';
import { wide } from '../wide-mode.js';
import { trialHero } from './heroes.js';
import { shown, under } from './find.js';
import { markDone } from './seen.js';
import { lendSettings } from './own.js';
import { trialParty, trialSave } from './friends.js';
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
const MOVES = new Set(['swipe', 'drag', 'hold']);
export function runLesson(root, o) {
    var _a;
    const { lesson } = o;
    const steps = wide() ? lesson.steps.flatMap((s) => (s.wide === undefined ? [s] : s.wide ? [s.wide] : [])) : lesson.steps;
    const hero = trialHero(lesson.hero);
    (_a = lesson.set) === null || _a === void 0 ? void 0 : _a.call(lesson, hero);
    let start = hero;
    for (const cmd of lesson.before || []) {
        const r = apply(start, cmd, o.rules);
        if (!r.no)
            start = r.hero;
    }
    if (lesson.first)
        putFirst(start, lesson.first, o.rules);
    const giveBack = lendSettings();
    mountSheet(root, { hero: start, rules: o.rules, tab: lesson.tab || 'fight', right: 'magic', dice: lesson.dice, ...(lesson.party ? { party: trialParty(lesson.party) } : {}), ...(lesson.save ? { save: trialSave() } : {}), onHome: () => { } });
    let i = 0, dead = false, run = 0;
    let step = steps[0];
    let target = null;
    let live = false;
    let tapped = false;
    const layer = el('div', 'learn');
    layer.dataset.lesson = lesson.id;
    const look = el('i', 'learn-look');
    const ring = el('i', 'learn-ring');
    const bar = el('section', 'learn-bar');
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'Урок');
    const line = el('i', 'learn-line');
    const num = el('span', 'learn-num');
    const words = el('div', 'learn-words');
    words.setAttribute('aria-live', 'polite');
    const acts = el('div', 'learn-acts');
    bar.append(line, closeBtn(() => finish(), 'learn-x', 'Выйти из урока'), num, words, acts);
    layer.append(look, bar, ring);
    for (const n of ['touchstart', 'touchmove', 'touchend'])
        layer.addEventListener(n, (e) => e.stopPropagation());
    (root.closest('.skin-glass, .skin-diary') || root.querySelector('.skin-glass, .skin-diary') || root).append(layer);
    const seek = (w) => {
        if (!w)
            return null;
        const e = typeof w === 'string' ? [...document.querySelectorAll(w)].find(shown) : w();
        return e && shown(e) ? e : null;
    };
    const find = (s) => seek(s.at);
    const hug = (f, e, p) => {
        const r = (e === null || e === void 0 ? void 0 : e.isConnected) ? e.getBoundingClientRect() : null;
        f.classList.toggle('is-on', live && !!r && r.width > 0);
        if (!r || !e)
            return r;
        f.style.transform = `translate(${r.left - p}px, ${r.top - p}px)`;
        f.style.width = `${r.width + p * 2}px`;
        f.style.height = `${r.height + p * 2}px`;
        f.style.borderRadius = `${(parseFloat(getComputedStyle(e).borderTopLeftRadius) || 8) + p}px`;
        return r;
    };
    const place = () => {
        if (dead)
            return;
        if (!root.isConnected || !layer.isConnected) {
            stop();
            return;
        }
        requestAnimationFrame(place);
        if (target && !target.isConnected)
            target = find(step) || target;
        const vv = window.visualViewport;
        const top = vv ? vv.offsetTop : 0, h = vv ? vv.height : innerHeight;
        layer.style.setProperty('--kb', `${Math.max(0, innerHeight - top - h)}px`);
        const r = (target === null || target === void 0 ? void 0 : target.isConnected) ? target.getBoundingClientRect() : null;
        const need = r ? (r.top - top > top + h - r.bottom ? 'top' : 'bottom') : step.side || 'bottom';
        if (live && layer.dataset.side !== need)
            layer.dataset.side = need;
        const go = acts.querySelector('.go-gold');
        hug(look, step.act === 'drag' ? seek(step.to) : step.act ? null : target, 3);
        hug(ring, step.act ? target : go, 4);
    };
    requestAnimationFrame(place);
    const sit = (cls) => {
        ring.classList.remove('is-in', 'is-no');
        void ring.offsetWidth;
        ring.classList.add(cls);
    };
    const paint = () => {
        layer.dataset.step = `${i + 1}`;
        layer.dataset.act = step.act || 'read';
        layer.dataset.dir = step.dir || '';
        layer.dataset.text = step.text || '';
        layer.dataset.long = step.long ? '1' : '';
        num.textContent = `шаг ${i + 1} из ${steps.length}`;
        line.style.transform = `scaleX(${(i + 1) / steps.length})`;
        words.replaceChildren(el('b', 'learn-say', step.say));
        if (step.more)
            words.append(el('span', 'learn-more', step.more));
        acts.replaceChildren();
        if (!step.act)
            acts.append(goldBtn('Дальше', () => next()));
    };
    async function begin() {
        var _a, _b, _c;
        const mine = ++run;
        tapped = false;
        live = false;
        layer.dataset.act = 'wait';
        bar.classList.remove('is-on');
        step = steps[i];
        let was = null;
        let still = 0, rolled = 0;
        for (let k = 0;; k++) {
            if (dead || mine !== run)
                return;
            if (k > 5 && ((_b = (_a = steps[i]).skip) === null || _b === void 0 ? void 0 : _b.call(_a))) {
                next();
                return;
            }
            if (!step.at)
                break;
            target = find(step);
            if (target) {
                const r = target.getBoundingClientRect();
                still = was && Math.abs(was.top - r.top) < 1 && Math.abs(was.left - r.left) < 1 && Math.abs(was.height - r.height) < 1 ? still + 1 : 0;
                was = r;
                if (still >= 2) {
                    if ((_c = step.skip) === null || _c === void 0 ? void 0 : _c.call(step)) {
                        next();
                        return;
                    }
                    const box = scrollBox(target);
                    if (box && r.height < box.clientHeight && (!inside(r, box.getBoundingClientRect()) || under(target)) && rolled < 2) {
                        target.scrollIntoView({ block: 'center' });
                        rolled++;
                        still = 0;
                        was = null;
                    }
                    else
                        break;
                }
            }
            await wait(70);
        }
        if (!step.at) {
            target = null;
            await wait(260);
        }
        if (dead || mine !== run)
            return;
        live = true;
        paint();
        sit('is-in');
        bar.classList.add('is-on');
        while (!dead && mine === run) {
            if (step.act && isDone()) {
                next();
                return;
            }
            await wait(80);
        }
    }
    const isDone = () => {
        var _a;
        if (step.done)
            return step.done();
        if (step.act === 'type')
            return ((_a = (target)) === null || _a === void 0 ? void 0 : _a.value.trim().toLowerCase()) === (step.text || '').toLowerCase();
        return tapped;
    };
    function next() {
        if (dead)
            return;
        i += 1;
        if (i >= steps.length) {
            over();
            return;
        }
        begin();
    }
    const guard = (e) => {
        if (!e.isTrusted)
            return;
        const t = e.target instanceof Element ? e.target : null;
        if (t && layer.contains(t))
            return;
        if (!live && (t === null || t === void 0 ? void 0 : t.closest('.r2-layer')))
            return;
        const on = live && !!step.act && !!t && !!target && (target === t || target.contains(t));
        if (e.type === 'click') {
            if (on) {
                tapped = true;
                return;
            }
            if (live && step.act && MOVES.has(step.act)) {
                e.preventDefault();
                e.stopImmediatePropagation();
                return;
            }
            e.preventDefault();
            e.stopImmediatePropagation();
            return;
        }
        if (on)
            return;
        if (live && step.act === 'swipe')
            return;
        if (live && step.act && MOVES.has(step.act) && !/down|start/.test(e.type))
            return;
        e.stopImmediatePropagation();
        if (e.type === 'pointerdown' && live)
            sit('is-no');
    };
    const EV = ['pointerdown', 'pointerup', 'mousedown', 'touchstart', 'touchmove', 'touchend', 'contextmenu', 'click'];
    for (const n of EV)
        window.addEventListener(n, guard, { capture: true, passive: false });
    const key = (e) => {
        if (e.key === 'Escape') {
            e.stopImmediatePropagation();
            finish();
            return;
        }
        if (!(e.target instanceof Element && (e.target.matches('input, textarea') || layer.contains(e.target)))) {
            e.stopImmediatePropagation();
        }
    };
    window.addEventListener('keydown', key, true);
    function over() {
        run++;
        live = true;
        target = null;
        step = { say: '' };
        layer.dataset.act = 'over';
        markDone(lesson.id);
        line.style.transform = 'scaleX(1)';
        num.textContent = 'урок пройден';
        words.replaceChildren(el('b', 'learn-say', 'Теперь вы это умеете'), el('span', 'learn-more', lesson.can));
        acts.replaceChildren(softBtn('К списку', () => finish()));
        const nx = o.next;
        if (nx)
            acts.append(goldBtn('Следующий урок', () => finish(nx)));
        bar.classList.add('is-on', 'is-over');
        sit('is-in');
    }
    function stop() {
        dead = true;
        run++;
        for (const n of EV)
            window.removeEventListener(n, guard, { capture: true });
        window.removeEventListener('keydown', key, true);
        layer.remove();
        giveBack();
    }
    function finish(n) {
        stop();
        o.onEnd(n);
    }
    begin();
    return { stop, get target() { return target; } };
}
function putFirst(hero, keys, rules) {
    var _a;
    const f = fightPlaces(hero, derive(hero, rules), rules);
    for (const k of (['action', 'bonus', 'reaction', 'cls'])) {
        const mine = keys.filter((x) => f[k].all.some((p) => p.key === x));
        if (mine.length)
            ((_a = (hero.prefs || (hero.prefs = {}))).fight || (_a.fight = {}))[k] = [...new Set([...mine, ...f[k].items.map((p) => p.key)])];
    }
}
function scrollBox(e) {
    for (let p = e.parentElement; p; p = p.parentElement)
        if (p.scrollHeight > p.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(p).overflowY))
            return p;
    return null;
}
const inside = (a, b) => a.top >= b.top - 2 && a.bottom <= b.bottom + 2;
