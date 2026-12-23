// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/gear2.js
import { el, btn } from './parts.js';
import { tileOf, tileEl, attSign } from '../tile.js';
import { num } from '../words.js';
import { pickList, tray, settle } from '../picks.js';
import { nameOf, recOf, itemSheet, SLOT_WORDS } from './bag.js';
import { PLACES, at, placeSheet, readyGroups, readySheet, battleList, wornOf, wearable, wearSheet, gives, attuneLimit, attuneSheet, slotEl, fitSlot } from './gear.js';
const VIEW = { hero: '', top: 0 };
const SHOWN = 4;
export function mountGear2(pane, ctx) {
    var _a;
    if (VIEW.hero !== ctx.hero.id)
        Object.assign(VIEW, { hero: ctx.hero.id, top: 0 });
    const box = el('div', 'gear g2 ft-new');
    const body = el('div', 'g2-body');
    body.append(handsBlock(ctx), wornBlock(ctx), attuneBlock(ctx));
    box.append(body);
    pane.append(box);
    const fit = () => { for (const s of (body.querySelectorAll('.g2-slot')))
        fitSlot(s); };
    fit();
    (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready.then(() => { if (body.isConnected)
        fit(); });
    body.scrollTop = VIEW.top;
    body.addEventListener('scroll', () => { VIEW.top = body.scrollTop; }, { passive: true });
    const wide = () => { if (body.isConnected) {
        fit();
        settle(body);
    }
    else
        removeEventListener('resize', wide); };
    addEventListener('resize', wide);
}
function block(key, title, side) {
    const sec = el('section', 'm2-sec g2-sec');
    sec.dataset.sec = key;
    const h = el('h3', 'm2-h b2-h');
    h.append(el('span', '', title));
    if (side)
        h.append(side);
    sec.append(h);
    return sec;
}
function more(words, onTap) {
    const b = btn('b2-edit', onTap);
    b.append(el('span', '', words), el('span', 'b2-edit-go', '›'));
    return b;
}
function thing(ctx, it, n) {
    const t = tileOf(ctx, { kind: 'item', it });
    if (n && n > 1)
        t.q = n;
    const b = tileEl(t, () => itemSheet(ctx, it.uid), { cls: 'b2-it' });
    b.dataset.uid = it.uid;
    return b;
}
function blank(n, small, onTap) {
    const b = btn('b2-empty g2-free', onTap);
    b.append(el('span', '', n));
    if (small)
        b.append(el('small', '', small));
    return b;
}
const none = (words) => el('div', 'b2-empty g2-same', words);
function handsBlock(ctx) {
    var _a;
    const items = ((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || [];
    const both = at(ctx, 'both')[0];
    const main = both || at(ctx, 'main')[0];
    const off = at(ctx, 'off')[0] || at(ctx, 'shield')[0];
    const hand = (card, it) => {
        const b = it ? thing(ctx, it) : blank('Свободна', 'взять', () => placeSheet(ctx, card));
        b.dataset.hand = card;
        return b;
    };
    const same = both ? none('обе руки заняты') : null;
    if (same)
        same.dataset.hand = 'off';
    const hands = [el('span', 'g2-hand', both ? PLACES.both.n : PLACES.main.n), el('span', 'g2-hand', both ? '' : PLACES.off.n), hand('main', main), same || hand('off', off)];
    const picks = [];
    for (const g of readyGroups(ctx)) {
        const rest = g.uids.filter((u) => ![main === null || main === void 0 ? void 0 : main.uid, off === null || off === void 0 ? void 0 : off.uid].includes(u)).map((u) => items.find((x) => x.uid === u)).filter(Boolean);
        if (rest.length)
            picks.push({ el: thing(ctx, rest[0], rest.reduce((s, x) => { var _a; return s + ((_a = x.n) !== null && _a !== void 0 ? _a : 1); }, 0)), n: nameOf(ctx, rest[0]) });
    }
    const list = battleList(ctx);
    for (const x of list)
        if (x.on && !x.arm && x.it.eq === undefined)
            picks.push({ el: thing(ctx, x.it), n: nameOf(ctx, x.it) });
    if (picks.length > SHOWN + 1)
        picks.forEach((p, i) => { p.g = i < SHOWN ? '' : 'more'; });
    const left = list.filter((x) => !x.on).length;
    const open = () => readySheet(ctx);
    const sec = block('ready', 'В руках и к бою', picks.length ? more(left ? `в сумке ещё ${num(left)}` : 'изменить', open) : null);
    if (!picks.length && left)
        picks.push({ el: blank('Взять к бою', `в сумке ${num(left)}`, open), n: '' });
    const all = picks.length ? pickList('gear.ready', picks, { find: false, groups: [{ key: '' }, { key: 'more', title: 'Ещё к бою', fold: true }] }) : settle(tray('gear.ready'));
    (all.querySelector('.pk-tray') || all).prepend(...hands);
    sec.append(all);
    return sec;
}
function wornBlock(ctx) {
    const on = wornOf(ctx);
    const some = on.some((it) => gives(ctx, it));
    const picks = on.map((it) => ({ el: thing(ctx, it), n: nameOf(ctx, it), g: some && !gives(ctx, it) ? 'plain' : '' }));
    const can = wearable(ctx).filter((x) => x.g !== 'own');
    const good = can.filter((x) => x.g !== 'plain').length;
    const open = () => wearSheet(ctx);
    const sec = block('worn', 'Надето', on.length && can.length ? more(good ? `надеть ещё ${num(good)}` : 'надеть', open) : null);
    if (!on.length)
        picks.push({ el: can.length ? blank('Надеть', good ? `в сумке ${num(good)}` : '', open) : none('надеть нечего'), n: '' });
    sec.append(pickList('gear.worn', picks, { find: false, groups: [{ key: '' }, { key: 'plain', title: 'Обычные вещи', fold: true }] }));
    return sec;
}
function attuneBlock(ctx) {
    var _a;
    const items = ((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || [];
    const on = items.filter((x) => x.att);
    const wait = items.filter((x) => { var _a, _b; return !x.att && !x.hid && ((_b = (_a = recOf(ctx, x)) === null || _a === void 0 ? void 0 : _a.magic) === null || _b === void 0 ? void 0 : _b.attune); })
        .sort((a, b) => (a.eq === undefined ? 1 : 0) - (b.eq === undefined ? 1 : 0));
    const { max } = attuneLimit(ctx);
    const seats = wait.slice(0, Math.max(0, max - on.length));
    const rest = wait.length - seats.length;
    const side = btn('b2-edit g2-full', () => attuneSheet(ctx));
    side.setAttribute('aria-label', `Настройка: занято ${on.length} из ${max}${wait.length ? `, ждут ${wait.length}` : ''}`);
    const pips = el('span', 'm2-well g2-pips');
    for (let i = 0; i < max; i++)
        pips.append(attSign(i < on.length));
    if (rest)
        side.append(el('span', 'g2-more', `${seats.length ? 'ждут ещё' : 'ждут'} ${num(rest)}`));
    side.append(pips, el('span', 'b2-edit-go', '›'));
    const sec = block('attune', 'Настройка', side);
    const row = el('div', 'g2-seats');
    row.dataset.place = 'gear.attune';
    const seat = (it, cap, cls) => {
        const s = slotEl(() => itemSheet(ctx, it.uid), cap, nameOf(ctx, it));
        s.classList.add(cls);
        s.dataset.uid = it.uid;
        row.append(s);
    };
    for (const it of on)
        seat(it, it.eq === undefined ? 'при себе' : ['main', 'off'].includes(it.eq) ? 'в руке' : SLOT_WORDS[it.eq] || 'надето', 'is-on');
    for (const it of seats)
        seat(it, 'ждёт настройки', 'is-wait');
    for (let i = on.length + seats.length; i < max; i++) {
        const s = slotEl(null, 'свободно', '');
        s.classList.add('is-none');
        row.append(s);
    }
    sec.append(row);
    return sec;
}
