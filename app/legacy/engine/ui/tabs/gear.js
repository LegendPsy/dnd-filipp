// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/gear.js
import { DAMAGE } from '../../format/dict.js';
import { signed } from '../words.js';
import { el, btn, say } from './parts.js';
import { recOf, nameOf, facts, dice, textBlock, CAT_WORDS, FOCUS_WORDS } from './bag.js';
import { chargeBlock, takeNote } from './charges.js';
import { markHead } from '../marks.js';
import { acSheet } from './ac.js';
import { srcRef } from '../desc.js';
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
    var _a;
    const box = el('div', 'gear');
    pane.append(box);
    const stage = el('section', 'gr-stage');
    stage.append(el('h2', 'gr-plaque', 'Экипировка'));
    const both = at(ctx, 'both')[0];
    const left = el('div', 'gr-col gr-col-l');
    left.append(smallCell(ctx, 'head'), smallCell(ctx, 'neck'), placeCard(ctx, 'armor'), placeCard(ctx, 'main', both ? 'gr-wide' : ''), smallCell(ctx, 'ring1'), placeCard(ctx, 'worn'));
    const right = el('div', 'gr-col gr-col-r');
    right.append(smallCell(ctx, 'cloak'), smallCell(ctx, 'hands'));
    if (!both)
        right.append(placeCard(ctx, 'off'));
    right.append(smallCell(ctx, 'belt'), smallCell(ctx, 'feet'), smallCell(ctx, 'ring2'));
    const fig = el('div', 'gr-fig');
    const face = (_a = ctx.hero.who) === null || _a === void 0 ? void 0 : _a.figure;
    if (face) {
        const img = (el('img', 'gr-fig-img'));
        img.src = face;
        img.alt = '';
        fig.append(img);
    }
    else
        fig.classList.add('is-stock');
    fig.append(acTile(ctx));
    stage.append(left, fig, right);
    box.append(stage);
    const rest = el('div', 'gr-rest');
    rest.append(readyBtn(ctx), attuneBtn(ctx));
    box.append(rest);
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
function smallCell(ctx, slot) {
    const it = at(ctx, slot)[0];
    const b = btn('gr-cell', () => placeSheet(ctx, slot));
    b.dataset.place = slot;
    b.classList.toggle('is-empty', !it);
    b.append(el('span', 'gr-cell-l', PLACES[slot].n), el('i', 'gr-ic pl-' + slot.replace(/\d$/, '')), el('span', 'gr-cell-n', it ? nameOf(ctx, it) : 'пусто'));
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
        blk.append(markHead(el('p', 'drawer-text gr-atk', atk[0].toUpperCase() + atk.slice(1))));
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
function readyBtn(ctx) {
    const ws = () => (ctx.sheet.attacks || []).filter((a) => a.kind === 'weapon');
    const b = btn('gr-att gr-rdy', () => readySheet(ctx));
    const n = ws().filter((a) => a.ready || a.away).length;
    b.append(el('span', 'gr-att-n', 'Оружие наготове'), el('span', 'gr-att-v', `${n} из ${ws().length}`));
    b.setAttribute('aria-label', `Оружие наготове: ${n} из ${ws().length}`);
    return b;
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
function attuneBtn(ctx) {
    var _a;
    const items = ((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || [];
    const on = items.filter((x) => x.att);
    const b = btn('gr-att', () => ctx.drawer.show({
        title: 'Настройка', sub: `${on.length} из 3`,
        body: (box) => {
            say(box, 'Некоторые волшебные вещи работают, только если на них настроиться: короткий отдых рядом с вещью. Настроиться можно не больше чем на три вещи сразу. Снять настройку можно на вкладке вещи.');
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
    b.append(el('span', 'gr-att-n', 'Настройка на вещи'));
    const pips = el('span', 'gr-att-p');
    for (let i = 0; i < 3; i++)
        pips.append(el('i', i < on.length ? 'is-on' : ''));
    b.append(pips, el('span', 'gr-att-v', `${on.length} из 3`));
    b.setAttribute('aria-label', `Настройка: ${on.length} из 3`);
    return b;
}
