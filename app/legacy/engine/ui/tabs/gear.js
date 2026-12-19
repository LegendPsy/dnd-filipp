// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/gear.js
import { DAMAGE } from '../../format/dict.js';
import { signed } from '../words.js';
import { el, btn, say } from './parts.js';
import { recOf, nameOf, facts, dice, textBlock, itemSheet, CAT_WORDS, FOCUS_WORDS } from './bag.js';
import { chargeBlock, takeNote } from './charges.js';
import { markHead } from '../marks.js';
import { acSheet } from './ac.js';
import { srcRef, descLink } from '../desc.js';
import { featuresAt } from '../../format/hero.js';
export const PLACES = {
    main: { n: 'Основная рука' },
    off: { n: 'Вторая рука' },
    both: { n: 'Обе руки' },
    shield: { n: 'Вторая рука' },
    armor: { n: 'Доспех' },
    worn: { n: 'На себе', long: 'Одежда и то, что носят на себе' },
    head: { n: 'Голова' },
    neck: { n: 'Шея' },
    cloak: { n: 'Плечи' },
    hands: { n: 'Кисти рук' },
    belt: { n: 'Пояс' },
    feet: { n: 'Ноги' },
    ring1: { n: 'Кольцо' },
    ring2: { n: 'Кольцо' },
};
const SMALL = ['head', 'neck', 'cloak', 'hands', 'belt', 'feet', 'ring1', 'ring2'];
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
            if (rec.magic && rec.cat === 'wondrous')
                return ['worn', 'main', 'off'];
            return ['main', 'off'];
    }
}
const at = (ctx, slot) => { var _a; return (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((x) => x.eq === slot); };
const cardSlots = (card) => (card === 'main' ? ['main', 'both'] : card === 'off' ? ['off', 'shield'] : [card]);
function target(can, card) {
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
function troubleOf(ctx, it) {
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
    const top = el('section', 'gq-top');
    const both = at(ctx, 'both')[0];
    top.append(placeCard(ctx, 'main', both ? 'gq-hand gq-both' : 'gq-hand'));
    if (!both)
        top.append(placeCard(ctx, 'off', 'gq-hand'));
    top.append(acTile(ctx));
    box.append(top, readyBlock(ctx), wornBlock(ctx));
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
const WEAR_PLACES = ['armor', 'worn', ...SMALL];
function wornBlock(ctx) {
    const sec = el('section', 'gq-sec gq-worn');
    const chips = el('div', 'gq-chips');
    const armor = at(ctx, 'armor')[0];
    chips.append(armor ? wornChip(ctx, armor, 'armor') : emptyChip('armor', 'Без доспеха', () => placeSheet(ctx, 'armor')));
    let n = armor ? 1 : 0;
    for (const slot of ['worn', ...SMALL])
        for (const it of at(ctx, slot)) {
            chips.append(wornChip(ctx, it, slot));
            n++;
        }
    const head = el('div', 'gq-head');
    const left = el('div', 'gq-hl');
    const add = btn('gq-chip gq-chip-add', () => placesSheet(ctx));
    add.textContent = '+ надеть';
    left.append(el('h2', 'gq-title', n ? `Надето · ${n}` : 'Надето'), add);
    head.append(left, attuneBtn(ctx));
    sec.append(head, chips);
    return sec;
}
function wornChip(ctx, it, slot) {
    const b = btn('gq-chip', () => placeSheet(ctx, slot));
    b.dataset.place = slot;
    b.dataset.uid = it.uid;
    if (it.att)
        b.classList.add('is-att');
    const bad = troubleOf(ctx, it);
    if (bad)
        b.classList.add('is-warn');
    b.textContent = nameOf(ctx, it);
    b.setAttribute('aria-label', `${PLACES[slot].n}: ${nameOf(ctx, it)}${it.att ? ', настроено' : ''}${bad ? `, ${bad.short}` : ''}`);
    return b;
}
function emptyChip(slot, text, go) {
    const b = btn('gq-chip is-empty', go);
    b.dataset.place = slot;
    b.textContent = text;
    return b;
}
function placesSheet(ctx) {
    ctx.drawer.show({
        title: 'Надеть', sub: 'выберите место',
        body: (box) => {
            const list = el('div', 'gr-pick');
            for (const slot of WEAR_PLACES) {
                const here = at(ctx, slot);
                const r = btn('gr-pick-r gq-place', () => placeSheet(ctx, slot));
                r.dataset.place = slot;
                const t = el('span', 'gr-pick-t');
                t.append(el('span', 'gr-pick-n', PLACES[slot].n), el('small', 'gr-pick-h', here.length ? here.map((x) => nameOf(ctx, x)).join(', ') : slot === 'armor' ? 'без доспеха' : 'пусто'));
                r.append(el('i', 'gr-ic pl-' + slot.replace(/\d$/, '')), t);
                list.append(r);
            }
            box.append(list);
        },
    });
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
function placeCard(ctx, card, cls) {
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
        b.append(el('span', 'gr-card-h', hintOf(ctx, it)));
    return b;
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
    return 'Сюда надевают украшения и волшебные вещи. Своя вещь из инвентаря тоже надевается сюда.';
}
function placeSheet(ctx, card) {
    const show = () => {
        var _a;
        const here = cardSlots(card).flatMap((s) => at(ctx, s));
        const title = card === 'main' && ((_a = here[0]) === null || _a === void 0 ? void 0 : _a.eq) === 'both' ? PLACES.both.n : PLACES[card].long || PLACES[card].n;
        ctx.drawer.show({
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
                    box.append(heldBlock(ctx, it, run, here.length > 1, show));
                const can = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((x) => !here.includes(x) && target(placesOf(ctx, x), card));
                const pick = el('div', 'gr-pick');
                if (can.length) {
                    pick.append(el('h3', 'gr-ptitle', here.length && card !== 'worn' ? 'Заменить на' : ['main', 'off'].includes(card) ? 'Взять' : 'Надеть'));
                    for (const x of can) {
                        const r = btn('gr-pick-r', () => run({ t: 'item.wear', uid: x.uid, slot: target(placesOf(ctx, x), card) }));
                        r.dataset.uid = x.uid;
                        const t = el('span', 'gr-pick-t');
                        t.append(el('span', 'gr-pick-n', nameOf(ctx, x)), el('small', 'gr-pick-h', [
                            hintFor(ctx, x, card),
                            x.eq !== undefined ? `сейчас: ${(((_b = PLACES[x.eq]) === null || _b === void 0 ? void 0 : _b.n) || '').toLowerCase()}` : '',
                        ].filter(Boolean).join(' · ')));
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
function heldBlock(ctx, it, run, named, again = () => { }) {
    var _a;
    const rec = recOf(ctx, it);
    const blk = el('div', 'gr-held');
    blk.dataset.uid = it.uid;
    if (named)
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
    blk.append(facts(ctx, it, rec));
    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'focus')
        say(blk, FOCUS_WORDS[rec.focus] || '');
    textBlock(blk, it, rec);
    const chb = chargeBlock(ctx, it, again);
    if (chb)
        blk.append(chb);
    const acts = el('div', 'gr-acts');
    const can = placesOf(ctx, it);
    if ((rec === null || rec === void 0 ? void 0 : rec.weapon) && can.includes('both') && can.includes('main')) {
        const two = it.eq === 'both';
        const sw = btn('go go-soft gr-grip', () => run({ t: 'item.wear', uid: it.uid, slot: two ? 'main' : 'both' }));
        sw.textContent = two ? `Взять одной рукой (${dice(rec.weapon.d)})` : `Взять двумя руками (${dice(rec.weapon.vers)})`;
        acts.append(sw);
    }
    if ((_a = rec === null || rec === void 0 ? void 0 : rec.magic) === null || _a === void 0 ? void 0 : _a.attune) {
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
function readySheet(ctx) {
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
function attuneBtn(ctx) {
    var _a;
    const items = ((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || [];
    const on = items.filter((x) => x.att);
    const { max, src } = attuneLimit(ctx);
    const b = btn('gr-att', () => ctx.drawer.show({
        title: 'Настройка', sub: `${on.length} из ${max}`,
        body: (box) => {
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
    }));
    b.append(el('span', 'gr-att-n', 'Настройка'));
    const pips = el('span', 'gr-att-p' + (max > 3 ? ' is-many' : ''));
    for (let i = 0; i < max; i++)
        pips.append(el('i', i < on.length ? 'is-on' : ''));
    b.append(pips);
    b.setAttribute('aria-label', `Настройка: ${on.length} из ${max}`);
    return b;
}
