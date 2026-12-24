// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/rays.js
import { offers } from '../../core/offers.js';
import { el } from './parts.js';
import { deedBtn, softBtn } from '../buttons.js';
import { attackItems } from '../tray-boost.js';
import { RAYS } from '../roll2.js';
import { useMark, logOf, rayCard, useTail, dmgEvent, afterRolls, reveal, noLine, askNeed, foeRow, pickedFoe } from './fight.js';
export function raysNew(ctx, flow, base, n, surge, ww) {
    if (surge)
        flow.dataset.surge = '1';
    const rays = [];
    let at = 0;
    let first = 0;
    let stage = 'hit';
    let dealt = 0;
    let over = false;
    const rollOf = (i) => { var _a; return logOf(ctx, (_a = rays[i]) === null || _a === void 0 ? void 0 : _a.id); };
    const isHit = (i) => { var _a, _b, _c; return !!((_a = rollOf(i)) === null || _a === void 0 ? void 0 : _a.crit) || (!((_b = rollOf(i)) === null || _b === void 0 ? void 0 : _b.fumble) && ((_c = rays[i]) === null || _c === void 0 ? void 0 : _c.said) === true); };
    const open = (i) => { var _a, _b; return !((_a = rollOf(i)) === null || _a === void 0 ? void 0 : _a.crit) && !((_b = rollOf(i)) === null || _b === void 0 ? void 0 : _b.fumble) && rays[i].said === undefined; };
    const items = (i) => {
        var _a;
        return (rays[i] && rays[i].said === undefined && !((_a = rollOf(i)) === null || _a === void 0 ? void 0 : _a.crit)
            ? attackItems(ctx, { t: 'attack', with: base.with, roll: rays[i].id, ...(rays[i].foe ? { foe: rays[i].foe } : {}) }).map((it) => ({ ...it, key: `${it.key}@${i}` })) : []);
    };
    const R = {
        n, cur: 0, sel: null, word: ctx.adv || 0, dead: false,
        name: (k) => `Луч ${first + k + 1}`,
        items: (k) => items(first + k),
        any: () => rays.slice(first).some((_, k) => items(first + k).length > 0),
        closed: (k) => { var _a; return ((_a = rays[first + k]) === null || _a === void 0 ? void 0 : _a.said) !== undefined; },
        mark(i) {
            const x = rays[i];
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
            const ids = ((_a = r2.out) === null || _a === void 0 ? void 0 : _a.rayRolls) || (((_c = (_b = r2.out) === null || _b === void 0 ? void 0 : _b.attack) === null || _c === void 0 ? void 0 : _c.roll) ? [r2.out.attack.roll] : null);
            if (ids) {
                rays.length = i;
                for (const id of ids)
                    rays.push({ id, foe });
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
    function next(i) {
        flow.replaceChildren();
        useMark(flow, true, 0);
        foeRow(ctx, flow, { with: base.with });
        if (!flow.childElementCount) {
            hold(i);
            return;
        }
        flow.append(deedBtn(`Дальше: луч ${i + 1}`, () => hold(i)), out);
    }
    function ask() {
        if (rays.length - first > 1) {
            askMany();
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
        const miss = () => { rays[i].said = false; if (last)
            finish();
        else
            next(i + 1); };
        if (roll === null || roll === void 0 ? void 0 : roll.fumble) {
            flow.append(el('p', 'ft-note', 'Единица на кубике: промах.'), deedBtn(last ? 'Мимо: закончить' : `Мимо. Дальше луч ${i + 2}`, miss));
            return;
        }
        const row = el('div', 'ft-two');
        row.append(deedBtn('Попал', () => { rays[i].said = true; dmg([i]); }), softBtn('Мимо', miss));
        flow.append(row);
    }
    function askMany() {
        flow.replaceChildren();
        useMark(flow, true, 0);
        const list = rays.map((_, i) => i).slice(first);
        const box = el('div', 'ft-rays');
        const go = el('div', 'ft-ray-go');
        const zone = () => { var _a; return (_a = ctx.trayMore) === null || _a === void 0 ? void 0 : _a.call(ctx, rays[first].id, () => []); };
        if (list.some(open))
            flow.append(el('p', 'ft-note ft-ray-q', 'Что сказал мастер про каждый луч?'));
        for (const i of list) {
            box.append(rayCard(ctx, i, rollOf(i), rays[i].said, (v) => { rays[i].said = v; foot(); zone(); }, true));
        }
        if (ww && first === 0)
            flow.append(el('p', 'ft-note act-with', ww));
        flow.append(box, go, out);
        function foot() {
            go.replaceChildren();
            const wait = list.filter(open);
            const row = el('div', 'ft-two');
            go.append(row);
            if (wait.length) {
                const rest = wait.length < list.length;
                const all = (v) => {
                    for (const i of wait)
                        rays[i].said = v;
                    if (list.some(isHit)) {
                        askMany();
                        zone();
                    }
                    else {
                        for (const i of list)
                            rays[i].said = false;
                        finish();
                    }
                };
                row.append(deedBtn(rest ? 'Остальные попали' : 'Попали все', () => all(true)), softBtn(rest ? 'Остальные мимо' : 'Все мимо', () => all(false)));
                return;
            }
            row.classList.remove('ft-two');
            const hits = list.filter(isHit);
            const close = () => { for (const i of list)
                rays[i].said = isHit(i); };
            if (!hits.length)
                row.append(deedBtn('Все мимо: закончить', () => { close(); finish(); }));
            else
                row.append(deedBtn(hits.length > 1 ? `Бросить урон ${hits.length} лучей` : `Бросить урон луча ${hits[0] + 1}`, () => { close(); at = n; dmg(hits); }));
        }
        foot();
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
            xs.forEach((x, k) => { rays[hits[k]].dmg = x; });
            if (hits.length > 1)
                (_a = ctx.trayNames) === null || _a === void 0 ? void 0 : _a.call(ctx, Object.fromEntries(xs.flatMap((x, k) => (x.rolls || []).map((id) => [id, `Луч ${hits[k] + 1}`]))));
            ctx.redraw();
            if (last) {
                finish();
                return;
            }
            flow.replaceChildren(out);
            useMark(flow, true, 1);
            foeRow(ctx, flow, { with: base.with });
            flow.append(deedBtn(`Дальше: луч ${at + 2}`, () => hold(at + 1)));
        };
        const again = () => {
            over = false;
            for (const i of hits)
                delete rays[i].dmg;
            dealt = from;
            flow.replaceChildren(out);
            useMark(flow, true, 1);
            flow.append(deedBtn(hits.length > 1 ? `Бросить урон ${hits.length} лучей` : `Бросить урон луча ${hits[0] + 1}`, () => dmg(hits)));
        };
        const send = (c) => {
            const r = ctx.play(c, (r2) => {
                var _a;
                if (R.dead)
                    return;
                if (r2.cancelled) {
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
            got(r);
        };
        send({ t: 'attack', ...base, mode: 'dmg', rays: hits.map((i) => { var _a; return !!((_a = rollOf(i)) === null || _a === void 0 ? void 0 : _a.crit); }), ...(from ? { from } : {}), ...(foes[0] ? { foe: foes[0] } : {}), ...(foes.some((f) => f !== foes[0]) ? { foes } : {}) });
    }
    function finish() {
        var _a, _b;
        over = true;
        if (surge)
            flow.dataset.surge = '1';
        flow.replaceChildren();
        useMark(flow, false, 1);
        const hit = rays.filter((x) => x.dmg);
        if (!hit.length) {
            flow.append(el('p', 'ft-note', 'Все лучи мимо.'));
            (_a = ctx.trayMean) === null || _a === void 0 ? void 0 : _a.call(ctx, 'Мимо');
            (_b = ctx.trayMore) === null || _b === void 0 ? void 0 : _b.call(ctx, rays[rays.length - 1].id, () => []);
        }
        else {
            const total = hit.reduce((a, x) => a + x.dmg.total, 0);
            const sum = el('div', 'ray-sum');
            rays.forEach((x, i) => {
                const c = el('span', x.dmg ? '' : 'is-miss');
                c.append(el('small', '', `Луч ${i + 1}`), el('b', '', x.dmg ? String(x.dmg.total) : 'мимо'));
                sum.append(c);
            });
            flow.append(sum, el('p', 'ft-note', hit.length > 1 ? `Всего за заклинание ${total}. Если цели разные, назовите мастеру урон каждого луча.` : `Назовите мастеру урон: ${total}.`));
            const tail = el('div', '');
            flow.append(tail);
            afterRolls(ctx, tail, dmgEvent(ctx, base, hit.flatMap((x) => x.dmg.rolls || [])));
        }
        useTail(ctx, flow, false);
        reveal(flow);
    }
    hold(0);
}
