// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/parts.js
import { el, btn } from '../dom.js';
import { markInto, markText } from '../marks.js';
import { signed } from '../words.js';
import { offers, AFTER_ROLL } from '../../core/offers.js';
import { tipRow } from '../tips.js';
import { descLink, descSheet, actRef, nameTag } from '../desc.js';
import { actRec } from '../../core/ctx.js';
import { inspReroll } from '../../core/derive.js';
import { rollInfo } from '../../core/rolls.js';
import { sayLine } from '../remind.js';
import { explainTap } from '../roll-explain.js';
import { advSwitch } from '../kit.js';
import { deedBtn, linkBtn } from '../buttons.js';
import { tagEl, rollRow, numTop } from '../nums.js';
import { tile, wayTile } from '../tile.js';
import { tray, settle } from '../picks.js';
export { el, btn };
export function useBtn(onTap, o = {}) {
    const b = deedBtn('', onTap, 'use-btn');
    b.append(el('span', 'use-btn-t', o.label || 'Использовать'));
    if (o.mark) {
        const m = el('span', 'use-btn-mark');
        m.setAttribute('aria-hidden', 'true');
        m.append(o.mark);
        b.append(m);
    }
    if (o.say)
        b.setAttribute('aria-label', `${o.label || 'Использовать'}: ${o.say}`);
    if (o.spent)
        b.classList.add('is-spent');
    if (o.off)
        b.disabled = true;
    return b;
}
export function warnNote(text) {
    const p = el('p', 'ft-note warn', text);
    p.setAttribute('role', 'alert');
    return p;
}
export function vals(cls, values, none = 'нет', links = true) {
    const box = el('span', ('vals ' + cls).trim());
    if (!values.length) {
        box.classList.add('is-empty');
        box.append(el('span', 'val-none', none));
        return box;
    }
    values.forEach((v, i) => {
        box.append(links ? nameTag(v) : tagEl(v));
        if (i < values.length - 1)
            box.append(el('span', 'val-sep', ', '));
    });
    return box;
}
export function say(box, text) {
    for (const t of text.split('\n')) {
        const p = el('p', 'drawer-text');
        p.dataset.mk = '1';
        p.append(markText(t));
        box.append(p);
    }
}
export function sayMarked(box, text, o) {
    markInto(box, text, o);
}
const MODE_HOW = { [-1]: 'помеха. Летят два кубика, считается меньший', 1: 'преимущество. Летят два кубика, считается больший' };
const askOf = (cmd) => ({ kind: cmd.t === 'roll.init' ? 'init' : cmd.t === 'roll.save' ? 'save' : cmd.skill ? 'skill' : 'check', ab: cmd.ab, skill: cmd.skill, tool: cmd.tool });
function modeWhy(ctx, box, rows) {
    var _a;
    box.replaceChildren();
    const hand = ctx.adv;
    const by = new Map();
    for (const r of rows) {
        const i = rollInfo(ctx.sheet, (askOf(r.cmd)));
        const mine = [{ src: { n: 'Ваш выбор', kind: 'over' } }];
        const dis = [...i.why.dis, ...(hand < 0 ? mine : [])], adv = [...(((_a = i.why.noadv) === null || _a === void 0 ? void 0 : _a.length) ? [] : i.why.adv), ...(hand > 0 ? mine : [])];
        const both = dis.length && adv.length;
        for (const [list, v] of ([[dis, both ? 'помеха' : MODE_HOW[-1]], [adv, both ? 'преимущество. Вместе с помехой они гасят друг друга: летит один кубик' : MODE_HOW[1]]])) {
            const e = by.get(v) || { src: [], rows: [] };
            for (const x of list)
                if (x.src && !e.src.some((y) => y.n === x.src.n))
                    e.src.push(x.src);
            if (list.length)
                by.set(v, { ...e, rows: [...e.rows, r.n] });
        }
    }
    for (const [v, e] of by)
        box.append(sayLine(ctx, 'mode', e.src, (e.rows.length < rows.length ? e.rows.join(', ') + ', ' : '') + v));
}
export function rollSheet(ctx, spec) {
    const subOf = () => {
        const mode = [ctx.ui.insp && !inspReroll(ctx.hero, ctx.rules) ? 'с вдохновением' : ''].filter(Boolean).join(', ');
        return [spec.sub, mode].filter(Boolean).join(' · ');
    };
    ctx.drawer.show({
        title: spec.title, sub: subOf(),
        body: (box) => {
            var _a;
            const why = el('div', '');
            const subFix = () => {
                var _a;
                modeWhy(ctx, why, spec.rows);
                const head = ((_a = box.closest('.drawer')) === null || _a === void 0 ? void 0 : _a.querySelector('.drawer-sub'));
                if (!head)
                    return;
                head.textContent = subOf();
                head.hidden = !head.textContent;
            };
            if (spec.mode)
                box.append(modeRow(ctx, () => rollSheet(ctx, spec)));
            if (spec.tile)
                box.append(numTop(spec.tile, spec.from || ''));
            if (spec.text)
                say(box, spec.text);
            modeWhy(ctx, why, spec.rows);
            box.append(why);
            const list = el('div', 'rolls');
            for (const r of spec.rows) {
                const { b, out } = rollRow(r.n, signed(r.v), () => {
                    const insp = ctx.ui.insp && !inspReroll(ctx.hero, ctx.rules) && (r.cmd.t === 'roll.check' || r.cmd.t === 'roll.save') ? { insp: true } : {};
                    const res = ctx.play({ ...r.cmd, ...(ctx.adv ? { adv: ctx.adv } : {}), ...insp }, (r2) => { subFix(); shown(r2); });
                    if (!res.no && insp.insp) {
                        ctx.ui.insp = false;
                        ctx.redraw();
                    }
                    subFix();
                    shown(res);
                }, { prof: r.prof });
                const shown = (res) => {
                    const ev = res.events.find((e) => e.t === 'roll');
                    out.replaceChildren();
                    if (res.no) {
                        out.append(el('span', 'roll-no', res.no.n));
                        return;
                    }
                    if (!ev)
                        return;
                    out.append(el('b', 'roll-total', String(ev.total)), explainTap(ctx, el('small', 'roll-dice', diceText(ev)), ev));
                    b.classList.add('is-rolled');
                    if (r.cmd.t === 'roll.save' || r.cmd.t === 'roll.check')
                        rerollOffer(ctx, foot, ev.id, r.cmd.t === 'roll.save' ? 'fail-save' : 'fail-check');
                };
                list.append(b);
            }
            const foot = el('div', 'rr-box');
            box.append(list, foot);
            if (spec.foot)
                box.append(el('p', 'drawer-foot', spec.foot));
            (_a = spec.more) === null || _a === void 0 ? void 0 : _a.call(spec, box);
            if (spec.mode)
                tipRow(ctx, box, ['adv', 'd20']);
        },
    });
}
export function rerollOffer(ctx, box, roll, t = 'fail-save') {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    box.replaceChildren();
    if ((_a = ctx.trayMore) === null || _a === void 0 ? void 0 : _a.call(ctx, roll, t))
        return;
    const row = tray('roll.after');
    for (const o of offers(ctx.hero, { t, roll }, ctx.rules).list) {
        if (o.kind === 'spend' && o.can) {
            const neg = String(o.roll).startsWith('-');
            const b = wayTile(o.n, neg ? `вычесть ${rollWord(String(o.roll).slice(1))}` : `прибавить ${rollWord(o.roll)}`, () => {
                const r = ctx.play(o.cmd);
                if (r.no) {
                    b.replaceWith(el('p', 'roll-no', r.no.n));
                    return;
                }
                const e = (ctx.hero.log || []).find((x) => x.id === roll);
                ctx.redraw();
                b.replaceWith(el('p', 'gr-note', `${o.n}: теперь ${e ? `${e.total}${e.pass ? ', успех' : ''} (${diceText(e)})` : ''}.`));
            }, 'rr-go rr-spend');
            row.append(b);
            continue;
        }
        if (o.kind === 'back') {
            const b = wayTile(o.n, 'проверка всё равно не удалась', () => {
                const r = ctx.play(o.cmd);
                ctx.redraw();
                b.replaceWith(el('p', 'gr-note', r.no ? r.no.n : 'Кость вернулась.'));
            }, 'rr-go');
            row.append(b);
            continue;
        }
        if (o.kind !== 'act' || !o.can)
            continue;
        const hook = (_c = (_b = ctx.rules.acts.get(o.id)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.hook;
        const to = (_e = (_d = ctx.rules.acts.get(o.id)) === null || _d === void 0 ? void 0 : _d.a) === null || _e === void 0 ? void 0 : _e.to;
        const re = hook === 'reroll-fail';
        if (!re && !(AFTER_ROLL.has(hook) && ((_g = (_f = o.cmd) === null || _f === void 0 ? void 0 : _f.opts) === null || _g === void 0 ? void 0 : _g.roll) === roll))
            continue;
        const act = (ctx.sheet.acts || []).find((a) => a.id === o.id);
        for (const v of hook === 'add-to-roll' && ((_h = o.need) === null || _h === void 0 ? void 0 : _h.field) === 'n' ? (o.need.from) : [undefined]) {
            const what = re ? 'провалили? перебросить'
                : hook === 'lucky' ? 'ещё к20, берётся больший'
                    : hook === 'roll-pass' ? 'провалили? считать успехом'
                        : hook === 'roll-twenty' ? (to ? `на к20 считать ${to}` : 'провалили? на к20 считать 20')
                            : `прибавить ${v !== null && v !== void 0 ? v : rollWord(o.roll)}`;
            const go = () => {
                var _a;
                const r = ctx.play(re ? { t: 'reroll', roll, via: o.id } : v === undefined ? o.cmd : { ...o.cmd, opts: { ...(_a = o.cmd) === null || _a === void 0 ? void 0 : _a.opts, n: v } });
                if (r.no) {
                    b.replaceWith(el('p', 'roll-no', r.no.n));
                    return;
                }
                const e = (ctx.hero.log || []).find((x) => x.id === roll);
                ctx.redraw();
                const now = e ? `${e.total}${e.pass ? ', успех' : ''} (${diceText(e)})` : '';
                b.replaceWith(el('p', 'gr-note', re ? `${o.n}: новый бросок ${now}. Берётся он, даже если хуже.` : `${o.n}: теперь ${now}.`));
            };
            const b = act ? tile(ctx, { kind: 'act', act }, go, { cls: 'rr-go', state: what }) : wayTile(o.n, what, go, 'rr-go');
            row.append(b);
        }
    }
    if (row.children.length)
        box.append(settle(row));
}
function rollWord(f) {
    const s = String(f !== null && f !== void 0 ? f : '').replace(/(\d*)d(?=\d|\()/g, (_m, n) => `${n === '1' ? '' : n}к`).replace(/\s+/g, ' ').trim();
    return /^\d+$/.test(s) ? `+${s}` : s || 'кость';
}
export function diceText(ev) {
    const used = ev.dice.filter((d) => !d.off).map((d) => d.v);
    const off = ev.dice.filter((d) => d.off).map((d) => d.v);
    const plus = (ev.plus || []).map((p) => `${p.n || 'кость'} ${p.neg ? '−' : '+'}${p.v}`);
    return `к20: ${used.join(', ')}${off.length ? ` (${off.join(', ')} не в счёт)` : ''}${plus.length ? `; ${plus.join(', ')}` : ''}`;
}
export function scrollNear(e) {
    for (let p = e.parentElement; p && !p.classList.contains('sheet'); p = p.parentElement) {
        if (p.scrollHeight <= p.clientHeight + 1 || !/auto|scroll/.test(getComputedStyle(p).overflowY))
            continue;
        const a = e.getBoundingClientRect(), b = p.getBoundingClientRect();
        if (a.bottom > b.bottom)
            p.scrollTop += Math.min(a.bottom - b.bottom, a.top - b.top);
        else if (a.top < b.top)
            p.scrollTop -= b.top - a.top;
        return;
    }
}
export function fitLabels(box, sel, name, room) {
    return keepFit(box, sel, () => {
        box.style.removeProperty(name);
        let k = 1;
        for (const n of (box.querySelectorAll(sel))) {
            const r = room(n) - 2;
            if (n.scrollWidth > r)
                k = Math.min(k, r / n.scrollWidth);
        }
        if (k < 1)
            box.style.setProperty(name, String(Math.floor(k * 100) / 100));
    });
}
export function keepFit(box, sel, make) {
    var _a, _b;
    const fit = () => {
        var _a, _b;
        if (!box.isConnected) {
            removeEventListener('resize', fit);
            (_b = (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.removeEventListener) === null || _b === void 0 ? void 0 : _b.call(_a, 'loadingdone', fit);
            return;
        }
        make();
    };
    requestAnimationFrame(fit);
    const done = () => { fit(); box.dataset.fit = '1'; };
    const first = (box.querySelector(sel));
    if (document.fonts && first) {
        (_b = (_a = document.fonts).addEventListener) === null || _b === void 0 ? void 0 : _b.call(_a, 'loadingdone', fit);
        document.fonts.load(getComputedStyle(first).font, first.textContent || 'Т')
            .catch(() => { })
            .then(() => requestAnimationFrame(done));
    }
    else
        requestAnimationFrame(done);
    addEventListener('resize', fit);
    return fit;
}
export function armedRolls(ctx) {
    var _a, _b, _c, _d, _e;
    const out = [];
    for (const a of ((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []) {
        const rec = actRec(ctx.rules, a);
        if (!(rec === null || rec === void 0 ? void 0 : rec.eff) || (a.left !== 'roll' && !rec.eff.once))
            continue;
        if (rec.eff.spend && !a.go)
            continue;
        const mods = rec.eff.mods || [];
        const adv = mods.some((m) => /^adv\./.test(m.k)) ? 1 : mods.some((m) => /^dis\./.test(m.k)) ? -1 : 0;
        const dice = mods.find((m) => typeof m.v === 'string' && /d\d/.test(m.v));
        const roll = (k) => /^adv\.d20|^dis\.d20/.test(k) ? 'бросок к20' : /attack|^atk/.test(k) ? 'атаку' : /save/.test(k) ? 'спасбросок' : 'проверку';
        const k = ((_b = (dice || mods[0])) === null || _b === void 0 ? void 0 : _b.k) || 'adv.d20';
        const sign = dice ? `${String(dice.v).startsWith('-') ? '−' : '+'}${String(dice.v).replace(/^-/, '').replace(/^1d/, 'к').replace(/(\d+)d/, '$1к')}` : '';
        const what = a.id === 'portent-self' && ((_c = a.opts) === null || _c === void 0 ? void 0 : _c.v) !== undefined ? `${a.opts.v} вместо кубика на попадание, проверку или спасбросок` : dice ? `${sign} к следующему: ${roll(k)}` : `${adv > 0 ? 'преимущество' : 'помеха'} на ${roll(k) === 'бросок к20' ? 'следующий бросок' : `следующ${roll(k) === 'атаку' ? 'ую атаку' : roll(k) === 'спасбросок' ? 'ий спасбросок' : 'ую проверку'}`}`;
        const view = (((_d = ctx.sheet) === null || _d === void 0 ? void 0 : _d.acts) || []).find((x) => x.id === a.id);
        out.push({ id: a.id, n: rec.n || (view === null || view === void 0 ? void 0 : view.n) || ((_e = view === null || view === void 0 ? void 0 : view.src) === null || _e === void 0 ? void 0 : _e.n) || a.id, adv, what, own: a.src !== 'other', ref: actRef(ctx, a) });
    }
    return out;
}
export function setMode(ctx, v, from) {
    const armed = armedRolls(ctx);
    const auto = armed.reduce((s, a) => (a.adv && !s ? a.adv : s), 0);
    if (auto > 0 && v < 1) {
        let did = false;
        for (const a of armed.filter((x) => x.own && x.adv > 0))
            did = !ctx.stay('сменили режим, бросок впереди', () => ctx.play({ t: 'act.end', id: a.id })).no || did;
        if (did)
            ctx.redraw();
    }
    ctx.setAdv(v, from);
}
const MODE_MAKE = new WeakMap();
export function modeRefresh(root) {
    for (const w of root.querySelectorAll('.mode-wrap')) {
        const make = MODE_MAKE.get(w);
        if (make)
            w.replaceWith(make());
    }
}
export function modeRow(ctx, redo, o = {}) {
    const wrap = el('div', 'mode-wrap');
    const armed = armedRolls(ctx);
    const auto = armed.reduce((s, a) => (a.adv && !s ? a.adv : s), 0);
    const on = ctx.adv || auto;
    const by = armed.filter((a) => a.adv === on);
    wrap.append(advSwitch({ on, by: ctx.adv ? [] : by.map((a) => a.n) }, (v) => {
        if (!v && on && !ctx.adv && !by.some((a) => a.own)) {
            const a = by.find((x) => x.ref);
            wrap.replaceWith(modeRow(ctx, redo, o));
            if (a === null || a === void 0 ? void 0 : a.ref)
                descSheet(ctx, a.ref);
            return;
        }
        setMode(ctx, v, o.compact ? 'side' : undefined);
        redo();
    }));
    MODE_MAKE.set(wrap, () => modeRow(ctx, redo, o));
    if (!o.compact)
        for (const a of armed.filter((x) => !x.adv)) {
            const line = el('div', 'mode-armed');
            line.dataset.act = a.id;
            line.append(descLink(ctx, a.n, a.ref), el('span', '', a.what));
            if (a.own) {
                line.append(linkBtn('Отменить', () => { if (!ctx.stay('сняли кость с броска, а бросок впереди', () => ctx.play({ t: 'act.end', id: a.id })).no)
                    ctx.redraw(); redo(); }, 'mode-x'));
            }
            wrap.append(line);
        }
    return wrap;
}
export function picBox(face, cls = '') {
    const pic = el('div', 'ch-pic' + cls);
    pic.append(face, el('i', 'ch-frame'));
    return pic;
}
export function heroPic(ctx) {
    var _a, _b;
    const face = (_a = ctx.hero.who) === null || _a === void 0 ? void 0 : _a.portrait;
    if (face) {
        const img = (el('img', 'ch-face'));
        img.src = face;
        img.alt = '';
        return picBox(img);
    }
    return picBox(el('span', 'ch-mono', (((_b = ctx.hero.who) === null || _b === void 0 ? void 0 : _b.name) || '?').trim().charAt(0).toUpperCase()));
}
export function soft(text) {
    const V = 'аеёиоуыэюя';
    const isV = (c) => V.includes(c.toLowerCase());
    const isL = (c) => /[а-яё]/i.test(c);
    return String(text).replace(/[А-Яа-яЁё]{11,}/g, (w) => {
        let out = '';
        for (let i = 0; i < w.length; i++) {
            if (i >= 3 && i <= w.length - 3) {
                const a = w[i - 1], b = w[i], c = w[i + 1];
                const cons = isL(b) && !isV(b) && !/[ьъй]/i.test(b);
                if ((isV(a) && cons && isV(c)) || (cons && a.toLowerCase() === b.toLowerCase()))
                    out += '\u00ad';
            }
            out += w[i];
        }
        return out;
    });
}
