// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/gear.js
import { DAMAGE } from '../../format/dict.js';
import { signed } from '../words.js';
import { el, btn, say } from './parts.js';
import { recOf, nameOf, facts, dice, textBlock, itemSheet, CAT_WORDS, FOCUS_WORDS, SLOT_WORDS } from './bag.js';
import { chargeBlock, takeNote } from './charges.js';
import { markHead } from '../marks.js';
import { acSheet } from './ac.js';
import { srcRef, descLink } from '../desc.js';
import { featuresAt } from '../../format/hero.js';
import { naturalSlot, wornKind, kindAt, SLOT_KIND } from '../../core/wear.js';
import { actsOf } from '../drawer.js';
import { isV2 } from '../ver.js';
import { tryOn, tryLine } from '../tryon.js';
import { tileOf, tileEl } from '../tile.js';
import { wholeWords } from '../place.js';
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
export function mountGear(pane, ctx) {
    const box = el('div', 'gear gq');
    pane.append(box);
    const top = el('section', 'gq-top gq-dollbox');
    const doll = el('div', 'gq-doll');
    const left = el('div', 'gq-col gq-col-l');
    const both = at(ctx, 'both')[0];
    left.append(placeCard(ctx, 'main', both ? 'gq-hand gq-tile gq-both' : 'gq-hand gq-tile', true));
    if (!both)
        left.append(placeCard(ctx, 'off', 'gq-hand gq-tile', true));
    left.append(kindTile(ctx, 'protect'));
    const right = el('div', 'gq-col gq-col-r');
    for (const k of ['clothes', 'jewel', 'bags'])
        right.append(kindTile(ctx, k));
    doll.append(left, figure(ctx), right);
    const under = el('div', 'gq-under');
    const add = btn('gq-chip gq-chip-add', () => placesSheet(ctx));
    add.textContent = '+ надеть';
    under.append(attuneBtn(ctx), add);
    top.append(doll, under);
    box.append(top, readyBlock(ctx));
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
const weaponKinds = (ctx) => new Set((ctx.sheet.attacks || []).filter((a) => a.kind === 'weapon').map((a) => a.with));
function weaponHint(a) {
    return [
        `${dice(a.dmg).replace(/ - /g, ' − ')} ${(DAMAGE[a.t] || '').toLowerCase()}`,
        a.range === 'ranged' && a.rng ? `${a.rng[0]}/${a.rng[1]} футов` : '',
        a.throw && !a.throw.impro ? `метнуть ${a.throw.rng[0]}/${a.throw.rng[1]}` : '',
    ].filter(Boolean).join(' · ');
}
function readyBlock(ctx) {
    const sec = el('section', 'gq-sec gq-ready');
    const groups = readyGroups(ctx);
    const head = el('div', 'gq-head');
    head.append(el('h2', 'gq-title', `Наготове к бою · ${groups.length}`), el('span', 'gq-note', 'на «Бое» только это'));
    sec.append(head);
    const list = el('div', 'gq-list');
    const out = el('p', 'gq-out');
    for (const g of groups) {
        const row = el('div', 'gq-row');
        row.dataset.with = g.a.with;
        const tick = btn('gq-tick is-on', () => {
            for (const uid of g.uids) {
                const r = ctx.play({ t: 'item.ready', uid, on: false });
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
            }
            ctx.redraw();
        });
        tick.setAttribute('aria-label', `Убрать из «Наготове»: ${g.a.n}`);
        tick.setAttribute('aria-pressed', 'true');
        const body = btn('gq-body', () => itemSheet(ctx, g.a.uid));
        const t = el('span', 'gq-t');
        t.append(el('b', 'gq-n', `${g.a.n}${g.n > 1 ? ` × ${g.n}` : ''}`), el('span', 'gq-h', weaponHint(g.a)));
        body.append(t);
        if (g.held)
            body.append(el('span', 'gq-badge', g.a.eq === 'both' ? 'в руках' : 'в руке'));
        else if (g.away)
            body.append(el('span', 'gq-badge is-away', g.away === g.n ? 'брошено' : `брошено ${g.away}`));
        row.append(tick, body);
        list.append(row);
    }
    if (!groups.length)
        list.append(el('p', 'gq-empty', weaponKinds(ctx).size ? 'Ничего не подготовлено: на «Бое» атак оружием нет. Нажмите ниже и отметьте, чем будете биться.' : 'Оружия в сумке нет. Добавьте его на вкладке «Предметы».'));
    sec.append(list);
    const rest = weaponKinds(ctx).size - groups.length;
    if (weaponKinds(ctx).size) {
        const add = btn('gq-add gr-rdy', () => readySheet(ctx));
        add.textContent = rest > 0 ? `+ Подготовить ещё · в сумке ${rest} ${plural(rest, 'вид', 'вида', 'видов')} оружия` : 'Всё оружие наготове · изменить';
        sec.append(add);
    }
    sec.append(out);
    return sec;
}
function plural(n, one, few, many) {
    const d = n % 10, h = n % 100;
    return d === 1 && h !== 11 ? one : d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many;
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
    jewel: { n: 'Украшения', rows: [['neck', 'амулет, ожерелье, талисман'], ['ring1', 'на одну руку'], ['ring2', 'на другую руку'], ['worn:jewel', 'брошь, серьги, татуировка · сколько угодно']] },
    bags: { n: 'Сумки', rows: [['worn:bags', 'рюкзак, колчан, мешочек и всё, что носят при себе · сколько угодно']] },
};
const ORDER = ['armor', 'shield', 'cloak', 'feet', 'head', 'hands', 'wrists', 'belt', 'neck', 'ring1', 'ring2', 'worn'];
export function wornOf(ctx, kind) {
    var _a;
    const items = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((x) => x.eq !== undefined && kindAt(x.eq, recOf(ctx, x)) === kind);
    return items.sort((a, b) => ORDER.indexOf(a.eq) - ORDER.indexOf(b.eq));
}
function kindTile(ctx, kind) {
    const list = wornOf(ctx, kind);
    const body = bodyOf(ctx);
    const b = btn('gr-card gq-tile gq-kind', () => kindSheet(ctx, kind));
    b.dataset.kind = kind;
    const head = el('span', 'gq-tl');
    head.append(el('span', '', KIND[kind].n));
    if (list.length)
        head.append(el('b', 'gq-tc', String(list.length)));
    b.append(head);
    const armor = list.find((x) => x.eq === 'armor');
    if (kind === 'protect' && !armor) {
        b.append(el('span', 'gq-tn' + (body.shell ? '' : ' is-none'), body.shell ? 'Панцирь' : 'Без доспеха'));
        if (list.length)
            b.append(el('span', 'gq-tm', 'щит в руке'));
    }
    else if (list.length) {
        b.append(el('span', 'gq-tn', nameOf(ctx, list[0])));
        if (kind === 'protect' && list.length > 1)
            b.append(el('span', 'gq-tm', 'щит в руке'));
        else if (list.length > 1)
            b.append(el('span', 'gq-tm', `и ещё ${list.length - 1}`));
    }
    else {
        b.append(el('span', 'gq-tn is-none', 'ничего'));
    }
    const bad = list.map((x) => troubleOf(ctx, x)).find(Boolean);
    if (bad)
        b.classList.add('is-warn');
    if (list.some((x) => x.att))
        b.classList.add('is-att');
    b.setAttribute('aria-label', `${KIND[kind].n}: ${list.length ? list.map((x) => nameOf(ctx, x)).join(', ') : 'ничего'}${bad ? `, ${bad.short}` : ''}`);
    return b;
}
function kindRows(ctx, kind, list) {
    var _a;
    for (const [card, what] of KIND[kind].rows) {
        const here = card === 'off' ? at(ctx, 'shield') : hereOf(ctx, card);
        const shell = card === 'armor' && !here.length && bodyOf(ctx).shell;
        const slot = card === 'off' ? 'shield' : card;
        const can = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((x) => !here.includes(x) && (card === 'off' ? placesOf(ctx, x).includes('shield') : target(placesOf(ctx, x), card, ctx, x)));
        const state = here.length ? 'is-on' : shell || !can.length ? 'is-nothing' : 'is-can';
        const r = state === 'is-nothing' ? el('div', 'gr-pick-r gq-place is-nothing') : btn(`gr-pick-r gq-place ${state}`, () => placeSheet(ctx, card));
        r.dataset.place = slot;
        if (here.some((x) => troubleOf(ctx, x)))
            r.classList.add('is-warn');
        const t = el('span', 'gr-pick-t');
        const n = card === 'off' ? 'Щит' : card === 'armor' ? 'Доспех' : PLACES[card].n;
        t.append(el('small', 'gr-pick-h', shell ? `${n} · на панцирь не надевается` : what ? `${n} · ${what}` : n), el('span', 'gr-pick-n', shell ? 'Панцирь' : here.length ? here.map((x) => nameOf(ctx, x)).join(', ')
            : can.length ? 'пусто' : 'в сумке нечего надеть'));
        r.append(t);
        if (state === 'is-on')
            r.append(el('span', 'gq-mark', 'надето'));
        else if (state === 'is-can')
            r.append(el('span', 'gq-put', `надеть · ${can.length}`));
        list.append(r);
    }
}
export function kindSheet(ctx, kind) {
    const n = wornOf(ctx, kind).length;
    ctx.drawer.show({
        title: KIND[kind].n,
        sub: kind === 'bags' ? `при себе ${n}` : kind === 'protect' ? `надето ${n}` : `надето ${n} · одна вещь каждого вида`,
        body: (box) => {
            const list = el('div', 'gr-pick');
            kindRows(ctx, kind, list);
            box.append(list);
            for (const t of raceNotes(ctx, kind))
                box.append(el('p', 'gq-race', t));
            if (kind === 'clothes' || kind === 'jewel')
                say(box, RULE_ONE);
        },
    });
}
const RULE_ONE = 'Одна вещь каждого вида: одна обувь, один плащ, один головной убор, одни перчатки, одни наручи, одно ожерелье, два кольца. Одежды, украшений вроде брошей и сумок сколько угодно. Волшебная вещь, которую носят, почти всегда сама подстраивается под размер и сложение носящего.';
function placesSheet(ctx) {
    ctx.drawer.show({
        title: 'Надеть', sub: 'выберите место',
        body: (box) => {
            for (const kind of ['protect', 'clothes', 'jewel', 'bags']) {
                box.append(el('h3', 'gr-ptitle', KIND[kind].n));
                const list = el('div', 'gr-pick');
                kindRows(ctx, kind, list);
                box.append(list);
            }
        },
    });
}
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
function figure(ctx) {
    const box = figurePic(ctx);
    box.append(acTile(ctx));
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
function acTile(ctx) {
    const s = ctx.sheet;
    const parts = acParts(ctx);
    const b = btn('gr-ac', () => acSheet(ctx));
    b.append(el('span', 'gr-ac-l', 'Класс доспеха'), el('b', 'gr-ac-v', String(s.ac)));
    b.append(el('span', 'gr-ac-h', parts.map(([k, v]) => `${k.toLowerCase()} ${v}`).join(', ')));
    return b;
}
function placeCard(ctx, card, cls, short) {
    var _a;
    const here = cardSlots(card).flatMap((s) => at(ctx, s));
    const b = btn(`gr-card ${cls || ''}`.trim(), () => placeSheet(ctx, card));
    b.dataset.place = card;
    const label = card === 'main' && ((_a = here[0]) === null || _a === void 0 ? void 0 : _a.eq) === 'both' ? PLACES.both.n : PLACES[card].n;
    b.append(el('span', 'gr-card-l', label), el('i', 'gr-ic pl-' + (card === 'worn' ? 'worn' : card)));
    if (!here.length) {
        b.classList.add('is-empty');
        b.append(el('span', 'gr-card-n', card === 'armor' ? 'Без доспеха' : card === 'worn' ? 'Ничего' : 'Свободна'), el('span', 'gr-card-h', card === 'armor' ? 'нажмите, чтобы надеть' : card === 'worn' ? 'нажмите, чтобы надеть' : 'нажмите, чтобы взять'));
        return b;
    }
    if (card === 'worn') {
        b.append(el('span', 'gr-card-n', here.map((x) => nameOf(ctx, x)).join(', ')));
        return b;
    }
    const it = here[0];
    b.append(el('span', 'gr-card-n', nameOf(ctx, it)));
    const bad = troubleOf(ctx, it);
    if (bad) {
        b.classList.add('is-warn');
        b.append(el('span', 'gr-card-h', bad.short));
    }
    else
        b.append(el('span', 'gr-card-h', short ? shortHint(ctx, it) : hintOf(ctx, it)));
    return b;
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
export function placeSheet(ctx, card) {
    const show = () => {
        var _a;
        const here = hereOf(ctx, card);
        const title = card === 'main' && ((_a = here[0]) === null || _a === void 0 ? void 0 : _a.eq) === 'both' ? PLACES.both.n : PLACES[card].long || PLACES[card].n;
        ctx.drawer.push({
            title,
            sub: here.length ? here.map((x) => nameOf(ctx, x)).join(', ') : card === 'armor' ? 'без доспеха' : 'свободно',
            body: (box) => {
                var _a, _b;
                const out = el('p', 'drawer-foot gr-out');
                const run = (cmd) => {
                    const r = ctx.play(cmd);
                    if (r.no) {
                        out.textContent = r.no.n;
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
                for (const it of here)
                    box.append(heldBlock(ctx, it, run, here.length > 1, show, here.length === 1 ? actsOf(box) : null));
                const can = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((x) => !here.includes(x) && target(placesOf(ctx, x), card, ctx, x));
                const pick = el('div', 'gr-pick');
                if (can.length) {
                    pick.append(el('h3', 'gr-ptitle', here.length && !card.startsWith('worn') ? 'Заменить на' : ['main', 'off'].includes(card) ? 'Взять' : 'Надеть'));
                    for (const x of can) {
                        const r = btn('gr-pick-r', () => run({ t: 'item.wear', uid: x.uid, slot: target(placesOf(ctx, x), card, ctx, x) }));
                        r.dataset.uid = x.uid;
                        const t = el('span', 'gr-pick-t');
                        const fit = isV2() ? tryOn(ctx, x.uid, target(placesOf(ctx, x), card, ctx, x)) : null;
                        t.append(el('span', 'gr-pick-n', nameOf(ctx, x)), el('small', 'gr-pick-h', [
                            (fit === null || fit === void 0 ? void 0 : fit.hit) || hintFor(ctx, x, card),
                            x.eq !== undefined ? `сейчас: ${(((_b = PLACES[x.eq]) === null || _b === void 0 ? void 0 : _b.n) || '').toLowerCase()}` : '',
                        ].filter(Boolean).join(' · ')));
                        const line = tryLine(fit);
                        if (line)
                            t.append(line);
                        r.append(t);
                        pick.append(r);
                    }
                }
                else {
                    pick.append(el('p', 'drawer-foot', 'В сумке нет вещей для этого места. Добавьте вещь на вкладке «Предметы»: из правил или свою. Свою вещь можно надеть куда угодно.'));
                }
                box.append(pick, out);
            },
        });
    };
    show();
}
function hintFor(ctx, it, card) {
    const rec = recOf(ctx, it);
    const wp = rec === null || rec === void 0 ? void 0 : rec.weapon;
    if (wp) {
        const two = target(placesOf(ctx, it), card) === 'both';
        return `${dice(two && wp.vers ? wp.vers : wp.d)} ${(DAMAGE[wp.t] || '').toLowerCase()}${two ? ', обеими руками' : ''}`;
    }
    return hintOf(ctx, it);
}
function heldBlock(ctx, it, run, named, again = () => { }, top = (null)) {
    var _a;
    const rec = recOf(ctx, it);
    const blk = el('div', 'gr-held');
    blk.dataset.uid = it.uid;
    const v2 = isV2();
    if (v2) {
        const g = el('div', 'gr-held-t ft-new');
        g.append(tileEl(tileOf(ctx, { kind: 'item', it }), () => itemSheet(ctx, it.uid), { cls: 'b2-it' }));
        blk.append(g);
        requestAnimationFrame(() => wholeWords(g));
    }
    else if (named)
        blk.append(el('h3', 'gr-held-n', nameOf(ctx, it)));
    const bad = troubleOf(ctx, it);
    if (bad)
        blk.append(el('p', 'drawer-text gr-bad', bad.text));
    const atk = attackLine(ctx, it);
    if (atk)
        blk.append(markHead(el('p', 'drawer-text gr-atk', atk[0].toUpperCase() + atk.slice(1)), true));
    const row = (ctx.sheet.attacks || []).find((a) => a.uid === it.uid);
    if ((row === null || row === void 0 ? void 0 : row.hand) === 'off')
        blk.append(el('p', 'drawer-text gr-twf', `Бой двумя оружиями: после атаки основной рукой этим оружием можно ударить бонусным действием${row.offNoMod ? ', к урону без прибавки характеристики' : ''}.`));
    else if (row === null || row === void 0 ? void 0 : row.twfNo)
        blk.append(el('p', 'drawer-text gr-twf', row.twfNo));
    if (!v2) {
        blk.append(facts(ctx, it, rec));
        if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'focus')
            say(blk, FOCUS_WORDS[rec.focus] || '');
        textBlock(blk, it, rec);
        const chb = chargeBlock(ctx, it, again);
        if (chb)
            (top && !chb.querySelector('.ch-spell') ? top : blk).append(chb);
    }
    const acts = el('div', 'gr-acts');
    const can = placesOf(ctx, it);
    if ((rec === null || rec === void 0 ? void 0 : rec.weapon) && can.includes('both') && can.includes('main')) {
        const two = it.eq === 'both';
        const sw = btn('go go-soft gr-grip', () => run({ t: 'item.wear', uid: it.uid, slot: two ? 'main' : 'both' }));
        sw.textContent = two ? `Взять одной рукой (${dice(rec.weapon.d)})` : `Взять двумя руками (${dice(rec.weapon.vers)})`;
        acts.append(sw);
    }
    if (((_a = rec === null || rec === void 0 ? void 0 : rec.magic) === null || _a === void 0 ? void 0 : _a.attune) && !(v2 && it.att)) {
        const att = btn('go go-soft', () => run({ t: 'item.attune', uid: it.uid, on: !it.att }));
        att.textContent = it.att ? 'Снять настройку' : 'Настроиться';
        acts.append(att);
    }
    const off = btn('go go-soft gr-off', () => run({ t: 'item.off', uid: it.uid }));
    off.textContent = ['main', 'off', 'both', 'shield'].includes(it.eq) ? 'Убрать в сумку' : 'Снять и убрать в сумку';
    acts.append(off);
    blk.append(acts);
    return blk;
}
export function readySheet(ctx) {
    const show = () => ctx.drawer.show({
        title: 'Оружие наготове', sub: 'что показывать на «Бое»',
        body: (box) => {
            var _a, _b, _c;
            say(box, 'Отметьте оружие, которым будете биться. На «Бое» оно всё видно: ударить, метнуть, ударить второй рукой. В руку оно берётся само при атаке, менять оружие ход не тратит.');
            const list = el('div', 'gr-rdy-list');
            const out = el('p', 'drawer-foot gr-out');
            const ws = (ctx.sheet.attacks || []).filter((a) => a.kind === 'weapon');
            if (!ws.length)
                say(box, 'Оружия в сумке нет. Добавьте его на вкладке «Предметы».');
            for (const a of ws) {
                const on = !!(a.ready || a.away);
                const r = btn('ft-offer ft-add-o gr-rdy-r', () => {
                    const res = ctx.play({ t: 'item.ready', uid: a.uid, on: !on });
                    if (res.no) {
                        out.textContent = res.no.n;
                        return;
                    }
                    ctx.redraw();
                    show();
                });
                r.dataset.uid = a.uid;
                r.setAttribute('aria-pressed', String(on));
                if (on)
                    r.classList.add('is-on');
                const it = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).find((x) => x.uid === a.uid);
                const t = el('span', 'ft-offer-t');
                t.append(el('b', '', `${a.n}${((_b = it === null || it === void 0 ? void 0 : it.n) !== null && _b !== void 0 ? _b : 1) > 1 ? ` × ${it.n}` : ''}`), el('span', '', [
                    `${dice(a.dmg).replace(/ - /g, ' − ')} ${(DAMAGE[a.t] || '').toLowerCase()}`,
                    a.throw && !a.throw.impro ? `метнуть ${a.throw.rng[0]}/${a.throw.rng[1]} футов` : '',
                    a.away ? 'брошено, лежит' : a.eq ? `сейчас: ${(((_c = PLACES[a.eq]) === null || _c === void 0 ? void 0 : _c.n) || '').toLowerCase()}` : '',
                ].filter(Boolean).join(' · ')));
                r.append(el('i', 'ft-tick'), t);
                list.append(r);
            }
            box.append(list, out);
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
            if (isV2())
                attunePick(ctx, box);
            say(box, 'Некоторые волшебные вещи работают, только если на них настроиться: короткий отдых рядом с вещью. Снять настройку можно на вкладке вещи.');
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
            if (on.length) {
                const dl = el('dl', 'tk-facts');
                for (const x of on)
                    dl.append(el('dt', '', nameOf(ctx, x)), el('dd', '', 'настроено'));
                box.append(dl);
            }
            else
                say(box, `Сейчас ни на что не настроено. ${items.some((x) => { var _a, _b; return (_b = (_a = recOf(ctx, x)) === null || _a === void 0 ? void 0 : _a.magic) === null || _b === void 0 ? void 0 : _b.attune; }) ? 'Нажмите на волшебную вещь, чтобы настроиться.' : 'Вещей, которым нужна настройка, в сумке нет.'}`);
        },
    });
}
function attunePick(ctx, box) {
    var _a;
    const can = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((x) => { var _a, _b; return !x.att && !x.hid && ((_b = (_a = recOf(ctx, x)) === null || _a === void 0 ? void 0 : _a.magic) === null || _b === void 0 ? void 0 : _b.attune); });
    if (!can.length)
        return;
    const out = el('p', 'drawer-foot gr-out');
    const pick = el('div', 'gr-pick');
    pick.append(el('h3', 'gr-ptitle', 'Настроиться'));
    for (const x of can) {
        const r = btn('gr-pick-r', () => {
            const a = ctx.play({ t: 'item.attune', uid: x.uid, on: true });
            if (a.no) {
                out.textContent = a.no.n;
                out.scrollIntoView({ block: 'nearest' });
                return;
            }
            ctx.redraw();
            attuneSheet(ctx);
        });
        r.dataset.uid = x.uid;
        const t = el('span', 'gr-pick-t');
        t.append(el('span', 'gr-pick-n', nameOf(ctx, x)), el('small', 'gr-pick-h', x.eq !== undefined ? SLOT_WORDS[x.eq] || 'надето' : 'лежит в сумке'));
        const line = x.eq !== undefined ? tryLine(tryOn(ctx, x.uid)) : null;
        if (line)
            t.append(line);
        r.append(t);
        pick.append(r);
    }
    box.append(pick, out);
}
function attuneBtn(ctx) {
    var _a;
    const on = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((x) => x.att);
    const { max } = attuneLimit(ctx);
    const b = btn('gr-att', () => attuneSheet(ctx));
    b.append(el('span', 'gr-att-n', 'Настройка'));
    const pips = el('span', 'gr-att-p' + (max > 3 ? ' is-many' : ''));
    for (let i = 0; i < max; i++)
        pips.append(el('i', i < on.length ? 'is-on' : ''));
    b.append(pips);
    b.setAttribute('aria-label', `Настройка: ${on.length} из ${max}`);
    return b;
}
