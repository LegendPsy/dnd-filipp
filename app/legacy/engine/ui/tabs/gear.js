// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/gear.js
import { DAMAGE } from '../../format/dict.js';
import { signed, num } from '../words.js';
import { el, btn, say } from './parts.js';
import { recOf, nameOf, dice, itemSheet, softBreaks, COLLATOR, CAT_WORDS, SLOT_WORDS } from './bag.js';
import { gainWords } from '../item-gist.js';
import { takeNote } from './charges.js';
import { markHead } from '../marks.js';
import { srcRef, descLink } from '../desc.js';
import { featuresAt } from '../../format/hero.js';
import { naturalSlot, wornKind, kindAt, SLOT_KIND } from '../../core/wear.js';
import { usesOf } from '../../core/ready.js';
import { tryOn, tryOff, tryLine, tryWords } from '../tryon.js';
import { softBtn } from '../kit.js';
import { tileOf, tileEl } from '../tile.js';
import { itemNames } from '../place.js';
import { ITEM_SHORT } from '../../../texts/ru/short-names.js';
import { pickList, tray, pickHead, setPicked, settle } from '../picks.js';
export const PLACES = {
    main: { n: 'Основная рука' },
    off: { n: 'Вторая рука' },
    both: { n: 'Обе руки' },
    shield: { n: 'Вторая рука' },
    armor: { n: 'Доспех' },
    worn: { n: 'На себе', long: 'Одежда и то, что носят на себе' },
    head: { n: 'Головной убор' },
    neck: { n: 'Амулет или ожерелье' },
    cloak: { n: 'Плащ или мантия' },
    hands: { n: 'Перчатки' },
    wrists: { n: 'Наручи или браслет' },
    belt: { n: 'Пояс' },
    feet: { n: 'Обувь' },
    ring1: { n: 'Кольцо' },
    ring2: { n: 'Кольцо' },
    'worn:clothes': { n: 'Одежда', long: 'Одежда' },
    'worn:jewel': { n: 'Другие украшения', long: 'Другие украшения' },
    'worn:bags': { n: 'Сумки и всё при себе', long: 'Сумки и всё, что при себе' },
};
const SMALL = ['head', 'neck', 'cloak', 'hands', 'wrists', 'belt', 'feet', 'ring1', 'ring2'];
const WORN = new Set([
    'travelers-clothes', 'costume-clothes', 'common-clothes', 'fine-clothes', 'robes', 'vestments',
    'backpack', 'quiver', 'pouch', 'component-pouch', 'crossbow-bolt-case', 'map-scroll-case', 'sack', 'waterskin',
]);
export function placesOf(ctx, it) {
    var _a;
    const rec = recOf(ctx, it);
    if (!rec)
        return ['main', 'off', 'worn', ...SMALL];
    if (rec.slot)
        return [rec.slot];
    switch (rec.cat) {
        case 'weapon': {
            const props = ((_a = rec.weapon) === null || _a === void 0 ? void 0 : _a.props) || [];
            if (props.includes('two-handed'))
                return ['both'];
            if (props.includes('versatile'))
                return ['main', 'off', 'both'];
            return ['main', 'off'];
        }
        case 'armor': return ['armor'];
        case 'shield': return ['shield'];
        case 'ammo':
        case 'pack': return [];
        case 'ring': return ['ring1', 'ring2'];
        case 'focus':
            if (rec.focus === 'pouch')
                return ['worn'];
            if (rec.id === 'amulet')
                return ['neck', 'main', 'off'];
            if (rec.id === 'emblem')
                return ['worn', 'main', 'off'];
            return ['main', 'off'];
        default:
            if (rec.id === 'signet-ring')
                return ['ring1', 'ring2'];
            if (WORN.has(rec.id))
                return ['worn'];
            if (rec.magic && rec.cat === 'wondrous') {
                const nat = naturalSlot(rec);
                if (nat === 'ring')
                    return ['ring1', 'ring2'];
                if (nat)
                    return [nat];
                return ['worn', 'main', 'off'];
            }
            return ['main', 'off'];
    }
}
export const at = (ctx, slot) => { var _a; return (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((x) => x.eq === slot); };
const cardSlots = (card) => (card === 'main' ? ['main', 'both'] : card === 'off' ? ['off', 'shield'] : card.startsWith('worn') ? ['worn'] : [card]);
const subOf = (card) => (card.startsWith('worn:') ? card.slice(5) : undefined);
export function hereOf(ctx, card) {
    var _a;
    const sub = subOf(card);
    if (sub) {
        return (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((x) => x.eq !== undefined && !HAND_SLOTS.includes(x.eq)
            && kindAt(x.eq, recOf(ctx, x)) === sub && (x.eq === 'worn' || SLOT_KIND[x.eq] !== sub));
    }
    const here = cardSlots(card).flatMap((s) => at(ctx, s));
    return SLOT_KIND[card] && !HAND_SLOTS.includes(card) ? here.filter((x) => kindAt(x.eq, recOf(ctx, x)) === SLOT_KIND[card]) : here;
}
const HAND_SLOTS = ['main', 'off', 'both', 'armor', 'shield'];
export function target(can, card, ctx, it) {
    const sub = subOf(card);
    if (sub && ctx && wornKind(recOf(ctx, it)) !== sub)
        return undefined;
    for (const s of cardSlots(card))
        if (can.includes(s))
            return s;
    return undefined;
}
export function troubleOf(ctx, it) {
    var _a, _b;
    const warn = ctx.sheet.warn || [];
    if (warn.includes(`no-prof-armor:${it.uid}`)) {
        const shield = ((_a = recOf(ctx, it)) === null || _a === void 0 ? void 0 : _a.cat) === 'shield';
        return { short: 'нет владения: нажмите, что сделать', text: `Вы не владеете ${shield ? 'щитом' : 'этим доспехом'}: помеха на проверки, спасброски и атаки Силой и Ловкостью, заклинания не накладываются. ${shield ? 'Уберите щит в сумку' : 'Снимите его или наденьте доспех, которым владеете'}, и всё вернётся.` };
    }
    if (warn.includes(`heavy-armor-str:${it.uid}`)) {
        const rec = recOf(ctx, it);
        return { short: 'скорость −10 футов: нажмите', text: `Не хватает Силы (нужна ${(_b = rec === null || rec === void 0 ? void 0 : rec.armor) === null || _b === void 0 ? void 0 : _b.str}): скорость меньше на 10 футов. Наденьте доспех полегче или носите этот, пока Сила не вырастет.` };
    }
    return null;
}
export function readyGroups(ctx) {
    var _a;
    const items = ((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || [];
    const cnt = (a) => { var _a, _b; return (_b = (_a = items.find((x) => x.uid === a.uid)) === null || _a === void 0 ? void 0 : _a.n) !== null && _b !== void 0 ? _b : 1; };
    const by = new Map();
    for (const a of (ctx.sheet.attacks || []).filter((x) => x.kind === 'weapon' && (x.ready || x.away))) {
        const g = by.get(a.with) || { a, uids: [], n: 0, held: false, away: 0 };
        g.uids.push(a.uid);
        g.n += cnt(a);
        if (a.away)
            g.away += cnt(a);
        if (a.eq && !a.away) {
            g.held = true;
            g.a = a;
        }
        by.set(a.with, g);
    }
    return [...by.values()].sort((x, y) => Number(y.held) - Number(x.held));
}
const KIND = { protect: 'Доспехи', clothes: 'Одежда', jewel: 'Украшения', bags: 'Прочее' };
const ORDER = ['armor', 'cloak', 'neck', 'ring1', 'ring2', 'wrists', 'hands', 'head', 'belt', 'feet', 'worn'];
export function gives(ctx, it) {
    var _a, _b;
    const rec = recOf(ctx, it);
    return !rec || !!it.hid || !!(rec.magic || rec.armor || rec.focus || ((_a = rec.mods) === null || _a === void 0 ? void 0 : _a.length) || ((_b = rec.acts) === null || _b === void 0 ? void 0 : _b.length));
}
export function wornOf(ctx) {
    var _a;
    return (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((x) => ORDER.includes(x.eq))
        .sort((a, b) => Number(gives(ctx, b)) - Number(gives(ctx, a)) || ORDER.indexOf(a.eq) - ORDER.indexOf(b.eq));
}
export function wearable(ctx) {
    var _a;
    const shell = bodyOf(ctx).shell;
    const out = [];
    for (const it of ((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []) {
        if (it.eq !== undefined)
            continue;
        const rec = recOf(ctx, it);
        if (!rec) {
            out.push({ it, g: 'own', slots: ['worn'] });
            continue;
        }
        if (['carried', 'held'].includes(rec.when))
            continue;
        const slots = placesOf(ctx, it).filter((s) => !HAND_SLOTS.includes(s) || s === 'armor');
        if (!slots.length || (shell && slots[0] === 'armor'))
            continue;
        out.push({ it, g: gives(ctx, it) ? kindAt(slots[0], rec) : 'plain', slots });
    }
    return out;
}
export function placeOfWorn(ctx, it) {
    if (it.eq === 'both')
        return 'main';
    if (it.eq === 'shield')
        return 'off';
    return it.eq === 'worn' ? `worn:${wornKind(recOf(ctx, it))}` : it.eq;
}
export function wearSheet(ctx) {
    const show = () => ctx.drawer.show({
        title: 'Надеть', sub: 'что есть в сумке',
        body: (box) => {
            const out = el('p', 'drawer-foot gr-out');
            const list = wearable(ctx);
            const nm = (uid) => nameOf(ctx, ctx.hero.bag.items.find((y) => y.uid === uid));
            const picks = list.sort((a, b) => COLLATOR.compare(nameOf(ctx, a.it), nameOf(ctx, b.it))).map(({ it, g, slots }) => {
                var _a;
                const ways = slots.map((slot) => ({ slot, t: tryOn(ctx, it.uid, slot) }));
                const way = ways.find((x) => x.t && !x.t.off.length) || ways[0];
                const w = tryWords(way.t);
                const off = ((_a = way.t) === null || _a === void 0 ? void 0 : _a.off) || [];
                const pick = off.length > 0 && ways.length > 1;
                const state = pick ? 'места заняты: выбрать' : [w.words || (g === 'own' || g === 'plain' ? '' : gainWords(recOf(ctx, it)).join(' · ')), off.length ? `вместо «${off.map(nm).join('», «')}»` : ''].filter(Boolean).join(' · ');
                const t = tileEl(tileOf(ctx, { kind: 'item', it }), () => {
                    if (pick) {
                        itemSheet(ctx, it.uid);
                        return;
                    }
                    const r = ctx.play({ t: 'item.wear', uid: it.uid, slot: way.slot });
                    if (r.no) {
                        out.textContent = r.no.n;
                        out.scrollIntoView({ block: 'nearest' });
                        return;
                    }
                    ctx.redraw();
                    show();
                }, { cls: `gr-pick-r${w.dir && !pick ? ` is-${w.dir}` : ''}`, ...(state ? { state } : {}) });
                t.dataset.uid = it.uid;
                return { el: t, n: nameOf(ctx, it), g };
            });
            box.append(out);
            if (picks.length) {
                const some = picks.some((p) => KIND[p.g]);
                box.append(pickList('gear.wear', picks, { findCls: 'gr-find', groups: [
                        ...Object.entries(KIND).map(([key, title]) => ({ key, title })),
                        { key: 'plain', title: 'Обычные вещи', fold: some }, { key: 'own', title: 'Свои вещи', fold: some || picks.some((p) => p.g === 'plain') },
                    ] }));
            }
            else
                say(box, 'В сумке нет вещей, которые надевают. Новую вещь кладут в сумку на вкладке «Предметы» кнопкой «Находка».');
            for (const t of raceNotes(ctx))
                box.append(el('p', 'gq-race', t));
            say(box, RULE_ONE);
        },
    });
    show();
}
const RULE_ONE = 'Одна вещь каждого вида: одна обувь, один плащ, один головной убор, одни перчатки, одни наручи, одно ожерелье, два кольца. Одежды, украшений вроде брошей и сумок сколько угодно. Волшебная вещь, которую носят, почти всегда сама подстраивается под размер и сложение носящего.';
export function bodyOf(ctx) {
    var _a, _b, _c;
    const b = ctx.hero.build || {};
    const race = (_b = (_a = ctx.rules.races) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, b.race);
    const sub = (_c = race === null || race === void 0 ? void 0 : race.subs) === null || _c === void 0 ? void 0 : _c.find((x) => x.id === b.sub);
    const id = (race === null || race === void 0 ? void 0 : race.id) || '';
    const picks = JSON.stringify(b);
    const flight = (r) => { var _a; return !!(((_a = r === null || r === void 0 ? void 0 : r.speed) === null || _a === void 0 ? void 0 : _a.fly) || ((r === null || r === void 0 ? void 0 : r.feats) || []).some((f) => /flight$/.test(f.id))); };
    return {
        id, n: (sub === null || sub === void 0 ? void 0 : sub.n) || (race === null || race === void 0 ? void 0 : race.n) || '',
        small: (race === null || race === void 0 ? void 0 : race.size) === 'small' && !picks.includes('"medium"'),
        horse: id === 'centaur',
        hooves: id === 'centaur' || id === 'satyr',
        shell: id === 'tortle',
        wings: flight(race) || flight(sub) || picks.includes('"winged"'),
        forged: id === 'warforged',
    };
}
function raceNotes(ctx) {
    const b = bodyOf(ctx);
    const out = [];
    if (b.hooves)
        out.push(`Обувь: у ${b.horse ? 'кентавра' : 'сатира'} копыта, обычная обувь не надевается. Волшебная обувь сама подстраивается под тело, её носят как обычно.`);
    if (b.shell)
        out.push('Панцирь: Класс доспеха 17, Ловкость не прибавляется. Доспех на панцирь не надевается и не помогает, щит работает как обычно.');
    if (b.forged)
        out.push('Встроенная защита: доспех встраивается в тело за 1 час и снимается так же; против вашей воли его не снять, пока вы живы. Класс доспеха +1.');
    if (b.wings)
        out.push('Крылья: в среднем или тяжёлом доспехе летать нельзя. В лёгком доспехе и со щитом летать можно.');
    if (b.horse)
        out.push('Тело кентавра: доспех и щит носят как обычно, волшебный доспех сам подстраивается под тело.');
    return out;
}
export function acParts(ctx) {
    var _a, _b, _c, _d, _e;
    const s = ctx.sheet;
    const out = [];
    for (const p of s.acParts || []) {
        const it = ((_a = p.src) === null || _a === void 0 ? void 0 : _a.uid) ? (((_b = ctx.hero.bag) === null || _b === void 0 ? void 0 : _b.items) || []).find((x) => x.uid === p.src.uid) : undefined;
        const name = it ? nameOf(ctx, it) : (_c = p.src) === null || _c === void 0 ? void 0 : _c.n;
        const ref = it ? (((_d = it.id) !== null && _d !== void 0 ? _d : it.base) ? 'item:' + ((_e = it.id) !== null && _e !== void 0 ? _e : it.base) : undefined) : srcRef(ctx, p.src);
        if (p.what === 'unarmored')
            out.push(['Без доспеха', `10 + Ловкость ${signed(p.v - 10)}`]);
        else if (p.what === 'armor')
            out.push([name || 'Доспех', String(p.v), ref]);
        else if (p.what === 'dex')
            out.push(['Ловкость', signed(p.v)]);
        else if (p.what === 'shield')
            out.push([name || 'Щит', signed(p.v), ref]);
        else if (p.what === 'calc')
            out.push([name || 'Своё умение', String(p.v), ref]);
        else if (p.what === 'min')
            out.push(['Не меньше', String(p.v)]);
        else
            out.push([name || 'Ещё', signed(p.v), ref]);
    }
    return out;
}
function placeWords(card) {
    if (card === 'main')
        return 'Основная рука держит оружие, фокусировку или любую вещь. Двуручное оружие занимает обе руки.';
    if (card === 'off')
        return 'Во второй руке держат щит, лёгкое оружие для боя двумя оружиями, фокусировку или любую вещь. Щит и двуручное оружие вместе не держат.';
    if (card === 'armor')
        return 'Доспех надевают и снимают минуты: в бою этого не сделать. Без доспеха Класс доспеха 10 + Ловкость.';
    if (card === 'worn')
        return 'Одежда, рюкзак, колчан, мешочек с компонентами: всё, что носят на себе. Таких вещей может быть сколько угодно.';
    if (card === 'worn:clothes')
        return 'Дорожная, обычная, отличная одежда, ряса, костюм: всё, что носят поверх тела. Одежды может быть сколько угодно.';
    if (card === 'worn:jewel')
        return 'Брошь, серьги, значок, татуировка, камень Йоун: украшения без своего места. Их может быть сколько угодно.';
    if (card === 'worn:bags')
        return 'Рюкзак, колчан, мешочек с компонентами, сумка хранения и всё, что носят при себе. Таких вещей может быть сколько угодно.';
    if (card === 'wrists')
        return 'Наручи и браслеты носят на запястьях, перчатки — на кистях: это разные вещи, можно носить и то и другое.';
    return 'Сюда надевают украшения и волшебные вещи. Своя вещь из инвентаря тоже надевается сюда.';
}
function handGroup(ctx, it) {
    const rec = recOf(ctx, it);
    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'shield' || (rec === null || rec === void 0 ? void 0 : rec.weapon) || (ctx.sheet.attacks || []).some((a) => a.uid === it.uid && a.kind === 'weapon'))
        return 'arms';
    if (['potion', 'scroll', 'ammo'].includes(rec === null || rec === void 0 ? void 0 : rec.cat))
        return 'rest';
    if (it.hid || (rec === null || rec === void 0 ? void 0 : rec.magic) || ['focus', 'wand', 'rod', 'staff'].includes(rec === null || rec === void 0 ? void 0 : rec.cat))
        return 'magic';
    return 'rest';
}
export function placeSheet(ctx, card) {
    const show = () => {
        var _a;
        const here = hereOf(ctx, card);
        const title = card === 'main' && ((_a = here[0]) === null || _a === void 0 ? void 0 : _a.eq) === 'both' ? PLACES.both.n : PLACES[card].long || PLACES[card].n;
        ctx.drawer.push({
            title,
            sub: here.length ? '' : card === 'armor' ? 'без доспеха' : 'свободно',
            body: (box) => {
                var _a;
                const out = el('p', 'drawer-foot gr-out');
                const run = (cmd) => {
                    const r = ctx.play(cmd);
                    if (r.no) {
                        out.textContent = r.no.n;
                        out.scrollIntoView({ block: 'nearest' });
                        return false;
                    }
                    ctx.redraw();
                    show();
                    return true;
                };
                const gone = takeNote(undefined, here.map((x) => x.uid));
                if (gone)
                    box.append(el('p', 'ft-note', gone));
                if (!here.length)
                    say(box, placeWords(card));
                const one = here.length === 1 && !card.startsWith('worn');
                const off = one ? tryOff(ctx, here[0].uid) : [];
                for (const it of here)
                    box.append(heldBlock(ctx, it, run, one ? off : tryOff(ctx, it.uid)));
                box.append(out);
                const can = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((x) => !here.includes(x) && target(placesOf(ctx, x), card, ctx, x));
                if (!can.length) {
                    box.append(el('p', 'drawer-foot', 'В сумке нет вещей для этого места. Добавьте вещь на вкладке «Предметы»: из правил или свою. Свою вещь можно надеть куда угодно.'));
                    return;
                }
                const hand = card === 'main' || card === 'off';
                const ready = new Set((ctx.sheet.attacks || []).filter((a) => a.ready).map((a) => a.uid));
                const rank = (x) => { var _a; return (card === 'off' && ((_a = recOf(ctx, x)) === null || _a === void 0 ? void 0 : _a.cat) === 'shield' ? 0 : x.eq !== undefined ? 1 : ready.has(x.uid) ? 2 : 3); };
                const picks = can.sort((a, b) => rank(a) - rank(b) || COLLATOR.compare(nameOf(ctx, a), nameOf(ctx, b))).map((x) => {
                    var _a;
                    const slot = target(placesOf(ctx, x), card, ctx, x);
                    const fit = tryOn(ctx, x.uid, slot);
                    const w = tryWords(fit, off);
                    const also = ((fit === null || fit === void 0 ? void 0 : fit.off) || []).filter((u) => !here.some((h) => h.uid === u)).map((u) => (ctx.hero.bag.items.find((y) => y.uid === u))).filter(Boolean);
                    const state = [w.words, x.eq !== undefined ? `сейчас: ${(((_a = PLACES[x.eq]) === null || _a === void 0 ? void 0 : _a.n) || '').toLowerCase()}` : '', ...also.map((y) => `уйдёт ${nameOf(ctx, y)}`)].filter(Boolean).join(' · ');
                    const t = tileEl(tileOf(ctx, { kind: 'item', it: x }), () => run({ t: 'item.wear', uid: x.uid, slot }), { cls: `gr-pick-r${w.dir ? ` is-${w.dir}` : ''}`, ...(state ? { state } : {}) });
                    t.dataset.uid = x.uid;
                    return { el: t, n: nameOf(ctx, x), g: hand ? handGroup(ctx, x) : '' };
                });
                const verb = one ? 'Заменить на' : hand ? 'Взять' : 'Надеть';
                const lead = picks.some((p) => p.g === 'arms') ? 'arms' : 'magic';
                const only = picks.every((p) => p.g === 'rest');
                box.append(pickList(`gear.${card}`, picks, {
                    findCls: 'gr-find', findFrom: 40,
                    groups: hand ? [
                        { key: 'arms', title: `${verb} ${card === 'off' && picks.some((p) => p.g === 'arms') ? 'щит или оружие' : 'оружие'}` },
                        { key: 'magic', title: lead === 'magic' ? `${verb} волшебное` : 'Волшебное и фокусировки' },
                        { key: 'rest', title: only ? verb : 'Другое из сумки', fold: !only },
                    ] : [{ key: '', title: verb }],
                }));
            },
        });
    };
    show();
}
function heldBlock(ctx, it, run, off) {
    var _a;
    const rec = recOf(ctx, it);
    const blk = el('div', 'gr-held');
    blk.dataset.uid = it.uid;
    const b = btn('go go-soft gr-off', () => run({ t: 'item.off', uid: it.uid }));
    b.textContent = ['main', 'off', 'both', 'shield'].includes(it.eq) ? 'Убрать в сумку' : 'Снять в сумку';
    const g = tray('gear.held', [tileEl(tileOf(ctx, { kind: 'item', it }), () => itemSheet(ctx, it.uid), { cls: 'b2-it' }), b]);
    g.classList.add('pk-held', 'gr-acts');
    const grip = gripOf(ctx, it);
    if (grip) {
        g.append(softBtn(grip.n, () => run({ t: 'item.wear', uid: it.uid, slot: grip.slot }), 'gr-grip'));
    }
    if (((_a = rec === null || rec === void 0 ? void 0 : rec.magic) === null || _a === void 0 ? void 0 : _a.attune) && !it.att) {
        const att = btn('go go-soft', () => run({ t: 'item.attune', uid: it.uid, on: true }));
        att.textContent = 'Настроиться';
        g.append(att);
    }
    blk.append(settle(g));
    const bad = troubleOf(ctx, it);
    if (bad)
        blk.append(el('p', 'drawer-text gr-bad', bad.text));
    const row = (ctx.sheet.attacks || []).find((a) => a.uid === it.uid);
    const base = el('p', 'pk-base');
    if (row)
        base.append(markHead(el('span', 'gr-atk', `Попадание ${signed(row.hit)}`), true));
    const line = tryLine({ shifts: off, hit: '', tune: false, off: [] });
    if (line)
        base.append(el('span', '', 'Если убрать:'), line);
    if (base.childNodes.length)
        blk.append(base);
    handSay(blk, row);
    return blk;
}
function handSay(blk, row) {
    if ((row === null || row === void 0 ? void 0 : row.hand) === 'off')
        blk.append(el('p', 'drawer-text gr-twf', `Бой двумя оружиями: после атаки основной рукой этим оружием можно ударить бонусным действием${row.offNoMod ? ', к урону без прибавки характеристики' : ''}.`));
    else if (row === null || row === void 0 ? void 0 : row.twfNo)
        blk.append(el('p', 'drawer-text gr-twf', row.twfNo));
}
export function gripOf(ctx, it) {
    var _a;
    const rec = recOf(ctx, it), can = placesOf(ctx, it);
    if (!((_a = rec === null || rec === void 0 ? void 0 : rec.weapon) === null || _a === void 0 ? void 0 : _a.vers) || !['main', 'both'].includes(it.eq) || !can.includes('both') || !can.includes('main'))
        return null;
    return it.eq === 'both' ? { n: `Взять одной рукой (${dice(rec.weapon.d)})`, slot: 'main' } : { n: `Взять двумя руками (${dice(rec.weapon.vers)})`, slot: 'both' };
}
export function wornSay(box, ctx, it) {
    const bad = troubleOf(ctx, it);
    if (bad)
        box.append(el('p', 'drawer-text gr-bad', bad.text));
    handSay(box, (ctx.sheet.attacks || []).find((a) => a.uid === it.uid));
}
export function battleList(ctx) {
    var _a;
    const items = ((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || [];
    const arms = (ctx.sheet.attacks || []).filter((a) => a.kind === 'weapon')
        .map((a) => ({ it: items.find((x) => x.uid === a.uid), on: !!(a.ready || a.away), arm: a }));
    return [...arms, ...usesOf(ctx.hero, ctx.rules).filter((x) => !x.it.hid && (x.it.eq === undefined || ['main', 'off', 'both'].includes(x.it.eq)))].filter((x) => x.it);
}
export function readySheet(ctx) {
    const show = () => ctx.drawer.show({
        title: 'К бою', sub: 'что показывать на «Бое»',
        body: (box) => {
            const list = battleList(ctx);
            const out = el('p', 'drawer-foot gr-out');
            if (!list.length) {
                say(box, 'В сумке нет оружия, зелий и свитков. Новую вещь кладут в сумку на вкладке «Предметы» кнопкой «Находка».');
                return;
            }
            say(box, 'Отметьте то, что пригодится в бою. Остальное лежит в сумке и на «Бое» не мешает. Оружие берётся в руку само при атаке, менять его ход не тратит.');
            const picks = list.map(({ it, on, arm }) => {
                const t = tileEl(tileOf(ctx, { kind: 'item', it }), () => {
                    const res = ctx.play({ t: 'item.ready', uid: it.uid, on: !on });
                    if (res.no) {
                        out.textContent = res.no.n;
                        out.scrollIntoView({ block: 'nearest' });
                        return;
                    }
                    ctx.redraw();
                    show();
                }, { cls: 'gr-rdy-r', ...((arm === null || arm === void 0 ? void 0 : arm.away) ? { state: 'брошено, лежит' } : { note: it.eq ? SLOT_WORDS[it.eq] : (arm === null || arm === void 0 ? void 0 : arm.throw) && !arm.throw.impro ? `метнуть ${arm.throw.rng[0]}/${arm.throw.rng[1]}` : '' }) });
                t.dataset.uid = it.uid;
                setPicked(t, on);
                return { el: t, n: nameOf(ctx, it), g: arm ? 'arms' : 'uses' };
            });
            box.append(out, pickList('gear.ready', picks, { findCls: 'gr-find', groups: [{ key: 'arms', title: 'Оружие' }, { key: 'uses', title: 'Зелья, свитки и прочее' }] }));
        },
    });
    show();
}
export function slotEl(onTap, cap, n) {
    const b = onTap ? btn('g2-slot', onTap) : el('div', 'g2-slot');
    b.append(el('span', 'g2-cap', cap));
    if (n) {
        const nm = el('span', 'g2-n', n);
        nm.dataset.full = n;
        b.append(nm);
    }
    b.setAttribute('aria-label', [n, cap].filter(Boolean).join(', '));
    return b;
}
export function fitSlot(s) {
    const nm = (s.querySelector('.g2-n'));
    if (!nm)
        return;
    const full = nm.dataset.full || '';
    nm.style.removeProperty('font-size');
    nm.textContent = full;
    const cut = () => nm.scrollWidth > nm.clientWidth + 0.5 || nm.scrollHeight > nm.clientHeight + 3;
    const names = [full, ITEM_SHORT[full] || full.replace(/^Волшебная палочка(?= )/, 'Палочка'), ...itemNames(full)];
    for (const n of names) {
        nm.style.removeProperty('font-size');
        nm.textContent = n;
        if (cut())
            nm.textContent = softBreaks(n);
        for (const size of [12.5, 12, 11.5, 11]) {
            if (!cut())
                break;
            nm.style.fontSize = `${size}px`;
        }
        if (!cut())
            break;
    }
}
const ATT_WORDS = ({ 3: 'три вещи', 4: 'четыре вещи', 5: 'пять вещей', 6: 'шесть вещей' });
export function attuneLimit(ctx) {
    var _a, _b, _c, _d, _e, _f;
    const max = Math.max(3, (_c = (_b = (_a = ctx.sheet) === null || _a === void 0 ? void 0 : _a.x) === null || _b === void 0 ? void 0 : _b.attune) !== null && _c !== void 0 ? _c : 0);
    if (max === 3)
        return { max, src: null };
    const R = ctx.rules || {};
    const get = (m, id) => ((m === null || m === void 0 ? void 0 : m.get) ? m.get(id) : undefined);
    for (const [cid, k] of Object.entries(((_d = ctx.sheet) === null || _d === void 0 ? void 0 : _d.levels) || {})) {
        const srcs = [get(R.classes, cid), get(R.subclasses, (_f = (_e = ctx.sheet) === null || _e === void 0 ? void 0 : _e.subs) === null || _f === void 0 ? void 0 : _f[cid])].filter(Boolean);
        for (const src of srcs) {
            for (const [f] of featuresAt(R, src, (k))) {
                if ((f.mods || []).some((m) => m.k === 'x.attune' && m.v === max))
                    return { max, src: { n: f.n, ref: `cf:${src.id}:${f.id}` } };
            }
        }
    }
    return { max, src: null };
}
export function attuneSheet(ctx) {
    var _a;
    const items = ((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || [];
    const on = items.filter((x) => x.att);
    const { max, src } = attuneLimit(ctx);
    ctx.drawer.show({
        title: 'Настройка', sub: `${on.length} из ${max}`,
        body: (box) => {
            if (on.length) {
                box.append(pickHead('Настроено', on.length), settle(tray('gear.attuned', on.map((it) => tileEl(tileOf(ctx, { kind: 'item', it }), () => itemSheet(ctx, it.uid), { cls: 'b2-it' })))));
            }
            else
                say(box, `Сейчас ни на что не настроено. ${items.some((x) => { var _a, _b; return (_b = (_a = recOf(ctx, x)) === null || _a === void 0 ? void 0 : _a.magic) === null || _b === void 0 ? void 0 : _b.attune; }) ? 'Нажмите на волшебную вещь, чтобы настроиться.' : 'Вещей, которым нужна настройка, в сумке нет.'}`);
            attunePick(ctx, box);
            say(box, `Некоторые волшебные вещи работают, только если на них настроиться: короткий отдых рядом с вещью.${on.length ? ' Снять настройку можно в карточке вещи: нажмите на неё.' : ''}`);
            const lim = el('p', 'drawer-text att-limit');
            if (src)
                lim.append(`Обычно настроиться можно не больше чем на три вещи сразу. Вам можно на ${ATT_WORDS[max] || max + ' вещей'}.`);
            else
                lim.append(`Настроиться можно не больше чем на ${ATT_WORDS[max] || max + ' вещей'} сразу.`);
            box.append(lim);
            if (src) {
                const from = el('p', 'drawer-text src-of att-from');
                from.append('Откуда: ', descLink(ctx, src.n, src.ref, 'src-link'));
                box.append(from);
            }
        },
    });
}
function attunePick(ctx, box) {
    var _a;
    const can = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((x) => { var _a, _b; return !x.att && !x.hid && ((_b = (_a = recOf(ctx, x)) === null || _a === void 0 ? void 0 : _a.magic) === null || _b === void 0 ? void 0 : _b.attune); });
    if (!can.length)
        return;
    const out = el('p', 'drawer-foot gr-out');
    const picks = can.map((x) => {
        const w = x.eq !== undefined ? tryWords(tryOn(ctx, x.uid)) : { words: '', dir: '' };
        const t = tileEl(tileOf(ctx, { kind: 'item', it: x }), () => {
            const a = ctx.play({ t: 'item.attune', uid: x.uid, on: true });
            if (a.no) {
                out.textContent = a.no.n;
                out.scrollIntoView({ block: 'nearest' });
                return;
            }
            ctx.redraw();
            attuneSheet(ctx);
        }, { cls: `gr-pick-r${w.dir ? ` is-${w.dir}` : ''}`, state: w.words || (x.eq !== undefined ? SLOT_WORDS[x.eq] || 'надето' : gainWords(recOf(ctx, x)).join(' · ') || 'лежит в сумке') });
        t.dataset.uid = x.uid;
        return { el: t, n: nameOf(ctx, x) };
    });
    box.append(pickList('gear.attune', picks, { groups: [{ key: '', title: 'Можно настроиться' }] }), out);
}
