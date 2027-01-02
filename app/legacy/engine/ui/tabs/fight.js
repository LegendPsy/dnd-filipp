// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/fight.js
import { pane } from '../live/glass.js';
import { moreMark } from '../leave.js';
import { tellOf, twoWords } from '../tell.js';
import { liftText } from '../lifts.js';
import { markedBy, moveCost } from '../../core/foes.js';
import { OTHER } from '../../core/foes.js';
import { VESSEL } from '../../core/vessel.js';
import { actGroup, BAR_POOLS } from '../../core/places.js';
import { ammoBack, ammoLack } from '../../core/ammo.js';
import { attackCls, entryOf, shotCls, shotVia, spellRow } from '../../core/whose.js';
import { cellKind } from '../../core/slots.js';
import { grabSave } from '../../core/grab.js';
import { bodyBasic } from '../../core/forms.js';
import { clsFact, clsOf, ownSp, whoseRow } from '../whose.js';
import { flagFor, flagMark, markOf, marksNow } from '../foe-mark.js';
import { handsSheet } from './hands.js';
import { vesselSheet, inVessel } from './vessel.js';
import { markSheet, markSwitch } from './mark.js';
import { psiBars, elementField, powerCard } from './power.js';
import { soulBars, soulOpen } from './souls.js';
import { astralBars, astralOpen } from './astral.js';
import { ownBars, ownOpen } from './own.js';
import { storeSheet } from './store-item.js';
import { gunSay } from './cannon.js';
import { isStoreRes, storeFrom, storeOnly, shadeName } from '../own.js';
import { surgeNext, surgeWaits } from './wild-surge.js';
import { atkName } from '../astral.js';
import { raysNew } from './rays.js';
import { rollMeaning } from '../roll-meaning.js';
import { helpWindow, barHelp } from './help.js';
import { explainTap } from '../roll-explain.js';
import { remind, sayLine, ofAttack, ofSpell } from '../remind.js';
import { says } from '../../core/says.js';
import { DAMAGE, CONDITIONS, SKILLS, COMMANDS, CREATURE_TYPES, GIFTS, ABILITIES, TRIGGERS } from '../../format/dict.js';
import { onMeSpells, onMeNote, onMeEff } from '../../core/onme.js';
import { condsText, quickOff, offOpen, nextBlow } from '../../core/when.js';
import { costNow, itemCast } from '../../core/ready.js';
import { beadAct, twoBy, withOf } from '../../core/actions.js';
import { onEdge, onOne } from '../../core/ctx.js';
import { fitsRoll } from '../../core/mods.js';
import { ONME_GROUPS, ONME_ICON, onMeShort, onMeGroup, onMeLayout } from '../onme-groups.js';
import { offers, selfCare, fixOf, AFTER_ROLL, slotTo, zoneWhen } from '../../core/offers.js';
import { thingName } from '../../core/spend.js';
import { missEnds, onlyFromAttack, withDamage } from '../../core/life.js';
import { attackItems, afterItems, inspItems, slotSwitch } from '../tray-boost.js';
import { apply } from '../../core/apply.js';
import { secondWhy as secondWhyCore, surpOpen } from '../../core/time.js';
import { anchorNext, forgetTap } from '../cards.js';
import { surgeTurn, surgeCard, tameBtn, SURGE_ACT, TAME_ACT } from '../surge.js';
import { surgeTable } from '../surge-result.js';
import { GO_SAME } from '../../core/go.js';
import { slotsSheet } from '../fix.js';
import { textsOf } from '../texts.js';
import { basicAct, basicActs, basicRoll } from '../../format/basic.js';
import { afterTexts } from '../../../texts/ru/spells/after.js';
import { saidIn } from '../eff-words.js';
import { signed, plural, roman, minsWords, spellFacts, spellTime, span, SPAN_WORDS } from '../words.js';
import { PROPS, TEXT_ROOM, dice } from './bag.js';
import { throwOrUse, throwCard } from '../throw-card.js';
import { el, btn, useBtn, say, sayMarked, modeRow, rerollOffer, soft, warnNote, scrollNear } from './parts.js';
import { castFlow, castWords, spellCost, spendMarkOf, itemSpellFacts } from './charges.js';
import { formNow, creatureChooser, creatureSheet, enterSheet, leaveSheet, multiCap } from '../form.js';
import { compAsk, numAsk, slotsAsk, isLongNum, wordsAsk, isLongWords, pickSay } from '../asks.js';
import { modeSwitch, manySwitch, modeShow } from '../modes.js';
import { dressFacts } from '../cards.js';
import { tipRow } from '../tips.js';
import { nowSheet } from '../now.js';
import { prepSheet } from '../prep.js';
import { heroRow, footBtn } from '../foot.js';
import { actRef, nameNode, wordLink, onName, srcLinks, srcRef, hasDesc, originBox, actOrigin } from '../desc.js';
import { icon, lineIcon } from '../icons.js';
import { resKind, resLook, resClass, costPips, resPipsEl, slotGems, slotWords, leftOf, backWords, timesWords, backShort } from '../res.js';
import { concSign, linkDesc } from '../marks.js';
import { castWays } from '../../core/gather.js';
import { longCast, ritualMins } from '../../core/ritual.js';
import { inspReroll } from '../../core/derive.js';
import { hpIn } from '../../core/forms.js';
import { raceGlyph } from '../race-signs.js';
import { classGlyph } from '../class-signs.js';
import { mainClass } from '../hero-words.js';
import { actsOf } from '../drawer.js';
import { startBtn, deedBtn, softBtn, moreBtn } from '../kit.js';
import { settle, setPicked, tray, dmgPicks } from '../picks.js';
import { notice } from '../ask-box.js';
import { shortStock } from '../../../texts/ru/short-names.js';
import { fightPlaces, fightAttacks, turnCost, actWays, attackCost, atkLeft, heldWeapon, grantOk } from '../../core/places.js';
import { fillPlace, needRows, fitPlaces, hintAlts, fitHints, wholeWords } from '../place.js';
import { COST_WORDS, RITUAL_WAIT, dmgWord, turnState, costOpen, costSign, spellLack, spellGist, castLvl, actN, ofCls, actHint, tile, tileOf, tileEl, isAuto, autoMark, marksOf, raceSign, actTile, basicLive, signTile, freeTile, wayTile, allDmg, resWords, usesPact } from '../tile.js';
import { numTile, rollRow, totalLine, addFact, factBox } from '../nums.js';
import { partHead } from '../heads.js';
import { findBox, numField, textField } from '../fields.js';
export { numField } from '../fields.js';
import { pickRow, rowList, workRow } from '../rows.js';
import { deathPips, zeroState } from './top.js';
import { askRage, furySay, rageOpen } from './rage.js';
import { echoOpen } from './echo.js';
import { wardOpen, wardRows, wardUp } from './ward.js';
import { drakeOpen } from './drake.js';
import { sumPick } from './summon2.js';
import { strikeInto, strikeWays } from './strike.js';
import { wide, wideCols, byScreen, byMouse } from '../wide-mode.js';
export { COST_WORDS, dmgWord, costOpen, costSign, spellLack, spellGist, isAuto, autoMark } from '../tile.js';
const dd = (d) => dice(d);
const plusD = (d) => (String(d).startsWith('-') ? `− ${dd(String(d).slice(1))}` : `+ ${dd(d)}`);
export const AB_SAVE = { str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' };
export function mountFight(pane, ctx) {
    var _a;
    const box = el('div', 'fight ft-new');
    if (formNow(ctx))
        box.classList.add('is-form');
    pane.append(box);
    const main = el('div', 'ft-main');
    main.append(topRow(ctx));
    const due = concDueRow(ctx);
    if (due)
        main.append(due);
    const down = downRow(ctx);
    if (down) {
        main.append(down);
        if (!((_a = ctx.sheet.flags) === null || _a === void 0 ? void 0 : _a.zeroAwake))
            box.classList.add('is-down');
    }
    const side = el('div', 'ft-side ft-fields');
    const f = fieldsOf(ctx);
    const bar = slotBar(ctx);
    side.append(...(bar ? [bar] : []), f.action.field, f.pair, ...(f.cls ? [f.cls.field] : []));
    box.append(main, side, heroRow(ctx));
    fitFields(side, f, ctx.ui);
}
function topRow(ctx) {
    const row = el('div', 'ft-top3');
    row.append(actsBtn(ctx), turnKey(ctx), nowKey(ctx));
    return row;
}
function nowKey(ctx) {
    const fury = furySay(ctx);
    const now = fury ? null : nowTile(ctx);
    if (now)
        return now;
    const b = btn(`tile ft-now${fury ? '' : ' is-empty'}`, () => nowSheet(ctx));
    b.append(el('span', 'ft-now-v', fury || 'Ничего не действует'));
    return b;
}
export function turnKey(ctx) {
    const ts = turnState(ctx);
    if (ts)
        return turnCoin(ctx, ts, ctx.ui.coins || (ctx.ui.coins = {}));
    return startBtn(() => toggleFight(ctx));
}
function downRow(ctx) {
    var _a, _b, _c, _d;
    if (((_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.form) === null || _b === void 0 ? void 0 : _b.hp) || ((_d = (_c = ctx.sheet.hp) === null || _c === void 0 ? void 0 : _c.cur) !== null && _d !== void 0 ? _d : 1) > 0)
        return null;
    const d = ctx.sheet.death || { ok: 0, fail: 0 };
    const z = zeroState(ctx.sheet);
    const [t, sub] = z === 'dead'
        ? ['Герой погиб', 'Ошибка — нажмите «Отменить» на портрете']
        : z === 'stable'
            ? ['0 хитов · вы стабильны', 'Бросать не нужно: очнётесь, когда вылечат, или через 1к4 часа']
            : z === 'awake' ? ['0 хитов · Ярость держит вас на ногах', 'Вы действуете, но в свой ход бросаете спасбросок от смерти. Нажмите, чтобы бросить']
                : ['0 хитов · вы без сознания', 'В свой ход только спасбросок от смерти. Нажмите, чтобы бросить'];
    return strip(t, sub, deathPips(d), () => hpSheet(ctx, 'death'));
}
function strip(t, sub, sign, go) {
    const b = btn('ft-down', go);
    const tx = el('span', 'ft-down-tx');
    tx.append(el('b', 'ft-down-t', t), el('span', 'ft-down-h', sub));
    b.append(tx, sign);
    return b;
}
function concDueRow(ctx, then) {
    var _a, _b;
    const due = ((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.concDue) || [];
    if (!due.length || !((_b = ctx.hero.state) === null || _b === void 0 ? void 0 : _b.conc))
        return null;
    const sub = `Сл ${due[0]}${due.length > 1 ? `, потом ещё ${due.length - 1}` : ''}. Нажмите, чтобы бросить`;
    const go = () => {
        const done = (r) => { ctx.redraw(); then === null || then === void 0 ? void 0 : then(r); };
        done(ctx.play({ t: 'conc.check', due: true }, done));
    };
    return strip('Бросьте спасбросок концентрации', sub, concRings(), go);
}
export function concWords(ctx, c) {
    var _a;
    const e = logOf(ctx, c.roll);
    return `Концентрация ${(e ? e.ok : c.ok) ? 'удержана' : 'прервана'} (спасбросок ${(_a = e === null || e === void 0 ? void 0 : e.total) !== null && _a !== void 0 ? _a : ''}, нужно ${c.dc}).`;
}
const FIELD_WORDS = { action: 'Действием', bonus: 'Бонусным действием', reaction: 'Реакцией', cls: 'Класс и раса' };
function fieldsOf(ctx) {
    const P = fightPlaces(ctx.hero, ctx.sheet, ctx.rules);
    const item = (r) => {
        var _a;
        if (r.kind === 'atk') {
            const a = r.a;
            const n = atkName(ctx, a);
            const ref = a.kind === 'spell' ? `spell:${a.with}` : a.kind === 'weapon' ? `item:${a.with}` : a.kind === 'act' && ctx.rules.acts.get(a.with) ? actRef(ctx, ctx.rules.acts.get(a.with).a) : undefined;
            return { key: r.key, cost: r.cost, rank: r.rank, n, ref, ...(a.kind === 'spell' ? { lvl: (_a = ctx.rules.spells.get(a.with)) === null || _a === void 0 ? void 0 : _a.lvl } : {}), make: () => atkCard(ctx, a) };
        }
        if (r.kind === 'spell')
            return { key: r.key, cost: r.cost, rank: r.rank, n: r.rec.n, ref: `spell:${r.rec.id}`, lvl: r.rec.lvl, make: () => moreCard(ctx, { kind: 'spell', rec: r.rec, sp: r.sp, cost: r.cost }) };
        if (r.kind === 'basic')
            return { key: r.key, cost: r.cost, rank: r.rank, n: 'Провоцированная атака', ref: 'basic:opportunity', make: () => oppCard(ctx) };
        return { key: r.key, cost: r.cost, rank: r.rank, n: actN(r.act), g: r.g, ref: actRef(ctx, r.act), make: () => (r.place === 'fight.class' ? clsChip(ctx, r.act) : moreCard(ctx, { kind: 'act', act: r.act, cost: r.cost })) };
    };
    const more = (l) => {
        if (!wide() || l.picked)
            return l.items;
        const out = [...l.items, ...l.all.filter((x) => !l.items.some((y) => y.key === x.key))];
        return wide() === 'desk' ? out.sort((x, y) => Number(y.kind === 'atk') - Number(x.kind === 'atk')) : out;
    };
    const list = (l) => ({ id: l.id, all: l.all.map(item), items: more(l).map(item), picked: l.picked, mine: ctx.sheet.look ? !!l.mine : l.picked });
    const acts = P.cls.all.map((r) => r.act);
    const ts = turnState(ctx);
    const prev = ctx.ui.coins || (ctx.ui.coins = {});
    const mk = (k) => costField(ctx, k, list(P[k]), ts, prev);
    const action = mk('action'), bonus = mk('bonus'), reaction = mk('reaction');
    const body = formNow(ctx);
    const cap = body && multiCap(body.multis, (id) => { var _a, _b; return (_b = (((_a = ctx.rules.creatures.get(body.id)) === null || _a === void 0 ? void 0 : _a.actions) || []).find((a) => a.id === id)) === null || _b === void 0 ? void 0 : _b.n; }, body.multiNotes);
    if (cap)
        action.field.insertBefore(cap, action.grid);
    const shared = !wide() && bonus.items.length <= 1 && reaction.items.length <= 1;
    const pair = el('div', shared ? 'ft-pair is-shared' : 'ft-pair');
    pair.append(bonus.field, reaction.field);
    if (shared) {
        bonus.cols = 1;
        reaction.cols = 1;
    }
    const cls = clsBlock(ctx, list(P.cls), P.pools, P.elements);
    for (const x of [bonus, reaction]) {
        if (x.items.length)
            continue;
        const there = acts.filter((a) => a.cost === x.kind).map(actN);
        x.empty = there.length ? `${x.kind === 'bonus' ? 'Бонусные' : 'Реакции'} — в умениях ниже` : x.kind === 'bonus' ? 'Бонусных действий нет' : 'Реакций нет';
    }
    return { action, bonus, reaction, pair, shared, cls };
}
export function fightItems(ctx) {
    const f = fieldsOf(ctx);
    return [f.action, f.bonus, f.reaction, f.cls].flatMap((x) => (x === null || x === void 0 ? void 0 : x.all) || []);
}
function fieldCoin(ctx, k, back, prev) {
    const g = coin(prev, k, back, () => pickSheet(ctx, k), costSign(k), costSign(k));
    g.classList.add('ft-fcoin');
    g.setAttribute('aria-label', `${FIELD_WORDS[k]}: ${back ? 'потрачено' : 'есть'}. Нажмите — выбрать, что держать на «Бое»`);
    return g;
}
function costField(ctx, k, l, ts, prev) {
    const field = el('section', `ft-field is-${k}`);
    field.dataset.field = k;
    const back = !!ts && !ts[k];
    const grid = el('div', 'ft-grid');
    field.append(fieldCoin(ctx, k, back, prev), grid);
    field.dataset.place = l.id;
    if (!l.items.length)
        field.classList.add('is-empty');
    return { id: l.id, field, grid, cols: 2, kind: k, items: l.items, all: l.all, picked: l.picked, mine: l.mine, empty: k === 'action' ? 'Атак нет: возьмите оружие на «Экипировке».' : 'нет' };
}
function pickSheet(ctx, k, note, want, fav = false) {
    var _a, _b, _c, _d;
    const f = fieldsOf(ctx);
    const fld = k === 'cls' ? f.cls : (f)[k];
    if (!fld)
        return;
    const shown = Math.min(fld.items.length, (_b = (_a = ctx.ui.shown) === null || _a === void 0 ? void 0 : _a[k]) !== null && _b !== void 0 ? _b : fld.items.length);
    const on = fld.items.slice(0, shown).map((x) => x.key);
    const lost = fld.picked ? fld.items.slice(shown) : [];
    if (!note && !want && lost.length) {
        note = `${lost.map((x) => `«${x.n}»`).join(', ')} не ${lost.length > 1 ? 'помещаются' : 'помещается'} на «Бое». Нажмите на плитку в поле, и «${lost[0].n}» встанет на её место.`;
        want = lost[0].key;
    }
    const byKey = new Map(fld.all.map((x) => [x.key, x]));
    const wantIt = want ? byKey.get(want) : undefined;
    const pool = fld.all.filter((x) => !on.includes(x.key)).sort((x, y) => { var _a, _b; return ((_a = x.lvl) !== null && _a !== void 0 ? _a : 99) - ((_b = y.lvl) !== null && _b !== void 0 ? _b : 99); });
    const slots = Math.max(1, Math.min(fld.all.length, Math.max(on.length, (_d = (_c = ctx.ui.room) === null || _c === void 0 ? void 0 : _c[k]) !== null && _d !== void 0 ? _d : 0)));
    const full = pool.length > 0 && on.length >= slots;
    const save = (list, add = undefined) => {
        var _a;
        const r = ctx.play(list ? { t: 'fight.pick', field: k, list } : { t: 'fight.pick', field: k });
        if (r.no) {
            pickSheet(ctx, k, r.no.n);
            return;
        }
        ctx.redraw();
        const now = (_a = ctx.ui.shown) === null || _a === void 0 ? void 0 : _a[k];
        if (list && add && now !== undefined && list.length > now) {
            if (r.step)
                ctx.play({ t: 'undo' });
            ctx.redraw();
            pickSheet(ctx, k, `На «Бое» здесь видно только ${now}. Нажмите на плитку в поле, и «${add.n}» встанет на её место.`, add.key);
            return;
        }
        pickSheet(ctx, k);
    };
    const placeAt = (key, i) => {
        const list = [...on];
        const from = list.indexOf(key);
        if (i >= list.length) {
            if (from >= 0)
                list.splice(from, 1);
            list.push(key);
        }
        else if (from >= 0) {
            [list[from], list[i]] = [list[i], list[from]];
        }
        else
            list[i] = key;
        save(list, from >= 0 ? undefined : byKey.get(key));
    };
    const remove = (key) => save(on.filter((y) => y !== key));
    const about = (x) => {
        const isOn = on.includes(x.key);
        ctx.drawer.extra((acts) => acts.prepend(isOn
            ? softBtn('Убрать с «Боя»', () => { ctx.drawer.back(); remove(x.key); }, 'ft-pick-out')
            : softBtn('Сделать избранным', () => { ctx.drawer.back(); pickSheet(ctx, k, undefined, x.key, true); }, 'ft-pick-out')));
        x.make().click();
    };
    ctx.drawer.show({
        title: `${FIELD_WORDS[k]} на «Бое»`, sub: `на «Бое» ${on.length} из ${fld.all.length}${ctx.sheet.look ? ` · набор облика «${ctx.sheet.look.n}»` : ''}`,
        body: (box) => {
            box.classList.add('ft-pick');
            if (wantIt && fav) {
                const ask = el('div', 'ft-pick-ask');
                ask.append(el('span', '', `Нажмите на плитку в поле: её место займёт «${wantIt.n}».`));
                const no = softBtn('Отмена', () => pickSheet(ctx, k));
                ask.append(no);
                box.append(ask);
            }
            else if (note)
                box.append(warnNote(note));
            else
                box.append(el('p', 'drawer-foot', `Нажмите на плитку — описание. Удержите и перетащите — поставить на нужное место.${full ? ` Все места заняты: на этом экране сюда ${plural(slots, 'помещается', 'помещаются', 'помещается')} ${slots}. Новую плитку положите на ту, которую она заменит.` : ''}`));
            const field = el('section', k === 'cls' ? 'ft-field is-cls ft-pick-field' : `ft-field is-${k} ft-pick-field`);
            const src = document.querySelector(k === 'cls' ? '.fight .ft-cls .ft-cls-mark' : `.fight .ft-field[data-field="${k}"] .ft-fcoin`);
            if (src) {
                const mark = el('span', src.className + ' ft-pick-mark');
                for (const [k2, v] of Object.entries((src).dataset))
                    mark.dataset[k2] = v || '';
                mark.append(...src.cloneNode(true).childNodes);
                mark.setAttribute('aria-hidden', 'true');
                field.append(mark);
            }
            const grid = el('div', 'ft-grid ft-pick-slots');
            const cells = [];
            const cell = (x, i) => {
                const c = el('div', 'ft-pick-cell');
                c.dataset.slot = String(i);
                if (x) {
                    c.dataset.key = x.key;
                    const card = x.make();
                    card.tabIndex = -1;
                    c.append(card);
                    c.setAttribute('role', 'button');
                    c.tabIndex = 0;
                    c.setAttribute('aria-label', `${x.n}: место ${i + 1}. Нажмите — описание, удержите — переставить`);
                }
                else {
                    c.classList.add('is-free');
                    const free = freeTile('Свободно', wantIt ? 'поставить сюда' : 'перетащите плитку', null);
                    c.append(free);
                    c.setAttribute('aria-label', `Место ${i + 1}: свободно`);
                }
                if (wantIt) {
                    c.classList.add('is-jiggle');
                    c.style.setProperty('--wg-d', `${(-Math.random() * 0.3).toFixed(3)}s`);
                    c.style.setProperty('--wg-t', `${(0.24 + (i % 3) * 0.025 + Math.random() * 0.02).toFixed(3)}s`);
                }
                cells.push(c);
                return c;
            };
            for (let i = 0; i < slots; i++)
                grid.append(cell(byKey.get(on[i]), i));
            field.append(grid);
            const wrap = (inner) => { const w = el('div', 'fight ft-new ft-pick-wrap'); const fs = el('div', 'ft-fields'); fs.append(inner); w.append(fs); return w; };
            box.append(wrap(field));
            const scroll = el('div', 'ft-pick-scroll');
            scroll.append(el('h3', 'ft-h3', pool.length ? 'Можно поставить' : 'Всё уже на «Бое»'));
            const list = el('div', 'ft-grid ft-pick-pool');
            for (const x of pool) {
                const c = el('div', `ft-pick-cell${wantIt && x.key === want ? ' is-want' : ''}`);
                c.dataset.key = x.key;
                const card = x.make();
                card.tabIndex = -1;
                c.append(card);
                c.setAttribute('role', 'button');
                c.tabIndex = 0;
                c.setAttribute('aria-label', `${x.n}. Нажмите — описание, удержите — перетащить в поле`);
                list.append(c);
            }
            scroll.append(wrap(list));
            if (fld.mine) {
                const reset = softBtn('Само: заполнять по порядку', () => save(undefined));
                scroll.append(reset);
            }
            box.append(scroll);
            const tap = (c) => {
                const key = c.dataset.key;
                if (wantIt && c.dataset.slot !== undefined) {
                    placeAt(wantIt.key, Number(c.dataset.slot));
                    return;
                }
                const x = key ? byKey.get(key) : undefined;
                if (x)
                    about(x);
            };
            dragCells(box, field, list, tap, (key, slot) => {
                if (slot === undefined) {
                    if (on.includes(key))
                        remove(key);
                    else
                        pickSheet(ctx, k);
                    return;
                }
                placeAt(key, slot);
            });
            requestAnimationFrame(() => { wholeWords(grid); wholeWords(list); });
        },
    });
}
const DRAG_HOLD = 300;
const DRAG_SLOP = 8;
function dragCells(box, field, list, tap, drop) {
    let press = null;
    let drag = null;
    let eat = false;
    const cellAt = (t) => (t instanceof Element ? t.closest('.ft-pick-cell') : null);
    const target = (x, y) => {
        const h = document.elementFromPoint(x, y);
        if (!h)
            return null;
        const c = (h.closest('.ft-pick-slots .ft-pick-cell'));
        if (c && field.contains(c))
            return c.classList.contains('is-free') ? (field.querySelector('.ft-pick-cell.is-free')) : c;
        if (list.contains(h) || (box.contains(h) && !field.contains(h) && y > field.getBoundingClientRect().bottom))
            return list;
        return null;
    };
    const lift = () => {
        if (!press)
            return;
        const { c, x0, y0 } = press;
        const key = c.dataset.key;
        press = null;
        if (!key)
            return;
        const r = c.getBoundingClientRect();
        const ghost = el('div', 'fight ft-new ft-pick-ghost');
        const copy = (c.cloneNode(true));
        copy.classList.remove('is-jiggle', 'is-press', 'is-want');
        ghost.append(copy);
        ghost.style.width = `${r.width}px`;
        ghost.style.height = `${r.height}px`;
        ghost.style.left = `${r.left}px`;
        ghost.style.top = `${r.top}px`;
        (box.closest('.sheet') || document.body).append(ghost);
        c.classList.add('is-src');
        box.classList.add('is-dragging');
        drag = { c, ghost, dx: 0, dy: 0, over: null };
        eat = true;
        move(x0, y0, x0, y0);
    };
    const move = (x, y, x0, y0) => {
        var _a;
        if (!drag)
            return;
        if (x0 !== undefined && y0 !== undefined) {
            drag.dx = x0;
            drag.dy = y0;
        }
        drag.ghost.style.translate = `${(x - drag.dx).toFixed(1)}px ${(y - drag.dy).toFixed(1)}px`;
        const t = target(x, y);
        if (t !== drag.over) {
            (_a = drag.over) === null || _a === void 0 ? void 0 : _a.classList.remove('is-over');
            drag.over = t;
            t === null || t === void 0 ? void 0 : t.classList.add('is-over');
        }
    };
    const end = (ok) => {
        if (!drag)
            return;
        const { c, ghost, over } = drag;
        drag = null;
        over === null || over === void 0 ? void 0 : over.classList.remove('is-over');
        box.classList.remove('is-dragging');
        const key = (c.dataset.key);
        const home = !ok || !over || over === c || (over === list && !field.contains(c));
        const to = (home ? c : over === list ? list : over).getBoundingClientRect();
        const from = ghost.getBoundingClientRect();
        ghost.classList.add('is-drop');
        ghost.style.translate = `${(to.left - parseFloat(ghost.style.left)).toFixed(1)}px ${(over === list && !home ? Math.min(to.top, innerHeight - from.height) - parseFloat(ghost.style.top) : to.top - parseFloat(ghost.style.top)).toFixed(1)}px`;
        setTimeout(() => {
            ghost.remove();
            c.classList.remove('is-src');
            if (home)
                return;
            drop(key, over === list ? undefined : Number(over.dataset.slot));
        }, 190);
    };
    const clear = () => { if (press)
        clearTimeout(press.timer); press = null; };
    box.addEventListener('pointerdown', (e) => {
        if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0) || drag)
            return;
        const c = cellAt(e.target);
        if (!c || !c.dataset.key)
            return;
        clear();
        const p = { c, id: e.pointerId, x0: e.clientX, y0: e.clientY, timer: (0) };
        p.timer = setTimeout(() => { if (press === p)
            lift(); }, DRAG_HOLD);
        press = p;
        c.classList.add('is-press');
    });
    box.addEventListener('pointermove', (e) => {
        if (drag) {
            e.preventDefault();
            e.stopPropagation();
            move(e.clientX, e.clientY);
            return;
        }
        if (press && e.pointerId === press.id && Math.hypot(e.clientX - press.x0, e.clientY - press.y0) > DRAG_SLOP) {
            press.c.classList.remove('is-press');
            clear();
        }
    });
    box.addEventListener('touchmove', (e) => { if (drag && e.cancelable)
        e.preventDefault(); }, { passive: false });
    const up = (e) => {
        box.querySelectorAll('.is-press').forEach((n) => n.classList.remove('is-press'));
        if (drag) {
            end(e.type === 'pointerup');
            return;
        }
        clear();
    };
    box.addEventListener('pointerup', up);
    box.addEventListener('pointercancel', up);
    box.addEventListener('click', (e) => {
        const c = cellAt(e.target);
        if (!c)
            return;
        e.stopPropagation();
        e.preventDefault();
        if (eat) {
            eat = false;
            return;
        }
        if (c.classList.contains('is-free') && !c.classList.contains('is-jiggle'))
            return;
        tap(c);
    }, true);
    box.addEventListener('keydown', (e) => {
        const c = cellAt(e.target);
        if (c && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            tap(c);
        }
    });
    box.addEventListener('contextmenu', (e) => { if (cellAt(e.target))
        e.preventDefault(); });
}
function clsTitle(ctx) {
    var _a, _b, _c, _d;
    const { hero, sheet, rules } = ctx;
    const parts = Object.keys(sheet.levels || {}).map((c, i) => {
        var _a, _b, _c;
        const n = ((_c = (_b = (_a = rules.classes) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, c)) === null || _c === void 0 ? void 0 : _c.n) || c;
        return i ? n.toLowerCase() : n;
    });
    const race = (_d = (_b = (_a = rules.races) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, (_c = hero.build) === null || _c === void 0 ? void 0 : _c.race)) === null || _d === void 0 ? void 0 : _d.n;
    if (race)
        parts.push(parts.length ? race.toLowerCase() : race);
    return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} и ${parts[parts.length - 1]}` : parts[0] || 'Умения';
}
function slotBar(ctx) {
    const s = ctx.sheet;
    if (!s.shows.slots)
        return null;
    const by = new Map((s.slotsPay || []).filter((x) => x.max || x.left).map((x) => [x.lvl, x]));
    if (!by.size)
        return null;
    const bar = btn('tk-slots ft-slotbar', () => slotsSheet(ctx));
    bar.setAttribute('aria-label', `Ячейки заклинаний: ${[...by].map(([l, x]) => `${roman(l)} круг ${x.left} из ${x.max}${x.pact ? `, договора ${x.pact.left} из ${x.pact.max}` : ''}`).join(', ')}`);
    for (let l = 1; l <= 9; l++) {
        const x = by.get(l);
        const g = el('span', x ? 'tk-slot' : 'tk-slot is-none');
        g.dataset.lvl = String(l);
        g.append(el('b', '', roman(l)));
        const pips = el('span', 'pips'), gems = x ? slotGems(x, { cls: 'pip-gem' }) : [];
        pips.classList.toggle('is-many', gems.length > 4);
        pips.append(...gems);
        g.append(pips);
        bar.append(g);
    }
    return bar;
}
function clsBlock(ctx, l, pools, elements) {
    const s = ctx.sheet;
    const bars = [...psiBars(ctx), ...soulBars(ctx), ...astralBars(ctx), ...ownBars(ctx)];
    if (!l.all.length && !elements.items.length && !bars.length)
        return null;
    const field = el('section', 'ft-cls');
    field.dataset.field = 'cls';
    const head = el('div', 'ft-cls-h');
    head.append(partHead('Умения класса и расы', { s: true }));
    const grid = el('div', 'ft-grid ft-cls-grid');
    const mark = btn('ft-cls-mark', () => pickSheet(ctx, 'cls'));
    mark.setAttribute('aria-label', `${clsTitle(ctx)}. Нажмите — выбрать, что держать на «Бое»`);
    const card = (k, svg) => { const c = el('span', `ft-fan is-${k}`); c.innerHTML = svg || raceGlyph(undefined); return c; };
    mark.append(card('cls', classGlyph(mainClass(ctx.hero))));
    field.append(mark, head, grid);
    const strip = el('div', 'ft-cls-gs');
    head.after(...bars, strip);
    const el4 = elementField(elements, (a) => clsChip(ctx, a));
    strip.after(...el4.els);
    (elements.items.length ? grid : field).dataset.place = l.id;
    const poolHead = (g, _, two) => {
        const r = s.res[g];
        const h = el('div', 'ft-cls-g is-pool');
        const nm = el('span', 'ft-cls-gn', (two.length > 1 && shortStock(r.n || '')) || r.n || g);
        const ref = srcRef(ctx, r.src);
        if (ref && hasDesc(ctx, ref))
            nm.dataset.desc = ref;
        h.append(nm);
        h.dataset.res = g;
        h.setAttribute('aria-label', `${r.n || g}: ${leftOf(r.left, r.max)}`);
        h.append(resPips(r.left, r.max, resLook(g, r.src), 6));
        return h;
    };
    const top = (shown) => {
        el4.fit();
        const uses = [...shown, ...elements.items];
        strip.replaceChildren(...pools.filter((g) => s.res[g] && !BAR_POOLS.includes(g) && uses.some((x) => x.g === g)).map(poolHead));
        strip.hidden = !strip.childElementCount;
        strip.classList.toggle('is-two', strip.childElementCount > 1);
    };
    return { id: l.id, field, grid, cols: 2, kind: 'cls', items: l.items, all: l.all, picked: l.picked, mine: l.mine, empty: '', top };
}
function resPips(left, max, look, many = 8) {
    const box = el('span', 'ft-pips');
    if (max > many) {
        box.append(el('i', `pip ${look}`), el('b', 'ft-pips-n', `${left}`), el('small', '', `/${max}`));
        return box;
    }
    for (let i = 0; i < max; i++) {
        const p = el('i', `pip ${look}`);
        if (i >= left)
            p.classList.add('is-spent');
        box.append(p);
    }
    return box;
}
function clsChip(ctx, a) {
    return tile(ctx, { kind: 'act', act: a }, () => actSheet(ctx, a), { cls: 'ft-cl' });
}
const atkCost = (ctx, a) => (a.kind === 'spell' ? costNow(ctx.sheet, attackCost(ctx.hero, ctx.rules, a)) : attackCost(ctx.hero, ctx.rules, a));
const held = (ctx, a) => heldWeapon(ctx.hero, a);
const attackList = (ctx) => fightAttacks(ctx.hero, ctx.sheet);
function secondWhy(ctx) {
    return secondWhyCore(({ st: ctx.hero.state || {}, sheet: () => ctx.sheet }));
}
export function autoWords(ctx, a) {
    var _a, _b, _c, _d;
    const raw = ((_c = (_b = (_a = ctx.rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a) || a;
    const when = ([]).concat((_d = raw.when) !== null && _d !== void 0 ? _d : []).flatMap((w) => String(w).split(','))
        .map((w) => (TRIGGERS)[w.trim()]).filter(Boolean)
        .map((w) => w.replace(/ \([^)]*\)$/, ''));
    return when.length ? `Срабатывает само: ${[...new Set(when)].join('; или ')}. Нажимать ничего не нужно.` : 'Срабатывает само. Нажимать ничего не нужно.';
}
export function surgeOpen(ctx, ask) {
    var _a;
    const a = (ctx.sheet.acts || []).find((x) => x.id === SURGE_ACT);
    if (!a)
        return;
    forgetTap();
    const at = [...document.querySelectorAll('.foot-stocks, .op [data-res="surge"]')].find((x) => (x).offsetHeight);
    if (at)
        anchorNext(at);
    ctx.drawer.push({
        title: actN(a), sub: !ask ? 'после заклинания' : ((_a = surgeTable(ctx)) === null || _a === void 0 ? void 0 : _a.slot) ? 'Бросать необязательно: не хотите, просто закройте' : 'Мастер попросил бросок? Если нет, просто закройте',
        body: (box) => {
            var _a;
            const flow = el('div', 'ft-flow');
            actsOf(box).append(flow);
            (_a = ctx.useFlow) === null || _a === void 0 ? void 0 : _a.call(ctx, flow, { name: actN(a), tile: () => useHead({ ...tileOf(ctx, { kind: 'act', act: a }), gist: '' }, actRef(ctx, a))() });
            useMark(flow, true);
            surgeCard(ctx, flow, true);
        },
    });
}
export const fightTop = (ctx) => ({ help: () => helpSheet(ctx) });
export function coin(prev, k, back, onTap, front, backFace) {
    const g = btn('ft-gem', onTap);
    g.dataset.gem = k;
    const side = back ? 'b' : 'f';
    if (back)
        g.classList.add('is-spent');
    const inner = el('span', 'ft-coin-in');
    const f = el('span', 'ft-face is-front');
    const b = el('span', 'ft-face is-back');
    if (front)
        f.append(front);
    if (backFace)
        b.append(backFace);
    inner.append(f, b);
    if (prev[k] && prev[k] !== side)
        inner.classList.add(back ? 'flip-to-back' : 'flip-to-front');
    prev[k] = side;
    g.append(inner);
    return g;
}
function turnCoin(ctx, ts, prev) {
    const round = (ts === null || ts === void 0 ? void 0 : ts.round) ? `Раунд ${ts.round}` : '';
    const side = () => {
        const n = el('span', 'ft-turn-n');
        if (round)
            n.append(el('small', '', 'Раунд'), ' ', el('b', '', `${ts.round}`));
        return n;
    };
    const g = coin(prev, 'turn', !!ts && !ts.me, () => turnTap(ctx), side(), side());
    g.classList.add('ft-turn-coin');
    if (!ts)
        g.classList.add('is-idle');
    else if (ts.me)
        g.classList.add('is-me');
    g.setAttribute('aria-label', !ts ? 'Ход: бой не идёт' : `${round ? `${round}. ` : ''}${ts.me ? 'Ваш ход: нажмите, чтобы закончить' : 'Ожидание: нажмите, когда настанет ваш ход'}`);
    return g;
}
function turnTap(ctx) {
    const ts = turnState(ctx);
    if (!ts) {
        turnSheet(ctx);
        return;
    }
    if (ts.me) {
        if (askRage(ctx))
            return;
        if (offers(ctx.hero, { t: 'turn-end' }, ctx.rules).list.length || says(ctx.sheet, 'turn-end').length) {
            turnSheet(ctx);
            return;
        }
        const r = ctx.play({ t: 'turn.end' });
        ctx.redraw();
        if (r.no)
            turnSheet(ctx, r.no.n);
        return;
    }
    myTurn(ctx);
}
function myTurn(ctx) {
    const fresh = !turnState(ctx);
    const r = ctx.play({ t: 'turn.start' });
    ctx.redraw();
    if (r.no) {
        turnSheet(ctx, r.no.n);
        return;
    }
    const start = offers(ctx.hero, { t: 'turn-start' }, ctx.rules).list.filter((o) => !o.auto);
    const surge = turnSurge(ctx, r, start);
    if (start.length || surge || (fresh && says(ctx.sheet, 'start').length))
        turnSheet(ctx, surge, start.length ? start : undefined);
}
function turnSurge(ctx, r, start) {
    return surgeTurn(ctx, r, (draw) => turnSheet(ctx, draw, start.length ? start : undefined));
}
export function undoBtn(ctx) {
    const b = btn('ft-ic ft-undo', () => {
        if (!ctx.canUndo) {
            undoSheet(ctx);
            return;
        }
        const r = ctx.play({ t: 'undo' });
        ctx.redraw();
        if (r.no)
            undoSheet(ctx, r.no);
    });
    b.setAttribute('aria-label', 'Отменить последнее');
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
    if (!ctx.canUndo)
        b.classList.add('is-quiet');
    return b;
}
export function toggleFight(ctx) {
    ctx.drawer.hide();
    if (turnState(ctx)) {
        const r = ctx.play({ t: 'fight.end' });
        ctx.redraw();
        if (r.no)
            turnSheet(ctx, r.no.n);
        return;
    }
    myTurn(ctx);
}
const SURP = {
    'skip-turn': 'Вас застали врасплох: в этот ход ни действий, ни передвижения. Реакция вернётся, когда ход закончится.',
    'init-dis': 'Вас застали врасплох: инициативу бросаете с помехой. Сам ход обычный.',
};
const surpWords = (ctx, ts) => {
    var _a, _b;
    const how = (_a = ctx.rules.play) === null || _a === void 0 ? void 0 : _a.surprise;
    return ((_b = ctx.hero.state.turn) === null || _b === void 0 ? void 0 : _b.surp) && (how === 'skip-turn' || ts.init === undefined) ? SURP[how] || '' : '';
};
function surprised(ctx) {
    var _a;
    const on = turnState(ctx), dis = ((_a = ctx.rules.play) === null || _a === void 0 ? void 0 : _a.surprise) === 'init-dis';
    const begin = () => { const r = ctx.play({ t: 'fight.start', surp: true }); return { r, r2: !r.no && !on ? ctx.play({ t: 'turn.start' }) : r }; };
    const { r, r2 } = dis ? ctx.stay('дальше инициатива с помехой', begin) : begin();
    ctx.redraw();
    const late = !r2.no && !r.out.alert && dis && (on === null || on === void 0 ? void 0 : on.init) !== undefined ? `Вас застали врасплох: к инициативе докинут второй кубик. ${initLine(ctx)}` : '';
    turnSheet(ctx, r2.no ? r2.no.n : r.out.alert ? 'Вас врасплох не застать: ход обычный.' : late);
}
function turnSheet(ctx, note, after) {
    const ts = turnState(ctx);
    ctx.drawer.show({
        title: ts ? (ts.round ? `Раунд ${ts.round}` : 'Бой начался') : 'Бой',
        sub: ts ? [ts.me ? 'ваш ход' : 'ходят другие', ts.init !== undefined ? `инициатива ${ts.init}` : ''].filter(Boolean).join(' · ') : 'бой не идёт',
        body: (box) => {
            var _a;
            if (typeof note === 'function') {
                note(box);
                const m = el('i');
                m.hidden = true;
                box.append(moreMark(m, 'волну хода доигрывают здесь'));
            }
            else if (note)
                box.append(el('p', 'ft-note', note));
            if ((ts === null || ts === void 0 ? void 0 : ts.me) && after) {
                box.append(moreMark(el('h3', 'ft-h3', 'В начале хода можно'), 'в начале хода есть что сделать'));
                offerTiles(ctx, box, after);
            }
            const go = (label, cmds, after, make = deedBtn) => {
                box.append(make(label, () => {
                    if (cmds.some((c) => c.t === 'turn.end') && askRage(ctx))
                        return;
                    let last = null;
                    for (const c of cmds) {
                        const r = ctx.play(c);
                        if (r.no) {
                            ctx.redraw();
                            turnSheet(ctx, r.no.n);
                            return;
                        }
                        last = r;
                    }
                    ctx.redraw();
                    const start = cmds.some((c) => c.t === 'turn.start') ? offers(ctx.hero, { t: 'turn-start' }, ctx.rules).list.filter((o) => !o.auto) : [];
                    turnSheet(ctx, after ? after(last, start) : '', start.length ? start : undefined);
                }));
            };
            if (!ts) {
                box.append(startBtn(() => toggleFight(ctx)));
                box.append(softBtn('Начать бой: меня застали врасплох', () => surprised(ctx)));
                say(box, `Когда мастер объявит бой, нажмите «Начать бой» здесь или ещё раз вкладку «Бой» ${tabsAt()}: лист начнёт считать ход, вкладка станет красной. Ещё одно нажатие на неё закончит бой.`);
                say(box, 'Кубик инициативы сам не бросается: если бросаете сами, ' + byScreen('он в левой шторке', 'он на странице бросков', 'он в левой шторке') + '. В свой ход у вас есть действие, бонусное действие (если умение или заклинание его даёт) и передвижение; реакция одна на раунд и возвращается в начале вашего хода.');
                return;
            }
            if (ts.me) {
                const surp = surpWords(ctx, ts);
                if (surp)
                    say(box, surp);
                if (!surp || ((_a = ctx.rules.play) === null || _a === void 0 ? void 0 : _a.surprise) !== 'skip-turn')
                    say(box, gemsText(ts));
                if (ts.round === 1)
                    remind(ctx, box, 'start');
                remind(ctx, box, 'turn-end', undefined, { pre: 'в конце хода ' });
                const endOffers = offers(ctx.hero, { t: 'turn-end' }, ctx.rules);
                if (endOffers.list.length) {
                    box.append(el('h3', 'ft-h3', 'Перед концом хода можно'));
                    offerTiles(ctx, box, endOffers.list);
                }
                go('Закончить ход', [{ t: 'turn.end' }], () => 'Ход окончен. Реакция остаётся до начала вашего следующего хода.');
            }
            else {
                say(box, 'Ходят другие. Реакцией можно ответить на чужое действие: например, Щитом, когда по вам попали. Когда очередь дойдёт до вас, нажмите «Мой ход».');
                go('Мой ход', [{ t: 'turn.start' }], (r, start) => turnSurge(ctx, r, start));
                if (!secondWhy(ctx)) {
                    say(box, `Воровские рефлексы: в первом раунде у вас ещё один ход${ts.init !== undefined ? `, на инициативе ${ts.init - 10}` : ', на инициативе − 10'}. Когда до него дойдёт очередь, нажмите «Второй ход».`);
                    go('Второй ход', [{ t: 'turn.start', second: true }], undefined, softBtn);
                }
            }
            const swap = ts.init !== undefined && ts.round <= 1 ? offers(ctx.hero, { t: 'init' }, ctx.rules).list.filter((o) => o.can) : [];
            if (swap.length) {
                box.append(el('h3', 'ft-h3', 'Сразу после инициативы можно'));
                offerTiles(ctx, box, swap);
            }
            if (ts.init === undefined)
                go('Бросить инициативу', [{ t: 'roll.init', ...(ctx.adv ? { adv: ctx.adv } : {}) }], () => initLine(ctx), softBtn);
            box.append(softBtn('Закончить бой', () => toggleFight(ctx)));
        },
    });
}
const tabsAt = () => (wide() === 'land' || wide() === 'desk' ? 'слева' : 'внизу');
function initLine(ctx) {
    const r = [...(ctx.hero.log || [])].reverse().find((x) => x.kind === 'init');
    return r ? `Инициатива ${r.total} (к20: ${d20Text(r)}).` : '';
}
function gemsText(ts) {
    const left = [ts.action && 'действие', ts.bonus && 'бонусное действие', ts.reaction && 'реакция'].filter(Boolean);
    return left.length ? `Осталось: ${left.join(', ')}.` : 'Действие и бонусное действие потрачены. Если больше ничего не делаете, закончите ход.';
}
function helpSheet(ctx) {
    helpWindow((spec) => ctx.drawer.show(spec), {
        title: 'Как устроен бой',
        parts: ([
            ['Действие, бонусное, реакция', 'что можно успеть за ход', (box) => {
                    const legend = el('div', 'ft-legend');
                    for (const [k, w, t] of [['ta', 'Действие', ': одно за ход. Атака, заклинание, Рывок, Уклонение.'], ['tb', 'Бонусное действие', ': одно за ход, только если умение или заклинание его даёт.'], ['tr', 'Реакция', ': одна до начала вашего следующего хода, можно и в чужой ход.']]) {
                        const r = el('p', 'drawer-text ft-leg');
                        const ws = linkDesc(el('span', 'mk-time mk-' + k, w), k === 'tr' ? 'rule:reaction' : 'rule:action');
                        r.append(ws, t);
                        legend.append(r);
                    }
                    box.append(legend);
                    say(box, 'Рамка плитки того же цвета, что монета. Потратили действие — монета переворачивается. Тусклая плитка всё равно нажимается: окно скажет, что сделать.');
                }],
            ['Как начать и закончить бой', 'монета хода, чья очередь', `Начать: «Начать бой» наверху или «Бой» ${tabsAt()}, когда вкладка уже открыта. Закончить: нажать на вкладку «В бою» (так она зовётся, пока идёт бой) или «Закончить бой» в окне раунда.\nВ бою на месте кнопки монета хода, на ней номер раунда. Золотая — ваш ход: нажмите, когда закончили. Тёмная — ходят другие: нажмите, когда очередь дойдёт до вас.`],
            ['Атака и урон', 'что сказать мастеру', 'Нажмите «Бросить атаку» и назовите число мастеру. Он скажет «попал» или «мимо». После попадания лист сам предложит, что добавить к урону, и бросит урон одним разом.'],
            ['Метка на враге', 'Сглаз, Метка охотника и подобные', 'Наложили метку — на плитках оружия появится её знак, а перед ударом лист спросит, по кому вы бьёте: «По отмеченному» или «По другому». Добавка к урону идёт только по отмеченному. Враг упал — нажмите на метку в «Действует сейчас»: её можно перенести на другого.'],
            ['Хиты', 'урон и лечение', 'Нажмите на сердце, чтобы записать урон или лечение. Лист сам проверит концентрацию и спасброски от смерти и скажет, чем можно ответить.'],
            ['Отменить шаг', 'стрелка «↶» наверху', 'Возвращает последний шаг. Выпавшее на кубиках не отменяется.'],
            ['Нижний ряд', 'звезда, три кнопки, луна', 'Тот же, что на «Персонаже». Звезда: вдохновение от мастера. «Де/бафф»: что на вас наложили другие, помощь или вред. «Состояния»: отравлен, сбит с ног и другие. «Запасы»: кости хитов и всё, что возвращает отдых. Луна: отдых.'],
            ...barHelp(ctx),
        ]),
    });
}
function stepName(ctx, cmd) {
    var _a, _b, _c;
    if (!cmd)
        return 'последний шаг';
    const sp = (id) => { var _a; return (_a = ctx.rules.spells.get(id)) === null || _a === void 0 ? void 0 : _a.n; };
    const act = (id) => { var _a, _b, _c, _d; return ((_a = basicAct(ctx.rules, id)) === null || _a === void 0 ? void 0 : _a.n) || ((_b = ctx.sheet.acts.find((a) => a.id === id)) === null || _b === void 0 ? void 0 : _b.n) || ((_d = (_c = ctx.rules.acts.get(id)) === null || _c === void 0 ? void 0 : _c.a) === null || _d === void 0 ? void 0 : _d.n) || id; };
    const row = (w) => { var _a; return ((_a = ctx.sheet.attacks.find((a) => a.uid === w || a.with === w)) === null || _a === void 0 ? void 0 : _a.n) || sp(w) || w; };
    switch (cmd.t) {
        case 'cast': return `заклинание «${sp(cmd.spell) || cmd.spell}»`;
        case 'attack': return cmd.mode === 'dmg' || cmd.mode === 'crit' ? `урон: ${row(cmd.with)}` : cmd.mode === 'miss' ? `промах: ${row(cmd.with)}` : `атака: ${row(cmd.with)}`;
        case 'use': return `«${act(cmd.act)}»`;
        case 'hp.damage': return `урон ${cmd.n}`;
        case 'hp.heal': return `лечение ${cmd.n}`;
        case 'hp.temp': return `временные хиты ${cmd.n}`;
        case 'foe.add': return 'новая цель';
        case 'roll.init': return 'бросок инициативы';
        case 'turn.start': return ((_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn) === null || _b === void 0 ? void 0 : _b.round) === 1 ? 'начало боя' : 'начало хода';
        case 'fight.end': return 'конец боя';
        case 'ammo.pick': return 'подобранные боеприпасы';
        case 'roll.death': return 'спасбросок от смерти';
        case 'conc.check': return 'спасбросок концентрации';
        case 'summon.hurt': return `урон ${cmd.n}: ${sumName(ctx, cmd.uid)}`;
        case 'summon.heal': return `лечение ${cmd.n}: ${sumName(ctx, cmd.uid)}`;
        case 'summon.attack': return `${cmd.mode === 'dmg' || cmd.mode === 'crit' ? 'урон' : 'атака'}: ${sumName(ctx, cmd.uid)}`;
        case 'summon.use':
        case 'summon.order':
        case 'summon.turn':
        case 'summon.cond':
        case 'summon.end': return `${COMMANDS[cmd.t].n}: ${sumName(ctx, cmd.uid)}`;
        default: return ((_c = COMMANDS[cmd.t]) === null || _c === void 0 ? void 0 : _c.n) || 'последний шаг';
    }
}
const sumName = (ctx, uid) => { var _a; return ((_a = (ctx.sheet.sum || []).find((x) => x.uid === uid)) === null || _a === void 0 ? void 0 : _a.n) || 'призванный'; };
function undoSheet(ctx, no) {
    ctx.drawer.show({
        title: 'Отменить',
        body: (box) => {
            if ((no === null || no === void 0 ? void 0 : no.code) === 'party') {
                say(box, `${no.n}.`);
                return;
            }
            if ((no === null || no === void 0 ? void 0 : no.code) === 'party-last') {
                say(box, `${no.n}.`);
                box.append(softBtn('Открыть «Партию»', () => { ctx.drawer.hide(); ctx.go('party'); }));
                return;
            }
            if (!ctx.canUndo) {
                say(box, 'Отменять нечего: на этом устройстве шагов ещё не было.');
                return;
            }
            say(box, `Вернуть: ${stepName(ctx, ctx.lastCmd)}. Лист станет таким, каким был до этого шага. Что выпало на кубиках, не отменяется: кубик честный.`);
            const b = deedBtn('Отменить', () => {
                const r = ctx.play({ t: 'undo' });
                ctx.redraw();
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                undoSheet(ctx);
            });
            const out = el('p', 'drawer-foot');
            box.append(b, out);
        },
    });
}
function foesOf(ctx) {
    var _a;
    const foes = ((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.foes) || [];
    let pick = foes.find((f) => f.id === ctx.ui.foe && !f.down);
    if (!pick)
        pick = foes.find((f) => !f.down);
    ctx.ui.foe = pick === null || pick === void 0 ? void 0 : pick.id;
    return { foes, pick };
}
export function pickedFoe(ctx) {
    var _a;
    const on = marksNow(ctx).map((a) => a.opts.foe);
    if (on.length)
        return ctx.ui.foe === OTHER || on.includes(ctx.ui.foe) ? ctx.ui.foe : on[0];
    return (_a = foesOf(ctx).pick) === null || _a === void 0 ? void 0 : _a.id;
}
export function otherFoe(ctx, was) {
    var _a;
    if (was === undefined)
        return undefined;
    const on = marksNow(ctx).map((a) => a.opts.foe);
    return (_a = on.find((x) => x !== was)) !== null && _a !== void 0 ? _a : (was === OTHER ? undefined : OTHER);
}
function marksOn(ctx, foe) {
    var _a;
    return (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).filter((a) => markedBy(a).includes(foe)).map((a) => {
        var _a, _b;
        const rec = a.src === 'spell' ? ctx.rules.spells.get(a.id) : (_a = ctx.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a;
        const eff = rec === null || rec === void 0 ? void 0 : rec.eff;
        return { a, n: (rec === null || rec === void 0 ? void 0 : rec.n) || a.id, move: moveCost(ctx.sheet, eff), spent: (_b = a.opts) === null || _b === void 0 ? void 0 : _b.spent };
    });
}
function foeChip(ctx, f, on) {
    const marks = marksOn(ctx, f.id);
    const sub = f.down ? (marks.some((m) => m.move) ? 'упал · перенести метку' : 'упал') : marks.map((m) => m.n).join(', ');
    const b = wayTile(f.n, sub, () => {
        if (!on && !f.down) {
            ctx.ui.foe = f.id;
            ctx.redraw();
            ctx.leave();
            return;
        }
        foeSheet(ctx, f.id);
    }, 'ft-foe' + (f.down ? ' is-down' : ''));
    b.dataset.foe = f.id;
    setPicked(b, on);
    return b;
}
function allFoesSheet(ctx) {
    const { foes } = foesOf(ctx);
    ctx.drawer.show({
        title: 'Цели боя', sub: `${foes.length} ${plural(foes.length, 'цель', 'цели', 'целей')}`,
        body: (box) => {
            say(box, 'Нажмите цель, чтобы бить по ней. Ещё раз — её шторка: имя, «упала», перенос метки.');
            box.append(tray('foes', foes.map((f) => foeChip(ctx, f, f.id === ctx.ui.foe))));
        },
    });
}
function foeSheet(ctx, id, note, fresh) {
    var _a;
    const f = (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.foes) || []).find((x) => x.id === id);
    if (!f) {
        ctx.drawer.hide();
        return;
    }
    const marks = marksOn(ctx, f.id);
    const again = (n) => { ctx.redraw(); foeSheet(ctx, id, n, true); };
    ctx.drawer[fresh ? 'show' : 'push']({
        title: f.n, sub: f.down ? 'у цели 0 хитов' : 'цель боя',
        body: (box) => {
            var _a;
            if (note)
                box.append(el('p', 'ft-note', note));
            say(box, f.hp ? `Хиты ${f.hp.cur} из ${f.hp.max}. Хиты, состояния и сопротивления цели правятся на вкладке «Поле боя».` : 'Хиты, класс доспеха и состояния цели можно записать на вкладке «Поле боя»: тогда урон ваших атак по ней отнимается сам.');
            if (marks.length) {
                box.append(el('h3', 'ft-h3', 'Ваши метки на цели'));
                for (const m of marks) {
                    const p = el('div', 'ft-mark');
                    p.append(el('b', '', m.n), el('span', '', m.move ? `переносится ${COST_WORDS[m.move] ? 'за ' + COST_WORDS[m.move] : ''}, когда у цели 0 хитов` : 'не переносится'));
                    box.append(p);
                    if (f.down && m.move) {
                        const to = el('div', 'ft-moves');
                        const others = (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.foes) || []).filter((x) => !x.down && x.id !== f.id);
                        for (const o of [...others, { id: 'new', n: 'новая цель' }]) {
                            const b = softBtn(`на ${o.n}`, () => {
                                var _a, _b, _c, _d;
                                const r = ctx.play({ t: 'mark.move', id: m.a.id, from: f.id, foe: o.id });
                                if (r.no) {
                                    again(r.no.n);
                                    return;
                                }
                                const nf = o.id === 'new' ? ((_b = (_a = r.out) === null || _a === void 0 ? void 0 : _a.foe) === null || _b === void 0 ? void 0 : _b.id) || ((_d = (((_c = ctx.hero.state) === null || _c === void 0 ? void 0 : _c.foes) || []).slice(-1)[0]) === null || _d === void 0 ? void 0 : _d.id) : o.id;
                                if (nf)
                                    ctx.ui.foe = nf;
                                again(`«${m.n}» перенесено.`);
                            });
                            to.append(b);
                        }
                        box.append(to);
                    }
                }
            }
            const name = el('label', 'ft-name');
            name.append(el('span', 'tk-field-n', 'Имя цели'));
            const inp = textField({ value: f.n, max: 40 });
            inp.enterKeyHint = 'done';
            const save = softBtn('Назвать', () => {
                const v = inp.value.trim();
                if (!v || v === f.n)
                    return;
                const r = ctx.play({ t: 'foe.name', foe: f.id, n: v });
                again(r.no ? r.no.n : 'Имя записано.');
            });
            name.append(inp, save);
            box.append(name);
            const down = deedBtn('', () => {
                var _a, _b, _c;
                const r = ctx.play({ t: 'foe.down', foe: f.id, ...(f.down ? { up: true } : {}) });
                if (r.no) {
                    again(r.no.n);
                    return;
                }
                const ended = (((_a = r.out.down) === null || _a === void 0 ? void 0 : _a.ended) || []).map((x) => { var _a, _b, _c; return ((_a = ctx.rules.spells.get(x)) === null || _a === void 0 ? void 0 : _a.n) || ((_c = (_b = ctx.rules.acts.get(x)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.n) || x; });
                again(f.down ? 'Цель снова на ногах.' : ['У цели 0 хитов.', ended.length ? `Закончилось: ${ended.join(', ')}.` : '', ((_c = (_b = r.out.down) === null || _b === void 0 ? void 0 : _b.move) === null || _c === void 0 ? void 0 : _c.length) ? 'Метку можно перенести на другую цель кнопкой выше.' : ''].filter(Boolean).join(' '));
            });
            down.textContent = f.down ? 'Снова на ногах' : 'У цели 0 хитов';
            box.append(down);
            const off = softBtn('Ушла из боя', () => {
                const r = ctx.play({ t: 'foe.off', foe: f.id });
                if (r.no) {
                    again(r.no.n);
                    return;
                }
                ctx.redraw();
                ctx.drawer.hide();
            });
            box.append(off);
        },
    });
}
export function actName(ctx, a) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    if (a.src === 'other')
        return a.spell ? ((_a = ctx.rules.spells.get(a.spell)) === null || _a === void 0 ? void 0 : _a.n) || a.spell : a.n || 'Эффект';
    if (a.src === 'spell')
        return ((_b = ctx.rules.spells.get(a.id)) === null || _b === void 0 ? void 0 : _b.n) || a.id;
    if (a.src === 'basic' && a.id === 'ready' && ((_c = a.opts) === null || _c === void 0 ? void 0 : _c.spell))
        return `Подготовка: ${((_d = ctx.rules.spells.get(a.opts.spell)) === null || _d === void 0 ? void 0 : _d.n) || a.opts.spell}`;
    if (a.src === 'basic')
        return ((_e = basicAct(ctx.rules, a.id)) === null || _e === void 0 ? void 0 : _e.n) || a.id;
    return shadeName(ctx, a.id) || thingName(ctx.rules, a) || ((_f = ctx.sheet.acts.find((x) => x.id === a.id)) === null || _f === void 0 ? void 0 : _f.n) || ((_h = (_g = ctx.rules.acts.get(a.id)) === null || _g === void 0 ? void 0 : _g.a) === null || _h === void 0 ? void 0 : _h.n) || a.id;
}
export function concRings() {
    const r = el('span', 'ft-conc-g');
    r.setAttribute('aria-hidden', 'true');
    const g = concSign();
    [...g.children].forEach((c, i) => c.setAttribute('class', `r${i + 1}`));
    r.append(g);
    return r;
}
function concName(ctx) {
    const st = ctx.hero.state || {};
    if (!st.conc)
        return '';
    const concAct = (st.act || []).find((a) => a.conc);
    return actName(ctx, concAct || { id: st.conc.id, src: st.conc.src || 'spell' });
}
export function saveLine(rec, sp) {
    var _a;
    const ab = (_a = rec === null || rec === void 0 ? void 0 : rec.save) === null || _a === void 0 ? void 0 : _a.ab;
    if (!ab || (sp === null || sp === void 0 ? void 0 : sp.dc) === undefined)
        return '';
    return `${[].concat(ab).map((x) => AB_SAVE[(x)] || x).join(' или ')}, Сл ${sp.dc}`;
}
function heldDc(ctx) {
    var _a;
    const st = ctx.hero.state || {};
    if (!st.conc)
        return '';
    const act = (st.act || []).find((a) => a.conc) || st.conc;
    if (act.src === 'other')
        return '';
    const id = act.spell || act.id;
    const rec = ctx.rules.spells.get(id);
    const sp = entryOf({ spells: (ctx.sheet.spells || []).filter((x) => x.dc !== undefined) }, id, (_a = act.opts) === null || _a === void 0 ? void 0 : _a.cls);
    return (rec === null || rec === void 0 ? void 0 : rec.save) && sp ? `Сл ${sp.dc}` : '';
}
function nowTile(ctx) {
    const st = ctx.hero.state || {};
    const acts = st.act || [];
    const conds = (st.cond || []).map((c) => CONDITIONS[(c.id)]).filter(Boolean);
    conds.push(...(st.ills || []));
    if (st.exh)
        conds.push(`${CONDITIONS.exhaustion} ${st.exh}`);
    const names = [...(st.conc ? [concName(ctx)] : []), ...acts.filter((a) => !a.conc).map((a) => actName(ctx, a)), ...conds];
    if (!names.length)
        return null;
    const only = names.length === 1 && inVessel(ctx);
    const b = btn('tile ft-now', () => (only ? vesselSheet(ctx) : nowSheet(ctx)));
    if (st.conc) {
        b.classList.add('is-conc');
        b.append(concRings(), el('span', 'ft-now-v', soft(`Держу: ${names[0]}`)));
        const dc = heldDc(ctx);
        if (dc)
            b.append(el('span', 'ft-now-dc', dc));
    }
    else {
        b.append(el('span', 'tile-l', 'Действует'), el('span', 'ft-now-v', inVessel(ctx) ? 'Вы в сосуде' : soft(names[0])));
    }
    if (names.length > 1)
        b.append(el('span', 'ft-now-h', `+${names.length - 1}`));
    if (conds.length)
        b.classList.add('is-cond');
    return b;
}
const toBead = (ctx, cmd) => { var _a; return (((_a = cmd.opts) === null || _a === void 0 ? void 0 : _a.with) || []).some((id) => { var _a, _b; return ((_b = (_a = ctx.rules.acts.get(id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.hook) === 'bead'; }); };
function concStarts(ctx, cmd) {
    var _a, _b, _c, _d, _e;
    if (cmd.t === 'cast' && !cmd.held && !toBead(ctx, cmd)) {
        const rec = ctx.rules.spells.get(cmd.spell);
        if (cmd.ready)
            return `Подготовка: ${(rec === null || rec === void 0 ? void 0 : rec.n) || cmd.spell}`;
        return (rec === null || rec === void 0 ? void 0 : rec.conc) || longStart(ctx, cmd) ? rec.n || cmd.spell : '';
    }
    if (cmd.t === 'use') {
        const raw = (_a = ctx.rules.acts.get(cmd.act)) === null || _a === void 0 ? void 0 : _a.a;
        const view = ctx.sheet.acts.find((x) => x.id === cmd.act);
        if ((_b = raw === null || raw === void 0 ? void 0 : raw.eff) === null || _b === void 0 ? void 0 : _b.conc)
            return (view === null || view === void 0 ? void 0 : view.n) || raw.n || cmd.act;
        let sp = raw === null || raw === void 0 ? void 0 : raw.spell;
        if (!sp && raw && (raw.scroll !== undefined || raw.store)) {
            const it = (((_c = ctx.hero.bag) === null || _c === void 0 ? void 0 : _c.items) || []).find((x) => x.uid === (view === null || view === void 0 ? void 0 : view.item));
            sp = (_d = it === null || it === void 0 ? void 0 : it.sp) !== null && _d !== void 0 ? _d : (_e = cmd.opts) === null || _e === void 0 ? void 0 : _e.scroll;
        }
        const rec = sp ? ctx.rules.spells.get(sp) : null;
        return (rec === null || rec === void 0 ? void 0 : rec.conc) ? rec.n || sp : '';
    }
    return '';
}
const longStart = (ctx, cmd) => {
    const rec = ctx.rules.spells.get(cmd.spell);
    return !!rec && !cmd.act && longCast(rec, cmd);
};
const castSpan = (rec, cmd) => (cmd.via === 'ritual' && !cmd.quick ? minsWords(ritualMins(rec)) : spellFacts(rec).time);
function concStops(ctx, cmd) {
    var _a, _b, _c, _d, _e, _f;
    if (cmd.t !== 'use' || !((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.conc))
        return '';
    const r = apply(ctx.hero, cmd, ctx.rules);
    if (r.no || ((_b = r.hero.state) === null || _b === void 0 ? void 0 : _b.conc) || !['no-conc', 'incapacitated'].includes((_c = r.out) === null || _c === void 0 ? void 0 : _c.concWhy) || r.events.some((e) => e.t === 'roll'))
        return '';
    return ((_d = ctx.sheet.acts.find((x) => x.id === cmd.act)) === null || _d === void 0 ? void 0 : _d.n) || ((_f = (_e = ctx.rules.acts.get(cmd.act)) === null || _e === void 0 ? void 0 : _e.a) === null || _f === void 0 ? void 0 : _f.n) || '';
}
function concRow(n, h, cls) {
    const r = el('div', `ft-conc-row ${cls}`);
    const t = el('div', 'ft-conc-t');
    t.append(el('b', '', n), el('span', '', h));
    r.append(concRings(), t);
    return r;
}
export function concAsk(ctx, out, cmd, go, _back) {
    const st = ctx.hero.state || {};
    const nw = st.conc ? concStarts(ctx, cmd) : '';
    const old = st.conc ? concName(ctx) : '';
    const stop = nw ? '' : concStops(ctx, cmd);
    if (stop) {
        const body = el('div', 'ft-conc-ask');
        body.append(concRow(old, 'держите сейчас · закончится', 'is-old'), el('p', 'drawer-foot', `Пока действует «${stop}», концентрацию не удержать: «${old}» закончится сразу.`));
        notice(out, { title: `«${stop}» оборвёт «${old}»`, body, yes: `Использовать «${stop}»`, no: `Оставить «${old}»`, onYes: go });
        return true;
    }
    if (!nw)
        return false;
    const rec = cmd.t === 'cast' ? ctx.rules.spells.get(cmd.spell) : null;
    const long = !!rec && !rec.conc && longStart(ctx, cmd);
    const same = old === nw;
    const row = concRow;
    const body = el('div', 'ft-conc-ask');
    if (same) {
        body.append(row(old, 'держите сейчас · закончится', 'is-old'), el('p', 'drawer-foot', `Держать можно только одно. Наложите «${nw}» заново — прежняя закончится, новая начнётся с полной длительностью.`));
    }
    else {
        body.append(row(old, 'держите сейчас · закончится', 'is-old'), el('div', 'ft-conc-arrow', '↓'), row(nw, long ? `концентрация, пока накладываете: ${castSpan(rec, cmd)}` : 'новое, тоже с концентрацией', 'is-new'), el('p', 'drawer-foot', long
            ? `Заклинание дольше одного действия накладывают, не отвлекаясь: «${old}» в это время не удержать, оно закончится.`
            : `Держать можно только одно. Сделаете «${nw}» — и «${old}» закончится.`));
    }
    notice(out, {
        title: same ? `Наложить «${nw}» заново?` : long ? `Отпустить «${old}»?` : 'Сменить концентрацию?',
        body,
        yes: same ? 'Наложить заново' : long ? `Отпустить и наложить «${nw}»` : `Сменить на «${nw}»`,
        no: same ? 'Оставить прежнюю' : `Оставить «${old}»`,
        onYes: go,
    });
    return true;
}
export function zoneRow(ctx, rec, again) {
    const z = el('div', 'ft-zone');
    z.append(el('span', '', `Кто-то ${zoneWhen(rec).who}`));
    const hit = (save) => {
        const r = ctx.play({ t: 'zone.hit', id: rec.id, ...(save ? { save } : {}) });
        if (r.no) {
            again(r.no.n);
            return;
        }
        const o = r.out.zone;
        const more = save === 'fail' ? failWords(ctx, rec) : '';
        again(`${rec.n}: урон ${o.total}${o.saved ? ' (спасся)' : ''}.${more ? ` Провал: ${more}.` : ''}${rollsLine(ctx, r)}`);
    };
    const row = el('div', 'ft-types');
    if (rec.save) {
        const fail = softBtn('Провалил спасбросок', () => hit('fail'));
        const ok = softBtn('Спасся', () => hit('ok'));
        row.append(fail, ok);
    }
    else {
        const b = deedBtn('Урон', () => hit());
        row.append(b);
    }
    z.append(row);
    return z;
}
function onMeTags(sp) {
    const on = sp.on || {};
    if (on.go === 'heal')
        return 'лечение — в окне хитов';
    if (on.go === 'cure')
        return 'снять — в «Действует»';
    if (on.go === 'revive')
        return 'возвращение к жизни';
    if (on.cond)
        return `состояние: ${on.cond.map((c) => (CONDITIONS[(c.id)] || c.id).toLowerCase()).join(', ')}`;
    if (sp.form && !on.eff)
        return 'облик';
    const eff = onMeEff(sp);
    return [sp.conc || eff.conc ? 'концентрация у наложившего' : '', eff.dur && eff.dur !== 'inst' && eff.dur !== 'special' ? span(eff.dur) : ''].filter(Boolean).join(' · ');
}
const fold = (t) => String(t || '').toLowerCase().replace(/ё/g, 'е');
export function holdToPin(b, fn) {
    let t = 0, x0 = 0, y0 = 0, id = -1;
    const stop = () => { clearTimeout(t); t = 0; };
    const mine = (e) => { if (e.pointerId === id)
        stop(); };
    b.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; id = e.pointerId; stop(); t = window.setTimeout(() => { t = 0; fn(); }, 480); });
    b.addEventListener('pointermove', (e) => { if (t && e.pointerId === id && Math.hypot(e.clientX - x0, e.clientY - y0) > 10)
        stop(); });
    b.addEventListener('pointerup', mine);
    b.addEventListener('pointercancel', mine);
    b.addEventListener('pointerleave', mine);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
}
function onMeRec(ctx, id) {
    const sp = ctx.rules.spells.get(id);
    if (sp)
        return { id, sp, n: sp.n };
    const g = (GIFTS)[id];
    return g ? { id, g, n: g.n } : null;
}
const onMeActive = (ctx, id) => { var _a; return (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).some((a) => a.src === 'other' && (a.spell === id || a.gift === id)); };
export function othersSheet(ctx, back) {
    const all = onMeSpells(ctx.rules);
    const total = all.length + Object.keys(GIFTS).length;
    ctx.drawer.push({
        title: 'Де/бафф', sub: 'что на вас наложили другие',
        body: (box) => {
            var _a;
            const wrap = el('div', 'ft-acts ft-onme-t');
            const { el: findEl, inp: find } = findBox(`Название или класс, всего ${total}`, () => draw(), { label: 'Найти, что на вас наложили', cls: 'ft-find', boxCls: 'ft-onme-q' });
            const area = el('div', 'ft-onme-area');
            const tile = (r, k, short) => {
                const g = ONME_GROUPS.find((x) => x.k === k);
                const card = signTile(ONME_ICON[r.id] || (g === null || g === void 0 ? void 0 : g.ic) || 'act-on-me', r.n, () => { if (held) {
                    held = false;
                    return;
                } onMeDetail(ctx, r, back); }, { sub: short ? onMeShort(r.id, r.sp) || (r.g ? giftShort(r.g) : onMeTagShort(r.sp)) : '' });
                card.dataset.onme = r.id;
                card.dataset.kind = k || 'other';
                const head = (card.firstElementChild);
                head.addEventListener('pointerdown', () => { held = false; });
                holdToPin(head, () => { held = true; pinToggle(r.id); });
                if (pins.includes(r.id)) {
                    card.classList.add('is-pin');
                    head.append(lineIcon('on-pin', 'ft-onme-pin'));
                }
                if (onMeActive(ctx, r.id)) {
                    card.classList.add('is-on');
                    const on = el('span', 'ft-onme-on', '✓');
                    on.title = 'действует';
                    on.setAttribute('aria-label', 'действует');
                    head.append(on);
                }
                return card;
            };
            let pins = [...(((_a = ctx.hero.prefs) === null || _a === void 0 ? void 0 : _a.onMe) || [])];
            let held = false;
            const pinToggle = (id) => {
                var _a;
                const r = ctx.play({ t: 'onme.pin', id, on: !pins.includes(id) });
                if (r.no) {
                    hint(r.no.n);
                    return;
                }
                pins = [...(((_a = ctx.hero.prefs) === null || _a === void 0 ? void 0 : _a.onMe) || [])];
                draw();
            };
            let hintText = '';
            const hint = (t) => { hintText = t; draw(); hintText = ''; };
            const group = (g, ids, short) => {
                const sec = el('div', 'ft-bgroup');
                sec.dataset.group = g.k;
                if (ids.length === 1)
                    sec.classList.add('is-one');
                const h = partHead(g.n, { s: true });
                const tiles = el('div', 'ft-btiles');
                for (const id of ids) {
                    const r = onMeRec(ctx, id);
                    if (r)
                        tiles.append(tile(r, g.k, short));
                }
                sec.append(h, tiles);
                return sec;
            };
            const draw = () => {
                area.replaceChildren();
                const q = fold(find.value.trim());
                const grid = el('div', 'ft-bgroups');
                if (q) {
                    const found = [
                        ...Object.entries(GIFTS).filter(([, g]) => fold(g.n).includes(q) || fold(g.who).includes(q)).map(([id, g]) => ({ id, g, n: g.n })),
                        ...all.filter((sp) => fold(sp.n).includes(q) || fold(sp.en).includes(q))
                            .sort((x, y) => Number(!fold(x.n).startsWith(q)) - Number(!fold(y.n).startsWith(q)) || x.lvl - y.lvl)
                            .map((sp) => ({ id: sp.id, sp, n: sp.n })),
                    ];
                    const sec = el('div', 'ft-bgroup is-found');
                    sec.style.setProperty('--n', '3');
                    const tiles = el('div', 'ft-btiles');
                    for (const r of found.slice(0, 30))
                        tiles.append(tile(r, onMeGroup(r.g ? { id: r.id, ...r.g } : r.sp, !!r.g), true));
                    sec.append(tiles);
                    grid.append(sec);
                    if (!found.length)
                        area.append(el('p', 'drawer-text', 'Не нашлось. Можно искать по части слова или по классу («паладин»).'));
                    else
                        area.append(el('p', 'ft-onme-hint', hintText || (found.length > 30 ? `Нашлось ${found.length}, видно 30: уточните название.` : `Нашлось: ${found.length}. Красные — против вас. Удержите плитку — закрепится.`)));
                    area.append(grid);
                    settle(grid);
                }
                else {
                    area.append(el('p', 'ft-onme-hint', hintText || (pins.length
                        ? 'Здесь ваши закреплённые (с булавкой) и частое. Удержите плитку — закрепить или открепить.'
                        : 'Здесь самое частое. Нужное найдите поиском; удержите плитку — закрепится здесь.')));
                    const lay = onMeLayout(pins.map((id) => { const r = onMeRec(ctx, id); return { id, k: r ? onMeGroup(r.g ? { id, ...r.g } : r.sp, !!r.g) : '' }; }));
                    for (const x of lay)
                        grid.append(group(x.g, x.ids, false));
                    area.append(grid);
                    settle(grid);
                }
            };
            wrap.append(findEl, area);
            box.append(wrap);
            draw();
        },
    });
}
export function giftShort(g) {
    if (g.go)
        return g.go === 'temp' ? 'врем. хиты' : 'лечение';
    return String(g.who).split(' ')[0];
}
export function onMeTagShort(sp) {
    var _a;
    const go = (_a = sp.on) === null || _a === void 0 ? void 0 : _a.go;
    if (go)
        return go === 'heal' ? 'лечение' : go === 'cure' ? 'снимает' : 'к жизни';
    const t = onMeTags(sp);
    return t.startsWith('состояние: ') ? t.slice(11) : t.split(' · ').pop() || '';
}
function onMeDetail(ctx, r, back) {
    const sp = r.sp, g = r.g;
    ctx.drawer.push({
        title: r.n, sub: g ? g.who : ['заклинание другого', ...onMeTags(sp).split(' · ').filter((x) => x && x !== 'концентрация у наложившего')].join(' · '),
        body: (box) => {
            var _a, _b;
            const wrap = el('div', 'ft-acts is-detail ft-onme-d');
            const what = g ? g.note : onMeNote(sp), conc = !g && !((_a = sp.on) === null || _a === void 0 ? void 0 : _a.go) && !!(sp.conc || onMeEff(sp).conc);
            wrap.append(factBox([['Даёт', what.length <= 38 ? what : ''], ['Держит', conc && 'концентрация у наложившего']]));
            if (what.length > 38)
                say(wrap, what);
            if (onMeActive(ctx, r.id))
                wrap.append(el('p', 'ft-note', 'Уже действует. Наложили снова — новое заменит прежнее.'));
            const byLab = el('label', 'ft-num ft-text');
            byLab.append(el('span', 'tk-field-n', 'Кто наложил (можно не писать)'));
            const by = textField({ max: 40, hint: 'Жрец, паладин…' });
            byLab.append(by);
            const out = el('p', 'ft-note');
            const send = (cmd) => {
                var _a;
                const full = { t: 'eff.add', ...cmd, ...(by.value.trim() ? { by: by.value.trim() } : {}) };
                const res = ctx.play(full);
                if ((_a = res.no) === null || _a === void 0 ? void 0 : _a.need) {
                    askNeed(ctx, out, res.no, full, (c2) => send({ ...cmd, ...(c2.way ? { way: c2.way } : {}), ...(c2.creature ? { creature: c2.creature } : {}), ...(c2.die ? { die: c2.die } : {}), ...(c2.num ? { num: c2.num } : {}) }));
                    return;
                }
                if (res.no) {
                    out.textContent = res.no.n;
                    return;
                }
                ctx.redraw();
                back();
            };
            const row = el('div', 'ft-types ft-onme-go');
            if (g && g.dice)
                for (const d of g.dice) {
                    const b = softBtn(`${g.sign === -1 ? '−' : ''}к${d}`, () => send({ gift: r.id, die: d }));
                    row.append(b);
                }
            else if (g && g.nums)
                for (const v of g.nums) {
                    const b = softBtn(`${g.sign === -1 ? '−' : '+'}${v}`, () => send({ gift: r.id, num: v }));
                    row.append(b);
                }
            const go = g ? g.go : (_b = sp.on) === null || _b === void 0 ? void 0 : _b.go;
            if (go === 'cure') {
                wrap.append(out);
                actsOf(box).append(deedBtn('Открыть «Действует»', () => nowSheet(ctx, sp.on.note)));
            }
            else if (go) {
                const temp = go === 'temp';
                wrap.append(out);
                actsOf(box).append(deedBtn(temp ? 'Вписать временные хиты' : 'Вписать лечение', () => hpSheet(ctx, temp ? 'temp' : 'heal', { note: `${r.n}: ${g ? g.note : sp.on.note}` })));
            }
            else {
                if (row.children.length) {
                    wrap.append(byLab, el('span', 'tk-field-n', g.dice ? 'Какая кость?' : 'Какое число?'), row, out);
                }
                else {
                    wrap.append(byLab, out);
                    actsOf(box).append(deedBtn('Наложено на меня', () => send(g ? { gift: r.id } : { spell: r.id })));
                }
            }
            box.append(wrap);
        },
    });
}
export const leftWords = (t) => (SPAN_WORDS[t] ? SPAN_WORDS[t] : `осталось ${span(t)}`);
export function d20Text(r) {
    const used = r.dice.filter((d) => !d.off).map((d) => d.v);
    const off = r.dice.filter((d) => d.off).map((d) => d.v);
    return `${used.join(', ')}${off.length ? ` (${off.join(', ')} не в счёт)` : ''}`;
}
export const logOf = (ctx, id) => (ctx.hero.log || []).find((x) => x.id === id);
export function hpSheet(ctx, mode, st = {}) {
    var _a, _b, _c;
    const s = ctx.sheet;
    const hp = s.hp;
    const byWard = mode === 'hurt' && wardUp(ctx);
    const dead = zeroState(s) === 'dead';
    ctx.drawer.show({
        title: dead ? 'Герой погиб' : byWard ? 'Магическая защита' : 'Хиты', sub: byWard ? 'урон сначала берёт она' : formNow(ctx) && ((_a = s.form) === null || _a === void 0 ? void 0 : _a.hp) && ((_c = (_b = ctx.hero.state) === null || _b === void 0 ? void 0 : _b.form) === null || _c === void 0 ? void 0 : _c.hp) ? `облик: ${ctx.hero.state.form.hp.cur} из ${s.form.hp.max}, свои ${hp.cur} из ${hp.max}` : `${hp.cur} из ${hp.max}${hp.temp ? `, временные ${hp.temp}` : ''}`,
        body: (box) => {
            const modes = [['hurt', 'Ранили'], ['heal', 'Вылечили'], ['temp', 'Временные']];
            if (hp.cur <= 0)
                modes.unshift(['death', 'При смерти']);
            if (dead) {
                modes.length = 1;
                mode = 'death';
            }
            else
                box.append(modeSwitch(modes.map(([v, n]) => ({ v, n })), mode, (v) => hpSheet(ctx, v), { label: 'Что случилось', hide: true, key: 'hp' }));
            const due = concDueRow(ctx, (r) => { var _a; return hpSheet(ctx, mode, { ...st, note: [st.note, ((_a = r.out) === null || _a === void 0 ? void 0 : _a.conc) && concWords(ctx, r.out.conc)].filter(Boolean).join(' ') }); });
            if (due)
                box.append(due);
            if (st.note) {
                const p = el('p', 'ft-note');
                defenseInto(ctx, p, st.note);
                box.append(p);
            }
            if (st.after) {
                const list = st.after.list.filter((o) => o.can);
                if (list.length) {
                    box.append(moreMark(el('h3', 'ft-h3', st.after.title || 'Можно сейчас'), 'на урон можно ответить'));
                    offerTiles(ctx, box, list);
                }
            }
            const stack = el('div', 'hp-stack');
            box.classList.add('is-hp');
            for (const k of [mode, ...modes.map((x) => x[0]).filter((x) => x !== mode)]) {
                const pane = el('div', 'hp-pane');
                pane.dataset.mode = k;
                if (k !== mode) {
                    pane.classList.add('hp-ghost');
                    pane.inert = true;
                    pane.setAttribute('aria-hidden', 'true');
                }
                stack.append(pane);
                if (k === 'death')
                    deathPart(ctx, pane);
                else if (k === 'hurt')
                    hurtPart(ctx, pane, k === mode && !!st.note);
                else
                    numPart(ctx, pane, (k));
            }
            box.append(stack);
            fixHeight(box, stack);
            const inp = (stack.querySelector('.fld-num'));
            if (inp && !st.note && byMouse())
                requestAnimationFrame(() => { if (inp.isConnected)
                    inp.focus({ preventScroll: true }); });
        },
    });
}
function fixHeight(box, stack) {
    const layer = (box.closest('.drawer-layer'));
    const hidden = !!(layer === null || layer === void 0 ? void 0 : layer.hidden);
    if (layer && hidden)
        layer.hidden = false;
    const h = Math.max(...[...stack.children].map((p) => p.scrollHeight));
    if (layer && hidden)
        layer.hidden = true;
    if (h > 0)
        stack.style.flexBasis = `${Math.ceil(h)}px`;
    for (const p of [...stack.children])
        if (p.classList.contains('hp-ghost'))
            p.remove();
}
export function defenseWords(sheet, what, when) {
    var _a, _b;
    const type = when === 'before' ? what : what.type;
    const word = dmgWord(type);
    const from = (k) => {
        var _a, _b;
        const f = ((_b = (_a = sheet.defense) === null || _a === void 0 ? void 0 : _a.from) === null || _b === void 0 ? void 0 : _b[`${k}.${type}`]) || (when === 'after' ? what.from : []) || [];
        return f.length ? ` (${DEF_MARK}${k}.${type}${DEF_MARK})` : '';
    };
    const HOW = { imm: 'урона не будет', res: 'урон вдвое меньше', vuln: 'урон вдвое больше' };
    const NAME = { imm: 'Иммунитет', res: 'Сопротивление', vuln: 'Уязвимость' };
    const k = when === 'after' ? what.k : ['imm', 'res', 'vuln'].filter((x) => { var _a, _b; return (_b = (_a = sheet.defense) === null || _a === void 0 ? void 0 : _a[x]) === null || _b === void 0 ? void 0 : _b.includes(type); });
    const list = Array.isArray(k) ? k : [k];
    if (list.includes('imm'))
        return `${NAME.imm} к виду «${word}»${from('imm')}: ${when === 'after' ? 'урона нет' : HOW.imm}${when === 'after' ? (what.back ? `, вам вернулось ${what.back} ${plural(what.back, 'хит', 'хита', 'хитов')}` : '') : ((_b = (_a = sheet.defense) === null || _a === void 0 ? void 0 : _a.absorb) === null || _b === void 0 ? void 0 : _b.includes(type)) ? ', а половина вернётся хитами' : ''}.`;
    if (list.includes('both') || (list.includes('res') && list.includes('vuln')))
        return `Сопротивление и уязвимость к виду «${word}» гасят друг друга: урон как есть.`;
    if (list.includes('res'))
        return `${NAME.res} к виду «${word}»${from('res')}: ${when === 'after' ? 'урон уменьшен вдвое' : HOW.res}.`;
    if (list.includes('vuln'))
        return `${NAME.vuln} к виду «${word}»${from('vuln')}: ${when === 'after' ? 'урон удвоен' : HOW.vuln}.`;
    const cut = when === 'before' ? [...cutsOf(sheet, type), ...askedOf(sheet, type)] : [];
    if (cut.length)
        return `${cut.join('. ')}.`;
    return `К виду «${word}» особой защиты нет: урон как есть.`;
}
function cutsOf(sheet, type) {
    var _a;
    const fit = (h) => { var _a; return h.k === 'dmg.taken' && (!((_a = h.roll) === null || _a === void 0 ? void 0 : _a.length) || fitsRoll(h, { type: [type] })); };
    const sure = (((_a = sheet.changes) === null || _a === void 0 ? void 0 : _a.get('dmg.taken', { type: [type] }, sheet.hpOk)) || []).map((e) => ({ e, ask: [] }));
    const maybe = (sheet.hints || []).filter(fit).map((e) => ({ e, ask: e.ask || [] }));
    return [...sure, ...maybe].map(({ e, ask }) => { var _a; return ({ n: ((_a = e.src) === null || _a === void 0 ? void 0 : _a.n) || '', v: sheet.valueOf(e), ask }); }).filter((x) => x.v < 0)
        .map((x) => `${x.n}: урон меньше на ${-x.v}${x.ask.length ? `, если ${condsText(x.ask).join(' и ')}` : ''}`);
}
function askedOf(sheet, type) {
    return (sheet.hints || []).filter((h) => ['imm', 'res', 'vuln'].some((k) => h.k === `${k}.${type}` || h.k === `${k}.all`))
        .map((h) => { var _a; return `${((_a = h.src) === null || _a === void 0 ? void 0 : _a.n) || ''}: ${{ imm: 'урона не будет', res: 'урон вдвое меньше', vuln: 'урон вдвое больше' }[(h.k.split('.')[0])]}, если ${condsText(h.ask).join(' и ')}`; });
}
const DEF_MARK = '\u0001';
export function defenseInto(ctx, box, text) {
    const bits = String(text).split(DEF_MARK);
    box.replaceChildren();
    bits.forEach((b, i) => {
        var _a, _b, _c, _d, _e, _f;
        if (!(i % 2)) {
            if (b)
                box.append(b);
            return;
        }
        const src = (_c = (_b = (_a = ctx.sheet) === null || _a === void 0 ? void 0 : _a.defense) === null || _b === void 0 ? void 0 : _b.src) === null || _c === void 0 ? void 0 : _c[b];
        if (src === null || src === void 0 ? void 0 : src.length)
            box.append(srcLinks(ctx, src));
        else
            box.append((((_f = (_e = (_d = ctx.sheet) === null || _d === void 0 ? void 0 : _d.defense) === null || _e === void 0 ? void 0 : _e.from) === null || _f === void 0 ? void 0 : _f[b]) || []).join(', '));
    });
}
function halfWords(raw, roll = '') {
    if ((raw === null || raw === void 0 ? void 0 : raw.less) === 'all')
        return 'урона нет';
    if ((raw === null || raw === void 0 ? void 0 : raw.less) !== undefined)
        return raw.less === 'roll' ? (roll && !/[(]/.test(roll) ? `урон меньше на ${dd(roll)}` : 'урон меньше на выпавшее') : 'урон меньше';
    if ((raw === null || raw === void 0 ? void 0 : raw.hook) === 'void-dmg')
        return raw.back === 'all' ? 'урона нет, хиты вернутся на столько же' : raw.back === 'half' ? 'урона нет, хиты вернутся на половину' : 'урона нет';
    if ((raw === null || raw === void 0 ? void 0 : raw.hook) === 'soak-dmg')
        return 'сначала урон примут временные хиты';
    if ((raw === null || raw === void 0 ? void 0 : raw.hook) === 'half-dmg')
        return onlyFromAttack(raw) ? 'урон атаки вдвое' : 'урон вдвое';
    return 'сопротивление этому урону';
}
function thrownBack(ctx, id) {
    var _a, _b;
    const raw = (x) => { var _a; return (_a = ctx.rules.acts.get(x)) === null || _a === void 0 ? void 0 : _a.a; };
    if (!id || !((_b = (_a = raw(id)) === null || _a === void 0 ? void 0 : _a.eff) === null || _b === void 0 ? void 0 : _b.onZero))
        return null;
    const a = ctx.sheet.acts.find((x) => { var _a; return x.row && x.ok !== false && ((_a = raw(x.id)) === null || _a === void 0 ? void 0 : _a.ends) === id; });
    if (!a)
        return null;
    return { id: a.id, kind: 'act', n: a.n, can: (raw(a.id).pay || []).every((p) => { var _a, _b, _c; return !p.res || ((_b = (_a = ctx.sheet.res[p.res]) === null || _a === void 0 ? void 0 : _a.left) !== null && _b !== void 0 ? _b : 0) >= ((_c = p.n) !== null && _c !== void 0 ? _c : 1); }) };
}
function hurtPart(ctx, box, done) {
    var _a, _b, _c;
    const hit = offers(ctx.hero, { t: 'hit' }, ctx.rules);
    const rawOf = (id) => { var _a, _b, _c; return (_b = (_a = ctx.rules.acts.get(id)) === null || _a === void 0 ? void 0 : _a.a) !== null && _b !== void 0 ? _b : (((_c = ctx.rules.spells.get(id)) === null || _c === void 0 ? void 0 : _c.less) !== undefined ? ctx.rules.spells.get(id) : undefined); };
    const halves = (id) => withDamage(rawOf(id));
    const lessNow = new Map();
    for (const t of ['hit', 'damage', 'fall']) {
        for (const o of offers(ctx.hero, { t }, ctx.rules).list)
            if (o.can && ((_a = rawOf(o.id)) === null || _a === void 0 ? void 0 : _a.less) !== undefined && !lessNow.has(o.id))
                lessNow.set(o.id, o);
    }
    const onMe = (a) => { var _a, _b; return !a.from || ((_b = (_a = (ctx.hero.state.act || []).find((x) => x.id === a.from)) === null || _a === void 0 ? void 0 : _a.opts) === null || _b === void 0 ? void 0 : _b.self) !== false; };
    const dodgeActs = ctx.sheet.acts.filter((a) => { var _a, _b, _c, _d; return a.ok !== false && halves(a.id) && (((_a = rawOf(a.id)) === null || _a === void 0 ? void 0 : _a.less) !== undefined ? lessNow.has(a.id) && onMe(a) : ((_c = (_b = ctx.sheet.res[a.id]) === null || _b === void 0 ? void 0 : _b.left) !== null && _c !== void 0 ? _c : 1) > 0 && (a.cost !== 'reaction' || ((_d = rawOf(a.id)) === null || _d === void 0 ? void 0 : _d.cost) === 'free' || costOpen(ctx, 'reaction'))); })
        .concat([...lessNow.values()].filter((o) => o.kind === 'spell'));
    const halfSave = ctx.sheet.acts.some((a) => { var _a; return a.ok !== false && ([]).concat((_a = rawOf(a.id)) === null || _a === void 0 ? void 0 : _a.when).includes('half-save'); });
    const halfActs = ctx.sheet.acts.filter((a) => { var _a; return a.ok !== false && ([]).concat((_a = rawOf(a.id)) === null || _a === void 0 ? void 0 : _a.when).includes('half-save'); });
    const calmBy = halfActs.length && halfActs.every((a) => { var _a; return (_a = rawOf(a.id)) === null || _a === void 0 ? void 0 : _a.okOnly; }) ? rawOf(halfActs[0].id).n : '';
    hit.list = hit.list.filter((o) => { var _a; return o.can && (!halves(o.id) || ([]).concat((_a = rawOf(o.id)) === null || _a === void 0 ? void 0 : _a.when).includes('other-roll')); });
    if (hit.list.length && !done) {
        const sec = el('div', 'ft-before');
        sec.append(el('h3', 'ft-h3', 'По вам попали? До урона можно ответить'));
        offerTiles(ctx, sec, hit.list);
        box.append(sec);
    }
    const { lab, inp } = numField('Сколько урона');
    box.append(lab);
    if (!done) {
        remind(ctx, box, 'hurt');
        remind(ctx, box, 'fall', undefined, { pre: 'если упали, ' });
    }
    const ward = done ? null : wardRows(ctx, box, inp, (n) => (dodge || also.size ? null : { t: 'hp.damage', n, ...(type ? { type } : {}), ...(dex ? { dex } : {}) }));
    const cuts = el('div', 'ft-cuts');
    box.append(cuts);
    box.append(el('h3', 'ft-h3', 'Вид урона'));
    let type;
    const defNote = el('p', 'drawer-text ft-def');
    const showDef = () => defenseInto(ctx, defNote, type ? defenseWords(ctx.sheet, type, 'before') : 'Вид урона важен для сопротивлений: не помните — не выбирайте.');
    const defOf = (k) => ['imm', 'res', 'vuln'].find((x) => { var _a, _b; return (_b = (_a = ctx.sheet.defense) === null || _a === void 0 ? void 0 : _a[x]) === null || _b === void 0 ? void 0 : _b.includes(k); });
    const defWord = (k) => ({ imm: 'иммунитет: урона нет', res: 'сопротивление: вдвое', vuln: 'уязвимость: вдвое больше' }[defOf(k) || ''] || '');
    const kinds = dmgPicks(Object.keys(DAMAGE), { label: 'Вид урона', gist: defWord, set: (k, on) => { type = on ? k : undefined; showDef(); dodgeFit(); ward === null || ward === void 0 ? void 0 : ward(); } });
    for (const b of ([...kinds.children])) {
        const d = defOf(String(b.dataset.dmg));
        if (d)
            b.dataset.def = d;
    }
    box.append(kinds);
    showDef();
    box.append(defNote);
    let dex;
    let dodge;
    const also = new Set();
    let dexSw = null;
    let dodgeSw = null;
    const dodgeFit = () => {
        var _a, _b;
        for (const a of dodgeActs) {
            const only = (_b = /^type:([a-z|]+)$/.exec(String(((_a = rawOf(a.id)) === null || _a === void 0 ? void 0 : _a.if) || ''))) === null || _b === void 0 ? void 0 : _b[1].split('|');
            const b = only && (dodgeSw === null || dodgeSw === void 0 ? void 0 : dodgeSw.querySelector(`[data-act="${a.id}"]`));
            if (!b)
                continue;
            const fits = type !== undefined && only.includes(type);
            (b).hidden = !fits;
            if (!fits) {
                if (dodge === a.id)
                    dodge = undefined;
                also.delete(a.id);
            }
        }
        if (dodgeSw)
            dodgeSw.hidden = ![...dodgeSw.querySelectorAll('.mode-sw-b')].some((b) => !((b).hidden));
        mark();
    };
    const mark = () => {
        if (dexSw)
            modeShow(dexSw, dex);
        if (dodgeSw)
            modeShow(dodgeSw, [...(dodge ? [dodge] : []), ...also]);
        ward === null || ward === void 0 ? void 0 : ward();
    };
    if (halfSave) {
        const row = el('div', 'ft-half-b');
        row.hidden = true;
        const ask = manySwitch([{ v: 'half', n: calmBy ? 'Урон от магии со спасброском «на половину»' : 'Урон от эффекта со спасброском Ловкости «на половину»' }], (_, open) => {
            row.hidden = !open;
            if (!open) {
                dex = undefined;
                mark();
            }
        }, { label: 'Урон от эффекта со спасброском', hide: true, key: 'half' });
        dexSw = modeSwitch([{ v: 'ok', n: 'Спасбросок удался' }, { v: 'fail', n: 'Спасбросок провален' }], dex, (k) => { dex = k; if (dex)
            dodge = undefined; mark(); }, { label: calmBy ? 'Спасбросок' : 'Спасбросок Ловкости', hide: true, off: true, key: 'dex' });
        row.append(dexSw);
        box.append(ask, row);
        const hint = el('p', 'drawer-text');
        hint.textContent = calmBy ? `Впишите полный урон, который назвал мастер. ${calmBy}: спасбросок удался, урона нет; провален, проходит весь.`
            : halfActs.some((a) => { var _a; return (_a = rawOf(a.id)) === null || _a === void 0 ? void 0 : _a.okOnly; }) ? 'Впишите полный урон, который назвал мастер. Успех убирает его совсем. При провале от Ловкости Увёртливость оставит половину.'
                : 'Впишите полный урон, который назвал мастер: Увёртливость сама оставит половину или ноль.';
        row.append(hint);
    }
    if (dodgeActs.length) {
        const freeOf = (id) => { var _a; return ((_a = rawOf(id)) === null || _a === void 0 ? void 0 : _a.cost) === 'free'; };
        dodgeSw = manySwitch(dodgeActs.map((a) => { var _a, _b, _c; return ({ v: a.id, n: `${((_a = rawOf(a.id)) === null || _a === void 0 ? void 0 : _a.n) || ((_b = a.src) === null || _b === void 0 ? void 0 : _b.n) || a.n}: ${halfWords(rawOf(a.id), (_c = lessNow.get(a.id)) === null || _c === void 0 ? void 0 : _c.roll)}${freeOf(a.id) ? '' : ', тратит реакцию'}`, data: { act: a.id } }); }), (id, yes) => {
            if (freeOf(id)) {
                if (yes)
                    also.add(id);
                else
                    also.delete(id);
            }
            else {
                dodge = yes ? id : undefined;
                if (dodge && onlyFromAttack(rawOf(id)))
                    dex = undefined;
            }
            mark();
        }, { label: 'Чем уменьшить урон', hide: true, key: 'dodge', cols: 1 });
        cuts.append(dodgeSw);
        dodgeFit();
        for (const a of dodgeActs) {
            const o = lessNow.get(a.id);
            if ((_b = o === null || o === void 0 ? void 0 : o.ask) === null || _b === void 0 ? void 0 : _b.length)
                cuts.append(el('p', 'drawer-text ft-def ft-dodge-if', `${dodgeActs.length > 1 ? `${((_c = rawOf(a.id)) === null || _c === void 0 ? void 0 : _c.n) || a.n}: если` : 'Если'} ${o.ask.join('; ')}.`));
        }
    }
    const out = el('p', 'ft-note');
    const by = () => {
        const all = [...(dodge ? [dodge] : []), ...also];
        return all.length ? { dodge: true, by: all[0], ...(all.length > 1 ? { also: all.slice(1) } : {}) } : {};
    };
    const send = (extra = {}) => {
        const n = Number(inp.value);
        if (!Number.isInteger(n) || n <= 0) {
            out.textContent = 'Впишите, сколько урона назвал мастер.';
            inp.focus();
            return;
        }
        const cmd = { t: 'hp.damage', n, later: true, ...(type ? { type } : {}), ...(dex ? { dex } : {}), ...by(), ...extra };
        let first;
        let conc;
        let closed = false;
        const dice = (x) => (x.events || []).some((e) => { var _a; return e.t === 'roll' && ((_a = e.dice) === null || _a === void 0 ? void 0 : _a.length); });
        const r = ctx.play(cmd, (r2) => {
            var _a;
            if (r2.cancelled) {
                if (!closed)
                    hpSheet(ctx, 'hurt');
                else
                    ctx.redraw();
                return;
            }
            if (r2.no)
                return;
            if (((_a = r2.out) === null || _a === void 0 ? void 0 : _a.taken) !== undefined)
                first = r2;
            ctx.redraw();
            if (!closed)
                shown(first);
            askConc(r2);
        });
        if (r.no) {
            if (r.no.need) {
                askNeed(ctx, out, r.no, cmd, (c2) => send({ ...extra, ...(c2.opts ? { opts: c2.opts } : {}), ...(r.no.need.field in c2 ? { [r.no.need.field]: c2[r.no.need.field] } : {}) }));
                return;
            }
            out.textContent = r.no.n;
            return;
        }
        first = r;
        ctx.redraw();
        shown(r);
        askConc(r);
        function askConc(r) {
            var _a;
            if (((_a = r.out) === null || _a === void 0 ? void 0 : _a.concDue) === undefined)
                return;
            const go = () => concDone(ctx.play({ t: 'conc.check', due: true }, concDone));
            if (dice(r) && ctx.useOn())
                ctx.trayAsk([{ n: `Спасбросок концентрации, Сл ${r.out.concDue}`, main: true, go }]);
            else
                go();
        }
        function concDone(r) {
            var _a;
            if ((_a = r.out) === null || _a === void 0 ? void 0 : _a.conc)
                conc = r.out.conc;
            if (r.no)
                conc = undefined;
            ctx.redraw();
            if (!closed || r.cancelled) {
                closed = false;
                shown(first);
            }
        }
        function shown(r) {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s;
            const sh = ctx.sheet;
            const wd = r.out.ward;
            const caught = [];
            const parts = [!(wd === null || wd === void 0 ? void 0 : wd.took) ? `Получено ${(_a = r.out.taken) !== null && _a !== void 0 ? _a : n}.` : r.out.taken ? `Защита приняла ${wd.took}, вам досталось ${r.out.taken}.` : `Защита приняла весь урон: ${wd.took}.`];
            for (const x of r.out.less || []) {
                const name = x.n || ((_b = rawOf(x.act)) === null || _b === void 0 ? void 0 : _b.n) || ((_c = sh.acts.find((a) => a.id === x.act)) === null || _c === void 0 ? void 0 : _c.n) || '';
                const back = x.cut >= x.from ? thrownBack(ctx, x.act) : null;
                parts.push(x.cut >= x.from ? `«${name}»: урон снят целиком.${back ? ' Снаряд пойман.' : ''}` : `«${name}»: урон меньше на ${x.cut}.`);
                if (back === null || back === void 0 ? void 0 : back.can)
                    caught.push(back);
            }
            if (r.out.crumb)
                parts.push(`«${r.out.crumb}»: вещь рассыпалась, урона нет.`);
            else if (r.out.soak) {
                const left = ctx.hero.state.hp.temp || 0;
                parts.push(`«${(_d = rawOf(r.out.soak.act)) === null || _d === void 0 ? void 0 : _d.n}»: временные хиты приняли ${r.out.soak.thp - left}, осталось ${left}.`);
            }
            else if (((_e = r.out.less) === null || _e === void 0 ? void 0 : _e.some((x) => x.act)) || (r.out.less && !dodge && !dex)) {
                if (r.out.def)
                    parts.push(defenseWords(ctx.sheet, r.out.def, 'after'));
            }
            else if (dodge && ((_f = rawOf(dodge)) === null || _f === void 0 ? void 0 : _f.hook) === 'void-dmg')
                parts.push(`${(_g = rawOf(dodge)) === null || _g === void 0 ? void 0 : _g.n}: урона нет.${r.out.healed ? ` Хитов вернулось: ${r.out.healed}.` : ''}`);
            else if (dodge)
                parts.push(`${(_h = rawOf(dodge)) === null || _h === void 0 ? void 0 : _h.n}: урон вдвое.`);
            else if (dex) {
                if (((_j = r.out.taken) !== null && _j !== void 0 ? _j : n) === 0)
                    parts.push('Спасбросок удался: урона нет.');
            }
            else if (r.out.def)
                parts.push(defenseWords(ctx.sheet, r.out.def, 'after'));
            else if (((_k = r.out.taken) !== null && _k !== void 0 ? _k : n) < (wd ? wd.rest : n))
                parts.push('Часть урона поглотили временные хиты.');
            if (typeof r.out.kept === 'string')
                parts.push(`«${((_l = ctx.rules.spells.get(r.out.kept)) === null || _l === void 0 ? void 0 : _l.n) || ((_m = rawOf(r.out.kept)) === null || _m === void 0 ? void 0 : _m.n) || ((_p = (_o = sh.acts.find((a) => a.id === r.out.kept)) === null || _o === void 0 ? void 0 : _o.src) === null || _p === void 0 ? void 0 : _p.n)}»: вместо 0 у вас остался 1 хит${r.out.keptHeal ? ` и сразу вернулось ещё ${r.out.keptHeal}` : ''}.`);
            if (r.out.woke)
                parts.push(`Урон вас разбудил: «${r.out.woke.join('», «')}» больше не действует.${(sh.cond || []).includes('prone') ? ' Вы лежите: чтобы встать, снимите «Сбитый с ног».' : ''}`);
            if (r.out.hardy)
                parts.push('Неутомимый: облик удержался на 1 хите. Снова так сможет после отдыха.');
            const plain = parts.length === 1;
            if (conc)
                parts.push(concWords(ctx, conc));
            const waits = !conc && !!((_r = (_q = ctx.hero.state) === null || _q === void 0 ? void 0 : _q.concDue) === null || _r === void 0 ? void 0 : _r.length);
            const after = offers(ctx.hero, { t: 'damage', n: (_s = r.out.taken) !== null && _s !== void 0 ? _s : n, ...(type ? { type } : {}) }, ctx.rules);
            after.list = after.list.filter((o) => !halves(o.id));
            after.list.push(...caught);
            if (typeof r.out.kept === 'string')
                after.list.push(...offers(ctx.hero, { t: 'kept' }, ctx.rules).list.filter((o) => !o.auto));
            if (sh.hp.cur <= 0)
                after.list.push(...offers(ctx.hero, { t: 'zero' }, ctx.rules).list.filter((o) => !o.auto));
            if (plain && !waits && sh.hp.cur > 0 && !after.list.some((o) => o.can)) {
                closed = true;
                ctx.drawer.hide();
                return;
            }
            hpSheet(ctx, sh.hp.cur > 0 ? 'hurt' : 'death', { note: parts.join(' '), after: after.list.length ? { list: after.list, title: 'Можно ответить сейчас' } : undefined });
        }
    };
    tipRow(ctx, box, ['res', 'temp', 'conc', 'zero']);
    const go = deedBtn('Записать урон', () => send());
    const stick = el('div', 'ft-sticky');
    stick.append(go, out);
    box.append(stick);
}
function numPart(ctx, box, mode) {
    const { lab, inp } = numField(mode === 'heal' ? 'Сколько вылечили' : 'Сколько временных хитов');
    box.append(lab);
    if (mode === 'heal')
        remind(ctx, box, 'heal');
    const out = el('p', 'ft-note');
    const care = selfCare(ctx.hero, mode, ctx.rules);
    if (care.length) {
        box.append(el('h3', 'ft-h3', mode === 'heal' ? 'Или вылечите себя сами' : 'Или дайте их себе сами'));
        offerTiles(ctx, box, care, { self: true });
    }
    if (mode === 'temp')
        box.append(el('p', 'hp-rule', 'Временные хиты тратятся первыми и не складываются: остаётся больший запас.'));
    const free = el('div', 'hp-free');
    free.append(hpArt(mode));
    box.append(free);
    const go = deedBtn(mode === 'heal' ? 'Вылечить' : 'Получить временные хиты', () => {
        const n = Number(inp.value);
        if (!Number.isInteger(n) || n <= 0) {
            out.textContent = 'Впишите число.';
            inp.focus();
            return;
        }
        const send = (cmd) => {
            var _a, _b;
            const r = ctx.play(cmd);
            if ((_a = r.no) === null || _a === void 0 ? void 0 : _a.need) {
                askNeed(ctx, out, r.no, cmd, send);
                return;
            }
            if (r.no) {
                out.textContent = r.no.n;
                return;
            }
            ctx.redraw();
            hpSheet(ctx, mode, { note: mode === 'heal' ? `Вылечено ${(_b = r.out.healed) !== null && _b !== void 0 ? _b : n}. Хиты: ${ctx.sheet.hp.cur} из ${ctx.sheet.hp.max}.` : `Временные хиты: ${ctx.sheet.hp.temp}.` });
        };
        send({ t: mode === 'heal' ? 'hp.heal' : 'hp.temp', n });
    });
    const stick = el('div', 'ft-sticky hp-foot');
    stick.append(go, out);
    box.append(stick);
}
function hpArt(mode) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', `hp-art hp-art-${mode}`);
    svg.setAttribute('viewBox', '0 0 200 120');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = mode === 'heal' ? HEAL_ART : TEMP_ART;
    return svg;
}
const HEAL_ART = `
<defs>
  <radialGradient id="hpGlowH" cx="50%" cy="58%" r="50%"><stop offset="0" stop-color="var(--art-heal-halo)" stop-opacity=".34"/><stop offset=".55" stop-color="var(--art-heal-halo-lo)" stop-opacity=".1"/><stop offset="1" stop-color="var(--art-heal-halo-lo)" stop-opacity="0"/></radialGradient>
  <linearGradient id="hpLeaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--art-heal-leaf-hi)"/><stop offset="1" stop-color="var(--art-heal-leaf-lo)"/></linearGradient>
</defs>
<ellipse cx="100" cy="70" rx="92" ry="52" fill="url(#hpGlowH)"/>
<g fill="none" stroke="var(--art-heal-stem)" stroke-linecap="round" stroke-opacity=".55">
  <path d="M100 116 C 99 96, 96 80, 101 62 S 106 34, 100 18" stroke-width="2.2"/>
</g>
<g fill="url(#hpLeaf)" fill-opacity=".42" stroke="var(--art-heal-leaf-rim)" stroke-opacity=".5" stroke-width=".8">
  <path d="M100 92 C 86 92, 72 84, 66 72 C 80 70, 94 78, 100 92 Z"/>
  <path d="M101 80 C 114 80, 128 72, 134 60 C 120 58, 106 66, 101 80 Z"/>
  <path d="M101 62 C 90 60, 80 52, 77 42 C 89 42, 98 50, 101 62 Z"/>
  <path d="M102 48 C 112 46, 120 38, 122 29 C 112 29, 104 37, 102 48 Z"/>
  <path d="M100 19 C 95 14, 95 7, 100 2 C 105 7, 105 14, 100 19 Z"/>
</g>
<g stroke="var(--art-heal-vein)" stroke-opacity=".45" stroke-width=".7" stroke-linecap="round">
  <path d="M98 89 L 72 73"/><path d="M103 78 L 128 61"/><path d="M99 60 L 81 44"/><path d="M104 46 L 119 31"/>
</g>
<g fill="var(--art-heal-dust)" fill-opacity=".55">
  <circle cx="62" cy="40" r="1.4"/><circle cx="142" cy="44" r="1.1"/><circle cx="128" cy="18" r="1"/><circle cx="74" cy="22" r="0.9"/><circle cx="150" cy="80" r="1.2"/><circle cx="52" cy="86" r="1"/>
</g>`;
const TEMP_ART = `
<defs>
  <radialGradient id="hpGlowT" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="var(--art-ward-halo)" stop-opacity=".22"/><stop offset=".6" stop-color="var(--art-ward-halo-lo)" stop-opacity=".06"/><stop offset="1" stop-color="var(--art-ward-halo-lo)" stop-opacity="0"/></radialGradient>
</defs>
<ellipse cx="100" cy="60" rx="80" ry="54" fill="url(#hpGlowT)"/>
<g fill="none" stroke="var(--art-ward-ring)" stroke-linecap="round">
  <circle cx="100" cy="60" r="46" stroke-opacity=".12" stroke-width=".8"/>
  <circle cx="100" cy="60" r="35" stroke-opacity=".22" stroke-width="1.2" stroke-dasharray="7 6"/>
  <circle cx="100" cy="60" r="24" stroke-opacity=".3" stroke-width="1"/>
</g>
<path d="M100 45 C 109 48, 113 49, 113 55 C 113 64, 107 70, 100 74 C 93 70, 87 64, 87 55 C 87 49, 91 48, 100 45 Z" fill="var(--art-ward-core)" fill-opacity=".14" stroke="var(--art-ward-core-rim)" stroke-opacity=".38" stroke-width=".9"/>
<path d="M100 51 C 104 55, 106 59, 100 68 C 94 59, 96 55, 100 51 Z" fill="var(--art-ward-heart)" fill-opacity=".22"/>
<g fill="var(--art-ward-dust)" fill-opacity=".35">
  <circle cx="100" cy="14" r="1.1"/><circle cx="146" cy="60" r="1.1"/><circle cx="100" cy="106" r="1.1"/><circle cx="54" cy="60" r="1.1"/>
  <circle cx="125" cy="31" r=".8"/><circle cx="125" cy="89" r=".8"/><circle cx="75" cy="89" r=".8"/><circle cx="75" cy="31" r=".8"/>
</g>`;
const SECOND_CHANCE = '«Второй шанс» дикой магии ещё действует: вы сразу возвращаетесь к жизни в новом теле, как после «Реинкарнации». Спросите мастера, сколько у вас хитов, и нажмите «Меня воскресил мастер».';
function deadPart(ctx, box) {
    box.append(deathPips(ctx.sheet.death));
    const back = offers(ctx.hero, { t: 'dead' }, ctx.rules).list.filter((x) => x.can && !x.auto);
    if (back.length) {
        box.append(el('h3', 'ft-h3', 'Вас может вернуть'));
        offerTiles(ctx, box, back);
    }
    say(box, `Спасброски и лечение уже не помогут. ${back.length ? 'Кроме этого, вернуть' : 'Вернуть'} героя может только мастер.`);
    if ((ctx.hero.state.act || []).some((a) => a.id === 'surge-91'))
        say(box, SECOND_CHANCE);
    const out = el('p', 'ft-note');
    const { lab, inp } = numField('Хитов после возвращения');
    inp.min = '1';
    inp.value = '1';
    const up = deedBtn('Меня воскресил мастер', () => {
        const n = Math.max(1, Math.floor(Number(inp.value) || 1));
        const r = ctx.play({ t: 'death.revive', n });
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        hpSheet(ctx, 'hurt', { note: `Мастер вернул вас: ${ctx.sheet.hp.cur} ${plural(ctx.sheet.hp.cur, 'хит', 'хита', 'хитов')}. Спасброски от смерти сброшены.` });
    });
    box.append(lab, up);
    if (ctx.canUndo) {
        box.append(softBtn('Ошибка: отменить последний шаг', () => {
            const r = ctx.play({ t: 'undo' });
            if (r.no) {
                out.textContent = r.no.n;
                return;
            }
            ctx.redraw();
            hpSheet(ctx, ctx.sheet.hp.cur > 0 ? 'hurt' : 'death', { note: `Последний шаг отменён. Хиты: ${ctx.sheet.hp.cur} из ${ctx.sheet.hp.max}.` });
        }));
    }
    box.append(out);
}
function deathPart(ctx, box) {
    const z = zeroState(ctx.sheet);
    if (z === 'dead') {
        deadPart(ctx, box);
        return;
    }
    const d = ctx.sheet.death || { ok: 0, fail: 0 };
    box.append(deathPips(d));
    if (z === 'stable') {
        say(box, 'Вы стабильны: спасброски от смерти больше не нужны. Очнётесь, когда вылечат, или через 1к4 часа с 1 хитом. Если снова ранят, спасброски начнутся заново.');
        return;
    }
    say(box, 'В начале своего хода бросьте спасбросок от смерти: 10 и больше — успех, меньше — провал. Три успеха — вы стабильны, три провала — смерть. 20 на кубике — встаёте с 1 хитом, 1 — два провала. Урон при 0 хитов — провал, критический — два.');
    remind(ctx, box, 'zero');
    const out = el('p', 'ft-note');
    const roll = deedBtn('Спасбросок от смерти', () => {
        const shown = (r) => {
            ctx.redraw();
            const e = (r.events || []).find((x) => x.t === 'roll');
            const m = e ? rollMeaning(e, r.events || []) : '';
            hpSheet(ctx, ctx.sheet.hp.cur > 0 ? 'hurt' : 'death', { note: e ? `Выпало ${e.total}${m ? `: ${m.charAt(0).toLowerCase()}${m.slice(1)}` : ''}.` : '' });
        };
        const r = ctx.play({ t: 'roll.death' }, shown);
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        shown(r);
    });
    const stab = softBtn('Меня стабилизировали', () => {
        const r = ctx.play({ t: 'death.stable' });
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        hpSheet(ctx, 'death', { note: 'Вы стабильны: спасброски больше не нужны. Через 1к4 часа очнётесь с 1 хитом, если раньше не вылечат.' });
    });
    box.append(roll, stab);
    box.append(out);
}
export function offerTiles(ctx, box, list, o = {}) {
    var _a;
    const wrap = el('div', 'ft-new ft-can');
    const grid = el('div', 'm2-grid');
    for (const x of list) {
        const sp = x.kind === 'spell' ? ctx.sheet.spells.find((s) => s.id === x.id) : null;
        const act = x.kind === 'act' ? ctx.sheet.acts.find((a) => a.id === x.id) : null;
        const t = sp ? { kind: 'spell', rec: ctx.rules.spells.get(x.id), sp } : act ? { kind: 'act', act } : null;
        if (!t)
            continue;
        const cell = el('div', 'ft-can-c');
        cell.dataset.can = x.id;
        cell.append(tile(ctx, t, () => (sp ? spellSheet(ctx, t, o.self ? { self: true } : {}) : actSheet(ctx, act, undefined, undefined, o.self))));
        if (x.item && x.n.startsWith('Свиток: '))
            cell.append(el('span', 'ft-can-w', x.n));
        if ((_a = x.ask) === null || _a === void 0 ? void 0 : _a.length)
            cell.append(el('span', 'ft-can-w', `Если ${x.ask.join('; ')}.`));
        if (!x.can && x.no)
            cell.append(el('span', 'ft-can-w ft-no', x.no.n));
        grid.append(cell);
    }
    wrap.append(grid);
    box.append(wrap);
    requestAnimationFrame(() => wholeWords(wrap));
}
function offersBlock(ctx, box, o, done, bare) {
    var _a, _b;
    const sec = el('div', 'ft-offers');
    if (!bare)
        sec.append(el('h3', 'ft-h3', o.title || 'Можно сейчас'));
    for (const x of o.list) {
        const acts = [];
        if (x.can && !x.auto && ((_a = x.cmd) === null || _a === void 0 ? void 0 : _a.t)) {
            const b = deedBtn(((_b = x.slots) === null || _b === void 0 ? void 0 : _b.length) ? `Ячейкой ${roman(x.cmd.slot)}` : x.cmd.via === 'pact' ? 'Ячейкой договора' : 'Сделать', () => {
                const r = ctx.play(x.cmd);
                ctx.redraw();
                done(r.no ? r.no.n : `${x.n}: готово.${rollsLine(ctx, r)}`);
            });
            acts.push(b);
        }
        const card = workRow(offerName(x), offerSay(x, 'Если'), acts, 'ft-offer');
        if (!x.can)
            card.classList.add('is-no');
        sec.append(card);
    }
    box.append(sec);
}
function offerName(x, inside) {
    const sign = costSign(x.cost);
    const n = inside ? nameNode(x.n, '', true) : nameNode(x.n);
    return sign ? [sign, ' ', n] : [n];
}
function offerSay(x, lead, bare) {
    var _a;
    const facts = offerFacts(x);
    return [
        ...(facts ? [facts] : []),
        ...(((_a = x.ask) === null || _a === void 0 ? void 0 : _a.length) ? [el('span', 'ft-ask', `${lead} ${x.ask.join('; ')}.`)] : []),
        ...(!bare && !x.can && x.no ? [el('span', 'ft-no', x.no.n)] : []),
    ];
}
function offerFacts(x) {
    var _a;
    const p = [];
    if (x.auto)
        p.push('само');
    if (x.pay)
        p.push(x.pay);
    if ((_a = x.dmg) === null || _a === void 0 ? void 0 : _a.length)
        p.push(x.dmg.map((d) => `${dd(d.d)} ${dmgWord(d.t)}`.trim()).join(' + '));
    if (x.save)
        p.push(`спасбросок ${AB_SAVE[x.save.ab] || x.save.ab}, Сл ${x.save.dc}`);
    if (x.roll)
        p.push(`кость ${dd(x.roll)}${x.rollAdv ? ' с преимуществом' : ''}`);
    if (x.heal)
        p.push(`лечение ${dd(x.heal)}`);
    if (x.note)
        p.push(x.note);
    return p.join(' · ');
}
export function rollsLine(ctx, r) {
    var _a, _b, _c, _d, _e;
    const ids = [...(((_b = (_a = r.out) === null || _a === void 0 ? void 0 : _a.cast) === null || _b === void 0 ? void 0 : _b.rolls) || []), ...(((_c = r.out) === null || _c === void 0 ? void 0 : _c.dmg) || [])];
    const hurt = ((_e = (_d = r.out) === null || _d === void 0 ? void 0 : _d.selfHurt) === null || _e === void 0 ? void 0 : _e.t) ? r.out.selfHurt : null;
    const rolls = ids.filter((id) => id !== (hurt === null || hurt === void 0 ? void 0 : hurt.roll)).map((id) => logOf(ctx, id)).filter(Boolean);
    const own = hurt ? ` Вам ${hurt.n} урона, его не уменьшить; хиты уже уменьшены.${r.out.given ? ` Цель восстанавливает ${r.out.given}.` : ''}` : '';
    if (!rolls.length)
        return own;
    const sum = (f) => rolls.filter(f).reduce((a, x) => a + x.total, 0);
    const heal = sum((x) => x.kind === 'heal');
    const thp = sum((x) => x.kind === 'thp');
    const die = sum((x) => x.kind === 'die');
    const total = sum((x) => !['attack', 'heal', 'thp', 'die'].includes(x.kind));
    return `${total ? ` Урон ${total}.` : ''}${heal ? ` Лечение ${heal}.` : ''}${thp ? ` Временные хиты ${thp}.` : ''}${die ? ` Выпало ${die}.` : ''}${own}`;
}
const TILE_LONG = 44;
export function askNeed(ctx, out, no, cmd, retry) {
    var _a, _b, _c, _d, _e, _f, _g;
    out.replaceChildren(el('span', '', no.n));
    const f = no.need.field;
    if (f === 'creature' && out.isConnected && out.closest('.drawer-layer')) {
        const flow = (out.closest('[data-use-flow]'));
        const of = ((_a = ctx.rules.spells.get(cmd.spell)) === null || _a === void 0 ? void 0 : _a.n) || (cmd.act && (((_b = ctx.sheet.acts.find((x) => x.id === cmd.act)) === null || _b === void 0 ? void 0 : _b.n) || ((_d = (_c = ctx.rules.acts.get(cmd.act)) === null || _c === void 0 ? void 0 : _c.a) === null || _d === void 0 ? void 0 : _d.n)));
        creatureSheet(ctx, { title: of || no.n, text: of && no.n !== of && no.need.n !== 'Существо' ? no.n : '', from: no.need.from, cmd, pick: (id, slot) => {
                var _a;
                out.replaceChildren();
                slot.replaceChildren(out);
                retry(withField(cmd, f, id));
                if (slot.isConnected && flow && !flow.isConnected && (flow.matches('[data-more]') || flow.querySelector('[data-more]')))
                    (_a = slot.parentElement) === null || _a === void 0 ? void 0 : _a.replaceChildren(flow);
            } });
        return;
    }
    if (manyBeings(no.need)) {
        const box = el('div', '');
        box.dataset.more = '';
        out.append(box);
        creatureChooser(ctx, box, no.need.from, (id) => { box.remove(); retry(withField(cmd, f, id)); }, { cmd });
        return;
    }
    if (f === 'comp' || f === 'innerComp') {
        compAsk(ctx, out, no.need, (v) => retry(v === undefined ? cmd : withField(cmd, f, v)));
        return;
    }
    if (no.need.dmg || allDmg(no.need.from || []) || no.need.spells || isLongWords(no.need) || ((_e = no.need.from) === null || _e === void 0 ? void 0 : _e.some((v) => pickSay(ctx, no.need, v)))) {
        wordsAsk(ctx, out, no, (v) => retry(withField(cmd, f, v)));
        return;
    }
    if (isLongNum(no.need)) {
        numAsk(ctx, out, no, (v) => retry(withField(cmd, f, v)));
        return;
    }
    if (f === 'slots' && (no.need.sum || no.need.max)) {
        slotsAsk(ctx, out, no, (v) => retry(withField(cmd, f, v)));
        return;
    }
    let wrap = el('div', 'ft-types');
    const pop = !!out.isConnected && !!out.closest('.drawer-layer, .side-layer, .app-notice');
    let card = null;
    const cells = f === 'slot', back = cells && /верн|созда/i.test(no.n) && !/придёт/.test(no.n);
    if (cells)
        wrap.className = 'slot-tiles';
    const list = (no.need.from || []).map((v) => { var _a, _b; return (_b = (_a = no.need.words) === null || _a === void 0 ? void 0 : _a[v]) !== null && _b !== void 0 ? _b : needWord(ctx, f, v); });
    const tiles = pop && !cells && !list.every((w) => /^\d+$/.test(w));
    const long = tiles && list.some((w) => w.length > TILE_LONG);
    if (tiles)
        wrap = long ? rowList() : tray('ask.words');
    for (const v of no.need.from || []) {
        const word = (_g = (_f = no.need.words) === null || _f === void 0 ? void 0 : _f[v]) !== null && _g !== void 0 ? _g : needWord(ctx, f, v), sl = cells ? (ctx.sheet.slotsPay || ctx.sheet.slots || []).find((x) => x.lvl === v) : null;
        const pickIt = () => {
            const c = withField(cmd, f, v);
            if (card)
                card.run(() => retry(c));
            else
                retry(c);
        };
        const b = cells ? slotTile(word, (sl === null || sl === void 0 ? void 0 : sl.max) ? slotPips(sl, back) : null, pickIt) : long ? pickRow(word, '', pickIt) : tiles ? wayTile(word, '', pickIt) : softBtn(word, pickIt);
        if (sl === null || sl === void 0 ? void 0 : sl.max)
            b.setAttribute('aria-label', `${word}, ${slotWords(sl)}`);
        wrap.append(b);
    }
    if (pop) {
        out.replaceChildren();
        card = notice(out, { title: no.n, body: wrap });
        if (tiles && !long)
            settle(wrap);
        return;
    }
    out.append(wrap);
}
const manyBeings = (need) => (need === null || need === void 0 ? void 0 : need.field) === 'creature' && (need.from || []).length > 6;
export function askOf(ctx, cmd) {
    const no = apply(ctx.hero, cmd, ctx.rules, { src: () => 0 }).no || null;
    return { no, need: (no === null || no === void 0 ? void 0 : no.need) || null };
}
export function pickLabel(need, of) {
    if (!need)
        return undefined;
    const f = String(need.field);
    if (f === 'creature')
        return beingLabel(of);
    if (f === 'comp')
        return 'Выбрать компонент';
    if (f === 'roll')
        return 'Выбрать бросок';
    if (f === 'slot' || f === 'slots')
        return 'Выбрать ячейку';
    if (f === 'self' || f.endsWith('.self'))
        return 'Выбрать, на кого';
    if (f === 'foe' || f === 'foe2' || f.startsWith('saves.'))
        return 'Выбрать цель';
    if (f === 'scroll')
        return 'Выбрать заклинание';
    const n = String(need.n || 'вариант').split(/[:,(]/)[0].trim();
    const low = n[0].toLowerCase() + n.slice(1);
    return `Выбрать${/^(сколько|на кого|что)/.test(low) ? ',' : ''} ${low}`;
}
function grantRows(ctx, g) {
    const seen = new Set();
    const all = g.only !== 'thrown' ? attackList(ctx) : (ctx.sheet.attacks || []).filter((x) => !seen.has(x.with) && seen.add(x.with));
    const fit = all.filter((x) => x.kind !== 'spell' && !x.away && grantOk(g.only, x));
    const now = fit.filter((x) => held(ctx, x));
    return g.only === 'thrown' || !now.length ? fit : now;
}
function stayWords(ctx, id) {
    var _a, _b;
    const rec = ctx.rules.spells.get(id) || ((_a = ctx.rules.acts.get(id)) === null || _a === void 0 ? void 0 : _a.a);
    const next = (((_b = rec === null || rec === void 0 ? void 0 : rec.eff) === null || _b === void 0 ? void 0 : _b.acts) || []).filter((a) => a.after);
    return next.length ? `Дальше, когда случится: ${next.map((a) => `«${a.n}»`).join(', ')}. Плитка ждёт на «Бое».` : `${(rec === null || rec === void 0 ? void 0 : rec.n) || id}: эффект остаётся на цели.`;
}
function grantLabel(ctx, g) {
    if (!g)
        return undefined;
    const n = grantRows(ctx, g).length;
    return n > 1 ? 'Выбрать, чем бить' : n ? 'К удару' : undefined;
}
function beingLabel(of) {
    if (/спутник/i.test(of || ''))
        return 'Выбрать спутника';
    if (/фамильяр/i.test(of || ''))
        return 'Выбрать фамильяра';
    if (/скакун/i.test(of || ''))
        return 'Выбрать скакуна';
    return 'Выбрать, кого призвать';
}
export function spellPick(rec) {
    if (rec === null || rec === void 0 ? void 0 : rec.form)
        return rec.range === 'self' ? 'Выбрать облик' : undefined;
    if (rec === null || rec === void 0 ? void 0 : rec.grant)
        return 'Выбрать, чем бить';
    const s = rec === null || rec === void 0 ? void 0 : rec.summon;
    if (!s)
        return undefined;
    const n = s.from ? 2 : [].concat(s.creature || [], ...(s.by || []).map((b) => b.creature)).length;
    return n > 1 ? beingLabel(rec.n) : undefined;
}
export function goLabel(ctx, a, raw) {
    return (raw === null || raw === void 0 ? void 0 : raw.check) ? 'К проверке' : (raw === null || raw === void 0 ? void 0 : raw.grant) ? 'К атаке' : pickLabel(askOf(ctx, { t: 'use', act: a.id }).need, a.n);
}
function withField(cmd, f, v) {
    var _a, _b, _c;
    const [f0, f1] = f.split('.');
    if (f1)
        return { ...cmd, opts: { ...(cmd.opts || {}), [f0]: { ...(((_a = cmd.opts) === null || _a === void 0 ? void 0 : _a[f0]) || {}), [f1]: v } } };
    if ((_c = (_b = COMMANDS[cmd.t]) === null || _b === void 0 ? void 0 : _b.f) === null || _c === void 0 ? void 0 : _c[f])
        return { ...cmd, [f]: v };
    return { ...cmd, opts: { ...(cmd.opts || {}), [f]: v } };
}
function needWord(ctx, f, v) {
    var _a, _b, _c, _d, _e, _f;
    if (f === 'self' || f.endsWith('.self'))
        return v ? 'На себя' : 'На другое существо';
    if (f === 'renew')
        return v ? 'Продлить власть' : 'Поднять новых';
    if (f.startsWith('saves.') || f === 'save')
        return v === 'ok' ? 'Спаслась' : v === 'fail' ? 'Провалила' : String(v);
    if (f === 'how')
        return v === 'prone' ? 'Сбить с ног' : v === 'push' ? 'Оттолкнуть на 5 футов' : String(v);
    if (v === true)
        return 'Да';
    if (v === false)
        return 'Нет';
    if (f === 'foe' || f === 'foe2')
        return v === 'new' ? 'Новая цель' : ((_b = (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.foes) || []).find((x) => x.id === v)) === null || _b === void 0 ? void 0 : _b.n) || String(v);
    if (f === 'creature')
        return ((_e = (_d = (_c = ctx.rules.creatures) === null || _c === void 0 ? void 0 : _c.get) === null || _d === void 0 ? void 0 : _d.call(_c, v)) === null || _e === void 0 ? void 0 : _e.n) || String(v);
    if (f.startsWith('pick.'))
        return pickWord(ctx, f.slice(5), v);
    if (f === 'type' || f === 'to')
        return DAMAGE[(v)] || String(v);
    if (f === 'as')
        return CREATURE_TYPES[(v)] || String(v);
    if (f === 'move')
        return v === 'fly' ? 'Полёт 40 футов' : 'Плавание 40 футов';
    if (f === 'slot')
        return `${roman(v)} круг`;
    if (f === 'skill')
        return ((_f = SKILLS[(v)]) === null || _f === void 0 ? void 0 : _f.n) || String(v);
    return String(v);
}
function pickWord(ctx, id, v) {
    var _a, _b, _c, _d, _e;
    for (const x of ((_b = (_a = ctx.rules.creatures) === null || _a === void 0 ? void 0 : _a.values) === null || _b === void 0 ? void 0 : _b.call(_a)) || []) {
        const o = (_e = (_d = (_c = (x.choose || []).find((ch) => ch.id === id)) === null || _c === void 0 ? void 0 : _c.from) === null || _d === void 0 ? void 0 : _d.opts) === null || _e === void 0 ? void 0 : _e.find((o) => o.id === v);
        if (o)
            return o.n;
    }
    return DAMAGE[(v)] || String(v);
}
export function noLine(ctx, out, no, again) {
    var _a;
    out.replaceChildren(el('span', '', no.n));
    const step = (cmd) => { const r = ctx.stay('помеху убрали, а само дело ещё впереди', () => ctx.play(cmd)); ctx.redraw(); if (r.no)
        noLine(ctx, out, r.no, again);
    else
        again(); };
    const GO = {
        'turn.end': ['Закончить ход', () => step({ t: 'turn.end' })],
        'turn.start': ['Мой ход', () => step({ t: 'turn.start' })],
        'fight.end': ((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn) ? ['Закончить бой', () => step({ t: 'fight.end' })] : ['Начать бой', () => toggleFight(ctx)],
        'fight.start': ['Начать бой', () => toggleFight(ctx)],
        fight: ['Открыть «Бой»', () => ctx.go('fight')],
        'item.wear': ['Открыть «Экипировку»', () => ctx.go('gear')],
        'item.off': ['Открыть «Экипировку»', () => ctx.go('gear')],
        bag: ['Открыть «Предметы»', () => ctx.go('bag')],
        'item.add': ['Открыть «Предметы»', () => ctx.go('bag')],
        'money.add': ['Открыть «Предметы»: деньги', () => ctx.go('bag')],
        'rest.long': ['Открыть «Персонаж»: отдых', () => ctx.go('char')],
        'rest.short': ['Открыть «Персонаж»: отдых', () => ctx.go('char')],
        'prep.set': ['Выбрать заклинания', () => prepSheet(ctx, { done: () => { ctx.redraw(); ctx.drawer.hide(); } })],
        'mode.set': ['Открыть «Персонаж»: отдых и выбор', () => ctx.go('char')],
        char: ['Открыть «Персонаж»', () => ctx.go('char')],
        talk: ['Открыть «Отыгрыш»', () => { var _a; return ctx.go(((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn) ? 'char' : 'talk'); }],
        grow: ['Открыть «Путь героя»', () => ctx.grow()],
        'slot.make': ['Единицы чародейства в ячейку', () => { const a = (ctx.sheet.acts || []).find((x) => x.id === 'points-to-slot'); if (a)
                actSheet(ctx, a); }],
        slot: ['Выбрать другую ячейку', () => again()],
        cast: ['Открыть заклинания', () => { var _a; ctx.drawer.hide(); (_a = ctx.openMagic) === null || _a === void 0 ? void 0 : _a.call(ctx); }],
        surge: ['Открыть «Волну дикой магии»', () => surgeOpen(ctx, false)],
        cond: ['Открыть «Персонаж»: состояния', () => ctx.go('char')],
        onme: ['Открыть «Де/бафф»', () => othersSheet(ctx, () => nowSheet(ctx))],
        'act.end': ['Открыть «Действует сейчас»', () => nowSheet(ctx)],
        conc: ['Закончить концентрацию', () => step({ t: 'conc.drop' })],
        attack: ['Атаковать основной рукой', () => { const m = (ctx.sheet.attacks || []).find((a) => a.twfMain); if (m)
                atkSheet(ctx, m);
            else
                ctx.go('fight'); }],
        'hp.heal': ['Открыть «Хиты»: лечение', () => hpSheet(ctx, 'heal')],
        'hp.damage': ['Открыть «Меня ранили»', () => hpSheet(ctx, 'hurt')],
        'roll.death': ['Открыть спасброски от смерти', () => hpSheet(ctx, 'death')],
        'form.leave': ['Снять облик', () => leaveSheet(ctx)],
        foe: ['Открыть цели боя', () => allFoesSheet(ctx)],
        'foe.add': ['Открыть цели боя', () => allFoesSheet(ctx)],
        party: ['Открыть «Партию»', () => ctx.go('party')],
        summon: ['Открыть «Призванных»', () => { var _a, _b, _c; return ctx.go(((_c = (_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.sum) === null || _b === void 0 ? void 0 : _b.length) !== null && _c !== void 0 ? _c : 0) > 0 ? 'summon' : 'fight'); }],
        'summon.order': ['Открыть «Призванных»', () => ctx.go('summon')],
        'summon.turn': ['Открыть «Призванных»', () => ctx.go('summon')],
        'summon.cond': ['Открыть «Призванных»', () => ctx.go('summon')],
        'summon.attack': ['Открыть «Призванных»', () => ctx.go('summon')],
        'summon.away': ['Открыть «Призванных»', () => ctx.go('summon')],
    };
    const shape = (ctx.sheet.acts || []).find((x) => x.form);
    GO['form.take'] = shape ? [`Открыть «${actN(shape)}»`, () => actSheet(ctx, shape)] : ['Открыть «Бой»', () => ctx.go('fight')];
    GO.undo = ctx.canUndo ? ['Отменить последний шаг', () => step({ t: 'undo' })] : ['Выбрать другое', () => close()];
    GO.again = ['Выбрать другое', () => close()];
    GO.unsaved = ['Понятно', () => close()];
    const need = typeof no.go === 'string' && no.go.startsWith('act:') ? (ctx.sheet.acts || []).find((x) => x.id === no.go.slice(4)) : null;
    if (need)
        GO[no.go] = [`Открыть «${actN(need)}»`, () => actSheet(ctx, need)];
    const g = GO[no.go] || GO[GO_SAME[no.go]] || GO.again;
    fixLine(out, no.n, g[0], g[1]);
    function close() {
        if (out.classList.contains('refuse-note'))
            ctx.drawer.back();
        else
            out.replaceChildren();
    }
}
export function fixLine(out, say, label, fn) {
    const box = el('span', 'fix');
    const b = softBtn(label, fn, 'fix-go');
    box.append(el('span', 'fix-say', say), b);
    out.replaceChildren(box);
    requestAnimationFrame(() => { if (box.isConnected)
        scrollNear(box); });
}
function atkLine(a) {
    var _a;
    const p = [];
    if (a.hit !== undefined)
        p.push(!a.dc && (!a.dmg || a.dmg === '0') && !((_a = a.extra) === null || _a === void 0 ? void 0 : _a.length) ? `попадание ${signed(a.hit)}` : signed(a.hit));
    if (a.dc)
        p.push(`Сл ${a.dc} ${AB_SAVE[a.save] || ''}`.trim());
    if (a.dmg && a.dmg !== '0')
        p.push(`${a.rep ? a.rep + ' × ' : ''}${dd(a.dmg)}${a.t && a.t !== 'roll' ? ' ' + dmgWord(a.t) : ''}`);
    for (const x of a.extra || [])
        p.push(`${plusD(x.d)} ${dmgWord(x.t)}`.trim());
    return p.join(' · ');
}
function atkDmg(a) {
    var _a;
    if (!a.dmg || (a.dmg === '0' && !((_a = a.extra) === null || _a === void 0 ? void 0 : _a.length) && a.kind !== 'unarmed'))
        return '';
    const p = [`${a.rep ? a.rep + ' × ' : ''}${dd(a.dmg)}${a.t && a.t !== 'roll' ? ' ' + dmgWord(a.t) : ''}`];
    for (const x of a.extra || [])
        p.push(`${plusD(x.d)} ${dmgWord(x.t)}`.trim());
    return p.join(' ');
}
function awayLike(ctx, a) {
    return (ctx.sheet.attacks || []).filter((x) => x.kind === 'weapon' && x.away && x.with === a.with);
}
function atkTile(ctx, a) {
    var _a, _b;
    const cost = atkCost(ctx, a);
    const lie = a.away ? awayLike(ctx, a).length : 0;
    const rec = a.kind === 'spell' ? ctx.rules.spells.get(a.with) : null;
    const st = rec ? tileOf(ctx, { kind: 'spell', rec, sp: ctx.sheet.spells.find((x) => x.id === a.with) }) : null;
    return ({
        kind: 'atk', id: a.uid || a.with, lvl: a.kind === 'spell' ? a.lvl || 0 : 0, cost,
        res: (st === null || st === void 0 ? void 0 : st.res) || (a.mag ? { id: 'item-charges', r: (_a = ctx.sheet.charges) === null || _a === void 0 ? void 0 : _a[a.uid] } : null), race: st === null || st === void 0 ? void 0 : st.race,
        pay: (st === null || st === void 0 ? void 0 : st.pay) || [], live: st === null || st === void 0 ? void 0 : st.live, mat: st === null || st === void 0 ? void 0 : st.mat,
        conc: a.kind === 'spell' && !!((_b = ctx.rules.spells.get(a.with)) === null || _b === void 0 ? void 0 : _b.conc),
        flag: flagFor(ctx, a) || undefined,
        n: atkName(ctx, a),
        gist: a.away ? `лежит${lie > 1 ? ` ${lie} шт.` : ''}: поднять` : a.recharge && !a.recharge.ready ? `ждёт ${a.recharge.at}–6 на к6` : [(rec && castLvl(ctx, rec) > (rec.lvl || 0) ? spellGist(ctx, rec) : atkDmg(a)) || atkLine(a), rec && storeOnly(ctx, a.with) ? storeFrom(ctx) : '', ammoLies(ctx, a) ? 'подобрать' : ''].filter(Boolean).join(' · '),
        spent: (!costOpen(ctx, cost) && !(cost === 'action' && atkLeft(ctx.hero, a))) || (!!a.ammo && !a.ammo.left && !a.ammo.nock) || twfWait(ctx, a) || (!!a.recharge && !a.recharge.ready && !a.recharge.of) || (a.kind === 'spell' && !!spellLack(ctx, ctx.rules.spells.get(a.with))),
    });
}
export function atkCard(ctx, a) {
    return tileEl(atkTile(ctx, a), () => atkSheet(ctx, a), a.away ? { cls: 'is-off' } : {});
}
export const atkFrom = (ctx, a, mode) => tileEl({ ...atkTile(ctx, a), ...(mode.opp ? { cost: 'reaction' } : {}) }, () => atkSheet(ctx, a, mode));
function twfWait(ctx, a) {
    var _a, _b;
    const t = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn;
    return a.kind === 'weapon' && a.hand === 'off' && !!(t === null || t === void 0 ? void 0 : t.me) && !((_b = t.used) === null || _b === void 0 ? void 0 : _b.twf);
}
function twfReady(ctx) {
    var _a, _b;
    const t = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn;
    if (!(t === null || t === void 0 ? void 0 : t.me) || !((_b = t.used) === null || _b === void 0 ? void 0 : _b.twf))
        return [];
    const seen = new Set();
    return (ctx.sheet.attacks || []).filter((a) => a.kind === 'weapon' && !a.away && offOpen(t.used, a)
        && ((a.hand === 'off' && a.eq) || (a.twfOff && a.ready && !a.eq))).sort((x, y) => (y.eq ? 1 : 0) - (x.eq ? 1 : 0))
        .filter((a) => !seen.has(a.n) && seen.add(a.n));
}
function twfNext(ctx, flow, a) {
    const now = (ctx.sheet.attacks || []).find((x) => x.uid === (a === null || a === void 0 ? void 0 : a.uid)) || a;
    if (!(now === null || now === void 0 ? void 0 : now.twfMain))
        return;
    const list = twfReady(ctx);
    if (!list.length)
        return;
    const quick = list.some((x) => { var _a, _b; return quickOff((_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn) === null || _b === void 0 ? void 0 : _b.used, x); });
    flow.append(el('p', 'drawer-foot', quick ? 'Быстрое: второй удар входит в эту же атаку. Бонусное действие остаётся.' : 'Бонусным действием можно ударить лёгким оружием во второй руке: вблизи или метнуть.'));
    for (const off of list) {
        const b = softBtn('', () => atkSheet(ctx, off, { off: true }));
        b.dataset.twf = off.uid;
        b.textContent = `Второй рукой: ${off.n}`;
        flow.append(b);
    }
}
export const masteryWord = (ctx, id) => { var _a; return wordLink((((_a = ctx.rules.options.get(`mastery-${id}`)) === null || _a === void 0 ? void 0 : _a.n) || id).toLowerCase(), `opt:mastery-${id}`, '', true); };
function sameNext(ctx, flow, a, base) {
    var _a;
    const list = offers(ctx.hero, { t: 'my-hit', with: base.with }, ctx.rules).list.filter((x) => x.can && nextBlow(ctx.rules, x.id));
    for (const x of list) {
        const def = ctx.rules.acts.get(x.id).a, row = { ...a, dmg: def.grant.noMod ? (_a = a.dry) !== null && _a !== void 0 ? _a : a.dmg : a.dmg };
        flow.append(el('p', 'drawer-foot', `${def.n}: ${def.note}. Урон ${dd(row.dmg)}${def.grant.noMod && a.dry !== undefined ? ', без модификатора' : ''}.`));
        const out = el('div', 'ft-note');
        const b = softBtn(`Ударить второго: ${a.n}`, () => {
            var _a;
            const fight = !!((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn);
            if (fight) {
                const r = ctx.stay('второй удар ещё впереди', () => ctx.play({ t: 'use', act: x.id }));
                if (r.no) {
                    noLine(ctx, out, r.no, () => { });
                    return;
                }
                ctx.redraw();
            }
            atkSheet(ctx, row, { melee: true, free: true, from: def.n, ...(fight || !def.grant.noMod ? {} : { dry: true }) });
        });
        b.dataset.blow = x.id;
        flow.append(b, out);
    }
}
export const inWin = (flow) => { var _a; return !!((_a = flow.closest) === null || _a === void 0 ? void 0 : _a.call(flow, '.r2-dock')); };
export function useMark(flow, pend, step) {
    if (pend)
        flow.dataset.pend = '1';
    else
        delete flow.dataset.pend;
    if (step !== undefined)
        flow.dataset.step = String(step);
}
export function useHead(t, ref, up) {
    return (slot) => {
        const b = tileEl(slot && up ? { ...t, ...up(slot) } : t, () => { }, { lit: true });
        if (ref)
            b.dataset.desc = ref;
        return b;
    };
}
const slotFace = (ctx, rec) => (slot) => {
    const gist = slot > (rec.lvl || 0) && rec.lvl ? spellGist(ctx, rec, slot) : '';
    return gist ? { lvl: slot, gist } : {};
};
export function atkSheet(ctx, a, mode = {}) {
    var _a, _b, _c;
    if (a.kind === 'spell' && !mode.held && storeOnly(ctx, a.with)) {
        storeSheet(ctx);
        return;
    }
    const rec = a.kind === 'spell' ? ctx.rules.spells.get(a.with) : null;
    let sp = rec ? entryOf(ctx.sheet, rec.id, a.cls) : null;
    const cost = mode.bead ? 'action' : mode.opp || mode.ready || mode.held ? 'reaction' : mode.free ? 'free' : mode.off ? (quickOff((_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn) === null || _b === void 0 ? void 0 : _b.used, a) ? 'free' : 'bonus') : atkCost(ctx, a);
    const name = atkName(ctx, a);
    const canThrow = (a.kind === 'weapon' || a.kind === 'act') && !!a.throw && !mode.opp && !mode.melee && !a.away;
    const sub = [
        mode.from || '',
        a.away ? 'брошено' : mode.opp ? 'провоцированная атака' : mode.ready ? 'подготовленная атака' : mode.held ? heldWord(mode) : mode.off ? 'вторая рука' : '',
        a.away ? '' : a.kind === 'spell' ? (a.lvl ? `${roman(a.lvl)} круг` : 'заговор') : mode.throw && canThrow ? 'дальнобойная атака, бросок' : canThrow ? (a.throw.impro ? 'рукопашная атака, можно бросить' : 'рукопашная атака, можно метнуть') : `${a.range === 'ranged' ? 'дальнобойная атака' : 'рукопашная атака'}${a.kind === 'act' && a.spell ? ' заклинанием' : ''}`,
        a.away ? '' : COST_WORDS[cost] || '', (rec === null || rec === void 0 ? void 0 : rec.conc) ? 'концентрация' : '',
    ].filter(Boolean).join(' · ');
    let how = canThrow && (mode.throw || ((_c = ctx.ui.how) === null || _c === void 0 ? void 0 : _c[a.uid]) === 'throw') ? 'throw' : 'hit';
    const asAct = a.kind === 'act' ? (ctx.sheet.acts || []).find((x) => x.id === a.act) : null;
    if (ctx.ui.foe === OTHER)
        ctx.ui.foe = undefined;
    const flag = mode.held ? '' : flagFor(ctx, a);
    const signs = () => [...(flag ? [flagMark(flag)] : []), ...(mode.held || mode.opp || mode.ready ? [] : rec && sp ? marksOf(ctx, { kind: 'spell', rec, sp }) : asAct ? marksOf(ctx, { kind: 'act', act: asAct }) : [])];
    ctx.drawer.push({
        title: name, sub, marks: signs(),
        body: (box) => {
            var _a;
            const top = actsOf(box);
            const sw = mode.throw ? null : canThrow ? howRow(a, how, (k) => { how = k; (ctx.ui.how = ctx.ui.how || {})[a.uid] = k; draw(); dressFacts(info); })
                : (rec === null || rec === void 0 ? void 0 : rec.atk) && rec.rep !== undefined && !((_a = ctx.useOn) === null || _a === void 0 ? void 0 : _a.call(ctx)) ? rayRow(ctx) : null;
            const who = rec ? whoseRow(ctx, rec, sp, mode, (x) => {
                sp = x;
                a = spellRow(ctx.sheet, rec.id, x.cls) || a;
                ctx.drawer.marks(signs());
                draw();
                dressFacts(ctx.drawer.sec || info);
            }) : null;
            const info = el('div', 'atk-info');
            box.replaceChildren(...(sw ? [sw] : []), info);
            if (who)
                top.append(who);
            const draw = () => {
                var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
                info.replaceChildren();
                for (const n of [...top.children])
                    if (n !== who)
                        n.remove();
                if (a.kind === 'weapon' && a.away)
                    return awayPart(ctx, info, a, mode);
                const thr = how === 'throw';
                const quick = quickOff((_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn) === null || _b === void 0 ? void 0 : _b.used, a) || (ctx.sheet.attacks || []).some((y) => y.twfMain && y.mastery === 'nick');
                const x = thr ? { ...a, ...a.throw, range: 'ranged', extra: a.throw.extra } : a;
                const facts = factBox();
                const fact = (k, v) => addFact(facts, k, v);
                if (x.hit !== undefined)
                    fact('Попадание', `${signed(x.hit)} к к20`);
                if (x.dc)
                    fact('Спасбросок', `${AB_SAVE[x.save] || x.save}, Сл ${x.dc}${x.half ? ', при успехе половина' : x.full ? ', урон и при успехе' : ''}`);
                if (x.dmg && dd(x.dmg) !== '0')
                    fact('Урон', `${x.rep ? x.rep + ' × ' : ''}${dd(x.dmg)}${x.t && x.t !== 'roll' ? ' ' + dmgWord(x.t) : ''}${(x.extra || []).map((e) => ` ${plusD(e.d)} ${dmgWord(e.t)} (${e.n || ''})`).join('')}`);
                if (a.kind === 'act') {
                    if (thr || a.range === 'ranged')
                        fact('Дальность', rngWords(ctx, x, thr));
                    else
                        fact('Дальность', `${a.reach || 5} футов`);
                    fact('Свойства', (a.props || []).map((p) => PROPS[p] || p).join(', '));
                }
                if (a.kind === 'weapon') {
                    fact('Дальность', thr || (a.range === 'ranged' && a.rng) ? rngWords(ctx, x, thr) : `${a.reach || 5} футов`);
                    fact('Свойства', propWords(ctx, a));
                    if (a.mastery)
                        addFact(facts, 'Мастерство', masteryWord(ctx, a.mastery));
                    if (a.ammo && !thr)
                        fact(a.ammo.n, `${a.ammo.left}${a.ammo.nock ? ` и на тетиве «${(_c = ctx.rules.items.get(a.ammo.nock)) === null || _c === void 0 ? void 0 : _c.n}»` : ''}`);
                    if (a.hand === 'off' || mode.off)
                        fact('Вторая рука', `${quick ? 'в том же действии «Атака», бонусное действие остаётся; после удара' : 'бонусным действием, после атаки'} лёгким оружием основной рукой${a.offNoMod || mode.off ? '; к урону без прибавки характеристики' : ''}`);
                }
                if (a.kind === 'unarmed')
                    fact('Дальность', `${a.reach || 5} футов`);
                if (thr || x.range === 'ranged')
                    farFacts(ctx, x, thr, fact);
                if (rec) {
                    const f = spellFacts(rec, (_e = (_d = ctx.sheet.attacks) === null || _d === void 0 ? void 0 : _d.find((y) => y.with === rec.id)) === null || _e === void 0 ? void 0 : _e.far, ctx.sheet);
                    fact('Время', f.time);
                    fact('Дальность', f.range);
                    fact('Длительность', f.dur);
                    fact('Компоненты', f.comp);
                    fact('Класс', clsFact(ctx, rec, sp, mode));
                }
                info.append(facts);
                if (mode.opp)
                    remind(ctx, info, 'opp');
                else
                    remind(ctx, info, 'attack', ofAttack({ ...x, thrown: thr }));
                if (rec) {
                    remind(ctx, info, 'cast', ofSpell(rec, sp));
                    remind(ctx, info, 'save', ofSpell(rec, sp));
                }
                if (thr && a.kind === 'weapon')
                    info.append(el('p', 'drawer-foot', throwWords(ctx, a)));
                else if (a.kind === 'weapon' && a.ammo)
                    ammoPart(ctx, info, a, mode);
                if (!thr && a.kind === 'weapon' && !held(ctx, a))
                    info.append(el('p', 'drawer-foot', `«${name}» возьмётся в руку само при атаке: менять оружие ход не тратит.`));
                if (a.kind === 'act') {
                    const view = (ctx.sheet.acts || []).find((v) => v.id === a.act);
                    const t = view ? textsOf(ctx.rules).act(view) : null;
                    const better = liftText(ctx, view);
                    if (better)
                        sayMarked(info, better);
                    if (gunSay(a.act))
                        say(info, gunSay(a.act));
                    else if (t === null || t === void 0 ? void 0 : t.f)
                        sayMarked(info, t.f);
                    else if (t === null || t === void 0 ? void 0 : t.s)
                        sayMarked(info, t.s);
                    else if ((view === null || view === void 0 ? void 0 : view.note) || ((_j = (_h = (_g = (_f = ctx.rules.acts) === null || _f === void 0 ? void 0 : _f.get) === null || _g === void 0 ? void 0 : _g.call(_f, a.act)) === null || _h === void 0 ? void 0 : _h.a) === null || _j === void 0 ? void 0 : _j.note))
                        say(info, (view === null || view === void 0 ? void 0 : view.note) || ctx.rules.acts.get(a.act).a.note);
                }
                if (rec) {
                    const t = textsOf(ctx.rules).spell(rec.id);
                    farLine(ctx, info, rec);
                    if (t === null || t === void 0 ? void 0 : t.f)
                        sayMarked(info, t.f);
                    else if (t === null || t === void 0 ? void 0 : t.s)
                        sayMarked(info, t.s);
                    if (t === null || t === void 0 ? void 0 : t.up)
                        sayMarked(info, t.up);
                }
                if (a.twfNo && !mode.off)
                    info.append(el('p', 'drawer-foot', a.twfNo));
                const flow = el('div', 'ft-flow');
                top.append(flow);
                (_k = ctx.useFlow) === null || _k === void 0 ? void 0 : _k.call(ctx, flow, {
                    name,
                    tile: useHead(atkTile(ctx, thr ? { ...a, dmg: x.dmg, t: (_l = x.t) !== null && _l !== void 0 ? _l : a.t, extra: x.extra } : a), rec ? 'spell:' + rec.id : a.kind === 'weapon' ? 'item:' + a.with : a.kind === 'act' && ctx.rules.acts.get(a.act) ? actRef(ctx, ctx.rules.acts.get(a.act).a) : '', rec ? slotFace(ctx, rec) : undefined),
                    steps: x.hit !== undefined && x.dmg ? ['Попадание', 'Урон'] : undefined,
                });
                if (twfWait(ctx, a) && !mode.opp && !mode.ready) {
                    const out = el('p', 'ft-note');
                    noLine(ctx, out, { n: 'Второй рукой бьют бонусным действием после атаки основной рукой.', go: 'attack' }, () => { });
                    flow.append(out);
                    return;
                }
                const lack = a.kind === 'spell' && !mode.held ? spellLack(ctx, rec, sp) : a.kind === 'weapon' && a.ammo && !thr && !a.ammo.left && !a.ammo.nock ? ammoLack(ctx.hero, ctx.rules, a) : null;
                if (lack) {
                    const out = el('p', 'ft-note ft-lack');
                    noLine(ctx, out, lack, () => { });
                    top.prepend(out);
                    return;
                }
                if (a.kind !== 'spell') {
                    return hitStep(ctx, flow, x, { with: a.uid || a.with, ...(mode.dry ? { dry: true } : {}), ...(thr ? { throw: true } : {}), ...(mode.off ? { off: true } : {}), ...(mode.opp ? { opp: true } : {}), ...(mode.ready ? { ready: true } : {}), ...(mode.opts ? { opts: mode.opts } : {}) });
                }
                spellStep(ctx, flow, a, rec, sp, mode);
            };
            draw();
        },
    });
}
const byWho = (l) => { const n = [...new Set(l.map((e) => { var _a; return (_a = e.src) === null || _a === void 0 ? void 0 : _a.n; }).filter(Boolean))]; return n.length ? ` (${n.join(', ')})` : ''; };
function rngWords(ctx, x, thr) {
    if (!x.rng)
        return '';
    if (x.rng[0] === x.rng[1])
        return `${x.rng[0]} футов`;
    const free = ctx.sheet.changes.get('range.long', ofAttack({ ...x, thrown: thr }), ctx.sheet.hpOk);
    return `${x.rng[0]} футов, до ${x.rng[1]} футов ${free.length ? `тоже без помехи${byWho(free)}` : 'с помехой'}`;
}
function farFacts(ctx, x, thr, fact) {
    const c = ofAttack({ ...x, thrown: thr });
    const cover = ctx.sheet.changes.get('cover.ignore', c, ctx.sheet.hpOk), near = ctx.sheet.changes.get('range.near', c, ctx.sheet.hpOk);
    if (cover.length)
        fact('Укрытие', `на половину и на три четверти не мешает${byWho(cover)}`);
    if (near.length)
        fact('Враг рядом', `в 5 футах не даёт помехи${byWho(near)}`);
}
function propWords(ctx, a) {
    const free = (a.props || []).includes('loading') && a.one !== 'loading';
    const many = selfAmmo(ctx, a);
    return (a.props || []).filter((p) => !(free && p === 'loading') && !(many && p === 'ammunition')).map((p) => PROPS[p] || p).join(', ');
}
const selfAmmo = (ctx, a) => { var _a; return (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).some((x) => { var _a; return x.id === 'repeating-shot' && ((_a = x.opts) === null || _a === void 0 ? void 0 : _a.uid) === a.uid; }); };
function howRow(a, how, set) {
    return modeSwitch([{ v: 'hit', n: a.range === 'ranged' ? 'Выстрелом' : 'Вблизи' }, { v: 'throw', n: 'Броском' }], how, set, { label: 'Как бить', key: 'how' });
}
function hitWord(a, base) {
    return base.throw ? 'Бросить' : a.range === 'ranged' ? 'Выстрелить' : 'Ударить';
}
function throwWords(ctx, a) {
    var _a;
    const t = a.throw;
    const AB = { str: 'Силой', dex: 'Ловкостью' };
    const p = [];
    if (t.impro) {
        p.push(`У «${a.n}» нет свойства «метательное»: брошенное, оно бьёт как подручный предмет — урон 1к4, дальность 20 футов (до 60 с помехой), бросок Ловкостью${t.prof ? '' : ', без бонуса мастерства'}.`);
        if ((a.props || []).includes('two-handed'))
            p.push('Двуручное оружие и бросают двумя руками.');
    }
    else
        p.push(`Метнуть — дальнобойная атака ${AB[(t.ab)] || ''} той же прибавкой, что вблизи.`.replace('  ', ' '));
    p.push(a.returns ? 'После атаки оружие сразу возвращается в руку.' : 'Брошенное лежит там, куда упало: чтобы поднять, нажмите на его карточку.');
    if ((((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).some((x) => x.id === 'rage'))
        p.push('Ярость: бросок — тоже атака, ярость он продлевает; урон ярости к нему не прибавляется, он только к рукопашной атаке Силой.');
    return p.join(' ');
}
function awayPart(ctx, box, a, mode) {
    const out = el('p', 'ft-note');
    const all = awayLike(ctx, a);
    fixLine(out, `${all.length > 1 ? `Брошено ${all.length} шт.: лежат` : 'Брошено и лежит'} там, куда упало. Подойдите и поднимите: взять предмет — бесплатное дело раз в ход.`, all.length > 1 ? 'Поднять все' : 'Поднять', () => {
        for (const x of all) {
            const r = ctx.play({ t: 'item.pick', uid: x.uid });
            if (r.no) {
                out.replaceChildren(el('span', '', r.no.n));
                return;
            }
        }
        ctx.redraw();
        const now = (ctx.sheet.attacks || []).find((x) => x.uid === a.uid);
        ctx.drawer.hide();
        if (now)
            atkSheet(ctx, now, mode);
    });
    box.append(out);
}
const ammoLies = (ctx, a) => (a.ammo && !turnState(ctx) ? ammoBack(ctx.hero.state).find((x) => x.id === a.ammo.id) : undefined);
function ammoPart(ctx, box, a, mode) {
    const got = ammoLies(ctx, a);
    if (!got)
        return;
    const out = el('p', 'drawer-foot', `За бой выпущено: ${got.shot}. За минуту поисков найдётся половина: ${got.n}.`);
    const b = softBtn('Подобрать половину', () => {
        const r = ctx.play({ t: 'ammo.pick' });
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        const now = (ctx.sheet.attacks || []).find((x) => x.uid === a.uid);
        ctx.drawer.hide();
        if (now)
            atkSheet(ctx, now, mode);
    });
    box.append(out, b);
}
export { modeRow };
export function foeRow(ctx, flow, a) {
    const sw = markSwitch(ctx, a, pickedFoe(ctx), (v) => { ctx.ui.foe = v; });
    if (sw)
        flow.append(sw);
}
function hitStep(ctx, flow, a, base, now = false) {
    flow.replaceChildren();
    useMark(flow, true, 0);
    const redo = () => hitStep(ctx, flow, a, base);
    foeRow(ctx, flow, a);
    if (a.power)
        flow.append(toggleCard('−5 к атаке, +10 к урону', 'Мастер большого оружия или Меткий стрелок: решите до броска', !!base.power, (on) => {
            if (on)
                base.power = true;
            else
                delete base.power;
            redo();
        }));
    const out = el('div', 'ft-note');
    const cmdOf = () => {
        const foe = pickedFoe(ctx);
        const insp = ctx.ui.insp && !inspReroll(ctx.hero, ctx.rules);
        return { t: 'attack', ...base, ...(ctx.adv ? { adv: ctx.adv } : {}), ...(foe ? { foe } : {}), ...(insp ? { insp: true } : {}) };
    };
    const fire = () => {
        var _a;
        const cmd = cmdOf();
        const r = ctx.play(cmd, (r2) => {
            var _a, _b;
            ctx.redraw();
            if (r2.cancelled) {
                ctx.drawer.hide();
                return;
            }
            hitResult(ctx, flow, a, base, logOf(ctx, (_b = (_a = r2.out.attack) === null || _a === void 0 ? void 0 : _a.roll) !== null && _b !== void 0 ? _b : r2.out.roll));
        });
        if (r.no) {
            noLine(ctx, out, r.no, redo);
            return;
        }
        if (cmd.insp)
            ctx.ui.insp = false;
        ctx.redraw();
        const roll = logOf(ctx, (_a = r.out.attack) === null || _a === void 0 ? void 0 : _a.roll);
        hitResult(ctx, flow, a, base, roll);
        if (base.opp) {
            const box = el('div');
            if (remind(ctx, box, 'opp-hit', undefined, { pre: 'если попали, ' }))
                flow.insertBefore(box, flow.children[1] || null);
        }
    };
    if (now && inWin(flow)) {
        flow.append(out);
        fire();
        return;
    }
    if (!inWin(flow)) {
        const T = throwCard(ctx, { cmds: () => [cmdOf()], fire });
        if (T.draw()) {
            flow.append(T.zone, T.row, out);
            return;
        }
        flow.append(modeRow(ctx, redo));
    }
    flow.append(useBtn(fire, { label: hitWord(a, base), say: `бросок атаки ${signed(a.hit - (base.power ? 5 : 0))}` }), out);
}
function toggleCard(title, note, on, set) {
    let v = on;
    const card = pickRow(title, note, () => { v = !v; setPicked(card, v); set(v); }, { cls: 'ft-offer ft-add-o' });
    setPicked(card, v);
    return card;
}
const struck = (a, base, roll) => {
    var _a;
    const h = (roll === null || roll === void 0 ? void 0 : roll.adv) > 0 && ((_a = a.hows) === null || _a === void 0 ? void 0 : _a.find((x) => x.adv));
    return h ? { ...base, how: h.id } : base;
};
const bodyWays = (a, crit, go) => { var _a; return (a.kind === 'creature' ? strikeWays({ charge: (_a = a.charge) === null || _a === void 0 ? void 0 : _a.feet, hits: (a.hows || []).filter((h) => !h.adv) }, crit, go) : []); };
function hitResult(ctx, flow, a, base, roll, afterMiss) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m;
    flow.replaceChildren();
    useMark(flow, true, 0);
    const win = inWin(flow);
    if (!win)
        flow.append(rollOut((_a = roll === null || roll === void 0 ? void 0 : roll.total) !== null && _a !== void 0 ? _a : '?', roll === null || roll === void 0 ? void 0 : roll.id, roll ? explainTap(ctx, el('small', 'tot-s', `к20: ${d20Text(roll)} ${signed(roll.mod)}`), roll) : ''));
    if (roll && !afterMiss && roll.nat === 20)
        remind(ctx, flow, 'nat20', ofAttack(a), { pre: 'на кубике 20, ' });
    if ((roll === null || roll === void 0 ? void 0 : roll.nat) === 1)
        nextTiles(ctx, flow, offers(ctx.hero, { t: 'nat1', with: base.with }, ctx.rules).list.filter((x) => x.can && !x.auto), 'На кубике 1');
    if (roll === null || roll === void 0 ? void 0 : roll.crit) {
        const mute = (a.kind === 'spell' && !((_b = ctx.rules.spells.get(a.with)) === null || _b === void 0 ? void 0 : _b.dmg)) || (a.kind === 'creature' && !((_c = a.parts) === null || _c === void 0 ? void 0 : _c.length));
        const dice = mute ? '' : 'Кости урона бросаются дважды.', word = mute ? 'Попал' : 'Бросить урон крита';
        if (dice || !win)
            flow.append(el('p', 'ft-note', win ? dice : `20 на кубике: критическое попадание. ${dice}`.trim()));
        const c = deedBtn(word, () => dmgStep(ctx, flow, a, struck(a, base, roll), true, true));
        flow.append(c, ...bodyWays(a, true, (o) => dmgStep(ctx, flow, a, { ...base, ...o }, true, true)));
        reveal(flow);
        (_d = ctx.trayAsk) === null || _d === void 0 ? void 0 : _d.call(ctx, [{ n: word, main: true, go: () => c.click() }]);
        return;
    }
    if (roll === null || roll === void 0 ? void 0 : roll.sure) {
        flow.append(el('p', 'ft-note', 'Промах стал попаданием: мастера спрашивать не нужно.'));
        const c = deedBtn('Бросить урон', () => dmgStep(ctx, flow, a, base, false, true));
        flow.append(c);
        reveal(flow);
        (_e = ctx.trayAsk) === null || _e === void 0 ? void 0 : _e.call(ctx, [{ n: 'Бросить урон', main: true, go: () => c.click() }]);
        return;
    }
    if (roll === null || roll === void 0 ? void 0 : roll.fumble) {
        if (!win)
            flow.append(el('p', 'ft-note', '1 на кубике: промах, что бы ни было.'));
    }
    else if (!win)
        flow.append(el('p', 'ft-note', 'Назовите число мастеру. Что он скажет?'));
    let preHere = false;
    let trayMiss = false;
    if (roll) {
        const ev = { t: 'attack', with: base.with, roll: roll.id, ...(pickedFoe(ctx) ? { foe: pickedFoe(ctx) } : {}) };
        const pre = offers(ctx.hero, ev, ctx.rules).list.filter((o) => !o.auto);
        const inTray = (pre.length > 0 || inspItems(ctx, roll.id).length > 0) && !!((_f = ctx.trayMore) === null || _f === void 0 ? void 0 : _f.call(ctx, roll.id, () => attackItems(ctx, ev)));
        preHere = pre.length > 0 && !inTray;
        trayMiss = !!roll.fumble && inTray;
        if (preHere)
            offersBlock(ctx, flow, { list: pre, title: 'До ответа мастера можно' }, (n) => {
                hitResult(ctx, flow, a, base, logOf(ctx, roll.id));
                flow.prepend(el('p', 'ft-note', n));
            });
    }
    const row = el('div', 'ft-two');
    if (!(roll === null || roll === void 0 ? void 0 : roll.fumble)) {
        const hit = deedBtn('Попал', () => dmgStep(ctx, flow, a, struck(a, base, roll), false, true));
        row.append(hit);
        flow.append(...bodyWays(a, false, (o) => dmgStep(ctx, flow, a, { ...base, ...o }, false, true)));
        const foe = pickedFoe(ctx);
        const sure = roll && ((_j = (_h = (_g = ctx.hero.state) === null || _g === void 0 ? void 0 : _g.turn) === null || _h === void 0 ? void 0 : _h.round) !== null && _j !== void 0 ? _j : 1) <= 1 && offers(ctx.hero, { t: 'my-hit', with: base.with, ...(foe ? { foe } : {}) }, ctx.rules).list.find((x) => { var _a, _b, _c; return x.auto && ((_a = x.ask) === null || _a === void 0 ? void 0 : _a.length) && ((_c = (_b = ctx.rules.acts.get(x.id)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.crit); });
        if (sure) {
            const b = softBtn('Попал, это крит', () => dmgStep(ctx, flow, a, base, true, true));
            b.dataset.crit = sure.id;
            flow.append(el('p', 'ft-note', `${sure.n}: попадание критическое, если ${(_k = sure.ask) === null || _k === void 0 ? void 0 : _k.join(', ')}.`), b);
        }
    }
    const miss = softBtn('Мимо', () => {
        var _a, _b, _c, _d, _e, _f, _g;
        const foe = pickedFoe(ctx);
        const missOffers = offers(ctx.hero, { t: 'miss', with: base.with, ...(roll ? { roll: roll.id } : {}), ...(foe ? { foe } : {}) }, ctx.rules);
        const auto = missOffers.list.filter((x) => x.auto);
        let note = 'Мимо.';
        const slip = missEnds(ctx.hero, ctx.rules, base.with);
        const missPart = !!((_b = (_a = ctx.rules.spells.get(base.with)) === null || _a === void 0 ? void 0 : _a.dmg) === null || _b === void 0 ? void 0 : _b.some((d) => d.miss));
        let around = [];
        const said = (r) => {
            var _a, _b, _c, _d, _e, _f;
            if ((_a = r.out.sum) === null || _a === void 0 ? void 0 : _a.total)
                note = `Мимо, но урон всё равно есть: ${r.out.sum.total} (${byWords(r.out.sum.by)}).`;
            if (((_b = r.out.sum) === null || _b === void 0 ? void 0 : _b.total) || r.out.apart) {
                (_c = ctx.trayTotal) === null || _c === void 0 ? void 0 : _c.call(ctx, { total: ((_d = r.out.sum) === null || _d === void 0 ? void 0 : _d.total) || 0, apart: (_e = r.out.apart) === null || _e === void 0 ? void 0 : _e.rolls });
                around = [...spellLines(ctx, r, base, true), ...addLines(ctx, r)];
                if (!((_f = r.out.sum) === null || _f === void 0 ? void 0 : _f.total))
                    note = 'Мимо, но урон вокруг цели всё равно есть.';
            }
            else
                around = addLines(ctx, r);
        };
        if (auto.length || slip || missPart) {
            const r = ctx.play({ t: 'attack', ...base, mode: 'miss', ...(foe ? { foe } : {}) });
            ctx.redraw();
            if (!r.no && r.out.back)
                note = 'Мимо. Не помогло, поэтому кость осталась у вас.';
            const own = !r.no && ((_c = r.out.sum) === null || _c === void 0 ? void 0 : _c.total) && !r.out.apart && (r.out.adds || []).find((x) => { var _a, _b; return (_b = (_a = ctx.rules.acts.get(x.act)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.fixed; });
            if (own && r.out.adds.length === 1) {
                ctx.redraw();
                flow.replaceChildren(el('p', 'ft-note', `${ctx.rules.acts.get(own.act).a.n}: вы промахнулись, но цель всё равно получает ${r.out.sum.total} (${kindsOf(r.out.sum.by).slice(2)}).`));
                remind(ctx, flow, 'miss', ofAttack(a));
                useMark(flow, false, 1);
                const e = (r.events || []).find((v) => v.t === 'roll');
                (_d = ctx.trayFlat) === null || _d === void 0 ? void 0 : _d.call(ctx, r.out.sum.total, `Мимо, но урон есть. Назовите мастеру${kindsOf(r.out.sum.by)}`, e);
                if (!base.opp && !base.ready)
                    twfNext(ctx, flow, a);
                useTail(ctx, flow, false);
                return;
            }
            if (!r.no)
                said(r);
            if (!r.no && slip)
                note += ` «${(_e = ctx.rules.spells.get(slip.id)) === null || _e === void 0 ? void 0 : _e.n}» больше не держится.`;
        }
        flow.replaceChildren(el('p', 'ft-note', note), ...around.map((t) => el('p', 'ft-note', t)));
        remind(ctx, flow, 'miss', ofAttack(a));
        useMark(flow, false);
        (_f = ctx.trayMean) === null || _f === void 0 ? void 0 : _f.call(ctx, 'Мимо');
        const hookOf = (x) => { var _a; return (_a = fixOf(ctx.rules, x)) === null || _a === void 0 ? void 0 : _a.hook; };
        const again = roll && !afterMiss ? missOffers.list.filter((x) => { var _a, _b; return !x.auto && x.can && (hookOf(x) === 'reroll-fail' || hookOf(x) === 'new-attack' || (AFTER_ROLL.has(hookOf(x)) && ((_b = (_a = x.cmd) === null || _a === void 0 ? void 0 : _a.opts) === null || _b === void 0 ? void 0 : _b.roll) === roll.id)); }) : [];
        const inTray = again.length > 0 && !!((_g = ctx.trayMore) === null || _g === void 0 ? void 0 : _g.call(ctx, roll.id, () => afterItems(ctx, roll.id, 'miss', { with: base.with, ...(foe ? { foe } : {}) }, () => {
            hitStep(ctx, flow, a, base, true);
        }), true));
        if (again.length && !inTray) {
            flow.append(el('p', 'ft-note', 'После промаха можно'));
            for (const o of again) {
                const re = hookOf(o) === 'reroll-fail';
                const again2 = hookOf(o) === 'new-attack';
                const no = el('div', 'ft-note');
                const b = pickRow(re ? `${o.n}: перебросить к20` : again2 ? `${o.n}: ещё одна атака` : o.n, o.note || '', () => {
                    const send = (cmd) => {
                        const r = ctx.play(cmd);
                        if (r.no) {
                            if (r.no.need)
                                askNeed(ctx, no, r.no, cmd, send);
                            else
                                noLine(ctx, no, r.no, () => no.replaceChildren());
                            return;
                        }
                        ctx.redraw();
                        if (again2) {
                            hitStep(ctx, flow, a, base);
                            flow.prepend(el('p', 'ft-note', `${o.n}: бросьте новую атаку${o.id === 'curving-shot' ? ' по другой цели в 60 футах от первой' : ''}.`));
                            return;
                        }
                        hitResult(ctx, flow, a, base, logOf(ctx, roll.id), true);
                        flow.prepend(el('p', 'ft-note', re ? `${o.n}: к20 брошен заново, берётся новый бросок.` : `${o.n}: бросок изменён.`));
                    };
                    send(o.kind === 'spell' ? o.cmd : re ? { t: 'reroll', roll: roll.id, via: o.id } : { t: 'use', act: o.id, opts: o.cmd.opts });
                }, { cls: 'ft-offer ft-add-o' });
                b.dataset.again = o.id;
                flow.append(b, no);
            }
        }
        const blows = missOffers.list.filter((x) => x.kind === 'spell' && x.can);
        if (blows.length && !again.length)
            flow.append(el('p', 'ft-note', 'После промаха можно'));
        for (const o of blows) {
            const no = el('div', 'ft-note');
            const b = pickRow(offerName(o, true), offerSay(o, 'Только если'), (e) => {
                if (onName(e))
                    return;
                const r = ctx.play({ t: 'attack', ...base, mode: 'miss', ...(foe ? { foe } : {}), add: [o.cmd] });
                if (r.no) {
                    noLine(ctx, no, r.no, () => no.replaceChildren());
                    return;
                }
                ctx.redraw();
                said(r);
                flow.replaceChildren(el('p', 'ft-note', note), ...around.map((t) => el('p', 'ft-note', t)));
                useMark(flow, false);
                edgeTiles(ctx, flow);
                if (!base.opp && !base.ready)
                    twfNext(ctx, flow, a);
                useTail(ctx, flow, false);
            }, { cls: 'ft-offer ft-add-o' });
            b.dataset.add = o.id;
            flow.append(b, ...(o.slots && o.slots.length > 1 ? [slotSwitch(o.slots, (s) => { o.cmd = slotTo(o.cmd, s); })] : []), no);
        }
        edgeTiles(ctx, flow);
        if (!base.opp && !base.ready)
            twfNext(ctx, flow, a);
        useTail(ctx, flow, !auto.length && !missPart && !again.length && !blows.length && !flow.querySelector('[data-more]'));
    });
    row.append(miss);
    flow.append(row);
    reveal(flow);
    const hitB = (row.querySelector('.go:not(.go-soft)'));
    if (trayMiss)
        (_l = ctx.trayAsk) === null || _l === void 0 ? void 0 : _l.call(ctx, [{ n: 'Мимо', main: true, go: () => miss.click() }]);
    else if (hitB && !preHere)
        (_m = ctx.trayAsk) === null || _m === void 0 ? void 0 : _m.call(ctx, [{ n: 'Попал', main: true, go: () => hitB.click() }, { n: 'Мимо', go: () => miss.click() }]);
}
export function rollAt(node, ids) {
    const list = ([]).concat(ids || []).filter(Boolean);
    if (list.length)
        node.dataset.rollAt = list.join(' ');
    return node;
}
export function rollOut(v, ids, how) {
    const r = totalLine(v, { how });
    rollAt(r.v, ids);
    return r.b;
}
export function reveal(flow) {
    requestAnimationFrame(() => { if (flow.lastElementChild)
        scrollNear(flow.lastElementChild); });
}
function byWords(by) {
    return Object.entries(by || {}).map(([t, v]) => `${dmgWord(t) || 'урон'} ${v}`).join(', ');
}
function dmgStep(ctx, flow, a, base0, crit, quick) {
    var _a, _b;
    if (base0.blow) {
        base0.blow([crit]);
        return;
    }
    flow.replaceChildren();
    useMark(flow, true, 1);
    if (a.dmg === '0' && !((_a = a.extra) === null || _a === void 0 ? void 0 : _a.length)) {
        flow.append(el('p', 'drawer-foot', 'Урона это оружие не наносит.'));
        nextTiles(ctx, flow, offers(ctx.hero, { t: 'my-hit', with: base0.with, crit }, ctx.rules).list.filter((x) => x.can && !x.auto), 'При попадании');
        useTail(ctx, flow, false);
        reveal(flow);
        return;
    }
    const { leap, ...base } = base0;
    const foe = leap ? undefined : pickedFoe(ctx);
    const o = offers(ctx.hero, { t: 'my-hit', with: base.with, crit, ...(foe ? { foe } : {}) }, ctx.rules);
    o.list = o.list.filter((x) => !nextBlow(ctx.rules, x.id));
    const chosen = addPicker(flow, o);
    let savage = false;
    if (base.opp && a.oppTwice)
        flow.append(toggleCard(a.oppTwice, 'Бросить кости урона дважды и взять лучшее', false, (on) => { savage = on; }));
    else if (a.savage)
        flow.append(toggleCard('Дикий атакующий', 'Перебросить кости урона оружия и взять лучшее. Раз в ход', false, (on) => { savage = on; }));
    const out = el('div', 'ft-note');
    const go = deedBtn(crit ? 'Бросить урон крита' : 'Бросить урон', () => {
        const add = o.list.filter((x) => chosen.has(x.id)).map((x) => x.cmd);
        const cmd = { t: 'attack', ...base, mode: crit ? 'crit' : 'dmg', ...(foe ? { foe } : {}), ...(add.length ? { add } : {}), ...(savage ? { savage: true } : {}) };
        const shown = (r) => {
            dmgResult(ctx, flow, r, base);
            if (r.out.leap)
                flow.append(leapAsk(ctx, flow, a, base));
            afterRolls(ctx, flow, dmgEvent(ctx, base, r.out.dmg));
            edgeTiles(ctx, flow);
            if (!base.dry)
                sameNext(ctx, flow, a, base);
            if (!base.opp && !base.ready)
                twfNext(ctx, flow, a);
            useTail(ctx, flow, false);
        };
        const send = (c) => {
            const r = ctx.play(c, (r2) => {
                ctx.redraw();
                if (r2.cancelled) {
                    dmgStep(ctx, flow, a, base0, crit);
                    return;
                }
                shown(r2);
            });
            if (r.no) {
                if (r.no.need) {
                    askNeed(ctx, out, r.no, c, send);
                    return;
                }
                noLine(ctx, out, r.no, () => dmgStep(ctx, flow, a, base0, crit));
                return;
            }
            ctx.redraw();
            shown(r);
        };
        send(cmd);
    });
    flow.append(go, out);
    reveal(flow);
    const flat = !/d/.test(String((_b = a.dmg) !== null && _b !== void 0 ? _b : 'd'));
    const tray = !((globalThis).APP_TRAY_OFF);
    if (quick && ((tray && !flat) || (!a.savage && !o.list.some((x) => x.can && !x.auto))))
        go.click();
}
function addPicker(flow, o) {
    var _a, _b;
    const chosen = new Set();
    if (o.list.length || ((_a = o.plus) === null || _a === void 0 ? void 0 : _a.length)) {
        flow.append(el('h3', 'ft-h3', 'После попадания можно добавить'));
        for (const x of o.list) {
            const card = pickRow(offerName(x, true), offerSay(x, 'Только если'), (e) => {
                if (onName(e) || !x.can || x.auto)
                    return;
                if (chosen.has(x.id))
                    chosen.delete(x.id);
                else
                    chosen.add(x.id);
                setPicked(card, chosen.has(x.id));
            }, { cls: 'ft-offer ft-add-o' });
            setPicked(card, !!x.auto);
            if (!x.can)
                card.classList.add('is-no');
            if (x.auto)
                card.classList.add('is-auto');
            card.dataset.add = x.id;
            flow.append(card);
            if (x.can && !x.auto && ((_b = x.slots) === null || _b === void 0 ? void 0 : _b.length) > 1)
                flow.append(slotSwitch(x.slots, (s) => { x.cmd = slotTo(x.cmd, s); }));
        }
        for (const p of o.plus || [])
            flow.append(el('p', 'drawer-foot', `${p.n}: +${p.v} к урону по этой цели, само.`));
    }
    return chosen;
}
const kindsOf = (by) => { const w = Object.keys(by || {}).map((t) => dmgWord(t)).filter(Boolean); return w.length ? `: ${w.join(', ')}` : ''; };
function leapAsk(ctx, flow, a, base) {
    const box = el('div', 'ft-leap');
    const out = el('div', 'ft-note');
    const next = { with: base.with, ...(base.slot ? { slot: base.slot } : {}), leap: true };
    const go = deedBtn('Бросить атаку по новой цели', () => {
        var _a;
        const was = [...flow.childNodes];
        const r = ctx.play({ t: 'attack', with: next.with, ...(next.slot ? { slot: next.slot } : {}), ray: true, ...(ctx.adv ? { adv: ctx.adv } : {}) }, (r2) => {
            var _a, _b;
            ctx.redraw();
            if (r2.cancelled) {
                flow.replaceChildren(...was);
                useMark(flow, false, 1);
                return;
            }
            hitResult(ctx, flow, a, next, logOf(ctx, (_b = (_a = r2.out.attack) === null || _a === void 0 ? void 0 : _a.roll) !== null && _b !== void 0 ? _b : r2.out.roll));
        });
        if (r.no) {
            noLine(ctx, out, r.no, () => out.replaceChildren());
            return;
        }
        ctx.redraw();
        hitResult(ctx, flow, a, next, logOf(ctx, (_a = r.out.attack) === null || _a === void 0 ? void 0 : _a.roll));
    });
    box.append(el('p', 'ft-note', 'На двух костях одно число: снаряд перескакивает на другое существо в 30 футах от цели. Мастер назовёт кого.'), go, out);
    return box;
}
const plusWords = (ctx, r) => (r.out.plus || []).map((x) => { var _a, _b, _c; return `ещё ${x.n} · ${((_b = (_a = ctx.rules.acts.get(x.from)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.n) || ((_c = ctx.rules.spells.get(x.from)) === null || _c === void 0 ? void 0 : _c.n) || 'по отмеченной цели'}`; }).join(', ');
export function lateWords(ctx, r) {
    var _a;
    const late = ((_a = r.out.apart) === null || _a === void 0 ? void 0 : _a.late) || {};
    return Object.keys(late).map((id) => {
        var _a;
        const e = logOf(ctx, id);
        if (!(e === null || e === void 0 ? void 0 : e.total))
            return '';
        const kind = dmgWord((_a = e.tags) === null || _a === void 0 ? void 0 : _a[0]);
        return `ещё ${e.total}${kind ? ` (${kind})` : ''}, если цель провалит спасбросок${late[id] === 'half' ? `, иначе ${Math.floor(e.total / 2)}` : ''}`;
    }).filter(Boolean).join('; ');
}
const noteLine = (note) => (note ? `${note.charAt(0).toUpperCase()}${note.slice(1)}${/[.!?]$/.test(note) ? '' : '.'}` : '');
function addLines(ctx, r) {
    var _a, _b, _c, _d, _e, _f, _g;
    const both = new Set(r.out.both || []);
    const apart = new Set([...(((_a = r.out.apart) === null || _a === void 0 ? void 0 : _a.rolls) || []), ...both]);
    const out = [];
    for (const x of r.out.adds || []) {
        const own = (x.rolls || []).filter((id) => apart.has(id));
        const flat = (x.rolls || []).map((id) => logOf(ctx, id)).filter((e) => { var _a; return (e === null || e === void 0 ? void 0 : e.kind) === 'dmg' && !((_a = e.dice) === null || _a === void 0 ? void 0 : _a.length) && e.total && !apart.has(e.id); });
        const view = (ctx.sheet.acts || []).find((a) => a.id === x.act);
        const def = ((_b = ctx.rules.acts.get(x.act)) === null || _b === void 0 ? void 0 : _b.a) || view || {};
        const noted = !!def.next && !!def.note;
        if (!x.save && !own.length && !x.said && !flat.length && !noted)
            continue;
        const spell = ctx.rules.spells.get((_c = view === null || view === void 0 ? void 0 : view.src) === null || _c === void 0 ? void 0 : _c.id) || ctx.rules.spells.get(String(x.act).replace(/-hit$/, ''));
        const n = own.reduce((k, id) => { var _a; return k + (((_a = logOf(ctx, id)) === null || _a === void 0 ? void 0 : _a.total) || 0); }, 0);
        const kind = own.length ? dmgWord((_e = (_d = logOf(ctx, own[0])) === null || _d === void 0 ? void 0 : _d.tags) === null || _e === void 0 ? void 0 : _e[0]) : '';
        const twice = def.double && x.save && ((_f = r.out.sum) === null || _f === void 0 ? void 0 : _f.total);
        if (flat.length) {
            out.push(`${def.n || (view === null || view === void 0 ? void 0 : view.n) || 'Добавка'}: ещё ${flat.map((e) => { var _a; return `${e.total} (${dmgWord((_a = e.tags) === null || _a === void 0 ? void 0 : _a[0]) || 'урон'})`; }).join(' и ')}, уже в сумме.`);
            if (!x.save && !own.length && !x.said && !noted)
                continue;
        }
        out.push([
            `${def.n || (view === null || view === void 0 ? void 0 : view.n) || (spell === null || spell === void 0 ? void 0 : spell.n) || 'Добавка'}.`,
            ((_g = x.ask) === null || _g === void 0 ? void 0 : _g.length) ? `Если ${condsText(x.ask).join(', ')}.` : '',
            own.length ? (own.some((id) => both.has(id)) ? `Второму существу тоже ${n} (${kind || 'урон'}).` : `Отдельно ${n} (${kind || 'урон'}), в сумму удара не входит.`) : '',
            x.save ? own.length && def.area ? saveWords(ctx, { save: x.save }, undefined, { dmg: n, who: aroundWho(def.area, (def.dmg || []).some((d) => d.apart === 'other')) })
                : twice ? saveWords(ctx, { id: x.act, save: { ...x.save, half: true } }, undefined, { dmg: twice * 2 })
                    : saveWords(ctx, { id: x.act, save: x.save }, { out: { use: { rolls: x.rolls, save: x.save } } }) : '',
            twice ? '' : noteLine(def.note || (spell === null || spell === void 0 ? void 0 : spell.note)),
        ].filter(Boolean).join(' '));
    }
    return out;
}
function farLine(ctx, box, rec) {
    var _a, _b;
    const far = (_b = (_a = ctx.sheet.attacks) === null || _a === void 0 ? void 0 : _a.find((a) => a.with === rec.id)) === null || _b === void 0 ? void 0 : _b.far;
    if (typeof far === 'number' && far !== rec.range)
        box.append(el('p', 'drawer-foot', `Дальность у вас ${far} ${plural(far, 'фут', 'фута', 'футов')}, в описании ниже названа обычная.`));
    for (const m of ctx.sheet.changes.get('say.dmg', { spell: true, spellId: rec.id }, ctx.sheet.hpOk))
        box.append(el('p', 'drawer-foot', `${m.src.n}: ${m.v}.`));
}
const lackWords = (v) => { const l = [['V', 'слов'], ['S', 'жестов'], ['M', 'материала']].filter(([k]) => v.includes(k)).map(([, n]) => n); return l.length === 3 ? 'без слов, жестов и материала' : `без ${l.join(' и ')}`; };
function spellTerms(ctx, box, rec) {
    const all = (ctx.sheet.spells || []).filter((s) => s.id === rec.id);
    const seen = new Set();
    for (const s of all) {
        if (!s.src)
            continue;
        const comp = (s.alter || []).filter((a) => a.k === 'comp' && !a.if).map((a) => String(a.v)).join('');
        const lack = comp && all.some((x) => !x.alter) ? lackWords([...comp].filter((k) => String(rec.comp).includes(k)).join('')) : '';
        const v = [lack.length > 4 ? lack : '', s.say || ''].filter(Boolean).join('; ');
        if (!v || seen.has(v))
            continue;
        seen.add(v);
        box.append(sayLine(ctx, 'terms', s.src, v));
    }
}
export function spellLines(ctx, r, base, miss = false) {
    var _a, _b, _c, _d;
    const rec = ctx.rules.spells.get(base.with);
    if (!rec)
        return [];
    const row = (((_a = ctx.sheet.shot) === null || _a === void 0 ? void 0 : _a.with) === rec.id && ((_b = ctx.hero.state) === null || _b === void 0 ? void 0 : _b.shot) ? ctx.sheet.shot : null) || spellRow(ctx.sheet, rec.id, shotCls(ctx.hero.log, rec.id)) || {};
    const own = (((_c = r.out.apart) === null || _c === void 0 ? void 0 : _c.rolls) || []).map((id) => logOf(ctx, id)).filter((e) => (e === null || e === void 0 ? void 0 : e.of) === rec.id);
    const n = own.reduce((k, e) => k + e.total, 0);
    const kind = own.length ? dmgWord((_d = own[0].tags) === null || _d === void 0 ? void 0 : _d[0]) : '';
    return [
        own.length ? [`Отдельно ${n} (${kind || 'урон'}).`, spellSave(ctx, rec, row, n, aroundWho({ size: 5 }, false))].join(' ') : miss ? '' : spellSave(ctx, rec, row, 0),
        miss ? '' : hitWords(ctx, rec),
    ].filter(Boolean);
}
function hitWords(ctx, rec) {
    var _a, _b;
    const dc = (_a = entryOf(ctx.sheet, rec.id, shotCls(ctx.hero.log, rec.id))) === null || _a === void 0 ? void 0 : _a.dc;
    return (((_b = textsOf(ctx.rules).after(rec.id)) === null || _b === void 0 ? void 0 : _b.hit) || '').replace(/спасбросок [А-Я][а-я]+/, (w) => (dc ? `${w}, Сл ${dc}` : w));
}
function twiceAsk(ctx, d, total) {
    const row = el('div', 'ft-two');
    const done = (t) => row.replaceWith(el('p', 'ft-note', t));
    row.append(deedBtn(`Провалила: ${total * 2}`, () => {
        var _a, _b;
        const r = ctx.play({ t: 'foe.hurt', foe: d.foe, by: d.by, again: true });
        if (r.no) {
            noLine(ctx, row, r.no, () => { });
            return;
        }
        ctx.redraw();
        done(`Цель провалила спасбросок: урон ${total * 2}, снято ещё ${(_b = (_a = r.out.hurt) === null || _a === void 0 ? void 0 : _a.n) !== null && _b !== void 0 ? _b : total}.`);
    }), softBtn(`Устояла: ${total}`, () => done(`Цель устояла: урон остаётся ${total}.`)));
    return row;
}
function dmgResult(ctx, flow, r, base = {}) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    flow.replaceChildren();
    useMark(flow, false, 1);
    const win = inWin(flow);
    const sum = r.out.sum || { total: 0, by: {} };
    const rolls = (r.events || []).filter((e) => e.t === 'roll');
    const empty = !sum.total && !rolls.some((e) => { var _a; return (_a = e.dice) === null || _a === void 0 ? void 0 : _a.length; }) && !r.out.apart;
    if (empty && (((_a = textsOf(ctx.rules).after(base.with)) === null || _a === void 0 ? void 0 : _a.hit) || r.out.strike)) {
        if (win)
            (_b = ctx.trayMean) === null || _b === void 0 ? void 0 : _b.call(ctx, 'Попал');
        strikeInto(flow, r, true);
        for (const t of spellLines(ctx, r, base))
            flow.append(el('p', 'ft-note', t));
        reveal(flow);
        return;
    }
    if (!win)
        flow.append(rollOut(sum.total, rolls.map((e) => e.id), byWords(sum.by)));
    else if (!rolls.some((e) => { var _a; return (_a = e.dice) === null || _a === void 0 ? void 0 : _a.length; }))
        (_c = ctx.trayFlat) === null || _c === void 0 ? void 0 : _c.call(ctx, sum.total, `Назовите урон мастеру${kindsOf(sum.by)}`, rolls[0]);
    else
        (_d = ctx.trayTotal) === null || _d === void 0 ? void 0 : _d.call(ctx, { total: sum.total, apart: (_e = r.out.apart) === null || _e === void 0 ? void 0 : _e.rolls, plus: plusWords(ctx, r), late: lateWords(ctx, r) });
    const kinds = (((_f = r.out.chaos) === null || _f === void 0 ? void 0 : _f.types) || []).map((t) => dmgWord(t));
    if (kinds.length)
        flow.append(el('p', 'ft-note', kinds.length > 1 ? `Вид урона решили к8: ${kinds.join(' или ')}. Выберите один и назовите мастеру.` : `Вид урона решили к8: ${kinds[0]}.`));
    strikeInto(flow, r, true);
    for (const t of [...spellLines(ctx, r, base), ...addLines(ctx, r)])
        flow.append(el('p', 'ft-note', t));
    if (((_g = r.out.double) === null || _g === void 0 ? void 0 : _g.foe) && !((_h = r.out.hurt) === null || _h === void 0 ? void 0 : _h.down))
        flow.append(twiceAsk(ctx, r.out.double, sum.total));
    if (Object.keys(((_j = r.out.apart) === null || _j === void 0 ? void 0 : _j.late) || {}).some((id) => { var _a, _b, _c; return (_c = (_b = (_a = logOf(ctx, id)) === null || _a === void 0 ? void 0 : _a.to) === null || _b === void 0 ? void 0 : _b.foes) === null || _c === void 0 ? void 0 : _c.length; }))
        flow.append(el('p', 'ft-note', 'Хиты цели на «Поле боя» уже уменьшены и на этот урон. Если она спаслась, верните их там: «Вылечился».'));
    tellTail(ctx, flow, r);
    if (!base.ray)
        remind(ctx, flow, 'kill', undefined, { pre: 'если враг убит, ' });
    const more = r.out.grant || (r.out.adds || []).map((x) => { var _a, _b; return (_b = (_a = ctx.rules.acts.get(x.act)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.grant; }).find(Boolean);
    if (more)
        grantAtks(ctx, flow, more);
    for (const x of r.out.adds || [])
        if (x.spent === 'stay')
            flow.append(el('p', 'drawer-foot', stayWords(ctx, x.act)));
    if (!win)
        flow.append(el('p', 'drawer-foot', 'Назовите урон мастеру.'));
    reveal(flow);
}
function spellStep(ctx, flow, a, rec, sp, mode = {}) {
    var _a;
    flow.replaceChildren();
    useMark(flow, true, 0);
    const redo = () => spellStep(ctx, flow, a, rec, sp, mode);
    const multi = !!rec.atk && rec.rep !== undefined;
    foeRow(ctx, flow, a);
    let raysSaid;
    castButtons(ctx, flow, rec, sp, (r, cmd, again) => {
        var _a, _b, _c, _d, _e, _f, _g, _h;
        if ((_a = r.out.cast) === null || _a === void 0 ? void 0 : _a.bead) {
            flow.replaceChildren(el('p', 'ft-note', `${rec.n}: в бусине, ячейка ${roman(r.out.cast.slot)} круга потрачена.`), tellLine(ctx, r, cmd, withWords(ctx, r, cmd)));
            useMark(flow, false);
            useTail(ctx, flow, false);
            return;
        }
        const ids = ((_b = r.out.cast) === null || _b === void 0 ? void 0 : _b.rolls) || [];
        const atkRolls = ids.map((id) => logOf(ctx, id)).filter((x) => (x === null || x === void 0 ? void 0 : x.kind) === 'attack');
        const atkRoll = atkRolls[0];
        const n = ((_c = r.out.cast) === null || _c === void 0 ? void 0 : _c.rays) || atkRolls.length;
        const twin = !!((_d = r.out.cast) === null || _d === void 0 ? void 0 : _d.twin);
        const ww = withWords(ctx, r, cmd);
        if (n > 1 && ((_e = ctx.useOn) === null || _e === void 0 ? void 0 : _e.call(ctx))) {
            raysNew(ctx, flow, { with: rec.id, ...(cmd.slot ? { slot: cmd.slot } : {}) }, n, ww || undefined, twin);
            return;
        }
        if (n > 1) {
            raysSaid = raysStep(ctx, flow, { with: rec.id, ...(cmd.slot ? { slot: cmd.slot } : {}) }, n, atkRolls, again ? raysSaid : undefined, undefined, twin);
            if (ww)
                flow.append(el('p', 'ft-note act-with', ww));
            return;
        }
        if (atkRoll) {
            hitResult(ctx, flow, a, { with: rec.id, ...(cmd.slot ? { slot: cmd.slot } : {}) }, atkRoll);
            if (ww)
                flow.append(el('p', 'ft-note act-with', ww));
            return;
        }
        flow.replaceChildren();
        useMark(flow, false);
        const win = inWin(flow);
        if (ww)
            flow.append(tellLine(ctx, r, cmd, ww));
        const dmg = ids.map((id) => logOf(ctx, id)).filter((x) => (x === null || x === void 0 ? void 0 : x.kind) === 'dmg');
        if (dmg.length) {
            const total = dmg.reduce((s, x) => s + x.total, 0);
            if (!win)
                flow.append(rollOut(total, dmg.map((x) => x.id), dmg.length > 1 ? dmg.map((x) => x.total).join(' + ') : dmgWord((_f = dmg[0].tags) === null || _f === void 0 ? void 0 : _f[0])));
        }
        flow.append(el('p', 'ft-note', [`${rec.n}: наложено${cmd.slot ? `, ячейка ${roman(cmd.slot)} круга` : ''}.`,
            spellSave(ctx, rec, { ...a, dc: (_h = (_g = r.out.cast) === null || _g === void 0 ? void 0 : _g.dc) !== null && _h !== void 0 ? _h : a.dc }, dmg.filter((x) => !x.me && x.of === rec.id).reduce((n, x) => n + x.total, 0)),
            a.rep && dmg.length > 1 ? 'Каждый снаряд — своей цели или одной, как решите.' : ''].filter(Boolean).join(' ')));
        useTail(ctx, flow, false);
        reveal(flow);
    }, rec.atk ? (cmd) => { var _a; return ((multi || twinOf(ctx, cmd)) && (((_a = ctx.useOn) === null || _a === void 0 ? void 0 : _a.call(ctx)) || ctx.ui.rayHit === 'one') ? { one: true } : {}); } : undefined, { ...mode, roll: a.hit !== undefined && !mode.prep });
    if (a.hit !== undefined && !inWin(flow) && !(multi && ((_a = ctx.useOn) === null || _a === void 0 ? void 0 : _a.call(ctx))) && !flow.querySelector('.r3-row'))
        flow.prepend(modeRow(ctx, redo));
}
function rayRow(ctx) {
    return modeSwitch([{ v: 'all', n: 'Все сразу' }, { v: 'one', n: 'По одному' }], ctx.ui.rayHit === 'one' ? 'one' : 'all', (v) => { ctx.ui.rayHit = v; }, { label: 'Лучи бросать', key: 'rays' });
}
export function rayCard(ctx, i, roll, ans, set, win, one = 'Луч') {
    var _a, _b;
    const card = el('div', 'ft-ray');
    card.dataset.ray = String(i + 1);
    card.setAttribute('role', 'group');
    card.setAttribute('aria-label', `${one} ${i + 1}: ${(_a = roll === null || roll === void 0 ? void 0 : roll.total) !== null && _a !== void 0 ? _a : '?'}`);
    const t = el('div', 'ft-ray-t');
    t.append(el('b', '', `${one} ${i + 1}: ${(_b = roll === null || roll === void 0 ? void 0 : roll.total) !== null && _b !== void 0 ? _b : '?'}`));
    if (!win && roll)
        t.append(explainTap(ctx, el('span', '', `к20: ${d20Text(roll)} ${signed(roll.mod)}`), roll));
    card.append(t);
    if ((roll === null || roll === void 0 ? void 0 : roll.crit) || (roll === null || roll === void 0 ? void 0 : roll.fumble)) {
        card.classList.add(roll.crit ? 'is-auto' : 'is-no');
        card.append(el('span', 'ft-ray-auto', roll.crit ? (win ? 'Крит' : '20 на кубике: крит, кости урона вдвое') : (win ? '1: мимо' : '1 на кубике: мимо, что бы ни было')));
        return card;
    }
    card.append(modeSwitch([{ v: true, n: 'Попал', data: { hit: '1' } }, { v: false, n: 'Мимо', data: { hit: '0' } }], ans, set, { label: 'Что сказал мастер', hide: true, key: 'ray' }));
    return card;
}
function raysStep(ctx, flow, base, n, rolls, was, blow, twin) {
    var _a;
    const W = blow ? { one: 'атака', One: 'Атака', of: 'атаку', each: 'каждую атаку' } : twin ? { one: 'цель', One: 'Цель', of: 'цель', each: 'каждую цель' } : { one: 'луч', One: 'Луч', of: 'луч', each: 'каждый луч' };
    const list = rolls.slice();
    const aims = list.map((_, i) => { var _a; return (_a = was === null || was === void 0 ? void 0 : was.aims[i]) !== null && _a !== void 0 ? _a : (twin && i ? otherFoe(ctx, pickedFoe(ctx)) : pickedFoe(ctx)); });
    useMark(flow, true, 0);
    const more = (roll, foe) => {
        var _a;
        if (roll && !roll.crit)
            (_a = ctx.trayMore) === null || _a === void 0 ? void 0 : _a.call(ctx, roll.id, () => attackItems(ctx, { t: 'attack', with: base.with, roll: roll.id, ...(foe ? { foe } : {}) }));
    };
    if (list.length > 1) {
        const foe = pickedFoe(ctx);
        const first = list.find((x) => x && !x.crit);
        if (first)
            (_a = ctx.trayMore) === null || _a === void 0 ? void 0 : _a.call(ctx, first.id, () => list.flatMap((x, i) => (!x || x.crit ? [] : attackItems(ctx, { t: 'attack', with: base.with, roll: x.id, ...(foe ? { foe } : {}) })
                .map((it) => ({ ...it, key: `${it.key}@${i + 1}`, same: it.n, n: `${it.n} · ${W.one} ${i + 1}`, way: `${W.one} ${i + 1}: ${x.total}` })))));
    }
    const said = new Map([...((was === null || was === void 0 ? void 0 : was.said) || [])].filter(([i]) => { var _a; return list[i] && list[i].total === ((_a = was === null || was === void 0 ? void 0 : was.list[i]) === null || _a === void 0 ? void 0 : _a.total); }));
    const auto = (i) => { var _a, _b; return !!(((_a = list[i]) === null || _a === void 0 ? void 0 : _a.crit) || ((_b = list[i]) === null || _b === void 0 ? void 0 : _b.fumble)); };
    const isHit = (i) => { var _a, _b; return !!((_a = list[i]) === null || _a === void 0 ? void 0 : _a.crit) || (!((_b = list[i]) === null || _b === void 0 ? void 0 : _b.fumble) && said.get(i) === true); };
    const out = el('div', 'ft-note');
    const draw = () => {
        var _a;
        flow.replaceChildren();
        useMark(flow, true, 0);
        const win = inWin(flow);
        if (!win && !blow)
            flow.append(el('h3', 'ft-h3', list.length < n ? `${twin ? 'Цели' : 'Лучи'}: брошено ${list.length} из ${n}` : `${twin ? 'Цели' : 'Лучи'}: ${n}`));
        if (list.length) {
            const free = list.some((_, i) => !auto(i));
            if (free)
                flow.append(el('p', 'ft-note ft-ray-q', list.length > 1 ? `Что сказал мастер про ${W.each}?` : 'Что сказал мастер?'));
            const rays = el('div', 'ft-rays');
            list.forEach((roll, i) => rays.append(rayCard(ctx, i, roll, said.get(i), (v) => {
                said.set(i, v);
                drawGo();
            }, win, W.One)));
            flow.append(rays);
        }
        if (list.length < n) {
            if (!((_a = ctx.useOn) === null || _a === void 0 ? void 0 : _a.call(ctx)))
                flow.append(modeRow(ctx, draw));
            foeRow(ctx, flow, { with: base.with });
            const go = deedBtn(twin ? `Бросить по цели ${list.length + 1} из ${n}` : `Бросить луч ${list.length + 1} из ${n}`, () => {
                var _a;
                const foe = pickedFoe(ctx);
                const k = list.length;
                const r = ctx.play({ t: 'attack', ...base, ray: true, ...(ctx.adv ? { adv: ctx.adv } : {}), ...(foe ? { foe } : {}) }, (r2) => {
                    var _a, _b, _c, _d, _e, _f, _g;
                    ctx.redraw();
                    if (r2.cancelled) {
                        list.splice(k, 1);
                        aims.splice(k, 1);
                        said.delete(k);
                    }
                    else {
                        const now = logOf(ctx, (_e = (_c = (_b = (_a = r2.out) === null || _a === void 0 ? void 0 : _a.attack) === null || _b === void 0 ? void 0 : _b.roll) !== null && _c !== void 0 ? _c : (_d = r2.out) === null || _d === void 0 ? void 0 : _d.roll) !== null && _e !== void 0 ? _e : (_f = list[k]) === null || _f === void 0 ? void 0 : _f.id);
                        if ((now === null || now === void 0 ? void 0 : now.total) !== ((_g = list[k]) === null || _g === void 0 ? void 0 : _g.total))
                            said.delete(k);
                        list[k] = now;
                        more(now, foe);
                    }
                    draw();
                });
                if (r.no) {
                    noLine(ctx, out, r.no, draw);
                    return;
                }
                ctx.redraw();
                const roll = logOf(ctx, (_a = r.out.attack) === null || _a === void 0 ? void 0 : _a.roll);
                list.push(roll);
                aims.push(foe);
                more(roll, foe);
                draw();
            });
            flow.append(go);
        }
        flow.append(goBox, out);
        drawGo();
        reveal(flow);
    };
    const goBox = el('div', 'ft-ray-go');
    const noHits = () => {
        flow.replaceChildren(el('p', 'ft-note', blow ? 'Все атаки мимо.' : twin ? 'Мимо обеих целей.' : 'Все лучи мимо.'));
        useMark(flow, false);
        useTail(ctx, flow, true);
    };
    const drawGo = () => {
        goBox.replaceChildren();
        if (list.length < n)
            return;
        const row = el('div', 'ft-two');
        const open = list.map((_, i) => i).filter((i) => !auto(i) && !said.has(i));
        goBox.append(row);
        if (open.length) {
            const rest = open.length < n;
            if (open.length > 1 || !rest) {
                row.append(deedBtn(rest ? 'Остальные попали' : 'Попали все', () => { for (const i of open)
                    said.set(i, true); draw(); }));
                row.append(softBtn(rest ? 'Остальные мимо' : 'Все мимо', () => {
                    for (const i of open)
                        said.set(i, false);
                    if (list.some((_, i) => isHit(i)))
                        draw();
                    else
                        noHits();
                }));
            }
            else
                row.append(deedBtn(`Ответьте про ${W.of} ${open[0] + 1}`, () => { }, 'is-wait'));
            const w = row.querySelector('.is-wait');
            if (w)
                (w).disabled = true;
            row.classList.toggle('ft-two', !w);
            return;
        }
        const hits = list.map((_, i) => i).filter(isHit);
        if (!hits.length) {
            row.append(deedBtn('Все мимо: закончить', noHits));
            row.classList.remove('ft-two');
            return;
        }
        if (blow) {
            row.append(deedBtn('Бросить урон', () => blow(hits.map((i) => { var _a; return !!((_a = list[i]) === null || _a === void 0 ? void 0 : _a.crit); }))));
            row.classList.remove('ft-two');
            return;
        }
        const dmg = (way) => raysDmg(ctx, flow, base, hits.map((i) => { var _a; return ({ i, crit: !!((_a = list[i]) === null || _a === void 0 ? void 0 : _a.crit), foe: aims[i] }); }), way, twin);
        row.append(deedBtn(hits.length > 1 ? (twin ? 'Урон обеим целям разом' : `Урон ${hits.length} лучей разом`) : `Урон ${twin ? 'цели' : 'луча'} ${hits[0] + 1}`, () => dmg('all')));
        if (hits.length > 1)
            row.append(softBtn('Урон по очереди', () => dmg('one')));
        else
            row.classList.remove('ft-two');
    };
    draw();
    return { list, said, aims };
}
function raysDmg(ctx, flow, base, hits, way, twin) {
    var _a;
    flow.replaceChildren();
    useMark(flow, true, 1);
    const win = inWin(flow);
    const foe = hits[0].foe;
    const o = offers(ctx.hero, { t: 'my-hit', with: base.with, crit: hits[0].crit, ...(foe ? { foe } : {}) }, ctx.rules);
    const chosen = addPicker(flow, o);
    if (o.list.some((x) => x.can && !x.auto) && hits.length > 1)
        flow.append(el('p', 'drawer-foot', `Выбранное здесь добавится к ${twin ? 'первой цели' : 'первому лучу'}.`));
    const tally = el('div', 'ft-ray-sum');
    const out = el('div', 'ft-note');
    const box = el('div', 'ft-ray-go');
    flow.append(tally, box, out);
    const parts = [];
    let done = [];
    let ids = [];
    let by = {};
    let total = 0;
    const sumUp = () => {
        done = [];
        ids = [];
        by = {};
        total = 0;
        for (const p of parts) {
            ids.push(...(p.r.out.dmg || []));
            (p.r.out.rays || []).forEach((x, k) => {
                done.push({ ...x, i: p.part[k].i });
                total += x.total;
                for (const [t, v] of Object.entries(x.by || {}))
                    by[t] = (by[t] || 0) + Number(v);
            });
        }
    };
    const nameRays = (r, part) => { var _a; return (_a = ctx.trayNames) === null || _a === void 0 ? void 0 : _a.call(ctx, Object.fromEntries((r.out.rays || []).flatMap((x, k) => (x.rolls || []).map((id) => [id, `${twin ? 'Цель' : 'Луч'} ${part[k].i + 1}`])))); };
    const pick = () => o.list.filter((x) => chosen.has(x.id)).map((x) => x.cmd);
    const roll = (from, count) => {
        const part = hits.slice(from, from + count);
        const add = from === 0 ? pick() : [];
        const cmd = { t: 'attack', ...base, mode: 'dmg', rays: part.map((h) => h.crit), ...(from ? { from } : {}), ...(part[0].foe ? { foe: part[0].foe } : {}),
            ...(part.some((h) => h.foe !== part[0].foe) ? { foes: part.map((h) => h.foe) } : {}), ...(add.length ? { add } : {}) };
        const at = parts.length;
        const send = (c) => {
            const r = ctx.play(c, (r2) => {
                ctx.redraw();
                if (r2.cancelled)
                    parts.length = at;
                else {
                    parts[at] = { r: r2, part };
                    nameRays(r2, part);
                }
                sumUp();
                show();
            });
            if (r.no) {
                if (r.no.need) {
                    askNeed(ctx, out, r.no, c, send);
                    return;
                }
                noLine(ctx, out, r.no, () => { });
                return;
            }
            ctx.redraw();
            for (const e of flow.querySelectorAll('.ft-add-o, .ft-h3, .drawer-foot'))
                e.remove();
            parts[at] = { r, part };
            nameRays(r, part);
            sumUp();
            out.replaceChildren();
            show();
        };
        send(cmd);
    };
    const show = () => {
        tally.replaceChildren();
        const fin = done.length >= hits.length;
        useMark(flow, !fin, 1);
        if (done.length && !win) {
            tally.append(rollOut(total, [], byWords(by)));
            for (const x of done)
                tally.append(el('p', 'drawer-foot ft-ray-d', `${twin ? 'Цель' : 'Луч'} ${x.i + 1}${x.crit ? ', крит' : ''}: ${x.total} (${byWords(x.by)})`));
        }
        else if (done.length > 1 && way === 'one') {
            tally.append(el('p', 'ft-note ft-ray-all', `${twin ? 'По целям' : 'По лучам'}: ${done.map((x) => `${twin ? 'цель' : 'луч'} ${x.i + 1}: ${x.total}`).join(', ')}. Всего ${total} (${byWords(by)})`));
        }
        box.replaceChildren();
        if (fin) {
            for (const p of parts.slice(0, 1))
                tellTail(ctx, tally, p.r);
            if (!win)
                tally.append(el('p', 'drawer-foot', 'Назовите урон мастеру.'));
            afterRolls(ctx, tally, dmgEvent(ctx, base, ids));
            useTail(ctx, flow, false);
            reveal(flow);
            return;
        }
        if (way === 'all' && !done.length) {
            const go = deedBtn(hits.some((h) => h.crit) ? 'Бросить урон (крит у своих лучей)' : 'Бросить урон', () => roll(0, hits.length));
            box.append(go);
        }
        else {
            const next = hits[done.length];
            const go = deedBtn(`Урон ${twin ? 'цели' : 'луча'} ${next.i + 1}${next.crit ? ' — крит' : ''}`, () => roll(done.length, 1));
            box.append(go);
        }
        reveal(flow);
    };
    show();
    if (win)
        (_a = (box.querySelector('button.go'))) === null || _a === void 0 ? void 0 : _a.click();
}
export function useOne(ctx, host, info) {
    var _a, _b;
    if (!((_a = ctx.useOn) === null || _a === void 0 ? void 0 : _a.call(ctx)))
        return null;
    const flow = el('div', 'ft-flow');
    host.append(flow);
    useMark(flow, true);
    (_b = ctx.useFlow) === null || _b === void 0 ? void 0 : _b.call(ctx, flow, info);
    return flow;
}
export function useOneDone(flow, text) {
    if (!flow)
        return false;
    if (!inWin(flow)) {
        flow.remove();
        return false;
    }
    flow.replaceChildren(...(text ? [el('p', 'ft-note', text)] : []));
    useMark(flow, false);
    return true;
}
function blowDef(ctx, a) {
    var _a, _b, _c;
    const d = (_c = (_b = (_a = ctx.rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a;
    return (d === null || d === void 0 ? void 0 : d.atk) && d.hit !== undefined && !a.row && !d.spell ? d : null;
}
function blowSpell(ctx, a, cmd) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    const d = (_c = (_b = (_a = ctx.rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a;
    const sp = (d === null || d === void 0 ? void 0 : d.scroll) !== undefined || (d === null || d === void 0 ? void 0 : d.store) ? (_e = (((_d = ctx.hero.bag) === null || _d === void 0 ? void 0 : _d.items) || []).find((x) => x.uid === a.item)) === null || _e === void 0 ? void 0 : _e.sp : undefined;
    return ctx.rules.spells.get((_j = (_g = (_f = a.spell) !== null && _f !== void 0 ? _f : d === null || d === void 0 ? void 0 : d.spell) !== null && _g !== void 0 ? _g : (_h = cmd === null || cmd === void 0 ? void 0 : cmd.opts) === null || _h === void 0 ? void 0 : _h.scroll) !== null && _j !== void 0 ? _j : sp) || null;
}
export function blowSteps(ctx, a, cmd) {
    const d = blowDef(ctx, a);
    const sp = d ? null : blowSpell(ctx, a, cmd);
    if (!d && !(sp === null || sp === void 0 ? void 0 : sp.atk))
        return undefined;
    return (d || sp).dmg ? ['Попадание', 'Урон'] : undefined;
}
const gemOf = (kind) => el('i', 'pip ' + resClass(kind));
function slotPips(sl, back) {
    const pips = el('span', 'pips');
    pips.append(...slotGems(sl, { back: back ? 1 : 0 }));
    return pips;
}
function slotTile(n, sub, onTap) {
    var _a;
    const t = (numTile({ n, v: (sub) || '' }, onTap, 'slot-tile'));
    if (!sub)
        (_a = t.querySelector('.num-v')) === null || _a === void 0 ? void 0 : _a.remove();
    return t;
}
export function blowCmd(ctx, a, cmd) {
    var _a, _b;
    if (!((_a = ctx.useOn) === null || _a === void 0 ? void 0 : _a.call(ctx)) || cmd.t !== 'use' || cmd.mode)
        return cmd;
    const d = blowDef(ctx, a);
    if (!d && !((_b = blowSpell(ctx, a, cmd)) === null || _b === void 0 ? void 0 : _b.atk))
        return cmd;
    const insp = ctx.ui.insp && !inspReroll(ctx.hero, ctx.rules);
    return { ...cmd, ...(d ? { mode: 'hit' } : {}), ...(ctx.adv ? { adv: ctx.adv } : {}), ...(insp ? { insp: true } : {}) };
}
export function blowNext(ctx, flow, a, r, o) {
    var _a, _b, _c;
    if (!flow || !inWin(flow))
        return false;
    if ((_a = r.out) === null || _a === void 0 ? void 0 : _a.cast) {
        o.cast = r.out.cast;
        o.ids = (r.out.cast.rolls || []).filter((id) => { var _a; return ((_a = logOf(ctx, id)) === null || _a === void 0 ? void 0 : _a.kind) === 'attack'; });
    }
    else if ((_b = r.out) === null || _b === void 0 ? void 0 : _b.attack)
        o.ids = (r.out.attacks || [r.out.attack]).map((x) => x.roll);
    if (!((_c = o.ids) === null || _c === void 0 ? void 0 : _c.length) || (!o.cast && !blowDef(ctx, a)))
        return false;
    ctx.ui.insp = false;
    const rolls = o.ids.map((id) => logOf(ctx, id));
    if (o.cast) {
        const base = { with: o.cast.spell, ...(o.cast.slot ? { slot: o.cast.slot } : {}) };
        if (rolls.length > 1)
            o.rays = raysStep(ctx, flow, base, rolls.length, rolls, o.rays);
        else
            hitResult(ctx, flow, ctx.sheet.shot || { with: o.cast.spell, kind: 'spell' }, base, rolls[0]);
        return true;
    }
    const def = blowDef(ctx, a);
    const blow = (hits) => {
        var _a;
        if (!def.dmg && !def.roll) {
            (_a = ctx.trayMean) === null || _a === void 0 ? void 0 : _a.call(ctx, 'Попал');
            o.end({ ...r, out: { use: { act: a.id, rolls: [] } } });
            return;
        }
        useMark(flow, true, 1);
        const shown = (r2) => {
            var _a, _b, _c, _d;
            const ids = (((_b = (_a = r2.out) === null || _a === void 0 ? void 0 : _a.use) === null || _b === void 0 ? void 0 : _b.rolls) || []);
            const dmg = ids.map((id) => logOf(ctx, id)).filter((e) => (e === null || e === void 0 ? void 0 : e.kind) === 'dmg');
            if (hits.length > 1)
                (_c = ctx.trayNames) === null || _c === void 0 ? void 0 : _c.call(ctx, Object.fromEntries(dmg.map((e, i) => [e.id, `Атака ${Math.floor(i / (dmg.length / hits.length)) + 1}`])));
            if (dmg.length && !dmg.some((e) => { var _a; return (_a = e.dice) === null || _a === void 0 ? void 0 : _a.length; }))
                (_d = ctx.trayFlat) === null || _d === void 0 ? void 0 : _d.call(ctx, dmg.reduce((n, e) => n + e.total, 0), 'Назовите урон мастеру', dmg[0]);
            o.end(r2);
            useTail(ctx, flow, false);
        };
        const r1 = ctx.play({ t: 'use', act: a.id, mode: 'dmg', hits }, (r2) => {
            var _a;
            ctx.redraw();
            if (r2.cancelled) {
                blowNext(ctx, flow, a, r, o);
                return;
            }
            if ((_a = r2.out) === null || _a === void 0 ? void 0 : _a.use)
                shown(r2);
        });
        if (r1.no) {
            noLine(ctx, flow, r1.no, () => blowNext(ctx, flow, a, r, o));
            return;
        }
        ctx.redraw();
        shown(r1);
    };
    const base = { with: a.id, blow };
    if (rolls.length > 1)
        o.rays = raysStep(ctx, flow, base, rolls.length, rolls, o.rays, blow);
    else
        hitResult(ctx, flow, a, base, rolls[0]);
    return true;
}
export function useTail(ctx, flow, plain) {
    var _a;
    if (!inWin(flow))
        return;
    if (plain && !flow.querySelector('button'))
        (_a = ctx.useClose) === null || _a === void 0 ? void 0 : _a.call(ctx);
}
const atPicked = (ctx) => { const foe = pickedFoe(ctx); return foe ? { foe } : {}; };
export function dmgEvent(ctx, base, ids) {
    var _a;
    const spell = ctx.rules.spells.has(base.with) ? base.with : undefined, cls = spell && ((_a = base.cls) !== null && _a !== void 0 ? _a : shotCls(ctx.hero.log, spell));
    const via = spell && shotVia(ctx.hero.log, spell);
    return { t: 'my-dmg', rolls: ids || [], with: base.with, ...atPicked(ctx), ...(spell ? { spell } : {}), ...(cls ? { cls } : {}), ...(spell && base.slot ? { slot: base.slot } : {}), ...(via ? { via } : {}) };
}
function castEvents(ctx, r) {
    var _a;
    const c = (_a = r.out) === null || _a === void 0 ? void 0 : _a.cast;
    if (!c)
        return [];
    const rolls = (c.rolls || []).map((id) => logOf(ctx, id)).filter(Boolean);
    const more = { spell: c.spell, ...(c.cls ? { cls: c.cls } : {}), ...(c.slot ? { slot: c.slot } : {}), ...(c.via ? { via: c.via } : {}) };
    const out = [];
    const dmg = rolls.filter((x) => x.kind === 'dmg').map((x) => x.id);
    const heal = rolls.filter((x) => x.kind === 'heal').map((x) => x.id);
    if (dmg.length)
        out.push({ t: 'my-dmg', rolls: dmg, ...more, ...atPicked(ctx) });
    if (heal.length)
        out.push({ t: 'my-heal', rolls: heal, ...more });
    return out;
}
function nextTiles(ctx, box, list, title, hold = true) {
    if (!list.length)
        return false;
    const h = el('h3', 'ft-h3', title);
    box.append(hold ? moreMark(h, 'сделанное открыло ещё одно умение') : h);
    offerTiles(ctx, box, list);
    return true;
}
const withActs = (ctx, a) => (ctx.sheet.acts || []).filter((v) => { var _a; return v.ok !== false && v.cost !== 'auto' && withOf((_a = ctx.rules.acts.get(v.id)) === null || _a === void 0 ? void 0 : _a.a).includes(a.id); }).map((v) => ({ id: v.id, kind: 'act', can: true }));
function edgeTiles(ctx, box) {
    const roll = (ctx.hero.log || []).findLast((e) => e.kind === 'attack' && !e.sum);
    if (onOne(roll))
        nextTiles(ctx, box, offers(ctx.hero, { t: 'one' }, ctx.rules).list.filter((x) => x.can && !x.auto), 'На к20 выпала 1');
    if (onEdge(roll))
        nextTiles(ctx, box, offers(ctx.hero, { t: 'edge' }, ctx.rules).list.filter((x) => x.can && !x.auto), 'На к20 выпало 1 или 20');
}
function castTiles(ctx, box, c) {
    if (!(c === null || c === void 0 ? void 0 : c.spell) || c.ready || c.bead)
        return;
    const under = new Set(castEvents(ctx, { out: { cast: c } }).flatMap((ev) => offers(ctx.hero, ev, ctx.rules).list.map((x) => x.id)));
    const list = offers(ctx.hero, { t: 'cast', spell: c.spell, via: c.via, ...(c.cls ? { cls: c.cls } : {}), ...(c.slot ? { slot: c.slot } : {}) }, ctx.rules).list
        .filter((x) => { var _a, _b, _c, _d, _e, _f, _g, _h; return x.kind === 'act' && x.can && !x.auto && !under.has(x.id) && (((_b = (_a = ctx.rules.acts.get(x.id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.if) || (((_d = (_c = ctx.rules.acts.get(x.id)) === null || _c === void 0 ? void 0 : _c.a) === null || _d === void 0 ? void 0 : _d.afterAct) === 'meta' && ((_g = (_f = (_e = ctx.hero.state) === null || _e === void 0 ? void 0 : _e.turn) === null || _f === void 0 ? void 0 : _f.used) === null || _g === void 0 ? void 0 : _g.meta))) && !onSpell(x.id, (_h = ctx.rules.acts.get(x.id)) === null || _h === void 0 ? void 0 : _h.a); });
    nextTiles(ctx, box, list, 'К этому заклинанию можно', list.some((x) => x.cost === 'free'));
}
const pressedAt = new WeakMap();
export function afterRolls(ctx, box, ev) {
    var _a;
    if (!((_a = ev.rolls) === null || _a === void 0 ? void 0 : _a.length))
        return;
    const sec = el('div', 'ft-offers ft-after');
    sec.dataset.after = ev.t;
    box.append(sec);
    const key = ev.rolls.join(), kept = pressedAt.get(ctx), used = kept && kept.key === key ? kept.used : (new Set());
    const mine = { key, used };
    pressedAt.set(ctx, mine);
    const oneOf = (id) => { var _a, _b; return (_b = (_a = ctx.rules.acts.get(id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.hitOne; };
    const ones = () => [...used].map(oneOf).filter(Boolean);
    const draw = (note) => {
        var _a, _b, _c;
        sec.replaceChildren();
        if (note)
            sec.append(el('p', 'ft-note ft-after-done', note));
        const list = offers(ctx.hero, ev, ctx.rules).list.filter((x) => { var _a; return !x.auto && !(used.has(x.id) && !x.can) && ((_a = x.no) === null || _a === void 0 ? void 0 : _a.code) !== 'max' && !ones().includes(oneOf(x.id)); });
        if (!list.length)
            return;
        sec.append(el('h3', 'ft-h3', ev.t === 'my-heal' ? 'К этому лечению можно' : 'К этому урону можно'));
        for (const x of list) {
            const out = el('div', 'ft-note');
            const card = workRow(offerName(x), offerSay(x, 'Только если', true), [out], 'ft-offer');
            card.dataset.act = x.id;
            if (!x.can)
                card.classList.add('is-no');
            if (!x.can && x.no)
                noLine(ctx, out, x.no, () => draw());
            else if (x.can && ((_a = x.cmd) === null || _a === void 0 ? void 0 : _a.t)) {
                const row = el('div', 'ft-offer-go');
                const go = (label, cmd) => {
                    const b = deedBtn(label, () => send(cmd, x, out));
                    row.append(b);
                };
                if (x.heal) {
                    go('Себе', { ...x.cmd, opts: { ...(x.cmd.opts || {}), self: true } });
                    go('Другому', x.cmd);
                }
                else if ((_c = (_b = ctx.rules.acts.get(x.id)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.check) {
                    const act = (ctx.sheet.acts || []).find((y) => y.id === x.id);
                    row.append(deedBtn('К проверке', () => actSheet(ctx, act)));
                }
                else
                    go('Сделать', x.cmd);
                out.append(row);
            }
            sec.append(card);
        }
    };
    const send = (cmd, x, out) => {
        var _a;
        used.add(x.id);
        const r = ctx.play(cmd);
        if (r.no) {
            used.delete(x.id);
            if (r.no.need) {
                askNeed(ctx, out, r.no, cmd, (c) => send(c, x, out));
                return;
            }
            noLine(ctx, out, r.no, () => draw());
            return;
        }
        ctx.redraw();
        const a = (_a = r.out) === null || _a === void 0 ? void 0 : _a.after;
        const big = (box.querySelector('.tot-v'));
        if (big && (a === null || a === void 0 ? void 0 : a.total) !== undefined && ev.t === 'my-dmg' && /^\d+$/.test(big.textContent || ''))
            big.textContent = String(Number(big.textContent) + a.total - a.was);
        const top = pressedAt.get(ctx);
        (top && top.key === key && top.draw || draw)(afterWords(ctx, x, r, cmd));
    };
    mine.draw = draw;
    draw();
}
function afterWords(ctx, x, r, cmd) {
    var _a, _b, _c, _d, _e, _f;
    const a = (_a = r.out) === null || _a === void 0 ? void 0 : _a.after;
    const foeN = (id) => { var _a, _b; return ((_b = (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.foes) || []).find((f) => f.id === id)) === null || _b === void 0 ? void 0 : _b.n) || id; };
    const foes = (list) => (list || []).filter((f) => f.left !== undefined).map((f) => `${foeN(f.foe)}: осталось ${f.left} хитов${f.down ? ', упал' : ''}`).join('; ');
    const p = [];
    if ((a === null || a === void 0 ? void 0 : a.total) !== undefined) {
        p.push(`${x.n}: было ${a.was}, стало ${a.total}${a.add ? ` (+${a.add})` : ''}.`);
        if (a.self)
            p.push(a.self > 0 ? `Вам ещё ${a.self} хитов.` : `У вас на ${-a.self} хитов меньше.`);
        const f = foes(a.foes);
        if (f)
            p.push(`${f}.`);
        else if (a.total !== a.was)
            p.push('Назовите мастеру новый итог.');
    }
    else if ((a === null || a === void 0 ? void 0 : a.extra) !== undefined) {
        p.push(`${x.n}: ещё ${a.extra} (${byWords(a.by)}).`);
        const f = foes(a.foes);
        p.push(f ? `${f}.` : 'Назовите урон мастеру.');
    }
    else if ((a === null || a === void 0 ? void 0 : a.heal) !== undefined) {
        p.push(`${x.n}: вам ${a.healed} хитов.`);
    }
    else {
        const heal = (((_c = (_b = r.out) === null || _b === void 0 ? void 0 : _b.use) === null || _c === void 0 ? void 0 : _c.rolls) || []).map((id) => logOf(ctx, id)).find((e) => (e === null || e === void 0 ? void 0 : e.kind) === 'heal');
        if (heal)
            p.push(((_d = cmd.opts) === null || _d === void 0 ? void 0 : _d.self) ? `${x.n}: вам ${(_e = r.out.healed) !== null && _e !== void 0 ? _e : heal.total} хитов.` : `${x.n}: лечение ${heal.total}. Назовите, кого лечите.`);
        else
            p.push(((_f = r.out) === null || _f === void 0 ? void 0 : _f.healed) ? `${x.n}: вам ${r.out.healed} ${plural(r.out.healed, 'хит', 'хита', 'хитов')}.` : `${x.n}: готово.`);
    }
    return p.join(' ');
}
export function withList(ctx, rec, cls) {
    var _a, _b, _c, _d, _e, _f;
    const list = [];
    const seen = new Set();
    const ways = castWays(ctx.sheet, ctx.rules, rec.id, cls);
    const rite = ways.length > 0 && ways.every((w) => w.via === 'ritual');
    for (const v of ctx.sheet.acts || []) {
        if (seen.has(v.id))
            continue;
        const raw = (_a = ctx.rules.acts.get(v.id)) === null || _a === void 0 ? void 0 : _a.a;
        if (!onSpell(v.id, raw))
            continue;
        const meta = v.id.startsWith('mm-');
        if ((raw.alter || []).some((a) => a.k === 'dmg.reroll'))
            continue;
        if (((_b = rec.dmg) === null || _b === void 0 ? void 0 : _b.length) && ((_c = raw.alter) === null || _c === void 0 ? void 0 : _c.length) && raw.alter.every((a) => a.k === 'dmg.type'))
            continue;
        seen.add(v.id);
        const key = meta ? v.id.slice(3) : v.id;
        const cmd = { t: 'cast', spell: rec.id, ...(cls ? { cls } : {}), ...(rite ? { via: 'ritual' } : rec.lvl ? { slot: rec.lvl } : {}), ...(meta ? { meta: [key] } : { opts: { with: [v.id] } }) };
        let no;
        try {
            no = apply(ctx.hero, cmd, ctx.rules, { src: () => 0 }).no;
            for (let k = 0; (no === null || no === void 0 ? void 0 : no.code) === 'need' && ((_e = (_d = no.need) === null || _d === void 0 ? void 0 : _d.from) === null || _e === void 0 ? void 0 : _e.length) && k < 6; k++) {
                let at = cmd.opts || (cmd.opts = {});
                const path = no.need.field.split('.');
                for (const p of path.slice(0, -1))
                    at = at[p] || (at[p] = {});
                const key2 = path[path.length - 1];
                if (key2 in at)
                    break;
                at[key2] = no.need.from[0];
                no = apply(ctx.hero, cmd, ctx.rules, { src: () => 0 }).no;
            }
        }
        catch (_g) {
            continue;
        }
        if (no && ['meta-if', 'meta-atk', 'with-if', 'bead-slot', 'none'].includes(no.code))
            continue;
        const p = (raw.pay || []).find((x) => x.res === 'sorcery-points');
        const cost = p ? (typeof p.n === 'number' ? `${p.n} ${plural(p.n, 'единица', 'единицы', 'единиц')}` : 'единица за круг') : raw.hook === 'overchannel' && ctx.sheet.res[v.id] && ctx.sheet.res[v.id].left <= 0 ? 'ранит вас' : '';
        list.push({ id: key, n: raw.n || ((_f = v.src) === null || _f === void 0 ? void 0 : _f.n) || v.id, cost, meta });
    }
    return list;
}
const onSpell = (id, raw) => !!raw && (!!raw.alter || !!(raw.eff && raw.if) || raw.spot === 'window') && (id.startsWith('mm-') || ([]).concat(raw.when || []).includes('cast'));
function withWords(ctx, r, cmd) {
    var _a, _b, _c, _d, _e, _f;
    const names = [...(cmd.meta || []).map((m) => `mm-${m}`), ...(((_a = cmd.opts) === null || _a === void 0 ? void 0 : _a.with) || [])]
        .map((id) => { var _a, _b, _c, _d; return ((_b = (_a = ctx.rules.acts.get(id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.n) || ((_d = (_c = ctx.sheet.acts.find((v) => v.id === id)) === null || _c === void 0 ? void 0 : _c.src) === null || _d === void 0 ? void 0 : _d.n) || id; });
    const p = [];
    if (names.length)
        p.push(`${names.join(', ')}${((_c = (_b = r.out) === null || _b === void 0 ? void 0 : _b.cast) === null || _c === void 0 ? void 0 : _c.max) ? ': урон по максимуму' : ''}.`);
    p.push(...tellOf(ctx, r, cmd).lines);
    if (!names.length)
        return p.join(' ');
    const h = (_d = r.out) === null || _d === void 0 ? void 0 : _d.selfHurt;
    if (h && !h.t)
        p.push(`${((_f = (_e = ctx.rules.acts.get(h.by)) === null || _e === void 0 ? void 0 : _e.a) === null || _f === void 0 ? void 0 : _f.n) || h.by} ранила вас: ${h.n} некротического урона, сопротивление не помогает. Хиты уже уменьшены.`);
    return p.join(' ');
}
function tellLine(ctx, r, cmd, words) {
    const p = el('p', 'ft-note act-with', words);
    return tellOf(ctx, r, cmd).hold ? moreMark(p, 'эти слова говорят мастеру') : p;
}
export function tellTail(ctx, box, r, cmd) {
    const { lines } = tellOf(ctx, r, cmd);
    if (lines.length)
        box.append(tellLine(ctx, r, cmd, lines.join(' ')));
}
function withChips(ctx, box, rec, cls) {
    const list = withList(ctx, rec, cls);
    if (!list.length)
        return null;
    const on = new Set();
    box.append(el('p', 'drawer-foot', 'Изменить заклинание (по желанию):'));
    box.append(manySwitch(list.map((x) => ({ v: x, n: x.n.replace(/\s+заклинание$/i, ''), by: x.cost || undefined, data: { with: x.id } })), (x, yes) => { if (yes)
        on.add(x);
    else
        on.delete(x); }, { label: 'Изменить заклинание', hide: true, key: 'with', cols: 2 }));
    return () => ({ meta: [...on].filter((x) => x.meta).map((x) => x.id), with: [...on].filter((x) => !x.meta).map((x) => x.id) });
}
const twinOf = (ctx, cmd) => { var _a; return !!((_a = cmd === null || cmd === void 0 ? void 0 : cmd.opts) === null || _a === void 0 ? void 0 : _a.two) || ((cmd === null || cmd === void 0 ? void 0 : cmd.meta) || []).some((m) => { var _a, _b; return (((_b = (_a = ctx.rules.acts.get(`mm-${m}`)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.alter) || []).some((a) => a.k === 'target'); }); };
function withPicked(cmd, p) {
    let c = cmd;
    if (p.meta.length)
        c = { ...c, meta: p.meta };
    if (p.with.length)
        c = { ...c, opts: { ...(c.opts || {}), with: p.with } };
    return c;
}
export function castButtons(ctx, box, rec, sp, done, more, mode = {}) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q;
    const cls = mode.held ? undefined : clsOf(ctx, rec, sp);
    const wrap = el('div', 'tk-cast');
    const out = el('div', 'ft-note');
    const pre = el('div', 'app-notice-pre');
    let card = null;
    const by = (_a = mode.by) === null || _a === void 0 ? void 0 : _a.uid;
    if (mode.by)
        pre.append(el('p', 'drawer-foot ft-by', `Касание передаёт ${mode.by.n}: он тратит свою реакцию и должен быть не дальше 100 футов от вас.`));
    const foes = [];
    const alive = (((_b = ctx.hero.state) === null || _b === void 0 ? void 0 : _b.foes) || []).filter((f) => !f.down);
    if (rec.save && !rec.atk && !((_c = rec.eff) === null || _c === void 0 ? void 0 : _c.foe) && alive.length && !mode.prep) {
        pre.append(el('p', 'drawer-foot', 'По кому? Отметьте цели: урон и состояния лягут на них сами.'));
        pre.append(manySwitch(alive.map((f) => ({ v: f.id, n: f.n, data: { foe: f.id } })), (id, yes) => { if (yes)
            foes.push(id);
        else
            foes.splice(foes.indexOf(id), 1); }, { label: 'По кому', hide: true, key: 'foes' }));
    }
    const pairBy = mode.held || mode.prep ? undefined : twoBy(ctx.sheet, rec, sp === null || sp === void 0 ? void 0 : sp.cls, rec.lvl);
    let pair = false;
    if (pairBy)
        pre.append(el('p', 'drawer-foot act-two', twoWords(((_d = pairBy.src) === null || _d === void 0 ? void 0 : _d.n) || 'Умение')));
    if (pairBy && rec.atk && ((_e = ctx.useOn) === null || _e === void 0 ? void 0 : _e.call(ctx)))
        pre.append(modeSwitch([{ v: false, n: 'Одна цель' }, { v: true, n: 'Две цели' }], false, (v) => { pair = v; }, { label: 'Сколько целей', hide: true, key: 'two' }));
    const when = rec.hook === 'contingency' && !mode.held ? textField({ hint: 'Например: у меня 0 хитов', max: 120, label: 'Когда сработает второе заклинание', value: '' }) : null;
    if (when)
        pre.append(el('p', 'drawer-foot', 'Когда сработает второе заклинание? Само заклинание выберете на следующем шаге.'), when);
    const picks = mode.held ? null : withChips(ctx, pre, rec, cls);
    box.append(wrap, out);
    const add = (cmd) => wrap.append(useBtn(() => {
        if (!pre.childElementCount) {
            send(cmd);
            return;
        }
        card = notice(wrap, { title: `${mode.prep ? 'Подготовить' : 'Наложить'} «${rec.n}»`, body: pre, yes: mode.prep ? 'Подготовить' : 'Наложить', onYes: () => send(cmd), onNo: () => { card = null; } });
    }, { label: mode.prep ? 'Подготовить' : spellPick(rec) }));
    let swapOk = false;
    const addPair = (c) => (pair ? { ...c, opts: { ...(c.opts || {}), two: true } } : c);
    const send = (c1) => {
        var _a, _b, _c, _d, _e;
        const cy = addPair(picks ? withPicked(c1, picks()) : c1);
        const cx = when ? { ...cy, opts: { ...(cy.opts || {}), when: when.value } } : cy;
        const c0 = { ...cx, ...more === null || more === void 0 ? void 0 : more(cx), ...(mode.prep ? { ready: mode.prep } : {}) };
        if (!swapOk && concAsk(ctx, out, c0, () => { swapOk = true; send(c1); }))
            return;
        const c00 = foes.length && ((_a = c0.opts) === null || _a === void 0 ? void 0 : _a.foes) === undefined ? { ...c0, opts: { ...(c0.opts || {}), foes: [...foes] } } : c0;
        const c01 = mode.self && ((_b = c00.opts) === null || _b === void 0 ? void 0 : _b.self) === undefined ? { ...c00, opts: { ...(c00.opts || {}), self: true } } : c00;
        const c = by && ((_c = c01.opts) === null || _c === void 0 ? void 0 : _c.by) === undefined ? { ...c01, opts: { ...(c01.opts || {}), by } } : c01;
        const foe = pickedFoe(ctx);
        const eff = (_d = rec.eff) === null || _d === void 0 ? void 0 : _d.foe;
        const c1f = eff && foe && !((_e = c.opts) === null || _e === void 0 ? void 0 : _e.foe) ? { ...c, opts: { ...(c.opts || {}), foe } } : c;
        const c2 = rec.atk && foe && !c1f.act && !c1f.ready && c1f.foe === undefined ? { ...c1f, foe } : c1f;
        const cmd = mode.roll && ctx.adv && c2.adv === undefined ? { ...c2, adv: ctx.adv } : c2;
        let last = null;
        const finish = (r1, again = false) => {
            var _a, _b;
            last = r1;
            if ((_a = r1.out) === null || _a === void 0 ? void 0 : _a.ask) {
                wrap.replaceChildren();
                askThen(ctx, out, r1.out.ask, done);
                return;
            }
            done(r1, cmd, again);
            if (!mode.prep) {
                for (const ev of castEvents(ctx, r1))
                    afterRolls(ctx, box, ev);
                castTiles(ctx, box, (_b = r1.out) === null || _b === void 0 ? void 0 : _b.cast);
            }
        };
        const r = ctx.play(cmd.act ? { t: 'use', act: cmd.act, opts: { spell: cmd.opts } } : cmd, (r2) => {
            var _a;
            ctx.redraw();
            if (r2.cancelled) {
                ctx.drawer.hide();
                return;
            }
            if ((_a = r2.out) === null || _a === void 0 ? void 0 : _a.cast)
                finish(r2, true);
            else if (last)
                finish(last, true);
        });
        if (r.no) {
            if (r.no.need) {
                askNeed(ctx, out, r.no, cmd, send);
                return;
            }
            noLine(ctx, out, r.no, () => { });
            return;
        }
        ctx.redraw();
        finish(r);
    };
    const choose = (cmd) => {
        if (when && !when.value.trim()) {
            if (when.previousElementSibling)
                when.previousElementSibling.textContent = 'Сначала напишите, когда сработает второе заклинание. Потом выберите ячейку.';
            when.focus();
            return;
        }
        if (card)
            card.run(() => send(cmd));
        else
            send(cmd);
    };
    if (!mode.held && !mode.prep && !inWin(box) && throwSpell())
        return;
    function throwSpell() {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r;
        const sh = ctx.sheet;
        const pact = cellKind(sh, ctx.rules, rec, cls) === 'pact';
        const rank = (w) => (w.via === 'free' ? 0 : w.via === 'pact' && pact ? 1 : 2);
        const ways = castWays(sh, ctx.rules, rec.id, cls).filter((w) => w.via !== 'ritual' && w.ok).sort((a, b) => rank(a) - rank(b));
        const both = (sh.slots || []).some((x) => x.max > 0);
        const list = [];
        if (!rec.lvl)
            list.push({ n: '', cmd: ((_a = ways.find((w) => w.via === 'free')) === null || _a === void 0 ? void 0 : _a.cmd) || { t: 'cast', spell: rec.id, ...(cls ? { cls } : {}) }, mark: () => null });
        else {
            const slot = () => gemOf('slot');
            for (const w of ways) {
                if (w.via === 'pact') {
                    const sl = { left: (_b = w.left) !== null && _b !== void 0 ? _b : 0, max: (_c = w.max) !== null && _c !== void 0 ? _c : 0 };
                    list.push({ n: both ? `Договор\u00a0${roman((_d = w.lvl) !== null && _d !== void 0 ? _d : rec.lvl)}` : `${roman((_e = w.lvl) !== null && _e !== void 0 ? _e : rec.lvl)} круг`, say: `Ячейкой договора ${roman((_f = w.lvl) !== null && _f !== void 0 ? _f : rec.lvl)} круга, ${leftOf(sl.left, sl.max)}`, via: 'pact',
                        sub: slotPips({ ...sl, pact: sl }), cmd: w.cmd, mark: () => gemOf('pact') });
                    continue;
                }
                if (w.via === 'slot') {
                    for (const sl of (sh.slots || []).filter((x) => { var _a; return (_a = w.lvls) === null || _a === void 0 ? void 0 : _a.includes(x.lvl); })) {
                        list.push({ n: `${roman(sl.lvl)} круг`, lvl: sl.lvl, say: `Ячейкой ${roman(sl.lvl)} круга, ${leftOf(sl.left, sl.max)}`, sub: slotPips(sl), cmd: { ...w.cmd, slot: sl.lvl }, mark: slot });
                    }
                    continue;
                }
                const r = w.res ? (_g = sh.res) === null || _g === void 0 ? void 0 : _g[w.res] : null;
                const mk = () => (w.via === 'act' && w.price ? costPips('charge', w.price) : w.via === 'alt' && w.price ? costPips(resKind(w.res || ''), w.price, undefined, w.res, r === null || r === void 0 ? void 0 : r.src) : r ? resPipsEl((w.res), r) : null);
                const n = w.via === 'free' ? 'Без ячейки' : w.via === 'alt' ? 'Вместо ячейки'
                    : w.via === 'act' ? String(w.n) : ((_h = r === null || r === void 0 ? void 0 : r.src) === null || _h === void 0 ? void 0 : _h.n) || w.from || 'Своим запасом';
                list.push({ n, say: `${n}${r ? `, ${leftOf(r.left, r.max)}` : w.left !== undefined && w.max ? `, ${leftOf(w.left, w.max)}` : ''}`, sub: mk(), cmd: w.via === 'act' ? { t: 'cast', spell: rec.id, act: (w.cmd).act } : w.cmd, mark: mk });
            }
        }
        if (!list.length)
            return false;
        let at = 0;
        const many = !!rec.atk && rec.rep !== undefined;
        const twin = () => { var _a; return !!rec.atk && !!((_a = ctx.useOn) === null || _a === void 0 ? void 0 : _a.call(ctx)) && twinOf(ctx, addPair(picks ? withPicked(list[at].cmd, picks()) : list[at].cmd)); };
        const rays = () => many || twin();
        if (many && !((_j = ctx.useOn) === null || _j === void 0 ? void 0 : _j.call(ctx)))
            return false;
        const whom = rec.heal && !mode.self ? ctx.peek([list[0].cmd]).no : null;
        const asks = ((_k = whom === null || whom === void 0 ? void 0 : whom.need) === null || _k === void 0 ? void 0 : _k.field) === 'self' ? whom.need : null;
        const hurt = ((_m = (_l = hpIn(ctx.hero.state)) === null || _l === void 0 ? void 0 : _l.cur) !== null && _m !== void 0 ? _m : 0) < (((_o = ctx.hero.state) === null || _o === void 0 ? void 0 : _o.form) ? (_r = (_q = (_p = sh.form) === null || _p === void 0 ? void 0 : _p.hp) === null || _q === void 0 ? void 0 : _q.max) !== null && _r !== void 0 ? _r : 0 : sh.hp.max);
        let me = hurt;
        const own = (c) => { var _a; return (asks || (mode.self && ((_a = c.opts) === null || _a === void 0 ? void 0 : _a.self) === undefined) ? { ...c, opts: { ...(c.opts || {}), self: asks ? me : true } } : c); };
        const full = () => {
            const c1w = own(list[at].cmd);
            const c0 = addPair(picks ? withPicked(c1w, picks()) : c1w);
            const c1 = { ...c0, ...more === null || more === void 0 ? void 0 : more(c0) };
            return mode.roll && ctx.adv && !rays() ? { ...c1, adv: ctx.adv } : c1;
        };
        const cmds = () => (rays() ? [full(), { t: 'attack', with: rec.id, ...(list[at].cmd.slot ? { slot: list[at].cmd.slot } : {}), ray: true, ...(ctx.adv ? { adv: ctx.adv } : {}) }] : [full()]);
        const T = throwCard(ctx, {
            cmds, fire: () => send(own(list[at].cmd)), mark: () => list[at].mark(),
            get word() { return rays() ? () => (many ? 'луч 1' : 'по цели 1') : undefined; },
            get all() { return rays() ? { n: many ? 'Все вместе' : 'Оба вместе', fire: () => { send(list[at].cmd); ctx.throwAll(); } } : undefined; },
        });
        let whomRow;
        const draw = () => {
            const bead = !!picks && toBead(ctx, withPicked(list[at].cmd, picks()));
            if (whomRow)
                whomRow.hidden = bead;
            if (!bead)
                return T.draw();
            T.zone.hidden = true;
            T.row.replaceChildren(useBtn(() => send(list[at].cmd), { label: 'Убрать в бусину', mark: list[at].mark() }));
            return true;
        };
        if (!draw())
            return false;
        if (asks) {
            const w = asks.words || {};
            whomRow = modeSwitch(asks.from.map((v) => ({ v, n: w[v] || (v ? 'Себя' : 'Другого') })), me, (v) => { me = v; draw(); }, { label: (whom === null || whom === void 0 ? void 0 : whom.n) || 'Кого лечите?', key: 'whom' });
            wrap.append(whomRow);
        }
        if (list.length > 1) {
            const row = el('div', 'r3-ways');
            const pickWay = () => [...row.children].forEach((b, i) => { b.setAttribute('aria-pressed', String(i === at)); b.classList.toggle('is-picked', i === at); });
            list.forEach((x, i) => {
                const b = slotTile(x.n, x.sub, () => { at = i; pickWay(); draw(); });
                if (x.lvl)
                    b.dataset.lvl = String(x.lvl);
                if (x.via)
                    b.dataset.via = x.via;
                b.setAttribute('aria-label', x.say || x.n);
                row.append(b);
            });
            pickWay();
            wrap.append(row);
        }
        if (pre.childElementCount) {
            wrap.append(pre);
            pre.addEventListener('click', () => queueMicrotask(() => draw()));
        }
        wrap.append(T.zone, T.row);
        return true;
    }
    if (mode.held) {
        add({ t: 'cast', spell: rec.id, held: true, ...(mode.bead ? { bead: true } : {}) });
        return;
    }
    const sh = ctx.sheet;
    const inFight = !!((_f = ctx.hero.state) === null || _f === void 0 ? void 0 : _f.turn);
    const ways = castWays(sh, ctx.rules, rec.id, cls).filter((w) => {
        var _a, _b;
        return !(mode.prep && (w.via === 'act' || w.via === 'ritual' || w.via === 'alt'))
            && !(w.via === 'ritual' && !w.quick && inFight)
            && !(w.via === 'alt' && !w.ok && ((_a = w.left) !== null && _a !== void 0 ? _a : 0) >= ((_b = w.price) !== null && _b !== void 0 ? _b : 1));
    });
    if (!rec.lvl) {
        if (ways.length || sp)
            add(((_g = ways.find((w) => w.via === 'free')) === null || _g === void 0 ? void 0 : _g.cmd) || { t: 'cast', spell: rec.id, ...(cls ? { cls } : {}) });
    }
    else {
        const pick = el('div', 'slot-pick');
        pick.append(el('p', 'slot-pick-t', mode.prep ? 'У вашего героя: чем подготовить' : 'У вашего героя: чем наложить'));
        const way = (mark, t, sub, cmd, off) => pick.append(useTile(mark, t, sub, (e) => { if (!onName(e))
            choose(cmd); }, off));
        const titleOf = (lead, n, src) => {
            if (!n)
                return lead;
            const ref = src ? srcRef(ctx, src) : undefined;
            return [lead + ' · ', ref && hasDesc(ctx, ref) ? wordLink(n, ref, '', true) : nameNode(n, '', true)];
        };
        const waysOf = (v) => ways.filter((w) => w.via === v);
        const from = (w) => (w.from ? ' · ' + w.from : '');
        for (const w of waysOf('free')) {
            const lvl = (_h = w.lvl) !== null && _h !== void 0 ? _h : rec.lvl;
            way(el('i', 'way-inf', '∞'), titleOf('Без ячейки', w.from), `Сколько угодно раз, только ${roman(lvl)} кругом: усилить нельзя.`, w.cmd, false);
        }
        spellTerms(ctx, pick, rec);
        for (const w of waysOf('res')) {
            const r = (_j = sh.res) === null || _j === void 0 ? void 0 : _j[(w.res)];
            if (!r)
                continue;
            const n = ((_k = r.src) === null || _k === void 0 ? void 0 : _k.n) || w.from || '';
            const times = isStoreRes(r) ? 'раз из вещи' : timesWords(r);
            way(resPipsEl((w.res), r), isStoreRes(r) ? `Из вещи: ${storeFrom(ctx)}` : titleOf('Своим запасом', n, r.src), `${resWords(r, times, usesPact(sh, rec.id, w.res))} ${backWords(r)}`.trim(), w.cmd);
        }
        for (const w of waysOf('pact')) {
            way(resPipsEl((w.res), { left: (_l = w.left) !== null && _l !== void 0 ? _l : 0, max: (_m = w.max) !== null && _m !== void 0 ? _m : 0 }), `Ячейкой договора · ${roman((_o = w.lvl) !== null && _o !== void 0 ? _o : rec.lvl)} круг`, w.left ? `Осталось ${w.left} из ${w.max}. Вернётся после короткого или долгого отдыха.` : 'Потрачено. Вернётся после короткого или долгого отдыха.', w.cmd);
        }
        for (const w of waysOf('alt')) {
            const r = w.res ? (_p = sh.res) === null || _p === void 0 ? void 0 : _p[w.res] : null;
            const mark = (w.price && costPips(resKind(w.res || ''), w.price, undefined, w.res, r === null || r === void 0 ? void 0 : r.src)) || el('i', 'way-inf', '✦');
            const nw = String(w.n).replace(/^за /, '');
            way(mark, `Вместо ячейки · ${nw}`, `${w.price ? `Потратится ${w.price}. ` : ''}${r ? `Осталось ${r.left} из ${r.max}. ${backWords(r)}` : ''}${w.from ? ` Это даёт «${w.from}».` : ''}`.trim(), w.cmd);
        }
        const slotWay = waysOf('slot')[0];
        const ok = slotWay ? (sh.slots || []).filter((x) => x.max > 0 && x.lvl >= rec.lvl) : [];
        if (ok.some((x) => x.left)) {
            if (pick.childElementCount > 1)
                pick.append(el('p', 'slot-pick-t', 'Ячейкой заклинания'));
            const grid = el('div', 'slot-tiles');
            for (const sl of ok) {
                const t = slotTile(`${roman(sl.lvl)} круг`, slotPips(sl), () => choose({ ...slotWay.cmd, slot: sl.lvl }));
                t.dataset.lvl = String(sl.lvl);
                t.setAttribute('aria-label', `${mode.prep ? 'Подготовить ячейкой' : 'Ячейкой'} ${roman(sl.lvl)} круга, ${leftOf(sl.left, sl.max)}`);
                if (!sl.left)
                    t.disabled = true;
                grid.append(t);
            }
            pick.append(grid);
        }
        const acts = waysOf('act');
        if (acts.length && pick.childElementCount > 1)
            pick.append(el('p', 'slot-pick-t', 'Вещью'));
        for (const w of acts) {
            const mark = (w.price && costPips('charge', w.price)) || el('i', 'way-inf', '◆');
            const left = w.left !== undefined ? ` Осталось ${w.left} из ${w.max}.` : '';
            const sub = w.price ? `Потратится ${w.price} ${plural(w.price, 'заряд', 'заряда', 'зарядов')} вещи.${left}` : `Свойство вещи.${left}`;
            way(mark, String(w.n), sub, { t: 'cast', spell: rec.id, act: (w.cmd).act });
        }
        for (const w of waysOf('ritual')) {
            const r = w.quick && w.res ? (_q = sh.res) === null || _q === void 0 ? void 0 : _q[w.res] : null;
            if (r)
                way(resPipsEl((w.res), r), 'Быстрым ритуалом', `Ячейка не тратится, время обычное: ${spellFacts(rec).time}. ${leftOf(r.left, r.max)}. ${backWords(r)}`.trim(), w.cmd);
            else
                way(el('i', 'way-inf', '◷'), w.n === 'ритуалом' ? 'Ритуалом' : 'Ритуалом из книги', `Ячейка не тратится. Займёт ${minsWords(ritualMins(rec))}.`, w.cmd);
        }
        const spendMark = () => {
            var _a, _b, _c;
            if (ways.some((w) => w.ok && (w.via === 'slot' || w.via === 'pact')))
                return gemOf(cellKind(sh, ctx.rules, rec, cls));
            const live = ways.filter((w) => w.ok && w.via !== 'slot');
            if (live.length !== 1)
                return null;
            const w = live[0];
            const r = w.res ? (_a = sh.res) === null || _a === void 0 ? void 0 : _a[w.res] : null;
            if (w.via === 'res' && r && ((_b = r.src) === null || _b === void 0 ? void 0 : _b.kind) === 'race')
                return raceSign(((_c = ctx.hero.build) === null || _c === void 0 ? void 0 : _c.race) || 'human', r.left > 0);
            if (w.via === 'res' && r)
                return resPipsEl((w.res), r);
            if (w.via === 'act' && w.price)
                return costPips('charge', w.price);
            if (w.via === 'alt' && w.price)
                return costPips(resKind(w.res || ''), w.price, undefined, w.res, r === null || r === void 0 ? void 0 : r.src);
            return null;
        };
        if (ways.some((w) => w.ok && (w.via !== 'slot' || ok.some((x) => x.left)))) {
            const live = ways.filter((w) => w.ok);
            const rite = live.length === 1 && live[0].via === 'ritual' && !live[0].quick ? live[0] : null;
            wrap.append(useBtn(() => {
                var _a;
                if (rite) {
                    const body = el('div', 'app-notice-pick');
                    body.append(pre, el('p', 'drawer-foot', `Займёт ${minsWords(ritualMins(rec))}. Ячейка не тратится, круг свой: ${roman(rec.lvl)}, усилить нельзя. Всё это время нужно не отвлекаться: собьют концентрацию — ритуал не выйдет.`));
                    card = notice(wrap, { title: `Провести ритуал «${rec.n}»?`, body, yes: 'Провести ритуал', no: 'Не сейчас', onYes: () => send(rite.cmd), onNo: () => { card = null; } });
                    return;
                }
                const body = el('div', 'app-notice-pick');
                (_a = pick.querySelector('.slot-pick-t')) === null || _a === void 0 ? void 0 : _a.remove();
                body.append(pre, pick);
                card = notice(wrap, { title: `${mode.prep ? 'Чем подготовить' : 'Чем наложить'} «${rec.n}»?`, body, onNo: () => { card = null; } });
            }, { label: mode.prep ? 'Подготовить' : spellPick(rec), mark: rite ? null : spendMark(), say: rite ? 'провести ритуал, ячейка не тратится' : 'потратится ячейка или запас, выбор в окошке' }));
        }
    }
    const all = wrap.childElementCount || !inFight ? [] : castWays(sh, ctx.rules, rec.id, cls);
    if (all.length && all.every((w) => w.via === 'ritual' && !w.quick)) {
        const p = el('p', 'ft-note ft-lack');
        noLine(ctx, p, RITUAL_WAIT, () => { wrap.remove(); out.remove(); castButtons(ctx, box, rec, sp, done, more, mode); });
        wrap.append(p);
        return;
    }
    if (!wrap.childElementCount) {
        const resOnly = ways.length > 0 && ways.every((w) => w.via === 'res');
        const lack = spellLack(ctx, rec, sp) || { n: resOnly ? 'Бесплатный раз уже потрачен. Он вернётся после долгого отдыха на «Персонаже».' : 'Ячеек нужного круга не осталось. Они вернутся после долгого отдыха на «Персонаже».', go: 'rest.long' };
        const out = el('p', 'ft-note ft-lack');
        noLine(ctx, out, lack, () => { });
        wrap.append(out);
    }
}
export function askThen(ctx, out, ask, done) {
    const send = (c) => {
        const r = ctx.play(c);
        if (r.no) {
            if (r.no.need) {
                askNeed(ctx, out, r.no, c, send);
                return;
            }
            noLine(ctx, out, r.no, () => { });
            return;
        }
        ctx.redraw();
        done(r, c);
    };
    askNeed(ctx, out, { n: ask.n, need: ask.need }, ask.cmd, send);
}
function moreCard(ctx, x) {
    return tile(ctx, x, () => (x.kind === 'spell' ? spellSheet(ctx, x) : actSheet(ctx, x.act)));
}
function oppCard(ctx) {
    var _a;
    return tileEl({ kind: 'basic', id: 'opportunity', n: 'Провоцированная атака', lvl: 0, cost: 'reaction', gist: 'враг уходит от вас', res: null, spent: !costOpen(ctx, 'reaction') || !!((_a = ctx.sheet.no) === null || _a === void 0 ? void 0 : _a.opportunity) }, () => basicSheet(ctx, undefined, 'opportunity'));
}
const TRIG_SHORT = { hit: 'по вам попали', 'hit-melee': 'по вам попали', damage: 'вас ранили', 'damage-elemental': 'урон стихией', 'see-cast': 'враг колдует', 'magic-missile': 'в вас Волшебная стрела', attacked: 'вас атакуют', zero: 'хиты на нуле', 'fail-save': 'провал спасброска', save: 'враг заставил делать спасбросок', 'ally-hit': 'по союзнику попали', leave: 'враг уходит' };
export function useTile(mark, t, sub, onTap, off) {
    const m = el('span', 'way-mark');
    m.append(mark);
    const b = (pickRow(t, sub, onTap, { cls: 'way-tile', pic: m }));
    if (off)
        b.disabled = true;
    return b;
}
export { backWords };
function spendOf(ctx, a) {
    const res = ctx.sheet.res || {};
    const out = [];
    if (a.res && res[a.res])
        out.push({ id: a.res, r: res[a.res], n: 1 });
    for (const p of a.pay || []) {
        const id = [p.res].flat().find((x) => x && res[x]);
        if (id && typeof p.n === 'number' && !out.some((x) => x.id === id))
            out.push({ id, r: res[id], n: p.n });
    }
    return out;
}
const heldWord = (mode) => (mode.own ? 'ждало условия' : mode.bead ? 'заклинание из бусины' : 'подготовленное заклинание');
export function spellSheet(ctx, x, mode = {}) {
    var _a, _b;
    if (!mode.held && !mode.prep && !mode.book && storeOnly(ctx, x.rec.id)) {
        storeSheet(ctx);
        return;
    }
    const on = mode.held || mode.prep ? null : markOf(ctx, x.rec.id);
    if (on) {
        markSheet(ctx, on);
        return;
    }
    const { rec } = x;
    let sp = mode.held || mode.book ? x.sp : ownSp(ctx, rec, x.sp);
    const signs = () => (mode.held ? [] : marksOf(ctx, mode.book ? { kind: 'book', rec } : { kind: 'spell', rec, sp, srcs: x.srcs }));
    const f = spellFacts(rec, (_b = (_a = ctx.sheet.attacks) === null || _a === void 0 ? void 0 : _a.find((a) => a.with === rec.id)) === null || _b === void 0 ? void 0 : _b.far, ctx.sheet);
    const ways = mode.held ? [] : castWays(ctx.sheet, ctx.rules, rec.id);
    const rite = ways.length > 0 && ways.every((w) => w.via === 'ritual') ? `ритуал, ${minsWords(ritualMins(rec))}` : '';
    if (rite)
        f.time = rite;
    ctx.drawer.push({
        title: rec.n, sub: [mode.held ? heldWord(mode) : mode.book ? 'в книге, не подготовлено' : '', rec.lvl ? `${roman(rec.lvl)} круг` : 'заговор', mode.held ? (mode.own ? '' : COST_WORDS[mode.bead ? 'action' : 'reaction']) : rite || (spellTime(ctx.sheet, rec) === rec.time && COST_WORDS[rec.time]) || f.time, rec.conc ? 'концентрация' : ''].filter(Boolean).join(' · '),
        marks: signs(),
        body: (box) => {
            var _a;
            const facts = () => factBox([['Время', f.time], ['Дальность', f.range], ['Длительность', f.dur], ['Компоненты', f.comp], ['Спасбросок', saveLine(rec, sp)],
                ['Когда', rec.when && [].concat(rec.when).map((w) => TRIG_SHORT[w]).filter(Boolean).join(', ')], ['Класс', clsFact(ctx, rec, sp, mode)]]);
            let dl = facts();
            box.append(dl);
            const t = textsOf(ctx.rules).spell(rec.id);
            farLine(ctx, box, rec);
            spellTerms(ctx, box, rec);
            if (t === null || t === void 0 ? void 0 : t.f)
                sayMarked(box, t.f);
            else if (t === null || t === void 0 ? void 0 : t.s)
                sayMarked(box, t.s);
            if (t === null || t === void 0 ? void 0 : t.up)
                sayMarked(box, t.up);
            remind(ctx, box, 'cast', ofSpell(rec, sp));
            remind(ctx, box, 'save', ofSpell(rec, sp));
            if (mode.book)
                say(box, 'Сейчас его можно провести ритуалом прямо из книги. Чтобы накладывать ячейкой, подготовьте его после продолжительного отдыха.');
            const who = whoseRow(ctx, rec, sp, mode, (s) => {
                sp = s;
                const now = facts();
                dl.replaceWith(now);
                dl = now;
                dressFacts(ctx.drawer.sec || box);
                ctx.drawer.marks(signs());
                flow.replaceChildren();
                cast();
            });
            const flow = el('div', 'ft-flow');
            actsOf(box).append(...(who ? [who] : []), flow);
            (_a = ctx.useFlow) === null || _a === void 0 ? void 0 : _a.call(ctx, flow, { name: rec.n, tile: useHead(tileOf(ctx, mode.book ? { kind: 'book', rec } : { kind: 'spell', rec, sp }), 'spell:' + rec.id, slotFace(ctx, rec)) });
            useMark(flow, true);
            const cast = () => castButtons(ctx, flow, rec, sp, (r, cmd) => {
                var _a, _b, _c, _d, _e, _f;
                who === null || who === void 0 ? void 0 : who.remove();
                const { slot, via } = r.out.cast || {};
                const how = ((_a = r.out.cast) === null || _a === void 0 ? void 0 : _a.bead) ? `в бусине, ячейка ${roman(slot)} круга потрачена` : mode.held ? `выпущено${slot ? `, ${roman(slot)} круг` : ''}`
                    : via === 'ritual' ? `ритуал проведён${cmd.quick ? '' : ` за ${minsWords(ritualMins(rec))}`}, ячейка не потрачена`
                        : `наложено${slot ? (via === 'slot' || via === 'pact' ? `, ячейка ${roman(slot)} круга` : `, ${roman(slot)} круг`) : ''}`;
                flow.replaceChildren(el('p', 'ft-note', `${rec.n}: ${how}.${rollsLine(ctx, r)}`));
                const ww = withWords(ctx, r, cmd);
                if (ww)
                    flow.append(tellLine(ctx, r, cmd, ww));
                const sv = ((_b = r.out.cast) === null || _b === void 0 ? void 0 : _b.ready) || ((_c = r.out.cast) === null || _c === void 0 ? void 0 : _c.bead) ? '' : spellSave(ctx, rec, { dc: (_e = (_d = r.out.cast) === null || _d === void 0 ? void 0 : _d.dc) !== null && _e !== void 0 ? _e : sp === null || sp === void 0 ? void 0 : sp.dc }, 0);
                if (sv)
                    flow.append(el('p', 'ft-note', sv));
                useMark(flow, false);
                const g = (_f = r.out.cast) === null || _f === void 0 ? void 0 : _f.grant;
                if (g && !inWin(flow) && !flow.querySelector('[data-more]') && paidSheet(ctx, rec.n, `${rec.n}: ${how}.`, (b) => grantAtks(ctx, b, g)))
                    return;
                if (g)
                    grantAtks(ctx, flow, g);
                useTail(ctx, flow, false);
            }, undefined, mode);
            cast();
        },
    });
}
const CHANNEL_WAY = {
    'turn-undead': 'нежить бежит', 'harness-divine-power': 'вернуть ячейку', 'paladin-harness-divine-power': 'вернуть ячейку',
    'knowledge-of-the-ages': 'навык на время', 'read-thoughts': 'мысли существа', 'preserve-life': 'лечить раненых', 'radiance-of-the-dawn': 'урон светом вокруг',
    'charm-animals-and-plants': 'звери дружелюбны', 'destructive-wrath': 'урон без броска', 'invoke-duplicity': 'ваш двойник', 'cloak-of-shadows': 'невидимость',
    'guided-strike': '+10 к атаке', 'conquest-guided-strike': '+10 к атаке', 'war-gods-blessing': '+10 к атаке друга', 'touch-of-death': 'урон при ударе',
    'arcane-abjuration': 'отпугнуть чужака', 'artisans-blessing': 'создать предмет', 'path-to-the-grave': 'уязвимость цели', 'orders-demand': 'очаровать врагов',
    'balm-of-peace': 'лечить на ходу', 'twilight-sanctuary': 'сфера сумерек', 'sacred-weapon': 'оружие сияет', 'turn-the-unholy': 'нежить бежит',
    'natures-wrath': 'лозы держат врага', 'turn-the-faithless': 'феи бегут', 'abjure-enemy': 'испугать врага', 'vow-of-enmity': 'метка на враге',
    'control-undead': 'подчинить нежить', 'dreadful-aspect': 'испугать врагов', 'champion-challenge': 'враги не уйдут', 'turn-the-tide': 'лечить друзей',
    'conquering-presence': 'испугать врагов', 'emissary-of-peace': '+5 к убеждению', 'rebuke-the-violent': 'вернуть урон', 'inspiring-smite': 'временные хиты',
    'peerless-athlete': 'сила и прыжки', 'watchers-will': 'защита разума', 'abjure-the-extraplanar': 'отпугнуть чужака',
};
function wayPool(ctx, a, pool) {
    var _a;
    const own = a.res && a.res !== pool ? (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[a.res] : null;
    const gist = /^\d+$/.test(a.heal || '') ? `лечение ${a.heal}` : CHANNEL_WAY[a.id];
    return { ...(gist && !markOf(ctx, a.id) ? { gist: ofCls(a, gist) } : {}), res: own ? { id: a.res, r: own } : null, spent: !ctx.sheet.res[pool].left || (!!own && !own.left) || !costOpen(ctx, a.cost) };
}
const WAY_WORDS = { action: 'Действием', bonus: 'Бонусным', reaction: 'Реакцией' };
export function actSheet(ctx, a, note, done, me, did) {
    var _a, _b, _c, _d, _e;
    if (itemCast(a)) {
        itemSpellSheet(ctx, a, note, me);
        return;
    }
    const asRow = a.row && !done ? (ctx.sheet.attacks || []).find((x) => x.kind === 'act' && x.act === a.id) : null;
    if (asRow) {
        atkSheet(ctx, asRow);
        return;
    }
    if (!done && ownOpen(ctx, a))
        return;
    if (!done && (rageOpen(ctx, a) || echoOpen(ctx, a) || wardOpen(ctx, a) || drakeOpen(ctx, a)))
        return;
    if (!done) {
        const m = markOf(ctx, a.id);
        if (m) {
            markSheet(ctx, m);
            return;
        }
        if (a.id === VESSEL) {
            vesselSheet(ctx);
            return;
        }
        if (soulOpen(ctx, a) || astralOpen(ctx, a))
            return;
    }
    const g = done ? null : actGroup(ctx.sheet, ctx.rules, a);
    if ((g === null || g === void 0 ? void 0 : g.id) === 'lay-on-hands') {
        handsSheet(ctx, a.one || !a.cure ? 'heal' : 'cure');
        return;
    }
    if (a.one)
        a = a.one.ways.find((x) => x.id === a.id) || a;
    const t = textsOf(ctx.rules).act(a);
    const def = ((_c = (_b = (_a = ctx.rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a) || {};
    const pw = done ? null : powerCard(ctx, a);
    const stock = pw ? [] : spendOf(ctx, a), marks = pw ? [] : marksOf(ctx, { kind: 'act', act: a });
    const ownRes = (_d = a.res) !== null && _d !== void 0 ? _d : (_e = tileOf(ctx, { kind: 'act', act: a }).res) === null || _e === void 0 ? void 0 : _e.id;
    const left = stock.some((c) => c.id === ownRes) ? marks.find((m) => m.k === 'left') : undefined;
    const stockV = (c) => {
        var _a;
        const v = el('span', 'fact-res', c.r.free ? 'без счёта' : `${c.r.left} из ${c.r.max}`), sign = resPipsEl(c.id, c.r, 4);
        (_a = sign.querySelector('b')) === null || _a === void 0 ? void 0 : _a.remove();
        sign.setAttribute('aria-hidden', 'true');
        v.prepend(sign);
        return v;
    };
    ctx.drawer.push({
        end: !!done, title: g ? g.n : actN(a), sub: [...new Set([COST_WORDS[a.cost] || '', pw ? '' : actHint(ctx, a)])].filter(Boolean).join(' · '),
        marks: marks.filter((m) => m !== left),
        body: (box) => {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j;
            if (note)
                box.append(el('p', 'ft-note', note));
            if (done)
                tellTail(ctx, box, done, did);
            if (g) {
                const ways = tray('act.ways', g.ways.map((x) => {
                    const b = tileEl({ ...tileOf(ctx, { kind: 'act', act: x }), ...wayPool(ctx, x, g.id) }, () => { if (x.id !== a.id)
                        actSheet(ctx, x, undefined, undefined, me); });
                    setPicked(b, x.id === a.id);
                    return b;
                }));
                ways.dataset.stay = '';
                box.append(settle(ways), partHead(actN(a), { s: true }));
            }
            if (stock.length)
                box.append(factBox([...stock.map((c) => ([stock.length === 1 || c.id === a.res || !c.r.n ? 'Осталось' : c.r.n, stockV(c)])), ['Кость', stock[0].r.die ? `к${stock[0].r.die}` : ''], ['Вернётся', backShort(stock[0].r)]]));
            const og = pw ? null : originBox(ctx, actOrigin(ctx, a, actN(a)), actN(a), true);
            if (og)
                box.append(og);
            const ways = done ? [] : actWays(ctx.sheet, ctx.rules, a);
            if (ways.length > 1) {
                box.append(modeSwitch(ways.map((x) => ({ v: x.id, n: WAY_WORDS[x.cost] || COST_WORDS[x.cost] })), a.id, (id) => actSheet(ctx, ways.find((x) => x.id === id), undefined, undefined, me), { label: 'Чем', key: 'way' }));
            }
            const better = liftText(ctx, a);
            if (better)
                sayMarked(box, better);
            const mine = pw ? '' : textsOf(ctx.rules).actLine(a, def.note, ctx.sheet.acts);
            if (mine && !saidIn(mine, (t === null || t === void 0 ? void 0 : t.f) || (t === null || t === void 0 ? void 0 : t.s) || ''))
                say(box, mine);
            if (pw)
                pw.text(box);
            else if (t === null || t === void 0 ? void 0 : t.f)
                sayMarked(box, t.f);
            else if (t === null || t === void 0 ? void 0 : t.s)
                sayMarked(box, t.s);
            else if (a.note)
                say(box, a.note);
            if ((t === null || t === void 0 ? void 0 : t.up) && !pw)
                sayMarked(box, t.up);
            const sv = pw ? '' : saveWords(ctx, a, done);
            if (sv)
                box.append(el('p', 'drawer-foot act-save', sv));
            if (!done)
                remind(ctx, box, 'use', { with: a.id });
            const top = actsOf(box);
            const inIt = !done && def.hook === 'bead' && ((_b = (_a = (ctx.hero.state.act || []).find((x) => x.id === a.id)) === null || _a === void 0 ? void 0 : _a.opts) === null || _b === void 0 ? void 0 : _b.spell);
            const bead = inIt ? beadNow(ctx, inIt) : null;
            if (bead) {
                const card = el('div', 'ft-ready');
                card.append(el('b', '', `В бусине: «${bead.rec.n}»`), el('span', '', `${roman(bead.a.slot)} круг, ${leftWords(bead.a.left)}`), deedBtn('Выпустить', bead.open));
                top.append(card);
                return;
            }
            if (done && actAfter(ctx, top, a, done))
                return;
            const out = el('div', 'ft-note');
            const flow = ((_c = ctx.useOn) === null || _c === void 0 ? void 0 : _c.call(ctx)) ? el('div', 'ft-flow') : null;
            const host = flow || top;
            const face = tileOf(ctx, { kind: 'act', act: a });
            if (flow) {
                top.append(flow);
                (_d = ctx.useFlow) === null || _d === void 0 ? void 0 : _d.call(ctx, flow, { name: actN(a), tile: useHead(face, pw ? `act:${a.id}` : actRef(ctx, a)), steps: blowSteps(ctx, a) });
                useMark(flow, true);
                if (a.id === SURGE_ACT)
                    (_e = ctx.useFlow) === null || _e === void 0 ? void 0 : _e.call(ctx, flow, { name: actN(a), tile: () => useHead({ ...tileOf(ctx, { kind: 'act', act: a }), gist: '' }, actRef(ctx, a))() });
            }
            if (a.id === SURGE_ACT) {
                surgeCard(ctx, host);
                return;
            }
            const tame = a.id === TAME_ACT && tameBtn(ctx);
            if (tame) {
                host.append(tame);
                return;
            }
            const blow = ({ end: (r1) => actDone(ctx, (flow), a, `${actN(a)}: готово.${actRollWords(ctx, r1)}`, r1, blow.cmd) });
            let swapOk = false;
            const send = (c, then) => {
                var _a;
                if (!swapOk && concAsk(ctx, out, c, () => { swapOk = true; send(c, then); }))
                    return;
                const shown = (r1) => { if (!blowNext(ctx, flow, a, r1, blow))
                    blow.end(r1); };
                blow.cmd = c;
                const r = ctx.play(then ? c : blowCmd(ctx, a, c), flow && !then ? (r2) => {
                    ctx.redraw();
                    if (r2.cancelled) {
                        ctx.drawer.hide();
                        return;
                    }
                    if (inWin(flow))
                        shown(r2);
                } : undefined);
                if (r.no) {
                    if (r.no.need) {
                        askNeed(ctx, out, r.no, c, (c2) => send(c2, then));
                        return;
                    }
                    noLine(ctx, out, r.no, () => actSheet(ctx, a, undefined, undefined, me));
                    return;
                }
                ctx.redraw();
                if (a.id === 'rage' && surgeWaits(ctx)) {
                    surgeNext(ctx);
                    return;
                }
                if (a.id === 'manifest-echo' && ((_a = r.out.uids) === null || _a === void 0 ? void 0 : _a[0])) {
                    sumPick(ctx, r.out.uids[0], '');
                    ctx.go('summon');
                    return;
                }
                if (then) {
                    then(r);
                    return;
                }
                if (flow && inWin(flow)) {
                    shown(r);
                    return;
                }
                const said = `${actN(a)}: готово.${actRollWords(ctx, r)}`;
                if (paidSheet(ctx, actN(a), said, (b) => actAfter(ctx, b, a, r)))
                    return;
                actSheet(ctx, a, said, r, undefined, c);
            };
            const rolled = done ? tableNext(ctx, done) : [];
            if (rolled.length) {
                const line = tableLine(ctx, a, rolled);
                for (const b of line.slice(1))
                    b.dataset.more = '';
                top.append(...line);
                return;
            }
            if (def.cost === 'auto' || a.cost === 'auto') {
                const p = el('p', 'drawer-foot auto-note');
                p.append(autoMark(), ' ', autoWords(ctx, a));
                top.append(p);
                return;
            }
            if (def.check) {
                actChecks(ctx, host, a, a.check || def.check, send, out);
                return;
            }
            const twin = basicActs(ctx.rules).find((b) => { var _a; return (_a = b.twins) === null || _a === void 0 ? void 0 : _a.includes(a.id); });
            if (twin) {
                actChecks(ctx, host, a, { act: twin.id, skill: twin.rolls.skills, dc: twin.rolls.dc }, send, out);
                return;
            }
            if (onSpell(a.id, def)) {
                box.append(el('p', 'drawer-foot act-with', 'Отмечается на самом заклинании: откройте заклинание и включите это умение над кнопками «Наложить». Цена спишется вместе с заклинанием.'));
                return;
            }
            const costs = spendOf(ctx, a);
            const c = costs[0];
            const spendSay = c ? (c.r.left ? `запас «${c.r.n || actN(a)}», ${leftOf(c.r.left, c.r.max)}, уйдёт ${c.n}` : `запас «${c.r.n || actN(a)}» ${c.r.gain ? 'пуст' : 'потрачен'}`) : undefined;
            const foe = ((_f = def.eff) === null || _f === void 0 ? void 0 : _f.foe) ? pickedFoe(ctx) : undefined;
            const opts = { ...(foe ? { foe: foe === OTHER ? 'new' : foe } : {}), ...(me ? { self: true } : {}) };
            const cmd = { t: 'use', act: a.id, ...(Object.keys(opts).length ? { opts } : {}) };
            const { need } = askOf(ctx, cmd);
            const go = () => {
                if (a.form && (need === null || need === void 0 ? void 0 : need.field) === 'creature')
                    enterSheet(ctx, a, need.from);
                else
                    send(cmd);
            };
            if (done && powerCard(ctx, a)) {
                host.append(out);
                return;
            }
            if (pw) {
                host.append(...pw.pay(host, cmd, face, go), out);
                return;
            }
            const ask = a.form && ((_j = (_h = (_g = def.form) === null || _g === void 0 ? void 0 : _g.from) === null || _h === void 0 ? void 0 : _h.only) === null || _j === void 0 ? void 0 : _j.length) !== 1 ? 'Выбрать облик' : pickLabel(need, actN(a)) || grantLabel(ctx, def.grant);
            host.append(...(ask ? [useBtn(go, { label: ask, mark: spendMarkOf(ctx, a), spent: !!c && !c.r.left, say: spendSay })]
                : throwOrUse(ctx, () => blowCmd(ctx, a, cmd), go, { mark: () => spendMarkOf(ctx, a), spent: !!c && !c.r.left, say: spendSay })), out);
        },
    });
}
function actDone(ctx, flow, a, say, r, cmd) {
    var _a, _b, _c, _d, _e;
    flow.replaceChildren(el('p', 'ft-note', say));
    tellTail(ctx, flow, r, cmd);
    useMark(flow, false);
    const sv = saveWords(ctx, a, r);
    if (sv)
        flow.append(el('p', 'drawer-foot act-save', sv));
    const def = (_c = (_b = (_a = ctx.rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a;
    const rolls = (((_e = (_d = r.out) === null || _d === void 0 ? void 0 : _d.use) === null || _e === void 0 ? void 0 : _e.rolls) || []).map((id) => logOf(ctx, id)).filter(Boolean);
    const dice = rolls.filter((e) => e.kind === 'die');
    const what = (dice.length && !(def === null || def === void 0 ? void 0 : def.table)) || sv ? noteLine((def === null || def === void 0 ? void 0 : def.note) || a.note) : '';
    if (what)
        flow.append(el('p', 'drawer-foot act-what', what));
    const next = tableNext(ctx, r);
    if (next.length) {
        flow.append(...tableLine(ctx, a, next));
        return;
    }
    actAfter(ctx, flow, a, r);
}
const ROLL_KIND = { dmg: 'Урон', heal: 'Лечение', thp: 'Временные хиты', die: 'Выпало', attack: 'Атака' };
export function actRollWords(ctx, r) {
    var _a, _b, _c;
    const ids = (((_b = (_a = r.out) === null || _a === void 0 ? void 0 : _a.use) === null || _b === void 0 ? void 0 : _b.rolls) || []);
    if (!ids.length)
        return rollsLine(ctx, r);
    const sum = {};
    for (const id of ids) {
        const e = logOf(ctx, id);
        if (!e)
            continue;
        const k = e.kind === 'attack' ? 'attack' : e.kind;
        if (!ROLL_KIND[k])
            continue;
        sum[k] = (sum[k] || 0) + e.total;
    }
    const atks = (_c = r.out) === null || _c === void 0 ? void 0 : _c.attacks;
    if ((atks === null || atks === void 0 ? void 0 : atks.length) > 1) {
        const dmg = ids.map((id) => logOf(ctx, id)).filter((e) => (e === null || e === void 0 ? void 0 : e.kind) === 'dmg');
        const per = dmg.length % atks.length ? 0 : dmg.length / atks.length;
        const line = atks.map((a, i) => `${a.total}${a.crit ? ' (крит)' : ''}${per ? ` → урон ${dmg.slice(i * per, i * per + per).reduce((n, e) => n + e.total, 0)}` : ''}`).join('; ');
        delete sum.attack;
        delete sum.dmg;
        return ` Атаки: ${line}. Урон — только у попавших.` + Object.entries(sum).map(([k, v]) => ` ${ROLL_KIND[k]} ${v}.`).join('') + tableWords(ctx, r);
    }
    const two = (r.out.use.rows || []).length > 1 ? ids.map((id) => logOf(ctx, id)).filter((e) => (e === null || e === void 0 ? void 0 : e.kind) === 'die').map((e) => e.total) : [];
    const parts = Object.entries(sum).map(([k, v]) => ` ${ROLL_KIND[k]} ${k === 'die' && two.length > 1 ? two.join(' и ') : v}.`);
    return parts.join('') + tableWords(ctx, r) + rollsLine(ctx, { out: { cast: r.out.cast, dmg: r.out.dmg } });
}
export function tableWords(ctx, r) {
    const row = tableRow(ctx, r);
    return row ? ` По таблице: ${row[2]}.` : '';
}
function tableNext(ctx, r) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
    if (((_g = (_f = (_e = (_b = (_a = ctx.rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, (_d = (_c = r === null || r === void 0 ? void 0 : r.out) === null || _c === void 0 ? void 0 : _c.use) === null || _d === void 0 ? void 0 : _d.act)) === null || _e === void 0 ? void 0 : _e.a) === null || _f === void 0 ? void 0 : _f.eff) === null || _g === void 0 ? void 0 : _g.rows) === 'stock')
        return [];
    const one = (_h = tableRow(ctx, r)) === null || _h === void 0 ? void 0 : _h[3];
    const ids = ((_k = (_j = r === null || r === void 0 ? void 0 : r.out) === null || _j === void 0 ? void 0 : _j.use) === null || _k === void 0 ? void 0 : _k.rows) || (one ? [one] : []);
    return ids.map((id) => (ctx.sheet.acts || []).find((a) => a.id === id)).filter(Boolean);
}
function tableLine(ctx, a, next) {
    if (next.length === 1) {
        const paid = (a.pay || []).some((p) => p.charges !== undefined) ? ' Заряд уже потрачен.' : '';
        return [el('p', 'drawer-foot', `Выпало: «${actN(next[0])}».${paid}`), useBtn(() => actSheet(ctx, next[0]), { label: `Открыть «${actN(next[0])}»` })];
    }
    const said = next.length === 2 ? `Выпало: «${actN(next[0])}» и «${actN(next[1])}». Выберите одно.` : 'На обеих костях одно и то же: выберите любую строку таблицы.';
    const wrap = el('div', 'ft-types');
    wrap.append(...next.map((x) => softBtn(actN(x), () => actSheet(ctx, x))));
    return [el('p', 'drawer-foot', said), wrap];
}
function tableRow(ctx, r) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    if (((_c = (_b = (_a = r === null || r === void 0 ? void 0 : r.out) === null || _a === void 0 ? void 0 : _a.use) === null || _b === void 0 ? void 0 : _b.rows) === null || _c === void 0 ? void 0 : _c.length) > 1)
        return null;
    const id = (_e = (_d = r === null || r === void 0 ? void 0 : r.out) === null || _d === void 0 ? void 0 : _d.use) === null || _e === void 0 ? void 0 : _e.act;
    const def = id ? (_h = (_g = (_f = ctx.rules.acts) === null || _f === void 0 ? void 0 : _f.get) === null || _g === void 0 ? void 0 : _g.call(_f, id)) === null || _h === void 0 ? void 0 : _h.a : null;
    if (!(def === null || def === void 0 ? void 0 : def.table))
        return null;
    const die = (r.out.use.rolls || []).map((x) => logOf(ctx, x)).find((e) => (e === null || e === void 0 ? void 0 : e.kind) === 'die');
    if (!die)
        return null;
    return def.table.find((t) => die.total >= t[0] && die.total <= t[1]) || null;
}
export function saveWords(ctx, a, done, o = {}) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p;
    const own = a.trial;
    if (own) {
        const t = (_a = done === null || done === void 0 ? void 0 : done.out) === null || _a === void 0 ? void 0 : _a.trial;
        if (!t)
            return `Ваш спасбросок ${AB_SAVE[(own.ab)]}, Сл ${own.dc}.`;
        return !t.ok ? 'Спасбросок провален.' : ((_d = (_c = (_b = ctx.rules.acts.get(a.id)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.trial) === null || _d === void 0 ? void 0 : _d.end) ? 'Спасбросок удался: всё прошло.' : 'Спасбросок удался: ничего не случилось.';
    }
    const s = a.save;
    if (!s)
        return '';
    const abs = ([]).concat(s.ab || []);
    const ab = abs.length > 2 ? 'той характеристикой, которой колдует' : abs.map((x) => AB_SAVE[(x)] || x).join(' или ');
    const dc = (_e = s.dc) !== null && _e !== void 0 ? _e : (_h = (_g = (_f = done === null || done === void 0 ? void 0 : done.out) === null || _f === void 0 ? void 0 : _f.use) === null || _g === void 0 ? void 0 : _g.save) === null || _h === void 0 ? void 0 : _h.dc;
    const W = o.who ? { who: `${o.who} бросают`, bad: 'Провалили', ok: 'спаслись' } : { who: 'Цель бросает', bad: 'Провалила', ok: 'спаслась' };
    const Ok = W.ok[0].toUpperCase() + W.ok.slice(1);
    const head = `${W.who} спасбросок ${ab}${dc != null ? `, Сл ${dc}` : ', Сл считается в момент действия'}.`;
    const dmg = (_j = o.dmg) !== null && _j !== void 0 ? _j : [...(((_l = (_k = done === null || done === void 0 ? void 0 : done.out) === null || _k === void 0 ? void 0 : _k.use) === null || _l === void 0 ? void 0 : _l.rolls) || []), ...(((_o = (_m = done === null || done === void 0 ? void 0 : done.out) === null || _m === void 0 ? void 0 : _m.cast) === null || _o === void 0 ? void 0 : _o.rolls) || [])].map((id) => logOf(ctx, id)).filter((e) => (e === null || e === void 0 ? void 0 : e.kind) === 'dmg' && !e.me).reduce((n, e) => n + e.total, 0);
    const bad = s.fail || condFail((_p = ctx.rules.acts.get(a.id)) === null || _p === void 0 ? void 0 : _p.a);
    const fail = bad ? ` ${W.bad} — ${bad}.` : '';
    const ok = s.ok ? ` ${Ok} — ${s.ok}.` : '';
    if (!dmg)
        return head + (s.half ? ' При успехе урон вдвое меньше.' : '') + fail + ok + ' Назовите Сл мастеру.';
    if (s.full && bad && (s.both || !s.fail))
        return `${head} ${W.bad} — ${dmg} урона и ${bad}. ${Ok} — ${s.ok || `${dmg} урона`}.`;
    if (s.full)
        return s.fail ? `${head}${fail} ${Ok} — ${dmg} урона.` : `${head} Урон ${dmg} проходит в любом случае, спасбросок решает остальное.`;
    return `${head} ${W.bad} — ${dmg} урона${bad ? ` и ${bad}` : ''}, ${W.ok} — ${s.ok || (s.half ? Math.floor(dmg / 2) : 0)}.`;
}
const COND_FAIL = { blinded: 'ослеплена', charmed: 'очарована', deafened: 'оглохла', frightened: 'испугана', grappled: 'схвачена', incapacitated: 'недееспособна', paralyzed: 'парализована', petrified: 'окаменела', poisoned: 'отравлена', prone: 'падает ничком', restrained: 'опутана', stunned: 'ошеломлена', unconscious: 'без сознания', exhaustion: 'степень истощения' };
const COND_FOR = { 'next-turn-end': ' до конца вашего следующего хода', '1 round': ' до начала вашего следующего хода', '1 min': ' на минуту', '1 h': ' на час' };
function condFail(def) {
    var _a;
    if (!((_a = def === null || def === void 0 ? void 0 : def.cond) === null || _a === void 0 ? void 0 : _a.length) || /провал|спасается/i.test(def.note || ''))
        return '';
    const l = def.cond.map((c) => COND_FAIL[c.id] && COND_FAIL[c.id] + (COND_FOR[c.dur] || '')).filter(Boolean);
    return l.join(' и ');
}
const failWords = (ctx, rec) => { var _a; return ((_a = textsOf(ctx.rules).after(rec.id)) === null || _a === void 0 ? void 0 : _a.fail) || (rec.cond || []).map((c) => COND_FAIL[c.id]).filter(Boolean).join(' и '); };
export function spellSave(ctx, rec, a, dmg, who) {
    if (!(rec === null || rec === void 0 ? void 0 : rec.save) || (a === null || a === void 0 ? void 0 : a.dc) == null)
        return '';
    const t = textsOf(ctx.rules).after(rec.id);
    return saveWords(ctx, { save: { ...rec.save, dc: a.dc, half: rec.save.half || a.half, fail: failWords(ctx, rec) || undefined, ok: t === null || t === void 0 ? void 0 : t.ok, both: true } }, undefined, { dmg, who });
}
const aroundWho = (area, other) => `${other ? 'Остальные' : 'Цель и все'} в ${(area === null || area === void 0 ? void 0 : area.size) || 5} футах от ${other ? 'цели' : 'неё'}`;
function actAfter(ctx, box, a, r) {
    var _a, _b, _c, _d, _e, _f;
    const def = (_c = (_b = (_a = ctx.rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a;
    const then = ((_d = r.out) === null || _d === void 0 ? void 0 : _d.then) ? (ctx.sheet.attacks || []).find((x) => x.kind === 'act' && x.act === r.out.then) : null;
    if (then) {
        box.append(el('p', 'drawer-foot', 'Атака этим же действием уже оплачена:'));
        const list = el('div', 'tk-list act-atks');
        list.dataset.more = '';
        list.append(atkCard(ctx, then));
        box.append(list);
        return true;
    }
    const g = ((_e = r.out) === null || _e === void 0 ? void 0 : _e.grant) || (!((_f = ctx.hero.state) === null || _f === void 0 ? void 0 : _f.turn) && (def === null || def === void 0 ? void 0 : def.grant));
    const paid = !!g && grantAtks(ctx, box, g);
    return nextTiles(ctx, box, withActs(ctx, a), 'Вместе с этим можно') || paid;
}
function paidSheet(ctx, title, note, fill) {
    if (!fill(el('div', '')))
        return false;
    ctx.drawer.show({ title, body: (box) => { box.append(el('p', 'ft-note', note)); fill(box); } });
    return true;
}
function grantAtks(ctx, box, g) {
    var _a, _b, _c, _d, _e;
    const fit = grantRows(ctx, g);
    if (!fit.length)
        return false;
    const n = (_e = (_d = (_c = (_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn) === null || _b === void 0 ? void 0 : _b.used) === null || _c === void 0 ? void 0 : _c.grant) === null || _d === void 0 ? void 0 : _d.n) !== null && _e !== void 0 ? _e : g.n;
    box.append(el('p', 'drawer-foot', n > 1 ? `Оплачено атак: ${n}. Выберите, чем бить:` : 'Атака оплачена. Выберите, чем бить:'));
    const list = el('div', 'tk-list act-atks');
    list.dataset.more = '';
    for (const x of fit)
        list.append(g.only === 'thrown' ? atkFrom(ctx, x, { throw: true }) : /^melee/.test(g.only) ? atkFrom(ctx, x, { melee: true }) : atkCard(ctx, x));
    box.append(list);
    const swap = (ctx.sheet.acts || []).filter((a) => { var _a, _b, _c; return a.flow && ((_c = (_b = (_a = ctx.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.within) === null || _c === void 0 ? void 0 : _c.take) !== undefined; }).map((a) => ({ kind: 'act', id: a.id }));
    if (swap.length) {
        box.append(el('p', 'drawer-foot', 'Или вместо одного из ударов:'));
        offerTiles(ctx, box, swap);
    }
    return true;
}
function actChecks(ctx, box, a, spec, send, out) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m;
    const vs = ([]).concat(spec.vs || []);
    if (vs.length)
        box.append(el('p', 'drawer-foot', `Против проверки цели: ${vs.map((id) => skillName(id)).join(' или ')}. Мастер бросает за неё.`));
    if (spec.adv)
        box.append(el('p', 'drawer-foot', 'Проверка идёт с преимуществом.'));
    const deed = spec.act ? basicAct(ctx.rules, spec.act) : undefined;
    if (((_a = deed === null || deed === void 0 ? void 0 : deed.text) === null || _a === void 0 ? void 0 : _a.s) || spec.dc)
        box.append(el('p', 'drawer-foot', ((_b = deed === null || deed === void 0 ? void 0 : deed.text) === null || _b === void 0 ? void 0 : _b.s) || `Нужно ${spec.dc} или больше.`));
    const list = el('div', 'rolls ft-brolls act-rolls');
    const foot = el('div', 'rr-box');
    const sk = formNow(ctx) && ((_c = ctx.sheet.form) === null || _c === void 0 ? void 0 : _c.skills) ? ctx.sheet.form.skills : ctx.sheet.skills;
    for (const id of ([]).concat(spec.skill)) {
        const isAb = (ABILITIES).includes(id);
        const k = isAb ? { v: (_h = (_f = (formNow(ctx) && ((_e = (_d = ctx.sheet.form) === null || _d === void 0 ? void 0 : _d.checks) === null || _e === void 0 ? void 0 : _e[id]))) !== null && _f !== void 0 ? _f : (_g = ctx.sheet.checks) === null || _g === void 0 ? void 0 : _g[id]) !== null && _h !== void 0 ? _h : 0, prof: 0 } : (sk === null || sk === void 0 ? void 0 : sk[id]) || { v: 0, prof: 0 };
        const { b, out: res } = rollRow(skillName(id), signed(k.v || 0), () => {
            out.replaceChildren();
            let die = 0;
            const shown = (r) => {
                var _a, _b;
                const ev = logOf(ctx, (_a = r.out) === null || _a === void 0 ? void 0 : _a.roll);
                if (!ev)
                    return;
                const total = ev.total + die;
                res.replaceChildren(el('b', 'roll-total', String(total)));
                b.classList.add('is-rolled');
                for (const x of list.querySelectorAll('button'))
                    if (x !== b)
                        (x).disabled = true;
                rerollOffer(ctx, foot, ev.id, 'fail-check');
                const plus = die ? ` (проверка ${ev.total} и кость ${die})` : '';
                const fl = (out.closest('.ft-flow'));
                if (fl)
                    useMark(fl, vs.length > 0);
                if (vs.length)
                    contestAsk(ctx, out, a, total, plus);
                else if (deed === null || deed === void 0 ? void 0 : deed.rolls.eff)
                    out.textContent = `${rollMeaning(ev, [])}.`;
                else if ((_b = deed === null || deed === void 0 ? void 0 : deed.text) === null || _b === void 0 ? void 0 : _b.after)
                    out.textContent = deed.text.after;
                else if (spec.dc)
                    out.textContent = total >= spec.dc ? `Успех: ${total}${plus}, нужно было ${spec.dc}.` : `Провал: ${total}${plus}, нужно было ${spec.dc}.`;
                else
                    out.textContent = `Назовите итог мастеру: ${total}${plus}.`;
            };
            send({ t: 'use', act: a.id }, (r0) => {
                var _a, _b, _c;
                die = (((_b = (_a = r0.out) === null || _a === void 0 ? void 0 : _a.use) === null || _b === void 0 ? void 0 : _b.rolls) || []).map((id) => logOf(ctx, id)).filter((e) => (e === null || e === void 0 ? void 0 : e.kind) === 'die').reduce((n, e) => n + e.total, 0);
                const adv = spec.adv ? Math.max(1, ctx.adv || 0) : ctx.adv;
                const cmd = { t: 'roll.check', ...(isAb ? { ab: id } : { ab: (_c = (SKILLS)[id]) === null || _c === void 0 ? void 0 : _c.ab, skill: id }), ...(deed ? basicRoll(deed) : {}), ...(adv ? { adv } : {}) };
                const r = ctx.play(cmd, (r2) => shown(r2));
                ctx.redraw();
                if (!r.no)
                    shown(r);
                else
                    noLine(ctx, out, r.no, () => actSheet(ctx, a));
            });
        }, { prof: k.prof || 0 });
        b.dataset.skill = id;
        list.append(b);
    }
    box.append(list, foot);
    if ((_m = (_l = (_k = (_j = ctx.rules.acts) === null || _j === void 0 ? void 0 : _j.get) === null || _k === void 0 ? void 0 : _k.call(_j, a.id)) === null || _l === void 0 ? void 0 : _l.a) === null || _m === void 0 ? void 0 : _m.roll) {
        const only = softBtn('Только бросить кость', () => send({ t: 'use', act: a.id }));
        box.append(only);
    }
    box.append(out);
}
const skillName = (id) => { var _a; return ((_a = (SKILLS)[id]) === null || _a === void 0 ? void 0 : _a.n) || (AB_CHECK[(id)] ? `Проверка ${AB_CHECK[(id)]}` : id); };
const AB_CHECK = AB_SAVE;
function contestAsk(ctx, out, a, total, plus = '') {
    out.replaceChildren(el('span', '', `Ваш итог ${total}${plus}. Мастер сравнит с проверкой цели. Кто выше?`));
    const row = el('div', 'ft-types');
    const end = () => { const fl = (out.closest('.ft-flow')); if (fl)
        useMark(fl, false); };
    const win = softBtn('Победил', () => { out.replaceChildren(el('span', '', 'Победа: умение действует.')); end(); });
    const lose = softBtn('Не вышло', () => {
        var _a;
        const on = (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).find((x) => x.id === a.id);
        if (on) {
            ctx.play({ t: 'act.end', id: a.id });
            ctx.redraw();
        }
        out.replaceChildren(el('span', '', 'Не вышло: умение не подействовало, цена потрачена.'));
        end();
    });
    row.append(win, lose);
    out.append(row);
}
function itemSpellSheet(ctx, a, note, me) {
    var _a;
    const rec = ctx.rules.spells.get(a.spell);
    const f = itemSpellFacts(ctx, a);
    ctx.drawer.push({
        title: a.n, sub: [(_a = a.src) === null || _a === void 0 ? void 0 : _a.n, f.time].filter(Boolean).join(' · '),
        marks: marksOf(ctx, { kind: 'act', act: a }),
        body: (box) => {
            var _a, _b, _c, _d;
            if (note)
                box.append(el('p', 'ft-note', note));
            const sv = f.dc ? `${f.dc} (вещи)` : rec.save ? 'Сл ваша' : '';
            const ch = (_a = ctx.sheet.charges) === null || _a === void 0 ? void 0 : _a[a.item];
            const facts = factBox([['Из вещи', (_b = a.src) === null || _b === void 0 ? void 0 : _b.n], ['Цена', spellCost(ctx, a)], ['Заряды', ch ? leftOf(ch.left, ch.max) : ''], ['Спасбросок', sv], ['Атака', a.hit !== undefined ? `+${a.hit} (вещи)` : ''],
                ['Дальность', f.range], ['Длительность', f.dur]]);
            if (f.own)
                say(box, f.own);
            box.append(facts);
            for (const n of f.notes)
                if (n !== f.own)
                    say(box, n);
            if (f.text)
                sayMarked(box, f.text);
            if (!note)
                remind(ctx, box, 'cast', ofSpell(rec));
            const out = el('div', 'ft-note');
            const flow = ((_c = ctx.useOn) === null || _c === void 0 ? void 0 : _c.call(ctx)) ? el('div', 'ft-flow') : null;
            if (flow) {
                flow.append(out);
                actsOf(box).append(flow);
                (_d = ctx.useFlow) === null || _d === void 0 ? void 0 : _d.call(ctx, flow, { name: a.n, tile: useHead(tileOf(ctx, { kind: 'act', act: a }), 'spell:' + rec.id), steps: blowSteps(ctx, a) });
                useMark(flow, true);
            }
            else
                actsOf(box).append(out);
            const blow = ({ end: () => { } });
            castFlow(ctx, a, out, (r) => {
                ctx.redraw();
                if (blowNext(ctx, flow, a, r, blow))
                    return;
                if (flow && inWin(flow)) {
                    flow.replaceChildren(el('p', 'ft-note', castWords(ctx, a, r)));
                    useMark(flow, false);
                    return;
                }
                itemSpellSheet(ctx, a, castWords(ctx, a, r), me);
            }, undefined, me);
        },
    });
}
function readyNow(ctx) {
    var _a;
    return (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).find((a) => a.id === 'ready' && a.src === 'basic') || null;
}
function actsBtn(ctx) {
    var _a;
    const rd = readyNow(ctx);
    const b = footBtn('ft-basic', lineIcon('act-dash'), 'Общие действия', () => basicSheet(ctx), rd ? 'Подготовлено' : '');
    if (rd) {
        b.setAttribute('aria-label', `Общие действия. Подготовлено: ${((_a = rd.opts) === null || _a === void 0 ? void 0 : _a.when) || ''}`);
        b.classList.add('is-lv');
        pane(b, 'ready');
    }
    if (!costOpen(ctx, 'action') && !costOpen(ctx, 'reaction'))
        b.classList.add('is-spent');
    return b;
}
const BASIC_MEANING = [
    { k: 'guard', n: 'Защититься', ids: ['dodge', 'cover-half', 'cover-three'] },
    { k: 'move', n: 'Двигаться', ids: ['dash', 'disengage'] },
    { k: 'wait', n: 'Ждать', ids: ['ready'] },
    { k: 'reaction', n: 'Реакцией', ids: ['opportunity'] },
    { k: 'wrestle', n: 'Бороться', ids: ['grapple', 'shove', 'escape'] },
    { k: 'aid', n: 'Помочь', ids: ['help', 'stabilize'] },
    { k: 'item', n: 'Предмет', ids: ['use-object'] },
    { k: 'talk', n: 'Говорить', ids: ['influence'] },
    { k: 'look', n: 'Спрятаться и искать', ids: ['hide', 'search'] },
];
const BASIC_MEANING_MORE = BASIC_MEANING.map((g) => (g.k === 'guard' ? { ...g, ids: [...g.ids, 'hide'] } : g.k === 'look' ? { ...g, n: 'Искать и изучать', ids: ['search', 'study'] } : g));
const BASIC_COST = { grapple: 'attack', shove: 'attack', 'cover-half': 'free', 'cover-three': 'free', opportunity: 'reaction' };
const BASIC_COST_WORDS = { action: 'действие', attack: 'вместо одной атаки действия «Атака»', free: 'ничего не тратит', reaction: 'реакция' };
const READY_WHAT = { attack: 'Атака', spell: 'Заклинание', move: 'Перемещение', other: 'Другое' };
export function basicSheet(ctx, note, open) {
    const ts = turnState(ctx);
    const theirs = !!ts && !ts.me;
    const a0 = open ? basicAct(ctx.rules, open) : null;
    if (a0) {
        ctx.drawer.push({
            title: a0.n, sub: BASIC_COST_WORDS[BASIC_COST[a0.id] || 'action'],
            body: (box) => {
                const wrap = el('div', 'ft-acts is-detail');
                wrap.append(basicRow(ctx, a0, true, actsOf(box)));
                box.append(wrap);
            },
        });
        return;
    }
    let groups = basicAct(ctx.rules, 'study') ? BASIC_MEANING_MORE : BASIC_MEANING;
    if (theirs)
        groups = [...groups.filter((g) => g.k === 'reaction'), ...groups.filter((g) => g.k !== 'reaction')];
    const grappled = (ctx.sheet.cond || []).includes('grappled');
    ctx.drawer.show({
        title: 'Общие действия',
        sub: theirs ? 'сейчас чужой ход: реакции наверху' : '',
        body: (box) => {
            const wrap = el('div', 'ft-acts');
            wrap.append(costLegend());
            if (note)
                wrap.append(el('p', 'ft-note', note));
            basicNotes(ctx, wrap);
            const grid = el('div', 'ft-bgroups');
            for (const g of groups) {
                const ids = g.ids.filter((id) => basicAct(ctx.rules, id) && (id !== 'escape' || grappled));
                if (!ids.length)
                    continue;
                const sec = el('div', 'ft-bgroup');
                sec.dataset.group = g.k;
                if (ids.length === 1)
                    sec.classList.add('is-one');
                const h = partHead(g.n, { s: true });
                const tiles = el('div', 'ft-btiles');
                for (const id of ids) {
                    tiles.append(basicTile(ctx, basicAct(ctx.rules, id)));
                }
                sec.append(h, tiles);
                grid.append(sec);
            }
            wrap.append(grid);
            box.append(wrap);
            settle(grid);
        },
    });
}
export function basicNotes(ctx, wrap) {
    const ts = turnState(ctx), rd = readyNow(ctx);
    if (rd)
        wrap.append(readyCard(ctx, rd));
    if ((ts === null || ts === void 0 ? void 0 : ts.me) && surpOpen(ctx.hero.state.turn))
        wrap.append(softBtn('Меня застали врасплох', () => surprised(ctx)));
    remind(ctx, wrap, 'act');
    if (!(ts === null || ts === void 0 ? void 0 : ts.me)) {
        remind(ctx, wrap, 'ally', undefined, { pre: 'если ранили союзника, ' });
        remind(ctx, wrap, 'other');
    }
}
function costLegend() {
    const row = el('div', 'ft-legend');
    for (const [k, n] of [['action', 'действие'], ['reaction', 'реакция'], ['free', 'бесплатно']]) {
        const s = el('span', 'ft-legend-i');
        s.dataset.cost = k;
        s.textContent = n;
        const rule = k === 'action' ? 'action' : k === 'reaction' ? 'reaction' : '';
        if (rule)
            linkDesc(s, 'rule:' + rule);
        row.append(s);
    }
    return row;
}
export function basicTiles(ctx) {
    const held = (ctx.sheet.cond || []).includes('grappled');
    const groups = basicAct(ctx.rules, 'study') ? BASIC_MEANING_MORE : BASIC_MEANING;
    return groups.flatMap((g) => g.ids).filter((id) => basicAct(ctx.rules, id) && (id !== 'escape' || held)).map((id) => basicTile(ctx, basicAct(ctx.rules, id)));
}
function basicTile(ctx, a) {
    const cost = BASIC_COST[a.id] || 'action';
    const c = cost === 'attack' ? 'action' : cost;
    return actTile(a, () => basicSheet(ctx, undefined, a.id), { cost, spent: (c === 'action' || c === 'reaction') && !costOpen(ctx, c), live: basicLive(ctx, a.id) });
}
function basicRow(ctx, a, on, acts) {
    var _a;
    const card = el('div', 'ft-bact');
    card.dataset.basic = a.id;
    card.dataset.cost = BASIC_COST[a.id] || 'action';
    const body = el('div', 'ft-bact-b');
    const full = textsOf(ctx.rules).basic(a.id) || a.note || '';
    if (a.rolls && ((_a = a.text) === null || _a === void 0 ? void 0 : _a.s) && full.length > TEXT_ROOM) {
        const text = el('div', 'bg-text');
        say(text, a.text.s);
        text.append(moreBtn(() => { text.replaceChildren(); say(text, full); }, { cls: 'bg-text-more' }));
        body.append(text);
    }
    else
        say(body, full);
    if (a.id === 'dash' || a.id === 'hide')
        remind(ctx, body, a.id);
    if (a.mine === 'prof')
        ownSkills(ctx, body);
    if (grabs(a) && !a.rolls)
        body.append(el('p', 'drawer-foot act-save', saveWords(ctx, { id: a.id, save: grabSave(ctx.sheet, a.id) })));
    const out = el('div', 'ft-note');
    if (a.id === 'opportunity')
        oppBody(ctx, body, out);
    else if (a.id === 'ready')
        readyBody(ctx, body, out);
    else if (a.rolls)
        basicRolls(ctx, a, body, out);
    else {
        const send = basicSend(ctx, a, out);
        acts.append(useBtn(() => send({ t: 'use', act: a.id })));
        if (a.id === 'use-object') {
            body.append(softBtn('Открыть сумку', () => { ctx.drawer.hide(); ctx.go('bag'); }));
        }
    }
    body.append(out);
    if (on)
        card.classList.add('is-open');
    card.append(body);
    return card;
}
const grabs = (a) => a.hook === 'contest';
function basicSend(ctx, a, out) {
    const send = (c) => {
        const r = ctx.play(c);
        if (r.no) {
            if (r.no.need) {
                askNeed(ctx, out, r.no, c, send);
                return;
            }
            noLine(ctx, out, r.no, () => basicSheet(ctx, undefined, a.id));
            return;
        }
        ctx.redraw();
        basicSheet(ctx, basicDone(ctx, a, r));
    };
    return send;
}
function ownSkills(ctx, body) {
    var _a;
    const list = [...Object.entries(ctx.sheet.skills || {}).filter(([, k]) => (k).prof >= 1).map(([id]) => skillName(id)),
        ...(((_a = ctx.sheet.prof) === null || _a === void 0 ? void 0 : _a.tools) || []).map((id) => { var _a; return ((_a = ctx.rules.items.get(id)) === null || _a === void 0 ? void 0 : _a.n) || ''; }).filter(Boolean)];
    if (list.length)
        body.append(el('p', 'drawer-foot', `Вы владеете: ${list.join(', ')}.`));
}
function basicRolls(ctx, a, body, out) {
    var _a;
    const spec = a.rolls;
    const list = el('div', 'rolls ft-brolls');
    const foot = el('div', 'rr-box');
    const sk = formNow(ctx) && ((_a = ctx.sheet.form) === null || _a === void 0 ? void 0 : _a.skills) ? ctx.sheet.form.skills : ctx.sheet.skills;
    for (const id of spec.skills) {
        const k = (sk === null || sk === void 0 ? void 0 : sk[id]) || { v: 0, prof: 0 };
        const { b, out: res } = rollRow(skillName(id), signed(k.v || 0), () => {
            var _a;
            out.replaceChildren();
            const shown = (r) => {
                if (r.no) {
                    if (r.no.need) {
                        askNeed(ctx, out, r.no, cmd, (c2) => { const r2 = ctx.play(c2); if (!r2.no) {
                            ctx.redraw();
                            shown(r2);
                        }
                        else
                            noLine(ctx, out, r2.no, () => basicSheet(ctx, undefined, a.id)); });
                        return;
                    }
                    noLine(ctx, out, r.no, () => basicSheet(ctx, undefined, a.id));
                    return;
                }
                const ev = (r.events || []).find((e) => e.t === 'roll');
                if (!ev)
                    return;
                res.replaceChildren(el('b', 'roll-total', String(ev.total)));
                b.classList.add('is-rolled');
                if (a.id === 'escape' && r.out.escape && r.out.escape.won === undefined) {
                    fixLine(out, rollAfter(ctx, a, r, ev), 'Вырвались: снять «Схваченный»', () => { ctx.play({ t: 'cond.off', id: 'grappled' }); ctx.redraw(); ctx.drawer.hide(); });
                    moreMark((out.firstElementChild), 'вырвались ли, говорит мастер');
                }
                else
                    out.textContent = rollAfter(ctx, a, r, ev);
                rerollOffer(ctx, foot, ev.id, 'fail-check');
            };
            let cmd = { t: 'use', act: a.id, ...(a.id === 'escape' ? { opts: { skill: id } } : {}) };
            if (a.hook) {
                const r = ctx.play(cmd);
                if (!r.no)
                    ctx.redraw();
                shown(r);
                return;
            }
            const used = ctx.play(cmd);
            if (used.no) {
                shown(used);
                return;
            }
            cmd = { t: 'roll.check', ab: (_a = (SKILLS)[id]) === null || _a === void 0 ? void 0 : _a.ab, skill: id, ...basicRoll(a), ...(ctx.adv ? { adv: ctx.adv } : {}) };
            const r = ctx.play(cmd, (r2) => shown(r2));
            ctx.redraw();
            shown(r);
        }, { prof: k.prof || 0 });
        b.dataset.skill = id;
        list.append(b);
    }
    body.append(list, foot);
}
function rollAfter(ctx, a, r, ev) {
    var _a;
    if (a.hook)
        return basicDone(ctx, a, r);
    if ((_a = a.text) === null || _a === void 0 ? void 0 : _a.after)
        return a.text.after;
    if (a.rolls.eff)
        return `${rollMeaning(ev, r.events || [])}.`;
    if (a.id === 'stabilize')
        return ev.total >= 10 ? 'Успех: существо стабилизировано, больше не бросает спасброски от смерти.' : 'Меньше 10: не вышло. Можно попробовать снова следующим действием.';
    if (a.id === 'hide')
        return 'Назовите итог мастеру: он сравнит с пассивным Восприятием врагов.';
    return 'Назовите итог мастеру: он скажет, что вы нашли.';
}
function basicDone(ctx, a, r) {
    const esc = r.out.escape;
    const ct = r.out.contest;
    if (ct) {
        const what = ct.kind === 'grapple' ? 'Захват' : 'Толчок';
        if (ct.save)
            return `${what}. ${saveWords(ctx, { id: a.id, save: ct.save })}`;
        return `${what}: Атлетика ${ct.total}.${ct.won === true ? (ct.kind === 'grapple' ? ' Цель схвачена: её скорость 0, пока держите.' : ct.how === 'prone' ? ' Цель сбита с ног.' : ' Цель отлетела на 5 футов.') : ct.won === false ? ' Не вышло.' : ' Цель бросает Атлетику или Акробатику: у вас больше — вышло, ничья — нет.'}`;
    }
    if (esc)
        return `Высвободиться: выпало ${esc.total}.${esc.won === true ? ' Вы свободны.' : esc.won === false ? ' Захват держится.' : ` ${esc.n || ''}`}`;
    return `${a.n}: готово.`;
}
function reactAttacks(ctx, melee) {
    var _a;
    const form = formNow(ctx) ? ((_a = ctx.sheet.form) === null || _a === void 0 ? void 0 : _a.attacks) || [] : null;
    const list = form || ctx.sheet.attacks || [];
    return list.filter((a) => a.kind !== 'spell' && (!melee || a.range === 'melee') && held(ctx, a));
}
function oppBody(ctx, body, out) {
    var _a, _b;
    remind(ctx, body, 'opp');
    remind(ctx, body, 'opp-hit', undefined, { pre: 'если попали, ' });
    const list = reactAttacks(ctx, true);
    if (!list.length) {
        body.append(el('p', 'drawer-foot', 'Рукопашной атаки нет: возьмите оружие ближнего боя на «Экипировке» или бейте без оружия.'));
        return;
    }
    const grab = ((_b = (_a = ctx.rules.play) === null || _a === void 0 ? void 0 : _a.grapple) === null || _b === void 0 ? void 0 : _b.opp) ? ['grapple', 'shove'].filter((id) => !bodyBasic(ctx.sheet.body, id, ctx.rules)) : [];
    const GRAB = ({ grapple: 'схватить', shove: 'толкнуть' }), words = grab.map((id) => GRAB[id]).join(' или ');
    body.append(el('p', 'drawer-foot', grab.length > 1 ? `Ударить, ${words}?` : words ? `Ударить или ${words}?` : 'Чем ударить?'));
    const row = el('div', 'ft-types');
    for (const a of list) {
        const b = softBtn(a.kind === 'unarmed' ? 'Без оружия' : a.n || a.with, () => atkSheet(ctx, a, { opp: true }));
        b.dataset.atk = a.uid || a.with;
        row.append(b);
    }
    for (const id of grab) {
        const a = basicAct(ctx.rules, id), b = softBtn(a.n, () => basicSend(ctx, a, out)({ t: 'use', act: id, opts: { opp: true } }));
        b.dataset.grab = id;
        row.append(b);
    }
    if (!costOpen(ctx, 'reaction'))
        out.textContent = 'Реакция уже потрачена: она вернётся в начале вашего хода.';
    body.append(row);
    if (words)
        body.append(el('p', 'drawer-foot act-save', `${words[0].toUpperCase()}${words.slice(1)}. ${saveWords(ctx, { id: 'grapple', save: { ...grabSave(ctx.sheet, 'grapple'), fail: '' } })}`));
}
function readyBody(ctx, body, out) {
    const when = textField({ hint: 'Когда… например, «гоблин выйдет из-за угла»', max: 120, label: 'Что должно случиться', value: ctx.ui.readyWhen || '' });
    when.addEventListener('input', () => { ctx.ui.readyWhen = when.value; });
    body.append(el('p', 'drawer-foot', 'Что должно случиться?'), when, el('p', 'drawer-foot', 'Что тогда сделаете?'));
    const sub = el('div', 'ft-flow');
    const spells = readySpells(ctx);
    const text = () => when.value.trim();
    const chips = modeSwitch(['attack', 'spell', 'move', 'other'].filter((k) => k !== 'spell' || spells.length).map((k) => ({ v: k, n: READY_WHAT[k], data: { what: k } })), undefined, (k) => {
        out.replaceChildren();
        sub.replaceChildren();
        if (k === 'spell') {
            readySpellPick(ctx, sub, spells, text, out);
            return;
        }
        const go = deedBtn('Подготовить', () => {
            const r = ctx.play({ t: 'ready', what: k, when: text() });
            if (r.no) {
                noLine(ctx, out, r.no, () => { });
                return;
            }
            ctx.ui.readyWhen = '';
            ctx.redraw();
            basicSheet(ctx, `Подготовлено: ${text()}. Когда это случится, нажмите «Сработало» — это ваша реакция.`);
        });
        sub.append(go);
    }, { label: 'Что тогда сделаете', hide: true, key: 'ready' });
    body.append(chips, sub);
}
function readySpells(ctx) {
    const list = [];
    const seen = new Set();
    for (const sp of ctx.sheet.spells || []) {
        const rec = ctx.rules.spells.get(sp.id);
        if (!rec || seen.has(rec.id) || turnCost(rec, [sp]) !== 'action')
            continue;
        if (sp.how === 'book' || sp.prep === false)
            continue;
        seen.add(rec.id);
        list.push({ rec, sp });
    }
    const hits = (r) => (r.dmg || r.atk || r.save || r.cond ? 0 : 1);
    return list.sort((a, b) => hits(a.rec) - hits(b.rec) || a.rec.lvl - b.rec.lvl || a.rec.n.localeCompare(b.rec.n, 'ru'));
}
function readySpellPick(ctx, sub, spells, text, out) {
    sub.append(el('p', 'drawer-foot', 'Ячейка тратится сейчас, а заклинание держится концентрацией до условия. Прервётся концентрация — заклинание пропадёт.'));
    const slotBox = el('div', 'ft-flow');
    const row = modeSwitch(spells.map((x) => ({ v: x, n: x.rec.n, data: { spell: x.rec.id } })), undefined, (x) => {
        slotBox.replaceChildren();
        if (!text()) {
            out.textContent = 'Сначала напишите, что должно случиться.';
            return;
        }
        out.replaceChildren();
        const box = el('div', 'ft-flow');
        const put = (sp) => {
            box.replaceChildren();
            castButtons(ctx, box, x.rec, sp, () => {
                ctx.ui.readyWhen = '';
                basicSheet(ctx, `Подготовлено: «${x.rec.n}» — ${text()}. Когда это случится, нажмите «Выпустить» — это ваша реакция.`);
            }, undefined, { prep: text() });
        };
        const sp = ownSp(ctx, x.rec, x.sp), who = whoseRow(ctx, x.rec, sp, {}, put);
        slotBox.append(...(who ? [who] : []), box);
        put(sp);
    }, { label: 'Какое заклинание подготовить', hide: true, again: true, key: 'spells', cols: 2 });
    sub.append(row, slotBox);
}
function heldSheet(ctx, rec, mode) {
    const sp = entryOf(ctx.sheet, rec.id, mode.cls), atk = spellRow(ctx.sheet, rec.id, mode.cls);
    if (atk)
        atkSheet(ctx, atk, mode);
    else
        spellSheet(ctx, { rec, sp }, mode);
}
export function beadNow(ctx, spell) {
    var _a;
    const a = beadAct(ctx.rules, ctx.hero.state, spell);
    const rec = a && ctx.rules.spells.get(a.opts.spell);
    return rec ? { a, rec, slot: (_a = a.opts.slot) !== null && _a !== void 0 ? _a : a.slot, when: a.opts.when || '', open: () => heldSheet(ctx, rec, { held: true, bead: true, cls: a.opts.cls, ...(a.src === 'spell' ? { own: true } : {}) }) } : null;
}
function readyCard(ctx, rd) {
    const o = rd.opts || {};
    const card = el('div', 'ft-ready');
    const rec = o.spell ? ctx.rules.spells.get(o.spell) : null;
    card.append(el('b', '', `Подготовлено: ${rec ? `«${rec.n}»` : READY_WHAT[o.k] || ''}`), el('span', '', `Когда: ${o.when || ''}`));
    const out = el('div', 'ft-note');
    const row = el('div', 'ft-types');
    if (o.k === 'attack') {
        const list = reactAttacks(ctx, false);
        if (!list.length)
            card.append(el('p', 'drawer-foot', 'Оружия в руках нет: возьмите его на «Экипировке».'));
        for (const a of list) {
            const b = deedBtn(`Сработало: ${a.kind === 'unarmed' ? 'без оружия' : a.n || a.with}`, () => atkSheet(ctx, a, { ready: true }));
            row.append(b);
        }
    }
    else if (rec) {
        row.append(deedBtn('Сработало: выпустить', () => heldSheet(ctx, rec, { held: true, cls: o.cls })));
    }
    else {
        const b = deedBtn('Сработало', () => {
            const r = ctx.play({ t: 'ready.go' });
            if (r.no) {
                noLine(ctx, out, r.no, () => { });
                return;
            }
            ctx.redraw();
            basicSheet(ctx, `Сработало: ${o.when || ''}. Реакция потрачена.`);
        });
        row.append(b);
    }
    const off = softBtn('Отменить', () => {
        const r = ctx.play({ t: 'act.end', id: 'ready' });
        if (r.no) {
            noLine(ctx, out, r.no, () => { });
            return;
        }
        ctx.redraw();
        basicSheet(ctx, rec ? `«${rec.n}» отпущено: ячейка потрачена зря.` : 'Подготовка отменена.');
    });
    row.append(off);
    card.append(row, out);
    return card;
}
export function fitFields(side, f, ui) {
    var _a, _b;
    const cls = f.cls;
    const blocks = [f.action, f.bonus, f.reaction, ...(cls ? [cls] : [])];
    const fill = (b, n) => fillPlace(b, n, true);
    const need = needRows;
    const over = () => side.scrollHeight > side.clientHeight + 0.5;
    const rowsOf = (b) => b.rows || 1;
    const floor = (b) => (b.picked ? need(b) : Math.min(need(b), b === f.action ? 2 : 1));
    const yieldTo = (b, min) => { while (b && over() && rowsOf(b) > min)
        fill(b, rowsOf(b) - 1); };
    const tight = (on) => { side.classList.toggle('is-tight', on); cls === null || cls === void 0 ? void 0 : cls.field.classList.toggle('is-tight', on); };
    const more = (b) => {
        if ((b.rows || 0) >= need(b))
            return false;
        fill(b, (b.rows || 0) + 1);
        if (over()) {
            fill(b, (b.rows || 1) - 1);
            return false;
        }
        return true;
    };
    const fit = () => {
        if (!side.isConnected) {
            removeEventListener('resize', fit);
            return;
        }
        delete side.dataset.fit;
        side.style.removeProperty('--ft-grow');
        side.classList.remove('is-short');
        if (wide()) {
            const n = wideCols(f.action.grid);
            side.style.setProperty('--ft-cols', String(n));
            for (const b of blocks)
                b.cols = n;
        }
        fill(f.action, f.action.picked ? need(f.action) : Math.min(3, need(f.action)));
        for (const b of [f.bonus, f.reaction])
            fill(b, b.picked ? need(b) : 1);
        if (cls)
            fill(cls, need(cls));
        tight(false);
        cls === null || cls === void 0 ? void 0 : cls.field.classList.remove('is-lean', 'is-bare');
        if (cls && !cls.picked)
            yieldTo(cls, floor(cls));
        if (!f.action.picked)
            yieldTo(f.action, floor(f.action));
        if (over())
            tight(true);
        if (cls)
            yieldTo(cls, 1);
        yieldTo(f.reaction, 1);
        yieldTo(f.bonus, 1);
        yieldTo(f.action, 1);
        if (cls && over() && cls.field.querySelector('.el-grid')) {
            fill(cls, 0);
            cls.field.classList.add('is-lean');
            if (over())
                cls.field.classList.add('is-bare');
        }
        if (wide() && over()) {
            side.classList.add('is-short');
            if (cls && !cls.field.classList.contains('is-lean'))
                fill(cls, need(cls));
        }
        const order = [f.action, ...(f.shared ? [] : [f.bonus, f.reaction]), ...(cls ? [cls] : [])];
        let grew = true;
        while (grew) {
            grew = false;
            for (const b of order)
                if (more(b))
                    grew = true;
        }
        for (const b of blocks)
            wholeWords(b.grid);
        if (ui) {
            ui.shown = Object.fromEntries(blocks.map((b) => [b.kind, b.shown || 0]));
            ui.room = roomOf();
        }
        side.dataset.fit = '1';
    };
    const roomOf = () => {
        var _a, _b;
        const was = side.classList.contains('is-tight');
        tight(true);
        const h = (x) => (x === null || x === void 0 ? void 0 : x.getBoundingClientRect().height) || 0;
        const gap = (x) => parseFloat(getComputedStyle(x).rowGap) || 0;
        const g = gap(f.action.grid), tile = h(side.querySelector('.ft-field .ft-card, .ft-cls .ft-card')) || 51;
        const rowsH = (n, cols) => (n ? Math.ceil(n / cols) * (tile + g) - g : 0);
        const some = [f.action, f.bonus, f.reaction].find((b) => b.shown);
        const pad = some ? h(some.field) - rowsH(some.shown || 0, some.cols) : 16;
        const now = h(cls === null || cls === void 0 ? void 0 : cls.field);
        (_a = cls === null || cls === void 0 ? void 0 : cls.top) === null || _a === void 0 ? void 0 : _a.call(cls, cls.all);
        const clsPad = cls ? h(cls.field) - rowsH(cls.shown || 0, cls.cols) : 0;
        (_b = cls === null || cls === void 0 ? void 0 : cls.top) === null || _b === void 0 ? void 0 : _b.call(cls, cls.items.slice(0, cls.shown || 0));
        const fieldH = (n, cols = f.shared ? 2 : f.action.cols) => (n ? pad + rowsH(n, cols) : EMPTY_FIELD);
        const pair = f.pair || f.bonus.field, line = gap(side);
        const box = getComputedStyle(side), kids = [...side.children];
        const all = kids.length ? kids[kids.length - 1].getBoundingClientRect().bottom - kids[0].getBoundingClientRect().top : 0;
        const free = side.clientHeight - parseFloat(box.paddingTop) - parseFloat(box.paddingBottom) - (all - h(f.action.field) - h(pair) - now) + 0.5;
        tight(was);
        return Object.fromEntries(blocks.map((b) => {
            const fits = (n) => {
                const min = (x) => Math.max(x.items.length, x.all.length ? 1 : 0);
                const of = (x) => (x === b ? n : Math.min(min(x), floor(x) * x.cols));
                const nb = b === f.bonus ? n : min(f.bonus), nr = b === f.reaction ? n : min(f.reaction);
                const two = !wide() && nb <= 1 && nr <= 1 ? Math.max(fieldH(nb, 1), fieldH(nr, 1)) : fieldH(of(f.bonus)) + fieldH(of(f.reaction)) + line;
                return fieldH(of(f.action)) + two + (cls ? clsPad + rowsH(of(cls), cls.cols) : 0) <= free;
            };
            let n = Math.max(1, b.shown || 0);
            while (n < b.all.length && fits(n + 1))
                n++;
            return [b.kind, n];
        }));
    };
    if (side.isConnected)
        fit();
    const sizes = () => { var _a; const k = [...side.children]; return [side.clientWidth, side.clientHeight, side.scrollHeight, (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.status, ...k.map((x) => x.getBoundingClientRect().height)].join(); };
    let had = side.isConnected ? sizes() : '';
    const again = () => { if (had && had === sizes())
        return; fit(); had = side.isConnected ? sizes() : ''; };
    requestAnimationFrame(again);
    (_b = (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready) === null || _b === void 0 ? void 0 : _b.then(() => requestAnimationFrame(again));
    addEventListener('resize', fit);
}
const EMPTY_FIELD = 37;
export function openPinned(ctx, p, mode) {
    const s = ctx.sheet;
    if (p.k === 'atk') {
        const a = s.attacks.find((x) => (x.uid || x.with) === p.id);
        if (!a)
            return false;
        atkSheet(ctx, a, mode);
        return true;
    }
    if (p.k === 'spell') {
        const rec = ctx.rules.spells.get(p.id);
        const sp = entryOf(s, p.id, p.cls);
        if (!rec || !sp)
            return false;
        const a = spellRow(s, p.id, p.cls);
        if (a)
            atkSheet(ctx, a, mode);
        else
            spellSheet(ctx, { rec, sp }, mode);
        return true;
    }
    if (p.k === 'act') {
        const a = s.acts.find((x) => x.id === p.id);
        if (!a)
            return false;
        actSheet(ctx, a);
        return true;
    }
    return false;
}
export const actLabel = (a) => actN(a);
export { fitPlaces, hintAlts, fitHints };
export function openCmd(ctx, cmd) {
    var _a, _b, _c;
    var _d;
    ctx.go(cmd.t.startsWith('summon.') ? 'summon' : cmd.item ? 'bag' : 'fight');
    const mode = Object.fromEntries(['opp', 'off', 'ready', 'held', 'bead'].filter((k) => cmd[k]).map((k) => [k, true]));
    if (cmd.throw)
        ((_d = ctx.ui).how || (_d.how = {}))[cmd.with] = 'throw';
    const wait = cmd.held ? (cmd.bead ? beadAct(ctx.rules, ctx.hero.state, cmd.spell) : (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).find((x) => x.id === 'ready')) : null;
    const cls = (_b = cmd.cls) !== null && _b !== void 0 ? _b : (_c = wait === null || wait === void 0 ? void 0 : wait.opts) === null || _c === void 0 ? void 0 : _c.cls;
    if (wait)
        Object.assign(mode, { cls });
    if (cmd.t === 'attack')
        return openPinned(ctx, { k: 'atk', id: cmd.with }, mode) || openPinned(ctx, { k: 'spell', id: cmd.with, cls: attackCls(ctx.hero, cmd) }, mode);
    if (cmd.t === 'cast' && !cmd.item)
        return openPinned(ctx, { k: 'spell', id: cmd.spell, cls }, mode);
    return cmd.t === 'use' && openPinned(ctx, { k: 'act', id: cmd.act });
}
