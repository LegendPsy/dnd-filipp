// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/sheet.js
import { skinClass } from './skin.js';
import { paintUiVer, isV2, onUiVer } from './ver.js';
import { wordHint } from './hint.js';
import { derive } from '../core/derive.js';
import { journal, play } from '../core/journal.js';
import { cryptoSource } from '../core/dice.js';
import { mountRefuse } from './refuse.js';
import { icon } from './icons.js';
import { createDrawer } from './drawer.js';
import { bindDesc, descSheet } from './desc.js';
import { tipSheet } from './tips.js';
import { mountSide } from './side.js';
import { mountParty } from './party.js';
import { mountSwipe } from './swipe.js';
import { mountMagic, gearIcon } from './magic.js';
import { mountMagic2 } from './magic2.js';
import { mountTray } from './tray.js';
import { mountRoll2 } from './roll2.js';
import { boostModel, rollQuery, withOn, afterItems, AFTER_EVENT } from './tray-boost.js';
import { historySheet, historyName } from './history.js';
import { enablePress } from './press.js';
import { mountCharacter } from './tabs/character.js';
import { mountCharacter2 } from './tabs/character2.js';
import { mountTalk } from './tabs/talk.js';
import { mountBag } from './tabs/bag.js';
import { mountGear } from './tabs/gear.js';
import { mountFight, toggleFight, fightTop } from './tabs/fight.js';
import { heroTop, settingsSheet } from './tabs/top.js';
import { helpTop } from './tabs/help.js';
import { mountSummon } from './tabs/summon.js';
import { mountField } from './tabs/field.js';
import { growSheet } from './grow.js';
import { fitLabels } from './tabs/parts.js';
import { mountTabOrder } from './tab-order.js';
export const TABS = [
    { id: 'char', n: 'Персонаж', icon: 'tab-char', mount: (pane, ctx) => (isV2() ? mountCharacter2(pane, ctx) : mountCharacter(pane, ctx)), top: helpTop('char') },
    { id: 'talk', n: 'Отыгрыш', icon: 'tab-talk', mount: mountTalk, calm: true, top: helpTop('talk'), back: 'char' },
    { id: 'fight', n: 'Бой', icon: 'tab-fight', mount: mountFight, top: fightTop },
    { id: 'field', n: 'Поле боя', icon: 'tab-field', mount: mountField, fight: true, archived: true },
    { id: 'bag', n: 'Предметы', icon: 'tab-bag', mount: mountBag, top: helpTop('bag') },
    { id: 'summon', n: 'Призванные', icon: 'tab-summon', mount: mountSummon, sum: true, top: helpTop('summon') },
    { id: 'gear', n: 'Экипировка', icon: 'tab-gear', mount: mountGear, top: helpTop('gear'), back: 'bag' },
    { id: 'party', n: 'Партия', icon: 'tab-party', mount: (pane, ctx) => ctx.partyTab(pane), top: helpTop('party') },
];
export const COINS_KEY = 'tab-coins';
export const FLIPS = (Object.fromEntries(TABS.filter((t) => t.back).map((t) => [t.back, t.id])));
export const slotOf = (id) => { var _a; return ((_a = TABS.find((t) => t.id === id)) === null || _a === void 0 ? void 0 : _a.back) || id; };
export function mountSheet(root, opts) {
    var _a, _b, _c;
    enablePress(document);
    paintUiVer();
    const rules = opts.rules;
    let j = journal(opts.hero);
    let adv = 0;
    let tab = TABS.some((t) => t.id === opts.tab) ? (opts.tab) : 'char';
    root.replaceChildren();
    root.classList.add('is-sheet');
    const app = document.createElement('div');
    app.className = 'sheet ' + skinClass();
    const head = document.createElement('header');
    head.className = 'sheet-head';
    const pane = document.createElement('div');
    pane.className = 'sheet-pane';
    const bar = document.createElement('nav');
    bar.className = 'tabbar';
    bar.setAttribute('aria-label', 'Вкладки листа');
    app.append(head, pane, bar);
    root.append(app);
    const drawer = createDrawer(app);
    const rollTitle = (e) => {
        var _a;
        const base = historyName(ctx, e);
        if (base.includes(':') || !e.of)
            return base;
        const n = (_a = (sheet.attacks || []).find((a) => a.uid === e.of || a.with === e.of)) === null || _a === void 0 ? void 0 : _a.n;
        if (!n)
            return base;
        return e.kind === 'attack' ? `${n}: попадание` : e.kind === 'dmg' ? `${n}: урон` : `${base}: ${n}`;
    };
    const rollOpts = {
        history: () => historySheet(ctx),
        back: () => backRoll(),
        done: () => { memo = null; },
        boost: {
            model: (spec) => boostModel(rules, spec), apply: (spec, change) => redoRoll(spec, change),
            play: (cmd) => {
                noMemo = true;
                let r;
                try {
                    r = ctx.play(cmd);
                }
                finally {
                    noMemo = false;
                }
                if (!r.no)
                    draw();
                return r;
            },
        },
    };
    const tray = mountTray(app, rollOpts);
    let roll2 = null;
    const rollWin = () => {
        if (roll2 === null || roll2 === void 0 ? void 0 : roll2.isOpen)
            return roll2;
        if (tray.isOpen || !isV2())
            return tray;
        roll2 || (roll2 = mountRoll2(app, {
            ...rollOpts, rules, name: rollTitle,
            boost: { ...(rollOpts.boost), apply: (spec, change, kept) => redoRoll(spec, change, kept) },
        }));
        return roll2;
    };
    const tabBtns = {};
    const face = {};
    let modeKv = ((_a = opts.party) === null || _a === void 0 ? void 0 : _a.kv) || null;
    if (!modeKv) {
        try {
            modeKv = globalThis.localStorage;
        }
        catch (_d) {
            modeKv = null;
        }
    }
    let coins = (() => { try {
        return (modeKv === null || modeKv === void 0 ? void 0 : modeKv.getItem(COINS_KEY)) !== '0';
    }
    catch (_a) {
        return true;
    } })();
    const slot = (id) => (coins ? slotOf(id) : id);
    for (const t of TABS) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'tab';
        b.dataset.tab = t.id;
        const lbl = document.createElement('span');
        lbl.className = 'tab-n';
        b.append(icon(t.icon, 'tab-ic'), lbl);
        if (FLIPS[t.id])
            face[t.id] = slotOf(tab) === t.id ? tab : t.id;
        showFace(b, t.id);
        b.addEventListener('click', () => {
            if (slot(tab) !== t.id) {
                tab = coins && FLIPS[t.id] ? face[t.id] : t.id;
                draw();
                return;
            }
            if (t.id === 'fight')
                toggleFight(ctx);
            else if (coins && FLIPS[t.id])
                flipTab(b, t.id);
        });
        tabBtns[t.id] = b;
        bar.append(b);
    }
    function showFace(b, id) {
        const t = (TABS.find((x) => x.id === id));
        if (b.dataset.face === id)
            return;
        const had = !!b.dataset.face;
        b.dataset.face = id;
        (b.querySelector('.tab-ic')).replaceWith(icon(t.icon, 'tab-ic'));
        (b.querySelector('.tab-n')).textContent = t.n;
        const other = !b.classList.contains('is-coin') ? '' : FLIPS[b.dataset.tab || ''] === id ? b.dataset.tab : FLIPS[b.dataset.tab || ''];
        const on = TABS.find((x) => x.id === other);
        if (on)
            (b.querySelector('.tab-n')).dataset.alt = on.n;
        b.setAttribute('aria-label', on ? `${t.n}. Нажмите ещё раз, чтобы перевернуть на «${on.n}»` : t.n);
        if (had)
            requestAnimationFrame(() => refit());
    }
    function flipTab(b, slot) {
        var _a;
        const to = face[slot] === slot ? FLIPS[slot] : slot;
        const target = TABS.find((x) => x.id === to);
        if (!target || !shownTab(target, !!((_a = j.hero.state) === null || _a === void 0 ? void 0 : _a.turn))) {
            wobble(b);
            app.dispatchEvent(new CustomEvent('app-refused', { bubbles: true, detail: { cmd: { t: 'tab' },
                    no: { n: `«${target === null || target === void 0 ? void 0 : target.n}» уходит, пока идёт бой, и вернётся, когда бой закончится.`, go: 'fight.end' } } }));
            return;
        }
        face[slot] = to;
        tab = to;
        const dir = to === slot ? -1 : 1;
        b.dataset.flip = '1';
        draw();
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches || typeof b.animate !== 'function';
        if (still) {
            delete b.dataset.flip;
            showFace(b, to);
            return;
        }
        const P = 'perspective(260px)';
        const up = b.animate([
            { transform: `${P} translateY(0) rotateY(0deg)`, filter: 'brightness(1)' },
            { transform: `${P} translateY(-7px) rotateY(${90 * dir}deg)`, filter: 'brightness(.74)' },
        ], { duration: 120, easing: 'cubic-bezier(.25, .55, .55, 1)' });
        up.onfinish = () => {
            showFace(b, to);
            const down = b.animate([
                { transform: `${P} translateY(-7px) rotateY(${-90 * dir}deg)`, filter: 'brightness(.74)', offset: 0 },
                { transform: `${P} translateY(0) rotateY(${9 * dir}deg)`, filter: 'brightness(1.04)', offset: .62, easing: 'cubic-bezier(.3, 1.4, .6, 1)' },
                { transform: `${P} translateY(0) rotateY(0deg)`, filter: 'brightness(1)', offset: 1 },
            ], { duration: 230, easing: 'cubic-bezier(.5, 0, .9, .6)' });
            down.onfinish = down.oncancel = () => { delete b.dataset.flip; };
        };
        up.oncancel = () => { delete b.dataset.flip; showFace(b, to); };
    }
    function wobble(b) {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches || typeof b.animate !== 'function')
            return;
        const P = 'perspective(260px)';
        b.animate([
            { transform: `${P} translateY(0) rotateY(0deg)` },
            { transform: `${P} translateY(-4px) rotateY(34deg)`, offset: .4 },
            { transform: `${P} translateY(0) rotateY(-6deg)`, offset: .8 },
            { transform: `${P} translateY(0) rotateY(0deg)` },
        ], { duration: 260, easing: 'ease-out' });
    }
    const tabOrder = mountTabOrder(app, bar, { ids: TABS.map((t) => t.id), kv: (_b = opts.party) === null || _b === void 0 ? void 0 : _b.kv });
    const refit = fitLabels(bar, '.tab-n', '--tab-fit', (n) => {
        const t = (n.parentElement);
        return t.hidden ? Infinity : t.clientWidth - 4;
    });
    let sheet = derive(j.hero, rules);
    let steps = [];
    const ui = {};
    const ctx = {
        get sheet() { return sheet; },
        get hero() { return j.hero; },
        rules,
        get adv() { return adv; },
        drawer,
        setAdv(v) { adv = v; draw(); },
        play(cmd, onRedo) {
            var _a, _b;
            const before = j;
            const stepsBefore = steps;
            const same = !!memo && !noMemo;
            const r = play(j, cmd, rules, { now: Date.now(), src: srcOf() });
            if (!r.no) {
                j = r.journal;
                if (cmd.t === 'undo')
                    steps = steps.slice(0, -1);
                else
                    steps = [...steps, cmd].slice(-j.past.length);
                sheet = derive(j.hero, rules);
                (_a = opts.onStep) === null || _a === void 0 ? void 0 : _a.call(opts, j);
                party === null || party === void 0 ? void 0 : party.touch();
                magic === null || magic === void 0 ? void 0 : magic.refresh();
                const win = rollWin();
                if (cmd.t !== 'undo' && win.again(r.events || [])) {
                    if (pending)
                        pending.after = j;
                    sessAdd(r.events);
                    (_b = pending === null || pending === void 0 ? void 0 : pending.onRedo) === null || _b === void 0 ? void 0 : _b.call(pending, { ...r, events: (r.events || []).filter((e) => e.t !== 'roll' || e.re) });
                }
                else if (cmd.t !== 'undo') {
                    const kinds = (r.events || []).filter((e) => e.t === 'roll').map((e) => e.kind);
                    const spec = rollQuery(cmd, sheet, kinds) && rolled(cmd, r.events || []) ? { cmd, base: before, steps: stepsBefore, after: j, on: [], onRedo, rolled: kinds } : null;
                    pending = { base: before, steps: stepsBefore, after: j, onRedo };
                    if (hasDice(r.events) && !win.isOpen)
                        sess = { base: before, steps: stepsBefore, onRedo, rolls: new Map(), kept: [] };
                    if (hasDice(r.events))
                        sessAdd(r.events);
                    win.show(r.events || [], spec, cancelRoll, same && hasDice(r.events));
                    moreByDefault(r.events || []);
                }
                app.dispatchEvent(new CustomEvent('app-played', { detail: { cmd } }));
            }
            else {
                app.dispatchEvent(new CustomEvent('app-refused', { bubbles: true, detail: { cmd, no: r.no } }));
            }
            return r;
        },
        trayAsk: (list) => rollWin().ask(list),
        trayMore: (roll, t, stay) => rollWin().more(roll, typeof t === 'function' ? t : () => afterItems(ctx, roll, t), stay),
        redraw: () => draw(),
        go(id) { if (TABS.some((t) => t.id === id)) {
            tab = id;
            drawer.hide();
            draw();
        } },
        ui,
        get lastCmd() { return j.past.length && steps.length ? steps[steps.length - 1] : null; },
        get canUndo() { return j.past.length > 0; },
        grow: () => growSheet(ctx),
        openMagic: () => { if (opts.right === 'party')
            ctx.go('fight');
        else
            magic.open(); },
        save: opts.save,
        get coins() { return coins; },
        setCoins(on) {
            if (coins === on)
                return;
            coins = on;
            try {
                modeKv === null || modeKv === void 0 ? void 0 : modeKv.setItem(COINS_KEY, on ? '1' : '0');
            }
            catch (_a) { }
            for (const id of Object.keys(FLIPS))
                face[id] = slotOf(tab) === id ? tab : id;
            draw();
            requestAnimationFrame(() => refit());
        },
        home: () => (opts.onHome ? opts.onHome() : location.assign(new URL('../../', import.meta.url).href)),
    };
    drawer.bind(ctx);
    bindDesc(ctx);
    mountRefuse(app, ctx);
    app.addEventListener('click', (e) => {
        const t = e.target instanceof Element ? (e.target.closest('[data-tip], [data-desc]')) : null;
        if (!t || t.closest('.drawer-layer'))
            return;
        if (isV2() && !t.closest('.tray-layer, .card-hint') && wordHint(ctx, app, t))
            return;
        if (t.dataset.tip)
            tipSheet(ctx, t.dataset.tip);
        else if (t.dataset.desc)
            descSheet(ctx, t.dataset.desc);
    });
    const side = mountSide(app, ctx);
    app.dataset.side = '1';
    const party = mountParty(app, ctx, opts.party);
    ctx.partyTab = (pane) => party.mountTab(pane);
    const magic1 = mountMagic(app, ctx, { kv: (_c = opts.party) === null || _c === void 0 ? void 0 : _c.kv });
    let magic2 = null;
    const magicNow = () => (isV2() ? (magic2 || (magic2 = mountMagic2(app, ctx))) : magic1);
    const magic = {
        open: () => magicNow().open(),
        close: () => { magic1.close(); magic2 === null || magic2 === void 0 ? void 0 : magic2.close(); },
        get isOpen() { return magic1.isOpen || !!(magic2 === null || magic2 === void 0 ? void 0 : magic2.isOpen); },
        get panel() { return magicNow().panel; },
        get dim() { return magicNow().dim; },
        prep: () => magicNow().prep(),
        unprep: () => magicNow().unprep(),
        refresh: () => { magic1.refresh(); magic2 === null || magic2 === void 0 ? void 0 : magic2.refresh(); },
    };
    onUiVer(() => magic.close());
    mountSwipe(app, { left: side, right: opts.right === 'party' ? party : magic, drawer });
    const shownTab = (t, inFight) => {
        var _a, _b, _c;
        return (!t.archived || !!opts.archive) && (inFight ? !t.calm : !t.fight)
            && (!t.sum || ((_c = (_b = (_a = j.hero.state) === null || _a === void 0 ? void 0 : _a.sum) === null || _b === void 0 ? void 0 : _b.length) !== null && _c !== void 0 ? _c : 0) > 0);
    };
    function tabNow() {
        var _a;
        const inFight = !!((_a = j.hero.state) === null || _a === void 0 ? void 0 : _a.turn);
        const t = TABS.find((x) => x.id === tab);
        return t && shownTab(t, inFight) ? tab : 'fight';
    }
    let shownSet = '';
    function draw() {
        var _a;
        sheet = derive(j.hero, rules);
        const own = ['char', 'talk', 'fight', 'field', 'summon', 'bag', 'gear', 'party'].includes(tabNow());
        if (own)
            head.replaceChildren();
        else {
            drawHead(head, j.hero, sheet, rules, () => growSheet(ctx));
            head.append(gearBtn());
        }
        const inFight = !!((_a = j.hero.state) === null || _a === void 0 ? void 0 : _a.turn);
        const shown = (t) => shownTab(t, inFight);
        if (!shown(TABS.find((x) => x.id === tab)))
            tab = 'fight';
        const seen = TABS.filter(shown).map((t) => t.id).join();
        tabBtns.fight.classList.toggle('is-war', inFight);
        (tabBtns.fight.querySelector('.tab-n')).textContent = inFight ? 'В бою' : 'Бой';
        tabBtns.fight.setAttribute('aria-label', inFight ? 'Бой идёт: нажмите, чтобы закончить' : (tab === 'fight' ? 'Бой: нажмите, чтобы начать' : 'Бой'));
        for (const t of TABS) {
            const b = tabBtns[t.id];
            if (!b)
                continue;
            b.hidden = !shown(t) || (coins && !!t.back);
            b.classList.toggle('is-coin', coins && !!FLIPS[t.id]);
            const on = slot(tab) === t.id;
            b.classList.toggle('is-on', on);
            b.setAttribute('aria-current', on ? 'page' : 'false');
            if (!coins) {
                if (!b.dataset.flip)
                    showFace(b, t.id);
            }
            else if (FLIPS[t.id]) {
                if (on)
                    face[t.id] = tab;
                const back = TABS.find((x) => x.id === FLIPS[t.id]);
                if (face[t.id] !== t.id && back && !shown(back))
                    face[t.id] = t.id;
                if (!b.dataset.flip)
                    showFace(b, face[t.id]);
                const lbl = (b.querySelector('.tab-n'));
                const alt = (TABS.find((x) => x.id === (b.dataset.face === t.id ? FLIPS[t.id] : t.id)) || t).n;
                lbl.dataset.alt = alt;
                b.setAttribute('aria-label', `${lbl.textContent}. Нажмите ещё раз, чтобы перевернуть на «${alt}»`);
            }
        }
        if (seen !== shownSet) {
            if (shownSet)
                requestAnimationFrame(refit);
            shownSet = seen;
        }
        const t = TABS.find((x) => x.id === tab) || TABS[0];
        pane.dataset.tab = t.id;
        app.dataset.tab = t.id;
        head.hidden = own;
        pane.replaceChildren();
        if (t.top)
            pane.append(heroTop(ctx, t.top(ctx)));
        if (t.mount)
            t.mount(pane, ctx);
        else
            drawSoon(pane, t.n);
    }
    let pending = null;
    let memo = null;
    let noMemo = false;
    let sess = null;
    const hasDice = (events) => (events || []).some((e) => { var _a; return e.t === 'roll' && ((_a = e.dice) === null || _a === void 0 ? void 0 : _a.length); });
    const sessAdd = (events) => {
        var _a;
        for (const e of events || [])
            if (sess && e.t === 'roll' && ((_a = e.dice) === null || _a === void 0 ? void 0 : _a.length))
                sess.rolls.set(String(e.id), e);
    };
    const srcFrom = (m) => {
        const q = new Map(Object.entries(m).map(([d, v]) => [Number(d), [...v]]));
        return (n) => {
            const a = n ? q.get(n) : undefined;
            return (a === null || a === void 0 ? void 0 : a.length) ? (a.shift()) - 1 : cryptoSource();
        };
    };
    const srcOf = () => (!memo || noMemo ? undefined : srcFrom(memo));
    const diceMemo = (rolls, m = {}) => {
        var _a, _b;
        for (const e of rolls) {
            for (const d of [...(e.dice || []), ...(e.plus || [])]) {
                if (!(d === null || d === void 0 ? void 0 : d.d) || !Number.isFinite(d.v))
                    continue;
                if (Number.isFinite(d.was))
                    (m[_a = d.d] || (m[_a] = [])).push(Math.abs(d.was));
                (m[_b = d.d] || (m[_b] = [])).push(Math.abs(d.v));
            }
        }
        return m;
    };
    const seenAdd = (seen, now) => {
        var _a;
        for (const d of Object.keys(now).map(Number))
            if (now[d].length > (((_a = seen[d]) === null || _a === void 0 ? void 0 : _a.length) || 0))
                seen[d] = now[d];
    };
    function backRoll() {
        var _a;
        const s = sess;
        sess = null;
        pending = null;
        if (!s)
            return;
        const m = {};
        const done = new Set();
        for (const e of s.rolls.values()) {
            const g = s.kept.find((k) => k.ids.has(String(e.id)));
            if (!g) {
                diceMemo([e], m);
                continue;
            }
            if (done.has(g))
                continue;
            done.add(g);
            for (const d of Object.keys(g.seen).map(Number))
                (m[d] || (m[d] = [])).push(...g.seen[d]);
        }
        memo = Object.keys(m).length ? m : null;
        j = s.base;
        steps = s.steps;
        sheet = derive(j.hero, rules);
        (_a = opts.onStep) === null || _a === void 0 ? void 0 : _a.call(opts, j);
        party === null || party === void 0 ? void 0 : party.touch();
        magic === null || magic === void 0 ? void 0 : magic.refresh();
        if (s.onRedo)
            s.onRedo({ no: { n: 'Бросок отменён' }, events: [], out: {}, cancelled: true, back: true });
        else {
            drawer.hide();
            draw();
        }
    }
    function cancelRoll() {
        var _a;
        const p = pending;
        pending = null;
        if (!p || j !== p.after)
            return;
        j = p.base;
        steps = p.steps;
        sheet = derive(j.hero, rules);
        (_a = opts.onStep) === null || _a === void 0 ? void 0 : _a.call(opts, j);
        party === null || party === void 0 ? void 0 : party.touch();
        magic === null || magic === void 0 ? void 0 : magic.refresh();
        if (p.onRedo)
            p.onRedo({ no: { n: 'Бросок отменён' }, events: [], out: {}, cancelled: true });
        else {
            drawer.hide();
            draw();
        }
    }
    function rolled(cmd, events) {
        var _a;
        if (((_a = rollQuery(cmd, sheet)) === null || _a === void 0 ? void 0 : _a.kind) !== 'conc')
            return true;
        return events.some((x) => { var _a; return x.t === 'roll' && x.kind === 'conc' && ((_a = x.dice) === null || _a === void 0 ? void 0 : _a.length); });
    }
    function moreByDefault(events) {
        const t = (x) => AFTER_EVENT[x.kind] || (x.sum && x.kind === 'attack' ? 'other-roll' : undefined);
        const e = events.find((x) => { var _a; return x.t === 'roll' && !x.re && ((_a = x.dice) === null || _a === void 0 ? void 0 : _a.length) && t(x); });
        if (e)
            rollWin().more(e.id, () => afterItems(ctx, e.id, t(e)));
    }
    function redoRoll(spec, change, kept) {
        var _a, _b;
        if (j !== spec.after)
            return { no: { n: 'Бросок уже ушёл' } };
        let on = spec.on;
        if (change.add)
            on = [...on, change.add];
        const drops = [(_a = change.drop) !== null && _a !== void 0 ? _a : []].flat();
        if (drops.length)
            on = on.filter((x) => !drops.includes(x.key));
        for (const id of change.end || [])
            if (!on.some((x) => x.key === 'end:' + id))
                on = [...on, { key: 'end:' + id, n: '', what: '', text: '', hide: true, pre: [{ t: 'act.end', id }] }];
        const adv = change.adv !== undefined ? change.adv : spec.adv;
        const now = Date.now();
        let jj = spec.base;
        const pre = on.flatMap((x) => x.pre || []);
        for (const p of pre) {
            const rr = play(jj, p, rules, { now });
            if (rr.no)
                return rr;
            jj = rr.journal;
        }
        const cmd2 = withOn(spec.cmd, on);
        if (adv !== undefined) {
            if (adv)
                cmd2.adv = adv;
            else
                delete cmd2.adv;
        }
        let lot;
        if (kept) {
            const l = spec.kept || { ids: new Set(), seen: {} };
            for (const e of kept)
                l.ids.add(String(e.id));
            seenAdd(l.seen, diceMemo(kept));
            lot = l;
        }
        const r = play(jj, cmd2, rules, { now, src: lot ? srcFrom(lot.seen) : srcOf() });
        if (r.no)
            return r;
        if (lot) {
            const got = (r.events || []).filter((e) => { var _a; return e.t === 'roll' && ((_a = e.dice) === null || _a === void 0 ? void 0 : _a.length); });
            for (const e of got)
                lot.ids.add(String(e.id));
            seenAdd(lot.seen, diceMemo(got));
            if (sess && !sess.kept.includes(lot))
                sess.kept.push(lot);
        }
        sessAdd(r.events);
        j = r.journal;
        steps = [...spec.steps, ...pre, cmd2].slice(-j.past.length);
        sheet = derive(j.hero, rules);
        (_b = opts.onStep) === null || _b === void 0 ? void 0 : _b.call(opts, j);
        party === null || party === void 0 ? void 0 : party.touch();
        magic === null || magic === void 0 ? void 0 : magic.refresh();
        if (pending)
            pending.after = j;
        rollWin().show(r.events || [], { ...spec, on, adv, after: j, redo: true, kept: lot }, undefined, !!memo);
        moreByDefault(r.events || []);
        if (spec.onRedo)
            spec.onRedo(r);
        else
            draw();
        return r;
    }
    function gearBtn() {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'head-menu head-gear';
        b.setAttribute('aria-label', 'Настройки');
        b.append(gearIcon());
        b.addEventListener('click', () => settingsSheet(ctx));
        return b;
    }
    draw();
    return { redraw: draw, side, party, magic, tabOrder, get journal() { return j; } };
}
function drawHead(head, hero, sheet, rules, onLevel) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p;
    head.replaceChildren();
    const mono = document.createElement('div');
    mono.className = 'mono';
    mono.textContent = (((_a = hero.who) === null || _a === void 0 ? void 0 : _a.name) || '?').trim().charAt(0).toUpperCase();
    const txt = document.createElement('button');
    txt.type = 'button';
    txt.className = 'who';
    txt.setAttribute('aria-label', `${((_b = hero.who) === null || _b === void 0 ? void 0 : _b.name) || 'Герой'}, ${sheet.lvl} уровень: открыть «Уровень»`);
    txt.addEventListener('click', onLevel);
    const name = document.createElement('div');
    name.className = 'who-name';
    name.textContent = ((_c = hero.who) === null || _c === void 0 ? void 0 : _c.name) || 'Герой';
    const lvl = document.createElement('span');
    lvl.className = 'who-lvl';
    lvl.textContent = `${sheet.lvl} уровень`;
    const parts = [];
    const race = (_e = (_d = rules.races) === null || _d === void 0 ? void 0 : _d.get) === null || _e === void 0 ? void 0 : _e.call(_d, (_f = hero.build) === null || _f === void 0 ? void 0 : _f.race);
    if (race === null || race === void 0 ? void 0 : race.n)
        parts.push(race.n);
    for (const [cls] of Object.entries(sheet.levels || {})) {
        const c = (_h = (_g = rules.classes) === null || _g === void 0 ? void 0 : _g.get) === null || _h === void 0 ? void 0 : _h.call(_g, cls);
        const sub = (_k = (_j = rules.subclasses) === null || _j === void 0 ? void 0 : _j.get) === null || _k === void 0 ? void 0 : _k.call(_j, (_l = sheet.subs) === null || _l === void 0 ? void 0 : _l[cls]);
        parts.push([c === null || c === void 0 ? void 0 : c.n, sub === null || sub === void 0 ? void 0 : sub.n].filter(Boolean).join(', '));
    }
    const line2 = document.createElement('div');
    line2.className = 'who-sub';
    const form = ((_m = hero.state) === null || _m === void 0 ? void 0 : _m.form) ? (_p = (_o = rules.creatures) === null || _o === void 0 ? void 0 : _o.get) === null || _p === void 0 ? void 0 : _p.call(_o, hero.state.form.id) : null;
    line2.append(lvl, ' · ' + parts.join(' · ') + (form ? ` · в облике: ${form.n}` : ''));
    txt.append(name, line2);
    head.append(mono, txt);
}
function drawSoon(pane, n) {
    const box = document.createElement('div');
    box.className = 'soon';
    box.textContent = `${n}: эту вкладку делаем следующей.`;
    pane.append(box);
}
