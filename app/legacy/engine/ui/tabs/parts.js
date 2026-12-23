// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/parts.js
import { resPipsEl } from '../res.js';
import { markInto, markText } from '../marks.js';
import { signed } from '../words.js';
import { offers, AFTER_ROLL } from '../../core/offers.js';
import { tipRow } from '../tips.js';
import { nameNode, descLink, actRef } from '../desc.js';
import { actRec } from '../../core/ctx.js';
import { inspReroll } from '../../core/derive.js';
import { explainTap } from '../roll-explain.js';
export function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls)
        e.className = cls;
    if (text !== undefined)
        e.textContent = text;
    return e;
}
export function btn(cls, onTap) {
    const b = (el('button', cls));
    b.type = 'button';
    b.addEventListener('click', onTap);
    return b;
}
export function useBtn(onTap, o = {}) {
    const b = btn('go use-btn', onTap);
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
        const n = links ? nameNode(v, 'val') : null;
        box.append(n instanceof HTMLElement ? n : el('span', 'val', v));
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
export function rollSheet(ctx, spec) {
    const subOf = () => {
        const mode = [ctx.adv === 1 ? 'с преимуществом' : ctx.adv === -1 ? 'с помехой' : '', ctx.ui.insp && !inspReroll(ctx.hero, ctx.rules) ? 'с вдохновением' : ''].filter(Boolean).join(', ');
        return [spec.sub, mode].filter(Boolean).join(' · ');
    };
    ctx.drawer.show({
        title: spec.title, sub: subOf(),
        body: (box) => {
            var _a;
            const subFix = () => {
                var _a;
                const head = ((_a = box.closest('.drawer')) === null || _a === void 0 ? void 0 : _a.querySelector('.drawer-sub'));
                if (!head)
                    return;
                head.textContent = subOf();
                head.hidden = !head.textContent;
            };
            if (spec.mode)
                box.append(modeRow(ctx, () => rollSheet(ctx, spec)));
            if (spec.text)
                say(box, spec.text);
            const list = el('div', 'rolls');
            for (const r of spec.rows) {
                const b = btn('roll', () => {
                    const insp = ctx.ui.insp && !inspReroll(ctx.hero, ctx.rules) && (r.cmd.t === 'roll.check' || r.cmd.t === 'roll.save') ? { insp: true } : {};
                    const res = ctx.play({ ...r.cmd, ...(ctx.adv ? { adv: ctx.adv } : {}), ...insp }, (r2) => { subFix(); shown(r2); });
                    if (!res.no && insp.insp) {
                        ctx.ui.insp = false;
                        ctx.redraw();
                    }
                    subFix();
                    shown(res);
                });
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
                const n = el('span', 'roll-n');
                if (r.prof !== undefined)
                    n.append(el('i', 'prof prof-' + String(r.prof).replace('.', '_')));
                n.append(r.n);
                const out = el('span', 'roll-out');
                b.append(n, el('b', 'roll-v', signed(r.v)), out);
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
    var _a, _b, _c, _d, _e, _f, _g;
    box.replaceChildren();
    if ((_a = ctx.trayMore) === null || _a === void 0 ? void 0 : _a.call(ctx, roll, t))
        return;
    for (const o of offers(ctx.hero, { t, roll }, ctx.rules).list) {
        if (o.kind === 'spend' && o.can) {
            const b = btn('cond-b rr-go rr-spend', () => {
                const r = ctx.play(o.cmd);
                if (r.no) {
                    b.replaceWith(el('p', 'roll-no', r.no.n));
                    return;
                }
                const e = (ctx.hero.log || []).find((x) => x.id === roll);
                ctx.redraw();
                b.replaceWith(el('p', 'gr-note', `${o.n}: теперь ${e ? `${e.total}${e.pass ? ', успех' : ''} (${diceText(e)})` : ''}.`));
            });
            b.textContent = String(o.roll).startsWith('-') ? `Вычесть: ${o.n} ${rollWord(String(o.roll).slice(1))}` : `Добавить: ${o.n} ${rollWord(o.roll)}`;
            box.append(b);
            continue;
        }
        if (o.kind !== 'act' || !o.can)
            continue;
        const hook = (_c = (_b = ctx.rules.acts.get(o.id)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.hook;
        const re = hook === 'reroll-fail';
        if (!re && !(AFTER_ROLL.has(hook) && ((_e = (_d = o.cmd) === null || _d === void 0 ? void 0 : _d.opts) === null || _e === void 0 ? void 0 : _e.roll) === roll))
            continue;
        const rid = ((_f = (ctx.sheet.acts || []).find((a) => a.id === o.id)) === null || _f === void 0 ? void 0 : _f.res) || o.id;
        const rr = (_g = ctx.sheet.res) === null || _g === void 0 ? void 0 : _g[rid];
        const more = '';
        const b = btn('cond-b rr-go', () => {
            const r = ctx.play(re ? { t: 'reroll', roll, via: o.id } : o.cmd);
            if (r.no) {
                b.replaceWith(el('p', 'roll-no', r.no.n));
                return;
            }
            const e = (ctx.hero.log || []).find((x) => x.id === roll);
            ctx.redraw();
            const now = e ? `${e.total}${e.pass ? ', успех' : ''} (${diceText(e)})` : '';
            b.replaceWith(el('p', 'gr-note', re ? `${o.n}: новый бросок ${now}. Берётся он, даже если хуже.` : `${o.n}: теперь ${now}.`));
        });
        b.textContent = re ? `Провалили? ${o.n}: перебросить${more}`
            : hook === 'lucky' ? `${o.n}: ещё к20, возьмётся больший${more}`
                : hook === 'roll-pass' ? `Провалили? ${o.n}: считать успехом${more}`
                    : hook === 'roll-twenty' ? `Провалили? ${o.n}: на к20 считать 20${more}`
                        : `${o.n}: прибавить ${rollWord(o.roll)}${more}`;
        if (rr)
            b.append(resPipsEl(rid, rr));
        box.append(b);
    }
    portentOffer(ctx, box, roll);
}
function portentOffer(ctx, box, roll) {
    var _a, _b;
    const nums = ((_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.dice) === null || _b === void 0 ? void 0 : _b.portent) || [];
    const e = (ctx.hero.log || []).find((x) => x.id === roll);
    if (!nums.length || !e || e.nat === undefined || !(ctx.sheet.acts || []).some((a) => a.id === 'portent'))
        return;
    const row = el('div', 'rr-portent');
    row.append(el('span', 'rr-portent-h', 'Заменить Знамением'));
    for (const v of [...new Set(nums)]) {
        const b = btn('cond-b rr-go rr-num', () => {
            var _a;
            const r = ctx.play({ t: 'use', act: 'portent', opts: { v, roll } });
            if (r.no) {
                row.replaceWith(el('p', 'roll-no', r.no.n));
                return;
            }
            const now = (ctx.hero.log || []).find((x) => x.id === roll);
            ctx.redraw();
            row.replaceWith(el('p', 'gr-note', `Знамение: к20 стал ${v}. Итог ${(_a = now === null || now === void 0 ? void 0 : now.total) !== null && _a !== void 0 ? _a : ''}.`));
        });
        b.textContent = String(v);
        b.setAttribute('aria-label', `Заменить Знамением: к20 станет ${v}`);
        row.append(b);
    }
    box.append(row);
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
    var _a, _b;
    const fit = () => {
        var _a, _b;
        if (!box.isConnected) {
            removeEventListener('resize', fit);
            (_b = (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.removeEventListener) === null || _b === void 0 ? void 0 : _b.call(_a, 'loadingdone', fit);
            return;
        }
        box.style.removeProperty(name);
        let k = 1;
        for (const n of (box.querySelectorAll(sel))) {
            const r = room(n) - 2;
            if (n.scrollWidth > r)
                k = Math.min(k, r / n.scrollWidth);
        }
        if (k < 1)
            box.style.setProperty(name, String(Math.floor(k * 100) / 100));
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
    var _a, _b, _c, _d;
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
        const what = dice ? `${sign} к следующему: ${roll(k)}` : `${adv > 0 ? 'преимущество' : 'помеха'} на ${roll(k) === 'бросок к20' ? 'следующий бросок' : `следующ${roll(k) === 'атаку' ? 'ую атаку' : roll(k) === 'спасбросок' ? 'ий спасбросок' : 'ую проверку'}`}`;
        const view = (((_c = ctx.sheet) === null || _c === void 0 ? void 0 : _c.acts) || []).find((x) => x.id === a.id);
        out.push({ id: a.id, n: rec.n || (view === null || view === void 0 ? void 0 : view.n) || ((_d = view === null || view === void 0 ? void 0 : view.src) === null || _d === void 0 ? void 0 : _d.n) || a.id, adv, what, own: a.src !== 'other', ref: actRef(ctx, a) });
    }
    return out;
}
export function setMode(ctx, v) {
    const armed = armedRolls(ctx);
    const auto = armed.reduce((s, a) => (a.adv && !s ? a.adv : s), 0);
    if (auto > 0 && v < 1) {
        let did = false;
        for (const a of armed.filter((x) => x.own && x.adv > 0))
            did = !ctx.play({ t: 'act.end', id: a.id }).no || did;
        if (did)
            ctx.redraw();
    }
    ctx.setAdv(v);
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
    const mode = el('div', 'row mode ft-mode');
    mode.setAttribute('role', 'radiogroup');
    const armed = armedRolls(ctx);
    const auto = armed.reduce((s, a) => (a.adv && !s ? a.adv : s), 0);
    const drop = (which) => {
        let did = false;
        for (const a of armed.filter(which))
            did = !ctx.play({ t: 'act.end', id: a.id }).no || did;
        if (did)
            ctx.redraw();
    };
    for (const [v, n] of ([[-1, 'Помеха'], [0, 'Обычный'], [1, 'Преимущество']])) {
        const b = btn('mode-b' + (v > 0 ? ' mode-adv' : v < 0 ? ' mode-dis' : ''), () => {
            setMode(ctx, v);
            redo();
        });
        b.textContent = n;
        b.setAttribute('role', 'radio');
        const by = armed.filter((a) => a.adv === v && v !== 0);
        const on = ctx.adv ? ctx.adv === v : auto ? auto === v : v === 0;
        b.setAttribute('aria-checked', String(on));
        if (on)
            b.classList.add('is-on');
        if (on && auto === v && v !== 0 && !ctx.adv) {
            b.classList.add('is-auto');
            if (o.compact) {
                const names = by.map((a) => a.n);
                const tag = el('small', 'mode-by', names[0] + (names.length > 1 ? ` +${names.length - 1}` : ''));
                tag.title = names.join(', ');
                b.textContent = '';
                const word = el('span', 'mode-n', n);
                b.append(word, tag);
                requestAnimationFrame(() => {
                    let px = parseFloat(getComputedStyle(word).fontSize) || 12;
                    while (word.scrollWidth > word.clientWidth + 0.5 && px > 8) {
                        px -= 0.5;
                        word.style.fontSize = px + 'px';
                    }
                });
            }
        }
        mode.append(b);
    }
    wrap.append(mode);
    MODE_MAKE.set(wrap, () => modeRow(ctx, redo, o));
    if (o.compact)
        return wrap;
    for (const a of armed) {
        const line = el('div', 'mode-armed');
        line.dataset.act = a.id;
        line.append(descLink(ctx, a.n, a.ref), el('span', '', a.what));
        if (a.own) {
            const x = btn('mode-x', () => { drop((y) => y.id === a.id); redo(); });
            x.textContent = 'Отменить';
            line.append(x);
        }
        wrap.append(line);
    }
    return wrap;
}
export function heroPic(ctx) {
    var _a, _b;
    const pic = el('div', 'ch-pic');
    const face = (_a = ctx.hero.who) === null || _a === void 0 ? void 0 : _a.portrait;
    if (face) {
        const img = (el('img', 'ch-face'));
        img.src = face;
        img.alt = '';
        pic.append(img);
    }
    else
        pic.append(el('span', 'ch-mono', (((_b = ctx.hero.who) === null || _b === void 0 ? void 0 : _b.name) || '?').trim().charAt(0).toUpperCase()));
    return pic;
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
