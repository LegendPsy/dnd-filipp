// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/home/menu.js
import { pickRow, facePic } from '../rows.js';
import { classGlyph } from '../class-signs.js';
import { goldBtn, softBtn } from '../buttons.js';
import { gearBtn } from '../gear.js';
import { CLASS_N } from '../hero-words.js';
import { stoneOn } from './stone.js';
import { tint } from './gem.js';
import { wheel } from './wheel.js';
const LATE = 2500;
export function homeMenu(root, o) {
    var _a;
    const el = (t, c, x = '') => { const e = document.createElement(t); e.className = c; if (x)
        e.textContent = x; return e; };
    const box = el('section', 'hm'), leaf = el('div', 'hm-leaf'), top = el('header', 'hm-top'), stage = el('div', 'hm-stage'), low = el('div', 'hm-low');
    top.append(el('h1', 'hm-title', 'Дневник героев'));
    const gear = gearBtn(o.onSettings);
    gear.setAttribute('aria-haspopup', 'dialog');
    gear.dataset.press = '';
    const strip = el('div', 'hm-strip'), dots = el('div', 'hm-dots'), acts = el('div', 'hm-acts'), acc = el('div', 'hm-acc');
    strip.setAttribute('role', 'group');
    strip.setAttribute('aria-label', 'Мои герои');
    dots.setAttribute('aria-hidden', 'true');
    low.append(strip, dots, acts);
    leaf.append(gear, top, stage, low);
    box.append(leaf, acc);
    root.append(box);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let heroes = o.heroes, at = Math.min(o.at || 0, Math.max(0, heroes.length - 1)), locked = !!o.locked;
    let stone = null;
    let flat = null;
    const card = (i) => {
        const h = heroes[i], a = pickRow(h.name, h.line, null, { href: h.href, pic: facePic(h.face, h.name, classGlyph(h.cls)), cls: 'hm-card', go: true });
        a.setAttribute('aria-label', 'Открыть героя: ' + [h.name, h.line].filter(Boolean).join(', '));
        a.draggable = false;
        a.addEventListener('click', (e) => { if (a.closest('.is-far')) {
            e.preventDefault();
            return;
        } stone === null || stone === void 0 ? void 0 : stone.enter(); });
        return a;
    };
    const run = wheel(strip, { card, reduce, onMove: (v) => stone === null || stone === void 0 ? void 0 : stone.look(v), onTurn: (i) => { var _a; at = i; mark(); plain(); (_a = o.onTurn) === null || _a === void 0 ? void 0 : _a.call(o, i); } });
    dots.addEventListener('click', (e) => {
        const far = [...dots.children].map((d) => { const r = d.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - e.clientX); });
        if (far.length)
            run.go(far.indexOf(Math.min(...far)));
    });
    const mark = () => [...dots.children].forEach((d, n) => d.classList.toggle('is-on', n === at));
    let kind = null;
    const fill = () => {
        const n = locked ? 0 : heroes.length;
        strip.hidden = !n;
        run.fill(n, at);
        dots.replaceChildren(...(n > 1 && n < 15 ? heroes.map((h) => { const d = el('i', ''); d.style.setProperty('--hm-c', tint(h.cls)); return d; }) : []));
        low.classList.toggle('is-door', locked);
        acts.hidden = gear.hidden = locked;
        acts.replaceChildren();
        kind = null;
        if (locked)
            return;
        if (!n && !o.draft) {
            const p = el('p', 'hm-who', 'Кем вы будете?');
            p.setAttribute('aria-hidden', 'true');
            kind = el('b', '');
            p.append(kind);
            acts.append(p);
        }
        const make = o.draft ? goldBtn('Продолжить создание героя', o.onMake, 'hm-make') : (n ? softBtn : goldBtn)('Создать героя', o.onMake, 'hm-make');
        make.dataset.press = '';
        acts.append(make);
        mark();
    };
    const signs = () => (locked ? [] : heroes.map((h) => h.cls));
    function plain() { if (flat)
        flat.innerHTML = classGlyph(signs()[at]); }
    const noStone = () => { stone = null; flat = el('div', 'hm-flat'); flat.setAttribute('aria-hidden', 'true'); stage.append(flat); plain(); ready(); };
    fill();
    if (o.account)
        acc.replaceChildren(o.account);
    let open = false;
    const ready = () => { var _a; if (open)
        return; open = true; clearTimeout(late); (_a = o.onReady) === null || _a === void 0 ? void 0 : _a.call(o); };
    const late = setTimeout(ready, LATE);
    stone = stoneOn(leaf, stage, { heroes: signs(), at, asleep: locked, reduce, onReady: ready, onDead: noStone, onKind: (c) => { if (kind)
            kind.textContent = CLASS_N[c] || ''; } });
    if (!stone)
        noStone();
    run.grab(stage, () => Math.min(innerWidth * .62, 300));
    const wake = () => stone === null || stone === void 0 ? void 0 : stone.poke();
    box.addEventListener('pointerdown', wake, { passive: true });
    addEventListener('keydown', wake);
    (_a = globalThis.caches) === null || _a === void 0 ? void 0 : _a.delete('home-still').catch(() => { });
    return {
        box, low, acc,
        get stone() { return stone; },
        set(list, i = 0, birth) { heroes = list; at = Math.min(i, Math.max(0, list.length - 1)); fill(); plain(); stone === null || stone === void 0 ? void 0 : stone.heroes(signs(), at, locked, birth && !locked); },
        lock(v, birth) { if (v === locked)
            return; locked = v; fill(); plain(); stone === null || stone === void 0 ? void 0 : stone.heroes(signs(), at, locked, birth && !locked); },
        fill,
        end() { clearTimeout(late); removeEventListener('keydown', wake); run.end(); stone === null || stone === void 0 ? void 0 : stone.end(); box.remove(); },
    };
}
