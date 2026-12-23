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
import { tryOn, tryOff, tryLine, tryWords } from '../tryon.js';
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
function attackLine(ctx, it) {
    const a = (ctx.sheet.attacks || []).find((x) => x.uid === it.uid);
    if (!a)
        return '';
    return `атака ${signed(a.hit)} · ${dice(a.dmg).replace(/ - /g, ' − ')} ${(DAMAGE[a.t] || '').toLowerCase()}`;
}
function hintOf(ctx, it) {
    const rec = recOf(ctx, it);
    const atk = attackLine(ctx, it);
    if (atk)
        return atk;
    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'shield' && rec.armor)
        return `Класс Доспеха +${rec.armor.ac}`;
    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'armor') {
        const a = rec.armor;
        return `Класс Доспеха ${a.ac}${a.dex === true ? ' + Ловкость' : a.dex ? ' + Ловкость, не больше 2' : ''}`;
    }
    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'focus')
        return 'вместо компонентов без цены';
    if (!rec)
        return 'своя вещь';
    return CAT_WORDS[rec.cat] || '';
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
export const KIND = {
    protect: { n: 'Защита', rows: [['armor', 'лёгкий, средний или тяжёлый'], ['off', 'щит держат во второй руке']] },
    clothes: {
        n: 'Одежда',
        rows: [
            ['head', 'шлем, шляпа, корона, очки'], ['cloak', 'накидка, плащ-крылья'], ['hands', 'рукавицы, обмотки'],
            ['wrists', ''], ['belt', ''], ['feet', 'сапоги, туфли, подковы'], ['worn:clothes', 'сколько угодно'],
        ],
    },
    jewel: { n: 'Украшения', rows: [['neck', 'талисман, медальон'], ['ring1', 'на одну руку'], ['ring2', 'на другую руку'], ['worn:jewel', 'брошь, серьги, татуировка']] },
    bags: { n: 'Сумки', rows: [['worn:bags', 'рюкзак, колчан, мешочек и всё, что носят при себе · сколько угодно']] },
};
const ORDER = ['armor', 'shield', 'cloak', 'feet', 'head', 'hands', 'wrists', 'belt', 'neck', 'ring1', 'ring2', 'worn'];
export function wornOf(ctx, kind) {
    var _a;
    const items = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((x) => x.eq !== undefined && kindAt(x.eq, recOf(ctx, x)) === kind);
    return items.sort((a, b) => ORDER.indexOf(a.eq) - ORDER.indexOf(b.eq));
}
export function slotEl(onTap, id, cap, n, h, q = 0) {
    const b = onTap ? btn('g2-slot', onTap) : el('div', 'g2-slot');
    const top = el('span', 'g2-cap');
    top.append(el('span', '', cap));
    if (q > 1)
        top.append(el('b', 'g2-q', num(q)));
    const nm = el('span', 'g2-n', n);
    nm.dataset.full = n;
    b.append(top, nm);
    if (h)
        b.append(el('span', 'g2-h', h));
    b.dataset[KIND[id] ? 'kind' : 'place'] = id;
    b.setAttribute('aria-label', [cap, n, h].filter(Boolean).join(', '));
    return b;
}
export function fitSlot(s) {
    const nm = (s.querySelector('.g2-n'));
    const h = (s.querySelector('.g2-h'));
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
    if (h)
        h.classList.toggle('is-gone', nm.offsetHeight > 20);
}
function kindSlots(ctx, kind) {
    return KIND[kind].rows.map(([card, what]) => {
        var _a;
        const here = card === 'off' ? at(ctx, 'shield') : hereOf(ctx, card);
        const shell = card === 'armor' && !here.length && bodyOf(ctx).shell;
        const slot = card === 'off' ? 'shield' : card;
        const can = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((x) => !here.includes(x) && (card === 'off' ? placesOf(ctx, x).includes('shield') : target(placesOf(ctx, x), card, ctx, x)));
        const state = here.length ? 'is-on' : shell || !can.length ? 'is-nothing' : 'is-can';
        const bad = here.map((x) => troubleOf(ctx, x)).find(Boolean);
        const n = card === 'off' ? 'Щит' : card === 'armor' ? 'Доспех' : card === 'neck' ? 'Амулет, ожерелье' : PLACES[card].n;
        const r = slotEl(state === 'is-nothing' ? null : () => placeSheet(ctx, card), slot, n, shell ? 'Панцирь' : here.length ? nameOf(ctx, here[0]) : can.length ? 'пусто' : 'нечего надеть', shell ? 'доспех не надевается' : bad ? bad.short : here.length > 1 ? `и ещё ${here.length - 1}` : here.length ? wornHint(ctx, here[0]) : can.length ? `надеть · ${can.length}` : what, here.length);
        r.classList.add('gq-place', state);
        r.classList.toggle('is-warn', !!bad);
        return r;
    });
}
const wornHint = (ctx, it) => tileOf(ctx, { kind: 'item', it }).gist.split(' · ')[0];
export function kindSheet(ctx, kind) {
    const n = wornOf(ctx, kind).length;
    ctx.drawer.show({
        title: KIND[kind].n,
        sub: kind === 'bags' ? `при себе ${n}` : kind === 'protect' ? `надето ${n}` : `надето ${n} · одна вещь каждого вида`,
        body: (box) => {
            const slots = kindSlots(ctx, kind);
            const list = tray(`gear.${kind}`, slots);
            box.append(list);
            const fit = () => { if (list.isConnected)
                slots.forEach(fitSlot); };
            requestAnimationFrame(fit);
            if (document.fonts.status !== 'loaded')
                document.fonts.ready.then(fit);
            for (const t of raceNotes(ctx, kind))
                box.append(el('p', 'gq-race', t));
            if (kind === 'clothes' || kind === 'jewel')
                say(box, RULE_ONE);
        },
    });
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
function raceNotes(ctx, kind) {
    const b = bodyOf(ctx);
    const out = [];
    if (kind === 'clothes' && b.hooves)
        out.push(`Обувь: у ${b.horse ? 'кентавра' : 'сатира'} копыта, обычная обувь не надевается. Волшебная обувь сама подстраивается под тело, её носят как обычно.`);
    if (kind === 'protect' && b.shell)
        out.push('Панцирь: Класс доспеха 17, Ловкость не прибавляется. Доспех на панцирь не надевается и не помогает, щит работает как обычно.');
    if (kind === 'protect' && b.forged)
        out.push('Встроенная защита: доспех встраивается в тело за 1 час и снимается так же; против вашей воли его не снять, пока вы живы. Класс доспеха +1.');
    if (kind === 'protect' && b.wings)
        out.push('Крылья: в среднем или тяжёлом доспехе летать нельзя. В лёгком доспехе и со щитом летать можно.');
    if (kind === 'protect' && b.horse)
        out.push('Тело кентавра: доспех и щит носят как обычно, волшебный доспех сам подстраивается под тело.');
    return out;
}
function silhouette(b) {
    const wing = b.wings ? (b.horse
        ? '<path class="gq-wing" d="M44 42 C64 18 84 14 98 20 C86 30 74 44 62 60 Z"/>'
        : '<path class="gq-wing" d="M38 44 C20 20 6 22 2 30 C12 40 20 58 30 72 Z"/><path class="gq-wing" d="M62 44 C80 20 94 22 98 30 C88 40 80 58 70 72 Z"/>') : '';
    if (b.horse) {
        return `${wing}<ellipse cx="34" cy="19" rx="9" ry="11"/><path d="M30 29 h8 v6 h-8 Z"/>`
            + '<path d="M21 38 C28 34 40 34 47 38 L49 76 C40 80 28 80 19 76 Z"/>'
            + '<path d="M21 39 C16 56 13 72 11 89 L17 91 C19 76 22 62 26 52 Z"/><path d="M47 39 C52 56 55 72 57 89 L51 91 C49 76 46 62 42 52 Z"/>'
            + '<path d="M19 74 C20 66 32 64 48 68 L118 70 C134 70 140 84 138 100 C136 116 126 122 112 122 L40 122 C26 122 18 110 18 96 Z"/>'
            + '<path d="M28 118 L31 194 L38 194 L40 120 Z"/><path d="M44 120 L45 194 L52 194 L53 120 Z"/>'
            + '<path d="M104 120 L106 194 L113 194 L114 120 Z"/><path d="M120 118 L124 194 L131 194 L130 116 Z"/>'
            + '<path d="M138 86 C148 100 148 124 142 138 L138 136 C142 122 141 104 135 94 Z"/>'
            + '<path class="gq-hoof" d="M30 194 h9 v6 h-9 Z M44 194 h9 v6 h-9 Z M105 194 h9 v6 h-9 Z M123 194 h9 v6 h-9 Z"/>';
    }
    const shell = b.shell ? '<ellipse class="gq-shell" cx="50" cy="70" rx="24" ry="33"/>' : '';
    return `${wing}${shell}<ellipse cx="50" cy="20" rx="10" ry="12"/><path d="M46 31 h8 v7 h-8 Z"/>`
        + '<path d="M34 40 C42 36 58 36 66 40 L70 96 C58 101 42 101 30 96 Z"/>'
        + '<path d="M33 42 C27 60 23 78 21 97 L28 99 C30 82 33 66 38 54 Z"/><path d="M67 42 C73 60 77 78 79 97 L72 99 C70 82 67 66 62 54 Z"/>'
        + '<path d="M33 98 L36 194 L47 194 L49 102 Z"/><path d="M67 98 L64 194 L53 194 L51 102 Z"/>'
        + `<path class="${b.hooves ? 'gq-hoof' : 'gq-foot'}" d="M35 194 h12 v6 h-12 Z M53 194 h12 v6 h-12 Z"/>`;
}
export function figurePic(ctx) {
    const b = bodyOf(ctx);
    const shape = b.horse ? 'horse' : 'human';
    const w = shape === 'horse' ? 150 : 100;
    const g = b.small ? `<g transform="translate(${w * 0.13} ${210 * 0.26}) scale(.74)">` : '<g>';
    const box = el('div', 'gq-fig');
    box.dataset.body = [shape, b.small && 'small', b.shell && 'shell', b.wings && 'wings'].filter(Boolean).join(' ');
    const pic = el('span', 'gq-pic');
    pic.innerHTML = `<svg viewBox="0 0 ${w} 210" role="img" aria-label="Образ героя${b.n ? ': ' + b.n.replace(/[<>"&]/g, '') : ''}">${g}<g class="gq-body">${silhouette(b)}</g></g></svg>`;
    box.append(pic);
    return box;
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
export function shortHint(ctx, it) {
    const a = (ctx.sheet.attacks || []).find((x) => x.uid === it.uid);
    if (a)
        return dice(a.dmg).replace(/ - /g, ' − ');
    const rec = recOf(ctx, it);
    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'shield' && rec.armor)
        return `КД +${rec.armor.ac}`;
    return hintOf(ctx, it);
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
    const can = placesOf(ctx, it);
    if ((rec === null || rec === void 0 ? void 0 : rec.weapon) && can.includes('both') && can.includes('main')) {
        const two = it.eq === 'both';
        const sw = btn('go go-soft gr-grip', () => run({ t: 'item.wear', uid: it.uid, slot: two ? 'main' : 'both' }));
        sw.textContent = two ? `Взять одной рукой (${dice(rec.weapon.d)})` : `Взять двумя руками (${dice(rec.weapon.vers)})`;
        g.append(sw);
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
    if ((row === null || row === void 0 ? void 0 : row.hand) === 'off')
        blk.append(el('p', 'drawer-text gr-twf', `Бой двумя оружиями: после атаки основной рукой этим оружием можно ударить бонусным действием${row.offNoMod ? ', к урону без прибавки характеристики' : ''}.`));
    else if (row === null || row === void 0 ? void 0 : row.twfNo)
        blk.append(el('p', 'drawer-text gr-twf', row.twfNo));
    return blk;
}
export function readySheet(ctx) {
    const show = () => ctx.drawer.show({
        title: 'Оружие наготове', sub: 'что показывать на «Бое»',
        body: (box) => {
            say(box, 'Отметьте оружие, которым будете биться. На «Бое» оно всё видно: ударить, метнуть, ударить второй рукой. В руку оно берётся само при атаке, менять оружие ход не тратит.');
            const out = el('p', 'drawer-foot gr-out');
            const ws = (ctx.sheet.attacks || []).filter((a) => a.kind === 'weapon');
            if (!ws.length)
                say(box, 'Оружия в сумке нет. Добавьте его на вкладке «Предметы».');
            const picks = ws.map((a) => {
                var _a;
                const on = !!(a.ready || a.away);
                const it = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).find((x) => x.uid === a.uid);
                const t = tileEl(tileOf(ctx, { kind: 'item', it }), () => {
                    const res = ctx.play({ t: 'item.ready', uid: a.uid, on: !on });
                    if (res.no) {
                        out.textContent = res.no.n;
                        out.scrollIntoView({ block: 'nearest' });
                        return;
                    }
                    ctx.redraw();
                    show();
                }, { cls: 'gr-rdy-r', ...(a.away ? { state: 'брошено, лежит' } : { note: a.eq ? SLOT_WORDS[a.eq] : a.throw && !a.throw.impro ? `метнуть ${a.throw.rng[0]}/${a.throw.rng[1]}` : '' }) });
                t.dataset.uid = a.uid;
                setPicked(t, on);
                return { el: t, n: a.n };
            });
            if (ws.length)
                box.append(pickList('gear.ready', picks));
            box.append(out);
        },
    });
    show();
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
