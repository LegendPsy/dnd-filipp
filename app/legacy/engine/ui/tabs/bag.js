// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/bag.js
import { LEAVE } from '../leave.js';
import { resPipsEl, leftOf } from '../res.js';
import { scrollToBook } from '../book.js';
import { bookOnItem } from './spell-book.js';
import { DAMAGE, COINS, CONDITIONS } from '../../format/dict.js';
import { castOf } from '../../format/hero.js';
import { offered, onList } from '../../format/allow.js';
import { sellPrice, priceHint } from '../../core/things.js';
import { storeOnItem } from './store-item.js';
import { infuseOnItem } from './infuse.js';
import { coins, costWords, num, pounds, plural, roman, span, COIN_WORDS } from '../words.js';
import { itemName } from '../../core/item-name.js';
import { compSelf } from '../../core/comp.js';
import { el, btn, useBtn, say, sayMarked } from './parts.js';
import { stepBtn, softBtn, deedBtn, foldBtn, moreBtn } from '../kit.js';
import { holdToPin, goLabel, askNeed, noLine, concAsk, saveWords, actSheet, actRollWords, useHead, useOne, useOneDone, blowCmd, blowNext, blowSteps, masteryWord } from './fight.js';
import { loadOf } from '../../core/load.js';
import { coinBoard, minus } from '../coin-board.js';
import { tipRow } from '../tips.js';
import { itemWords } from '../texts.js';
import { actRef, descSheet } from '../desc.js';
import { tileOf, tileEl, wayTile } from '../tile.js';
import { markPlace, wholeWords } from '../place.js';
import { pickList, setPicked, tray, settle, chooseOne, doneBtn, pickActs } from '../picks.js';
import { actsOf } from '../drawer.js';
import { placesOf, placeSheet, placeOfWorn, gripOf, wornSay, battleList } from './gear.js';
import { chargeBlock, itemSpells, whenLine, daysBack } from './charges.js';
import { tryOn, tryLine } from '../tryon.js';
import { partHead } from '../heads.js';
import { findBox, stepRow, textField, textArea, stepLine } from '../fields.js';
import { keepDraft } from '../draft.js';
import { pickRow, rowList } from '../rows.js';
import { hideRow } from '../party-mates.js';
import { giveSheet, canGive } from '../hand-over.js';
import { itemKey } from '../../core/see.js';
import { shownBy } from '../../core/says.js';
import { modeSwitch } from '../modes.js';
import { sureAsk } from '../ask-box.js';
import { throwOrUse } from '../throw-card.js';
import { addFact, barLine, factBox } from '../nums.js';
export const GROUPS = [
    { id: 'use', n: 'Расходное', c: 'Расходное' },
    { id: 'magic', n: 'Волшебное', c: 'Волшебное' },
    { id: 'arms', n: 'Оружие и доспехи', c: 'Оружие' },
    { id: 'treasure', n: 'Ценности и находки', c: 'Ценности' },
    { id: 'other', n: 'Прочее', c: 'Прочее' },
];
export const SLOT_WORDS = {
    armor: 'надет', shield: 'в руке', main: 'в основной руке', off: 'во второй руке', both: 'в обеих руках',
    head: 'на голове', neck: 'на шее', cloak: 'на плечах', belt: 'на поясе', hands: 'на руках', feet: 'на ногах',
    ring1: 'на пальце', ring2: 'на пальце', worn: 'надето',
};
export const PROPS = {
    ammunition: 'боеприпасы', finesse: 'фехтовальное', heavy: 'тяжёлое', light: 'лёгкое', loading: 'перезарядка',
    reach: 'досягаемость', special: 'особое', thrown: 'метательное', 'two-handed': 'двуручное', versatile: 'универсальное',
    firearm: 'огнестрельное', reload: 'боекомплект', burst: 'очередь',
};
export const PROP_TEXT = {
    ammunition: 'стреляет боеприпасами: на каждый выстрел уходит один; после боя половину выпущенных можно найти, потратив минуту',
    finesse: 'для атаки и урона можно взять Силу или Ловкость, что больше',
    heavy: 'существа Маленького размера атакуют им с помехой',
    light: 'годится для боя двумя оружиями',
    loading: 'за одно действие, бонусное действие или реакцию из него стреляют только один раз',
    reach: 'достаёт на 5 футов дальше обычного, и для атаки, и для провоцированных атак',
    special: 'есть своё правило, оно записано у оружия',
    thrown: 'можно метнуть и атаковать дальнобойно той же характеристикой, что и в ближнем бою',
    'two-handed': 'нужны обе руки',
    versatile: 'можно держать двумя руками, тогда урон больше',
    firearm: 'владеть им надо отдельно: ни простое, ни воинское оружие его не заменяет. Выпущенные пули не подобрать',
    reload: 'в магазине столько выстрелов, сколько зарядов у оружия; пустой перезаряжают действием или бонусным действием',
    burst: 'может вместо обычной атаки накрыть очередью куб 10 футов: 10 патронов, спасбросок Ловкости Сл 15 или обычный урон',
};
const propSay = (rules, p) => (p === 'heavy' && rules.play.heavy === 'score-13' ? 'если Сила (у дальнобойного Ловкость) меньше 13, атакуют им с помехой' : PROP_TEXT[p]);
export const CAT_WORDS = {
    weapon: 'оружие', armor: 'доспех', shield: 'щит', ammo: 'боеприпасы', gear: 'снаряжение', tool: 'инструмент',
    pack: 'набор снаряжения', focus: 'фокусировка', potion: 'зелье', scroll: 'свиток', ring: 'кольцо', wand: 'волшебная палочка',
    rod: 'жезл', staff: 'посох', wondrous: 'чудесный предмет', trinket: 'безделушка',
    gem: 'драгоценный камень', art: 'предмет искусства', trade: 'товар', mount: 'скакуны и повозки',
};
export const RARITY_WORDS = {
    common: 'обычная', uncommon: 'необычная', rare: 'редкая', 'very-rare': 'очень редкая', legendary: 'легендарная',
    artifact: 'артефакт', varies: 'бывает разной', unknown: 'не указана в книге',
};
export function cpWords(cp) {
    const gp = Math.floor(cp / 100), sp = Math.floor((cp % 100) / 10), c = cp % 10;
    return [gp ? coins(gp, 'gp') : '', sp ? coins(sp, 'sp') : '', c ? coins(c, 'cp') : ''].filter(Boolean).join(' ') || 'ничего';
}
export const FOCUS_WORDS = {
    arcane: 'Магическая фокусировка: чародей, колдун и волшебник держат её вместо материальных компонентов без цены.',
    druid: 'Фокусировка друидов: друид и следопыт держат её вместо материальных компонентов без цены.',
    holy: 'Священный символ: жрец и паладин держат его в руке или носят на виду вместо материальных компонентов без цены.',
    pouch: 'Мешочек с компонентами: в нём есть всё для заклинаний, кроме компонентов с ценой. Заменяет материальные компоненты без цены.',
};
export function softBreaks(text) {
    const V = /[аеёиоуыэюяaeiou]/i;
    return text.replace(/[А-Яа-яЁё]{9,}/g, (w) => {
        let out = '';
        for (let i = 0; i < w.length; i++) {
            if (i >= 3 && w.length - i >= 3 && V.test(w[i - 1]) && !V.test(w[i]) && V.test(w[i + 1]) && !/[ьъй]/i.test(w[i]))
                out += '\u00AD';
            out += w[i];
        }
        return out;
    });
}
export function holdPinItem(b, ctx, uid, draw) {
    let held = false;
    b.addEventListener('pointerdown', () => { held = false; });
    b.addEventListener('click', (e) => { if (held) {
        held = false;
        e.stopImmediatePropagation();
        e.preventDefault();
    } }, true);
    holdToPin(b, () => {
        var _a;
        held = true;
        const on = (((_a = ctx.hero.prefs) === null || _a === void 0 ? void 0 : _a.pins) || []).some((p) => p.k === 'item' && p.id === uid);
        const r = ctx.play({ t: 'pin', k: 'item', id: uid, on: !on });
        if (r.no) {
            ctx.drawer.show({
                title: 'Под рукой полно', sub: 'нельзя закрепить ещё',
                body: (box) => {
                    say(box, r.no.n);
                    const go = deedBtn('Открепить другую вещь', () => handSheet(ctx));
                    box.append(go);
                },
            });
            return;
        }
        draw();
    });
}
export function handSheet(ctx) {
    var _a;
    ctx.drawer.show({
        title: 'Под рукой', stay: 'вещи закрепляют подряд',
        sub: `закреплено ${(((_a = ctx.hero.prefs) === null || _a === void 0 ? void 0 : _a.pins) || []).length} из 6`,
        body: (box) => {
            var _a, _b;
            const pins = ((_a = ctx.hero.prefs) === null || _a === void 0 ? void 0 : _a.pins) || [];
            say(box, 'Нажмите на вещь, и она встанет на первую полку «Предметов». Закрепить можно до шести. Нажмите ещё раз, чтобы убрать.');
            const out = el('p', 'ft-note');
            const items = [...(((_b = ctx.hero.bag) === null || _b === void 0 ? void 0 : _b.items) || [])].sort((a, b) => COLLATOR.compare(rowName(ctx, a), rowName(ctx, b)));
            const picks = items.map((it) => {
                const on = pins.some((p) => p.k === 'item' && p.id === it.uid);
                const t = tileEl(tileOf(ctx, { kind: 'item', it }), () => {
                    const r = ctx.play({ t: 'pin', k: 'item', id: it.uid, on: !on });
                    if (r.no) {
                        out.textContent = r.no.n;
                        out.scrollIntoView({ block: 'nearest' });
                        return;
                    }
                    ctx.redraw();
                    handSheet(ctx);
                }, { cls: 'bg-hand-r' });
                t.dataset.uid = it.uid;
                setPicked(t, on);
                return { el: t, n: rowName(ctx, it), g: on ? 'top' : shelfOf(ctx, it) };
            });
            box.append(pickList('bag.hand', picks, { findCls: 'gr-find', groups: [{ key: 'top', title: 'Закреплены' }, ...GROUPS.map((g) => ({ key: g.id, title: g.n }))] }));
            box.append(out);
            actsOf(box).append(doneBtn(ctx));
        },
    });
}
export const recOf = (ctx, it) => (it.id !== undefined ? ctx.rules.items.get(it.id) : undefined);
export const nameOf = (ctx, it) => itemName(ctx.rules, it);
function recWeight(ctx, rec) {
    var _a;
    if (!rec)
        return 0;
    if (rec.cat === 'pack') {
        return (rec.contains || []).reduce((s, x) => { var _a, _b, _c; return s + ((_b = (_a = ctx.rules.items.get(x.id)) === null || _a === void 0 ? void 0 : _a.lb) !== null && _b !== void 0 ? _b : 0) * ((_c = x.n) !== null && _c !== void 0 ? _c : 1); }, 0);
    }
    return (_a = rec.lb) !== null && _a !== void 0 ? _a : 0;
}
function weightOf(ctx, it) {
    var _a, _b;
    const rec = recOf(ctx, it);
    if (!rec)
        return 0;
    return (recWeight(ctx, rec) / ((_a = rec.qty) !== null && _a !== void 0 ? _a : 1)) * ((_b = it.n) !== null && _b !== void 0 ? _b : 1);
}
export function carried(ctx) {
    return loadOf(ctx.hero, ctx.rules).lb;
}
export function shelfOf(ctx, it) {
    if (it.hid)
        return 'treasure';
    const rec = recOf(ctx, it);
    const cat = rec === null || rec === void 0 ? void 0 : rec.cat;
    if (cat === 'potion' || cat === 'scroll' || cat === 'ammo')
        return 'use';
    if (cat === 'weapon' || cat === 'armor' || cat === 'shield')
        return 'arms';
    if (['ring', 'wand', 'rod', 'staff', 'wondrous'].includes(cat))
        return 'magic';
    if (['gem', 'art', 'trade', 'trinket'].includes(cat))
        return 'treasure';
    if (((rec === null || rec === void 0 ? void 0 : rec.acts) || []).some((a) => (a.pay || []).some((p) => p.item)))
        return 'use';
    return 'other';
}
export const inCopper = (money) => Object.entries(money || {}).reduce((s, [k, v]) => s + v * ((COINS)[k] || 0), 0);
export function moneySheet(ctx) {
    const show = () => {
        var _a;
        return ctx.drawer.show({
            title: 'Деньги',
            sub: `всего на ${num(inCopper((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.money) / 100)} в золоте`,
            body: (box) => {
                let made = null;
                box.append(coinBoard({
                    money: () => { var _a; return ((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.money) || {}; },
                    hint: '«+» и «−» записывают найденное и потраченное. Пятьдесят любых монет весят фунт, это входит в груз.',
                    steps: (k) => [-10, -1, 1, 10].map((d) => {
                        var _a, _b;
                        return stepBtn(d, () => {
                            var _a, _b;
                            const r = ctx.play({ t: 'money.add', [k]: Math.max(d, -(((_b = (_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.money) === null || _b === void 0 ? void 0 : _b[k]) || 0)) || d });
                            if (r.no)
                                return;
                            ctx.redraw();
                            show();
                        }, { num: true, off: d < 0 && !((_b = (_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.money) === null || _b === void 0 ? void 0 : _b[k]) });
                    }),
                    swap: (now, was) => ctx.stay('обмены делают подряд', () => {
                        const back = !!was && made === ctx.hero;
                        if (back)
                            ctx.play({ t: 'undo', here: true });
                        const d = back ? now : minus(now, was), r = d ? ctx.play({ t: 'money.add', ...d }) : {};
                        made = ctx.hero;
                        ctx.redraw();
                        return r.no ? 'Не получилось обменять, монеты на месте.' : undefined;
                    }),
                }).el);
            },
        });
    };
    show();
}
export function payPlan(money, cost) {
    if (inCopper(money) < cost)
        return null;
    const d = {};
    const left = (k) => (money[k] || 0) + (d[k] || 0);
    const V = (COINS);
    let need = cost;
    for (const k of ['cp', 'sp', 'ep', 'gp', 'pp']) {
        const use = Math.min(left(k), Math.floor(need / V[k]));
        if (use) {
            d[k] = (d[k] || 0) - use;
            need -= use * V[k];
        }
    }
    if (need > 0) {
        const k = ['cp', 'sp', 'ep', 'gp', 'pp'].find((c) => left(c) > 0 && V[c] >= need);
        if (!k)
            return null;
        d[k] = (d[k] || 0) - 1;
        let change = V[k] - need;
        for (const c of ['gp', 'sp', 'cp']) {
            const n = Math.floor(change / V[c]);
            if (n) {
                d[c] = (d[c] || 0) + n;
                change -= n * V[c];
            }
        }
    }
    for (const k of Object.keys(d))
        if (!d[k])
            delete d[k];
    return d;
}
function costCopper(cost) {
    const m = /^([\d.]+) (cp|sp|ep|gp|pp)$/.exec(String(cost || ''));
    return m ? Math.round(Number(m[1]) * (COINS)[m[2]]) : 0;
}
export function loadSheet(ctx) {
    const have = carried(ctx);
    const max = ctx.sheet.carry;
    ctx.drawer.show({
        title: 'Груз', sub: `${pounds(have)} из ${pounds(max)}`,
        body: (box) => {
            box.append(barLine(max ? have / max : 0, 'is-top'));
            const why = [...new Set(ctx.sheet.changes.get('carry.mul').map((e) => { var _a; return (_a = e.src) === null || _a === void 0 ? void 0 : _a.n; }).filter(Boolean))];
            say(box, `Нести можно до ${pounds(max)}: это Сила × ${num(ctx.sheet.scores.str ? Math.round((max / ctx.sheet.scores.str) * 10) / 10 : 15)}${why.length ? ` (обычно × 15, меняет: ${why.join(', ')})` : ''}. Больше нести нельзя.`);
            say(box, `Толкать или тащить волоком можно вдвое больше, ${pounds(max * 2)}, но скорость падает до 5 футов.`);
            const more = moreBtn(() => {
                more.remove();
                say(whole, 'Считается вес всех вещей в списке, и надетых тоже, и монет: пятьдесят штук весят фунт. Свои вещи веса не имеют: если вещь тяжёлая, скажите мастеру.');
                say(whole, 'Что лежит в сумке хранения или другом волшебном вместилище, веса не прибавляет: такое вместилище весит всегда одинаково.');
            });
            const whole = el('div', '');
            box.append(whole, more);
            tipRow(ctx, box, ['carry', 'box']);
        },
    });
}
export function compNeeds(ctx) {
    var _a, _b;
    const seen = new Map();
    for (const sp of ctx.sheet.spells || []) {
        const rec = ctx.rules.spells.get(sp.id);
        if (!((_a = rec === null || rec === void 0 ? void 0 : rec.mat) === null || _a === void 0 ? void 0 : _a.gp) || rec.mat.gp < 1 || seen.has(rec.id))
            continue;
        const items = ((_b = ctx.hero.bag) === null || _b === void 0 ? void 0 : _b.items) || [], uid = compSelf(rec, items, ctx.rules);
        const have = uid && items.find((x) => x.uid === uid);
        seen.set(rec.id, { rec, have });
    }
    return [...seen.values()].sort((a, b) => a.rec.lvl - b.rec.lvl || a.rec.n.localeCompare(b.rec.n, 'ru'));
}
export function compWords(rec) {
    return `${rec.mat.what ? rec.mat.what[0].toUpperCase() + rec.mat.what.slice(1) : 'Компонент'} не дешевле ${coins(rec.mat.gp, 'gp')}`;
}
export function putComp(ctx, rec) {
    const w = rec.mat.what;
    return !ctx.play({ t: 'item.add', name: w ? w[0].toUpperCase() + w.slice(1) : `Компонент для «${rec.n}»`, comp: rec.id }).no;
}
export const compPlan = (ctx, rec) => { var _a; return payPlan(((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.money) || {}, rec.mat.gp * 100); };
export function buyComp(ctx, rec) {
    const plan = compPlan(ctx, rec);
    return !!plan && !ctx.play({ t: 'money.add', ...plan }).no && putComp(ctx, rec);
}
export function compSheet(ctx) {
    const show = () => ctx.drawer.show({
        title: 'Компоненты заклинаний',
        body: (box) => {
            say(box, 'Компонент с ценой должен лежать в сумке. Золото за каждое наложение не списывается; вещь пропадает, только если заклинание её расходует.');
            box.append(rowList(compNeeds(ctx).map(({ rec, have }) => {
                var _a;
                const row = pickRow(rec.n, compWords(rec), () => (have ? descSheet(ctx, 'spell:' + rec.id) : missSheet(ctx, rec, show)), { go: true, side: have ? (((_a = have.n) !== null && _a !== void 0 ? _a : 1) > 1 ? `в сумке: ${have.n}` : 'в сумке') : 'нет' });
                row.dataset.spell = rec.id;
                row.classList.toggle('is-have', !!have);
                return row;
            })));
        },
    });
    show();
}
function missSheet(ctx, rec, done) {
    ctx.drawer.push({
        title: rec.n, sub: compWords(rec), stay: { 'item.add': 'компоненты собирают подряд, по списку' },
        body: (box) => {
            const plan = compPlan(ctx, rec);
            say(box, rec.mat.eat ? 'Заклинание его расходует: после наложения нужен новый.' : 'Заклинание его не тратит: он остаётся у вас.');
            if (!plan)
                say(box, 'Чтобы купить, денег не хватает. Если компонент уже есть, положите его в сумку.');
            const ok = (yes) => { if (yes) {
                ctx.redraw();
                done();
            } };
            const buy = softBtn(`Купить за ${coins(rec.mat.gp, 'gp')}`, () => ok(buyComp(ctx, rec)));
            buy.disabled = !plan;
            box.append(moreBtn(() => descSheet(ctx, 'spell:' + rec.id), { away: true }), deedBtn('Уже есть, положить в сумку', () => ok(putComp(ctx, rec))), buy);
        },
    });
}
export function matches(ctx, it, q) {
    const rec = recOf(ctx, it);
    const hay = normFind([rowName(ctx, it), tagOf(ctx, it, rec), it.hid ? '' : (rec === null || rec === void 0 ? void 0 : rec.en) || ''].join(' '));
    return normFind(q).split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
}
export function rowName(ctx, it) {
    const rec = recOf(ctx, it);
    if (!it.hid && (rec === null || rec === void 0 ? void 0 : rec.cat) === 'scroll' && it.sp !== undefined) {
        const sp = ctx.rules.spells.get(it.sp);
        if (sp)
            return `Свиток: ${sp.n}`;
    }
    return nameOf(ctx, it);
}
export function iconOf(it, rec) {
    if (it.hid)
        return 'chest';
    if (!rec)
        return 'pack';
    if (rec.weapon && rec.cat !== 'staff')
        return rec.weapon.range && rec.weapon.range !== 'melee' ? 'bow' : 'sword';
    if (/clothes/.test(rec.id))
        return 'clothes';
    const k = { weapon: 'sword', armor: 'armor', shield: 'shield', ammo: 'ammo', potion: 'potion', focus: 'focus', tool: 'tool', pack: 'pack', trade: 'chest', gem: 'gem', art: 'art', trinket: 'trinket', wondrous: 'wondrous', rod: 'rod', wand: 'wand', ring: 'ring', staff: 'staff', scroll: 'scroll', gear: 'gear' };
    return (k)[rec.cat] || 'pack';
}
function tagOf(ctx, it, rec) {
    var _a, _b, _c, _d, _e;
    if (it.hid)
        return it.mg === true ? 'волшебная, не изучено' : it.mg === false ? 'не волшебная, не изучено' : 'не изучено';
    if (it.eq !== undefined)
        return [SLOT_WORDS[it.eq] || 'надето', it.att ? 'настроено' : ''].filter(Boolean).join(' · ');
    if (it.att)
        return 'настроено';
    if (it.comp !== undefined)
        return `для «${(_b = (_a = ctx.rules.spells.get(it.comp)) === null || _a === void 0 ? void 0 : _a.n) !== null && _b !== void 0 ? _b : it.comp}»`;
    if (rec === null || rec === void 0 ? void 0 : rec.box) {
        const b = loadOf(ctx.hero, ctx.rules).boxes[it.uid];
        if (b && (b.n || b.lb))
            return b.capN !== undefined ? `внутри ${num(b.n)} из ${num(b.capN)}` : b.cap !== undefined ? `внутри ${pounds(b.lb)} из ${pounds(b.cap)}` : `внутри ${num(b.n)} ${plural(b.n, 'вещь', 'вещи', 'вещей')}`;
        return rec.cat === 'mount' ? 'везёт поклажу' : 'вместилище: можно класть вещи';
    }
    if (it.in !== undefined) {
        const box = (((_c = ctx.hero.bag) === null || _c === void 0 ? void 0 : _c.items) || []).find((x) => x.uid === it.in);
        if (box)
            return `в «${nameOf(ctx, box)}»`;
    }
    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'scroll' && it.sp !== undefined)
        return ((_d = /\(([^)]+)\)/.exec(rec.n)) === null || _d === void 0 ? void 0 : _d[1]) || 'свиток заклинания';
    const heal = (_e = ((rec === null || rec === void 0 ? void 0 : rec.acts) || []).find((a) => a.heal && (a.pay || []).some((p) => p.item))) === null || _e === void 0 ? void 0 : _e.heal;
    if (heal)
        return `лечит ${dice(heal)} хитов`;
    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'pack')
        return `${rec.contains.length} ${plural(rec.contains.length, 'вещь', 'вещи', 'вещей')} внутри: нажмите, чтобы разобрать`;
    if (rec === null || rec === void 0 ? void 0 : rec.weapon)
        return `${dice(rec.weapon.d)} ${(DAMAGE[rec.weapon.t] || '').toLowerCase()}`;
    if ((rec === null || rec === void 0 ? void 0 : rec.armor) && rec.cat === 'armor')
        return `Класс Доспеха ${rec.armor.ac}${rec.armor.dex === true ? ' + Ловкость' : rec.armor.dex ? ' + Ловкость, не больше 2' : ''}`;
    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'shield')
        return 'Класс Доспеха +2';
    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'focus')
        return 'вместо компонентов без цены';
    return '';
}
export const dice = (d) => String(d).replace(/d/g, 'к');
let USED = null;
function usedWords(ctx, a, r, cmd = {}) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1;
    const log = (id) => (ctx.hero.log || []).find((x) => x.id === id);
    const rolls = (((_b = (_a = r.out) === null || _a === void 0 ? void 0 : _a.use) === null || _b === void 0 ? void 0 : _b.rolls) || []).map(log).filter(Boolean);
    const raw = ((_c = ctx.rules.acts.get(a.id)) === null || _c === void 0 ? void 0 : _c.a) || a;
    const bits = [];
    const sc = (_d = r.out) === null || _d === void 0 ? void 0 : _d.scroll;
    if (sc) {
        const sp = ctx.rules.spells.get(sc.spell);
        if (sc.did === 'failed')
            bits.push(`Проверка не удалась: Сл ${sc.dc}. Заклинание «${(_e = sp === null || sp === void 0 ? void 0 : sp.n) !== null && _e !== void 0 ? _e : sc.spell}» исчезло со свитка, свиток сгорел.`);
        else
            bits.push(`Заклинание «${(_f = sp === null || sp === void 0 ? void 0 : sp.n) !== null && _f !== void 0 ? _f : sc.spell}» наложено со свитка${((_h = (_g = r.out) === null || _g === void 0 ? void 0 : _g.cast) === null || _h === void 0 ? void 0 : _h.dc) ? `, Сл ${r.out.cast.dc}` : ''}. Свиток рассыпался в пыль.`);
        if (sc.did === 'cast' && sc.roll)
            bits.push('Заклинание выше ваших ячеек: проверка удалась.');
    }
    const heal = rolls.find((x) => x.kind === 'heal');
    const other = ((_j = cmd.opts) === null || _j === void 0 ? void 0 : _j.self) === false;
    if (heal && other)
        bits.push(`Другому: ${heal.total} ${plural(heal.total, 'хит', 'хита', 'хитов')}, назовите мастеру.`);
    else if (heal)
        bits.push(`Вы восстановили ${heal.total} ${plural(heal.total, 'хит', 'хита', 'хитов')}. Хитов теперь ${(_o = (_m = (_l = (_k = r.hero) === null || _k === void 0 ? void 0 : _k.state) === null || _l === void 0 ? void 0 : _l.hp) === null || _m === void 0 ? void 0 : _m.cur) !== null && _o !== void 0 ? _o : ctx.hero.state.hp.cur}.`);
    const thp = rolls.find((x) => x.kind === 'thp');
    if (thp)
        bits.push(other ? `Другому: ${thp.total} ${plural(thp.total, 'временный хит', 'временных хита', 'временных хитов')}, назовите мастеру.` : `Временных хитов: ${thp.total}.`);
    const atk = (_p = r.out) === null || _p === void 0 ? void 0 : _p.attack;
    const dmg = rolls.filter((x) => x.kind === 'dmg');
    if (((_r = (_q = r.out) === null || _q === void 0 ? void 0 : _q.attacks) === null || _r === void 0 ? void 0 : _r.length) > 1 || ((_x = (_w = (_t = (_s = ctx.rules.acts) === null || _s === void 0 ? void 0 : _s.get) === null || _t === void 0 ? void 0 : _t.call(_s, (_v = (_u = r.out) === null || _u === void 0 ? void 0 : _u.use) === null || _v === void 0 ? void 0 : _v.act)) === null || _w === void 0 ? void 0 : _w.a) === null || _x === void 0 ? void 0 : _x.table))
        bits.push(actRollWords(ctx, r).trim());
    else {
        if (atk)
            bits.push(`Бросок атаки: ${atk.total}.`);
        if (dmg.length)
            bits.push(`Урон: ${dmg.reduce((s, x) => s + x.total, 0)}.`);
    }
    if (a.save)
        bits.push(saveWords(ctx, a, r));
    if ((_z = (_y = r.out) === null || _y === void 0 ? void 0 : _y.cured) === null || _z === void 0 ? void 0 : _z.length)
        bits.push(`Снято: ${r.out.cured.map((id) => CONDITIONS[id] || id).join(', ')}.`);
    if ((_0 = r.out) === null || _0 === void 0 ? void 0 : _0.durRoll)
        bits.push(`Длится ${r.out.durRoll.total} ${{ h: plural(r.out.durRoll.total, 'час', 'часа', 'часов'), min: plural(r.out.durRoll.total, 'минуту', 'минуты', 'минут'), d: plural(r.out.durRoll.total, 'день', 'дня', 'дней') }[(r.out.durRoll.unit)] || r.out.durRoll.unit}.`);
    else if (((_1 = raw.eff) === null || _1 === void 0 ? void 0 : _1.dur) && raw.eff.dur !== 'disp')
        bits.push(`Действует: ${span(raw.eff.dur)}.`);
    if (raw.note && !sc)
        bits.push(raw.note[0].toUpperCase() + raw.note.slice(1) + (/[.!?]$/.test(raw.note) ? '' : '.'));
    return bits.join(' ') || 'Готово.';
}
function useBlock(ctx, box, it, rec, show, out, shown = false) {
    var _a, _b, _c;
    const all = (ctx.sheet.acts || []).filter((a) => a.item === it.uid && !a.spell);
    const by = (who) => all.filter((a) => { var _a; return shownBy(((_a = ctx.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) || a) === who; });
    const acts = by('');
    for (const [who, where] of [['fight', 'экран «Бой»'], ['rest', 'окно «Отдых»']]) {
        const names = [...new Set(by(who).map((a) => { var _a; return (((_a = ctx.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) || a).n.replace(/: \d.*$/, ''); }))];
        if (names.length)
            say(box, `${names.map((n) => `«${n}»`).join(', ')}: ${where} предложит ${names.length > 1 ? 'их' : 'это'} сам${who === 'rest' ? 'о' : ''}, когда придёт время${who === 'rest' ? '' : ' (после попадания или в ответ на событие)'}.`);
    }
    if (!acts.length || shown)
        return;
    const wrap = el('div', 'bg-own bg-use');
    const top = actsOf(box);
    for (const a of acts) {
        const raw = ((_a = ctx.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) || a;
        if (raw.when)
            wrap.append(el('p', 'drawer-text', whenLine(raw)));
        if (raw.scroll !== undefined && !it.sp) {
            scrollPicker(ctx, wrap, it, raw, show, out);
            continue;
        }
        if (raw.scroll !== undefined && it.sp) {
            const sp = ctx.rules.spells.get(it.sp);
            say(wrap, `На свитке записано: «${(_b = sp === null || sp === void 0 ? void 0 : sp.n) !== null && _b !== void 0 ? _b : it.sp}». Читать можно, если заклинание есть в списке вашего класса.`);
        }
        else if (raw.note)
            say(wrap, raw.note[0].toUpperCase() + raw.note.slice(1) + (/[.!?]$/.test(raw.note) ? '' : '.'));
        const sv = saveWords(ctx, a);
        if (sv)
            wrap.append(el('p', 'drawer-foot act-save', sv));
        const left = a.res !== undefined ? (_c = ctx.sheet.res) === null || _c === void 0 ? void 0 : _c[a.res] : null;
        const use = () => {
            if (raw.check || raw.grant) {
                actSheet(ctx, a);
                return;
            }
            let swapOk = false;
            const send = (cmd) => {
                var _a, _b;
                if (!swapOk && concAsk(ctx, out, cmd, () => { swapOk = true; send(cmd); }))
                    return;
                const name = (_b = (_a = rec === null || rec === void 0 ? void 0 : rec.n) !== null && _a !== void 0 ? _a : it.name) !== null && _b !== void 0 ? _b : 'Вещь';
                const flow = useOne(ctx, top, {
                    name, tile: useHead(tileOf(ctx, { kind: 'act', act: a }), actRef(ctx, a) || ''), steps: blowSteps(ctx, a, cmd),
                    undone: show,
                });
                const blow = ({ end: (r1) => useOneDone(flow, usedWords(ctx, a, r1, cmd)) });
                const shown = (r1) => blowNext(ctx, flow, a, r1, blow) || useOneDone(flow, usedWords(ctx, a, r1, cmd));
                const r = ctx.play(blowCmd(ctx, a, cmd), (r2) => {
                    var _a;
                    if (r2.cancelled) {
                        ctx.drawer.hide();
                        ctx.redraw();
                        return;
                    }
                    if (((_a = r2.out) === null || _a === void 0 ? void 0 : _a.use) || blow.ids)
                        shown(r2);
                    ctx.redraw();
                });
                if (r.no) {
                    useOneDone(flow);
                    if (r.no.need) {
                        askNeed(ctx, out, r.no, cmd, send);
                        return;
                    }
                    noLine(ctx, out, r.no, show);
                    return;
                }
                if (shown(r)) {
                    ctx.redraw();
                    return;
                }
                USED = { uid: it.uid, name, text: usedWords(ctx, a, r, cmd) };
                ctx.redraw();
                show();
            };
            send({ t: 'use', act: a.id });
        };
        const mark = () => (left ? resPipsEl(a.res, left) : null);
        const o = { label: goLabel(ctx, a, raw), spent: !!left && !left.left, say: left ? `${a.n || 'применений'}: ${leftOf(left.left, left.max)}` : undefined };
        const go = acts.length > 1 || raw.check || raw.grant ? [useBtn(use, { ...o, mark: mark() })] : throwOrUse(ctx, () => blowCmd(ctx, a, { t: 'use', act: a.id }), use, { ...o, mark });
        go[go.length - 1].dataset.act = a.id;
        if (a.n && acts.length > 1)
            top.append(el('p', 'drawer-foot bg-use-n', a.n));
        top.append(...go);
        const due = daysBack(ctx, a, show);
        if (due)
            top.append(due);
    }
    if (wrap.childNodes.length)
        box.append(wrap);
}
function scrollPicker(ctx, wrap, it, raw, show, out) {
    const lvl = raw.scroll;
    wrap.append(el('span', 'tk-field-n', lvl ? `Какое заклинание ${roman(lvl)} круга записано на свитке?` : 'Какой заговор записан на свитке?'));
    say(wrap, 'Это решает мастер или находка. Читать свиток можно, только если заклинание есть в списке вашего класса.');
    const lists = (ctx.sheet.spellcasting || []).map((x) => { var _a, _b; return [(_b = castOf(ctx.rules, x.cls, (_a = ctx.sheet.subs) === null || _a === void 0 ? void 0 : _a[x.cls])) === null || _b === void 0 ? void 0 : _b.list, x.adds]; }).filter((x) => x[0]);
    const mine = (offered(ctx.rules.spells)).filter((s) => s.lvl === lvl && lists.some(([l, adds]) => onList(ctx.hero, s, l, adds))).sort((a, b) => a.n.localeCompare(b.n, 'ru'));
    if (!mine.length) {
        wrap.append(el('p', 'drawer-text', 'В списках ваших классов заклинаний этого круга нет: этот свиток вам не прочесть.'));
        return;
    }
    const acts = pickActs();
    const mark = chooseOne(acts, {
        wait: 'Выберите заклинание', word: (s) => ['Записать на свиток', s.n],
        run: (s) => {
            const r = ctx.play({ t: 'item.write', uid: it.uid, spell: s.id });
            if (r.no) {
                out.textContent = r.no.n;
                return;
            }
            ctx.redraw();
            show();
        },
    });
    wrap.append(pickList('bag.scroll', mine.map((s) => {
        const t = tileEl(tileOf(ctx, { kind: 'book', rec: s }), () => mark(t, s), { cls: 'bg-pick-r', lit: true });
        t.dataset.id = s.id;
        return { el: t, n: s.n };
    }), { find: 'Название заклинания', findCls: 'bg-find', none: 'Такого заклинания в ваших списках нет.' }), acts);
}
const UNCURSE = [['spell', 'Снято «Снятием проклятия»'], ['wish', 'Снято «Исполнением желаний»'], ['dm', 'Мастер сказал: снято']];
const LOCK_WORDS = { attune: 'снять настройку', wear: 'снять вещь с себя', part: 'выбросить, продать или отдать вещь' };
function curseBlock(ctx, box, it, rec, show, out) {
    var _a, _b;
    if (!(rec === null || rec === void 0 ? void 0 : rec.magic))
        return;
    const send = (cmd) => {
        const r = ctx.play(cmd);
        if (r.no) {
            noLine(ctx, out, r.no, show);
            return;
        }
        ctx.redraw();
        show();
    };
    if (!it.cu) {
        box.append(pickRow('Мастер говорит: вещь проклята', '', () => send({ t: 'item.curse', uid: it.uid }), { cls: 'bg-curse-tell' }));
        return;
    }
    const cu = rec.curse && rec.curse !== true ? rec.curse : {};
    const wrap = el('div', 'bg-own bg-curse');
    wrap.append(el('b', 'bg-curse-h', 'Проклятие'));
    const own = (_a = itemWords(rec)) === null || _a === void 0 ? void 0 : _a.c;
    if (own)
        sayItem(wrap, own);
    else
        say(wrap, cu.note ? cu.note[0].toUpperCase() + cu.note.slice(1) + '.' : 'Что делает проклятие, скажет мастер.');
    const lock = (cu.lock || []).map((k) => LOCK_WORDS[k]).filter(Boolean);
    if (lock.length)
        say(wrap, `Пока проклятие не снято, нельзя ${lock.join(', ')}.`);
    const end = (_b = cu.end) !== null && _b !== void 0 ? _b : 'spell';
    for (const [how, word] of UNCURSE) {
        if (end === 'wish' && how === 'spell')
            continue;
        if (end === 'dm' && how !== 'dm')
            continue;
        const b = softBtn(word, () => send({ t: 'item.uncurse', uid: it.uid, how }));
        wrap.append(b);
    }
    box.append(wrap);
}
const OPEN_TEXT = new Set();
export const TEXT_ROOM = 420;
function sayItem(box, text) {
    for (const line of text.split('\n')) {
        if (line.startsWith('ТАБЛИЦА '))
            box.append(el('p', 'drawer-text bg-text-tab', line.slice(8)));
        else
            sayMarked(box, line);
    }
}
export function textBlock(box, it, rec, mean = []) {
    if (!rec || (it === null || it === void 0 ? void 0 : it.hid))
        return;
    const t = itemWords(rec);
    const wrap = el('div', 'bg-text');
    wrap.dataset.text = rec.id;
    const full = t ? t.f || t.s : rec.note ? rec.note[0].toUpperCase() + rec.note.slice(1) + '.' : '';
    if (!full && !mean.length)
        return;
    const whole = (text) => { sayItem(wrap, text); for (const m of mean)
        sayMarked(wrap, m); };
    const long = !!t && full.length > TEXT_ROOM;
    if (!full || OPEN_TEXT.has(rec.id) || (!long && !mean.length))
        whole(full);
    else {
        sayItem(wrap, long ? (t).s : full);
        wrap.append(moreBtn(() => {
            OPEN_TEXT.add(rec.id);
            wrap.replaceChildren();
            whole(full);
        }, { cls: 'bg-text-more' }));
    }
    box.append(wrap);
}
function meanOf(ctx, it, rec) {
    var _a;
    const wp = (rec === null || rec === void 0 ? void 0 : rec.weapon) || ((it === null || it === void 0 ? void 0 : it.base) !== undefined ? (_a = ctx.rules.items.get(it.base)) === null || _a === void 0 ? void 0 : _a.weapon : undefined);
    if (!wp)
        return [];
    const out = (wp.props || []).filter((p) => PROP_TEXT[p])
        .map((p) => `${PROPS[p][0].toUpperCase()}${PROPS[p].slice(1)}: ${propSay(ctx.rules, p)}.`);
    if (wp.rng)
        out.unshift(`Дальность: до ${wp.rng[0]} футов обычная атака, от ${wp.rng[0]} до ${wp.rng[1]} футов атака с помехой, дальше не достать.`);
    return out;
}
export function itemSheet(ctx, uid, o = {}) {
    let first = true;
    const care = { open: '' };
    const show = () => {
        var _a;
        const page = first ? ctx.drawer.push : ctx.drawer.show;
        first = false;
        const it = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).find((x) => x.uid === uid);
        if (!it && (USED === null || USED === void 0 ? void 0 : USED.uid) === uid) {
            const u = (USED);
            USED = null;
            ctx.drawer.show({ title: u.name, sub: 'использовано', body: (box) => { say(box, u.text); } });
            return;
        }
        if (!it) {
            ctx.drawer.hide();
            return;
        }
        const rec = recOf(ctx, it);
        page({
            title: nameOf(ctx, it),
            sub: o.ac ? `класс доспеха станет ${o.ac.ac}`
                : [it.hid ? 'не изучено' : rec ? CAT_WORDS[rec.cat] : 'своя вещь', it.eq !== undefined ? SLOT_WORDS[it.eq] : '', it.cu ? 'проклята' : ''].filter(Boolean).join(' · '),
            body: (box) => {
                const out = el('p', 'drawer-foot bg-out');
                const P = { ctx, it, rec, uid, o, show, out };
                bodyV2(box, P, care);
            },
        });
    };
    show();
}
function aboutPart(box, { ctx, it, rec }) {
    if (it.found)
        say(box, `Нашли как «${it.found}».`);
    box.append(facts(ctx, it, rec));
    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'focus')
        say(box, FOCUS_WORDS[rec.focus] || '');
    if (it.comp !== undefined) {
        const sp = ctx.rules.spells.get(it.comp);
        if (sp)
            say(box, `Компонент для заклинания «${sp.n}»: заклинание возьмёт его из сумки само. ${sp.mat.eat ? 'Заклинание его расходует.' : 'Заклинание его не тратит.'}`);
    }
    textBlock(box, it, rec, meanOf(ctx, it, rec));
    if (it.note)
        say(box, it.note);
}
function acPart(box, { ctx, it, uid, o, show, out }, go) {
    if (!o.ac)
        return;
    const w = o.ac, worn = it.eq !== undefined, name = nameOf(ctx, it);
    say(box, w.slot === 'shield' ? 'Щит берут в руку для щита действием; что было в этой руке, уйдёт в сумку.'
        : w.slot === 'armor' ? 'Доспех надевают несколько минут, поэтому в бою не успеть. Наденьте его до боя или после.'
            : worn ? 'Вещь уже надета. Чтобы она защищала, на неё нужно настроиться: это короткий отдых.'
                : w.attune ? 'Наденьте вещь и настройтесь на неё: настройка занимает короткий отдых, в бою не успеть.' : 'Наденьте вещь, и класс доспеха вырастет сам.');
    const ready = () => { var _a; return (_a = o.done) === null || _a === void 0 ? void 0 : _a.call(o, `«${name}»: готово. Класс доспеха ${ctx.sheet.ac}.`); };
    const run = (cmd, next) => {
        const r = ctx.play(cmd);
        if (r.no) {
            noLine(ctx, out, r.no, show);
            return;
        }
        ctx.redraw();
        next();
    };
    const b = deedBtn(worn ? 'Настроиться' : w.slot === 'shield' ? 'Взять щит' : 'Надеть', worn
        ? () => run({ t: 'item.attune', uid, on: true }, ready)
        : () => run({ t: 'item.wear', uid, slot: w.slot }, () => (w.attune ? show() : ready())));
    go.append(b);
}
function countPart(box, { ctx, it, rec, uid, show, out }) {
    var _a;
    if (it.eq !== undefined || (rec === null || rec === void 0 ? void 0 : rec.cat) === 'pack')
        return;
    const have = (_a = it.n) !== null && _a !== void 0 ? _a : 1;
    const step = (rec === null || rec === void 0 ? void 0 : rec.qty) && rec.qty > 1 ? Math.min(rec.qty, 10) : 1;
    const by = (d) => stepBtn(d, () => {
        const r = ctx.play({ t: 'item.n', uid, n: have + d });
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        show();
    }, { off: have + d < 1, say: d < 0 ? 'Меньше' : 'Больше' });
    box.append(stepLine('Сколько штук', [by(-step), by(step)], num(have), 'bg-count'));
}
function unpackPart(box, { ctx, rec, uid, out }) {
    if ((rec === null || rec === void 0 ? void 0 : rec.cat) !== 'pack')
        return;
    const unpack = deedBtn('Разобрать набор на вещи', () => {
        const r = ctx.play({ t: 'item.unpack', uid });
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        ctx.drawer.hide();
    });
    box.append(unpack);
}
function offPart(box, { ctx, it, uid, show, out }, label = 'Снять и убрать в сумку') {
    if (it.eq === undefined)
        return;
    const off = softBtn(label, () => {
        const r = ctx.play({ t: 'item.off', uid });
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        show();
    }, 'bg-off');
    box.append(off);
}
function swapPart(box, { ctx, it }) {
    if (it.eq === undefined)
        return;
    box.append(softBtn('Заменить', () => placeSheet(ctx, placeOfWorn(ctx, it)), 'it-swap'));
}
function readyPart(box, { ctx, it, uid, show, out }) {
    const x = it.eq === undefined ? battleList(ctx).find((y) => y.it.uid === uid) : undefined;
    if (!x)
        return;
    const b = softBtn(x.on ? '✓ К бою' : 'К бою', () => {
        const r = ctx.play({ t: 'item.ready', uid, on: !x.on });
        if (r.no) {
            noLine(ctx, out, r.no, show);
            return;
        }
        ctx.redraw();
        show();
    }, 'it-ready');
    b.classList.toggle('is-on', x.on);
    b.setAttribute('aria-pressed', String(x.on));
    b.setAttribute('aria-label', x.on ? 'К бою: убрать' : 'Взять к бою');
    box.append(b);
}
function pinPart(box, { ctx, it, uid, show, out }, short = false) {
    var _a;
    if (it.hid)
        return;
    const on = (((_a = ctx.hero.prefs) === null || _a === void 0 ? void 0 : _a.pins) || []).some((p) => p.k === 'item' && p.id === uid);
    const pin = softBtn('', () => {
        const r = ctx.play({ t: 'pin', k: 'item', id: uid, on: !on });
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        show();
    }, 'bg-pin');
    pin.classList.toggle('is-on', on);
    pin.textContent = short ? (on ? '★ Под рукой' : '☆ Под рукой') : on ? '★ Под рукой: убрать' : '☆ Закрепить под рукой';
    if (short) {
        pin.setAttribute('aria-pressed', String(on));
        pin.setAttribute('aria-label', on ? 'Под рукой: убрать' : 'Закрепить под рукой');
    }
    box.append(pin);
}
function dropPart(box, { ctx, it, uid, out }) {
    var _a;
    const many = ((_a = it.n) !== null && _a !== void 0 ? _a : 1) > 1;
    const drop = pickRow(many ? `Выбросить все ${num(it.n)}` : 'Выбросить', '', () => sureAsk(drop, {
        title: many ? `Выбросить все ${num(it.n)}?` : 'Выбросить?', sub: nameOf(ctx, it), text: 'Вещь уйдёт из сумки.', yes: 'Выбросить',
        run: () => {
            const r = ctx.play({ t: 'item.drop', uid });
            if (r.no) {
                out.textContent = r.no.n;
                return;
            }
            ctx.redraw();
            ctx.drawer.hide();
        },
    }), { go: true, cls: 'is-risk bg-drop' });
    box.append(drop);
}
export const NOTE_STAYS = 'Описание вещи в запасы не перейдёт, только название.';
function givePart(box, { ctx, it }) {
    var _a;
    const hand = (_a = ctx.partyHand) === null || _a === void 0 ? void 0 : _a.call(ctx);
    if (!hand || !canGive(it) || (it.hid && !hand.mates.length))
        return;
    box.append(pickRow('Отдать', hand.mates.length ? 'другу или в запасы партии' : 'в запасы партии', () => giveSheet(ctx, it, hand), { go: true, cls: 'it-give' }));
}
function careBar(state) {
    const wrap = el('div', 'it-care');
    wrap.dataset.stay = '1';
    const row = el('div', 'it-care-row');
    const more = rowList();
    more.classList.add('it-care-more');
    const sync = () => {
        const on = state.open === 'more';
        fold.classList.toggle('is-on', on);
        fold.setAttribute('aria-expanded', String(on));
        more.hidden = !on;
    };
    const fold = foldBtn('Ещё', () => { state.open = state.open === 'more' ? '' : 'more'; sync(); }, 'it-care-f');
    fold.dataset.care = 'more';
    return {
        row, more,
        mount(box) {
            if (more.childNodes.length)
                row.append(fold);
            wrap.append(row, more);
            sync();
            if (row.childNodes.length)
                box.append(wrap);
        },
    };
}
const takeWords = (slot) => (({ main: 'Взять в руку', off: 'Взять во вторую руку', both: 'Взять в обе руки', shield: 'Взять щит' })[slot] || 'Надеть');
function wearPart(box, acts, { ctx, it, rec, uid, o, show, out }) {
    var _a;
    if (o.ac || it.hid || !rec)
        return;
    const run = (cmd) => {
        const r = ctx.play(cmd);
        if (r.no) {
            noLine(ctx, out, r.no, show);
            return;
        }
        ctx.redraw();
        show();
    };
    const soft = !!acts.querySelector('.use-btn, .go:not(.go-soft)');
    const put = (label, cmd, quiet) => {
        acts.append((quiet ? softBtn : deedBtn)(label, () => run(cmd), 'it-wear'));
    };
    const tune = !!((_a = rec.magic) === null || _a === void 0 ? void 0 : _a.attune) && !it.att;
    const worn = it.eq !== undefined;
    const can = worn || rec.cat === 'mount' || ['ammo', 'pack', 'potion', 'scroll', 'gear', 'tool'].includes(rec.cat) && !placesOf(ctx, it).some((s) => !['main', 'off'].includes(s)) ? [] : placesOf(ctx, it);
    const fits = can.map((slot) => ({ slot, t: tryOn(ctx, uid, slot) }));
    const free = fits.find((x) => x.t && !x.t.off.length);
    const ways = [];
    if (free)
        ways.push(free);
    else
        for (const x of fits)
            if (!ways.some((w) => { var _a, _b; return String((_a = w.t) === null || _a === void 0 ? void 0 : _a.off) === String((_b = x.t) === null || _b === void 0 ? void 0 : _b.off); }))
                ways.push(x);
    const gone = (w) => { var _a; return (((_a = w.t) === null || _a === void 0 ? void 0 : _a.off) || []).map((id) => { var _a; return (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).find((x) => x.uid === id); }).filter(Boolean).map((x) => `«${nameOf(ctx, x)}»`).join(' и '); };
    const say1 = (head, line) => {
        if (!line)
            return;
        const p = el('div', 'it-try');
        p.append(el('span', 'it-try-n', head), line);
        box.append(p);
    };
    if (worn)
        wornSay(box, ctx, it);
    if (worn && tune)
        say1('С настройкой:', tryLine(tryOn(ctx, uid)));
    for (const w of ways) {
        const hand = ['main', 'off', 'both', 'shield'].includes(w.slot);
        say1(ways.length > 1 ? `Вместо ${gone(w)}:` : hand ? 'Если взять:' : 'Если надеть:', tryLine(w.t));
        put(takeWords(w.slot) + (gone(w) ? ` вместо ${gone(w)}` : ''), { t: 'item.wear', uid, slot: w.slot }, soft || ways.length > 1);
    }
    const grip = gripOf(ctx, it);
    if (grip)
        put(grip.n, { t: 'item.wear', uid, slot: grip.slot }, true);
    if (tune && rec.magic.risk)
        box.append(el('p', 'drawer-text it-risk', rec.magic.risk));
    if (tune)
        put('Настроиться', { t: 'item.attune', uid, on: true }, soft || !worn && ways.length > 0);
}
function untunePart(box, { ctx, it, uid, show, out }) {
    if (!it.att)
        return;
    box.append(pickRow('Снять настройку', 'место освободится сразу', () => {
        const r = ctx.play({ t: 'item.attune', uid, on: false });
        if (r.no) {
            noLine(ctx, out, r.no, show);
            return;
        }
        ctx.redraw();
        show();
    }, { cls: 'it-untune' }));
}
function chargePart(box, { ctx, it, rec, show }) {
    var _a, _b, _c, _d;
    const charged = !!((_a = ctx.sheet.charges) === null || _a === void 0 ? void 0 : _a[it.uid]) || itemSpells(ctx, it.uid).length > 0;
    const idle = !!(rec === null || rec === void 0 ? void 0 : rec.magic) && !!((_b = rec.acts) === null || _b === void 0 ? void 0 : _b.length) && !(ctx.sheet.acts || []).some((a) => a.item === it.uid);
    if (!charged && !idle)
        return false;
    const b = chargeBlock(ctx, it, show);
    if (!b)
        return false;
    b.dataset.stay = '';
    const told = [((_c = ctx.sheet.charges) === null || _c === void 0 ? void 0 : _c[it.uid]) && 'Заряды', b.querySelector('.ch-spell') && 'Заклинания'];
    for (const dt of box.querySelectorAll('.tk-facts > dt'))
        if (told.includes(dt.textContent || '')) {
            (_d = dt.nextElementSibling) === null || _d === void 0 ? void 0 : _d.remove();
            dt.remove();
        }
    box.append(b);
    return charged;
}
function bodyV2(box, P, care) {
    var _a, _b, _c, _d;
    const { ctx, it, rec, show, out } = P;
    aboutPart(box, P);
    if (!it.hid && it.cu)
        curseBlock(ctx, box, it, rec, show, out);
    boxBlock(ctx, box, it, rec, show, out, null);
    if (!it.hid) {
        const charged = chargePart(box, P);
        useBlock(ctx, box, it, rec, show, out, charged);
    }
    if (it.via && ((_c = (_b = (_a = ctx.rules.acts.get(it.via)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.eff) === null || _c === void 0 ? void 0 : _c.end) === 'rest-long' && (((_d = ctx.hero.state) === null || _d === void 0 ? void 0 : _d.act) || []).some((x) => x.id === it.via)) {
        box.append(el('p', 'drawer-foot', 'Ваша поделка: развалится, когда закончите следующий долгий отдых.'));
    }
    if (!it.hid) {
        storeOnItem(ctx, box, it);
        infuseOnItem(ctx, box, it);
    }
    if (!it.hid && (rec === null || rec === void 0 ? void 0 : rec.id) === 'spellbook')
        bookOnItem(ctx, box);
    else if (!it.hid)
        scrollToBook(ctx, box, it, out);
    if (it.hid)
        studyBlock(ctx, box, it, rec, show, out);
    acPart(box, P, actsOf(box));
    unpackPart(box, P);
    wearPart(box, actsOf(box), P);
    const bar = careBar(care);
    offPart(bar.row, P, ['main', 'off', 'both', 'shield'].includes(it.eq) ? 'Убрать' : 'Снять');
    swapPart(bar.row, P);
    readyPart(bar.row, P);
    pinPart(bar.row, P, true);
    countPart(bar.more, P);
    boxBlock(ctx, bar.more, it, rec, show, out, 'put');
    pricePart(bar.more, P);
    givePart(bar.more, P);
    untunePart(bar.more, P);
    if (!it.hid && !it.cu)
        curseBlock(ctx, bar.more, it, rec, show, out);
    const secret = hideRow(ctx, itemKey(it));
    if (secret)
        bar.more.append(secret);
    dropPart(bar.more, P);
    bar.mount(box);
    actsOf(box).append(out);
}
function boxBlock(ctx, box, it, rec, show, out, part) {
    var _a, _b, _c;
    const items = ((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || [];
    const load = loadOf(ctx.hero, ctx.rules);
    const go = (cmd) => {
        const r = ctx.play(cmd);
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        show();
    };
    if ((rec === null || rec === void 0 ? void 0 : rec.box) && part !== 'put') {
        const b = load.boxes[it.uid];
        const cap = rec.box.n !== undefined ? `влезает ${num(rec.box.n)} ${plural(rec.box.n, 'штука', 'штуки', 'штук')}${((_b = rec.box.cat) === null || _b === void 0 ? void 0 : _b.includes('ammo')) ? ' боеприпасов' : ''}`
            : rec.box.lb !== undefined ? `влезает ${pounds(rec.box.lb)}` : '';
        const inside = b && (b.n || b.lb) ? (rec.box.n !== undefined ? `внутри ${num(b.n)}` : `внутри ${pounds(b.lb)}`) : 'пока пусто';
        if (rec.cat === 'mount')
            say(box, [rec.box.lb !== undefined ? `Везёт до ${pounds(rec.box.lb)}.` : 'Везёт столько, сколько тянет упряжка.', `Сейчас ${inside}.`, 'Эта поклажа не идёт в вашу ношу.'].join(' '));
        else
            say(box, [cap && `Вместилище: ${cap}${rec.box.vol ? ` (${rec.box.vol})` : ''}.`, `Сейчас ${inside}.`, rec.box.fixed ? 'Весит всегда одинаково: что внутри, веса не прибавляет.' : ''].filter(Boolean).join(' '));
        if (b === null || b === void 0 ? void 0 : b.over)
            say(box, 'Положено больше, чем влезает: выньте что-нибудь.');
    }
    if (it.eq !== undefined || part === null)
        return;
    const move = (n, cmd) => box.append(pickRow(n, '', () => go(cmd), { cls: 'bg-box' }));
    if (it.in !== undefined) {
        const from = items.find((x) => x.uid === it.in);
        move(`Достать из «${from ? nameOf(ctx, from) : 'вместилища'}»`, { t: 'item.put', uid: it.uid });
    }
    for (const x of items) {
        if (x === it || x.uid === it.in || !((_c = recOf(ctx, x)) === null || _c === void 0 ? void 0 : _c.box) || (rec === null || rec === void 0 ? void 0 : rec.cat) === 'mount')
            continue;
        move(`Положить в «${nameOf(ctx, x)}»`, { t: 'item.put', uid: it.uid, into: x.uid });
    }
}
export function facts(ctx, it, rec) {
    var _a, _b, _c, _d, _e;
    const dl = factBox();
    const add = (k, v) => addFact(dl, k, v);
    if (rec && !it.hid && rec.magic) {
        add('Редкость', RARITY_WORDS[rec.magic.rarity] || '');
        const at = rec.magic.attune;
        if (at)
            add('Настройка', at === true ? 'нужна' : `нужна, только ${at}`);
        const ch = rec.magic.charges;
        if (ch)
            add('Заряды', `${ch.max}${ch.on ? `, восстанавливаются: ${{ dawn: 'на рассвете', dusk: 'на закате', short: 'после отдыха', long: 'после продолжительного отдыха' }[(ch.on)] || ''}${ch.back ? ` (${dice(ch.back)})` : ''}` : ''}`);
        if ((_a = rec.acts) === null || _a === void 0 ? void 0 : _a.length)
            add('Заклинания', rec.acts.filter((a) => a.spell).map((a) => { var _a, _b; return `${(_b = (_a = ctx.rules.spells.get(a.spell)) === null || _a === void 0 ? void 0 : _a.n) !== null && _b !== void 0 ? _b : a.spell} (${actPrice(a)})`; }).join('; '));
    }
    if ((rec === null || rec === void 0 ? void 0 : rec.charges) && !it.hid)
        add('Заряды', `${rec.charges.max}, сами не возвращаются`);
    if (((_b = rec === null || rec === void 0 ? void 0 : rec.holds) === null || _b === void 0 ? void 0 : _b.length) && !it.hid)
        add('В книге', rec.holds.map((id) => { var _a, _b; return (_b = (_a = ctx.rules.spells.get(id)) === null || _a === void 0 ? void 0 : _a.n) !== null && _b !== void 0 ? _b : id; }).join(', '));
    if (rec && it.base !== undefined && !rec.weapon && !rec.armor) {
        const b = ctx.rules.items.get(it.base);
        if (b)
            return factsBase(ctx, it, rec, b, dl, add);
    }
    if (rec) {
        const wp = rec.weapon;
        if (wp) {
            add('Урон', `${dice(wp.d)} ${(DAMAGE[wp.t] || '').toLowerCase()}${wp.vers ? `, двумя руками ${dice(wp.vers)}` : ''}`);
            if (wp.rng)
                add('Дальность', `${wp.rng[0]} / ${wp.rng[1]} футов`);
        }
        if (!it.hid && costWords(rec.cost))
            add('Цена', costWords(rec.cost) + (rec.qty > 1 ? ` за ${rec.qty} ${plural(rec.qty, 'штуку', 'штуки', 'штук')}` : ((_c = it.n) !== null && _c !== void 0 ? _c : 1) > 1 ? ' за штуку' : ''));
        const w = weightOf(ctx, it);
        add('Вес', w ? pounds(w) + (((_d = it.n) !== null && _d !== void 0 ? _d : 1) > 1 ? ` за ${num(it.n)} ${plural(it.n, 'штуку', 'штуки', 'штук')}` : '') : '');
        if (wp) {
            add('Оружие', `${wp.cat === 'martial' ? 'воинское' : 'простое'}, ${wp.range === 'melee' ? 'рукопашное' : 'дальнобойное'}`);
            if ((_e = wp.props) === null || _e === void 0 ? void 0 : _e.length)
                add('Свойства', wp.props.map((p) => PROPS[p] || p).join(', '));
            if (wp.mastery)
                addFact(dl, 'Мастерство', masteryFact(ctx, it, wp.mastery));
        }
        const ar = rec.armor;
        if (ar && rec.cat === 'armor') {
            add('Класс Доспеха', `${ar.ac}${ar.dex === true ? ' + модификатор Ловкости' : ar.dex ? ' + модификатор Ловкости, не больше 2' : ''}`);
            add('Доспех', { light: 'лёгкий', medium: 'средний', heavy: 'тяжёлый' }[(ar.cat)] || '');
            if (ar.str)
                add('Сила', `нужна ${ar.str}, иначе скорость меньше на 10 футов`);
            if (ar.stealth === 'dis')
                add('Скрытность', 'с помехой');
        }
        if (ar && rec.cat === 'shield')
            add('Класс Доспеха', '+2, пока щит в руке');
        if (rec.cat === 'pack') {
            add('Внутри', rec.contains.map((x) => {
                var _a;
                const one = ctx.rules.items.get(x.id);
                return `${(_a = one === null || one === void 0 ? void 0 : one.n) !== null && _a !== void 0 ? _a : x.id}${x.n > 1 ? ` × ${x.n}` : ''}`;
            }).join(', '));
        }
    }
    else
        add('Вес', 'не считается');
    return dl;
}
function actPrice(a) {
    const p = (a.pay || [])[0];
    const ch = (n) => plural(n, 'заряд', 'заряда', 'зарядов');
    if ((p === null || p === void 0 ? void 0 : p.charges) === 'n')
        return `${p.min}–${p.max} ${ch(p.max)}, круг растёт`;
    if ((p === null || p === void 0 ? void 0 : p.charges) !== undefined)
        return `${p.charges} ${ch(Number(p.charges))}`;
    if (p === null || p === void 0 ? void 0 : p.res)
        return 'из общего запаса';
    if (a.use) {
        const on = [].concat(a.use.on);
        const times = a.use.n === 1 ? 'раз' : `${a.use.n} ${plural(a.use.n, 'раз', 'раза', 'раз')}`;
        return `${times} ${on.includes('never') ? 'всего' : on.includes('days') ? 'за срок из описания' : on.includes('dawn') ? 'в день' : 'до отдыха'}`;
    }
    return 'сколько угодно';
}
function masteryFact(ctx, it, id) {
    const row = (ctx.sheet.attacks || []).find((a) => a.kind === 'weapon' && a.uid === it.uid);
    const n = document.createElement('span');
    n.append(masteryWord(ctx, id), ...(row && !row.mastery ? [', не освоено'] : []));
    return n;
}
function factsBase(ctx, it, rec, b, dl, add) {
    add('Основа', b.n);
    const sub = facts(ctx, { ...it, id: b.id, base: undefined, hid: undefined }, b);
    const kids = [...sub.children];
    for (let i = 0; i + 1 < kids.length; i += 2)
        if (kids[i].textContent !== 'Цена')
            dl.append(kids[i], kids[i + 1]);
    if (rec.cost)
        add('Цена', costWords(rec.cost));
    return dl;
}
function studyBlock(ctx, box, it, rec, show, out) {
    const wrap = el('div', 'bg-own bg-study');
    wrap.append(el('span', 'tk-field-n', 'Не изучено'));
    say(wrap, 'Что это и волшебная ли, пока неизвестно. Короткий отдых с вещью в руках занимает час и идёт по-настоящему: вернётся то, что возвращается после него. «Опознание» герой может наложить сам ячейкой или ритуалом (нужна жемчужина в сумке) или попросить другого, тогда оно ничего не стоит. Зелье можно пригубить. «Обнаружение магии» скажет только, волшебная ли она.');
    let mode = 'rest';
    const HOW = ([
        ['rest', 'Короткий отдых', { how: 'rest' }],
        ['rested', 'Отдых уже был', { how: 'rest', rest: false }],
        ['spell-me', '«Опознание» ячейкой', { how: 'spell', by: 'me', via: 'slot' }],
        ['spell-ritual', '«Опознание» ритуалом', { how: 'spell', by: 'me', via: 'ritual' }],
        ['spell', '«Опознание» наложил другой', { how: 'spell' }],
        ['taste', 'Пригубить', { how: 'taste' }],
    ]);
    const how = modeSwitch(HOW.map(([v, n]) => ({ v, n })), mode, (v) => { mode = v; }, { label: 'Как изучаем', hide: true, key: 'study', cols: 2 });
    wrap.append(how, el('span', 'tk-field-n', 'Что сказал мастер: чем она оказалась?'));
    const study = (cmd) => {
        var _a, _b, _c, _d, _e;
        const extra = (_b = (_a = HOW.find((x) => x[0] === mode)) === null || _a === void 0 ? void 0 : _a[2]) !== null && _b !== void 0 ? _b : { how: mode };
        const pearl = extra.by === 'me' ? (((_c = ctx.hero.bag) === null || _c === void 0 ? void 0 : _c.items) || []).find((x) => x.id === 'pearl' || x.comp === 'identify') : undefined;
        const r = ctx.play({ t: 'item.study', uid: it.uid, ...extra, ...(pearl ? { comp: pearl.uid } : {}), ...cmd });
        if (((_e = (_d = r.no) === null || _d === void 0 ? void 0 : _d.need) === null || _e === void 0 ? void 0 : _e.field) === 'comp') {
            askNeed(ctx, out, r.no, { t: 'item.study', ...cmd }, study);
            return;
        }
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        show();
    };
    if (rec) {
        const yes = deedBtn(`Изучить: это ${rec.n}`, () => study({ as: rec.id }));
        wrap.append(yes);
    }
    else {
        const find = exactFinder(ctx, 'bag.study', (r) => study({ as: r.id }));
        const plain = softBtn('Обычная вещь, не волшебная', () => study({ magic: false }));
        wrap.append(find.el, plain);
    }
    wrap.append(el('span', 'tk-field-n', '«Обнаружение магии»: что увидел мастер?'));
    wrap.append(modeSwitch([{ v: true, n: 'Волшебная' }, { v: false, n: 'Не волшебная' }], it.mg, (v) => {
        const r = ctx.play({ t: 'item.study', uid: it.uid, how: 'detect', magic: v });
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        show();
    }, { label: 'Что увидел мастер', hide: true, key: 'detect' }));
    box.append(wrap);
}
const buyable = (it, rec) => !it.hid && !(rec === null || rec === void 0 ? void 0 : rec.magic) && !!costCopper(rec === null || rec === void 0 ? void 0 : rec.cost);
function pricePart(box, { ctx, it, rec, uid }) {
    var _a;
    const sp = sellPrice(ctx.rules, it);
    box.append(pickRow(buyable(it, rec) ? 'Продать или купить ещё' : 'Цена и продажа', sp.cp === undefined ? 'цену назовёт мастер' : `${cpWords(sp.cp)}${((_a = it.n) !== null && _a !== void 0 ? _a : 1) > 1 ? ' за штуку' : ''}`, () => priceSheet(ctx, uid), { go: true, cls: 'it-price' }));
}
function priceSheet(ctx, uid, said) {
    var _a, _b;
    const it = (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).find((x) => x.uid === uid);
    if (!it) {
        ctx.drawer.hide();
        return;
    }
    const rec = it.id !== undefined ? ctx.rules.items.get(it.id) : undefined;
    const sp = sellPrice(ctx.rules, it);
    const n = (_b = it.n) !== null && _b !== void 0 ? _b : 1, each = n > 1 ? ' за штуку' : '';
    const show = (t) => priceSheet(ctx, uid, t);
    ctx.drawer.show({
        title: 'Цена и продажа', stay: { 'item.n': LEAVE, 'money.add': LEAVE }, sub: nameOf(ctx, it) + (n > 1 ? ` · ${num(n)} шт.` : ''),
        body: (box) => {
            var _a;
            const out = el('p', 'drawer-foot bg-out', said || '');
            if (sp.why === 'ask')
                say(box, 'Сколько за неё дадут, скажет мастер или торговец. Впишите цену за штуку в золотых.');
            else if (sp.why === 'price')
                say(box, `Мастер назвал цену: ${cpWords(sp.cp)}${each}.`);
            else if (sp.why === 'full')
                say(box, `Камни, украшения, искусство и товары продаются за полную цену: ${cpWords(sp.cp)}${each}.`);
            else
                say(box, `Снаряжение продаётся за половину цены: ${cpWords(sp.cp)}${each}. Если торговец даёт другую цену, впишите её.`);
            const hint = !it.hid && it.price === undefined ? priceHint(rec) : undefined;
            if (hint)
                say(box, `Ориентир по книге мастера: ${hint.to === null ? `от ${num(hint.from)} зм` : `${num(hint.from)}–${num(hint.to)} зм`}${hint.half ? ' (расходуемая вещь стоит вдвое меньше обычной)' : ''}. Это не цена: последнее слово за мастером.`);
            const row = el('div', 'bg-price ctl-row');
            const gp = textField({ hint: 'Цена, зм', label: 'Цена за штуку в золотых', num: { step: 0.01 }, cls: 'bg-price-in', ...(it.price !== undefined ? { value: String(it.price) } : {}) });
            row.append(gp, softBtn('Записать цену', () => {
                const v = gp.value.trim() === '' ? undefined : Number(gp.value.replace(',', '.'));
                const r = ctx.play({ t: 'item.price', uid, ...(v === undefined ? {} : { gp: v }) });
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                ctx.redraw();
                show('Цена записана.');
            }));
            box.append(row);
            const acts = el('div', 'bg-sell');
            if (sp.cp !== undefined) {
                const sell = (k, label, make) => {
                    const b = make(label, () => sureAsk(b, {
                        title: `Продать за ${cpWords(sp.cp * k)}?`, sub: nameOf(ctx, it) + (n > 1 ? ` · ${num(k)} шт.` : ''), text: 'Деньги лягут в ваш кошелёк.', yes: 'Продать', no: 'Не продавать',
                        run: () => {
                            const r = ctx.play({ t: 'item.sell', uid, n: k });
                            if (r.no) {
                                out.textContent = r.no.n;
                                return;
                            }
                            ctx.redraw();
                            if (k < n)
                                show(`Продано за ${cpWords(sp.cp * k)}.`);
                            else
                                ctx.drawer.hide();
                        },
                    }));
                    acts.append(b);
                };
                if (n > 1)
                    sell(1, `Продать одну за ${cpWords(sp.cp)}`, softBtn);
                sell(n, n > 1 ? `Продать все ${num(n)} за ${cpWords(sp.cp * n)}` : `Продать за ${cpWords(sp.cp)}`, deedBtn);
            }
            if (buyable(it, rec)) {
                const cost = costCopper(rec.cost), pack = rec.qty > 1 ? rec.qty : 1;
                const plan = payPlan(((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.money) || {}, cost);
                const buy = softBtn(`Купить ещё ${pack > 1 ? num(pack) : 'одну'} за ${costWords(rec.cost)}`, () => {
                    if (!plan || ctx.play({ t: 'money.add', ...plan }).no)
                        return;
                    ctx.play({ t: 'item.n', uid, n: n + pack });
                    ctx.redraw();
                    show(`Куплено за ${costWords(rec.cost)}.`);
                }, 'bg-buy');
                buy.disabled = !plan;
                acts.append(buy);
                if (!plan)
                    out.textContent || (out.textContent = 'Чтобы купить ещё, денег не хватает.');
            }
            actsOf(box).append(acts, out);
        },
    });
}
export const normFind = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[’'`]/g, '');
export const COLLATOR = new Intl.Collator('ru');
const wholeName = (s) => normFind(s).replace(/[«»„“”"]/g, '"').replace(/[‐‑–—]/g, '-').replace(/\s+/g, ' ').trim();
const NAMES = new WeakMap();
export function findExact(items, q) {
    let names = NAMES.get(items);
    if (!names) {
        names = new Map();
        for (const r of offered(items))
            if (r.en && !names.has(wholeName(r.en)))
                names.set(wholeName(r.en), r);
        for (const r of offered(items))
            names.set(wholeName(r.n), r);
        NAMES.set(items, names);
    }
    return names.get(wholeName(q));
}
function wareTile(ctx, r, onTap) {
    var _a;
    const t = tileEl(tileOf(ctx, { kind: 'ware', rec: r }), onTap, { cls: 'bg-pick-r', ...(((_a = r.magic) === null || _a === void 0 ? void 0 : _a.attune) ? { note: 'настройка' } : {}) });
    t.dataset.id = r.id;
    return t;
}
function exactFinder(ctx, place, onPick) {
    const wrap = el('div', 'fx');
    const { el: look, inp } = findBox('Название вещи целиком', () => { }, { max: 120, cls: 'bg-find' });
    inp.type = 'text';
    inp.setAttribute('autocorrect', 'off');
    inp.spellcheck = false;
    const spot = markPlace(el('div', 'fx-spot ft-new'), place);
    const words = el('p', 'fx-words', 'Вещь появится здесь, когда название совпадёт полностью.');
    const steps = el('ol', 'fx-steps');
    steps.append(el('li', '', 'Попросите мастера сказать точное название вещи из книги, слово в слово.'), el('li', '', 'Впишите его сюда целиком, буква в букву.'));
    const forDm = el('p', 'fx-dm');
    forDm.append(el('b', '', 'Мастеру: '), 'приложение узнаёт вещь только по названию из книги, со всеми словами, запятыми и скобками. Например: «Верёвка, шёлковая (50 футов)». Если по-русски не сходится, назовите вещь по-английски.');
    let now;
    const draw = () => {
        const rec = findExact(ctx.rules.items, inp.value);
        if (rec === now && spot.childNodes.length)
            return;
        now = rec;
        if (!rec) {
            spot.replaceChildren(words);
            return;
        }
        const t = wareTile(ctx, rec, () => onPick(rec));
        spot.replaceChildren(t);
        requestAnimationFrame(() => { if (t.isConnected)
            wholeWords(spot); });
    };
    inp.addEventListener('input', draw);
    draw();
    wrap.append(steps, look, spot, forDm);
    return { el: wrap, inp };
}
export function addSheet(ctx) {
    ctx.drawer.show({
        title: 'Добавить вещь',
        body: (box) => {
            const find = exactFinder(ctx, 'bag.found', (rec) => pickSheet(ctx, rec));
            const own = el('div', 'bg-own bg-own-add');
            own.append(partHead('Вещи нет в книге'), el('p', 'fx-own', 'Её придумали вы или мастер? Назовите и опишите её сами, искать не нужно.'));
            const mine = wayTile('Своя вещь', 'назову и опишу', () => ownSheet(ctx, find.inp.value.trim()));
            const secret = wayTile('Неизученная', 'что это, пока неясно', () => ownSheet(ctx, find.inp.value.trim(), true));
            const two = tray('bag.find.way', [mine, secret]);
            two.classList.add('fx-two');
            settle(two);
            own.append(two);
            box.append(find.el, own);
        },
    });
}
function ownSheet(ctx, name, hid = false) {
    ctx.drawer.push({
        title: hid ? 'Неизученная находка' : 'Своя вещь',
        body: (box) => {
            var _a, _b, _c;
            const form = el('div', 'tk-form rp-form');
            const ni = textField({ name: 'n', max: 120, hint: hid ? 'Кольцо из шкатулки' : 'Серебряные иглы' });
            const ta = textArea({ name: 'note', max: 2000, hint: hid ? 'Тусклый камень, внутри надпись' : 'Что это, как выглядит, что умеет' });
            const field = (n, f) => { const l = el('label', 'tk-field'); l.append(el('span', 'tk-field-n', n), f); return l; };
            form.append(field('Название', ni), field(hid ? 'Как выглядит (можно не писать)' : 'Описание (можно не писать)', ta));
            const key = hid ? 'item.hid' : 'item.own';
            if (name && ((_b = (_a = ctx.ui.drafts) === null || _a === void 0 ? void 0 : _a[key]) === null || _b === void 0 ? void 0 : _b.n) !== name)
                (_c = ctx.ui.drafts) === null || _c === void 0 ? true : delete _c[key];
            const draft = keepDraft(ctx, key, form, { n: name, note: '' }, () => ({ n: ni.value, note: ta.value }), (d) => { ni.value = d.n; ta.value = d.note; });
            let n = 1;
            const count = el('div');
            const paint = () => {
                const by = (d) => stepBtn(d, () => { n += d; paint(); }, { off: n + d < 1, say: d < 0 ? 'Меньше' : 'Больше' });
                count.replaceChildren(stepLine('Сколько штук', [by(-1), by(1)], num(n), 'bg-count'));
            };
            paint();
            const out = el('p', 'drawer-foot');
            const put = deedBtn('Положить в сумку', () => {
                const nm = ni.value.trim();
                if (!nm) {
                    out.textContent = 'Напишите название.';
                    ni.focus();
                    return;
                }
                const r = ctx.play({ t: 'item.add', name: nm, ...(ta.value.trim() ? { note: ta.value.trim() } : {}), ...(n > 1 ? { n } : {}), ...(hid ? { hid: true } : {}) });
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                draft.drop();
                ctx.redraw();
            });
            ni.addEventListener('input', () => { out.textContent = ''; });
            form.append(count);
            box.append(form, put, out);
        },
    });
}
function pickSheet(ctx, rec, baseId) {
    if (rec.base && baseId === undefined)
        return baseSheet(ctx, rec);
    const n = rec.qty > 1 ? rec.qty : 1;
    const extra = baseId !== undefined ? { base: baseId } : {};
    ctx.drawer.push({
        title: rec.n,
        sub: CAT_WORDS[rec.cat] || '',
        body: (box) => {
            var _a, _b;
            box.append(facts(ctx, { id: rec.id, n: n > 1 ? n : undefined, ...extra }, rec));
            if (rec.cat === 'focus')
                say(box, FOCUS_WORDS[rec.focus] || '');
            textBlock(box, {}, rec, meanOf(ctx, extra, rec));
            const out = el('p', 'drawer-foot bg-out');
            const put = softBtn(n > 1 ? `Положить в сумку (${n} ${plural(n, 'штука', 'штуки', 'штук')})` : 'Положить в сумку', () => {
                const r = ctx.play({ t: 'item.add', id: rec.id, ...extra, ...(n > 1 ? { n } : {}) });
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                ctx.redraw();
                out.textContent = `${rec.n}: в сумке.`;
            });
            const cost = costCopper(rec.cost);
            const plan = cost ? payPlan(((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.money) || {}, cost) : null;
            const buy = deedBtn(`Купить за ${costWords(rec.cost)}`, () => {
                var _a;
                if (!plan)
                    return;
                if (ctx.play({ t: 'money.add', ...plan }).no)
                    return;
                ctx.play({ t: 'item.add', id: rec.id, ...extra, ...(n > 1 ? { n } : {}) });
                ctx.redraw();
                out.textContent = `${rec.n}: куплено, в сумке.`;
                buy.disabled = !payPlan(((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.money) || {}, cost);
            });
            const top = actsOf(box);
            if (cost) {
                buy.disabled = !plan;
                top.append(buy);
            }
            top.append(put);
            if (cost && !plan)
                top.append(el('p', 'drawer-foot', `Денег на это нет: в кошельке ${num(inCopper((_b = ctx.hero.bag) === null || _b === void 0 ? void 0 : _b.money) / 100)} в золоте. Если вещь у вас уже есть, нажмите «Положить в сумку».`));
            top.append(out);
        },
    });
}
function baseSheet(ctx, rec) {
    const all = (offered(ctx.rules.items));
    const of = rec.base.of ? rec.base.of.map((id) => ctx.rules.items.get(id)).filter(Boolean)
        : all.filter((b) => !b.magic && b.cat === rec.base.cat);
    if (of.length === 1)
        return pickSheet(ctx, rec, of[0].id);
    ctx.drawer.push({
        title: rec.n,
        sub: 'из чего она?',
        body: (box) => {
            say(box, `Это волшебная вещь поверх обычной: ${{ weapon: 'выберите оружие', armor: 'выберите доспех', shield: 'это щит', ammo: 'выберите боеприпасы', focus: 'выберите фокусировку' }[(rec.base.cat)] || 'выберите основу'}.`);
            of.sort((a, c) => a.n.localeCompare(c.n, 'ru'));
            box.append(pickList('bag.base', of.map((b) => ({ el: wareTile(ctx, b, () => pickSheet(ctx, rec, b.id)), n: b.n })), { findCls: 'bg-find' }));
        },
    });
}
