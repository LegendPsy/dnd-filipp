// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/sheet.js
import { remindRoll } from './remind.js';
import { skinClass } from './skin.js';
import { wordHint } from './hint.js';
import { derive } from '../core/derive.js';
import { tableOf } from '../format/allow.js';
import { journal, play } from '../core/journal.js';
import { cryptoSource, uniform } from '../core/dice.js';
import { mountRefuse } from './refuse.js';
import { icon } from './icons.js';
import { createDrawer } from './drawer.js';
import { bindDesc, descSheet } from './desc.js';
import { tipSheet } from './tips.js';
import { mountSide } from './side.js';
import { mountParty } from './party.js';
import { moveCmd } from './hand-over.js';
import { seeSet } from '../core/see.js';
import { resultMoved } from '../core/after.js';
import { mountSwipe } from './swipe.js';
import { gearIcon } from './gear.js';
import { mountMagic2 } from './magic2.js';
import { mountRoll2, quitCard } from './roll2.js';
import { boostModel, rollQuery, withOn, afterItems, AFTER_EVENT } from './tray-boost.js';
import { historySheet, historyName } from './history.js';
import { enablePress } from './press.js';
import { mountCharacter2 } from './tabs/character2.js';
import { mountTalk2 } from './tabs/talk2.js';
import { mountBag2 } from './tabs/bag2.js';
import { mountGear2 } from './tabs/gear2.js';
import { mountFight, toggleFight, fightTop, surgeOpen, openCmd } from './tabs/fight.js';
import { surgeWay } from './surge-way.js';
import { heroTop } from './tabs/top.js';
import { settingsSheet } from './settings.js';
import { helpTop } from './tabs/help.js';
import { mountSummon2, summonHead } from './tabs/summon2.js';
import { mountField } from './tabs/field.js';
import { mountLevel, levelBegun } from './level.js';
import { pathSheet } from './path.js';
import { fitLabels, modeRefresh } from './tabs/parts.js';
import { mountTabOrder } from './tab-order.js';
import { turnOver } from './turn-over.js';
import { bodyThings } from './form.js';
import { mountBar2, flipBody, flipRev } from './tabbar2.js';
import { leaveAfter, LEAVE } from './leave.js';
import { mountLive, soaked } from './live/live.js';
import { makeUnfinished } from '../store/unfinished.js';
import { warmPics } from '../body/gl/pics.js';
import { bleeds, mountPanelLive } from './live/panel.js';
import { addedTo, rider } from './live/deed.js';
import { PART_WAYS } from './live/parts/index.js';
import { mountGlass } from './live/glass.js';
import { mountPrepare } from './live/prepare.js';
import { pipsLive } from './live/panel-pips.js';
import { EFFECTS } from './live/index.js';
import { learnKin } from './live/item-kin.js';
import { born } from './live/born.js';
import { mountWide } from './wide.js';
import { wide } from './wide-mode.js';
import { covered } from './covers.js';
const PARTY_LAST = 'Последним вы меняли общее партии, и «Отменить» этого не возвращает: забрать назад можно в «Партии». Нажмите «Отменить» ещё раз, и вернётся ход до этого';
const things = (id, mount) => (pane, ctx) => {
    const say = bodyThings(ctx, id);
    if (say)
        pane.append(say);
    else
        mount(pane, ctx);
};
export const TABS = [
    { id: 'char', n: 'Персонаж', icon: 'tab-char', mount: mountCharacter2, top: (ctx) => ({ ...helpTop('char')(ctx), plus: true }) },
    { id: 'talk', n: 'Отыгрыш', icon: 'tab-talk', mount: mountTalk2, top: helpTop('talk'), back: 'char' },
    { id: 'fight', n: 'Бой', icon: 'tab-fight', mount: mountFight, top: fightTop },
    { id: 'magic', n: 'Умения', icon: 'tab-magic', mount: (pane, ctx) => ctx.magicTab(pane), top: helpTop('magic'), wide: true },
    { id: 'field', n: 'Поле боя', icon: 'tab-field', mount: mountField, fight: true, archived: true },
    { id: 'bag', n: 'Предметы', icon: 'tab-bag', mount: things('bag', mountBag2), top: helpTop('bag') },
    { id: 'summon', n: 'Призванные', icon: 'tab-summon', mount: mountSummon2, sum: true, top: helpTop('summon'), head: summonHead },
    { id: 'gear', n: 'Экипировка', icon: 'tab-gear', mount: things('gear', mountGear2), top: helpTop('gear'), back: 'bag' },
    { id: 'party', n: 'Партия', icon: 'tab-party', mount: (pane, ctx) => ctx.partyTab(pane), top: helpTop('party') },
];
export const COINS_KEY = 'tab-coins';
export const FLIPS = (Object.fromEntries(TABS.filter((t) => t.back).map((t) => [t.back, t.id])));
export const slotOf = (id) => { var _a; return ((_a = TABS.find((t) => t.id === id)) === null || _a === void 0 ? void 0 : _a.back) || id; };
export function mountSheet(root, opts) {
    var _a, _b, _c, _d;
    enablePress(document);
    let rules = opts.rules;
    let j = opts.journal || journal(opts.hero);
    let adv = 0;
    let advAt = 0;
    const advNow = () => (adv && (advAt === 'back' || (advAt === 'side' ? side.isOpen : drawer.holds(advAt))) ? adv : 0);
    let tab = TABS.some((t) => t.id === opts.tab) ? (opts.tab) : 'char';
    root.replaceChildren();
    root.classList.add('is-sheet');
    const app = document.createElement('div');
    app.className = 'sheet ' + skinClass() + (opts.raise ? ' is-raise' : '');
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
    const fists = () => (sheet.changes.get('unarmed.die', undefined, sheet.hpOk)).filter((x) => { var _a; return (_a = x.src) === null || _a === void 0 ? void 0 : _a.id; }).sort((a, b) => b.v - a.v).slice(0, 1).map((x) => `body:${x.src.id}`);
    const shapes = () => (sheet.acts || []).filter((a) => { var _a, _b, _c; return ((_a = a.area) === null || _a === void 0 ? void 0 : _a.shape) && typeof ((_c = (_b = ctx.rules.acts.get(a.id)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.area) === 'string'; }).map((a) => `area:${a.id}:${a.area.shape}`);
    const rollOpts = {
        history: () => historySheet(ctx),
        active: () => { var _a, _b, _c, _d; return [...(((_b = (_a = ctx.hero) === null || _a === void 0 ? void 0 : _a.state) === null || _b === void 0 ? void 0 : _b.act) || []).map((a) => String(a.id || a.of || '')), ...(((_d = (_c = ctx.hero) === null || _c === void 0 ? void 0 : _c.state) === null || _d === void 0 ? void 0 : _d.sum) || []).flatMap((s) => Object.values(s.pick || {}).map(String)), ...fists(), ...shapes()]; },
        back: () => backRoll(),
        done: () => {
            memo = null;
            if (usedCard && !cardWaits())
                leaveAll();
            usedCard = false;
        },
        boost: {
            model: (spec) => { const m = boostModel(rules, spec); return (m === null || m === void 0 ? void 0 : m.items) ? { ...m, items: m.items.filter((x) => !x.card) } : m; }, apply: (spec, change, kept) => redoRoll(spec, change, kept),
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
    let hush = false;
    let late = false;
    let owed = false;
    const keep = () => {
        var _a;
        owed = hush;
        if (hush)
            return;
        (_a = opts.onStep) === null || _a === void 0 ? void 0 : _a.call(opts, j);
        party === null || party === void 0 ? void 0 : party.touch();
        queueMicrotask(noteUse);
    };
    function quiet(on, use) {
        hush = on;
        app.classList.toggle('is-rolling', on && !use);
        if (!on && owed)
            queueMicrotask(() => { if (owed)
                keep(); });
        if (!on && late)
            requestAnimationFrame(() => setTimeout(() => { if (late && !hush)
                draw(); }));
    }
    let roll2 = null;
    addEventListener('pointerdown', () => { finger = true; }, true);
    for (const t of ['pointerup', 'pointercancel'])
        addEventListener(t, () => { finger = false; lifted = performance.now(); }, true);
    const borning = () => app.dataset.live === born.id;
    const rollWin = () => (roll2 || (roll2 = mountRoll2(app, { ...rollOpts, get rules() { return rules; }, name: rollTitle, quiet, after: (box, e) => remindRoll(ctx, box, e) })));
    if (!((globalThis).APP_TRAY_OFF)) {
        const idle = (f) => ('requestIdleCallback' in globalThis ? requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 300));
        const step = () => {
            if (!app.isConnected)
                return;
            if (app.dataset.live) {
                setTimeout(step, 400);
                return;
            }
            if (rollWin().warm())
                idle(step);
        };
        idle(step);
    }
    const useInfo = new WeakMap();
    let useLast = null;
    let useRun = null;
    function noteUse() {
        var _a;
        if (!left || hush)
            return;
        const u = useRun;
        if (!u || u.base === j || !u.flow.hasAttribute('data-pend')) {
            left.clear();
            return;
        }
        left.note(j, u.base.hero, { n: ((_a = useInfo.get(u.flow)) === null || _a === void 0 ? void 0 : _a.name) || '', cmd: u.cmd, adv: u.adv0 || 0, facts: [...(sess ? memoOf(sess) : memo) || []], rolls: [...(sess === null || sess === void 0 ? void 0 : sess.ids.keys()) || []] });
    }
    const useSee = new MutationObserver(noteUse);
    let surgeOf = null;
    const castKey = (c) => `${c.t}:${c.spell || c.id || ''}`;
    let finger = false;
    let lifted = -1000;
    const touched = () => finger || performance.now() - lifted < 80;
    const typing = () => { var _a; return /^(INPUT|TEXTAREA)$/.test(app.isConnected ? ((_a = document.activeElement) === null || _a === void 0 ? void 0 : _a.tagName) || '' : ''); };
    const surgeWatch = () => {
        var _a, _b;
        if (!surgeOf)
            return;
        const w = surgeOf;
        if (steps.filter((c) => castKey(c) === w.k).length < w.n) {
            surgeOf = null;
            return;
        }
        if (finger || (roll2 === null || roll2 === void 0 ? void 0 : roll2.isOpen) || drawer.open || app.querySelector('.app-notice:not(.is-off), .drawer-layer .drawer.is-in')) {
            setTimeout(surgeWatch, 160);
            return;
        }
        surgeOf = null;
        if (surgeWay() === 'ask' || ((_a = j.hero.state) === null || _a === void 0 ? void 0 : _a.surge)) {
            surgeOpen(ctx, !((_b = j.hero.state) === null || _b === void 0 ? void 0 : _b.surge));
            return;
        }
        rollWin().alone(() => ctx.play({ t: 'surge', how: 'd20', step: true }), () => { var _a, _b; draw(); if ((_b = (_a = j.hero.state) === null || _a === void 0 ? void 0 : _a.surge) === null || _b === void 0 ? void 0 : _b.due)
            surgeOpen(ctx, false); });
    };
    const MOVES_ON = /^(turn|rest|time)\.|^fight\.(start|end)$/;
    const USE_CMDS = new Set(['cast', 'use', 'attack', 'summon.attack', 'summon.use', 'surge', 'surge.pick']);
    let usedCard = false;
    let diceN = 0;
    let noN = 0;
    let holdWhy = '';
    const cardWaits = (flow) => {
        var _a;
        const card = app.querySelector('.drawer-layer .drawer.is-in');
        return !!app.querySelector('.app-notice:not(.is-off)') || !!((_a = drawer.sec) === null || _a === void 0 ? void 0 : _a.querySelector('[data-more]')) || (!!flow && !!(card === null || card === void 0 ? void 0 : card.contains(flow)) && flow.hasAttribute('data-pend'));
    };
    const leaveAll = () => drawer.hide();
    const closeUsed = () => {
        const flow = app.querySelector('.drawer-layer .drawer.is-in [data-use-flow]');
        const n = diceN, no = noN, was = new Set(drawer.pages);
        queueMicrotask(() => {
            var _a;
            if (n !== diceN || no !== noN || (roll2 === null || roll2 === void 0 ? void 0 : roll2.isOpen) || cardWaits(flow))
                return;
            const [now] = drawer.pages.slice(-1);
            if (now && !was.has(now) && !((_a = now.spec) === null || _a === void 0 ? void 0 : _a.end))
                return;
            leaveAll();
        });
    };
    const useFlowNow = () => {
        if ((globalThis).APP_TRAY_OFF)
            return null;
        if (roll2 === null || roll2 === void 0 ? void 0 : roll2.useFlow)
            return roll2.useFlow;
        if ((useLast === null || useLast === void 0 ? void 0 : useLast.isConnected) && useLast.closest('.drawer-layer .drawer') && useInfo.has(useLast))
            return useLast;
        const f = app.querySelector('.drawer-layer .drawer [data-use-flow]');
        return f instanceof HTMLElement && useInfo.has(f) ? f : null;
    };
    const useSpecOf = (flow) => ({ flow, ...(useInfo.get(flow)), slot: useRun === null || useRun === void 0 ? void 0 : useRun.slot, undo: useUndo, done: useDone });
    drawer.watch((what) => {
        roll2 === null || roll2 === void 0 ? void 0 : roll2.endUse();
        if (adv)
            queueMicrotask(advSweep);
        if (what !== 'hide')
            return;
        useRun = null;
        noteUse();
        payTurn();
        usedCard = false;
    });
    const tabBtns = {};
    const face = {};
    let modeKv = ((_a = opts.party) === null || _a === void 0 ? void 0 : _a.kv) || null;
    if (!modeKv) {
        try {
            modeKv = globalThis.localStorage;
        }
        catch (_e) {
            modeKv = null;
        }
    }
    const growKv = ((_b = opts.party) === null || _b === void 0 ? void 0 : _b.readonly) ? null : modeKv;
    const left = growKv && ((_c = opts.save) === null || _c === void 0 ? void 0 : _c.id) ? makeUnfinished(growKv, opts.save.id) : null;
    let coins = (() => { try {
        return (modeKv === null || modeKv === void 0 ? void 0 : modeKv.getItem(COINS_KEY)) !== '0';
    }
    catch (_a) {
        return true;
    } })();
    const slot = (id) => (coins || wide() ? slotOf(id) : id);
    const tabIcon = (id) => { const x = icon(id, 'tab-ic'); x.dataset.icon = id; return x; };
    for (const t of TABS) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'tab';
        b.dataset.tab = t.id;
        const lbl = document.createElement('span');
        lbl.className = 'tab-n';
        b.append(tabIcon(t.icon), lbl);
        if (FLIPS[t.id])
            face[t.id] = slotOf(tab) === t.id ? tab : t.id;
        showFace(b, t.id);
        b.addEventListener('click', () => {
            if (wide()) {
                if (slot(tab) !== t.id) {
                    tab = t.id;
                    drawer.hide();
                    draw();
                }
                else if (t.id === 'fight')
                    toggleFight(ctx);
                return;
            }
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
        (b.querySelector('.tab-ic')).replaceWith(tabIcon(t.icon));
        (b.querySelector('.tab-n')).textContent = t.n;
        const other = !b.classList.contains('is-coin') ? '' : FLIPS[b.dataset.tab || ''] === id ? b.dataset.tab : FLIPS[b.dataset.tab || ''];
        const on = TABS.find((x) => x.id === other);
        if (on)
            (b.querySelector('.tab-n')).dataset.alt = on.n;
        b.setAttribute('aria-label', on ? `${t.n}. Нажмите ещё раз, чтобы перевернуть на «${on.n}»` : t.n);
        if (had)
            bar2.side(b);
        if (had)
            requestAnimationFrame(() => refit());
    }
    function flipTab(b, slot) {
        const to = face[slot] === slot ? FLIPS[slot] : slot;
        const target = TABS.find((x) => x.id === to);
        if (!target)
            return;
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
        const P = 'perspective(120px)';
        const up = flipBody(b).animate([
            { transform: `${P} translateY(0) rotateY(0deg)`, filter: 'brightness(1)' },
            { transform: `${P} translateY(-7px) rotateY(${90 * dir}deg)`, filter: 'brightness(.74)' },
        ], { duration: 120, easing: 'cubic-bezier(.25, .55, .55, 1)' });
        flipRev(b, 0, 90 * dir, 120);
        up.onfinish = () => {
            showFace(b, to);
            flipRev(b, -90 * dir, 0, 150);
            const down = flipBody(b).animate([
                { transform: `${P} translateY(-7px) rotateY(${-90 * dir}deg)`, filter: 'brightness(.74)', offset: 0 },
                { transform: `${P} translateY(0) rotateY(${9 * dir}deg)`, filter: 'brightness(1.04)', offset: .62, easing: 'cubic-bezier(.3, 1.4, .6, 1)' },
                { transform: `${P} translateY(0) rotateY(0deg)`, filter: 'brightness(1)', offset: 1 },
            ], { duration: 230, easing: 'cubic-bezier(.5, 0, .9, .6)' });
            down.onfinish = down.oncancel = () => { delete b.dataset.flip; };
        };
        up.oncancel = () => { delete b.dataset.flip; showFace(b, to); };
    }
    const tabOrder = mountTabOrder(app, bar, { ids: TABS.map((t) => t.id), kv: (_d = opts.party) === null || _d === void 0 ? void 0 : _d.kv, moved: () => bar2.edge(), still: () => wide() === 'land' || wide() === 'desk' });
    const bar2 = mountBar2(app, bar, { other: (b) => {
            const id = b.dataset.tab || '';
            if (!coins || wide() || !FLIPS[id])
                return null;
            const t = TABS.find((x) => x.id === (b.dataset.face === id ? FLIPS[id] : id));
            return t ? { n: t.n, icon: t.icon } : null;
        } });
    const refit = fitLabels(bar, '.tab-n', '--tab-fit', (n) => {
        const t = (n.parentElement);
        return t.hidden ? Infinity : t.clientWidth - 4;
    });
    let learnNames = () => { };
    const know = () => {
        const was = rules;
        rules = tableOf(opts.rules, j.hero);
        if (was !== rules)
            learnNames();
        return derive(j.hero, rules);
    };
    let sheet = know();
    let steps = [];
    let told = 0;
    const ui = {};
    const advAuto = (v) => {
        if (adv === v)
            return;
        adv = v;
        modeRefresh(document);
    };
    const advSweep = () => { if (adv && !advNow())
        advAuto(0); };
    const advBack = (v) => { if (advAt !== 'side')
        advAt = 'back'; advAuto(v); };
    const advSeat = () => {
        if (adv && advAt !== 'side')
            advAt = drawer.page;
        advSweep();
    };
    function peekFrom(from, cmds, on) {
        let jj = from;
        const now = Date.now();
        for (const c of cmds.slice(0, -1)) {
            const r = play(jj, c, rules, { now });
            if (r.no)
                return { no: r.no };
            jj = r.journal;
        }
        const base = jj;
        for (const p of on.flatMap((x) => x.pre || [])) {
            const r = play(jj, p, rules, { now });
            if (r.no)
                return { no: r.no };
            jj = r.journal;
        }
        const last = cmds[cmds.length - 1];
        const r = play(jj, withOn(last, on), rules, { now });
        if (r.no)
            return { no: r.no };
        const kinds = (r.events || []).filter((e) => e.t === 'roll').map((e) => e.kind);
        const spec = rollQuery(last, derive(r.journal.hero, rules), kinds, rules) ? { cmd: last, base, on, rolled: kinds } : null;
        return { events: r.events || [], spec };
    }
    const ctx = {
        get sheet() { return sheet; },
        get hero() { return j.hero; },
        get rules() { return rules; },
        get unfinished() { var _a; return (roll2 === null || roll2 === void 0 ? void 0 : roll2.isOpen) ? 'roll' : ctx.levelBegun() ? 'level' : ((_a = j.hero.state) === null || _a === void 0 ? void 0 : _a.surge) ? 'surge' : undefined; },
        get adv() { return advNow(); },
        advSweep,
        drawer,
        setAdv(v, from) { adv = v; advAt = from || drawer.page; draw(); },
        play(cmd, onRedo) {
            var _a, _b, _c, _d, _e, _f, _g;
            const before = j;
            const stepsBefore = steps;
            const same = !!memo && !noMemo;
            const flowEl = useFlowNow();
            const card = drawer.open && !(roll2 === null || roll2 === void 0 ? void 0 : roll2.isOpen) ? drawer.spec : null;
            const cont = (roll2 === null || roll2 === void 0 ? void 0 : roll2.isOpen) && sess ? sess : null;
            const adv0 = advNow();
            const ord0 = cont ? cont.ord : new Map();
            const now = Date.now();
            let r = noMemo ? (opts.dice ? playFeed(j, cmd, [], now, undefined, 1) : play(j, cmd, rules, { now })) : playKnown(j, cmd, factsJoin(memo, cont === null || cont === void 0 ? void 0 : cont.facts), ord0, now);
            if (cmd.t === 'undo' && !r.no) {
                const up = party.post.catchUp(r.journal), num = before.num || 0;
                const last = !up.no && num > (r.journal.num || 0) && told !== num;
                if (last)
                    told = num;
                r = last ? { ...r, journal: before, events: [], no: { code: 'party-last', go: 'party', n: PARTY_LAST } } : up.no ? { ...r, journal: before, events: [], no: up.no } : { ...r, journal: up.journal };
            }
            if (!r.no) {
                if (flowEl && USE_CMDS.has(cmd.t) && (useRun === null || useRun === void 0 ? void 0 : useRun.flow) !== flowEl) {
                    useRun = { flow: flowEl, base: before, steps: stepsBefore, adv0, cmd };
                    useSee.disconnect();
                    useSee.observe(flowEl, { attributes: true, attributeFilter: ['data-pend'] });
                }
                if (useRun && ((_b = (_a = r.out) === null || _a === void 0 ? void 0 : _a.cast) === null || _b === void 0 ? void 0 : _b.slot) !== undefined)
                    useRun.slot = r.out.cast.slot;
                if (hasDice(r.events))
                    diceN++;
                if (MOVES_ON.test(cmd.t))
                    memo = null;
                const leave = card ? leaveAfter(cmd, r, hasDice(r.events), card, holdWhy) : 'окна нет';
                if (leave === LEAVE) {
                    if (hasDice(r.events))
                        usedCard = true;
                    else
                        closeUsed();
                }
                j = r.journal;
                if (cmd.t === 'undo')
                    steps = steps.slice(0, Math.max(0, steps.length - (before.past.length - j.past.length)));
                else if (r.step)
                    steps = [...steps, cmd].slice(-j.past.length);
                const sheetWas = sheet;
                sheet = know();
                live.did(cmd, hasDice(r.events));
                const rode = rider(cmd, hasDice(r.events), rules);
                if (rode)
                    live.did(rode);
                glass.take(j.hero, cmd.t === 'undo');
                panelLive.take({ hero: before.hero, sheet: sheetWas }, { hero: j.hero, sheet }, rode || cmd, !rode && hasDice(r.events));
                pipsLive(app, cmd);
                if (((_d = (_c = r.out) === null || _c === void 0 ? void 0 : _c.cast) === null || _d === void 0 ? void 0 : _d.surgeAsk) && (surgeWay() !== 'self' || ((_f = (_e = j.hero.state) === null || _e === void 0 ? void 0 : _e.surge) === null || _f === void 0 ? void 0 : _f.auto))) {
                    const k = castKey(cmd);
                    surgeOf = { k, n: steps.filter((c) => castKey(c) === k).length };
                    setTimeout(surgeWatch, 420);
                }
                magic === null || magic === void 0 ? void 0 : magic.refresh();
                const win = rollWin();
                if (cmd.t !== 'undo' && win.again(r.events || [], cmd)) {
                    if (pending)
                        pending.after = j;
                    if (sess)
                        sess.ord = factsPut(sess, r.events, sess.ord, true).ord;
                    const moved = resultMoved(pending === null || pending === void 0 ? void 0 : pending.r, r);
                    if (moved && pending)
                        pending.r = moved;
                    (_g = pending === null || pending === void 0 ? void 0 : pending.onRedo) === null || _g === void 0 ? void 0 : _g.call(pending, moved || { ...r, events: (r.events || []).filter((e) => e.t !== 'roll' || e.re) });
                }
                else if (cmd.t !== 'undo') {
                    const kinds = (r.events || []).filter((e) => e.t === 'roll').map((e) => e.kind);
                    const spec = rollQuery(cmd, sheet, kinds, rules) && rolled(cmd, r.events || []) ? { cmd, base: before, steps: stepsBefore, after: j, on: [], onRedo, rolled: kinds, ord0 } : null;
                    pending = { base: before, steps: stepsBefore, after: j, onRedo, ord0, made: [], adv0, r };
                    if (hasDice(r.events) && !win.isOpen)
                        sess = { base: before, steps: stepsBefore, onRedo, facts: new Map(), ord: new Map(), ids: new Map(), adv0 };
                    if (adv && (cmd.adv !== undefined || cmd.near) && (r.events || []).some((e) => { var _a; return e.t === 'roll' && !e.re && ((_a = e.dice) === null || _a === void 0 ? void 0 : _a.some((d) => d.d === 20)); }))
                        advAuto(0);
                    if (hasDice(r.events) && sess) {
                        const put = factsPut(sess, r.events, ord0, true);
                        sess.ord = put.ord;
                        pending.made = put.made;
                    }
                    win.show(r.events || [], spec, cancelRoll, same && hasDice(r.events), flowEl && (useRun === null || useRun === void 0 ? void 0 : useRun.flow) === flowEl && hasDice(r.events) ? useSpecOf(flowEl) : undefined);
                    moreByDefault(r.events || []);
                }
                keep();
                app.dispatchEvent(new CustomEvent('app-played', { detail: { cmd, leave } }));
            }
            else {
                noN++;
                app.dispatchEvent(new CustomEvent('app-refused', { bubbles: true, detail: { cmd, no: r.no } }));
            }
            return r;
        },
        stay(why, fn) {
            const was = holdWhy;
            holdWhy = why;
            try {
                return fn();
            }
            finally {
                holdWhy = was;
            }
        },
        leave: () => leaveAll(),
        peek(cmds, on = []) {
            var _a;
            const r = peekFrom(j, cmds, on);
            if (!r.no)
                return r;
            const st = j.hero.state;
            if (!(st === null || st === void 0 ? void 0 : st.turn) && !((_a = st === null || st === void 0 ? void 0 : st.sum) === null || _a === void 0 ? void 0 : _a.length))
                return r;
            const calm = { ...j, hero: { ...j.hero, state: { ...st, turn: undefined, ...(st.sum ? { sum: st.sum.map((x) => ({ ...x, used: undefined })) } : {}) } } };
            const free = peekFrom(calm, cmds, on);
            return free.no && !free.no.need ? r : free;
        },
        throwFrom(from, on, k, fire) {
            const w = rollWin();
            const sec = from.closest('.drawer, .r3-card');
            w.arm(sec ? { node: (sec.cloneNode(true)), rect: sec.getBoundingClientRect() } : null);
            fire();
            w.fire(on, k);
        },
        throwAll: () => rollWin().together(),
        useFlow(flow, info) { useInfo.set(flow, info); flow.dataset.useFlow = '1'; useLast = flow; },
        useDock: () => (roll2 === null || roll2 === void 0 ? void 0 : roll2.useDock()) || null,
        useOn: () => !((globalThis).APP_TRAY_OFF),
        useClose() {
            if (!(roll2 === null || roll2 === void 0 ? void 0 : roll2.useFlow))
                return;
            memo = null;
            roll2.endUse();
            useDone();
        },
        trayAsk: (list) => rollWin().ask(list),
        trayNames: (map) => { if (roll2 === null || roll2 === void 0 ? void 0 : roll2.isOpen)
            roll2.names(map); },
        trayTotal: (o) => { if (roll2 === null || roll2 === void 0 ? void 0 : roll2.isOpen)
            roll2.total(o); },
        trayFlat: (v, mean, e) => !!(roll2 === null || roll2 === void 0 ? void 0 : roll2.isOpen) && roll2.flat(v, mean, e),
        trayMean: (text) => { if (roll2 === null || roll2 === void 0 ? void 0 : roll2.isOpen)
            roll2.mean(text); },
        trayMore: (roll, t, stay) => rollWin().more(roll, typeof t === 'function' ? t : () => afterItems(ctx, roll, t), stay),
        redraw: () => draw(),
        go(id) { if (wide())
            id = slotOf(id); if (TABS.some((t) => t.id === id)) {
            tab = id;
            drawer.hide();
            draw();
        } },
        ui,
        get lastCmd() { return j.past.length && steps.length ? steps[steps.length - 1] : null; },
        get canUndo() { return j.past.length > 0; },
        grow: (o) => pathSheet(ctx, '', o),
        level: (from = null, n = 0, cls, redo) => levelNow().open(from, n, cls, redo),
        raise: opts.raise,
        levelUndone: () => levelNow().undone(),
        levelBegun: () => { var _a; return !!(level === null || level === void 0 ? void 0 : level.begun()) || levelBegun(growKv, (_a = opts.save) === null || _a === void 0 ? void 0 : _a.id, j.hero, rules); },
        openMagic: () => { if (wide() === 'desk')
            magicNow().find('spells');
        else if (wide())
            ctx.go('magic');
        else if (opts.right === 'party')
            ctx.go('fight');
        else
            magic.open(); },
        save: opts.save,
        learn: opts.learn,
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
    learnNames = () => { bindDesc(ctx); };
    learnNames();
    mountRefuse(app, ctx);
    app.addEventListener('click', (e) => {
        const t = e.target instanceof Element ? (e.target.closest('[data-tip], [data-desc]')) : null;
        if (!t || t.closest('.drawer-layer'))
            return;
        if (!t.closest('.card-hint') && wordHint(ctx, app, t))
            return;
        if (t.dataset.tip)
            tipSheet(ctx, t.dataset.tip);
        else if (t.dataset.desc)
            descSheet(ctx, t.dataset.desc);
    });
    const side = mountSide(app, ctx);
    app.dataset.side = '1';
    (ctx).openSide = () => side.open();
    const party = mountParty(app, ctx, opts.party, {
        journal: () => j,
        busy: () => !!(roll2 === null || roll2 === void 0 ? void 0 : roll2.isOpen) || finger || typing() || borning(),
        touched,
        play: (e) => live.play(e),
        waits: () => owed,
        adopt(j2, cmds, deal) {
            const before = { hero: j.hero, sheet };
            j = j2;
            sheet = know();
            if (!app.isConnected)
                return;
            for (const cmd of cmds) {
                live.did(cmd);
                panelLive.take(before, { hero: j.hero, sheet }, cmd, false);
            }
            const way = deal && moveCmd(ctx, deal);
            if (way)
                live.did(way);
            party.touch();
            magic === null || magic === void 0 ? void 0 : magic.refresh();
            draw();
        },
    });
    const caught = (base) => {
        const up = party.post.catchUp(base);
        return up.no ? j : up.journal;
    };
    ctx.partyHides = () => party.shows;
    ctx.partySee = (ch) => {
        j = seeSet(j, ch);
        for (const x of ([useRun, pending, sess]))
            if (x)
                for (const k of ['base', 'after'])
                    if (x[k])
                        x[k] = seeSet(x[k], ch);
        keep();
    };
    ctx.partyHand = () => party.hand();
    ctx.partyWhole = () => { var _a; return !!((_a = party.party) === null || _a === void 0 ? void 0 : _a.whole); };
    ctx.partyMates = () => party.mates();
    ctx.partyTab = (pane, next) => party.mountTab(pane, next);
    let magic2 = null;
    const magicNow = () => (magic2 || (magic2 = mountMagic2(app, ctx)));
    const magic = {
        open: () => magicNow().open(),
        close: () => magic2 === null || magic2 === void 0 ? void 0 : magic2.close(),
        get isOpen() { return !!(magic2 === null || magic2 === void 0 ? void 0 : magic2.isOpen); },
        get panel() { return magicNow().panel; },
        get dim() { return magicNow().dim; },
        prep: () => magicNow().prep(),
        unprep: () => magicNow().unprep(),
        refresh: () => magic2 === null || magic2 === void 0 ? void 0 : magic2.refresh(),
    };
    (ctx).magicTab = (pane) => {
        let host = pane;
        if (!pane.matches('.w-magic')) {
            host = document.createElement('div');
            host.className = 'w-magic';
            pane.append(host);
        }
        magicNow().dock(host);
    };
    let level = null;
    const levelNow = () => { var _a; return (level || (level = mountLevel(app, ctx, opts.raise ? { kv: opts.raise.kv, id: 'new' } : { kv: growKv, id: (_a = opts.save) === null || _a === void 0 ? void 0 : _a.id }))); };
    mountSwipe(app, { get left() { return wide() ? undefined : side; }, get right() { return wide() ? undefined : opts.right === 'party' ? party : magic; }, drawer: { get open() { return drawer.open || !!(level === null || level === void 0 ? void 0 : level.isOpen); } } });
    const shownTab = (t, inFight) => {
        var _a, _b, _c, _d;
        return (!t.archived || !!opts.archive) && (inFight || !t.fight) && (!t.wide || (!!wide() && wide() !== 'desk'))
            && (!t.sum || ((_c = (_b = (_a = j.hero.state) === null || _a === void 0 ? void 0 : _a.sum) === null || _b === void 0 ? void 0 : _b.length) !== null && _c !== void 0 ? _c : 0) > 0 || (((_d = ctx.sheet) === null || _d === void 0 ? void 0 : _d.acts) || []).some((a) => a.id === 'drake-companion'));
    };
    function tabNow() {
        var _a;
        const inFight = !!((_a = j.hero.state) === null || _a === void 0 ? void 0 : _a.turn);
        const t = TABS.find((x) => x.id === tab);
        return t && shownTab(t, inFight) ? tab : 'fight';
    }
    const free = () => !(roll2 === null || roll2 === void 0 ? void 0 : roll2.isOpen) && !covered(app);
    const over = turnOver(pane, free);
    warmPics();
    learnKin(rules);
    const live = mountLive(app, { free, rules: () => rules, effects: EFFECTS });
    const glass = mountGlass(app);
    const prepare = mountPrepare(app, free);
    const panelLive = mountPanelLive(app, {
        rules: () => rules, wide: () => !!wide(),
        panels: () => [side, magic].filter((x) => x.isOpen).map((x) => x.panel),
        busy: () => !!(roll2 === null || roll2 === void 0 ? void 0 : roll2.isOpen) || !!app.querySelector('.drawer-layer:not([hidden]), .party-layer:not([hidden]), .app-notice'),
        big: (a, b, cmd, host) => {
            var _a, _b, _c, _d;
            const e = host !== side.panel && EFFECTS.find((x) => !x.undo && !!x.when({ a: { ...a, tab: tabNow() }, b: { ...b, tab: tabNow() }, cmds: [cmd, ...soaked(cmd, rules)], app, rules }));
            const gave = !!e && ((!!PART_WAYS[cmd.spell || cmd.act] && ['body.temp', 'body.heal'].includes(e.id)) || (e.id === 'body.hurt' && bleeds(cmd, rules)));
            const aside = !!wide() && !!cmd.spell && ((_b = (_a = b.hero.state) === null || _a === void 0 ? void 0 : _a.conc) === null || _b === void 0 ? void 0 : _b.id) === cmd.spell;
            const turns = ((_c = a.sheet.look) === null || _c === void 0 ? void 0 : _c.key) !== ((_d = b.sheet.look) === null || _d === void 0 ? void 0 : _d.key);
            if (!e || ((['ties.focus', 'tile.deed', 'events.soul', 'fate.light'].includes(e.id) || gave) && !(tabNow() === 'fight' && turns && !aside)))
                return '';
            return wide() || turns || e.look ? 'sheet' : 'both';
        },
    });
    let lookShown;
    let turnOwed = false;
    const payTurn = () => { if (turnOwed)
        requestAnimationFrame(() => { if (turnOwed && !useRun)
            draw(); }); };
    const pages = mountWide(app, ctx, { pane, bar, side, magic, tabs: TABS, tabBtns, tabOf: () => tab, setTab: (id) => { tab = id; draw(); }, redraw: () => { draw(); refit(); } });
    let shownSet = '';
    function draw() {
        var _a, _b;
        sheet = know();
        glass.take(j.hero);
        prepare(j.hero, sheet);
        if (hush) {
            late = true;
            return;
        }
        late = false;
        const look = ((_a = sheet.look) === null || _a === void 0 ? void 0 : _a.key) || '';
        const fx = live.take({ hero: j.hero, sheet, tab: tabNow() }, panelLive.owns && !panelLive.shares);
        turnOwed = !!useRun && !!(roll2 === null || roll2 === void 0 ? void 0 : roll2.isOpen) && lookShown !== undefined && lookShown !== look;
        const turn = lookShown !== undefined && lookShown !== look && !turnOwed && !(fx === null || fx === void 0 ? void 0 : fx.look) && !(wide() && panelLive.holds) ? over.take(look ? 1 : -1) : null;
        if (!turn)
            over.settle();
        if (!turnOwed)
            lookShown = look;
        const own = ['char', 'talk', 'fight', 'field', 'summon', 'bag', 'gear', 'party', 'magic'].includes(tabNow());
        if (own)
            head.replaceChildren();
        else {
            drawHead(head, j.hero, sheet, rules, () => ctx.grow());
            head.append(gearBtn());
        }
        const inFight = !!((_b = j.hero.state) === null || _b === void 0 ? void 0 : _b.turn);
        const shown = (t) => shownTab(t, inFight);
        if (!shown(TABS.find((x) => x.id === tab)))
            tab = 'fight';
        if (wide())
            tab = slotOf(tab);
        else
            pages.off();
        if (wide() !== 'desk')
            magic2 === null || magic2 === void 0 ? void 0 : magic2.dock(null);
        const seen = TABS.filter(shown).map((t) => t.id).join();
        tabBtns.fight.classList.toggle('is-war', inFight);
        (tabBtns.fight.querySelector('.tab-n')).textContent = inFight ? 'В бою' : 'Бой';
        tabBtns.fight.setAttribute('aria-label', inFight ? 'Бой идёт: нажмите, чтобы закончить' : (tab === 'fight' ? 'Бой: нажмите, чтобы начать' : 'Бой'));
        for (const t of TABS) {
            const b = tabBtns[t.id];
            if (!b)
                continue;
            b.hidden = !shown(t) || ((coins || !!wide()) && !!t.back);
            b.classList.toggle('is-coin', coins && !wide() && !!FLIPS[t.id]);
            const on = slot(tab) === t.id;
            b.classList.toggle('is-on', on);
            b.setAttribute('aria-current', on ? 'page' : 'false');
            if (!coins || wide()) {
                if (!b.dataset.flip)
                    showFace(b, t.id);
            }
            else if (FLIPS[t.id]) {
                if (on)
                    face[t.id] = tab;
                if (!b.dataset.flip)
                    showFace(b, face[t.id]);
                const lbl = (b.querySelector('.tab-n'));
                const alt = (TABS.find((x) => x.id === (b.dataset.face === t.id ? FLIPS[t.id] : t.id)) || t).n;
                lbl.dataset.alt = alt;
                b.setAttribute('aria-label', `${lbl.textContent}. Нажмите ещё раз, чтобы перевернуть на «${alt}»`);
            }
        }
        bar2.paint();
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
        if (wide())
            pages.draw(t);
        else {
            if (t.top)
                pane.append((t.head || heroTop)(ctx, t.top(ctx)));
            if (t.mount)
                t.mount(pane, ctx);
            else
                drawSoon(pane, t.n);
        }
        if (turn || ((fx === null || fx === void 0 ? void 0 : fx.look) && !turnOwed)) {
            drawer.hide();
            side.close();
            magic.close();
            party.close();
            turn === null || turn === void 0 ? void 0 : turn();
        }
        level === null || level === void 0 ? void 0 : level.refresh();
        fx === null || fx === void 0 ? void 0 : fx.after();
        drawer.relight();
        party.eyes();
    }
    let pending = null;
    let memo = null;
    let noMemo = false;
    let sess = null;
    const hasDice = (events) => (events || []).some((e) => { var _a; return e.t === 'roll' && ((_a = e.dice) === null || _a === void 0 ? void 0 : _a.length); });
    const tosser = (from = 0) => {
        const n = {};
        return (sides) => {
            var _a, _b;
            n[sides] = ((_a = n[sides]) !== null && _a !== void 0 ? _a : from - 1) + 1;
            const row = (_b = opts.dice) === null || _b === void 0 ? void 0 : _b[sides];
            return row ? row[Math.min(n[sides], row.length - 1)] : 1 + uniform(sides);
        };
    };
    const playFeed = (jj, cmd, feed, now, took, from = 0) => {
        const line = Array.isArray(feed) ? [...feed] : null;
        const q = new Map(Array.isArray(feed) ? [] : Object.entries(feed).map(([d, v]) => [Number(d), [...v]]));
        if (took)
            took.length = 0;
        const toss = tosser(from);
        return play(jj, cmd, rules, {
            now,
            src: (n) => {
                var _a, _b, _c;
                if (!n)
                    return cryptoSource();
                const f = line ? (((_a = line[0]) === null || _a === void 0 ? void 0 : _a.d) === n ? (_b = line.shift()) === null || _b === void 0 ? void 0 : _b.v : undefined) : (_c = q.get(n)) === null || _c === void 0 ? void 0 : _c.shift();
                const own = toss(n), v = f !== null && f !== void 0 ? f : own;
                took === null || took === void 0 ? void 0 : took.push({ d: n, v });
                return v - 1;
            },
        });
    };
    const rollKey = (e) => { var _a; return `${e.kind || ''}|${e.of || ''}|${((_a = rules.spells.get(e.of)) === null || _a === void 0 ? void 0 : _a.hook) === 'chaos-bolt' ? '' : (e.tags || []).join(',')}`; };
    const drawsOf = (e) => {
        const out = [];
        const lucky = (e.dice || []).find((x) => x.by);
        const first = lucky ? Math.min(2, e.dice.length - (e.luck ? 1 : 0)) : 0;
        for (const [i, x] of [...(e.dice || []), ...(e.plus || [])].entries()) {
            if (lucky && i === first)
                out.push({ d: 20, v: lucky.v });
            if (x === lucky) {
                out.push({ d: 20, v: x.was });
                continue;
            }
            if (!(x === null || x === void 0 ? void 0 : x.d) || !Number.isFinite(x.v))
                continue;
            if (Number.isFinite(x.was))
                out.push({ d: x.d, v: Math.abs(x.was) });
            out.push({ d: x.d, v: Math.abs(x.v) });
        }
        if (lucky && first === (e.dice || []).length + (e.plus || []).length)
            out.push({ d: 20, v: lucky.v });
        return out;
    };
    const namesOf = (events, ord0) => {
        const c = new Map();
        const seen = new Map();
        const list = [];
        for (const e of (events || []).filter((x) => { var _a; return x.t === 'roll' && ((_a = x.dice) === null || _a === void 0 ? void 0 : _a.length); })) {
            const first = seen.get(String(e.id));
            seen.set(String(e.id), e);
            if (!e.re || !first) {
                list.push(e);
                continue;
            }
            const dice = e.dice.filter((x, i) => { var _a; return x.was !== undefined && x.was !== ((_a = first.dice[i]) === null || _a === void 0 ? void 0 : _a.was); }).map((x) => ({ d: x.d, v: x.v }));
            const last = list[list.length - 1];
            if ((last === null || last === void 0 ? void 0 : last.kind) === 're')
                last.dice.push(...dice);
            else if (dice.length)
                list.push({ t: 'roll', kind: 're', id: `re:${e.id}`, dice });
        }
        return list.map((e) => {
            if (e.re)
                return { e, name: null };
            const k = rollKey(e);
            const i = (ord0.get(k) || 0) + (c.get(k) || 0);
            c.set(k, (c.get(k) || 0) + 1);
            return { e, name: `${k}|#${i}` };
        });
    };
    const factsJoin = (a, b) => {
        var _a;
        if (!(a === null || a === void 0 ? void 0 : a.size))
            return (b === null || b === void 0 ? void 0 : b.size) ? b : null;
        if (!(b === null || b === void 0 ? void 0 : b.size))
            return a;
        const m = new Map(a);
        for (const [k, v] of b) {
            const was = m.get(k);
            if (!was) {
                m.set(k, v);
                continue;
            }
            const u = { ...was };
            for (const d of Object.keys(v).map(Number))
                if (!(((_a = u[d]) === null || _a === void 0 ? void 0 : _a.length) > v[d].length))
                    u[d] = v[d];
            m.set(k, u);
        }
        return m;
    };
    const factsPut = (s, events, ord0, merge) => {
        var _a;
        var _b;
        const ord = new Map(ord0);
        const made = [];
        for (const { e, name } of namesOf(events, ord0)) {
            const nm = name || s.ids.get(String(e.id));
            if (!nm)
                continue;
            if (name) {
                s.ids.set(String(e.id), name);
                made.push(name);
                const k = rollKey(e);
                ord.set(k, (ord.get(k) || 0) + 1);
            }
            const now = {};
            for (const x of drawsOf(e))
                (now[_b = x.d] || (now[_b] = [])).push(x.v);
            const was = merge || !name ? s.facts.get(nm) : undefined;
            if (was)
                for (const d of Object.keys(was).map(Number))
                    if (!(((_a = now[d]) === null || _a === void 0 ? void 0 : _a.length) >= was[d].length))
                        now[d] = was[d];
            s.facts.set(nm, now);
        }
        return { ord, made };
    };
    function playKnown(jj, cmd, known, ord0, now, took) {
        var _a;
        if (!(known === null || known === void 0 ? void 0 : known.size))
            return playFeed(jj, cmd, [], now, took);
        const feed = [];
        let r = null;
        for (let n = 0; n < 400; n++) {
            let i = 0;
            const toss = tosser();
            r = play(jj, cmd, rules, {
                now,
                src: (sides) => {
                    if (!sides)
                        return cryptoSource();
                    let f = feed[i];
                    const own = toss(sides);
                    if (!f || f.d !== sides) {
                        feed.length = i;
                        f = feed[i] = { d: sides, v: own };
                    }
                    i++;
                    return f.v - 1;
                },
            });
            if (r.no)
                return r;
            let pos = 0;
            let fix = null;
            let lost = false;
            scan: for (const { e, name } of namesOf(r.events, ord0)) {
                if (!name) {
                    lost = true;
                    break;
                }
                const facts = known.get(name);
                const at = {};
                for (const x of drawsOf(e)) {
                    const f = feed[pos];
                    if (!f || f.d !== x.d || f.v !== x.v) {
                        lost = true;
                        break scan;
                    }
                    const want = (_a = facts === null || facts === void 0 ? void 0 : facts[x.d]) === null || _a === void 0 ? void 0 : _a[at[x.d] || 0];
                    at[x.d] = (at[x.d] || 0) + 1;
                    if (want !== undefined && want !== x.v) {
                        fix = { at: pos, d: x.d, v: want };
                        break scan;
                    }
                    pos++;
                }
            }
            if (lost) {
                const flat = {};
                for (const { name } of namesOf(r.events, ord0)) {
                    const f = name ? known.get(name) : undefined;
                    if (f)
                        for (const d of Object.keys(f).map(Number))
                            (flat[d] || (flat[d] = [])).push(...f[d]);
                }
                return playFeed(jj, cmd, flat, now, took);
            }
            if (!fix) {
                took === null || took === void 0 ? void 0 : took.splice(0, took.length, ...feed.slice(0, i));
                return r;
            }
            feed.length = fix.at;
            feed[fix.at] = { d: fix.d, v: fix.v };
        }
        return r;
    }
    const memoOf = (s) => factsJoin(memo, s.old ? new Map([...s.facts, ...s.old]) : s.facts);
    function playDie(jj, cmd, ord0, now, die) {
        var _a;
        const took = [];
        const r0 = playKnown(jj, cmd, factsJoin(memo, sess === null || sess === void 0 ? void 0 : sess.facts), ord0, now, took);
        if (r0.no)
            return r0;
        const lie = (r) => {
            const m = new Map();
            for (const e of (r.events || []).filter((x) => x.t === 'roll'))
                m.set(e.id, e.dice.map((d) => d.v));
            return [...m.values()];
        };
        const was = lie(r0);
        const with1 = (at, v) => took.map((x, n) => (n === at ? { d: x.d, v } : x));
        const only = (r) => !r.no && lie(r).every((row, ri) => row.every((v, di) => { var _a; return (ri === die.ri && di === die.di) || v === ((_a = was[ri]) === null || _a === void 0 ? void 0 : _a[di]); }));
        for (let at = took.length - 1; at >= 0; at--) {
            if (took[at].d !== die.sides || took[at].v !== die.v)
                continue;
            const other = die.v === die.sides ? die.sides - 1 : die.sides;
            const t = playFeed(jj, cmd, with1(at, other), now);
            if (!only(t) || ((_a = lie(t)[die.ri]) === null || _a === void 0 ? void 0 : _a[die.di]) !== other)
                continue;
            const line = with1(at, 1 + uniform(die.sides));
            let r = playFeed(jj, cmd, line, now);
            for (let p = at + 1; !only(r) && p <= line.length; p++)
                r = playFeed(jj, cmd, [...line.slice(0, p), { d: die.sides, v: 1 + uniform(die.sides) }, ...line.slice(p)], now);
            if (only(r))
                return r;
            break;
        }
        return { no: { code: 'none', n: 'Этот кубик перебросить нельзя' } };
    }
    function useUndo() {
        var _a, _b;
        const u = useRun;
        const s = sess;
        useRun = null;
        sess = null;
        usedCard = false;
        pending = null;
        if (u) {
            memo = s ? memoOf(s) : null;
            j = caught(u.base);
            steps = u.steps;
            sheet = know();
            advBack((_a = u.adv0) !== null && _a !== void 0 ? _a : adv);
            keep();
            magic === null || magic === void 0 ? void 0 : magic.refresh();
        }
        const undone = u ? (_b = useInfo.get(u.flow)) === null || _b === void 0 ? void 0 : _b.undone : undefined;
        if (undone) {
            draw();
            undone();
            advSeat();
            return;
        }
        drawer.hide();
        advSeat();
        draw();
    }
    function useDone() {
        useRun = null;
        noteUse();
        leaveAll();
        payTurn();
    }
    function backRoll() {
        var _a;
        const s = sess;
        sess = null;
        pending = null;
        if (!s)
            return;
        usedCard = false;
        memo = memoOf(s);
        j = caught(s.base);
        steps = s.steps;
        sheet = know();
        advBack((_a = s.adv0) !== null && _a !== void 0 ? _a : adv);
        keep();
        magic === null || magic === void 0 ? void 0 : magic.refresh();
        if (s.onRedo)
            s.onRedo({ no: { n: 'Бросок отменён' }, events: [], out: {}, cancelled: true, back: true });
        else {
            drawer.hide();
            draw();
        }
        advSeat();
    }
    function cancelRoll() {
        var _a;
        const p = pending;
        pending = null;
        if (!p || j !== p.after)
            return;
        usedCard = false;
        if (sess) {
            for (const n of p.made || [])
                sess.facts.delete(n);
            if (p.ord0)
                sess.ord = p.ord0;
        }
        j = caught(p.base);
        steps = p.steps;
        sheet = know();
        advBack((_a = p.adv0) !== null && _a !== void 0 ? _a : adv);
        keep();
        magic === null || magic === void 0 ? void 0 : magic.refresh();
        if (p.onRedo)
            p.onRedo({ no: { n: 'Бросок отменён' }, events: [], out: {}, cancelled: true });
        else {
            drawer.hide();
            draw();
        }
        advSeat();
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
        var _a;
        if (j !== spec.after)
            return { no: { n: 'Бросок уже ушёл' } };
        const was = { hero: j.hero, sheet };
        let on = spec.on;
        if (change.add)
            on = [...on, change.add];
        if (change.die)
            on = [...on, { key: 'insp-die', n: 'Вдохновение', what: '', text: '', hide: true, pre: [{ t: 'insp.set', n: 0 }] }];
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
        const did = [];
        for (const p of pre) {
            const rr = play(jj, p, rules, { now });
            if (rr.no)
                return rr;
            jj = rr.journal;
            if (rr.step)
                did.push(p);
        }
        if (change.cmd)
            spec = { ...spec, cmd: { ...spec.cmd, ...change.cmd } };
        const cmd2 = withOn(spec.cmd, on);
        if (adv !== undefined) {
            if (adv)
                cmd2.adv = adv;
            else
                delete cmd2.adv;
        }
        const ord0 = spec.ord0 || new Map();
        const r = change.die ? playDie(jj, cmd2, ord0, now, change.die) : playKnown(jj, cmd2, kept ? factsJoin(memo, sess === null || sess === void 0 ? void 0 : sess.facts) : memo, ord0, now);
        if (r.no)
            return r;
        if (sess) {
            if (change.die)
                sess.old = new Map(sess.facts);
            if (!kept)
                for (const n of (pending === null || pending === void 0 ? void 0 : pending.made) || [])
                    sess.facts.delete(n);
            const put = factsPut(sess, r.events, ord0, !!kept && !change.die);
            sess.ord = put.ord;
            if (pending)
                pending.made = put.made;
        }
        j = r.journal;
        steps = [...spec.steps, ...did, ...(r.step ? [cmd2] : [])].slice(-j.past.length);
        sheet = know();
        const own = addedTo(change.add, spec);
        if (own) {
            live.did(own);
            panelLive.take(was, { hero: j.hero, sheet }, own, false);
        }
        magic === null || magic === void 0 ? void 0 : magic.refresh();
        if (pending) {
            pending.after = j;
            pending.r = r;
        }
        rollWin().show(r.events || [], { ...spec, on, adv, after: j, redo: true }, undefined, !!memo);
        keep();
        moreByDefault(r.events || []);
        if (spec.onRedo)
            spec.onRedo(r);
        else
            draw();
        return r;
    }
    const calm = () => !borning() && !(roll2 === null || roll2 === void 0 ? void 0 : roll2.isOpen) && !hush && !touched() && !typing() && !useRun && !surgeOf && !(level === null || level === void 0 ? void 0 : level.isOpen) && !cardWaits();
    function askLeft(x) {
        const ask = document.createElement('div');
        ask.className = 'app-notice is-mid is-on';
        const back = () => {
            ask.remove();
            memo = new Map(x.facts);
            j = caught(x.base);
            steps = [];
            sheet = know();
            advBack(x.adv);
            keep();
            magic.refresh();
            draw();
        };
        ask.append(quitCard(`Приложение закрылось, пока шло «${x.n}». Что сделать?`, ['Продолжить', 'Откроется с начала, но кубики, что уже выпали, лягут теми же числами'], {
            stay: () => { back(); openCmd(ctx, x.cmd); advSeat(); },
            undo: () => { back(); advSeat(); },
            drop: () => { ask.remove(); left === null || left === void 0 ? void 0 : left.clear(); },
        }));
        app.append(ask);
    }
    function swap(j2, beside) {
        if (j2.hero === j.hero)
            return;
        j = j2;
        steps = [];
        pending = null;
        memo = null;
        sess = null;
        useRun = null;
        if (!beside)
            left === null || left === void 0 ? void 0 : left.clear();
        usedCard = false;
        sheet = know();
        if (!app.isConnected)
            return;
        party.touch();
        magic.refresh();
        draw();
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
    if (opts.born)
        live.play(born);
    party.ready();
    const was = opts.was && (left === null || left === void 0 ? void 0 : left.read(opts.was));
    if (was)
        askLeft(was);
    return { redraw: draw, born: () => live.play(born), side, party, magic, tabOrder, ctx, get journal() { return j; }, get tab() { return tab; }, calm, swap };
}
function drawHead(head, hero, sheet, rules, onLevel) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
    head.replaceChildren();
    const mono = document.createElement('div');
    mono.className = 'mono';
    mono.textContent = (((_a = hero.who) === null || _a === void 0 ? void 0 : _a.name) || '?').trim().charAt(0).toUpperCase();
    const txt = document.createElement('button');
    txt.type = 'button';
    txt.className = 'who';
    txt.setAttribute('aria-label', `${((_b = hero.who) === null || _b === void 0 ? void 0 : _b.name) || 'Герой'}, ${sheet.lvl} уровень: открыть «Путь героя»`);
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
    line2.append(lvl, ' · ' + parts.join(' · '));
    txt.append(name, line2);
    head.append(mono, txt);
}
function drawSoon(pane, n) {
    const box = document.createElement('div');
    box.className = 'soon';
    box.textContent = `${n}: эту вкладку делаем следующей.`;
    pane.append(box);
}
