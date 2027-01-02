// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/infuse.js
import { ARMOR_PARTS } from '../../format/dict.js';
import { goesOut, infusions, seatName, seats, suitParts, wornArmor } from '../../core/artificer.js';
import { partHead } from '../heads.js';
import { nameOf } from './bag.js';
import { storeRow } from './store-item.js';
import { armorSheet } from './arcane-armor.js';
import { el, useBtn, svg, note, foot, head, win, go, pickGrid, row, rows, cap, low, optText, relabel, actOf } from './own-kit.js';
import { sayMarked } from './parts.js';
import { restSheet } from '../rest.js';
const HOMUNCULUS = 'homunculus-servant';
const optOf = (ctx, id) => {
    var _a;
    const o = ctx.rules.options.get(id);
    if (!o || o.acts)
        return o;
    const own = (y) => { var _a, _b; return ((_b = (_a = ctx.rules.acts.get(y.id)) === null || _a === void 0 ? void 0 : _a.owner) === null || _b === void 0 ? void 0 : _b.id) === id; };
    const y = (ctx.sheet.acts || []).find(own) || (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).find(own), a = y && ctx.rules.acts.get(y.id).a;
    return { ...o, n: a ? a.n.replace(/^Вливание: /, '') : o.n, acts: a ? [a] : [] };
};
const known = (ctx) => (ctx.sheet.feats || []).filter((f) => { var _a; return f.kind === 'option' && ((_a = optOf(ctx, f.id)) === null || _a === void 0 ? void 0 : _a.grp) === 'artificer-infusion'; }).map((f) => optOf(ctx, f.id));
export const hasInfuse = (ctx) => !!actOf(ctx, 'infuse-item');
const deedOf = (o) => o.acts.find((a) => { var _a, _b; return (_b = (_a = a.eff) === null || _a === void 0 ? void 0 : _a.tags) === null || _b === void 0 ? void 0 : _b.includes('infusion'); });
const made = (o) => { var _a; return !!((_a = deedOf(o)) === null || _a === void 0 ? void 0 : _a.eff.gives) || o.id === HOMUNCULUS; };
const shortN = (o) => o.n.replace(/^Копия: /, '');
export const forgePic = () => svg('ow-ic', '0 0 24 24', '<path d="M3 7h13c0 3-2 5-5 5.500V16h3v3H5v-3h3v-3.500C5 12 3 10 3 7z"/><path d="M19 4l.8 2.200L22 7l-2.200.8L19 10l-.8-2.200L16 7l2.200-.8z"/>');
export const seatPic = (on) => svg('ow-seat' + (on ? ' is-on' : ''), '0 0 28 28', '<path d="M14 2l10 6v12l-10 6-10-6V8z"/><path class="i" d="M14 8l5 3v6l-5 3-5-3v-6z"/>');
function seatRow(n, text, on, tap) {
    const x = row(n, '', text, tap, 'is-seat' + (on ? ' is-on' : ' is-empty') + (text ? '' : ' is-one'));
    x.prepend(seatPic(on));
    return x;
}
function whereOf(ctx, x) {
    var _a;
    const items = ((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || [], it = items.find((y) => y.via === x.id) || items.find((y) => y.uid === x.opts.uid), on = deedOf(optOf(ctx, x.inf)).eff.on;
    return x.opts.part ? (ARMOR_PARTS)[x.opts.part] : it ? nameOf(ctx, it) : x.inf === HOMUNCULUS ? 'Гомункул' : x.opts.self ? (on === null || on === void 0 ? void 0 : on.loose) || cap((on === null || on === void 0 ? void 0 : on.n) || 'Ваша вещь') : 'Вещь друга';
}
const inWhere = (ctx, x) => { const w = low(whereOf(ctx, x)); return x.opts.part ? `в доспехе: ${w}` : w === 'вещь друга' ? 'в вещи друга' : `в вещи: ${w}`; };
const idleWord = (ctx, x) => ((ctx.sheet.idle || []).includes(x.id) ? ' · сейчас не на вас' : '');
export function infuseSheet(ctx) {
    const l = known(ctx), { list, max, extra, free } = infusions(ctx.hero, ctx.rules, ctx.sheet), full = suitParts(ctx.hero, ctx.rules, ctx.sheet);
    win(ctx, 'Вливания', `вложено ${list.length} из ${max}`, (box) => {
        var _a;
        const two = el('div', 'ow-forge'), a = el('div', 'ow-fg'), b = el('div', 'ow-fg');
        two.dataset.stay = '';
        a.append(partHead('Выучено', { s: true, cls: 'ps-h', count: l.length }));
        for (const o of l) {
            if (!deedOf(o)) {
                a.append(row(shortN(o), '', 'какая именно, выберите в «Отдыхе»', () => restSheet(ctx)));
                continue;
            }
            const x = list.find((y) => y.inf === o.id);
            a.append(row(shortN(o), '', x ? (whereOf(ctx, x) === shortN(o) ? 'вещь создана' : inWhere(ctx, x)) : made(o) ? (o.id === HOMUNCULUS ? 'появится помощник' : 'появится новая вещь') : cap(((_a = deedOf(o).eff.on) === null || _a === void 0 ? void 0 : _a.n) || ''), () => infuseOne(ctx, o), x ? 'is-on' : ''));
        }
        const put = (x) => {
            const w = whereOf(ctx, x), n = shortN(optOf(ctx, x.inf));
            b.append(seatRow(w, (w === n ? 'копия, лежит в «Предметах»' : n) + idleWord(ctx, x), true, () => infuseOne(ctx, optOf(ctx, x.inf))));
        };
        const others = list.filter((x) => !x.suit);
        if (extra) {
            b.append(head('Мистический доспех'));
            if (full) {
                for (const part of Object.keys(ARMOR_PARTS)) {
                    const x = list.find((y) => y.suit && (y.opts.part || 'chest') === part), n = (ARMOR_PARTS)[part];
                    b.append(seatRow(n, x ? shortN(optOf(ctx, x.inf)) : 'Свободно', !!x, () => (x ? infuseOne(ctx, optOf(ctx, x.inf)) : partSheet(ctx, part))));
                }
            }
            else {
                for (const x of list)
                    if (x.suit)
                        put(x);
                b.append(row('Сейчас не на вас', '', 'Наденьте, и в нём появятся четыре места.', () => armorSheet(ctx)));
            }
        }
        b.append(head(extra ? 'Другие вещи' : 'В вещах'));
        others.forEach(put);
        for (let i = 0; i < free; i++)
            b.append(seatRow('Свободно', '', false));
        if (!others.length && !free)
            b.append(note('Все вливания сейчас в доспехе.'));
        const store = storeRow(ctx);
        if (store)
            b.append(head('Хранит заклинание'), store);
        two.append(a, b);
        box.append(two, note(`Вкладывают после долгого отдыха, касаясь вещи. Держится, пока вы сами не уберёте.${extra ? ' Два места из всех годятся только для частей мистического доспеха.' : ''}`));
    });
}
function partSheet(ctx, part) {
    const n = (ARMOR_PARTS)[part], { list } = infusions(ctx.hero, ctx.rules, ctx.sheet);
    win(ctx, n, 'мистический доспех', (box) => {
        const l = known(ctx).filter((o) => { var _a, _b; return ((_b = (_a = deedOf(o)) === null || _a === void 0 ? void 0 : _a.eff.on) === null || _b === void 0 ? void 0 : _b.part) === part; });
        if (l.length) {
            box.append(head('Что вложить'), rows(l.map((o) => {
                const x = list.find((y) => y.inf === o.id);
                return row(shortN(o), '', x ? `сейчас ${inWhere(ctx, x)}` : optText(ctx, o.id).s || '', () => infuseOne(ctx, o, part), x ? 'is-on' : '');
            })));
        }
        else
            box.append(note('Среди выученных вливаний для этой части ничего нет. Новые учат, когда растёт уровень.'));
        box.append(note(part === 'weapon' ? 'Вливание останется на месте, даже если вы перестроите доспех: оно ляжет на оружие новой модели.' : 'В каждую часть помещается одно вливание. Оно работает, пока доспех на вас.'));
    });
}
export function infuseOne(ctx, o, part) {
    const deed = deedOf(o), aid = deed.id, { list, max, free } = infusions(ctx.hero, ctx.rules, ctx.sheet), used = list.find((x) => x.id === aid);
    win(ctx, shortN(o), used ? `вложено: ${low(whereOf(ctx, used))}` : 'вливание', (box, top, out) => {
        var _a, _b;
        const t = optText(ctx, o.id);
        sayMarked(box, t.f || t.s || '');
        if (t.up)
            sayMarked(box, t.up);
        if (used) {
            const gone = deed.eff.gives ? 'Убрать: вещь исчезнет' : o.id === HOMUNCULUS ? 'Убрать: гомункул исчезнет' : 'Убрать из вещи';
            top.append(useBtn(() => go(ctx, out, { t: 'act.end', id: aid }, { why: 'место освободили под другое вливание', stay: () => infuseSheet(ctx) }), { label: gone }), foot('Место освободится сразу.'));
            return;
        }
        const on = deed.eff.on, all = on ? seats(ctx.hero, ctx.rules, ctx.sheet, on) : [], solo = made(o), suitUid = (_a = wornArmor(ctx.hero)) === null || _a === void 0 ? void 0 : _a.uid;
        const nOf = (s) => (s.part ? (ARMOR_PARTS)[s.part] : nameOf(ctx, s.it));
        let pick = part && all.some((s) => s.part === part && !s.by) ? (_b = all.find((s) => s.part === part)) === null || _b === void 0 ? void 0 : _b.key : solo ? '' : undefined;
        const f = foot('');
        const b = useBtn(() => {
            if (pick === undefined) {
                out.textContent = 'Сначала отметьте вещь.';
                return;
            }
            go(ctx, out, { t: 'use', act: aid, ...(pick ? { opts: { uid: pick } } : {}) }, { why: 'вливают подряд, в несколько вещей', stay: () => infuseSheet(ctx), again: () => infuseOne(ctx, o, part) });
        });
        const word = () => {
            const s = all.find((x) => x.key === pick);
            relabel(b, pick === undefined ? 'Выберите вещь' : pick === '' ? (o.id === HOMUNCULUS ? 'Создать гомункула' : 'Создать вещь')
                : pick === 'other' ? 'Вложить в вещь друга' : `Вложить: ${low(s ? nOf(s) : on.loose)}`);
            const old = pick === undefined && list.length < max ? undefined : goesOut(ctx.hero, ctx.rules, ctx.sheet, aid, (s === null || s === void 0 ? void 0 : s.part) ? { uid: s.uid, part: s.part } : s ? { uid: s.uid } : undefined);
            f.textContent = old ? `Места для этой вещи заняты. Уйдёт самое старое: ${low(shortN(optOf(ctx, (old).inf)))}.` : `Свободных мест: ${(s === null || s === void 0 ? void 0 : s.part) || !free ? max - list.length : free}. После долгого отдыха.`;
        };
        if (all.length || !solo) {
            box.append(head(solo ? 'Куда' : 'В какую вещь'), pickGrid([
                ...(solo ? [{ v: '', n: 'Отдельная вещь', s: 'в «Предметы»' }] : []),
                ...all.map((s) => ({ v: s.key, n: nOf(s), off: !!s.by, s: s.by ? `занято: ${low(shortN(optOf(ctx, ctx.rules.acts.get(s.by).owner.id)))}` : s.part ? 'мистический доспех' : s.it.eq || s.uid === suitUid ? 'на вас' : 'в сумке', say: s.part ? seatName(ctx.rules, s.it, s.part) : '' })),
                ...((on === null || on === void 0 ? void 0 : on.loose) ? [{ v: 'mine', n: on.loose, s: 'на вас' }] : []),
                ...(solo ? [] : [{ v: 'other', n: 'Вещь друга', s: 'она у друга, ему и служит' }]),
            ], pick, (v) => { pick = v; word(); }, { cols: 2, label: 'Куда вложить' }));
        }
        top.append(b, f);
        word();
    });
}
export function infuseOnItem(ctx, box, it) {
    const l = infusions(ctx.hero, ctx.rules, ctx.sheet).list.filter((x) => x.opts.uid === it.uid || it.via === x.id);
    if (!l.length)
        return;
    box.append(head(l.length > 1 ? 'Вливания' : 'Вливание'), rows(l.map((x) => {
        const o = optOf(ctx, x.inf);
        return row(shortN(o), x.opts.part ? low((ARMOR_PARTS)[x.opts.part]) : '', (optText(ctx, o.id).s || '') + idleWord(ctx, x), () => infuseOne(ctx, o), 'is-on');
    })));
}
