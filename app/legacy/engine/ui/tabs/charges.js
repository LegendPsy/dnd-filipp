// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/charges.js
import { evaluate } from '../../format/formula.js';
import { shownBy } from '../../core/says.js';
import { triggerText } from '../../core/offers.js';
import { plural, roman, span, spellFacts } from '../words.js';
import { textsOf } from '../texts.js';
import { tellOf } from '../tell.js';
import { el, btn, useBtn } from './parts.js';
import { costPips, resPipsEl, leftOf } from '../res.js';
import { tileRes, tilePay, payMarks, tileOf } from '../tile.js';
import { actRef } from '../desc.js';
import { goLabel, askNeed, noLine, rollsLine, concAsk, saveWords, actRollWords, actSheet, useMark, inWin, useHead, useOne, useOneDone, blowCmd, blowNext, blowSteps } from './fight.js';
import { softBtn } from '../kit.js';
import { throwOrUse } from '../throw-card.js';
const BACK = { dawn: 'на рассвете', dusk: 'на закате', short: 'после короткого отдыха', long: 'после продолжительного отдыха', never: 'не возвращается' };
const COST_WORDS = { action: 'действие', bonus: 'бонусное действие', reaction: 'реакция', free: 'без траты действия' };
export const whenLine = (raw) => `Когда: ${[...new Set(([]).concat(raw.when).map((w) => triggerText(w).replace(/\s*\(.*\)$/, '')))].join(' или ')}.`;
export const chargesWord = (n) => `${n} ${plural(n, 'заряд', 'заряда', 'зарядов')}`;
export function itemSpells(ctx, uid) {
    return (ctx.sheet.acts || []).filter((a) => a.item === uid && a.spell && a.ok !== false);
}
const CONC_END = /(?:; нужна концентрация|(?:,| или)(?: при потере(?: вашей)? концентрации| когда вы (?:теряете|потеряете) концентрацию)| по истечении минуты или при потере вашей концентрации)/g;
export function itemSpellFacts(ctx, a) {
    var _a, _b, _c, _d;
    const rec = ctx.rules.spells.get(a.spell), raw = ((_a = ctx.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) || a, t = textsOf(ctx.rules).spell(rec.id);
    const f = spellFacts(rec, (_c = (_b = ctx.sheet.attacks) === null || _b === void 0 ? void 0 : _b.find((x) => x.with === rec.id)) === null || _c === void 0 ? void 0 : _c.far, ctx.sheet);
    const me = ((_d = raw.tgt) === null || _d === void 0 ? void 0 : _d.self) === 'only';
    let text = String((t === null || t === void 0 ? void 0 : t.f) || (t === null || t === void 0 ? void 0 : t.s) || '');
    if (raw.spellDur)
        text = text.replace(/\{e\|Когда кончается:([^};]*)(;[^}]*)?\}/, (_, __, tail) => `{e|Когда кончается: ${raw.noConc || !rec.conc ? '' : 'при потере концентрации или '}когда выйдет срок, ${span(raw.spellDur)}${tail && !/концентрац/.test(tail) ? tail : '.'}}`);
    else if (raw.noConc)
        text = text.replace(/\{e\|[^}]*\}/g, (x) => x.replace(CONC_END, ''));
    if (raw.noConc) {
        const till = (was) => (raw.spellDur ? ` (${span(`upto ${raw.spellDur}`)})` : was || '');
        text = text.replace(/(П|п)ока(?: вы)? держите концентрацию( \([^)]*\))?/g, (_, c, was) => `${c}ока заклинание действует${till(was)}`).replace(/, концентрация\)/g, ')');
    }
    const note = raw.note ? raw.note[0].toUpperCase() + raw.note.slice(1) + (/[.!?]$/.test(raw.note) ? '' : '.') : '';
    return {
        time: raw.cost === 'special' ? '' : COST_WORDS[raw.cost] || (/^\d+ /.test(raw.cost || '') ? span(raw.cost) : f.time),
        range: me ? 'на себя' : f.range, dur: raw.spellDur ? span(raw.spellDur) : f.dur,
        dc: a.dc !== undefined && (rec.save || /спасброс/i.test(text)) ? `Сл ${a.dc}` : '',
        text, own: note, notes: [note, rec.conc && raw.noConc ? 'Вещь держит заклинание сама: концентрация не нужна.' : ''].filter(Boolean),
    };
}
const nPay = (a) => (a.pay || []).find((p) => p.charges === 'n');
export function spellCost(ctx, a) {
    var _a, _b;
    const p = (a.pay || [])[0];
    if ((p === null || p === void 0 ? void 0 : p.charges) === 'n')
        return `${p.min}–${p.max} ${plural(p.max, 'заряд', 'заряда', 'зарядов')}, круг растёт`;
    if ((p === null || p === void 0 ? void 0 : p.charges) !== undefined)
        return chargesWord(Number(p.charges));
    if ((p === null || p === void 0 ? void 0 : p.item) !== undefined && a.res === undefined)
        return 'одна штука, вещь уходит';
    const r = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[(_b = a.res) !== null && _b !== void 0 ? _b : p === null || p === void 0 ? void 0 : p.res];
    if (r) {
        const on = [].concat(r.on || []);
        const when = on.includes('never') ? 'всего' : on.includes('days') ? 'за срок из описания' : on.includes('dawn') ? 'до рассвета' : on.includes('short') ? 'до отдыха' : '';
        return `${r.max === 1 ? 'раз' : `${r.max} ${plural(r.max, 'раз', 'раза', 'раз')}`} ${when}${(p === null || p === void 0 ? void 0 : p.res) ? ' на всё вместе' : ''} · ${leftOf(r.left)}`;
    }
    return 'сколько угодно';
}
export function daysBack(ctx, a, again) {
    var _a;
    const r = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[a.res];
    if (!r || r.left >= r.max || ![].concat(r.on || []).includes(('days')))
        return null;
    const b = softBtn('Срок прошёл: снова готово', () => {
        if (ctx.play({ t: 'res.set', res: a.res, used: 0 }).no)
            return;
        ctx.redraw();
        again();
    });
    b.dataset.days = a.id;
    return b;
}
export function spendMarkOf(ctx, a) {
    var _a;
    const parts = [];
    const res = tileRes(ctx, a);
    if (res) {
        const m = res.price ? costPips('', res.price, undefined, res.id, (_a = res.r) === null || _a === void 0 ? void 0 : _a.src) : resPipsEl(res.id, res.r);
        if (m)
            parts.push(m);
    }
    parts.push(...payMarks(tilePay(ctx, a)));
    if (parts.length < 2)
        return parts[0] || null;
    const box = el('span', 'use-btn-marks');
    box.append(...parts);
    return box;
}
export function spellReady(ctx, a) {
    var _a, _b, _c, _d, _e;
    const p = (a.pay || [])[0];
    if ((p === null || p === void 0 ? void 0 : p.charges) !== undefined) {
        const left = (_c = (_b = (_a = ctx.sheet.charges) === null || _a === void 0 ? void 0 : _a[a.item]) === null || _b === void 0 ? void 0 : _b.left) !== null && _c !== void 0 ? _c : 0;
        return left >= (p.charges === 'n' ? p.min : Number(p.charges));
    }
    const r = (_d = ctx.sheet.res) === null || _d === void 0 ? void 0 : _d[(_e = a.res) !== null && _e !== void 0 ? _e : p === null || p === void 0 ? void 0 : p.res];
    return !r || r.left > 0;
}
function slotAt(a, n, lvl) {
    if (a.slot === undefined)
        return lvl;
    try {
        return evaluate(String(a.slot), { n });
    }
    catch (_a) {
        return lvl;
    }
}
export function lastWords(last) {
    if (!last)
        return '';
    const head = last.roll !== undefined ? `Последний заряд: на к20 выпало ${last.roll}.` : 'Последний заряд потрачен.';
    if (last.did === 'gone')
        return `${head} ${last.n} рассыпается и пропадает: вещи больше нет.`;
    if (last.did === 'into')
        return `${head} ${last.n} теряет силу и становится вещью «${last.into}».`;
    if (last.did === 'gain')
        return `${head} ${last.n} вспыхивает: вернулось ${chargesWord(last.got)}.`;
    return `${head} ${last.n} цела, заряды вернутся ${BACK.dawn}.`;
}
export function castWords(ctx, a, r) {
    var _a, _b;
    const c = (_a = r.out) === null || _a === void 0 ? void 0 : _a.cast;
    const bits = [(c === null || c === void 0 ? void 0 : c.slot) ? `${roman(c.slot)} круг` : '', (c === null || c === void 0 ? void 0 : c.dc) ? `Сл ${c.dc}` : ''].filter(Boolean).join(', ');
    return [`${a.n}: наложено${bits ? `, ${bits}` : ''}.${rollsLine(ctx, r)}`, lastWords((_b = r.out) === null || _b === void 0 ? void 0 : _b.last)].filter(Boolean).join(' ');
}
export function castFlow(ctx, a, out, done, use, me) {
    var _a, _b, _c, _d;
    const rec = ctx.rules.spells.get(a.spell);
    const lvl = (_a = rec === null || rec === void 0 ? void 0 : rec.lvl) !== null && _a !== void 0 ? _a : 0;
    const fix = (cmd) => {
        const { n, spell, ...rest } = cmd.opts || {};
        return { ...cmd, opts: { ...(n !== undefined ? { n } : {}), ...(spell || Object.keys(rest).length ? { spell: { ...(spell || {}), ...rest } } : {}) } };
    };
    let swapOk = false;
    const send = (cmd) => {
        if (!swapOk && concAsk(ctx, out, cmd, () => { swapOk = true; send(cmd); }, () => castFlow(ctx, a, out, done, use, me)))
            return;
        use === null || use === void 0 ? void 0 : use();
        let last;
        const r = ctx.play(blowCmd(ctx, a, cmd), (r2) => {
            var _a;
            if (r2.cancelled) {
                ctx.drawer.hide();
                ctx.redraw();
                return;
            }
            if ((_a = r2.out) === null || _a === void 0 ? void 0 : _a.cast)
                last = r2;
            if (last)
                done(last);
        });
        last = r;
        if (r.no) {
            if (r.no.need && r.no.need.field !== 'n') {
                askNeed(ctx, out, r.no, cmd, (c2) => send(fix(c2)));
                return;
            }
            noLine(ctx, out, r.no, () => castFlow(ctx, a, out, done, use, me));
            return;
        }
        done(r);
    };
    out.replaceChildren();
    const p = nPay(a);
    if (p) {
        const left = (_d = (_c = (_b = ctx.sheet.charges) === null || _b === void 0 ? void 0 : _b[a.item]) === null || _c === void 0 ? void 0 : _c.left) !== null && _d !== void 0 ? _d : 0;
        const wrap = el('div', 'ft-types');
        for (let n = p.min; n <= p.max; n++) {
            const b = softBtn('', () => send({ t: 'use', act: a.id, opts: { n, ...(me ? { spell: { self: true } } : {}) } }));
            b.append(chargesWord(n));
            const cp = costPips('charge', n);
            if (cp)
                b.append(cp);
            b.append(` · ${roman(slotAt(a, n, lvl))} круг`);
            if (n > left) {
                b.disabled = true;
                b.classList.add('is-spent');
            }
            wrap.append(b);
        }
        out.append(wrap);
        return;
    }
    const cmd = { t: 'use', act: a.id, ...(me ? { opts: { spell: { self: true } } } : {}) };
    const o = { label: goLabel(ctx, a), spent: !spellReady(ctx, a), say: spellCost(ctx, a) };
    out.append(...(use ? [useBtn(() => send(cmd), { ...o, mark: spendMarkOf(ctx, a) })] : throwOrUse(ctx, () => blowCmd(ctx, a, cmd), () => send(cmd), { ...o, mark: () => spendMarkOf(ctx, a) })));
}
function lastRule0(ctx, last) {
    if (!(last === null || last === void 0 ? void 0 : last.length))
        return '';
    const what = (o) => { var _a, _b; return (o.gone ? 'вещь рассыпается и пропадает' : o.into ? `вещь теряет силу и становится вещью «${(_b = (_a = ctx.rules.items.get(o.into)) === null || _a === void 0 ? void 0 : _a.n) !== null && _b !== void 0 ? _b : o.into}»` : `возвращается ${String(o.gain).replace(/d/g, 'к')} зарядов`); };
    if (last.length === 1 && last[0].on[0] === 1 && last[0].on[1] === 20)
        return ` Когда тратится последний заряд, ${what(last[0])}.`;
    const on = (r) => (r[0] === r[1] ? `на ${r[0]}` : r[0] === 1 ? `на ${r[1]} и меньше` : `на ${r[0]} и больше`);
    return ` Когда тратится последний заряд, бросается к20: ${last.map((o) => `${on(o.on)} ${what(o)}`).join('; ')}.`;
}
let NOTE = null;
export function takeNote(uid, except = []) {
    if (!NOTE || (uid !== undefined && NOTE.uid !== uid) || except.includes(NOTE.uid))
        return '';
    const t = NOTE.text;
    NOTE = null;
    return t;
}
export function chargeBlock(ctx, it, again) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    const ch = (_a = ctx.sheet.charges) === null || _a === void 0 ? void 0 : _a[it.uid];
    const spells = itemSpells(ctx, it.uid);
    const rec = ctx.rules.items.get(it.id);
    if (!ch && !spells.length && !((_b = rec === null || rec === void 0 ? void 0 : rec.acts) === null || _b === void 0 ? void 0 : _b.length))
        return null;
    const box = el('div', 'ch-box');
    box.dataset.uid = it.uid;
    const note = takeNote(it.uid);
    if (note)
        box.append(el('p', 'ft-note', note));
    const out = el('p', 'drawer-foot ch-out');
    const after = (r, text) => {
        NOTE = { uid: it.uid, text };
        ctx.redraw();
        again();
    };
    if (ch) {
        const head = el('div', 'ch-head');
        head.append(el('b', 'ch-n', `Заряды: ${ch.left} из ${ch.max}`));
        const pips = el('span', 'pips ch-pips');
        pips.setAttribute('aria-hidden', 'true');
        for (let i = 0; i < ch.max; i++) {
            const p = el('i', 'pip pip-gem rs rs-charge');
            if (i >= ch.left)
                p.classList.add('is-spent');
            pips.append(p);
        }
        if (ch.max <= 20)
            head.append(pips);
        box.append(head);
        const on = ch.on ? `Возвращаются ${BACK[ch.on] || ''}${ch.back ? `: ${String(ch.back).replace(/d/g, 'к')}` : ', все'}.` : 'Сами не возвращаются.';
        const lastRule = lastRule0(ctx, (_d = (_c = rec === null || rec === void 0 ? void 0 : rec.magic) === null || _c === void 0 ? void 0 : _c.charges) === null || _d === void 0 ? void 0 : _d.last);
        box.append(el('p', 'drawer-text', on + lastRule));
        if (ch.ever)
            box.append(el('p', 'drawer-text', ch.sum >= ch.ever ? `За всё время накоплено ${ch.sum} из ${ch.ever}: новых зарядов больше не будет, остались только эти.` : `За всё время накоплено ${ch.sum || 0} из ${ch.ever}.`));
        const row = el('div', 'gr-acts');
        const spend = softBtn('Потратить заряд', () => {
            var _a;
            const r = ctx.play({ t: 'item.charges', uid: it.uid, n: 1 });
            if (r.no) {
                noLine(ctx, out, r.no, again);
                return;
            }
            after(r, ['Потрачен 1 заряд.', lastWords((_a = r.out) === null || _a === void 0 ? void 0 : _a.last)].filter(Boolean).join(' '));
        });
        if (!ch.left)
            spend.classList.add('is-spent');
        const back = softBtn('Вернуть заряд', () => {
            const r = ctx.play({ t: 'item.charges', uid: it.uid, n: -1 });
            if (r.no) {
                noLine(ctx, out, r.no, again);
                return;
            }
            after(r, 'Заряд вернулся.');
        });
        if (ch.left >= ch.max)
            back.classList.add('is-spent');
        row.append(spend, back);
        box.append(row);
    }
    if (spells.length) {
        box.append(el('h3', 'gr-ptitle', 'Заклинания из вещи'));
        for (const a of spells) {
            const sp = ctx.rules.spells.get(a.spell);
            const card = el('div', 'ch-spell');
            card.dataset.stay = '';
            card.dataset.act = a.id;
            const h = el('div', 'ch-spell-h');
            const nm = el('span', 'ch-spell-n');
            if (sp === null || sp === void 0 ? void 0 : sp.lvl)
                nm.append(el('i', 'tk-lvl', roman(typeof a.slot === 'number' ? a.slot : sp.lvl)));
            nm.append(` ${a.n}`);
            h.append(nm);
            const known = itemSpellFacts(ctx, a);
            const facts = [spellCost(ctx, a), known.time, known.dc || ((sp === null || sp === void 0 ? void 0 : sp.save) ? 'Сл ваша' : ''), a.hit !== undefined ? `атака +${a.hit}` : ''].filter(Boolean).join(' · ');
            card.append(h, el('p', 'drawer-text ch-spell-f', facts));
            for (const n of known.notes)
                card.append(el('p', 'drawer-text', n));
            const flow = el('div', 'ch-flow');
            const blow = ({ end: () => { } });
            castFlow(ctx, a, flow, (r) => {
                const text = castWords(ctx, a, r);
                if (blowNext(ctx, flow, a, r, blow)) {
                    ctx.redraw();
                    return;
                }
                if (inWin(flow)) {
                    flow.replaceChildren(el('p', 'ft-note', text));
                    useMark(flow, false);
                    ctx.redraw();
                    return;
                }
                after(r, text);
            }, () => {
                var _a, _b;
                if (!((_a = ctx.useOn) === null || _a === void 0 ? void 0 : _a.call(ctx)))
                    return;
                useMark(flow, true);
                (_b = ctx.useFlow) === null || _b === void 0 ? void 0 : _b.call(ctx, flow, { name: a.n, tile: useHead(tileOf(ctx, { kind: 'act', act: a }), 'spell:' + a.spell), steps: blowSteps(ctx, a), undone: again });
            });
            card.append(flow);
            const due = daysBack(ctx, a, again);
            if (due)
                card.append(due);
            box.append(card);
        }
    }
    const props = (ctx.sheet.acts || []).filter((a) => { var _a; return a.item === it.uid && !a.spell && !shownBy(((_a = ctx.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) || a); });
    if (props.length) {
        box.append(el('h3', 'gr-ptitle', 'Свойства вещи'));
        for (const a of props) {
            const raw = ((_e = ctx.rules.acts.get(a.id)) === null || _e === void 0 ? void 0 : _e.a) || a;
            const card = el('div', 'ch-spell');
            card.dataset.stay = '';
            card.dataset.act = a.id;
            card.append(el('div', 'ch-spell-h', a.n));
            card.append(el('p', 'drawer-text ch-spell-f', [spellCost(ctx, a), COST_WORDS[raw.cost] || ''].filter(Boolean).join(' · ')));
            if (raw.when)
                card.append(el('p', 'drawer-text', whenLine(raw)));
            if (raw.note)
                card.append(el('p', 'drawer-text', raw.note[0].toUpperCase() + raw.note.slice(1) + (/[.!?]$/.test(raw.note) ? '' : '.')));
            const sv = saveWords(ctx, a);
            if (sv)
                card.append(el('p', 'drawer-foot act-save', sv));
            let swapOk = false;
            const act = (cmd = { t: 'use', act: a.id }) => {
                if (raw.check || raw.grant) {
                    actSheet(ctx, a);
                    return;
                }
                if (!swapOk && concAsk(ctx, out, cmd, () => { swapOk = true; act(cmd); }))
                    return;
                const last = { w: '' };
                const words = (r) => [`${a.n}: сделано.${actRollWords(ctx, r)}`, a.save ? saveWords(ctx, a, r) : '', ...tellOf(ctx, r, cmd).lines, last.w].filter(Boolean).join(' ');
                const blow = ({ end: (r) => { useOneDone(flow, words(r)); } });
                const shown = (r) => {
                    var _a;
                    last.w = lastWords((_a = r.out) === null || _a === void 0 ? void 0 : _a.last) || last.w;
                    return blowNext(ctx, flow, a, r, blow) || useOneDone(flow, words(r));
                };
                const redone = (r2) => {
                    var _a;
                    if (r2.cancelled) {
                        ctx.drawer.hide();
                        ctx.redraw();
                        return;
                    }
                    if (((_a = r2.out) === null || _a === void 0 ? void 0 : _a.use) || blow.ids)
                        shown(r2);
                    ctx.redraw();
                };
                const flow = useOne(ctx, card, { name: a.n, tile: useHead(tileOf(ctx, { kind: 'act', act: a }), actRef(ctx, a) || ''), steps: blowSteps(ctx, a), undone: again });
                const r = ctx.play(blowCmd(ctx, a, cmd), redone);
                if (r.no) {
                    useOneDone(flow);
                    if (r.no.need)
                        askNeed(ctx, out, r.no, cmd, act);
                    else
                        noLine(ctx, out, r.no, again);
                    return;
                }
                if (shown(r)) {
                    ctx.redraw();
                    return;
                }
                after(r, words(r));
            };
            const o = { label: goLabel(ctx, a, raw), spent: !spellReady(ctx, a), say: spellCost(ctx, a) };
            card.append(...(props.length > 1 || raw.check || raw.grant ? [useBtn(() => act(), { ...o, mark: spendMarkOf(ctx, a) })] : throwOrUse(ctx, () => blowCmd(ctx, a, { t: 'use', act: a.id }), () => act(), { ...o, mark: () => spendMarkOf(ctx, a) })));
            const due = daysBack(ctx, a, again);
            if (due)
                card.append(due);
            box.append(card);
        }
    }
    if (!spells.length && !props.length && ((_f = rec === null || rec === void 0 ? void 0 : rec.acts) === null || _f === void 0 ? void 0 : _f.length)) {
        box.append(el('p', 'drawer-text', ((_g = rec.magic) === null || _g === void 0 ? void 0 : _g.attune) && !it.att ? 'Заклинания и свойства вещи работают, когда вы настроены на неё: нажмите «Настроиться».' : rec.when === 'held' ? 'Заклинания и свойства вещи работают, когда она в руке: возьмите её в руку.' : 'Заклинания и свойства вещи работают, когда она надета: наденьте её.'));
    }
    else if (((_h = rec === null || rec === void 0 ? void 0 : rec.magic) === null || _h === void 0 ? void 0 : _h.attune) && !it.att && rec.magic.free)
        box.append(el('p', 'drawer-text', 'Это работает и без настройки. Остальное откроется, когда вы настроитесь.'));
    box.append(out);
    return box;
}
