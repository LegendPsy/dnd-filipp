// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/sheet.js
import { skinClass } from './skin.js';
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
import { mountTray } from './tray.js';
import { boostModel, rollQuery, yesOf, afterItems, AFTER_EVENT } from './tray-boost.js';
import { historySheet } from './history.js';
import { enablePress } from './press.js';
import { mountCharacter } from './tabs/character.js';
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
    { id: 'char', n: 'Персонаж', icon: 'tab-char', mount: mountCharacter, top: helpTop('char') },
    { id: 'talk', n: 'Отыгрыш', icon: 'tab-talk', mount: mountTalk, calm: true, top: helpTop('talk') },
    { id: 'fight', n: 'Бой', icon: 'tab-fight', mount: mountFight, top: fightTop },
    { id: 'field', n: 'Поле боя', icon: 'tab-field', mount: mountField, fight: true, archived: true },
    { id: 'bag', n: 'Предметы', icon: 'tab-bag', mount: mountBag, top: helpTop('bag') },
    { id: 'summon', n: 'Призванные', icon: 'tab-summon', mount: mountSummon, sum: true, top: helpTop('summon') },
    { id: 'gear', n: 'Экипировка', icon: 'tab-gear', mount: mountGear, top: helpTop('gear') },
    { id: 'party', n: 'Партия', icon: 'tab-party', mount: (pane, ctx) => ctx.partyTab(pane), top: helpTop('party') },
];
export function mountSheet(root, opts) {
    var _a, _b;
    enablePress(document);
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
    const tray = mountTray(app, {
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
    });
    const tabBtns = {};
    for (const t of TABS) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'tab';
        b.dataset.tab = t.id;
        b.setAttribute('aria-label', t.n);
        const lbl = document.createElement('span');
        lbl.className = 'tab-n';
        lbl.textContent = t.n;
        b.append(icon(t.icon, 'tab-ic'), lbl);
        b.addEventListener('click', () => {
            if (tab !== t.id) {
                tab = t.id;
                draw();
                return;
            }
            if (t.id === 'fight')
                toggleFight(ctx);
        });
        tabBtns[t.id] = b;
        bar.append(b);
    }
    const tabOrder = mountTabOrder(app, bar, { ids: TABS.map((t) => t.id), kv: (_a = opts.party) === null || _a === void 0 ? void 0 : _a.kv });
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
                if (cmd.t !== 'undo' && tray.again(r.events || [])) {
                    if (pending)
                        pending.after = j;
                    sessAdd(r.events);
                    (_b = pending === null || pending === void 0 ? void 0 : pending.onRedo) === null || _b === void 0 ? void 0 : _b.call(pending, { ...r, events: (r.events || []).filter((e) => e.t !== 'roll' || e.re) });
                }
                else if (cmd.t !== 'undo') {
                    const spec = rollQuery(cmd, sheet) ? { cmd, base: before, steps: stepsBefore, after: j, on: [], onRedo } : null;
                    pending = { base: before, steps: stepsBefore, after: j, onRedo };
                    if (hasDice(r.events) && !tray.isOpen)
                        sess = { base: before, steps: stepsBefore, onRedo, rolls: new Map() };
                    if (hasDice(r.events))
                        sessAdd(r.events);
                    tray.show(r.events || [], spec, cancelRoll, same && hasDice(r.events));
                    moreByDefault(r.events || []);
                }
                app.dispatchEvent(new CustomEvent('app-played', { detail: { cmd } }));
            }
            else {
                app.dispatchEvent(new CustomEvent('app-refused', { bubbles: true, detail: { cmd, no: r.no } }));
            }
            return r;
        },
        trayAsk: (list) => tray.ask(list),
        trayMore: (roll, t, stay) => tray.more(roll, typeof t === 'function' ? t : () => afterItems(ctx, roll, t), stay),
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
        home: () => (opts.onHome ? opts.onHome() : location.assign(new URL('../../', import.meta.url).href)),
    };
    drawer.bind(ctx);
    bindDesc(ctx);
    mountRefuse(app, ctx);
    app.addEventListener('click', (e) => {
        const t = e.target instanceof Element ? (e.target.closest('[data-tip], [data-desc]')) : null;
        if (!t || t.closest('.drawer-layer'))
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
    const magic = mountMagic(app, ctx, { kv: (_b = opts.party) === null || _b === void 0 ? void 0 : _b.kv });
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
            tabBtns[t.id].hidden = !shown(t);
            tabBtns[t.id].classList.toggle('is-on', t.id === tab);
            tabBtns[t.id].setAttribute('aria-current', t.id === tab ? 'page' : 'false');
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
    const srcOf = () => {
        if (!memo || noMemo)
            return undefined;
        const q = new Map(Object.entries(memo).map(([d, v]) => [Number(d), [...v]]));
        return (n) => {
            const a = n ? q.get(n) : undefined;
            return (a === null || a === void 0 ? void 0 : a.length) ? (a.shift()) - 1 : cryptoSource();
        };
    };
    function backRoll() {
        var _a;
        var _b, _c;
        const s = sess;
        sess = null;
        pending = null;
        if (!s)
            return;
        const m = {};
        for (const e of s.rolls.values()) {
            for (const d of [...(e.dice || []), ...(e.plus || [])]) {
                if (!(d === null || d === void 0 ? void 0 : d.d) || !Number.isFinite(d.v))
                    continue;
                if (Number.isFinite(d.was))
                    (m[_b = d.d] || (m[_b] = [])).push(Math.abs(d.was));
                (m[_c = d.d] || (m[_c] = [])).push(Math.abs(d.v));
            }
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
    function moreByDefault(events) {
        const e = events.find((x) => { var _a; return x.t === 'roll' && !x.re && ((_a = x.dice) === null || _a === void 0 ? void 0 : _a.length) && AFTER_EVENT[x.kind]; });
        if (e)
            tray.more(e.id, () => afterItems(ctx, e.id, AFTER_EVENT[e.kind]));
    }
    function redoRoll(spec, change) {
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
        const cmd2 = { ...spec.cmd, ...Object.assign({}, ...on.map((x) => x.patch || {})) };
        const adds = [...(spec.cmd.add || []), ...on.flatMap((x) => { var _a; return ((_a = x.patch) === null || _a === void 0 ? void 0 : _a.add) || []; })];
        if (adds.length)
            cmd2.add = adds;
        const yes = yesOf(on, spec.cmd);
        if (yes.length)
            cmd2.yes = yes;
        else
            delete cmd2.yes;
        if (adv !== undefined) {
            if (adv)
                cmd2.adv = adv;
            else
                delete cmd2.adv;
        }
        const r = play(jj, cmd2, rules, { now, src: srcOf() });
        if (r.no)
            return r;
        sessAdd(r.events);
        j = r.journal;
        steps = [...spec.steps, ...pre, cmd2].slice(-j.past.length);
        sheet = derive(j.hero, rules);
        (_b = opts.onStep) === null || _b === void 0 ? void 0 : _b.call(opts, j);
        party === null || party === void 0 ? void 0 : party.touch();
        magic === null || magic === void 0 ? void 0 : magic.refresh();
        if (pending)
            pending.after = j;
        tray.show(r.events || [], { ...spec, on, adv, after: j, redo: true }, undefined, !!memo);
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
