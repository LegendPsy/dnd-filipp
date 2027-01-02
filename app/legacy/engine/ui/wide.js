// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/wide.js
import { el, btn } from './tabs/parts.js';
import { magicSections, fitCells } from './magic2.js';
import { tileEl } from './tile.js';
import { findBox } from './fields.js';
import { markPlace } from './place.js';
import { anchorNext } from './cards.js';
import { fightItems } from './tabs/fight.js';
import { heroTop } from './tabs/top.js';
import { placesOf } from './tabs/gear.js';
import { tryOn } from './tryon.js';
import { apply } from '../core/apply.js';
import { wide, wideOf, setWide } from './wide-mode.js';
import { closeTop } from './win-back.js';
import { enterIsTabbed } from './tabbed.js';
const BOTH = { char: 'Герой', bag: 'Вещи' };
const NEXT = { char: 'talk', bag: 'bag' };
const ROOMY = 1720;
const HANDS = ['main', 'off', 'both', 'shield'];
const fold = (t) => t.toLowerCase().replace(/ё/g, 'е').replace(/\u00ad/g, '');
export function mountWide(app, ctx, o) {
    setWide(wideOf(innerWidth, innerHeight));
    const { pane, bar, side, tabs, tabBtns } = o;
    const { drawer } = ctx;
    const hero = el('div', 'w-hero');
    const p2 = el('div', 'sheet-pane w-p2');
    const right = el('aside', 'w-right');
    const leaf = el('div', 'w-magic');
    for (const n of [hero, p2, right])
        n.hidden = true;
    const by = (id) => (tabs.find((t) => t.id === id));
    const setHand = (s) => { app.dataset.hand = s; };
    const rolling = () => !!app.querySelector(':scope > .r2-layer:not([hidden])');
    app.addEventListener('pointerdown', (e) => {
        if (wide() !== 'port' && wide() !== 'land')
            return;
        const t = (e.target);
        if (t.closest('.drawer-layer, .lv-layer, .r2-layer, .app-notice, .side-float, .tabbar, .card-hint') || rolling())
            return;
        setHand(e.clientX > pane.getBoundingClientRect().right + 4 ? 'l' : 'r');
    }, true);
    const found = markPlace(el('div', 'w-found ft-grid ft-new'), 'wide.found');
    const look = findBox('Найти умение или заклинание', () => search(), { label: 'Найти умение или заклинание', boxCls: 'w-find' });
    look.el.append(el('kbd', '', 'Enter'));
    right.append(look.el, leaf);
    function hits(q) {
        const had = new Set();
        const out = [];
        const put = (t) => {
            var _a;
            const n = fold(((_a = t.querySelector('.ft-card-nm')) === null || _a === void 0 ? void 0 : _a.textContent) || '');
            if (had.has(n) || !n.includes(q))
                return;
            had.add(n);
            out.push(t);
        };
        for (const x of fightItems(ctx))
            if (fold(x.n).includes(q))
                put(x.make());
        for (const s of magicSections(ctx).sections)
            for (const g of s.groups)
                for (const c of g.cells)
                    if (fold(c.t.n || '').includes(q))
                        put(tileEl(c.t, c.tap, { cls: c.cls, note: c.note, lit: c.lit }));
        const first = (t) => { var _a; return (fold(((_a = t.querySelector('.ft-card-nm')) === null || _a === void 0 ? void 0 : _a.textContent) || '').startsWith(q) ? 0 : 1); };
        return out.sort((a, b) => first(a) - first(b));
    }
    function search() {
        var _a;
        const q = fold(look.inp.value.trim());
        right.classList.toggle('is-find', !!q);
        if (!q) {
            found.remove();
            return;
        }
        const list = hits(q);
        found.replaceChildren(...(list.length ? list : [el('p', 'ft-empty', 'Такого у героя нет. Сотрите буквы, и вернётся всё.')]));
        right.append(found);
        (_a = list[0]) === null || _a === void 0 ? void 0 : _a.classList.add('w-hit');
        fitCells(found);
    }
    const clearFind = () => { if (look.inp.value) {
        look.inp.value = '';
        search();
    } look.inp.blur(); };
    const page = (box, t, top) => {
        box.dataset.tab = t.id;
        if (top && t.top)
            box.append((t.head || heroTop)(ctx, t.top(ctx)));
        t.mount(box, ctx);
    };
    function draw(t) {
        var _a, _b, _c;
        const M = wide();
        if (!hero.isConnected)
            pane.after(p2, hero, right);
        app.dataset.wide = M;
        if (!app.dataset.hand || M === 'desk')
            setHand('r');
        for (const [id, n] of Object.entries(BOTH)) {
            const b = tabBtns[id];
            const lbl = (b.querySelector('.tab-n'));
            lbl.textContent = n;
            delete lbl.dataset.alt;
            b.setAttribute('aria-label', n);
        }
        const roomy = M === 'desk' && app.clientWidth >= ROOMY;
        const melted = t.id === 'bag' && ctx.sheet.form && !ctx.sheet.shows.gear && !ctx.sheet.shows.worn;
        const other = NEXT[t.id] && !melted && !(t.id === 'char' && M === 'desk' && !roomy) ? NEXT[t.id] : '';
        const rolls = M === 'desk' || !other;
        app.dataset.rolls = rolls ? '1' : '0';
        app.dataset.two = !other ? '0' : M === 'desk' && !roomy ? 'v' : '1';
        p2.replaceChildren();
        hero.replaceChildren();
        p2.hidden = !other;
        const apart = M === 'desk' && rolls;
        hero.hidden = !apart;
        if (apart) {
            hero.append(heroTop(ctx, { ...(_b = (_a = by('char')).top) === null || _b === void 0 ? void 0 : _b.call(_a, ctx), ...(_c = t.top) === null || _c === void 0 ? void 0 : _c.call(t, ctx), plus: true }));
            hero.style.height = 'auto';
            const h = hero.offsetHeight;
            hero.style.height = '';
            if (h > 116)
                app.style.setProperty('--hero-h', `${h}px`);
            else
                app.style.removeProperty('--hero-h');
        }
        ctx.ui.onHero = null;
        if (t.id === 'bag')
            page(pane, by('gear'), !apart);
        else
            page(pane, t, !apart || !!t.head);
        if (t.id === 'char' && !other)
            by('talk').mount(pane, ctx);
        if (t.id === 'bag')
            ctx.ui.onHero = new Set([...(pane.querySelectorAll('.ft-card[data-uid]'))].map((n) => n.dataset.uid));
        if (other)
            page(p2, by(other), false);
        halve();
        side.dock(rolls);
        right.hidden = M !== 'desk';
        if (M !== 'desk')
            return;
        ctx.magicTab(leaf);
        if (look.inp.value)
            search();
    }
    function halve() {
        app.style.removeProperty('--split');
        if (app.dataset.two !== 'v')
            return;
        const up = (pane.querySelector('.g2-body')), low = (p2.querySelector('.b2-list'));
        if (!up || !low)
            return;
        const whole = (box, list) => { var _a; const last = (((_a = list.lastElementChild) === null || _a === void 0 ? void 0 : _a.matches('.melt-sign')) ? list.lastElementChild.previousElementSibling : list.lastElementChild); return box.offsetHeight - list.clientHeight + (last ? last.offsetTop - (last.offsetParent === list ? 0 : list.offsetTop) + last.offsetHeight + 14 : 0); };
        const all = app.clientHeight, half = all / 2, g = 8;
        const top = whole(pane, up), bot = whole(p2, low), mine = half - g * 1.5;
        let cut = half;
        if (top > mine && bot < mine)
            cut = Math.min(all - g * 1.5 - bot, top + g * 1.5);
        else if (bot > mine && top < mine)
            cut = Math.max(top + g * 1.5, all - g * 1.5 - bot);
        const tabs = ([...p2.querySelectorAll('.side-tabs > .side-t')]);
        if (tabs.length) {
            const nav = (tabs[0].parentElement), leaf = (nav.parentElement);
            const least = leaf.getBoundingClientRect().top - p2.getBoundingClientRect().top + 17 + 20 + tabs.length * 44 + 10;
            cut = Math.min(cut, all - g * 1.5 - least);
        }
        if (Math.abs(cut - half) > 1)
            app.style.setProperty('--split', `${Math.round(cut)}px`);
    }
    function off() {
        if (!app.dataset.wide)
            return;
        for (const k of ['wide', 'hand', 'rolls', 'two'])
            delete app.dataset[k];
        for (const n of [hero, p2, right]) {
            if (n !== right)
                n.replaceChildren();
            n.hidden = true;
            n.remove();
        }
        ctx.ui.onHero = null;
        app.style.removeProperty('--split');
        side.dock(false);
        for (const id of Object.keys(BOTH))
            delete tabBtns[id].dataset.face;
    }
    const stops = () => ([...app.querySelectorAll('.app-notice:not(.is-off) :is(.ask-no, .r2-quit-stay)')]);
    const asks = () => ([...app.querySelectorAll('.app-notice:not(.is-off) .go-soft')]);
    bar.addEventListener('click', (e) => { if (wide() && (e.target).closest('.tab'))
        for (const b of stops())
            b.click(); }, true);
    let drag = null;
    app.addEventListener('pointerdown', (e) => {
        if (!wide() || e.pointerType !== 'mouse' || e.button !== 0 || app.dataset.tab !== 'bag')
            return;
        const c = ((e.target).closest('.sheet > .sheet-pane .ft-card[data-uid]'));
        if (c)
            drag = { c, x: e.clientX, y: e.clientY, bag: p2.contains(c) };
    });
    addEventListener('pointermove', (e) => {
        var _a;
        if (!drag)
            return;
        if (!drag.g) {
            if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7)
                return;
            const r = drag.c.getBoundingClientRect(), a = app.getBoundingClientRect();
            drag.g = (drag.c.cloneNode(true));
            drag.g.classList.add('w-ghost');
            Object.assign(drag.g.style, { left: `${r.left - a.left}px`, top: `${r.top - a.top}px`, width: `${r.width}px`, height: `${r.height}px` });
            app.append(drag.g);
            drag.c.classList.add('w-gone');
            app.classList.add('w-drag');
        }
        drag.g.style.transform = `translate(${e.clientX - drag.x}px, ${e.clientY - drag.y}px)`;
        const to = drag.bag ? '[data-hand]:not(.sheet), .g2-sec[data-sec="worn"]' : '[data-hand]:not(.sheet), .w-p2';
        const spot = (document.elementsFromPoint(e.clientX, e.clientY).find((n) => n.matches(to))) || null;
        if (spot === drag.spot)
            return;
        (_a = drag.spot) === null || _a === void 0 ? void 0 : _a.classList.remove('w-over');
        if (spot && ways(spot, drag.c.dataset.uid || '').ok)
            spot.classList.add('w-over');
        drag.spot = spot;
    });
    function ways(spot, uid) {
        var _a;
        let cmds;
        if (spot === p2)
            cmds = [{ t: 'item.off', uid }, { t: 'item.ready', uid, on: false }];
        else {
            const it = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).find((x) => x.uid === uid);
            const can = it ? placesOf(ctx, it) : [];
            const busy = (s) => { var _a; return (((_a = tryOn(ctx, uid, s)) === null || _a === void 0 ? void 0 : _a.off.length) ? 1 : 0); };
            const list = spot.dataset.sec === 'worn'
                ? can.filter((s) => !HANDS.includes(s)).sort((a, b) => busy(a) - busy(b))
                : (spot.dataset.hand === 'off' ? ['off', 'shield', 'both', 'main'] : ['main', 'both', 'off', 'shield']).filter((s) => can.includes(s));
            cmds = list.map((slot) => ({ t: 'item.wear', uid, slot }));
        }
        return { cmds, ok: cmds.find((c) => !apply(ctx.hero, c, ctx.rules).no) };
    }
    function put(spot, uid) {
        const { cmds, ok } = ways(spot, uid);
        if (!cmds.length)
            return false;
        if (!ok) {
            if (spot !== p2)
                ctx.play(cmds[0]);
            return false;
        }
        ctx.play(ok);
        return true;
    }
    const drop = (on) => {
        var _a;
        const d = drag;
        drag = null;
        if (!(d === null || d === void 0 ? void 0 : d.g))
            return;
        const g = d.g;
        app.classList.remove('w-drag');
        (_a = d.spot) === null || _a === void 0 ? void 0 : _a.classList.remove('w-over');
        const eat = (e) => { e.stopPropagation(); e.preventDefault(); };
        addEventListener('click', eat, { capture: true, once: true });
        setTimeout(() => removeEventListener('click', eat, true), 0);
        if (on && d.spot && put(d.spot, d.c.dataset.uid || '')) {
            g.remove();
            ctx.redraw();
            return;
        }
        const back = () => { g.remove(); d.c.classList.remove('w-gone'); };
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
            back();
            return;
        }
        g.animate([{}, { transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.2, .8, .3, 1)' }).onfinish = back;
    };
    addEventListener('pointerup', () => drop(true));
    addEventListener('pointercancel', () => drop(false));
    const mainBtn = (sel) => ([...app.querySelectorAll(sel)]).find((b) => b.offsetParent && !b.disabled);
    addEventListener('keydown', (e) => {
        var _a;
        if (!app.isConnected || e.defaultPrevented)
            return;
        const at = e.target instanceof HTMLInputElement ? e.target : document.activeElement;
        const typing = at instanceof HTMLInputElement || at instanceof HTMLTextAreaElement;
        if (e.key === 'Escape') {
            e.preventDefault();
            if (at instanceof HTMLInputElement && at !== look.inp && at.type === 'search' && at.value) {
                at.value = '';
                at.dispatchEvent(new Event('input', { bubbles: true }));
                return;
            }
            if (!closeTop(app))
                clearFind();
            return;
        }
        if (e.key === 'Enter') {
            if (e.repeat || (typing && at !== look.inp && !(wide() && at.matches('.ft-num > .fld-num'))))
                return;
            if (enterIsTabbed())
                return;
            if (at === look.inp) {
                const f = (found.isConnected ? found.querySelector('.w-hit') : null);
                if (f) {
                    e.preventDefault();
                    look.inp.blur();
                    anchorNext(f);
                    f.click();
                }
                return;
            }
            const main = rolling() ? mainBtn('.r2-layer .go:not(.go-soft)') || mainBtn('.r2-layer .r2-done') || mainBtn('.r2-foot .r2-step:only-child')
                : mainBtn('.app-notice:not(.is-off) .go:not(.go-soft), .drawer-layer:not([hidden]) .drawer:not(.is-out):not(.is-behind) .go:not(.go-soft)');
            if (main || rolling())
                e.preventDefault();
            main === null || main === void 0 ? void 0 : main.click();
            return;
        }
        if (at === look.inp && found.isConnected && /^Arrow(Up|Down)$/.test(e.key)) {
            const list = ([...found.querySelectorAll('.ft-card')]), i = list.findIndex((x) => x.classList.contains('w-hit'));
            const to = list[Math.max(0, Math.min(list.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))];
            e.preventDefault();
            if (!to)
                return;
            (_a = list[i]) === null || _a === void 0 ? void 0 : _a.classList.remove('w-hit');
            to.classList.add('w-hit');
            to.scrollIntoView({ block: 'nearest' });
            return;
        }
        if (typing || ctx.raise)
            return;
        if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.code === 'KeyZ') {
            if (rolling())
                return;
            e.preventDefault();
            if (ctx.canUndo && !ctx.play({ t: 'undo' }).no) {
                drawer.hide();
                ctx.redraw();
            }
            return;
        }
        if (!wide() || e.ctrlKey || e.metaKey || e.altKey || rolling() || asks().length)
            return;
        const d = /^Digit([1-9])$/.exec(e.code);
        if (d) {
            const b = ([...bar.querySelectorAll('.tab')]).filter((x) => !x.hidden)[Number(d[1]) - 1];
            if (b && !b.classList.contains('is-on'))
                b.click();
            return;
        }
        if (wide() === 'desk' && /^\p{L}$/u.test(e.key)) {
            look.inp.value = '';
            look.inp.focus();
        }
    });
    addEventListener('resize', () => {
        if (!app.isConnected)
            return;
        const was = wide(), m = wideOf(innerWidth, innerHeight);
        if (was && !m && innerWidth >= 700 && document.activeElement instanceof HTMLElement && document.activeElement.matches('input, textarea'))
            return;
        if (!was && !m)
            return;
        setWide(m);
        o.redraw();
    });
    return { draw, off };
}
