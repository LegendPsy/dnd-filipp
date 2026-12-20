// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/side.js
import { ABILITIES, ABILITY_NAMES, SKILLS } from '../format/dict.js';
import { signed, ABILITY_OF, roman } from './words.js';
import { el, btn, modeRow, rerollOffer, diceText, armedRolls } from './tabs/parts.js';
import { rollInfo } from '../core/rolls.js';
import { inspReroll } from '../core/derive.js';
import { onMeEff } from '../core/onme.js';
import { explainTap } from './roll-explain.js';
import { AFTER_ROLL } from '../core/offers.js';
import { formNow } from './form.js';
import { abilityTexts, skillTexts, ROLLS_FOOT } from '../../texts/ru/rolls.js';
import { ruleTips } from '../../texts/ru/rules.js';
import { hasDesc } from './desc.js';
import { resPipsEl } from './res.js';
import { askNeed, concAsk, rollAt, costSign } from './tabs/fight.js';
const SOFT = {
    Проницательность: 'Проница\u00ADтельность', Внимательность: 'Внима\u00ADтельность', Телосложение: 'Тело\u00ADсложение',
    Запугивание: 'Запуги\u00ADвание', Выступление: 'Высту\u00ADпление', Акробатика: 'Акроба\u00ADтика', Спасбросок: 'Спас\u00ADбросок',
    Скрытность: 'Скрыт\u00ADность', Интеллект: 'Интел\u00ADлект', Харизма: 'Хариз\u00ADма', животными: 'живот\u00ADными',
};
const soft = (s) => s.split(' ').map((w) => (SOFT)[w] || w).join(' ');
const ROLL_WHEN = ['fail-check', 'fail-save', 'check-or-save', 'check', 'save'];
const WHEN_TEXT = ({
    'fail-check': 'после проваленной проверки', 'fail-save': 'после проваленного спасброска', 'check-or-save': 'к проверке или спасброску',
    check: 'к проверке', save: 'к спасброску',
});
const NOW_MOD = /^(adv\.(d20|check|save|skill|init|death)|roll\.min\.|luck\.|fate\.|(save|check|skill)\.(all|str|dex|con|int|wis|cha|[a-z-]+)$|(save|check|skill)\.(prof|exp|or)\.[a-z-]+$|ab\.(str|dex|con|int|wis|cha)(\.min)?$|init$)/;
const NOT_NOW = /^(save|check|skill)\.(half|fail)/;
export const effMods = (eff) => ([...((eff === null || eff === void 0 ? void 0 : eff.mods) || []), ...((eff === null || eff === void 0 ? void 0 : eff.pick) || []).flatMap((p) => p.mods || [])]);
export function helpsOwnRoll(eff) {
    if (!eff || eff.them || eff.hit || eff.foe)
        return false;
    return effMods(eff).some((m) => { var _a; return typeof m.k === 'string' && NOW_MOD.test(m.k) && !NOT_NOW.test(m.k) && !String((_a = m.v) !== null && _a !== void 0 ? _a : '').trim().startsWith('-'); });
}
export function ownEff(rec) {
    var _a;
    return (rec === null || rec === void 0 ? void 0 : rec.eff) || (((_a = rec === null || rec === void 0 ? void 0 : rec.on) === null || _a === void 0 ? void 0 : _a.eff) ? onMeEff(rec) : undefined);
}
function cheapSlot(sheet, lvl) {
    const s = (sheet.slots || []).filter((y) => y.lvl >= lvl && y.left > 0).map((y) => y.lvl);
    return s.length ? Math.min(...s) : undefined;
}
export function rollActs(rules, sheet, hero) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1;
    const out = [];
    const st = (hero === null || hero === void 0 ? void 0 : hero.state) || {};
    const on = new Set((st.act || []).map((a) => a.id));
    for (const a of sheet.acts || []) {
        const def = (_c = (_b = (_a = rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a;
        if (!def || def.cost === 'auto' || def.cost === 'special')
            continue;
        const resId = a.res || ((_d = (def.pay || a.pay || []).find((p) => p === null || p === void 0 ? void 0 : p.res)) === null || _d === void 0 ? void 0 : _d.res) || a.id;
        const res = (_e = sheet.res) === null || _e === void 0 ? void 0 : _e[resId];
        const item = ((_f = a.src) === null || _f === void 0 ? void 0 : _f.kind) === 'item';
        const n = (item ? a.src.n : def.n) || def.n || ((_g = a.src) === null || _g === void 0 ? void 0 : _g.n) || a.id;
        const base = { id: a.id, n, left: res === null || res === void 0 ? void 0 : res.left, max: res === null || res === void 0 ? void 0 : res.max, item, res: res ? resId : undefined, cost: def.cost };
        if (def.hook === 'portent' && a.id === 'portent-self') {
            out.push({ ...base, kind: 'portent', when: 'к броску', now: true, nums: [...(((_h = st.dice) === null || _h === void 0 ? void 0 : _h.portent) || [])] });
            continue;
        }
        const nowMod = helpsOwnRoll(def.eff) || (!!def.spell && helpsOwnRoll(ownEff((_k = (_j = rules.spells) === null || _j === void 0 ? void 0 : _j.get) === null || _k === void 0 ? void 0 : _k.call(_j, def.spell))));
        const when = ([]).concat((_l = def.when) !== null && _l !== void 0 ? _l : []).find((w) => ROLL_WHEN.includes(w));
        const after = !!when && (def.hook === 'reroll-fail' || AFTER_ROLL.has(def.hook));
        if (!(nowMod && !when) && !after)
            continue;
        out.push({ ...base, kind: 'act', when: when ? WHEN_TEXT[when] : 'к броску', now: nowMod && !when, cmd: { t: 'use', act: a.id } });
    }
    const seen = new Set();
    for (const sp of sheet.spells || []) {
        if (seen.has(sp.id))
            continue;
        const rec = (_o = (_m = rules.spells) === null || _m === void 0 ? void 0 : _m.get) === null || _o === void 0 ? void 0 : _o.call(_m, sp.id);
        if (!rec || !helpsOwnRoll(ownEff(rec)))
            continue;
        if (((_p = rec.tgt) === null || _p === void 0 ? void 0 : _p.self) === false)
            continue;
        seen.add(sp.id);
        const mine = (sheet.spells || []).filter((x) => x.id === sp.id);
        const free = mine.find((x) => { var _a, _b; return x.how === 'innate' && (!x.res || ((_b = (_a = sheet.res) === null || _a === void 0 ? void 0 : _a[x.res]) === null || _b === void 0 ? void 0 : _b.left) > 0); });
        const bySlot = mine.some((x) => x.how !== 'innate');
        const slot = rec.lvl && !free && bySlot ? cheapSlot(sheet, rec.lvl) : undefined;
        const cmd = { t: 'cast', spell: rec.id, opts: { self: true } };
        if ((free === null || free === void 0 ? void 0 : free.res) && rec.lvl)
            Object.assign(cmd, { via: 'res', res: free.res });
        else if (slot)
            cmd.slot = slot;
        const lack = rec.lvl && !free && !slot ? 'нет ячеек' : undefined;
        out.push({ id: 'spell:' + rec.id, n: rec.n, kind: 'spell', spell: rec.id, lvl: rec.lvl, when: 'к броску', now: true, item: false, cmd, conc: !!(((_q = rec.eff) === null || _q === void 0 ? void 0 : _q.conc) || rec.conc), on: on.has(rec.id), lack, cost: rec.time, free: free === null || free === void 0 ? void 0 : free.res });
    }
    for (const a of st.act || []) {
        if (a.left === 'roll' || out.some((x) => x.id === a.id || x.spell === a.id))
            continue;
        const spell = a.src === 'spell' || (a.src === 'other' && a.spell) ? (_s = (_r = rules.spells) === null || _r === void 0 ? void 0 : _r.get) === null || _s === void 0 ? void 0 : _s.call(_r, a.spell || a.id) : undefined;
        const r = spell ? undefined : (_u = (_t = rules.acts) === null || _t === void 0 ? void 0 : _t.get) === null || _u === void 0 ? void 0 : _u.call(_t, a.id);
        const eff = spell ? spell.eff : (_v = r === null || r === void 0 ? void 0 : r.a) === null || _v === void 0 ? void 0 : _v.eff;
        if (!helpsOwnRoll(eff))
            continue;
        const n = (spell === null || spell === void 0 ? void 0 : spell.n) || (((_w = r === null || r === void 0 ? void 0 : r.owner) === null || _w === void 0 ? void 0 : _w.kind) === 'item' ? (_z = (_y = (_x = rules.items) === null || _x === void 0 ? void 0 : _x.get) === null || _y === void 0 ? void 0 : _y.call(_x, r.owner.id)) === null || _z === void 0 ? void 0 : _z.n : (_0 = r === null || r === void 0 ? void 0 : r.a) === null || _0 === void 0 ? void 0 : _0.n) || a.id;
        out.push({ id: a.id, n, kind: spell ? 'spell' : 'act', spell: spell === null || spell === void 0 ? void 0 : spell.id, when: 'к броску', now: true, item: ((_1 = r === null || r === void 0 ? void 0 : r.owner) === null || _1 === void 0 ? void 0 : _1.kind) === 'item', on: true });
    }
    return out;
}
function spellPrice(a) {
    const c = a.cmd || {};
    const what = !a.lvl ? 'заговор' : c.via === 'res' ? 'бесплатно' : c.slot ? `ячейка ${['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'][c.slot]}` : '';
    return [what, a.conc ? 'концентрация' : ''].filter(Boolean).join(' · ');
}
function spellCost(a) {
    const c = a.cmd || {};
    const up = a.lvl && c.slot && c.slot > a.lvl ? `ячейкой ${roman(c.slot)}` : '';
    return [up, a.conc ? 'концентрация' : ''].filter(Boolean).join(' · ');
}
const AB_GEN = ({ str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' });
function modWords(m) {
    var _a;
    const k = String(m.k);
    const ab = (x) => AB_GEN[x] ? ` ${AB_GEN[x]}` : '';
    const v = String((_a = m.v) !== null && _a !== void 0 ? _a : '').replace(/^1d/, 'к').replace(/(\d+)d/, '$1к');
    let r;
    if ((r = /^adv\.(d20|check|save|skill|init|death)[.-]?(.*)$/.exec(k))) {
        const what = { d20: 'следующий бросок к20', check: 'проверки', save: 'спасброски', skill: 'проверки навыка', init: 'инициативу', death: 'спасброски от смерти' }[r[1]];
        return `преимущество на ${what}${ab(r[2])}`;
    }
    if (/^luck\./.test(k))
        return 'ещё один к20, берётся наибольший';
    if (/^fate\./.test(k))
        return 'к20 заменяется числом знамения';
    if (/^roll\.min\./.test(k))
        return `на к20 не меньше ${m.v}`;
    if ((r = /^(save|check)\.(all|[a-z]+)$/.exec(k)))
        return `+${v} к ${r[1] === 'save' ? 'спасброскам' : 'проверкам'}${r[2] === 'all' ? '' : ab(r[2])}`;
    if (/^skill\./.test(k))
        return `+${v} к навыку`;
    if (k === 'init')
        return `+${v} к инициативе`;
    if ((r = /^ab\.([a-z]+)\.min$/.exec(k)))
        return `${({ str: 'Сила', dex: 'Ловкость', con: 'Телосложение', int: 'Интеллект', wis: 'Мудрость', cha: 'Харизма' })[r[1]] || r[1]} не меньше ${m.v}`;
    if ((r = /^ab\.([a-z]+)$/.exec(k)))
        return `+${m.v} к${ab(r[1])}`;
    return '';
}
function boostText(ctx, a) {
    var _a, _b, _c;
    if (a.kind === 'portent')
        return 'Числа знамений брошены после долгого отдыха. Нажмите число: оно встанет вместо к20 вашей следующей атаки, проверки или спасброска.';
    if (!a.now)
        return `Применяется к уже выпавшему: ${a.when}. Появится под броском само.`;
    const rec = a.spell ? ctx.rules.spells.get(a.spell) : (_c = (_b = (_a = ctx.rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a;
    const words = [...new Set(effMods(rec === null || rec === void 0 ? void 0 : rec.eff).filter((m) => NOW_MOD.test(String(m.k))).map(modWords).filter(Boolean))].join('; ');
    const note = a.spell ? '' : (rec === null || rec === void 0 ? void 0 : rec.note) || '';
    const price = a.kind === 'spell' ? spellPrice(a) : '';
    const main = (note || words).replace(/^./, (c) => c.toUpperCase()).replace(/([^.])$/, '$1.');
    return [main, price ? `Цена: ${price}.` : ''].filter(Boolean).join(' ');
}
function boostGist(ctx, a) {
    var _a, _b, _c;
    if (a.kind === 'portent' || !a.now)
        return '';
    const rec = a.spell ? ctx.rules.spells.get(a.spell) : (_c = (_b = (_a = ctx.rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a;
    const w = [...new Set(effMods(rec === null || rec === void 0 ? void 0 : rec.eff).filter((m) => NOW_MOD.test(String(m.k))).map(modWords).filter(Boolean))];
    return w[0] || '';
}
export function mountSide(app, ctx) {
    const layer = el('div', 'side-layer');
    layer.hidden = true;
    const dim = el('div', 'side-dim');
    const panel = el('aside', 'side');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Все броски');
    const body = el('div', 'side-body');
    const float = el('div', 'side-float');
    const result = el('div', 'side-out');
    result.setAttribute('aria-live', 'polite');
    const offer = el('div', 'rr-box side-offer');
    float.append(result, offer);
    float.addEventListener('click', (e) => {
        if ((e.target).closest('button'))
            return;
        float.classList.remove('is-on');
    });
    panel.append(body, float, el('i', 'side-spine'));
    layer.append(dim, panel);
    app.append(layer);
    const info = {
        show(spec) {
            ctx.drawer.show({ ...spec, cls: 'side-info-sheet' });
        },
        hide() { ctx.drawer.hide(); },
    };
    let open = false;
    const clearOut = () => { result.replaceChildren(); offer.replaceChildren(); float.classList.remove('is-on'); };
    let played = false;
    const close = () => {
        if (!open)
            return;
        open = false;
        if (played) {
            played = false;
            ctx.redraw();
        }
        const tall = app.querySelector(':scope > .drawer-layer .side-info-sheet');
        if (tall)
            info.hide();
        app.classList.remove('is-side-open');
        layer.classList.remove('is-open');
        setTimeout(() => { if (!open && !peeked) {
            layer.hidden = true;
            body.replaceChildren();
            clearOut();
        } }, 260);
    };
    let peeked = false;
    const prep = () => {
        var _a;
        if (open || peeked)
            return;
        peeked = true;
        clearOut();
        draw();
        layer.hidden = false;
        layout();
        (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready.then(() => { if (peeked)
            layout(); });
    };
    const unprep = () => {
        if (!peeked || open)
            return;
        peeked = false;
        layer.hidden = true;
        body.replaceChildren();
        clearOut();
    };
    const show = () => {
        var _a;
        if (peeked) {
            peeked = false;
            open = true;
            app.classList.add('is-side-open');
            layer.classList.add('is-open');
            return;
        }
        clearOut();
        draw();
        layer.hidden = false;
        open = true;
        app.classList.add('is-side-open');
        layout();
        (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready.then(() => { if (open)
            layout(); });
        requestAnimationFrame(() => requestAnimationFrame(() => { if (open)
            layer.classList.add('is-open'); }));
    };
    dim.addEventListener('click', close);
    addEventListener('resize', () => { if (open)
        layout(); });
    body.addEventListener('scroll', () => body.classList.toggle('is-p2', body.scrollTop > 40), { passive: true });
    const fit = () => {
        for (const b of (body.querySelectorAll('.side-r:not(.is-init)'))) {
            const t = (b.querySelector('.side-r-t'));
            t.style.fontSize = '';
            b.classList.remove('is-wide');
            const over = () => {
                const r = b.getBoundingClientRect(), n = t.getBoundingClientRect();
                return n.right > r.right - 2 || n.bottom > r.bottom - 1;
            };
            let px = parseFloat(getComputedStyle(t).fontSize);
            while (over() && px > 11) {
                px -= 0.5;
                t.style.fontSize = px + 'px';
            }
            if (over()) {
                t.style.fontSize = '';
                b.classList.add('is-wide');
            }
        }
    };
    const layout = () => {
        const p1 = body.querySelector('.side-p1'), p2 = body.querySelector('.side-p2'), boost = body.querySelector('.side-boost');
        panel.classList.remove('is-two');
        body.classList.remove('is-p2');
        body.scrollTop = 0;
        if (p1 && p2)
            for (const ab of [...p2.querySelectorAll(':scope > .side-ab')])
                p1.append(ab);
        if (boost && p1)
            p1.append(boost);
        fit();
        if (boost && p2 && body.scrollHeight > body.clientHeight + 1) {
            panel.classList.add('is-two');
            p2.append(boost);
            fit();
            const blocks = p1 ? [...p1.querySelectorAll('.side-ab')] : [];
            while (p1 && blocks.length > 1 && p1.scrollHeight > p1.clientHeight + 1) {
                p2.insertBefore((blocks.pop()), p2.firstChild);
                fit();
            }
        }
        panel.dataset.pages = panel.classList.contains('is-two') ? '2' : '1';
        panel.dataset.fit = '1';
    };
    const keyOf = (cmd) => `${cmd.t}-${cmd.ab || ''}-${cmd.skill || ''}`;
    function draw() {
        var _a, _b, _c, _d, _e, _f, _g, _h;
        const s = ctx.sheet;
        const f = formNow(ctx);
        const n = f ? f : s;
        panel.classList.toggle('is-form', !!f);
        body.replaceChildren();
        const p1 = el('div', 'side-page side-p1');
        const p2 = el('div', 'side-page side-p2');
        body.append(p1, p2);
        let formHead = null;
        if (f) {
            const fh = formHead = el('div', 'side-form');
            fh.append(el('i', `side-pic bst-${(_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.form) === null || _b === void 0 ? void 0 : _b.id}`));
            const t = el('div', 'side-t');
            t.append(el('b', 'side-title', f.n), el('span', 'side-sub', 'броски зверя'));
            fh.append(t);
        }
        const roll = (name, cmd, b) => {
            const insp = ctx.ui.insp && !inspReroll(ctx.hero, ctx.rules) && (cmd.t === 'roll.check' || cmd.t === 'roll.save') ? { insp: true } : {};
            const armedBefore = armedRolls(ctx).map((x) => x.id).join();
            const shown = shownOf(name, cmd, b, armedBefore, insp);
            const res = ctx.play({ ...cmd, ...(ctx.adv ? { adv: ctx.adv } : {}), ...insp }, (r2) => shown(r2, false));
            shown(res, true);
        };
        const shownOf = (name, cmd, b0, armedBefore, insp) => (res, first) => {
            let b = b0;
            if (res.cancelled || (!res.no && armedRolls(ctx).map((x) => x.id).join() !== armedBefore)) {
                ctx.redraw();
                draw();
                layout();
                b = (body.querySelector(`.side-r[data-k="${keyOf(cmd)}"]`) || b);
            }
            if (!res.no)
                played = true;
            if (!res.no && insp.insp && first)
                ctx.ui.insp = false;
            if (res.cancelled && insp.insp)
                ctx.ui.insp = true;
            clearOut();
            for (const x of body.querySelectorAll('.is-rolled'))
                x.classList.remove('is-rolled');
            if (res.back)
                return;
            if (res.no) {
                result.append(el('span', 'roll-no', res.no.n));
                float.classList.add('is-on');
                return;
            }
            const ev = res.events.find((e) => e.t === 'roll');
            if (!ev)
                return;
            b.classList.add('is-rolled');
            result.append(el('span', 'side-out-n', name), rollAt(el('b', 'side-out-v', String(ev.total)), ev.id), explainTap(ctx, el('small', 'side-out-d', diceText(ev)), ev));
            if (cmd.t === 'roll.save' || cmd.t === 'roll.check') {
                const t = cmd.t === 'roll.save' ? 'fail-save' : 'fail-check';
                rerollOffer(ctx, offer, ev.id, t);
            }
            float.classList.add('is-on');
        };
        const rb = (cls, label, v, cmd, prof, out) => {
            const b = btn('side-r ' + cls, () => roll(out || label, cmd, b));
            b.dataset.k = keyOf(cmd);
            const nm = el('span', 'side-r-n');
            if (prof !== undefined)
                nm.append(el('i', 'prof prof-' + String(prof).replace('.', '_')));
            nm.append(el('span', 'side-r-t', soft(label)));
            const val = el('b', 'side-r-v', signed(v));
            const m = autoMark(cmd);
            if (m) {
                b.dataset.adv = String(m.adv);
                if (m.why)
                    b.title = m.why;
            }
            b.append(val, nm);
            return b;
        };
        const autoMark = (cmd) => {
            const q = cmd.t === 'roll.init' ? { kind: 'init' } : cmd.t === 'roll.save' ? { kind: 'save', ab: cmd.ab }
                : cmd.skill ? { kind: 'skill', skill: cmd.skill } : { kind: 'check', ab: cmd.ab };
            const info = rollInfo(ctx.sheet, (q));
            const plus = info.dice.map((d) => (String(d.f).startsWith('-') ? '−' : '+') + String(d.f).replace(/^-/, '').replace(/^1d/, 'к').replace(/(\d+)d/, '$1к'));
            if (!info.adv && !plus.length)
                return null;
            const names = [...info.why.adv, ...info.why.dis, ...info.dice].map((x) => { var _a, _b; return ((_a = x.src) === null || _a === void 0 ? void 0 : _a.n) || ((_b = x.src) === null || _b === void 0 ? void 0 : _b.id); }).filter(Boolean);
            return { adv: info.adv, text: [info.adv > 0 ? '▲' : info.adv < 0 ? '▼' : '', ...plus].filter(Boolean).join(' '), why: [...new Set(names)].join(', ') };
        };
        const infoBtn = (label, fn) => {
            const b = btn('side-i', fn);
            b.textContent = 'i';
            b.setAttribute('aria-label', label);
            return b;
        };
        const infoRow = (n, text, src, prof, main) => {
            var _a;
            const r = el('div', 'si-row' + (main ? ' is-main' : ''));
            const nm = el('div', 'si-n');
            if (prof !== undefined)
                nm.append(el('i', 'prof prof-' + String(prof).replace('.', '_')));
            nm.append(el('span', '', n));
            const go = btn('si-go', () => { info.hide(); src.click(); });
            go.textContent = ((_a = (src.querySelector('.side-r-v')).firstChild) === null || _a === void 0 ? void 0 : _a.textContent) || '';
            go.setAttribute('aria-label', `Бросить: ${n} ${go.textContent}`);
            r.append(nm, go);
            if (text)
                r.append(el('div', 'si-t', text));
            return r;
        };
        const init = f ? f.mod.dex + (s.init - s.mod.dex) : s.init;
        const top = el('div', 'side-top');
        const initB = rb('is-init', 'Инициатива', init, { t: 'roll.init' });
        const initW = el('span', 'side-init');
        initW.append(initB, infoBtn('Что такое инициатива', () => info.show({
            title: 'Инициатива', sub: ruleTips.init.s,
            body: (box) => {
                for (const t of ruleTips.init.f.split('\n'))
                    box.append(el('p', 'drawer-text', t));
                box.append(infoRow('Бросить инициативу', '', initB, undefined, true));
            },
        })));
        top.append(formHead || initW, modeRow(ctx, () => { draw(); layout(); }, { compact: true }));
        p1.append(top);
        for (const ab of ABILITIES) {
            const box = el('section', 'side-ab');
            box.dataset.ab = ab;
            const grid = el('div', 'side-grid');
            const check = f ? f.mod[ab] + (((_d = (_c = s.checks) === null || _c === void 0 ? void 0 : _c[ab]) !== null && _d !== void 0 ? _d : s.mod[ab]) - s.mod[ab]) : (_f = (_e = s.checks) === null || _e === void 0 ? void 0 : _e[ab]) !== null && _f !== void 0 ? _f : s.mod[ab];
            const name = ABILITY_NAMES[ab];
            const chk = rb('is-check', name, check, { t: 'roll.check', ab }, undefined, `Проверка: ${name}`);
            chk.setAttribute('aria-label', `Проверка: ${name} ${signed(check)}`);
            chk.dataset.score = String(n.scores[ab]);
            grid.append(chk);
            const sv = rb('is-save', 'Спасбросок', n.saves[ab].v, { t: 'roll.save', ab }, n.saves[ab].prof ? 1 : 0, `Спасбросок: ${name}`);
            sv.setAttribute('aria-label', `Спасбросок: ${name} ${signed(n.saves[ab].v)}`);
            grid.append(sv);
            for (const [id, x] of Object.entries(SKILLS)) {
                if (x.ab !== ab)
                    continue;
                const k = n.skills[id];
                const b = rb('is-skill', x.n, k.v, { t: 'roll.check', ab, skill: id }, k.prof);
                b.dataset.skill = id;
                b.setAttribute('aria-label', `${x.n} (${ABILITY_OF[ab]}) ${signed(k.v)}`);
                grid.append(b);
            }
            if (f && ab === 'dex')
                grid.append(initB);
            const rows = Math.ceil(grid.children.length / 3);
            box.style.flexGrow = String(rows);
            box.style.maxHeight = rows * 56 + 'px';
            box.append(grid);
            const tx = abilityTexts[ab];
            box.append(infoBtn(`Что значит ${name}`, () => info.show({
                title: `${name} ${n.scores[ab]}`, sub: tx.lead,
                body: (sb) => {
                    sb.append(infoRow('Проверка', tx.chk, chk, undefined, true));
                    sb.append(infoRow('Спасбросок', tx.sv, sv, n.saves[ab].prof ? 1 : 0));
                    for (const b of (grid.querySelectorAll('.is-skill'))) {
                        const id = (b.dataset.skill);
                        sb.append(infoRow(SKILLS[id].n, skillTexts[id], b, n.skills[id].prof));
                    }
                    if (f && ab === 'dex')
                        sb.append(infoRow('Инициатива', ruleTips.init.s, initB));
                    sb.append(el('p', 'si-foot', ROLLS_FOOT));
                },
            })));
            p1.append(box);
        }
        const poly = !!f && ((_h = (_g = ctx.rules.spells.get(f.via)) === null || _g === void 0 ? void 0 : _g.form) === null || _h === void 0 ? void 0 : _h.kind) === 'poly';
        const all = poly ? [] : rollActs(ctx.rules, s, ctx.hero);
        const nowN = new Set(all.filter((a) => a.now && a.kind === 'act').map((a) => a.n));
        const acts = all.filter((a) => a.now || !nowN.has(a.n));
        if (acts.length) {
            const boost = el('section', 'side-boost');
            const hd = el('div', 'side-bh');
            const nNow = acts.filter((a) => a.now).length;
            const go = btn('side-go', () => {
                const at2 = body.classList.contains('is-p2');
                (body.querySelector(at2 ? '.side-p1' : '.side-p2')).scrollIntoView({ behavior: 'smooth' });
            });
            go.append(el('i', ''), el('span', 'side-go-1', 'Открыть'), el('span', 'side-go-2', 'Назад'));
            hd.append(el('b', 'side-bt', 'Усиления бросков'), el('span', 'side-bn', String(acts.length)), go);
            hd.addEventListener('click', (e) => {
                if ((e.target).closest('button') || !panel.classList.contains('is-two') || body.classList.contains('is-p2'))
                    return;
                (body.querySelector('.side-p2')).scrollIntoView({ behavior: 'smooth' });
            });
            boost.append(hd);
            boost.append(infoBtn('Что делают усиления бросков', () => info.show({
                title: 'Усиления бросков', sub: 'Нажатие на усиление сразу его включает. Ниже — что делает каждое; название открывает полное описание.',
                body: (sb) => {
                    for (const a of acts) {
                        const r = el('div', 'si-row');
                        const nm = el('div', 'si-n');
                        const ref = a.spell ? 'spell:' + a.spell : 'act:' + a.id;
                        const t = el('span', hasDesc(ctx, ref) ? 'mk-desc' : '', a.n);
                        if (hasDesc(ctx, ref)) {
                            t.dataset.desc = ref;
                            t.setAttribute('role', 'button');
                            t.tabIndex = 0;
                        }
                        nm.append(t);
                        r.append(nm, el('div', 'si-t', boostText(ctx, a)));
                        sb.append(r);
                    }
                },
            })));
            const fire = (cmd) => {
                const r = ctx.play(cmd);
                if (r.no) {
                    clearOut();
                    if (r.no.need)
                        askNeed(ctx, result, r.no, cmd, (c2) => { clearOut(); fire(c2); });
                    else
                        result.append(el('span', 'roll-no', r.no.n));
                    float.classList.add('is-on');
                    return;
                }
                played = true;
                ctx.redraw();
                draw();
                layout();
            };
            const cast = (cmd) => {
                clearOut();
                if (concAsk(ctx, result, cmd, () => { clearOut(); fire(cmd); }, clearOut)) {
                    float.classList.add('is-on');
                    return;
                }
                fire(cmd);
            };
            const readBoost = (a, o = {}) => info.show({
                title: a.n, sub: a.when,
                body: (sb) => {
                    sb.append(el('p', 'drawer-text', boostText(ctx, a)));
                    const ref = a.spell ? 'spell:' + a.spell : 'act:' + a.id;
                    if (hasDesc(ctx, ref)) {
                        const t = el('span', 'mk-desc', 'Описание полностью');
                        t.dataset.desc = ref;
                        t.setAttribute('role', 'button');
                        t.tabIndex = 0;
                        const p = el('p', 'drawer-text');
                        p.append(t);
                        sb.append(p);
                    }
                    if (o.why)
                        sb.append(el('p', 'si-foot', o.why));
                    const row = el('div', 'si-acts');
                    for (const v of o.nums || []) {
                        const b = btn('si-do', () => { info.hide(); fire({ t: 'use', act: a.id, opts: { v } }); });
                        b.textContent = `Поставить ${v}`;
                        row.append(b);
                    }
                    if (o.go && o.run && !o.nums) {
                        const run = o.run;
                        const b = btn('si-do', () => { info.hide(); run(); });
                        b.textContent = o.go;
                        row.append(b);
                    }
                    if (row.childElementCount)
                        sb.append(row);
                },
            });
            const armedIds = new Map(armedRolls(ctx).map((x) => [x.id, x]));
            const card = (a, cls, tap, hint) => {
                var _a;
                const b = btn('ft-card side-act' + (cls ? ' ' + cls : ''), tap);
                b.dataset.act = a.id;
                const n = el('span', 'ft-card-n');
                const sign = costSign(a.cost || '');
                if (sign)
                    n.append(sign);
                if (a.kind === 'spell' && a.lvl)
                    n.append(el('i', 'tk-lvl', roman(a.lvl)));
                n.append(el('span', 'ft-card-nm', a.n));
                const rid = a.res || a.free;
                const rr = rid ? (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[rid] : null;
                if (rr && rid)
                    n.append(resPipsEl(rid, rr));
                b.append(n);
                if (hint)
                    b.append(el('span', 'ft-card-h', hint));
                return b;
            };
            const group = (title, list) => {
                var _a, _b, _c, _d, _e;
                if (!list.length)
                    return;
                const g = el('div', 'side-pills side-cards');
                for (const a of list) {
                    const rr = a.res ? (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[a.res] : null;
                    const left = !rr && a.left !== undefined ? `осталось ${a.left}${a.max ? ` из ${a.max}` : ''}` : '';
                    const spent = rr && !rr.left ? 'потрачено, вернётся после отдыха' : '';
                    const gist = boostGist(ctx, a);
                    const armedAct = a.now && a.kind !== 'spell' ? (((_b = ctx.hero.state) === null || _b === void 0 ? void 0 : _b.act) || []).find((x) => x.id === a.id && x.left === 'roll') : null;
                    if (armedAct || (a.now && armedIds.has(a.id))) {
                        const v = (_c = armedAct === null || armedAct === void 0 ? void 0 : armedAct.opts) === null || _c === void 0 ? void 0 : _c.v;
                        const b = card(a, 'is-armed', () => readBoost(a, { go: 'Отключить', run: () => fire({ t: 'act.end', id: a.id }) }), v !== undefined ? `к20 = ${v} · отменить` : 'включено · отменить');
                        b.setAttribute('aria-pressed', 'true');
                        g.append(b);
                    }
                    else if (a.kind === 'portent') {
                        g.append(card(a, 'is-nums', () => readBoost(a, { nums: a.nums || [] }), ((_d = a.nums) === null || _d === void 0 ? void 0 : _d.length) ? `числа: ${a.nums.join(' · ')}` : 'числа будут после долгого отдыха'));
                    }
                    else if (a.now && (a.on || (a.kind === 'act' && (((_e = ctx.hero.state) === null || _e === void 0 ? void 0 : _e.act) || []).some((x) => x.id === a.id)))) {
                        g.append(card(a, 'is-on', () => readBoost(a), ['действует', gist].filter(Boolean).join(' · ')));
                    }
                    else if (a.now) {
                        const hint = a.kind === 'spell' ? [gist, a.lack || spellCost(a)].filter(Boolean).join(' · ') : spent || [gist, left].filter(Boolean).join(' · ');
                        const b = card(a, '', () => readBoost(a, { go: 'Включить', run: () => (a.kind === 'spell' ? cast(a.cmd) : fire(a.cmd)), why: a.lack || (a.left === 0 ? 'Запас кончился.' : '') }), hint);
                        if (a.left === 0 || a.lack)
                            b.classList.add('is-empty', 'is-spent');
                        g.append(b);
                    }
                    else {
                        const b = card(a, 'is-info', () => readBoost(a), spent || [a.when, left].filter(Boolean).join(' · '));
                        if (spent)
                            b.classList.add('is-spent');
                        g.append(b);
                    }
                }
                boost.append(el('div', 'side-lab', title), g);
            };
            group('Умения', acts.filter((a) => a.now && !a.item && a.kind !== 'spell'));
            group('Заклинания на себя', acts.filter((a) => a.kind === 'spell'));
            group('Предметы', acts.filter((a) => a.now && a.item));
            group('Сами предложат себя после броска', acts.filter((a) => !a.now));
            boost.dataset.now = String(nNow);
            p1.append(boost);
        }
    }
    return { open: show, close, get isOpen() { return open; }, panel, dim, prep, unprep };
}
