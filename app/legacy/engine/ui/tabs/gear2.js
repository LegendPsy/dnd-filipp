// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/gear2.js
import { el, btn } from './parts.js';
import { tileOf, tileEl, attSign } from '../tile.js';
import { markPlace, wholeWords, itemNames } from '../place.js';
import { ITEM_SHORT } from '../../../texts/ru/short-names.js';
import { num } from '../words.js';
import { nameOf, recOf, itemSheet, softBreaks } from './bag.js';
import { PLACES, KIND, at, hereOf, target, placesOf, wornOf, bodyOf, figurePic, troubleOf, shortHint, placeSheet, kindSheet, readyGroups, readySheet, attuneLimit, attuneSheet, } from './gear.js';
const VIEW = { hero: '', top: 0 };
export function mountGear2(pane, ctx) {
    if (VIEW.hero !== ctx.hero.id)
        Object.assign(VIEW, { hero: ctx.hero.id, top: 0 });
    const box = el('div', 'gear g2 ft-new');
    const body = el('div', 'g2-body');
    body.append(dollEl(ctx), attuneTray(ctx), readyTray(ctx));
    box.append(body);
    pane.append(box);
    const fit = () => {
        for (const s of (body.querySelectorAll('.g2-slot')))
            fitSlot(s);
        wholeWords(body);
    };
    fit();
    body.scrollTop = VIEW.top;
    body.addEventListener('scroll', () => { VIEW.top = body.scrollTop; }, { passive: true });
    const wide = () => { if (body.isConnected)
        fit();
    else
        removeEventListener('resize', wide); };
    addEventListener('resize', wide);
}
function dollEl(ctx) {
    const doll = el('section', 'g2-doll');
    const left = el('div', 'g2-col');
    const right = el('div', 'g2-col');
    const both = at(ctx, 'both')[0];
    left.append(handSlot(ctx, 'main'));
    if (both) {
        const s = slotEl(null, 'off', PLACES.off.n, 'держит то же', '');
        s.classList.add('is-same');
        left.append(s);
    }
    else
        left.append(handSlot(ctx, 'off'));
    left.append(kindSlot(ctx, 'protect'));
    for (const k of ['clothes', 'jewel', 'bags'])
        right.append(kindSlot(ctx, k));
    doll.append(left, figurePic(ctx), right);
    return doll;
}
function slotEl(onTap, id, cap, n, h, q = 0) {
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
    b.dataset[id === 'main' || id === 'off' ? 'place' : 'kind'] = id;
    b.setAttribute('aria-label', [cap, n, h].filter(Boolean).join(', '));
    return b;
}
const BAD = 'нет владения';
function handSlot(ctx, card) {
    const it = hereOf(ctx, card)[0];
    const cap = (it === null || it === void 0 ? void 0 : it.eq) === 'both' ? PLACES.both.n : card === 'main' ? 'В руке' : PLACES[card].n;
    const open = () => placeSheet(ctx, card);
    if (!it) {
        const s = slotEl(open, card, cap, 'Свободна', 'взять');
        s.classList.add('is-free');
        return s;
    }
    const bad = troubleOf(ctx, it);
    const s = slotEl(open, card, bad ? BAD : cap, nameOf(ctx, it), bad ? '' : shortHint(ctx, it));
    s.classList.toggle('is-warn', !!bad);
    return s;
}
function kindSlot(ctx, kind) {
    const list = wornOf(ctx, kind);
    const shell = kind === 'protect' && bodyOf(ctx).shell;
    const open = () => (kind === 'bags' ? placeSheet(ctx, 'worn:bags') : kindSheet(ctx, kind));
    const armor = list.find((x) => x.eq === 'armor');
    const bad = list.map((x) => troubleOf(ctx, x)).find(Boolean);
    const cap = !bad ? KIND[kind].n : /скорость/.test(bad.short) ? 'скорость −10' : BAD;
    let s;
    if (kind === 'protect' && !armor && (shell || list.length))
        s = slotEl(open, kind, cap, shell ? 'Панцирь' : 'Без доспеха', list.length ? 'щит в руке' : '', list.length + (shell ? 1 : 0));
    else if (list.length) {
        const more = kind === 'protect' ? 'и щит' : `и ещё ${list.length - 1}`;
        s = slotEl(open, kind, cap, nameOf(ctx, list[0]), list.length > 1 ? more : kind === 'protect' ? shortHint(ctx, list[0]).replace('Класс Доспеха', 'КД').replace(/ \+ Ловкость.*/, ' + Лов') : '', list.length);
    }
    else {
        const can = canWear(ctx, kind);
        s = slotEl(open, kind, cap, kind === 'protect' ? 'Без доспеха' : 'Ничего', can ? `надеть · ${can}` : '');
        s.classList.add(can ? 'is-free' : 'is-none');
    }
    s.classList.toggle('is-warn', !!bad);
    return s;
}
function canWear(ctx, kind) {
    var _a;
    return (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((x) => x.eq === undefined && KIND[kind].rows.some(([card]) => (card === 'off' ? placesOf(ctx, x).includes('shield') : !(card === 'armor' && bodyOf(ctx).shell) && target(placesOf(ctx, x), card, ctx, x)))).length;
}
function fitSlot(s) {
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
function headEl(title, side) {
    const h = el('h3', 'm2-h b2-h');
    h.append(el('span', '', title));
    if (side)
        h.append(side);
    return h;
}
function thing(ctx, it, n) {
    const t = tileOf(ctx, { kind: 'item', it });
    if (n && n > 1)
        t.q = n;
    const b = tileEl(t, () => itemSheet(ctx, it.uid), { cls: 'b2-it' });
    b.dataset.uid = it.uid;
    return b;
}
function attuneTray(ctx) {
    var _a;
    const on = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((x) => x.att);
    const { max } = attuneLimit(ctx);
    const sec = el('section', 'm2-sec g2-sec');
    sec.dataset.sec = 'attune';
    const pips = el('span', 'm2-well g2-pips');
    pips.setAttribute('aria-label', `занято ${on.length} из ${max}`);
    for (let i = 0; i < max; i++)
        pips.append(attSign(i < on.length));
    const tray = markPlace(el('div', 'g2-tray'), 'gear.attune');
    for (const it of on)
        tray.append(thing(ctx, it));
    if (on.length < max) {
        const b = btn('b2-empty g2-free', () => attuneSheet(ctx));
        b.append(el('span', '', 'Настроиться'), el('small', '', `свободно ${max - on.length}`));
        tray.append(b);
    }
    let side = pips;
    if (on.length >= max) {
        side = btn('b2-edit g2-full', () => attuneSheet(ctx));
        side.setAttribute('aria-label', `Настройка: занято ${on.length} из ${max}`);
        side.append(pips, el('span', 'b2-edit-go', '›'));
    }
    sec.append(headEl('Настройка', side), tray);
    return sec;
}
function readyTray(ctx) {
    var _a;
    const sec = el('section', 'm2-sec g2-sec');
    sec.dataset.sec = 'ready';
    const groups = readyGroups(ctx);
    const any = (ctx.sheet.attacks || []).some((a) => a.kind === 'weapon');
    let edit = null;
    if (groups.length) {
        edit = btn('b2-edit', () => readySheet(ctx));
        edit.append(el('span', '', 'изменить'), el('span', 'b2-edit-go', '›'));
    }
    sec.append(headEl('Наготове к бою', edit));
    if (!any) {
        sec.append(el('p', 'm2-note', 'Оружия в сумке нет. Положите его в «Предметах».'));
        return sec;
    }
    const tray = markPlace(el('div', 'g2-tray'), 'gear.ready');
    for (const g of groups) {
        const it = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).find((x) => x.uid === g.a.uid);
        if (it)
            tray.append(thing(ctx, it, g.n));
    }
    if (!groups.length) {
        const b = btn('b2-empty g2-free', () => readySheet(ctx));
        b.append(el('span', '', 'Выбрать оружие'));
        tray.append(b);
    }
    sec.append(tray, el('p', 'm2-note g2-note', groups.length ? 'На «Бое» видно только это оружие.' : 'Пока ничего не выбрано, на «Бое» нет атак оружием.'));
    return sec;
}
