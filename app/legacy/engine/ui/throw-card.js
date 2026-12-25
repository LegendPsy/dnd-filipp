// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/throw-card.js
import { el } from './tabs/parts.js';
import { deedBtn, softBtn } from './buttons.js';
import { boostModel, drawBoost } from './tray-boost.js';
import { setMode, useBtn } from './tabs/parts.js';
import { advSwitch } from './kit.js';
import { wholeWords } from './place.js';
const D20 = new Set(['attack', 'save', 'check', 'skill', 'init', 'conc', 'death']);
export function formula(rolls) {
    const tab = rolls.filter((e) => e.kind === 'surge-table').length;
    if (tab)
        return { t: `${tab}к100`, sub: '', dmg: false, do: 'Бросить' };
    const mod = (m) => (m ? ` ${m < 0 ? '−' : '+'} ${Math.abs(m)}` : '');
    const plus = (e) => (e.plus || []).filter((p) => p.d).map((p) => ` ${p.neg ? '−' : '+'} 1к${p.d}`).join('');
    const own = (e) => (e.plus || []).reduce((s, p) => s - (p.d ? (p.neg ? -p.v : p.v) : 0), e.mod || 0);
    const lines = [];
    let sub = '';
    const twenty = rolls.filter((e) => D20.has(e.kind));
    const known = twenty.length === rolls.length && twenty.every((e) => e.fate);
    for (const e of twenty) {
        const n = e.dice.length;
        if (e.fate)
            sub = e.fate === true ? 'число знамения вместо к20' : 'вместо к20';
        const l = `${e.fate ? e.dice[0].v : `${n}к20`}${mod(own(e))}${plus(e)}`;
        if (!lines.includes(l))
            lines.push(l);
        if (n > 1 && !e.fate)
            sub = e.luck ? 'выберете любой' : e.adv < 0 ? 'в счёт меньший' : 'в счёт больший';
    }
    if (twenty.length > 1 && lines.length === 1)
        lines[0] = `${twenty.length} × ${lines[0]}`;
    const by = new Map();
    let m = 0;
    const rest = twenty.length ? [] : rolls.filter((x) => !D20.has(x.kind));
    for (const e of rest) {
        for (const d of [...e.dice, ...(e.plus || []).filter((p) => p.d)])
            by.set(d.d, (by.get(d.d) || 0) + 1);
        m += e.mod || 0;
    }
    if (by.size)
        lines.push([...by].map(([d, n]) => `${n}к${d}`).join(' + ') + mod(m));
    return { t: lines.join(', ').replace(/ ([+−]) /g, '\u00a0$1\u00a0'), sub, dmg: rest.length > 0 && rest.every((e) => e.kind === 'dmg'), do: known && twenty.length ? 'Поставить' : 'Бросить' };
}
export function dressThrow(b, t, sub) {
    b.classList.add('r3-go');
    const w = el('span', 'use-btn-t', t);
    if (sub)
        w.append(el('small', '', sub));
    const old = b.querySelector('.use-btn-t');
    if (old)
        old.replaceWith(w);
    else
        b.prepend(w);
}
export function flick(b, go) {
    let at = null;
    b.style.touchAction = 'none';
    b.addEventListener('pointerdown', (e) => { at = { y: e.clientY, t: performance.now(), id: e.pointerId }; try {
        b.setPointerCapture(e.pointerId);
    }
    catch (_a) { } });
    b.addEventListener('pointercancel', () => { at = null; });
    b.addEventListener('pointerup', (e) => {
        const a = at;
        at = null;
        if (!a || a.id !== e.pointerId)
            return;
        const up = a.y - e.clientY;
        if (up < 26)
            return;
        const v = up / Math.max(16, performance.now() - a.t);
        b.addEventListener('click', (ev) => { ev.stopImmediatePropagation(); ev.preventDefault(); }, { capture: true, once: true });
        go(Math.min(1, 0.35 + v * 0.45));
    });
}
export function throwCard(ctx, o) {
    const zone = el('section', 'tray-zone r2-zone r3-pre ft-new');
    zone.setAttribute('aria-label', 'Что решают до броска');
    const row = el('div', 'r3-row');
    let on = [];
    const mode = (v, x) => {
        var _a;
        if ((_a = x === null || x === void 0 ? void 0 : x.drop) === null || _a === void 0 ? void 0 : _a.length)
            on = on.filter((it) => !x.drop.includes(it.key));
        for (const id of (x === null || x === void 0 ? void 0 : x.end) || [])
            ctx.stay('сменили режим, бросок впереди', () => ctx.play({ t: 'act.end', id }));
        if (o.adv)
            o.adv.set(v);
        else
            setMode(ctx, v);
        draw();
    };
    const go = (k, fire = o.fire) => ctx.throwFrom(zone, on, k, fire);
    const draw = () => {
        var _a, _b, _c;
        const p = ctx.peek(o.cmds(), on);
        if (p.no)
            return false;
        const rolls = (p.events || []).filter((e) => { var _a; return e.t === 'roll' && ((_a = e.dice) === null || _a === void 0 ? void 0 : _a.length); });
        if (!rolls.length)
            return false;
        let m = null;
        try {
            m = p.spec ? boostModel(ctx.rules, p.spec) : null;
        }
        catch (_d) {
            m = null;
        }
        if (m) {
            if (m.items)
                m.items = m.items.filter((x) => !x.pick);
            m.after = [];
            m.afterInfo = [];
            drawBoost(zone, m, {
                apply: (it) => { on = [...on, it]; const old = on; if (!draw()) {
                    on = old.slice(0, -1);
                    draw();
                    return 'Сейчас так бросить нельзя';
                } return undefined; },
                drop: (key) => { on = on.filter((it) => it.key !== key); draw(); },
                mode,
                again: draw,
            });
            if (!zone.isConnected)
                requestAnimationFrame(() => wholeWords(zone));
        }
        const bare = !m && rolls.some((e) => D20.has(e.kind) && !e.fate);
        if (bare)
            zone.replaceChildren(el('p', 'tb-mode-l', 'Мастер сказал'), advSwitch({ on: rolls[0].adv || 0, by: rolls[0].adv ? ((_a = o.by) === null || _a === void 0 ? void 0 : _a.call(o)) || [] : [] }, (v) => mode(v, null)));
        zone.hidden = !m && !bare;
        const f = formula(rolls);
        const b = deedBtn('', () => go(0), 'use-btn');
        if (o.word)
            dressThrow(b, `Бросить ${o.word(rolls)}`, f.t);
        else
            dressThrow(b, `${f.do} ${f.dmg ? 'урон ' : ''}${f.t}`, f.sub);
        flick(b, go);
        const mk = (_b = o.mark) === null || _b === void 0 ? void 0 : _b.call(o);
        if (mk) {
            const s = el('span', 'use-btn-mark');
            s.setAttribute('aria-hidden', 'true');
            s.append(mk);
            b.append(s);
        }
        if (o.say)
            b.setAttribute('aria-label', `${((_c = b.querySelector('.use-btn-t')) === null || _c === void 0 ? void 0 : _c.textContent) || ''}: ${o.say}`);
        row.replaceChildren(b);
        if (o.all) {
            const all = o.all;
            row.append(softBtn(all.n, () => go(0, all.fire), 'r3-all'));
        }
        return true;
    };
    return { zone, row, draw };
}
export function throwOrUse(ctx, cmd, go, o = {}) {
    var _a;
    const T = throwCard(ctx, { cmds: () => [cmd()], fire: go, mark: o.mark, say: o.say });
    return T.draw() ? [T.zone, T.row] : [useBtn(go, { ...o, mark: ((_a = o.mark) === null || _a === void 0 ? void 0 : _a.call(o)) || null })];
}
