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
import { covered, shown, under, wordsOf } from './find.js';
import { markDone } from './seen.js';
import { lendSettings } from './own.js';
import { trialParty, trialSave } from './friends.js';
const COVER = 140;
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
const MOVES = new Set(['swipe', 'drag', 'hold']);
export function runLesson(root, o) {
    var _a, _b, _c;
    const lesson = { ...o.lesson, ...(_b = (_a = o.lesson).byTable) === null || _b === void 0 ? void 0 : _b.call(_a, o.rules) };
    const big = (s) => (wide() === 'desk' && s.desk !== undefined ? s.desk : s.wide);
    const plan = () => lesson.steps.flatMap((s, from) => { const w = wide() ? big(s) : undefined; return w === null ? [] : [{ s: w || s, from }]; });
    let list = plan(), seenAs = wide();
    let steps = list.map((x) => x.s);
    const hero = trialHero(lesson.hero);
    (_c = lesson.set) === null || _c === void 0 ? void 0 : _c.call(lesson, hero);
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
    const did = { typed: '', pick: '' };
    let note = '';
    const pen = { v: '', at: 0 };
    let praised = false;
    const word = (s) => (typeof s === 'function' ? s(did) : s || '');
    const layer = el('div', 'learn');
    layer.dataset.lesson = lesson.id;
    const veil = el('i', 'learn-veil');
    const look = el('i', 'learn-look');
    const ring = el('i', 'learn-ring');
    const point = el('i', 'learn-point');
    point.append(arrow());
    const glide = el('i', 'learn-glide');
    glide.innerHTML = '<svg viewBox="0 0 124 64" aria-hidden="true"><path d="M6 22h62V6l50 26-50 26V42H6z"/></svg>';
    const bar = el('section', 'learn-bar');
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'Урок');
    const line = el('i', 'learn-line');
    const num = el('span', 'learn-num');
    const words = el('div', 'learn-words');
    words.setAttribute('aria-live', 'polite');
    const acts = el('div', 'learn-acts');
    bar.append(line, closeBtn(() => finish(), 'learn-x', 'Выйти из урока'), num, words, acts);
    layer.append(veil, look, glide, bar, ring, point);
    for (const n of ['touchstart', 'touchmove', 'touchend'])
        layer.addEventListener(n, (e) => e.stopPropagation());
    (root.closest('.skin-on') || root.querySelector('.skin-on') || root).append(layer);
    const seek = (w) => {
        if (!w)
            return null;
        const e = typeof w === 'string' ? [...document.querySelectorAll(w)].find(shown) : w(did);
        return e && shown(e) ? e : null;
    };
    const find = (s) => seek(s.at);
    const signOf = () => {
        const e = !step.sign ? null : typeof step.sign === 'string' ? target === null || target === void 0 ? void 0 : target.querySelector(step.sign) : step.sign(did);
        return e && shown(e) ? e : null;
    };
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
    const card = () => {
        const d = document.querySelector('.drawer.is-in:not(.is-behind)'), r = d === null || d === void 0 ? void 0 : d.getBoundingClientRect(), b = bar.getBoundingClientRect();
        return d && r && !document.querySelector('.r2-layer.is-open') && r.right > b.left + 4 && r.left < b.right - 4 ? d : null;
    };
    const sideFor = (up, down, top, h) => {
        var _a;
        const free = up > down ? 'top' : 'bottom', need = bar.offsetHeight + 14, d = (_a = card()) === null || _a === void 0 ? void 0 : _a.getBoundingClientRect();
        if (up < need || down < need || !d)
            return free;
        const over = Math.max(0, need - (d.top - top)), under = Math.max(0, need - (top + h - d.bottom));
        return Math.abs(over - under) < 2 ? free : over < under ? 'top' : 'bottom';
    };
    const yieldRoom = (side) => {
        const css = document.documentElement.style, own = document.querySelector('.drawer-layer'), L = own === null || own === void 0 ? void 0 : own.getBoundingClientRect();
        const n = !side || !L ? 0 : Math.max(0, Math.ceil(bar.offsetHeight + 10 - (side === 'top' ? L.top : innerHeight - L.bottom)));
        const want = `${side === 'top' ? n : 0}|${side === 'bottom' ? n : 0}`;
        if (want === held)
            return false;
        held = want;
        const [t, b] = want.split('|');
        if (t === '0')
            css.removeProperty('--learn-t');
        else
            css.setProperty('--learn-t', `${t}px`);
        if (b === '0')
            css.removeProperty('--learn-b');
        else
            css.setProperty('--learn-b', `${b}px`);
        own === null || own === void 0 ? void 0 : own.dispatchEvent(new Event('place'));
        return true;
    };
    let held = '0|0';
    const turned = () => {
        seenAs = wide();
        if (i >= list.length)
            return;
        const from = list[i].from, was = steps[i];
        list = plan();
        steps = list.map((x) => x.s);
        const at = list.findIndex((x) => x.from >= from);
        i = at < 0 ? steps.length : at;
        if (i >= steps.length)
            over();
        else if (steps[i] !== was)
            begin();
    };
    const place = () => {
        var _a, _b;
        if (dead)
            return;
        if (!root.isConnected || !layer.isConnected) {
            stop();
            return;
        }
        requestAnimationFrame(place);
        if (seenAs !== wide())
            turned();
        if (target && !target.isConnected)
            target = find(step) || target;
        const vv = window.visualViewport;
        const top = vv ? vv.offsetTop : 0, h = vv ? vv.height : innerHeight;
        layer.style.setProperty('--kb', `${Math.max(0, innerHeight - top - h)}px`);
        const r = (target === null || target === void 0 ? void 0 : target.isConnected) ? target.getBoundingClientRect() : null, sign = r && live ? signOf() : null, s = sign ? wordBox(sign) : null;
        const need = r ? sideFor(Math.min(r.top, (_a = s === null || s === void 0 ? void 0 : s.top) !== null && _a !== void 0 ? _a : r.top) - top, top + h - Math.max(r.bottom, (_b = s === null || s === void 0 ? void 0 : s.bottom) !== null && _b !== void 0 ? _b : 0), top, h) : step.side || 'bottom';
        if (live && layer.dataset.side !== need)
            layer.dataset.side = need;
        const go = acts.querySelector('.learn-next');
        const does = !!step.act && !praised;
        hug(look, step.act === 'drag' ? seek(step.to) : does ? null : target, 4);
        hug(ring, does ? target : go, 4);
        layer.classList.toggle('is-telling', !does && !!r);
        layer.classList.toggle('is-swiping', live && step.act === 'swipe');
        aim(live && step.act !== 'swipe' ? s || r : null);
        light(r, s);
    };
    let lit = null;
    let litAt = 0;
    const light = (r, s) => {
        var _a;
        const swipe = step.act === 'swipe', on = live && !praised && (swipe || (!!r && r.width > 0 && !(target === null || target === void 0 ? void 0 : target.matches('.r2-res'))));
        veil.classList.toggle('is-on', on);
        if (!on)
            return;
        const more = swipe ? [] : [step.act === 'drag' ? seek(step.to) : null, ...(((_a = step.or) === null || _a === void 0 ? void 0 : _a.call(step)) || []), (target === null || target === void 0 ? void 0 : target.matches('.vit-hp')) ? document.querySelector('.hero-top .hp-seal') : null].filter((e) => e && shown(e)).map((e) => (e).getBoundingClientRect());
        const all = r && !swipe ? [r, ...(s ? [s] : []), ...more] : [], p = 8;
        const x = all.length ? Math.min(...all.map((q) => q.left)) - p : innerWidth / 2, y = all.length ? Math.min(...all.map((q) => q.top)) - p : innerHeight / 2;
        const w = all.length ? Math.max(...all.map((q) => q.right)) + p - x : 0, h = all.length ? Math.max(...all.map((q) => q.bottom)) + p - y : 0;
        const now = performance.now();
        if (lit !== target) {
            lit = target;
            litAt = now;
        }
        veil.classList.toggle('is-moving', now - litAt < 340);
        veil.style.transform = `translate(${x}px, ${y}px)`;
        veil.style.width = `${w}px`;
        veil.style.height = `${h}px`;
        veil.style.borderRadius = `${all.length === 1 && target ? (parseFloat(getComputedStyle(target).borderTopLeftRadius) || 8) + p : 16}px`;
    };
    const aim = (r) => {
        const on = !!r && r.width > 0;
        const b = bar.getBoundingClientRect();
        if (!on || !r) {
            point.classList.remove('is-on');
            return;
        }
        const mx = Math.min(Math.max(r.left + r.width / 2, 18), innerWidth - 18), my = r.top + r.height / 2;
        const up = layer.dataset.side === 'top';
        const at = {
            up: { x: mx, y: r.bottom + GAP, free: (up ? innerHeight : b.top) - r.bottom },
            down: { x: mx, y: r.top - GAP, free: r.top - (up ? b.bottom : 0) },
            left: { x: r.right + GAP, y: my, free: innerWidth - r.right },
            right: { x: r.left - GAP, y: my, free: r.left },
        };
        const order = ([...(r.width < 40 && !(target === null || target === void 0 ? void 0 : target.closest('.ft-card, .num-t')) ? ['left', 'right'] : []), ...(up ? ['down', 'up'] : ['up', 'down']), 'left', 'right']);
        const way = order.find((k) => at[k].free >= ARROW + GAP + 2) || order[0];
        point.dataset.way = way;
        if (!point.classList.contains('is-on')) {
            point.style.transition = 'none';
            point.style.transform = `translate(${b.left + b.width / 2}px, ${up ? b.bottom - 20 : b.top + 20}px)`;
            void point.offsetWidth;
            point.style.transition = '';
            point.classList.add('is-on');
        }
        point.style.transform = `translate(${at[way].x}px, ${at[way].y}px)`;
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
        tell(word(step.say), word(step.more), note);
        note = '';
        acts.replaceChildren(...(step.act ? [] : [further(() => next())]));
    };
    const tell = (say, more, own) => {
        words.replaceChildren(...(own ? [el('span', 'learn-own', own)] : []), el('b', 'learn-say', say), ...(more ? [el('span', 'learn-more', more)] : []));
    };
    const further = (f) => softBtn('Дальше', f, 'learn-next');
    let saidOf = '';
    const written = () => {
        var _a, _b;
        const f = (target), v = (f === null || f === void 0 ? void 0 : f.value.trim()) || '';
        const mine = !!v && v === pen.v;
        if (mine && Date.now() - pen.at < (same(v, step.text) ? 400 : 900))
            return false;
        if (mine && same(v, step.text)) {
            did.typed = v;
            return true;
        }
        const no = mine ? (_b = (_a = step.ok) === null || _a === void 0 ? void 0 : _a.call(step, v)) !== null && _b !== void 0 ? _b : '' : '';
        const key = mine ? `${v}|${no}` : '';
        if (key === saidOf)
            return false;
        saidOf = key;
        praised = mine && !no;
        layer.dataset.act = praised ? 'read' : 'type';
        layer.dataset.own = praised ? '1' : '';
        if (praised) {
            did.typed = v;
            tell(`Получилось: вы вписали «${v.length > 28 ? `${v.slice(0, 27).trim()}…` : v}»`, word(step.won) || 'Предлагали другое, но важно само действие, и вы его уже сделали. Дальше пойдём с вашим.');
            acts.replaceChildren(further(() => { did.typed = (f === null || f === void 0 ? void 0 : f.value.trim()) || v; next(); }));
            sit('is-in');
        }
        else {
            tell(word(step.say), no || word(step.more));
            acts.replaceChildren();
        }
        return false;
    };
    async function begin() {
        var _a, _b, _c;
        const mine = ++run;
        tapped = false;
        live = false;
        praised = false;
        saidOf = '';
        layer.dataset.act = 'wait';
        layer.dataset.own = '';
        bar.classList.remove('is-on');
        step = steps[i];
        let was = null;
        let still = 0, rolled = 0, hid = 0;
        for (let k = 0;; k++) {
            if (dead || mine !== run)
                return;
            if (k > 5 && ((_b = (_a = steps[i]).skip) === null || _b === void 0 ? void 0 : _b.call(_a, did))) {
                next();
                return;
            }
            if (k > 5 && already())
                return;
            if (k === LOST)
                lost();
            if (!step.at)
                break;
            target = find(step);
            if (target) {
                const r = target.getBoundingClientRect();
                still = was && Math.abs(was.top - r.top) < 1 && Math.abs(was.left - r.left) < 1 && Math.abs(was.height - r.height) < 1 ? still + 1 : 0;
                was = r;
                if (still >= 2) {
                    if ((_c = step.skip) === null || _c === void 0 ? void 0 : _c.call(step, did)) {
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
                    else if (!covered(target) || hid++ > COVER)
                        break;
                }
            }
            await wait(70);
        }
        if (!step.at) {
            target = null;
            await wait(260);
        }
        if (dead || mine !== run || already())
            return;
        paint();
        await settle(mine);
        if (dead || mine !== run)
            return;
        live = true;
        sit('is-in');
        bar.classList.add('is-on');
        for (let gone = 0; !dead && mine === run;) {
            if (step.act && (step.act === 'type' ? written() : step.done ? step.done() : tapped)) {
                next();
                return;
            }
            gone = step.act === 'tap' && !step.done && step.at && !((target === null || target === void 0 ? void 0 : target.isConnected) && target.getBoundingClientRect().height) ? gone + 1 : 0;
            if (gone > 5) {
                begin();
                return;
            }
            await wait(80);
        }
    }
    async function settle(mine) {
        var _a, _b, _c;
        const r = (target === null || target === void 0 ? void 0 : target.isConnected) ? target.getBoundingClientRect() : null;
        if (!r || !card()) {
            yieldRoom('');
            return;
        }
        const e = (_a = signOf()) === null || _a === void 0 ? void 0 : _a.getBoundingClientRect();
        const side = sideFor(Math.min(r.top, (_b = e === null || e === void 0 ? void 0 : e.top) !== null && _b !== void 0 ? _b : r.top), innerHeight - Math.max(r.bottom, (_c = e === null || e === void 0 ? void 0 : e.bottom) !== null && _c !== void 0 ? _c : 0), 0, innerHeight);
        const fits = r.height + bar.offsetHeight + 90 < innerHeight;
        layer.dataset.side = side;
        if (!yieldRoom(fits ? side : ''))
            return;
        let was = null;
        for (let k = 0, still = 0, rolled = false; k < 14 && still < 2; k++) {
            await wait(50);
            if (dead || mine !== run || !(target === null || target === void 0 ? void 0 : target.isConnected))
                return;
            const n = target.getBoundingClientRect(), box = scrollBox(target);
            if (held !== '0|0' && box && box.clientHeight < n.height + 16) {
                yieldRoom('');
                rolled = false;
                was = null;
                still = 0;
                continue;
            }
            if (!rolled && box && n.height < box.clientHeight && (!inside(n, box.getBoundingClientRect()) || under(target))) {
                target.scrollIntoView({ block: 'center' });
                rolled = true;
                was = null;
                still = 0;
                continue;
            }
            still = was && Math.abs(was.top - n.top) < 1 && Math.abs(was.height - n.height) < 1 ? still + 1 : 0;
            was = n;
        }
    }
    const already = () => {
        var _a;
        if (!step.act || !((_a = step.done) === null || _a === void 0 ? void 0 : _a.call(step)))
            return false;
        note = 'Это вы уже сделали сами.';
        layer.dataset.ahead = `${i + 1}`;
        next();
        return true;
    };
    const lost = () => {
        layer.dataset.side = 'bottom';
        tell('Лист ушёл в сторону от урока', 'Такое бывает. Начните урок сначала: ваш собственный герой при этом не меняется.');
        acts.replaceChildren(softBtn('К списку', () => finish()), goldBtn('Начать сначала', () => finish(lesson), 'learn-next'));
        bar.classList.add('is-on');
    };
    function next() {
        var _a;
        if (dead)
            return;
        if (step.act === 'type')
            (_a = (target)) === null || _a === void 0 ? void 0 : _a.blur();
        i += 1;
        if (i >= steps.length) {
            over();
            return;
        }
        begin();
    }
    const guard = (e) => {
        var _a, _b;
        if (!e.isTrusted)
            return;
        const t = e.target instanceof Element ? e.target : null;
        if (t && layer.contains(t))
            return;
        if (!live && (t === null || t === void 0 ? void 0 : t.closest('.r2-layer')))
            return;
        const main = !!t && !!(target === null || target === void 0 ? void 0 : target.contains(t));
        const own = live && !main && t ? (_a = step.or) === null || _a === void 0 ? void 0 : _a.call(step).find((x) => x.contains(t)) : undefined;
        const on = live && !!step.act && (main || !!own);
        if (e.type === 'click') {
            if (on) {
                tapped = true;
                did.pick = own ? ((_b = step.name) === null || _b === void 0 ? void 0 : _b.call(step, own)) || nameOf(own) : step.or ? '' : did.pick;
                if (own)
                    note = `Вы выбрали своё: «${did.pick}». Так тоже верно.`;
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
        if (e.key === 'Enter' && e.target instanceof HTMLInputElement) {
            e.preventDefault();
            e.stopImmediatePropagation();
            pen.at = 0;
            return;
        }
        if (!(e.target instanceof Element && (e.target.matches('input, textarea') || layer.contains(e.target)))) {
            e.stopImmediatePropagation();
        }
    };
    window.addEventListener('keydown', key, true);
    const wrote = (e) => {
        if (!e.isTrusted || !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement))
            return;
        pen.v = e.target.value.trim();
        pen.at = Date.now();
    };
    window.addEventListener('input', wrote, true);
    function over() {
        run++;
        yieldRoom('');
        live = true;
        target = null;
        step = { say: '' };
        layer.dataset.act = 'over';
        markDone(lesson.id, o.door);
        line.style.transform = 'scaleX(1)';
        num.textContent = 'урок пройден';
        words.replaceChildren(el('b', 'learn-say', 'Теперь вы это умеете'), el('span', 'learn-more', lesson.can));
        acts.replaceChildren(softBtn('К списку', () => finish()));
        const nx = o.next;
        if (nx)
            acts.append(goldBtn('Следующий урок', () => finish(nx), 'learn-next'));
        bar.classList.add('is-on', 'is-over');
        sit('is-in');
    }
    function stop() {
        dead = true;
        run++;
        yieldRoom('');
        for (const n of EV)
            window.removeEventListener(n, guard, { capture: true });
        window.removeEventListener('keydown', key, true);
        window.removeEventListener('input', wrote, true);
        layer.remove();
        giveBack();
    }
    function finish(n) {
        stop();
        o.onEnd(n);
    }
    begin();
    return { stop, get target() { return target; }, get sign() { const e = live ? signOf() : null; return e ? wordBox(e) : null; }, get others() { var _a; return live ? (((_a = step.or) === null || _a === void 0 ? void 0 : _a.call(step)) || []).filter((e) => e !== target && !(target === null || target === void 0 ? void 0 : target.contains(e))) : []; } };
}
const ARROW = 38, GAP = 5, LOST = 100;
function arrow() {
    const s = el('span', 'learn-arrow');
    s.innerHTML = '<svg viewBox="-16 0 32 38" aria-hidden="true"><path d="M0 1.5 L13.5 17 H6 V36 H-6 V17 H-13.5 Z"/></svg>';
    return s;
}
const same = (a, b) => a.toLowerCase() === (b || '').toLowerCase();
const nameOf = (e) => wordsOf(e.querySelector('.ft-card-nm, .num-lt') || e).slice(0, 40);
function putFirst(hero, keys, rules) {
    var _a;
    const f = fightPlaces(hero, derive(hero, rules), rules);
    for (const k of (['action', 'bonus', 'reaction', 'cls'])) {
        const mine = keys.filter((x) => f[k].all.some((p) => p.key === x));
        if (mine.length)
            ((_a = (hero.prefs || (hero.prefs = {}))).fight || (_a.fight = {}))[k] = [...new Set([...mine, ...f[k].items.map((p) => p.key)])];
    }
}
function wordBox(e) {
    const r = e.getBoundingClientRect(), g = document.createRange();
    if (e.matches('button, .ft-card, .num-t'))
        return r;
    g.selectNodeContents(e);
    const w = g.getBoundingClientRect();
    return w.width > 0 && w.height > 0 && w.width < r.width - 8 ? w : r;
}
function scrollBox(e) {
    for (let p = e.parentElement; p; p = p.parentElement)
        if (p.scrollHeight > p.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(p).overflowY))
            return p;
    return null;
}
const inside = (a, b) => a.top >= b.top - 2 && a.bottom <= b.bottom + 2;
