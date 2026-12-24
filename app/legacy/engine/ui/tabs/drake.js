// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/drake.js
import { el, useBtn } from './parts.js';
import { deedBtn } from '../kit.js';
import { modeSwitch } from '../modes.js';
import { textField } from '../fields.js';
import { tileOf, turnState } from '../tile.js';
import { actsOf } from '../drawer.js';
import { dmgPart } from '../marks.js';
import { BASIC_ACTS, DAMAGE, DRAKE_N_MAX } from '../../format/dict.js';
import { DRAKE, essenceOf, isDrake } from '../../core/drake.js';
import { DRAKE_ACTS } from '../../core/places.js';
import { actSheet, askNeed, noLine } from './fight.js';
import { sumList, rollPart, SUM_BASIC } from './summon.js';
import { doSheet, oppSheet, basicCard, oppAttacks, doings, costOf, traitGist, sumPick } from './summon2.js';
export { isDrake };
const p = (box, t, c = 'drawer-text') => { const x = el('p', c, t); box.append(x); return x; };
const actOf = (ctx, id) => ctx.sheet.acts.find((a) => a.id === id);
const dmgN = (t) => (t ? DAMAGE[(t)] || '' : '');
const cap = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);
export const drakeHero = (ctx) => !!actOf(ctx, DRAKE);
export const essence = (ctx, s) => essenceOf(ctx.rules, s);
export const drakeSub = (ctx, s, speed) => [cap(dmgN(essence(ctx, s))), speed].filter(Boolean).join(' · ');
export const drakeN = (ctx) => { var _a; return ((_a = ctx.hero.prefs) === null || _a === void 0 ? void 0 : _a.drake) || ''; };
export function nameSheet(ctx) {
    ctx.drawer.show({
        title: 'Имя дрейка',
        body: (box) => {
            p(box, 'Имя останется за ним и после нового призыва.');
            const inp = textField({ label: 'Имя дрейка', hint: 'Например: Уголёк', max: DRAKE_N_MAX });
            inp.value = drakeN(ctx);
            const out = el('p', 'ft-note'), stick = el('div', 'ft-sticky');
            const go = () => {
                const r = ctx.play({ t: 'drake.name', n: inp.value });
                if (r.no) {
                    noLine(ctx, out, r.no, () => nameSheet(ctx));
                    return;
                }
                ctx.redraw();
                ctx.drawer.hide();
            };
            inp.addEventListener('keydown', (e) => { if (e.key === 'Enter')
                go(); });
            stick.append(deedBtn('Назвать', go), out);
            box.append(inp, stick);
        },
    });
}
export function drakeOpen(ctx, a) {
    if (a.id !== DRAKE)
        return false;
    callDrake(ctx);
    return true;
}
export function callDrake(ctx, inline) {
    var _a, _b, _c;
    const by = ctx.rules.acts.get(DRAKE).a.summon.by;
    const lvl = ((_a = ctx.sheet.levels) === null || _a === void 0 ? void 0 : _a.ranger) || 0;
    const at = lvl >= 15 ? 2 : lvl >= 7 ? 1 : 0;
    const choice = ctx.rules.creatures.get(by[at].creature).choose[0];
    const opts = choice.from.opts;
    const here = (ctx.sheet.sum || []).find(isDrake), nm = drakeN(ctx) || 'Дрейк';
    const free = (((_c = (_b = ctx.sheet.res) === null || _b === void 0 ? void 0 : _b[DRAKE]) === null || _c === void 0 ? void 0 : _c.left) || 0) > 0;
    let ess = here ? essence(ctx, here) : ctx.ui.drakeEss;
    const fill = (box, acts) => {
        p(box, inline ? `${nm} сейчас не с вами. Выберите сущность и призовите.` : here ? 'Новый дрейк придёт с полными хитами, прежний исчезнет.' : 'Выберите сущность дрейка: её можно менять при каждом призыве.');
        const note = el('p', 'drawer-foot'), out = el('p', 'ft-note');
        const say = () => {
            note.textContent = ess ? `Вид урона «${dmgN(ess).toLowerCase()}»: дрейк к нему неуязвим${at ? ', вы получаете половину, а укус добавляет такой урон' : ''}.` : 'От сущности зависят его защита и добавка к урону.';
        };
        box.append(modeSwitch(opts.map((o) => dmgPart(o.data.t, dmgN(o.data.t))), ess, (v) => { ess = v; ctx.ui.drakeEss = v; out.textContent = ''; say(); }, { label: choice.n, hide: true, key: 'dmg', cols: 3 }), note);
        say();
        const send = (c) => {
            var _a;
            const r = ctx.play(c);
            if (r.no) {
                if (r.no.need)
                    askNeed(ctx, out, r.no, c, send);
                else
                    noLine(ctx, out, r.no, () => (inline ? ctx.redraw() : callDrake(ctx)));
                return;
            }
            sumPick(ctx, ((_a = r.out.uids) === null || _a === void 0 ? void 0 : _a[0]) || '', `${nm} рядом с вами.`);
            ctx.drawer.hide();
            ctx.go('summon');
        };
        acts.append(useBtn(() => {
            if (!ess) {
                out.textContent = 'Выберите сущность.';
                return;
            }
            send({ t: 'use', act: DRAKE, opts: { ...(free ? {} : { alt: true }), pick: { [choice.id]: opts.find((o) => o.data.t === ess).id } } });
        }, { label: free ? 'Призвать дрейка' : 'Призвать за ячейку' }), el('p', 'drawer-foot', `${turnState(ctx) ? 'Действие. ' : ''}${free ? 'Раз до долгого отдыха даром, потом за ячейку.' : 'Даром уже призывали. Снова даром после долгого отдыха.'}`), out);
    };
    if (inline) {
        const b = el('section', 'drake-call'), c = el('div', 'drake-call-a');
        fill(b, c);
        b.append(c);
        return b;
    }
    ctx.drawer.push({ title: 'Призвать дрейка', sub: 'действие', body: (box) => fill(box, actsOf(box)) });
    return null;
}
export const petOf = (ctx) => sumList(ctx).find((y) => isDrake(y.s) && !y.s.missing) || null;
export function petOnOpen(ctx, app) {
    var _a;
    const x = petOf(ctx);
    ctx.ui.pet = !!x && ((_a = app.querySelector('.sheet-pane:not([hidden]) .sm2')) === null || _a === void 0 ? void 0 : _a.getAttribute('data-uid')) === x.s.uid;
}
export function petSwitch(ctx, x, redo) {
    const w = modeSwitch([{ v: 'me', n: 'Вы' }, { v: 'pet', n: x.name }], ctx.ui.pet ? 'pet' : 'me', (v) => { ctx.ui.pet = v === 'pet'; ctx.ui.petNote = ''; redo(); }, { label: 'Чья шторка', hide: true, key: 'whose' });
    w.classList.add('drake-whose');
    return w;
}
export function petRolls(ctx, box, x, redo) {
    const b = el('div', 'drake-rolls');
    if (ctx.ui.petNote)
        b.append(el('p', 'ft-note sm-note', ctx.ui.petNote));
    rollPart(ctx, b, x, { adv: ctx.ui.petAdv || 0, again: (note, more) => { var _a; ctx.ui.petNote = note; ctx.ui.petAdv = (_a = more === null || more === void 0 ? void 0 : more.adv) !== null && _a !== void 0 ? _a : 0; redo(); } });
    box.append(b);
}
export function petSections(ctx, x) {
    const s = x.s;
    const by = { action: [], bonus: [], reaction: [], auto: [] };
    for (const a of doings(s)) {
        const cost = costOf(s, a);
        (by[cost] || by.action).push({ t: tileOf(ctx, { kind: 'sum', s, a: { ...a, cost } }), tap: () => { var _a; return doSheet(ctx, s.uid, (_a = a.with) !== null && _a !== void 0 ? _a : a.id); } });
    }
    const hits = oppAttacks(s);
    if (hits.length)
        by.reaction.push({ t: tileOf(ctx, { kind: 'sum', s, a: { ...hits[0], n: 'Провоцированная атака', cost: 'reaction' }, gist: 'враг уходит от него' }), tap: () => oppSheet(ctx, s.uid) });
    const basic = SUM_BASIC.map((id) => BASIC_ACTS.find((b) => b.id === id)).filter(Boolean)
        .map((a) => ({ t: { kind: 'basic', id: a.id, n: a.n, lvl: 0, cost: 'action', gist: '', res: null, spent: false }, tap: () => basicCard(ctx, s.uid, a) }));
    const both = DRAKE_ACTS.map((id) => actOf(ctx, id)).filter(Boolean).map((a) => ({ t: tileOf(ctx, { kind: 'act', act: a }), tap: () => actSheet(ctx, a) }));
    const traits = [...by.auto, ...s.traits.map((t) => ({
            t: { kind: 'opt', id: t.id, n: t.n, lvl: 0, cost: '', gist: traitGist(t.note || ''), res: null, spent: false, auto: true },
            tap: () => ctx.drawer.show({ title: t.n, sub: `${x.name} · особенность`, body: (box) => { p(box, cap(t.note || '')); p(box, 'Работает само, действие не тратится.', 'drawer-foot'); } }),
        }))];
    const sec = (key, title, tab, cells, note = '') => ({ key: `pet-${key}`, title, tab, note, groups: [{ key, cells }] });
    return [
        sec('own', 'Его ход', 'Ход', [...by.action, ...by.bonus, ...basic], 'Без приказа только уклоняется. Приказ стоит вам бонусного действия.'),
        sec('re', 'Его реакция', 'Реакция', by.reaction),
        sec('both', 'Вместе с вами', 'Вместе', both, 'Тратит ваше действие или вашу реакцию.'),
        sec('auto', 'Работает само', 'Само', traits),
    ].filter((z) => z.groups[0].cells.length);
}
