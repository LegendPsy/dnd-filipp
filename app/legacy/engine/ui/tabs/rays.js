// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/rays.js
import { offers } from '../../core/offers.js';
import { el } from './parts.js';
import { deedBtn, softBtn } from '../buttons.js';
import { throwCard } from '../throw-card.js';
import { attackItems, afterItems } from '../tray-boost.js';
import { missEnds } from '../../core/life.js';
import { RAYS } from '../roll2.js';
import { markSwitch } from './mark.js';
import { useMark, logOf, rayCard, useTail, dmgEvent, afterRolls, reveal, noLine, askNeed, tellTail, foeRow, pickedFoe, otherFoe } from './fight.js';
export function raysNew(ctx, flow, base, n, ww, twin = false) {
    const W = twin ? {
        name: (k) => `Цель ${k}`, one: (k) => `по цели ${k}`, next: (k) => `цель ${k}`, aim: (k) => `Кто цель ${k}`,
        dmg: (l) => (l.length > 1 ? 'Бросить урон обеим целям' : `Бросить урон цели ${l[0] + 1}`), none: 'Мимо обеих целей.',
    } : {
        name: (k) => `Луч ${k}`, one: (k) => `луч ${k}`, next: (k) => `луч ${k}`, aim: (k) => `В кого луч ${k}`,
        dmg: (l) => (l.length > 1 ? `Бросить урон ${l.length} лучей` : `Бросить урон луча ${l[0] + 1}`), none: 'Все лучи мимо.',
    };
    const rays = [];
    let at = 0;
    let first = 0;
    let stage = 'hit';
    let dealt = 0;
    let over = false;
    let hue;
    const rollOf = (i) => { var _a; return logOf(ctx, (_a = rays[i]) === null || _a === void 0 ? void 0 : _a.id); };
    const isHit = (i) => { var _a, _b, _c; return !!((_a = rollOf(i)) === null || _a === void 0 ? void 0 : _a.crit) || (!((_b = rollOf(i)) === null || _b === void 0 ? void 0 : _b.fumble) && ((_c = rays[i]) === null || _c === void 0 ? void 0 : _c.said) === true); };
    const open = (i) => { var _a, _b; return !((_a = rollOf(i)) === null || _a === void 0 ? void 0 : _a.crit) && !((_b = rollOf(i)) === null || _b === void 0 ? void 0 : _b.fumble) && rays[i].said === undefined; };
    const items = (i) => {
        var _a;
        const x = rays[i];
        if (!x || ((_a = rollOf(i)) === null || _a === void 0 ? void 0 : _a.crit))
            return [];
        const foe = x.foe ? { foe: x.foe } : {};
        const name = (l) => l.map((it) => ({ ...it, key: `${it.key}@${i}` }));
        if (x.miss === 'yes')
            return name(missItems(i));
        if (x.said !== undefined)
            return [];
        const re = rays.length - first > 1 && x.miss !== 'done' ? missItems(i).filter((it) => { var _a; return ((_a = it.cmd) === null || _a === void 0 ? void 0 : _a.t) === 'reroll'; }) : [];
        return name([...attackItems(ctx, { t: 'attack', with: base.with, roll: x.id, ...foe }), ...re]);
    };
    const missItems = (i) => afterItems(ctx, rays[i].id, 'miss', { with: base.with, ...(rays[i].foe ? { foe: rays[i].foe } : {}) });
    const R = {
        n, twin, one: (i) => W.one(i + 1), cur: 0, sel: null, word: ctx.adv || 0, dead: false,
        name: (k) => W.name(first + k + 1),
        items: (k) => items(first + k),
        any: () => rays.slice(first).some((_, k) => items(first + k).length > 0),
        closed: (k) => { var _a; return ((_a = rays[first + k]) === null || _a === void 0 ? void 0 : _a.said) !== undefined; },
        roll: (k) => rollOf(first + k),
        at: () => (R.sel === null ? at : first + R.sel),
        say(k) {
            var _a;
            const i = first + k;
            if (!rays[i])
                return '';
            return ((_a = rollOf(i)) === null || _a === void 0 ? void 0 : _a.crit) ? 'крит' : rays[i].said === undefined ? '' : isHit(i) ? 'попал' : 'мимо';
        },
        tap(k) {
            var _a;
            if (stage !== 'hit' || over || !rays[first + k])
                return;
            R.sel = k;
            if (!((_a = rollOf(first + k)) === null || _a === void 0 ? void 0 : _a.crit))
                rays[first + k].said = undefined;
            askEach();
        },
        mark(i) {
            const x = rays[i];
            if (stage === 'hit' && !over && i >= first && i < rays.length && rays.length - first > 1) {
                const w = R.say(i - first);
                return { done: false, now: R.sel === null ? !w : R.sel === i - first, miss: w === 'мимо', t: w || 'атака' };
            }
            if (x === null || x === void 0 ? void 0 : x.dmg)
                return { done: true, now: false, t: String(x.dmg.total) };
            if ((x === null || x === void 0 ? void 0 : x.said) === false && (i < at || over))
                return { done: true, now: false, miss: true, t: 'мимо' };
            if (over)
                return { done: true, now: false, t: '' };
            if (i === at || (i >= first && rays.length === n && n - first > 1))
                return { done: false, now: true, t: stage === 'dmg' ? 'урон' : 'атака' };
            return { done: false, now: false, t: '' };
        },
    };
    RAYS.set(flow, R);
    const out = el('div', 'ft-note');
    function hold(i) {
        var _a;
        at = first = R.cur = i;
        stage = 'hit';
        R.sel = null;
        rays.length = i;
        out.replaceChildren();
        flow.replaceChildren(out);
        useMark(flow, true, 0);
        const foe = pickedFoe(ctx);
        const adv = R.word;
        const r = ctx.play({ t: 'attack', ...base, ray: true, ...(adv ? { adv } : {}), ...(foe ? { foe } : {}) }, (r2) => {
            var _a, _b, _c;
            if (R.dead)
                return;
            ctx.redraw();
            if (r2.cancelled) {
                hold(i);
                return;
            }
            const redone = rays.find((x) => x.miss === 'yes');
            if (redone) {
                redone.miss = 'done';
                redone.said = undefined;
            }
            const ids = ((_a = r2.out) === null || _a === void 0 ? void 0 : _a.rayRolls) || (((_c = (_b = r2.out) === null || _b === void 0 ? void 0 : _b.attack) === null || _c === void 0 ? void 0 : _c.roll) ? [r2.out.attack.roll] : null);
            if (ids) {
                rays.length = i;
                ids.forEach((id, k) => rays.push({ id, foe: twin && k ? otherFoe(ctx, foe) : foe }));
            }
            ask();
        });
        if (r.no) {
            noLine(ctx, out, r.no, () => hold(i));
            return;
        }
        rays.push({ id: (_a = r.out.attack) === null || _a === void 0 ? void 0 : _a.roll, foe });
        ctx.redraw();
        ask();
    }
    const aimNext = () => { var _a; if (twin && ((_a = rays[0]) === null || _a === void 0 ? void 0 : _a.foe))
        ctx.ui.foe = otherFoe(ctx, rays[0].foe); };
    function next(i) {
        flow.replaceChildren();
        useMark(flow, true, 0);
        aimNext();
        foeRow(ctx, flow, { with: base.with });
        if (!flow.childElementCount) {
            hold(i);
            return;
        }
        flow.append(deedBtn(`Дальше: ${W.next(i + 1)}`, () => hold(i)), out);
    }
    function ask() {
        if (rays.length - first > 1) {
            askEach();
            return;
        }
        const i = at;
        const roll = rollOf(i);
        const last = i === n - 1;
        flow.replaceChildren(out);
        if (ww && i === 0)
            flow.append(el('p', 'ft-note act-with', ww));
        useMark(flow, true, 0);
        if (roll === null || roll === void 0 ? void 0 : roll.crit) {
            flow.append(el('p', 'ft-note', 'Критическое попадание. Кости урона бросаются дважды.'), deedBtn('Бросить урон крита', () => { rays[i].said = true; dmg([i]); }));
            return;
        }
        const on = () => { rays[i].miss = 'done'; if (last)
            finish();
        else
            next(i + 1); };
        const miss = () => {
            var _a;
            rays[i].said = false;
            if (rays[i].miss === undefined && missItems(i).length) {
                rays[i].miss = 'yes';
                flow.replaceChildren(out, el('p', 'ft-note', 'Мимо. Этот бросок ещё можно изменить.'), deedBtn(last ? 'Оставить мимо: закончить' : `Оставить мимо. Дальше ${W.next(i + 2)}`, on));
                useMark(flow, true, 0);
                (_a = ctx.trayMore) === null || _a === void 0 ? void 0 : _a.call(ctx, rays[i].id, () => [], true);
                return;
            }
            on();
        };
        if (roll === null || roll === void 0 ? void 0 : roll.fumble) {
            flow.append(el('p', 'ft-note', 'Единица на кубике: промах.'), deedBtn(last ? 'Мимо: закончить' : `Мимо. Дальше ${W.next(i + 2)}`, miss));
            return;
        }
        const row = el('div', 'ft-two');
        row.append(deedBtn('Попал', () => { rays[i].said = true; dmg([i]); }), softBtn('Мимо', miss));
        flow.append(row);
    }
    let turned = 0;
    function askEach() {
        var _a;
        const list = rays.map((_, i) => i).slice(first);
        const need = (i) => { var _a; return open(i) || (!!((_a = rollOf(i)) === null || _a === void 0 ? void 0 : _a.fumble) && rays[i].said === undefined && items(i).length > 0); };
        const nextOf = (i) => { var _a; return (_a = list.find((k) => k > i && need(k))) !== null && _a !== void 0 ? _a : list.find(need); };
        const go = (i) => { R.sel = i === undefined ? null : i - first; turned = performance.now(); };
        const zone = () => { var _a; return (_a = ctx.trayMore) === null || _a === void 0 ? void 0 : _a.call(ctx, rays[first].id, () => []); };
        if (R.sel === null || ((_a = rays[first + R.sel]) === null || _a === void 0 ? void 0 : _a.said) !== undefined)
            go(nextOf(first - 1));
        draw();
        function draw() {
            flow.replaceChildren();
            useMark(flow, true, 0);
            if (ww && first === 0)
                flow.append(el('p', 'ft-note act-with', ww));
            const row = el('div', 'ft-two');
            const close = () => { for (const i of list)
                rays[i].said = isHit(i); };
            if (R.sel === null) {
                const hits = list.filter(isHit);
                row.classList.remove('ft-two');
                row.append(hits.length ? deedBtn(W.dmg(hits), () => { close(); at = n; dmg(hits); }) : deedBtn('Все мимо: закончить', () => { close(); finish(); }));
                flow.append(row, out);
                return;
            }
            const i = first + R.sel;
            const roll = rollOf(i);
            const foe = markSwitch(ctx, { with: base.with }, rays[i].foe, (v) => { rays[i].foe = v; }, W.aim(i + 1));
            if (foe && !(roll === null || roll === void 0 ? void 0 : roll.crit))
                flow.append(foe);
            const fresh = () => performance.now() - turned < 260;
            const step = () => {
                go(nextOf(i));
                if (R.sel === null && !list.some(isHit)) {
                    close();
                    finish();
                    return;
                }
                draw();
                zone();
            };
            const wait = list.filter(open);
            if (wait.length > 1) {
                const rest = wait.length < list.length;
                const all = (v) => { var _a; if (fresh())
                    return; for (const k of list)
                    if (open(k))
                        rays[k].said = v;
                    else if ((_a = rollOf(k)) === null || _a === void 0 ? void 0 : _a.fumble)
                        rays[k].said = false; step(); };
                const both = el('div', 'r3-rest');
                both.append(softBtn(rest ? 'Остальные попали' : 'Попали все', () => all(true)), softBtn(rest ? 'Остальные мимо' : 'Все мимо', () => all(false)));
                flow.append(both);
            }
            const say = (v) => { if (fresh())
                return; rays[i].said = v; step(); };
            if (roll === null || roll === void 0 ? void 0 : roll.crit)
                row.append(deedBtn('Дальше', () => { if (!fresh())
                    step(); }));
            else if (roll === null || roll === void 0 ? void 0 : roll.fumble)
                row.append(deedBtn('Мимо', () => say(false)));
            else
                row.append(deedBtn('Попал', () => say(true)), softBtn('Мимо', () => say(false)));
            flow.append(row, out);
        }
    }
    function dmg(hits) {
        stage = 'dmg';
        R.sel = null;
        out.replaceChildren();
        flow.replaceChildren(out);
        useMark(flow, true, 1);
        const last = rays.length === n;
        const from = dealt;
        const foes = hits.map((i) => rays[i].foe);
        const got = (r) => {
            var _a;
            const xs = r.out.rays || [];
            xs.forEach((x, k) => { rays[hits[k]].dmg = { ...x, say: r.out.say }; });
            if (hits.length > 1)
                (_a = ctx.trayNames) === null || _a === void 0 ? void 0 : _a.call(ctx, Object.fromEntries(xs.flatMap((x, k) => (x.rolls || []).map((id) => [id, W.name(hits[k] + 1)]))));
            ctx.redraw();
            if (last) {
                finish();
                return;
            }
            flow.replaceChildren(out);
            useMark(flow, true, 1);
            aimNext();
            foeRow(ctx, flow, { with: base.with });
            const i = at + 1;
            {
                const T = throwCard(ctx, {
                    adv: { get: () => R.word, set: (v) => { R.word = v; } },
                    cmds: () => { const foe = pickedFoe(ctx); return [{ t: 'attack', ...base, ray: true, ...(R.word ? { adv: R.word } : {}), ...(foe ? { foe } : {}) }]; },
                    word: () => W.one(i + 1), fire: () => hold(i),
                    ...(n - i > 1 ? { all: { n: n - i === 2 ? 'Оба вместе' : 'Все вместе', fire: () => { hold(i); ctx.throwAll(); } } } : {}),
                });
                if (T.draw()) {
                    const box = el('div', 'r3-next');
                    box.append(el('b', '', twin ? `Следующая: цель ${i + 1}` : `Следующий: луч ${i + 1}`), T.zone, T.row);
                    flow.append(box);
                    return;
                }
            }
            flow.append(deedBtn(`Дальше: ${W.next(at + 2)}`, () => hold(at + 1)));
        };
        const again = () => {
            over = false;
            for (const i of hits)
                delete rays[i].dmg;
            dealt = from;
            flow.replaceChildren(out);
            useMark(flow, true, 1);
            flow.append(deedBtn(W.dmg(hits), () => dmg(hits)));
        };
        const send = (c) => {
            const r = ctx.play(c, (r2) => {
                var _a;
                if (R.dead)
                    return;
                if (r2.cancelled) {
                    if (!from)
                        hue = undefined;
                    ctx.redraw();
                    again();
                    return;
                }
                if ((_a = r2.out) === null || _a === void 0 ? void 0 : _a.rays)
                    got(r2);
            });
            if (r.no) {
                again();
                if (r.no.need)
                    askNeed(ctx, out, r.no, c, send);
                else
                    noLine(ctx, out, r.no, () => dmg(hits));
                return;
            }
            dealt = from + hits.length;
            hue = c.type;
            got(r);
        };
        send({ t: 'attack', ...base, mode: 'dmg', ...(hue ? { type: hue } : {}), rays: hits.map((i) => { var _a; return !!((_a = rollOf(i)) === null || _a === void 0 ? void 0 : _a.crit); }), ...(from ? { from } : {}), ...(foes[0] ? { foe: foes[0] } : {}), ...(foes.some((f) => f !== foes[0]) ? { foes } : {}) });
    }
    function finish() {
        var _a, _b;
        over = true;
        flow.replaceChildren();
        useMark(flow, false, 1);
        const hit = rays.filter((x) => x.dmg);
        if (!hit.length) {
            if (missEnds(ctx.hero, ctx.rules, base.with)) {
                ctx.play({ t: 'attack', ...base, mode: 'miss' });
                ctx.redraw();
            }
            flow.append(el('p', 'ft-note', W.none));
            (_a = ctx.trayMean) === null || _a === void 0 ? void 0 : _a.call(ctx, 'Мимо');
            (_b = ctx.trayMore) === null || _b === void 0 ? void 0 : _b.call(ctx, rays[rays.length - 1].id, () => []);
        }
        else {
            const total = hit.reduce((a, x) => a + x.dmg.total, 0);
            const sum = el('div', 'ray-sum');
            rays.forEach((x, i) => {
                const c = el('span', x.dmg ? '' : 'is-miss');
                c.append(el('small', '', W.name(i + 1)), el('b', '', x.dmg ? String(x.dmg.total) : 'мимо'));
                sum.append(c);
            });
            flow.append(sum, el('p', 'ft-note', hit.length > 1 ? twin ? 'Назовите мастеру урон каждой цели: у каждой свой.' : `Всего за заклинание ${total}. Если цели разные, назовите мастеру урон каждого луча.` : `Назовите мастеру урон: ${total}.`));
            const tail = el('div', '');
            flow.append(tail);
            tellTail(ctx, tail, { out: { say: hit[0].dmg.say } });
            afterRolls(ctx, tail, dmgEvent(ctx, base, hit.flatMap((x) => x.dmg.rolls || [])));
        }
        useTail(ctx, flow, false);
        reveal(flow);
    }
    hold(0);
}
