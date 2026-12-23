// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/fight.js
import { rollMeaning } from '../roll-meaning.js';
import { explainTap } from '../roll-explain.js';
import { DAMAGE, CONDITIONS, BASIC_ACTS, SKILLS, COMMANDS, CREATURE_TYPES, GIFTS, ABILITIES, TRIGGERS } from '../../format/dict.js';
import { onMeSpells, onMeNote, onMeEff } from '../../core/onme.js';
import { ONME_GROUPS, ONME_SHORT, ONME_ICON, ONME_OTHER, onMeGroup, onMeLayout } from '../onme-groups.js';
import { offers, selfCare, AFTER_ROLL } from '../../core/offers.js';
import { attackItems, afterItems } from '../tray-boost.js';
import { apply } from '../../core/apply.js';
import { secondWhy as secondWhyCore } from '../../core/time.js';
import { surgeAsk, surgeWords, surgeSheet } from '../surge.js';
import { GO_SAME } from '../../core/go.js';
import { slotsSheet } from '../fix.js';
import { spellTexts } from '../../../texts/ru/spells/index.js';
import { SPELL_GIST } from '../../../texts/ru/spells/gist.js';
import { actText } from '../../../texts/ru/describe.js';
import { signed, plural, roman, minsWords, spellFacts, span, SPAN_WORDS } from '../words.js';
import { PROPS, dice } from './bag.js';
import { el, btn, useBtn, say, sayMarked, modeRow, heroPic, rerollOffer, fitLabels, soft, warnNote, scrollNear } from './parts.js';
import { castFlow, castWords, spellCost, spellReady, spendMarkOf } from './charges.js';
import { formNow, formRow, creatureChooser } from '../form.js';
import { tipRow } from '../tips.js';
import { condSheet } from './character.js';
import { descLink, descOf, actRef, nameNode, onName, srcLinks, srcRef, hasDesc, originBox, actOrigin } from '../desc.js';
import { acSheet } from './ac.js';
import { icon, lineIcon } from '../icons.js';
import { resKind, resLook, costPips, resPipsEl, leftOf, SPENT_WORDS, backWords, timesWords } from '../res.js';
import { dmgMark, markHead, concSign } from '../marks.js';
import { castWays } from '../../core/gather.js';
import { longCast, ritualMins } from '../../core/ritual.js';
import { evaluate } from '../../format/formula.js';
import { tierOf, inspReroll } from '../../core/derive.js';
import { raceGlyph } from '../race-signs.js';
import { classGlyph } from '../class-signs.js';
import { actsOf } from '../drawer.js';
import { tabIcon } from '../magic-tabs.js';
import { placeAsk } from '../cards.js';
import { shortStock } from '../../../texts/ru/short-names.js';
import { fightPlaces, fightAttacks, fightMore, fightSpell, attackCost, heldWeapon, grantOk } from '../../core/places.js';
import { fillPlace, needRows, fitPlaces, hintAlts, fitHints, wholeWords } from '../place.js';
import { COST_WORDS, RITUAL_WAIT, dmgWord, turnState, costOpen, costSign, spellLack, spellGist, actN, itemVerb, actHint, tile, tileOf, tileEl, tilePay, payMarks, isAuto, autoMark, marksOf, raceSign } from '../tile.js';
export { COST_WORDS, dmgWord, costOpen, costSign, spellLack, spellGist, isAuto, autoMark } from '../tile.js';
const dd = (d) => dice(d);
export const AB_SAVE = { str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' };
export const BASIC_TEXT = {
    dodge: 'До начала вашего следующего хода атаки по вам совершаются с помехой, если вы видите атакующего, а спасброски Ловкости вы делаете с преимуществом. Пропадает, если вы стали недееспособны или ваша скорость стала 0.',
    dash: 'В этот ход вы можете пройти ещё столько же, сколько ваша скорость сейчас (с учётом прибавок и штрафов к ней).',
    disengage: 'До конца хода ваше перемещение не провоцирует атак по возможности. Само действие не двигает вас: двигаетесь вы своей скоростью.',
    help: 'Союзник получает преимущество: на следующую проверку в деле, где вы помогаете (до начала вашего следующего хода), или на первую атаку по существу в 5 футах от вас.',
    hide: 'Попробовать спрятаться: проверка Ловкости (Скрытность). Спрятаться можно, только если вас не видят ясно: за укрытием или в тени. Мастер сверяет итог с пассивной Внимательностью врагов. Атака или громкий звук выдаёт, где вы.',
    ready: 'Назовите, что должно случиться и что вы тогда сделаете (или на сколько сдвинетесь). Когда это случится, вы делаете это реакцией до начала своего следующего хода; можно и пропустить. Подготовить заклинание можно, если оно творится за действие: оно держится концентрацией, ячейка тратится сразу, а если концентрация сорвалась, заклинание пропало.',
    search: 'Поискать что-то: проверка Мудрости (Восприятие) или Интеллекта (Анализ).',
    'use-object': 'Взять, достать или применить предмет, если на это нужно действие. Одно простое касание предмета за ход и так бесплатно.',
    escape: 'Вырваться из захвата: проверка Силы (Атлетика) или Ловкости (Акробатика) против Силы (Атлетики) схватившего. При ничьей захват держится.',
    stabilize: 'Помочь существу с 0 хитов, которое без сознания: проверка Мудрости (Медицина) Сл 10. Успех — оно стабилизировано и больше не бросает спасброски от смерти.',
    opportunity: 'Враг, которого вы видите, уходит из вашей досягаемости: вы бьёте его одной рукопашной атакой, пока он не ушёл. Не провоцирует тот, кто совершил Отход, телепортировался или кого переместили без его движения.',
    grapple: 'Вместо одной атаки действия «Атака» схватить существо не больше вас на один размер свободной рукой: ваша Сила (Атлетика) против его Силы (Атлетики) или Ловкости (Акробатики), он выбирает сам. Недееспособное существо схватить удаётся само. Победа — его скорость 0, пока держите; отпустить можно бесплатно. Тащить его с собой можно со скоростью вдвое меньше. Ничья — не вышло.',
    shove: 'Вместо одной атаки действия «Атака» толкнуть существо не больше вас на один размер: ваша Сила (Атлетика) против его Силы (Атлетики) или Ловкости (Акробатики). Недееспособное существо толкнуть удаётся само. Победа — сбить его с ног или оттолкнуть на 5 футов.',
    'cover-half': 'Вы наполовину за преградой: низкая стена, мебель, другое существо. +2 к классу доспеха и спасброскам Ловкости, но только против атак и эффектов с противоположной стороны преграды.',
    'cover-three': 'Вы на три четверти за преградой: бойница, толстый ствол дерева. +5 к классу доспеха и спасброскам Ловкости, но только против атак и эффектов с противоположной стороны преграды.',
};
export function mountFight(pane, ctx) {
    const box = el('div', 'fight ft-new');
    if (formNow(ctx))
        box.classList.add('is-form');
    pane.append(box);
    const main = el('div', 'ft-main');
    main.append(topRow(ctx));
    const down = downRow(ctx);
    if (down) {
        main.append(down);
        box.classList.add('is-down');
    }
    const fr = formRow(ctx);
    if (fr)
        main.append(fr);
    const side = el('div', 'ft-side ft-fields');
    const f = fieldsOf(ctx);
    const bar = slotBar(ctx);
    side.append(...(bar ? [bar] : []), f.action.field, f.pair, ...(f.cls ? [f.cls.field] : []));
    box.append(main, side, footRow(ctx));
    fitFields(side, f, ctx.ui);
    if (ctx.ui.hl)
        box.dataset.hl = ctx.ui.hl;
}
function topRow(ctx) {
    const ts = turnState(ctx);
    const prev = ctx.ui.coins || (ctx.ui.coins = {});
    const row = el('div', 'ft-top3');
    const now = nowTile(ctx);
    if (!ts) {
        const start = btn('ft-start', () => toggleFight(ctx));
        start.append(icon('tab-fight', 'ft-swords'), el('span', 'ft-start-t', 'Начать бой'));
        start.setAttribute('aria-label', 'Начать бой: лист начнёт считать ход');
        let said = now || roundLine(ctx, ts);
        if (!now && !said.textContent) {
            said = btn('tile ft-now is-empty', () => nowSheet(ctx));
            said.append(el('span', 'ft-now-v', 'Ничего не действует'));
        }
        row.append(actsBtn(ctx), start, said);
        return row;
    }
    row.append(actsBtn(ctx), turnCoin(ctx, ts, prev), now || roundLine(ctx, ts));
    return row;
}
function downRow(ctx) {
    var _a, _b;
    if (formNow(ctx) || ((_b = (_a = ctx.sheet.hp) === null || _a === void 0 ? void 0 : _a.cur) !== null && _b !== void 0 ? _b : 1) > 0)
        return null;
    const d = ctx.sheet.death || { ok: 0, fail: 0 };
    const b = btn('ft-down', () => hpSheet(ctx, 'death'));
    const tx = el('span', 'ft-down-tx');
    const [t, sub] = d.dead
        ? ['Герой погиб', 'Ошибка — нажмите «Отменить» на портрете']
        : d.stable
            ? ['0 хитов · вы стабильны', 'Бросать не нужно: очнётесь, когда вылечат, или через 1к4 часа']
            : ['0 хитов · вы без сознания', 'В свой ход только спасбросок от смерти. Нажмите, чтобы бросить'];
    tx.append(el('b', 'ft-down-t', t), el('span', 'ft-down-h', sub));
    b.append(tx, deathPips(d));
    return b;
}
const FIELD_WORDS = { action: 'Действием', bonus: 'Бонусным действием', reaction: 'Реакцией', cls: 'Класс и раса' };
function fieldsOf(ctx) {
    const P = fightPlaces(ctx.hero, ctx.sheet, ctx.rules);
    const item = (r) => {
        var _a;
        if (r.kind === 'atk') {
            const a = r.a;
            const n = a.kind === 'unarmed' ? 'Удар без оружия' : a.n || ((_a = ctx.rules.spells.get(a.with)) === null || _a === void 0 ? void 0 : _a.n) || a.with;
            const ref = a.kind === 'spell' ? `spell:${a.with}` : a.kind === 'weapon' ? `item:${a.with}` : a.kind === 'act' && ctx.rules.acts.get(a.with) ? actRef(ctx, ctx.rules.acts.get(a.with).a) : undefined;
            return { key: r.key, cost: r.cost, rank: r.rank, n, ref, make: () => atkCard(ctx, a) };
        }
        if (r.kind === 'spell')
            return { key: r.key, cost: r.cost, rank: r.rank, n: r.rec.n, ref: `spell:${r.rec.id}`, make: () => moreCard(ctx, { kind: 'spell', rec: r.rec, sp: r.sp, cost: r.cost }) };
        if (r.kind === 'basic')
            return { key: r.key, cost: r.cost, rank: r.rank, n: 'Провоцированная атака', ref: 'basic:opportunity', make: () => oppCard(ctx) };
        return { key: r.key, cost: r.cost, rank: r.rank, n: actN(r.act), g: r.g, ref: actRef(ctx, r.act), make: () => (r.place === 'fight.class' ? clsChip(ctx, r.act) : moreCard(ctx, { kind: 'act', act: r.act, cost: r.cost })) };
    };
    const list = (l) => ({ id: l.id, all: l.all.map(item), items: l.items.map(item), picked: l.picked });
    const acts = P.cls.all.map((r) => r.act);
    const ts = turnState(ctx);
    const prev = ctx.ui.coins || (ctx.ui.coins = {});
    const mk = (k) => costField(ctx, k, list(P[k]), ts, prev);
    const action = mk('action'), bonus = mk('bonus'), reaction = mk('reaction');
    const shared = bonus.items.length <= 1 && reaction.items.length <= 1;
    const pair = el('div', shared ? 'ft-pair is-shared' : 'ft-pair');
    pair.append(bonus.field, reaction.field);
    if (shared) {
        bonus.cols = 1;
        reaction.cols = 1;
    }
    const cls = clsBlock(ctx, list(P.cls), P.pools);
    for (const x of [bonus, reaction]) {
        if (x.items.length)
            continue;
        const there = acts.filter((a) => a.cost === x.kind).map(actN);
        x.empty = there.length ? `${x.kind === 'bonus' ? 'Бонусные' : 'Реакции'} — в умениях ниже` : x.kind === 'bonus' ? 'Бонусных действий нет' : 'Реакций нет';
    }
    return { action, bonus, reaction, pair, shared, cls };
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
    return { id: l.id, field, grid, cols: 2, kind: k, items: l.items, all: l.all, picked: l.picked, empty: k === 'action' ? 'Атак нет: возьмите оружие на «Экипировке».' : 'нет' };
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
    const pool = fld.all.filter((x) => !on.includes(x.key));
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
        const d = x.ref ? descOf(ctx, x.ref) : undefined;
        ctx.drawer.push({
            title: x.n, sub: (d === null || d === void 0 ? void 0 : d.sub) || (isOn ? 'стоит на «Бое»' : 'можно поставить на «Бой»'),
            body: (box) => {
                const look = x.make();
                look.classList.add('ft-pick-look');
                look.inert = true;
                box.append(look);
                if (d === null || d === void 0 ? void 0 : d.text)
                    sayMarked(box, d.text, { self: x.ref });
                else
                    box.append(el('p', 'drawer-foot', 'Подробности — в окне плитки на «Бое»: «Использовать» откроет его.'));
                const row = el('div', 'ft-pick-acts');
                const use = useBtn(() => { ctx.drawer.hide(); x.make().click(); });
                const keep = isOn
                    ? btn('go go-2', () => { ctx.drawer.back(); remove(x.key); })
                    : btn('go go-2', () => { ctx.drawer.back(); pickSheet(ctx, k, undefined, x.key, true); });
                keep.textContent = isOn ? 'Убрать с «Боя»' : 'Сделать избранным';
                row.append(use, keep);
                box.append(row);
            },
        });
    };
    ctx.drawer.show({
        title: `${FIELD_WORDS[k]} на «Бое»`, sub: `на «Бое» ${on.length} из ${fld.all.length}`,
        body: (box) => {
            box.classList.add('ft-pick');
            if (wantIt && fav) {
                const ask = el('div', 'ft-pick-ask');
                ask.append(el('span', '', `Нажмите на плитку в поле: её место займёт «${wantIt.n}».`));
                const no = btn('go go-2', () => pickSheet(ctx, k));
                no.textContent = 'Отмена';
                ask.append(no);
                box.append(ask);
            }
            else if (note)
                box.append(warnNote(note));
            else
                box.append(el('p', 'drawer-foot', `Нажмите на плитку — описание. Удержите и перетащите — поставить на нужное место.${full ? ` Все места заняты: на этом телефоне сюда ${plural(slots, 'помещается', 'помещаются', 'помещается')} ${slots}. Новую плитку положите на ту, которую она заменит.` : ''}`));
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
                    c.append(el('span', 'ft-pick-free', wantIt ? 'сюда' : 'свободно'));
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
            if (fld.picked) {
                const reset = btn('go go-2', () => save(undefined));
                reset.textContent = 'Само: заполнять по порядку';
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
    const by = new Map();
    for (const x of s.slots || [])
        if (x.max > 0)
            by.set(x.lvl, { max: x.max, left: x.left });
    const pact = s.pact;
    if ((pact === null || pact === void 0 ? void 0 : pact.n) > 0 && pact.lvl > 0 && !by.has(pact.lvl))
        by.set(pact.lvl, { max: pact.n, left: pact.left, pact: true });
    if (!by.size)
        return null;
    const bar = btn('tk-slots ft-slotbar', () => slotsSheet(ctx));
    bar.setAttribute('aria-label', `Ячейки заклинаний: ${[...by].map(([l, x]) => `${roman(l)} круг ${x.left} из ${x.max}`).join(', ')}`);
    for (let l = 1; l <= 9; l++) {
        const x = by.get(l);
        const g = el('span', x ? 'tk-slot' : 'tk-slot is-none');
        g.dataset.lvl = String(l);
        if (x === null || x === void 0 ? void 0 : x.pact)
            g.classList.add('is-pact');
        g.append(el('b', '', roman(l)));
        const pips = el('span', 'pips');
        for (let i = 0; i < ((x === null || x === void 0 ? void 0 : x.max) || 0); i++) {
            const p = el('i', 'pip pip-gem rs rs-slot');
            if (i >= ((x === null || x === void 0 ? void 0 : x.left) || 0))
                p.classList.add('is-spent');
            pips.append(p);
        }
        g.append(pips);
        bar.append(g);
    }
    return bar;
}
function clsBlock(ctx, l, pools) {
    const s = ctx.sheet;
    if (!l.all.length)
        return null;
    const field = el('section', 'ft-cls');
    field.dataset.field = 'cls';
    field.dataset.place = l.id;
    const head = el('div', 'ft-cls-h');
    head.append(el('h2', 'ft-cls-t', 'Умения класса и расы'));
    const grid = el('div', 'ft-grid ft-cls-grid');
    const mark = btn('ft-cls-mark', () => pickSheet(ctx, 'cls'));
    mark.setAttribute('aria-label', `${clsTitle(ctx)}. Нажмите — выбрать, что держать на «Бое»`);
    const card = (k, svg) => { const c = el('span', `ft-fan is-${k}`); c.innerHTML = svg || raceGlyph(undefined); return c; };
    mark.append(card('cls', classGlyph(Object.keys(s.levels || {})[0])));
    field.append(mark, head, grid);
    const strip = el('div', 'ft-cls-gs');
    head.after(strip);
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
        strip.replaceChildren(...pools.filter((g) => s.res[g] && shown.some((x) => x.g === g)).map(poolHead));
        strip.hidden = !strip.childElementCount;
        strip.classList.toggle('is-two', strip.childElementCount > 1);
    };
    return { id: l.id, field, grid, cols: 2, kind: 'cls', items: l.items, all: l.all, picked: l.picked, empty: '', top };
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
const atkCost = (ctx, a) => attackCost(ctx.hero, ctx.rules, a);
const held = (ctx, a) => heldWeapon(ctx.hero, a);
const attackList = (ctx) => fightAttacks(ctx.hero, ctx.sheet);
const moreList = (ctx) => fightMore(ctx.sheet, ctx.rules);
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
export const fightTop = (ctx) => ({ help: () => helpSheet(ctx) });
export function fightCoins(ctx, acts = true) {
    const ts = turnState(ctx);
    const gems = el('div', 'ft-gems ft-coins');
    const prev = ctx.ui.coins || (ctx.ui.coins = {});
    for (const k of ['action', 'bonus', 'reaction']) {
        const back = !!ts && !(ts)[k];
        const g = coin(prev, k, back, () => costLight(ctx, g, k), costSign(k), costSign(k));
        g.setAttribute('aria-label', `${COST_WORDS[k]}: ${back ? 'потрачено' : 'есть'}. Нажмите — подсветить, что его тратит`);
        g.setAttribute('aria-pressed', String(ctx.ui.hl === k));
        gems.append(g);
    }
    gems.append(turnCoin(ctx, ts, prev));
    const coins = el('div', 'ft-coinrow');
    coins.append(gems, roundLine(ctx, ts));
    const row = el('div', 'ft-under');
    row.append(acts ? actsBtn(ctx) : el('span', 'ft-under-gap'), coins);
    return row;
}
function costLight(ctx, g, k) {
    ctx.ui.hl = ctx.ui.hl === k ? '' : k;
    const box = (g.closest('.fight'));
    if (!box)
        return;
    if (ctx.ui.hl)
        box.dataset.hl = ctx.ui.hl;
    else
        delete box.dataset.hl;
    for (const c of box.querySelectorAll('.ft-gem[data-gem]')) {
        const gem = (c);
        if (gem.dataset.gem !== 'turn')
            gem.setAttribute('aria-pressed', String(gem.dataset.gem === ctx.ui.hl));
    }
}
function coin(prev, k, back, onTap, front, backFace) {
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
    const g = coin(prev, 'turn', !!ts && !ts.me, () => turnTap(ctx), icon('tab-fight', 'ft-swords'), hourglass());
    g.classList.add('ft-turn-coin');
    if (!ts)
        g.classList.add('is-idle');
    else if (ts.me)
        g.classList.add('is-me');
    g.setAttribute('aria-label', !ts ? 'Ход: бой не идёт' : ts.me ? 'Ваш ход: нажмите, чтобы закончить' : 'Ожидание: нажмите, когда настанет ваш ход');
    return g;
}
function turnTap(ctx) {
    const ts = turnState(ctx);
    if (!ts) {
        turnSheet(ctx);
        return;
    }
    if (ts.me) {
        if (offers(ctx.hero, { t: 'turn-end' }, ctx.rules).list.length) {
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
    var _a;
    const r = ctx.play({ t: 'turn.start' });
    ctx.redraw();
    if (r.no) {
        turnSheet(ctx, r.no.n);
        return;
    }
    const start = offers(ctx.hero, { t: 'turn-start' }, ctx.rules).list.filter((o) => !o.auto);
    const surge = surgeWords(ctx, (_a = r.out) === null || _a === void 0 ? void 0 : _a.surge);
    if (start.length || surge)
        turnSheet(ctx, surge, start.length ? start : undefined);
}
function hourglass() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'ft-glass');
    svg.innerHTML = '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'
        + '<path d="M6 3h12M6 21h12"/><path d="M7.5 3c0 4.5 4.5 6 4.5 9s-4.5 4.5-4.5 9M16.5 3c0 4.5-4.5 6-4.5 9s4.5 4.5 4.5 9"/></g>'
        + '<path fill="currentColor" d="M9.6 19.6c.6-1.9 1.6-2.8 2.4-3.3.8.5 1.8 1.4 2.4 3.3z"/>';
    return svg;
}
export function undoBtn(ctx) {
    const b = btn('ft-ic ft-undo', () => {
        if (!ctx.canUndo) {
            undoSheet(ctx);
            return;
        }
        const name = stepName(ctx, ctx.lastCmd);
        const r = ctx.play({ t: 'undo' });
        ctx.ui.undone = r.no ? '' : name;
        ctx.redraw();
        if (r.no)
            undoSheet(ctx);
    });
    b.setAttribute('aria-label', 'Отменить последнее');
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
    if (!ctx.canUndo)
        b.classList.add('is-quiet');
    return b;
}
function roundLine(ctx, ts) {
    var _a;
    const line = el('p', 'ft-round');
    const undone = ctx.ui.undone;
    ctx.ui.undone = '';
    let text;
    if (undone)
        text = `Отменено: ${undone}`;
    else if (ts)
        text = `${ts.round ? `Раунд ${ts.round}` : 'Бой начался'} · ${ts.me ? 'ваш ход' : 'ожидание'}`;
    else if (((_a = ctx.lastCmd) === null || _a === void 0 ? void 0 : _a.t) === 'fight.end')
        text = 'Бой закончен · ↶ вернёт';
    else
        text = '';
    line.textContent = text;
    if (ts === null || ts === void 0 ? void 0 : ts.me)
        line.classList.add('is-me');
    return line;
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
function turnSheet(ctx, note, after) {
    const ts = turnState(ctx);
    ctx.drawer.show({
        title: ts ? (ts.round ? `Раунд ${ts.round}` : 'Бой начался') : 'Бой',
        sub: ts ? [ts.me ? 'ваш ход' : 'ходят другие', ts.init !== undefined ? `инициатива ${ts.init}` : ''].filter(Boolean).join(' · ') : 'бой не идёт',
        body: (box) => {
            if (note)
                box.append(el('p', 'ft-note', note));
            if ((ts === null || ts === void 0 ? void 0 : ts.me) && after)
                offersBlock(ctx, box, { list: after, title: 'В начале хода можно' }, (n) => turnSheet(ctx, n));
            const go = (label, cmds, after, cls = 'go') => {
                const b = btn(cls, () => {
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
                    turnSheet(ctx, after ? after(last) : '', start.length ? start : undefined);
                });
                b.textContent = label;
                box.append(b);
            };
            if (!ts) {
                const start = btn('go', () => toggleFight(ctx));
                start.textContent = 'Начать бой';
                box.append(start);
                say(box, 'Когда мастер объявит бой, нажмите «Начать бой» здесь или ещё раз «Бой» в нижнем ряду: лист начнёт считать ход, вкладка станет красной. Ещё одно нажатие на «Бой» внизу закончит бой.');
                say(box, 'Кубик инициативы сам не бросается: если бросаете сами, он в левой шторке. В свой ход у вас есть действие, бонусное действие (если умение или заклинание его даёт) и передвижение; реакция одна на раунд и возвращается в начале вашего хода.');
                return;
            }
            if (ts.me) {
                say(box, gemsText(ts));
                const endOffers = offers(ctx.hero, { t: 'turn-end' }, ctx.rules);
                if (endOffers.list.length)
                    offersBlock(ctx, box, { list: endOffers.list, title: 'Перед концом хода можно' }, (n) => turnSheet(ctx, n));
                go('Закончить ход', [{ t: 'turn.end' }], () => 'Ход окончен. Реакция остаётся до начала вашего следующего хода.');
            }
            else {
                say(box, 'Ходят другие. Реакцией можно ответить на чужое действие: например, Щитом, когда по вам попали. Когда очередь дойдёт до вас, нажмите «Мой ход».');
                go('Мой ход', [{ t: 'turn.start' }], (r) => { var _a; return surgeWords(ctx, (_a = r === null || r === void 0 ? void 0 : r.out) === null || _a === void 0 ? void 0 : _a.surge); });
                if (!secondWhy(ctx)) {
                    say(box, `Воровские рефлексы: в первом раунде у вас ещё один ход${ts.init !== undefined ? `, на инициативе ${ts.init - 10}` : ', на инициативе − 10'}. Когда до него дойдёт очередь, нажмите «Второй ход».`);
                    go('Второй ход', [{ t: 'turn.start', second: true }], undefined, 'go go-2');
                }
            }
            if (ts.init === undefined)
                go('Бросить инициативу', [{ t: 'roll.init', ...(ctx.adv ? { adv: ctx.adv } : {}) }], () => initLine(ctx), 'go go-2');
            box.append(el('p', 'drawer-foot', 'Бой закончился — ещё раз нажмите «Бой» внизу.'));
        },
    });
}
function initLine(ctx) {
    const r = [...(ctx.hero.log || [])].reverse().find((x) => x.kind === 'init');
    return r ? `Инициатива ${r.total} (к20: ${d20Text(r)}).` : '';
}
function gemsText(ts) {
    const left = [ts.action && 'действие', ts.bonus && 'бонусное действие', ts.reaction && 'реакция'].filter(Boolean);
    return left.length ? `Ваш ход. Осталось: ${left.join(', ')}.` : 'Действие и бонусное действие потрачены. Если больше ничего не делаете, закончите ход.';
}
function helpSheet(ctx) {
    ctx.drawer.show({
        title: 'Как устроен бой', sub: 'справка',
        body: (box) => {
            const legend = el('div', 'ft-legend');
            for (const [k, w, t] of [['ta', 'Действие', ': одно за ход. Атака, заклинание, Рывок, Уклонение.'], ['tb', 'Бонусное действие', ': одно за ход, только если умение или заклинание его даёт.'], ['tr', 'Реакция', ': одна до начала вашего следующего хода, можно и в чужой ход.']]) {
                const r = el('p', 'drawer-text ft-leg');
                const ws = el('span', 'mk-time mk-desc mk-' + k, w);
                ws.dataset.desc = k === 'tr' ? 'rule:reaction' : 'rule:action';
                ws.setAttribute('role', 'button');
                r.append(ws, t);
                legend.append(r);
            }
            box.append(legend);
            say(box, 'Рамка кнопки того же цвета, что монета: золотая тратит действие, оранжевая бонусное, аметистовая реакцию. Монета переворачивается стороной «потрачено», когда действие потрачено. Тусклая карточка всё равно нажимается: шторка скажет, что сделать.');
            say(box, 'Бой начинается золотой кнопкой «Начать бой» наверху или нажатием на вкладку «Бой» внизу, когда она уже открыта; заканчивается ещё одним нажатием на вкладку. В бою на месте кнопки монета хода: горят мечи — ваш ход, нажмите, когда закончили; песочные часы — ходят другие, нажмите, когда очередь дойдёт до вас. «↶» одним нажатием возвращает последний шаг.');
            say(box, 'Атака: «Бросить атаку», назовите число мастеру. Он скажет «попал» или «мимо»; после попадания лист сам предложит, что можно добавить к урону, и бросит урон одним разом.');
            say(box, 'Цели: «+ враг» добавляет цель одним нажатием, по нажатию на неё можно назвать её по-своему. Выбранная цель светится: атаки и метки (Сглаз, Метка охотника) идут по ней. Упала цель — отметьте это в её шторке, метку можно перенести.');
            say(box, 'Хиты: нажмите, чтобы записать урон или лечение. Лист сам проверит концентрацию и спасброски от смерти и скажет, чем можно ответить.');
            say(box, '«Отменить» возвращает последний шаг. Выпавшее на кубиках не отменяется.');
        },
    });
}
function stepName(ctx, cmd) {
    var _a, _b, _c;
    if (!cmd)
        return 'последний шаг';
    const sp = (id) => { var _a; return (_a = ctx.rules.spells.get(id)) === null || _a === void 0 ? void 0 : _a.n; };
    const act = (id) => { var _a, _b, _c, _d; return ((_a = BASIC_ACTS.find((x) => x.id === id)) === null || _a === void 0 ? void 0 : _a.n) || ((_b = ctx.sheet.acts.find((a) => a.id === id)) === null || _b === void 0 ? void 0 : _b.n) || ((_d = (_c = ctx.rules.acts.get(id)) === null || _c === void 0 ? void 0 : _c.a) === null || _d === void 0 ? void 0 : _d.n) || id; };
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
        case 'roll.death': return 'спасбросок от смерти';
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
function undoSheet(ctx) {
    ctx.drawer.show({
        title: 'Отменить',
        body: (box) => {
            if (!ctx.canUndo) {
                say(box, 'Отменять нечего: с открытия листа шагов не было.');
                return;
            }
            say(box, `Вернуть: ${stepName(ctx, ctx.lastCmd)}. Лист станет таким, каким был до этого шага. Что выпало на кубиках, не отменяется: кубик честный.`);
            const b = btn('go', () => {
                const r = ctx.play({ t: 'undo' });
                ctx.redraw();
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                undoSheet(ctx);
            });
            b.textContent = 'Отменить';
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
const pickedFoe = (ctx) => { var _a; return (_a = foesOf(ctx).pick) === null || _a === void 0 ? void 0 : _a.id; };
function marksOn(ctx, foe) {
    var _a;
    return (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).filter((a) => { var _a; return ((_a = a.opts) === null || _a === void 0 ? void 0 : _a.foe) === foe; }).map((a) => {
        var _a, _b, _c;
        const rec = a.src === 'spell' ? ctx.rules.spells.get(a.id) : (_a = ctx.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a;
        const eff = rec === null || rec === void 0 ? void 0 : rec.eff;
        return { a, n: (rec === null || rec === void 0 ? void 0 : rec.n) || a.id, move: (_b = eff === null || eff === void 0 ? void 0 : eff.foe) === null || _b === void 0 ? void 0 : _b.move, spent: (_c = a.opts) === null || _c === void 0 ? void 0 : _c.spent };
    });
}
const FOES_ON_SCREEN = 3;
function foesRow(ctx) {
    const { foes, pick } = foesOf(ctx);
    const row = el('div', 'ft-foes');
    row.setAttribute('aria-label', 'Цели боя');
    const alive = foes.filter((f) => !f.down);
    const down = foes.filter((f) => f.down);
    const order = [...alive, ...down];
    let shown = order.length > FOES_ON_SCREEN ? order.slice(0, FOES_ON_SCREEN - 1) : order;
    if (pick && !shown.includes(pick))
        shown = [...shown.slice(0, -1), pick];
    if (!foes.length)
        row.append(el('span', 'ft-foes-h', 'Цели боя: по кому бьёте'));
    for (const f of shown)
        row.append(foeChip(ctx, f, f === pick));
    if (shown.length < order.length) {
        const more = btn('ft-foe ft-foe-more', () => allFoesSheet(ctx));
        more.append(el('span', 'ft-foe-n', `ещё ${order.length - shown.length}`), el('span', 'ft-foe-m', 'все ›'));
        row.append(more);
    }
    const add = btn('ft-foe ft-add', () => {
        var _a;
        const r = ctx.play({ t: 'foe.add' });
        if (r.no)
            return;
        ctx.ui.foe = (_a = r.out.foe) === null || _a === void 0 ? void 0 : _a.id;
        ctx.redraw();
    });
    add.append(el('span', 'ft-foe-n', '+ враг'));
    row.append(add);
    return row;
}
function foeChip(ctx, f, on) {
    const marks = marksOn(ctx, f.id);
    const b = btn('ft-foe', () => {
        if (!on && !f.down) {
            ctx.ui.foe = f.id;
            ctx.redraw();
            return;
        }
        foeSheet(ctx, f.id);
    });
    b.dataset.foe = f.id;
    if (on) {
        b.classList.add('is-on');
        b.setAttribute('aria-pressed', 'true');
    }
    if (f.down)
        b.classList.add('is-down');
    b.append(el('span', 'ft-foe-n', f.n));
    const sub = f.down ? (marks.some((m) => m.move) ? 'упал · перенести метку' : 'упал') : marks.map((m) => m.n).join(', ');
    if (sub)
        b.append(el('span', 'ft-foe-m', sub));
    return b;
}
function allFoesSheet(ctx) {
    const { foes } = foesOf(ctx);
    ctx.drawer.show({
        title: 'Цели боя', sub: `${foes.length} ${plural(foes.length, 'цель', 'цели', 'целей')}`,
        body: (box) => {
            say(box, 'Нажмите цель, чтобы бить по ней. Ещё раз — её шторка: имя, «упала», перенос метки.');
            const list = el('div', 'ft-foe-list');
            for (const f of foes)
                list.append(foeChip(ctx, f, f.id === ctx.ui.foe));
            box.append(list);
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
                            const b = btn('ft-chip', () => {
                                var _a, _b, _c, _d;
                                const r = ctx.play({ t: 'mark.move', id: m.a.id, foe: o.id });
                                if (r.no) {
                                    again(r.no.n);
                                    return;
                                }
                                const nf = o.id === 'new' ? ((_b = (_a = r.out) === null || _a === void 0 ? void 0 : _a.foe) === null || _b === void 0 ? void 0 : _b.id) || ((_d = (((_c = ctx.hero.state) === null || _c === void 0 ? void 0 : _c.foes) || []).slice(-1)[0]) === null || _d === void 0 ? void 0 : _d.id) : o.id;
                                if (nf)
                                    ctx.ui.foe = nf;
                                again(`«${m.n}» перенесено.`);
                            });
                            b.textContent = `на ${o.n}`;
                            to.append(b);
                        }
                        box.append(to);
                    }
                }
            }
            const name = el('label', 'ft-name');
            name.append(el('span', 'tk-field-n', 'Имя цели'));
            const inp = (el('input', 'ft-input'));
            inp.value = f.n;
            inp.maxLength = 40;
            inp.enterKeyHint = 'done';
            const save = btn('ft-chip', () => {
                const v = inp.value.trim();
                if (!v || v === f.n)
                    return;
                const r = ctx.play({ t: 'foe.name', foe: f.id, n: v });
                again(r.no ? r.no.n : 'Имя записано.');
            });
            save.textContent = 'Назвать';
            name.append(inp, save);
            box.append(name);
            const down = btn('go', () => {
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
            const off = btn('go go-2', () => {
                const r = ctx.play({ t: 'foe.off', foe: f.id });
                if (r.no) {
                    again(r.no.n);
                    return;
                }
                ctx.redraw();
                ctx.drawer.hide();
            });
            off.textContent = 'Ушла из боя';
            box.append(off);
        },
    });
}
export function vitRow(ctx) {
    const row = el('div', 'row ft-vit');
    row.append(hpTile(ctx), acTile(ctx), nowTile(ctx) || el('span', 'ft-now-gap'));
    return row;
}
function hpTile(ctx) {
    const s = ctx.sheet;
    const form = formNow(ctx);
    const hp = form ? form.hp : s.hp;
    const hpT = btn('tile ft-hp', () => hpSheet(ctx, hp.cur > 0 ? 'hurt' : 'death'));
    hpT.append(el('i', 'ft-heart'), el('span', 'tile-l', form ? 'Хиты зверя' : 'Хиты'));
    const v = el('span', 'tile-v');
    v.append(el('b', '', `${hp.cur}`), el('small', '', `/ ${hp.max}`));
    if (hp.temp)
        v.append(el('small', 'ft-temp', `+${hp.temp}`));
    hpT.append(v);
    if (hp.cur > 0) {
        const bar = el('div', 'hp-bar');
        const fill = el('div', 'hp-fill');
        fill.style.width = `${Math.max(0, Math.min(1, hp.cur / hp.max)) * 100}%`;
        bar.append(fill);
        hpT.append(bar, el('span', 'ft-hp-h', form ? `свои ${s.hp.cur} / ${s.hp.max}` : 'ранили · вылечили'));
    }
    else {
        hpT.classList.add('is-zero');
        hpT.append(deathPips(s.death), el('span', 'ft-hp-h', 'спасбросок от смерти'));
    }
    return hpT;
}
function acTile(ctx) {
    const s = ctx.sheet;
    const form = formNow(ctx);
    const acV = form ? form.ac : s.ac;
    const ac = btn('tile ft-ac', () => acSheet(ctx));
    ac.append(el('span', 'tile-l', 'Класс доспеха'));
    const av = el('span', 'tile-v');
    av.append(el('b', '', `${acV}`));
    ac.append(av);
    return ac;
}
function deathPips(d) {
    const p = el('span', 'ft-death');
    for (let i = 0; i < 3; i++) {
        const x = el('i', 'ft-dp ft-dp-ok');
        if (i < ((d === null || d === void 0 ? void 0 : d.ok) || 0))
            x.classList.add('is-on');
        p.append(x);
    }
    p.append(el('span', 'ft-death-gap'));
    for (let i = 0; i < 3; i++) {
        const x = el('i', 'ft-dp ft-dp-fail');
        if (i < ((d === null || d === void 0 ? void 0 : d.fail) || 0))
            x.classList.add('is-on');
        p.append(x);
    }
    return p;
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
        return ((_e = BASIC_ACTS.find((x) => x.id === a.id)) === null || _e === void 0 ? void 0 : _e.n) || a.id;
    return ((_f = ctx.sheet.acts.find((x) => x.id === a.id)) === null || _f === void 0 ? void 0 : _f.n) || ((_h = (_g = ctx.rules.acts.get(a.id)) === null || _g === void 0 ? void 0 : _g.a) === null || _h === void 0 ? void 0 : _h.n) || a.id;
}
function concRings() {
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
function nowTile(ctx) {
    const st = ctx.hero.state || {};
    const acts = st.act || [];
    const conds = (st.cond || []).map((c) => CONDITIONS[(c.id)]).filter(Boolean);
    const names = [...(st.conc ? [concName(ctx)] : []), ...acts.filter((a) => !a.conc).map((a) => actName(ctx, a)), ...conds];
    if (!names.length)
        return null;
    const b = btn('tile ft-now', () => nowSheet(ctx));
    if (st.conc) {
        b.classList.add('is-conc');
        b.append(concRings(), el('span', 'ft-now-v', soft(`Держу: ${names[0]}`)));
    }
    else {
        b.append(el('span', 'tile-l', 'Действует'), el('span', 'ft-now-v', soft(names[0])));
    }
    if (names.length > 1)
        b.append(el('span', 'ft-now-h', `+${names.length - 1}`));
    if (conds.length)
        b.classList.add('is-cond');
    return b;
}
function concStarts(ctx, cmd) {
    var _a, _b, _c, _d, _e;
    if (cmd.t === 'cast' && !cmd.held) {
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
export function concAsk(ctx, out, cmd, go, _back) {
    const st = ctx.hero.state || {};
    const nw = st.conc ? concStarts(ctx, cmd) : '';
    if (!nw)
        return false;
    const old = concName(ctx);
    const rec = cmd.t === 'cast' ? ctx.rules.spells.get(cmd.spell) : null;
    const long = !!rec && !rec.conc && longStart(ctx, cmd);
    const same = old === nw;
    const row = (n, h, cls) => {
        const r = el('div', `ft-conc-row ${cls}`);
        const t = el('div', 'ft-conc-t');
        t.append(el('b', '', n), el('span', '', h));
        r.append(concRings(), t);
        return r;
    };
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
export function notice(from, o) {
    var _a, _b, _c;
    const host = (((_a = from.closest('.app-notice')) === null || _a === void 0 ? void 0 : _a.parentElement)
        || ((_b = from.closest('.drawer-layer, .side-layer, .r2-layer')) === null || _b === void 0 ? void 0 : _b.parentElement)
        || ((_c = document.querySelector('.drawer-layer')) === null || _c === void 0 ? void 0 : _c.parentElement) || document.body);
    const open = (host.querySelector(':scope > .app-notice:not(.is-off) > .app-notice-card'));
    if (open === null || open === void 0 ? void 0 : open.step) {
        open.step(o);
        return open;
    }
    const layer = el('div', 'app-notice');
    const card = (el('div', 'app-notice-card'));
    card.setAttribute('role', 'alertdialog');
    let gone = false;
    card.close = (then = () => { }) => {
        if (!gone) {
            gone = true;
            layer.classList.remove('is-on');
            layer.classList.add('is-off');
            setTimeout(() => layer.remove(), 280);
        }
        then();
    };
    let stepped = 0;
    card.run = (fn) => {
        const was = stepped;
        fn();
        if (stepped === was)
            card.close();
    };
    card.step = (s) => {
        var _a, _b;
        const h0 = stepped ? card.offsetHeight : 0;
        stepped++;
        const inner = el('div', 'app-notice-in');
        inner.append(el('b', 'app-notice-q', s.title), s.body);
        if (s.yes) {
            const yes = btn('go', () => card.run(s.onYes || (() => { })));
            yes.textContent = s.yes;
            inner.append(yes);
        }
        const no = btn('go go-2', () => card.close(s.onNo));
        no.textContent = s.no || 'Отмена';
        inner.append(no);
        card.replaceChildren(inner);
        if (h0) {
            const h1 = card.offsetHeight;
            (_a = card.animate) === null || _a === void 0 ? void 0 : _a.call(card, [{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 220, easing: 'cubic-bezier(.3, 1.2, .5, 1)' });
            (_b = inner.animate) === null || _b === void 0 ? void 0 : _b.call(inner, [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'ease-out' });
            placeAsk(layer, card);
        }
    };
    card.step(o);
    layer.append(card);
    layer.addEventListener('pointerdown', (e) => {
        if (e.target !== layer)
            return;
        card.classList.remove('is-nudge');
        void card.offsetWidth;
        card.classList.add('is-nudge');
    });
    layer.addEventListener('click', (e) => {
        if (e.target instanceof Element && e.target.closest('[data-desc], [data-tip]'))
            card.close();
    });
    host.append(layer);
    placeAsk(layer, card);
    requestAnimationFrame(() => layer.classList.add('is-on'));
    return card;
}
function nowSheet(ctx, note) {
    const st = ctx.hero.state || {};
    const again = (n) => { ctx.redraw(); nowSheet(ctx, n); };
    ctx.drawer.show({
        title: 'Действует сейчас',
        body: (box) => {
            var _a, _b, _c, _d, _e, _f, _g;
            if (note)
                box.append(el('p', 'ft-note', note));
            const acts = st.act || [];
            if (!acts.length && !(st.cond || []).length)
                say(box, 'Сейчас на вас ничего не действует. Заклинания с длительностью и состояния появятся здесь.');
            if (st.conc)
                say(box, 'Концентрация: одно заклинание за раз. Получили урон — лист сам бросит спасбросок Телосложения (Сл 10 или половина урона, если больше). Новое заклинание с концентрацией сменит старое: лист сначала спросит.');
            for (const a of acts) {
                const card = el('div', 'ft-act');
                const foe = ((_a = a.opts) === null || _a === void 0 ? void 0 : _a.foe) ? (_b = (st.foes || []).find((f) => f.id === a.opts.foe)) === null || _b === void 0 ? void 0 : _b.n : '';
                const t = el('div', 'ft-act-t');
                const wayN = a.src === 'other' && ((_c = a.opts) === null || _c === void 0 ? void 0 : _c.way) && a.spell ? (_e = (_d = onMeEff(ctx.rules.spells.get(a.spell)).pick) === null || _d === void 0 ? void 0 : _d.find((w) => w.id === a.opts.way)) === null || _e === void 0 ? void 0 : _e.n : '';
                const other = a.src === 'other' ? [wayN ? `выбрано: ${wayN}` : '', a.by ? `наложил ${a.by}` : 'наложил другой', a.held ? 'концентрацию держит он' : ''] : [];
                t.append(descLink(ctx, actName(ctx, a), actRef(ctx, a)), el('span', '', [...other, a.conc ? 'концентрация' : '', a.left ? leftWords(a.left) : '', foe ? `на цели «${foe}»` : ''].filter(Boolean).join(' · ')));
                if (a.src === 'other' && (a.spell || a.gift)) {
                    const what = a.spell ? onMeNote(ctx.rules.spells.get(a.spell)) : (_f = (GIFTS)[a.gift]) === null || _f === void 0 ? void 0 : _f.note;
                    if (what)
                        t.append(el('small', 'ft-other-what', what));
                }
                const end = btn('ft-chip', () => {
                    const r = ctx.play(a.conc ? { t: 'conc.drop' } : { t: 'act.end', id: a.id });
                    again(r.no ? r.no.n : `«${actName(ctx, a)}» закончилось.`);
                });
                end.textContent = a.conc ? 'Прекратить' : 'Закончить';
                card.append(t, end);
                if (a.conc && ((_g = st.conc) === null || _g === void 0 ? void 0 : _g.id) === a.id) {
                    const ask = btn('ft-chip', () => {
                        let first;
                        const say1 = (r) => {
                            var _a, _b, _c;
                            if (r.cancelled) {
                                again('');
                                return;
                            }
                            if (r.no) {
                                again(r.no.n);
                                return;
                            }
                            if ((_a = r.out) === null || _a === void 0 ? void 0 : _a.conc)
                                first = r;
                            const c = first.out.conc;
                            const e = logOf(ctx, c.roll);
                            again((e ? e.ok : c.ok) ? `Концентрация удержана (спасбросок ${(_b = e === null || e === void 0 ? void 0 : e.total) !== null && _b !== void 0 ? _b : ''}, нужно ${c.dc}).` : `Концентрация прервана (спасбросок ${(_c = e === null || e === void 0 ? void 0 : e.total) !== null && _c !== void 0 ? _c : ''}, нужно ${c.dc}).`);
                        };
                        say1(ctx.play({ t: 'conc.check' }, say1));
                    });
                    ask.textContent = 'Мастер просит спасбросок';
                    card.append(ask);
                }
                box.append(card);
                const zrec = a.src === 'spell' ? ctx.rules.spells.get(a.id) : undefined;
                if (zrec === null || zrec === void 0 ? void 0 : zrec.zone)
                    box.append(zoneRow(ctx, zrec, again));
            }
            for (const c of st.cond || []) {
                const card = el('div', 'ft-act');
                const t = el('div', 'ft-act-t');
                t.append(descLink(ctx, CONDITIONS[(c.id)] || c.id, 'cond:' + c.id), el('span', '', 'состояние'));
                card.append(t);
                if (c.id === 'prone') {
                    const up = btn('ft-chip', () => {
                        var _a;
                        const r = ctx.play({ t: 'stand' });
                        again(r.no ? r.no.n : `Вы встали: ушло ${(_a = r.out.move) !== null && _a !== void 0 ? _a : 'полскорости'} футов передвижения.`);
                    });
                    up.textContent = 'Встать';
                    card.append(up);
                }
                if (c.src !== 'zero') {
                    const off = btn('ft-chip', () => {
                        const r = ctx.play({ t: 'cond.off', id: c.id });
                        again(r.no ? r.no.n : 'Снято.');
                    });
                    off.textContent = 'Снять';
                    card.append(off);
                }
                box.append(card);
            }
            const add = btn('go go-2', () => othersSheet(ctx, () => nowSheet(ctx)));
            add.textContent = 'На меня наложили…';
            const all = btn('go go-2', () => ctx.go('char'));
            all.textContent = 'Все состояния — на «Персонаже»';
            box.append(add, all);
            tipRow(ctx, box, ['conc']);
        },
    });
}
function zoneRow(ctx, rec, again) {
    const z = el('div', 'ft-zone');
    z.append(el('span', '', 'Кто-то вошёл в область или начал в ней ход'));
    const hit = (save) => {
        const r = ctx.play({ t: 'zone.hit', id: rec.id, ...(save ? { save } : {}) });
        if (r.no) {
            again(r.no.n);
            return;
        }
        const o = r.out.zone;
        again(`${rec.n}: урон ${o.total}${o.saved ? ' (спасся)' : ''}.${rollsLine(ctx, r)}`);
    };
    const row = el('div', 'ft-types');
    if (rec.save) {
        const fail = btn('ft-chip ft-chip-go', () => hit('fail'));
        fail.textContent = 'Провалил спасбросок';
        const ok = btn('ft-chip', () => hit('ok'));
        ok.textContent = 'Спасся';
        row.append(fail, ok);
    }
    else {
        const b = btn('ft-chip ft-chip-go', () => hit());
        b.textContent = 'Урон';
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
        title: 'На меня наложили', sub: 'эффект от другого',
        body: (box) => {
            var _a;
            const wrap = el('div', 'ft-acts ft-onme-t');
            const find = (el('input', 'ft-input ft-find'));
            find.placeholder = `Найти среди ${total}: название или класс`;
            find.setAttribute('aria-label', 'Найти, что на вас наложили');
            const area = el('div', 'ft-onme-area');
            const tile = (r, k, short) => {
                const card = el('div', 'ft-bact');
                card.dataset.onme = r.id;
                card.dataset.kind = k || 'other';
                const head = btn('ft-bact-h', () => { if (held) {
                    held = false;
                    return;
                } onMeDetail(ctx, r, back); });
                head.addEventListener('pointerdown', () => { held = false; });
                holdToPin(head, () => { held = true; pinToggle(r.id); });
                const t = el('span', 'ft-bact-t');
                t.append(el('b', 'ft-bact-n', r.n));
                if (short)
                    t.append(el('span', '', ONME_SHORT[r.id] || (r.g ? giftShort(r.g) : onMeTagShort(r.sp))));
                const g = ONME_GROUPS.find((x) => x.k === k);
                head.append(lineIcon(ONME_ICON[r.id] || (g === null || g === void 0 ? void 0 : g.ic) || 'act-on-me', 'ft-bact-ic'), t);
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
                card.append(head);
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
                sec.style.setProperty('--n', String(Math.min(3, ids.length)));
                const h = el('div', 'ft-bgroup-h');
                h.append(el('span', '', g.n));
                const tiles = el('div', 'ft-btiles');
                for (const id of ids) {
                    const r = onMeRec(ctx, id);
                    if (r)
                        tiles.append(tile(r, g.k, short));
                }
                sec.append(h, tiles);
                return sec;
            };
            const fit = (grid) => fitLabels(grid, '.ft-bact-t b', '--bt-fit', (n) => {
                const h = (n.closest('.ft-bact-h'));
                const cs = getComputedStyle(h);
                return h.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
            });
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
                }
                else {
                    area.append(el('p', 'ft-onme-hint', hintText || (pins.length
                        ? 'Здесь ваши закреплённые (с булавкой) и частое. Удержите плитку — закрепить или открепить.'
                        : 'Здесь самое частое. Нужное найдите поиском; удержите плитку — закрепится здесь.')));
                    const lay = onMeLayout(pins.map((id) => { const r = onMeRec(ctx, id); return { id, k: r ? onMeGroup(r.g ? { id, ...r.g } : r.sp, !!r.g) : '' }; }));
                    for (const x of lay)
                        grid.append(group(x.g, x.ids, false));
                    area.append(grid);
                }
                fit(grid);
            };
            find.addEventListener('input', draw);
            wrap.append(find, area);
            box.append(wrap);
            draw();
        },
    });
}
function giftShort(g) {
    if (g.go)
        return g.go === 'temp' ? 'врем. хиты' : 'лечение';
    return String(g.who).split(' ')[0];
}
function onMeTagShort(sp) {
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
        title: r.n, sub: g ? g.who : onMeTags(sp),
        body: (box) => {
            var _a, _b;
            const wrap = el('div', 'ft-acts is-detail ft-onme-d');
            const k = onMeGroup(g ? { id: r.id, ...g } : sp, !!g);
            const top = el('div', 'ft-bact-top');
            top.append(lineIcon(ONME_ICON[r.id] || ((_a = ONME_GROUPS.find((x) => x.k === k)) === null || _a === void 0 ? void 0 : _a.ic) || 'act-on-me', 'ft-bact-ic'), el('p', 'drawer-text', g ? g.note : onMeNote(sp)));
            wrap.append(top);
            if (onMeActive(ctx, r.id))
                wrap.append(el('p', 'ft-note', 'Уже действует. Наложили снова — новое заменит прежнее.'));
            const byLab = el('label', 'ft-num ft-text');
            byLab.append(el('span', 'tk-field-n', 'Кто наложил (по желанию)'));
            const by = (el('input', 'ft-input'));
            by.maxLength = 40;
            by.placeholder = 'Жрец, паладин…';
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
                    const b = btn('ft-chip', () => send({ gift: r.id, die: d }));
                    b.textContent = `${g.sign === -1 ? '−' : ''}к${d}`;
                    row.append(b);
                }
            else if (g && g.nums)
                for (const v of g.nums) {
                    const b = btn('ft-chip', () => send({ gift: r.id, num: v }));
                    b.textContent = `${g.sign === -1 ? '−' : '+'}${v}`;
                    row.append(b);
                }
            const go = g ? g.go : (_b = sp.on) === null || _b === void 0 ? void 0 : _b.go;
            if (go === 'cure') {
                const b = btn('go', () => nowSheet(ctx, sp.on.note));
                b.textContent = 'Открыть «Действует»';
                wrap.append(out, b);
            }
            else if (go) {
                const temp = go === 'temp';
                const b = btn('go', () => hpSheet(ctx, temp ? 'temp' : 'heal', { note: `${r.n}: ${g ? g.note : sp.on.note}` }));
                b.textContent = temp ? 'Вписать временные хиты' : 'Вписать лечение';
                wrap.append(out, b);
            }
            else {
                if (row.children.length) {
                    wrap.append(byLab, el('span', 'tk-field-n', g.dice ? 'Какая кость?' : 'Какое число?'), row, out);
                }
                else {
                    const b = btn('go', () => send(g ? { gift: r.id } : { spell: r.id }));
                    b.textContent = 'Наложено на меня';
                    wrap.append(byLab, out, b);
                }
            }
            box.append(wrap);
        },
    });
}
const leftWords = (t) => (SPAN_WORDS[t] ? SPAN_WORDS[t] : `осталось ${span(t)}`);
export function d20Text(r) {
    const used = r.dice.filter((d) => !d.off).map((d) => d.v);
    const off = r.dice.filter((d) => d.off).map((d) => d.v);
    return `${used.join(', ')}${off.length ? ` (${off.join(', ')} не в счёт)` : ''}`;
}
export const logOf = (ctx, id) => (ctx.hero.log || []).find((x) => x.id === id);
export function hpSheet(ctx, mode, st = {}) {
    const s = ctx.sheet;
    const hp = s.hp;
    ctx.drawer.show({
        title: 'Хиты', sub: `${hp.cur} из ${hp.max}${hp.temp ? `, временные ${hp.temp}` : ''}`,
        body: (box) => {
            const seg = el('div', 'row mode ft-seg');
            seg.setAttribute('role', 'tablist');
            const modes = [['hurt', 'Ранили'], ['heal', 'Вылечили'], ['temp', 'Временные']];
            if (hp.cur <= 0)
                modes.unshift(['death', 'При смерти']);
            seg.style.gridTemplateColumns = `repeat(${modes.length}, 1fr)`;
            for (const [k, n] of modes) {
                const b = btn('mode-b', () => hpSheet(ctx, (k)));
                b.textContent = n;
                b.setAttribute('role', 'tab');
                b.setAttribute('aria-selected', String(mode === k));
                if (mode === k)
                    b.classList.add('is-on');
                seg.append(b);
            }
            box.append(seg);
            if (st.note) {
                const p = el('p', 'ft-note');
                defenseInto(ctx, p, st.note);
                box.append(p);
            }
            if (st.surge)
                box.append(surgeAsk(ctx));
            if (st.after) {
                const list = st.after.list.filter((o) => o.can);
                if (list.length)
                    offersBlock(ctx, box, { ...st.after, list }, (n) => hpSheet(ctx, mode, { note: n }));
            }
            const stack = el('div', 'hp-stack');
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
export function numField(label) {
    const lab = el('label', 'ft-num');
    lab.append(el('span', 'tk-field-n', label));
    const inp = (el('input', 'ft-input ft-input-n'));
    inp.type = 'number';
    inp.inputMode = 'numeric';
    inp.min = '0';
    inp.max = '999';
    inp.enterKeyHint = 'done';
    lab.append(inp);
    return { lab, inp };
}
export function defenseWords(sheet, what, when) {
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
        return `${NAME.imm} к виду «${word}»${from('imm')}: ${when === 'after' ? 'урона нет' : HOW.imm}.`;
    if (list.includes('both') || (list.includes('res') && list.includes('vuln')))
        return `Сопротивление и уязвимость к виду «${word}» гасят друг друга: урон как есть.`;
    if (list.includes('res'))
        return `${NAME.res} к виду «${word}»${from('res')}: ${when === 'after' ? 'урон уменьшен вдвое' : HOW.res}.`;
    if (list.includes('vuln'))
        return `${NAME.vuln} к виду «${word}»${from('vuln')}: ${when === 'after' ? 'урон удвоен' : HOW.vuln}.`;
    return `К виду «${word}» особой защиты нет: урон как есть.`;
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
function hurtPart(ctx, box, done) {
    var _a;
    const hit = offers(ctx.hero, { t: 'hit' }, ctx.rules);
    const rawOf = (id) => { var _a; return (_a = ctx.rules.acts.get(id)) === null || _a === void 0 ? void 0 : _a.a; };
    const dodgeAct = ctx.sheet.acts.find((a) => { var _a; return a.ok !== false && ((_a = rawOf(a.id)) === null || _a === void 0 ? void 0 : _a.hook) === 'half-dmg'; });
    const halfSave = ctx.sheet.acts.some((a) => { var _a; return a.ok !== false && ([]).concat((_a = rawOf(a.id)) === null || _a === void 0 ? void 0 : _a.when).includes('half-save'); });
    hit.list = hit.list.filter((o) => { var _a; return o.can && ((_a = rawOf(o.id)) === null || _a === void 0 ? void 0 : _a.hook) !== 'half-dmg'; });
    if (hit.list.length && !done) {
        const sec = el('div', 'ft-before');
        sec.append(el('h3', 'ft-h3', 'По вам попали? До урона можно ответить'));
        offersBlock(ctx, sec, { list: hit.list }, (n) => hpSheet(ctx, 'hurt', { note: n }), true);
        box.append(sec);
    }
    const { lab, inp } = numField('Сколько урона');
    box.append(lab);
    box.append(el('h3', 'ft-h3', 'Вид урона'));
    const types = el('div', 'ft-types');
    let type;
    const defNote = el('p', 'drawer-text ft-def');
    const showDef = () => defenseInto(ctx, defNote, type ? defenseWords(ctx.sheet, type, 'before') : 'Вид урона важен для сопротивлений: не помните — не выбирайте.');
    for (const [k, n] of Object.entries(DAMAGE)) {
        const b = btn('ft-chip', () => {
            type = type === k ? undefined : k;
            for (const x of types.children)
                x.classList.toggle('is-on', (x).dataset.t === type);
            showDef();
        });
        b.dataset.t = k;
        b.dataset.dmg = k;
        const def = ['imm', 'res', 'vuln'].find((x) => { var _a, _b; return (_b = (_a = ctx.sheet.defense) === null || _a === void 0 ? void 0 : _a[x]) === null || _b === void 0 ? void 0 : _b.includes(k); });
        if (def)
            b.dataset.def = def;
        b.textContent = n;
        dmgMark(b, k);
        types.append(b);
    }
    box.append(types);
    showDef();
    box.append(defNote);
    let dex;
    let dodge = false;
    const dexChips = [];
    let dodgeChip;
    const mark = () => {
        for (const x of dexChips)
            x.classList.toggle('is-on', x.dataset.dex === dex);
        dodgeChip === null || dodgeChip === void 0 ? void 0 : dodgeChip.classList.toggle('is-on', dodge);
    };
    if (halfSave) {
        const ask = btn('ft-chip ft-half', () => {
            const open = row.hidden;
            row.hidden = !open;
            ask.classList.toggle('is-on', open);
            ask.setAttribute('aria-expanded', String(open));
            if (!open) {
                dex = undefined;
                mark();
            }
        });
        ask.textContent = 'Урон от эффекта со спасброском Ловкости «на половину»';
        ask.setAttribute('aria-expanded', 'false');
        const row = el('div', 'ft-types');
        row.hidden = true;
        for (const [k, n] of [['ok', 'Спасбросок удался'], ['fail', 'Спасбросок провален']]) {
            const b = btn('ft-chip', () => { dex = dex === k ? undefined : (k); if (dex)
                dodge = false; mark(); });
            b.dataset.dex = k;
            b.textContent = n;
            dexChips.push(b);
            row.append(b);
        }
        box.append(ask, row);
        const hint = el('p', 'drawer-text');
        hint.textContent = 'Впишите полный урон, который назвал мастер: Увёртливость сама оставит половину или ноль.';
        row.append(hint);
    }
    if (dodgeAct) {
        dodgeChip = btn('ft-chip ft-dodge', () => { dodge = !dodge; if (dodge)
            dex = undefined; mark(); });
        dodgeChip.textContent = `${((_a = rawOf(dodgeAct.id)) === null || _a === void 0 ? void 0 : _a.n) || 'Невероятное уклонение'}: урон атаки вдвое, тратит реакцию`;
        box.append(dodgeChip);
    }
    const out = el('p', 'ft-note');
    const send = (extra = {}) => {
        const n = Number(inp.value);
        if (!Number.isInteger(n) || n <= 0) {
            out.textContent = 'Впишите, сколько урона назвал мастер.';
            inp.focus();
            return;
        }
        const cmd = { t: 'hp.damage', n, ...(type ? { type } : {}), ...(dex ? { dex } : {}), ...(dodge ? { dodge: true } : {}), ...extra };
        let first;
        let closed = false;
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
        });
        if (r.no) {
            if (r.no.need) {
                askNeed(ctx, out, r.no, cmd, (c2) => send({ ...extra, [r.no.need.field]: c2[r.no.need.field] }));
                return;
            }
            out.textContent = r.no.n;
            return;
        }
        first = r;
        ctx.redraw();
        shown(r);
        function shown(r) {
            var _a, _b, _c, _d, _e, _f;
            const sh = ctx.sheet;
            const parts = [`Получено ${(_a = r.out.taken) !== null && _a !== void 0 ? _a : n}.`];
            if (dodge)
                parts.push('Уклонение: урон вдвое.');
            else if (dex) {
                if (((_b = r.out.taken) !== null && _b !== void 0 ? _b : n) === 0)
                    parts.push('Спасбросок удался: урона нет.');
            }
            else if (r.out.def)
                parts.push(defenseWords(ctx.sheet, r.out.def, 'after'));
            else if (((_c = r.out.taken) !== null && _c !== void 0 ? _c : n) < n)
                parts.push('Часть урона поглотили временные хиты.');
            const plain = parts.length === 1;
            const ce = r.out.conc ? logOf(ctx, r.out.conc.roll) : null;
            if (r.out.conc)
                parts.push((ce ? ce.ok : r.out.conc.ok) ? `Концентрация удержана (спасбросок ${(_d = ce === null || ce === void 0 ? void 0 : ce.total) !== null && _d !== void 0 ? _d : ''}, нужно ${r.out.conc.dc}).` : `Концентрация прервана (спасбросок ${(_e = ce === null || ce === void 0 ? void 0 : ce.total) !== null && _e !== void 0 ? _e : ''}, нужно ${r.out.conc.dc}).`);
            const after = offers(ctx.hero, { t: 'damage', n: (_f = r.out.taken) !== null && _f !== void 0 ? _f : n, ...(type ? { type } : {}) }, ctx.rules);
            if (sh.hp.cur <= 0)
                after.list.push(...offers(ctx.hero, { t: 'zero' }, ctx.rules).list.filter((o) => !o.auto));
            if (plain && sh.hp.cur > 0 && !after.list.some((o) => o.can)) {
                closed = true;
                ctx.drawer.hide();
                return;
            }
            hpSheet(ctx, sh.hp.cur > 0 ? 'hurt' : 'death', { note: parts.join(' '), after: after.list.length ? { list: after.list, title: 'Можно ответить сейчас' } : undefined });
        }
    };
    tipRow(ctx, box, ['res', 'temp', 'conc', 'zero']);
    const go = btn('go', () => send());
    go.textContent = 'Записать урон';
    const stick = el('div', 'ft-sticky');
    stick.append(go, out);
    box.append(stick);
}
function numPart(ctx, box, mode) {
    const { lab, inp } = numField(mode === 'heal' ? 'Сколько вылечили' : 'Сколько временных хитов');
    box.append(lab);
    const out = el('p', 'ft-note');
    const care = selfCare(ctx.hero, mode, ctx.rules);
    if (care.length) {
        box.append(el('h3', 'ft-h3', mode === 'heal' ? 'Или вылечите себя сами' : 'Или дайте их себе сами'));
        careBlock(ctx, box, care, mode, out);
    }
    if (mode === 'temp')
        box.append(el('p', 'hp-rule', 'Временные хиты тратятся первыми и не складываются: остаётся больший запас.'));
    const free = el('div', 'hp-free');
    free.append(hpArt(mode));
    box.append(free);
    const go = btn('go', () => {
        var _a;
        const n = Number(inp.value);
        if (!Number.isInteger(n) || n <= 0) {
            out.textContent = 'Впишите число.';
            inp.focus();
            return;
        }
        const r = ctx.play({ t: mode === 'heal' ? 'hp.heal' : 'hp.temp', n });
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        hpSheet(ctx, mode, { note: mode === 'heal' ? `Вылечено ${(_a = r.out.healed) !== null && _a !== void 0 ? _a : n}. Хиты: ${ctx.sheet.hp.cur} из ${ctx.sheet.hp.max}.` : `Временные хиты: ${ctx.sheet.hp.temp}.` });
    });
    go.textContent = mode === 'heal' ? 'Вылечить' : 'Получить временные хиты';
    const stick = el('div', 'ft-sticky hp-foot');
    stick.append(go, out);
    box.append(stick);
}
function careBlock(ctx, box, care, mode, out) {
    var _a, _b;
    const sec = el('div', 'ft-offers hp-care');
    for (const x of care) {
        const card = el('div', 'ft-offer');
        card.dataset.care = x.id;
        const t = el('div', 'ft-offer-t');
        const n = el('b', '');
        const sign = costSign(x.cost);
        if (sign)
            n.append(sign, ' ');
        n.append(nameNode(x.n));
        t.append(n);
        const what = mode === 'heal' ? `лечение ${dd(x.heal)}` : `временные хиты ${dd(x.thp)}`;
        const left = x.qty ? `в сумке ${x.qty}` : x.left ? leftOf(x.left.n, x.left.max) : '';
        t.append(el('span', '', [what, left].filter(Boolean).join(' · ')));
        card.append(t);
        const btns = el('div', 'hp-care-b');
        const add = (cmd, label) => {
            const b = btn('ft-chip ft-chip-go', () => careRun(ctx, x, cmd, mode, out));
            b.textContent = label;
            btns.append(b);
        };
        if (((_a = x.slots) === null || _a === void 0 ? void 0 : _a.length) > 1)
            for (const l of x.slots)
                add({ ...x.cmd, slot: l }, roman(l));
        else if ((_b = x.slots) === null || _b === void 0 ? void 0 : _b.length)
            add(x.cmd, `Ячейкой ${roman(x.cmd.slot)}`);
        else
            add(x.cmd, x.word || 'Сделать');
        card.append(btns);
        sec.append(card);
    }
    box.append(sec);
}
function careRun(ctx, x, cmd, mode, out) {
    let swapOk = false;
    const send = (c) => {
        var _a, _b, _c, _d;
        if (!swapOk && concAsk(ctx, out, c, () => { swapOk = true; send(c); }))
            return;
        const was = { cur: ctx.sheet.hp.cur, temp: ctx.sheet.hp.temp || 0 };
        const r = ctx.play(c);
        if (r.no) {
            if (r.no.need) {
                askNeed(ctx, out, r.no, c, send);
                return;
            }
            noLine(ctx, out, r.no, () => hpSheet(ctx, mode));
            return;
        }
        ctx.redraw();
        const hp = ctx.sheet.hp;
        let note;
        if (((_b = (_a = r.out) === null || _a === void 0 ? void 0 : _a.scroll) === null || _b === void 0 ? void 0 : _b.did) === 'failed')
            note = `${x.n}: проверка не удалась, свиток сгорел впустую.`;
        else if (mode === 'heal') {
            const got = hp.cur - was.cur;
            note = got > 0 ? `${x.n}: +${got} ${plural(got, 'хит', 'хита', 'хитов')}. Хиты: ${hp.cur} из ${hp.max}.` : `${x.n}: сделано. Хиты и так полные: ${hp.cur} из ${hp.max}.`;
        }
        else {
            const now = hp.temp || 0;
            note = now !== was.temp ? `${x.n}: временные хиты ${now}.` : `${x.n}: сделано. Выпало не больше, чем было: остались прежние ${now}.`;
        }
        hpSheet(ctx, mode, { note, surge: !!((_d = (_c = r.out) === null || _c === void 0 ? void 0 : _c.cast) === null || _d === void 0 ? void 0 : _d.surgeAsk) });
    };
    send(cmd);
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
  <radialGradient id="hpGlowH" cx="50%" cy="58%" r="50%"><stop offset="0" stop-color="#ffe6a8" stop-opacity=".34"/><stop offset=".55" stop-color="#e9d58e" stop-opacity=".1"/><stop offset="1" stop-color="#e9d58e" stop-opacity="0"/></radialGradient>
  <linearGradient id="hpLeaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e4f0c2"/><stop offset="1" stop-color="#a9c98a"/></linearGradient>
</defs>
<ellipse cx="100" cy="70" rx="92" ry="52" fill="url(#hpGlowH)"/>
<g fill="none" stroke="#d9e7b8" stroke-linecap="round" stroke-opacity=".55">
  <path d="M100 116 C 99 96, 96 80, 101 62 S 106 34, 100 18" stroke-width="2.2"/>
</g>
<g fill="url(#hpLeaf)" fill-opacity=".42" stroke="#eef6d6" stroke-opacity=".5" stroke-width=".8">
  <path d="M100 92 C 86 92, 72 84, 66 72 C 80 70, 94 78, 100 92 Z"/>
  <path d="M101 80 C 114 80, 128 72, 134 60 C 120 58, 106 66, 101 80 Z"/>
  <path d="M101 62 C 90 60, 80 52, 77 42 C 89 42, 98 50, 101 62 Z"/>
  <path d="M102 48 C 112 46, 120 38, 122 29 C 112 29, 104 37, 102 48 Z"/>
  <path d="M100 19 C 95 14, 95 7, 100 2 C 105 7, 105 14, 100 19 Z"/>
</g>
<g stroke="#f4f9e4" stroke-opacity=".45" stroke-width=".7" stroke-linecap="round">
  <path d="M98 89 L 72 73"/><path d="M103 78 L 128 61"/><path d="M99 60 L 81 44"/><path d="M104 46 L 119 31"/>
</g>
<g fill="#fff3cf" fill-opacity=".55">
  <circle cx="62" cy="40" r="1.4"/><circle cx="142" cy="44" r="1.1"/><circle cx="128" cy="18" r="1"/><circle cx="74" cy="22" r="0.9"/><circle cx="150" cy="80" r="1.2"/><circle cx="52" cy="86" r="1"/>
</g>`;
const TEMP_ART = `
<defs>
  <radialGradient id="hpGlowT" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#d8ecff" stop-opacity=".22"/><stop offset=".6" stop-color="#b9d6f2" stop-opacity=".06"/><stop offset="1" stop-color="#b9d6f2" stop-opacity="0"/></radialGradient>
</defs>
<ellipse cx="100" cy="60" rx="80" ry="54" fill="url(#hpGlowT)"/>
<g fill="none" stroke="#dcecff" stroke-linecap="round">
  <circle cx="100" cy="60" r="46" stroke-opacity=".12" stroke-width=".8"/>
  <circle cx="100" cy="60" r="35" stroke-opacity=".22" stroke-width="1.2" stroke-dasharray="7 6"/>
  <circle cx="100" cy="60" r="24" stroke-opacity=".3" stroke-width="1"/>
</g>
<path d="M100 45 C 109 48, 113 49, 113 55 C 113 64, 107 70, 100 74 C 93 70, 87 64, 87 55 C 87 49, 91 48, 100 45 Z" fill="#e6f2ff" fill-opacity=".14" stroke="#f0f7ff" stroke-opacity=".38" stroke-width=".9"/>
<path d="M100 51 C 104 55, 106 59, 100 68 C 94 59, 96 55, 100 51 Z" fill="#f6fbff" fill-opacity=".22"/>
<g fill="#eef6ff" fill-opacity=".35">
  <circle cx="100" cy="14" r="1.1"/><circle cx="146" cy="60" r="1.1"/><circle cx="100" cy="106" r="1.1"/><circle cx="54" cy="60" r="1.1"/>
  <circle cx="125" cy="31" r=".8"/><circle cx="125" cy="89" r=".8"/><circle cx="75" cy="89" r=".8"/><circle cx="75" cy="31" r=".8"/>
</g>`;
function deathPart(ctx, box) {
    const d = ctx.sheet.death || { ok: 0, fail: 0 };
    box.append(deathPips(d));
    say(box, 'В начале своего хода бросьте спасбросок от смерти: 10 и больше — успех, меньше — провал. Три успеха — вы стабильны, три провала — смерть. 20 на кубике — встаёте с 1 хитом, 1 — два провала. Урон при 0 хитов — провал, критический — два.');
    const out = el('p', 'ft-note');
    const roll = btn('go', () => {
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
    roll.textContent = 'Спасбросок от смерти';
    const stab = btn('go go-2', () => {
        const r = ctx.play({ t: 'death.stable' });
        if (r.no) {
            out.textContent = r.no.n;
            return;
        }
        ctx.redraw();
        hpSheet(ctx, 'death', { note: 'Вы стабильны: спасброски больше не нужны. Через 1к4 часа очнётесь с 1 хитом, если раньше не вылечат.' });
    });
    stab.textContent = 'Меня стабилизировали';
    box.append(roll, stab);
    if (d.dead) {
        const { lab, inp } = numField('Хитов после возвращения');
        inp.min = '1';
        inp.value = '1';
        const up = btn('go go-2', () => {
            const n = Math.max(1, Math.floor(Number(inp.value) || 1));
            const r = ctx.play({ t: 'death.revive', n });
            if (r.no) {
                out.textContent = r.no.n;
                return;
            }
            ctx.redraw();
            hpSheet(ctx, 'hurt', { note: `Мастер вернул вас: ${ctx.sheet.hp.cur} хит. Спасброски от смерти сброшены.` });
        });
        up.textContent = 'Меня воскресил мастер';
        box.append(lab, up);
    }
    box.append(out);
}
function offersBlock(ctx, box, o, done, bare) {
    var _a, _b, _c;
    const sec = el('div', 'ft-offers');
    if (!bare)
        sec.append(el('h3', 'ft-h3', o.title || 'Можно сейчас'));
    for (const x of o.list) {
        const card = el('div', 'ft-offer');
        if (!x.can)
            card.classList.add('is-no');
        const t = el('div', 'ft-offer-t');
        const n = el('b', '');
        const sign = costSign(x.cost);
        if (sign)
            n.append(sign, ' ');
        n.append(nameNode(x.n));
        t.append(n);
        const facts = offerFacts(x);
        if (facts)
            t.append(el('span', '', facts));
        if ((_a = x.ask) === null || _a === void 0 ? void 0 : _a.length)
            t.append(el('span', 'ft-ask', `Если ${x.ask.join('; ')}.`));
        if (!x.can && x.no)
            t.append(el('span', 'ft-no', x.no.n));
        card.append(t);
        if (x.can && !x.auto && ((_b = x.cmd) === null || _b === void 0 ? void 0 : _b.t)) {
            const b = btn('ft-chip ft-chip-go', () => {
                const r = ctx.play(x.cmd);
                ctx.redraw();
                done(r.no ? r.no.n : `${x.n}: готово.${rollsLine(ctx, r)}`);
            });
            b.textContent = ((_c = x.slots) === null || _c === void 0 ? void 0 : _c.length) ? `Ячейкой ${roman(x.cmd.slot)}` : 'Сделать';
            card.append(b);
        }
        sec.append(card);
    }
    box.append(sec);
}
function offerFacts(x) {
    var _a;
    const p = [];
    if (x.auto)
        p.push('само');
    if ((_a = x.dmg) === null || _a === void 0 ? void 0 : _a.length)
        p.push(x.dmg.map((d) => `${dd(d.d)} ${dmgWord(d.t)}`.trim()).join(' + '));
    if (x.save)
        p.push(`спасбросок ${AB_SAVE[x.save.ab] || x.save.ab}, Сл ${x.save.dc}`);
    if (x.roll)
        p.push(`кость ${dd(x.roll)}`);
    if (x.heal)
        p.push(`лечение ${dd(x.heal)}`);
    if (x.note)
        p.push(x.note);
    return p.join(' · ');
}
export function rollsLine(ctx, r) {
    var _a, _b, _c;
    const ids = [...(((_b = (_a = r.out) === null || _a === void 0 ? void 0 : _a.cast) === null || _b === void 0 ? void 0 : _b.rolls) || []), ...(((_c = r.out) === null || _c === void 0 ? void 0 : _c.dmg) || [])];
    const rolls = ids.map((id) => logOf(ctx, id)).filter(Boolean);
    if (!rolls.length)
        return '';
    const sum = (f) => rolls.filter(f).reduce((a, x) => a + x.total, 0);
    const heal = sum((x) => x.kind === 'heal');
    const thp = sum((x) => x.kind === 'thp');
    const total = sum((x) => x.kind !== 'attack' && x.kind !== 'heal' && x.kind !== 'thp');
    return `${total ? ` Урон ${total}.` : ''}${heal ? ` Лечение ${heal}.` : ''}${thp ? ` Временные хиты ${thp}.` : ''}`;
}
export function askNeed(ctx, out, no, cmd, retry) {
    var _a, _b;
    out.replaceChildren(el('span', '', no.n));
    const f = no.need.field;
    if (f === 'creature' && (no.need.from || []).length > 6) {
        creatureChooser(ctx, out, no.need.from, (id) => retry(withField(cmd, f, id)));
        return;
    }
    const wrap = el('div', 'ft-types');
    const pop = !!out.isConnected && !!out.closest('.drawer-layer, .side-layer, .app-notice');
    let card = null;
    for (const v of no.need.from || []) {
        const b = btn('ft-chip', () => {
            const c = withField(cmd, f, v);
            if (card)
                card.run(() => retry(c));
            else
                retry(c);
        });
        b.textContent = (_b = (_a = no.need.words) === null || _a === void 0 ? void 0 : _a[v]) !== null && _b !== void 0 ? _b : needWord(ctx, f, v);
        wrap.append(b);
    }
    if (pop) {
        out.replaceChildren();
        card = notice(out, { title: no.n, body: wrap });
        return;
    }
    out.append(wrap);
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
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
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
    if (f === 'foe')
        return v === 'new' ? 'Новая цель' : ((_b = (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.foes) || []).find((x) => x.id === v)) === null || _b === void 0 ? void 0 : _b.n) || String(v);
    if (f === 'creature')
        return ((_e = (_d = (_c = ctx.rules.creatures) === null || _c === void 0 ? void 0 : _c.get) === null || _d === void 0 ? void 0 : _d.call(_c, v)) === null || _e === void 0 ? void 0 : _e.n) || String(v);
    if (f.startsWith('pick.'))
        return pickWord(ctx, f.slice(5), v);
    if (f === 'type' || f === 'to')
        return DAMAGE[(v)] || String(v);
    if (f === 'as')
        return CREATURE_TYPES[(v)] || String(v);
    if (f === 'slot')
        return `${roman(v)} круг`;
    if (f === 'skill')
        return ((_f = SKILLS[(v)]) === null || _f === void 0 ? void 0 : _f.n) || String(v);
    if (f === 'comp')
        return ((_h = (((_g = ctx.hero.bag) === null || _g === void 0 ? void 0 : _g.items) || []).find((x) => x.uid === v)) === null || _h === void 0 ? void 0 : _h.name) || ((_l = ctx.rules.items.get((_k = (((_j = ctx.hero.bag) === null || _j === void 0 ? void 0 : _j.items) || []).find((x) => x.uid === v)) === null || _k === void 0 ? void 0 : _k.id)) === null || _l === void 0 ? void 0 : _l.n) || String(v);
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
    const step = (cmd) => { const r = ctx.play(cmd); ctx.redraw(); if (r.no)
        noLine(ctx, out, r.no, again);
    else
        again(); };
    const GO = {
        'turn.end': ['Закончить ход', () => step({ t: 'turn.end' })],
        'turn.start': ['Мой ход', () => step({ t: 'turn.start' })],
        'fight.end': ((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn) ? ['Бой закончился', () => step({ t: 'fight.end' })] : ['Начать бой', () => toggleFight(ctx)],
        'fight.start': ['Начать бой', () => toggleFight(ctx)],
        fight: ['Открыть «Бой»', () => ctx.go('fight')],
        'item.wear': ['Открыть «Экипировку»', () => ctx.go('gear')],
        'item.off': ['Открыть «Экипировку»', () => ctx.go('gear')],
        bag: ['Открыть «Предметы»', () => ctx.go('bag')],
        'item.add': ['Открыть «Предметы»', () => ctx.go('bag')],
        'money.add': ['Открыть «Предметы»: деньги', () => ctx.go('bag')],
        'rest.long': ['Открыть «Персонаж»: отдых', () => ctx.go('char')],
        'rest.short': ['Открыть «Персонаж»: отдых', () => ctx.go('char')],
        'mode.set': ['Открыть «Персонаж»: отдых и выбор', () => ctx.go('char')],
        char: ['Открыть «Персонаж»', () => ctx.go('char')],
        talk: ['Открыть «Отыгрыш»', () => { var _a; return ctx.go(((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn) ? 'char' : 'talk'); }],
        grow: ['Открыть «Уровень»', () => ctx.grow()],
        'slot.make': ['Единицы чародейства в ячейку', () => { const a = (ctx.sheet.acts || []).find((x) => x.id === 'points-to-slot'); if (a)
                actSheet(ctx, a); }],
        slot: ['Выбрать другую ячейку', () => again()],
        cast: ['Открыть заклинания', () => { var _a; ctx.drawer.hide(); (_a = ctx.openMagic) === null || _a === void 0 ? void 0 : _a.call(ctx); }],
        surge: ['Открыть «Волну дикой магии»', () => surgeSheet(ctx)],
        cond: ['Открыть «Персонаж»: состояния', () => ctx.go('char')],
        onme: ['Открыть «Действует сейчас»', () => nowSheet(ctx)],
        conc: ['Закончить концентрацию', () => step({ t: 'conc.drop' })],
        attack: ['Атаковать основной рукой', () => { const m = (ctx.sheet.attacks || []).find((a) => a.twfMain); if (m)
                atkSheet(ctx, m);
            else
                ctx.go('fight'); }],
        'hp.heal': ['Открыть «Хиты»: лечение', () => hpSheet(ctx, 'heal')],
        'hp.damage': ['Открыть «Меня ранили»', () => hpSheet(ctx, 'hurt')],
        'roll.death': ['Открыть спасброски от смерти', () => hpSheet(ctx, 'death')],
        'form.leave': ['Вернуть свой облик', () => { const r = ctx.play({ t: 'form.leave' }); if (r.no) {
                out.replaceChildren(el('span', '', r.no.n));
                return;
            } ctx.redraw(); again(); }],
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
    const b = btn('ft-chip ft-chip-go fix-go', fn);
    b.append(el('span', 'fix-t', label), el('span', 'fix-to'));
    box.append(el('span', 'fix-say', say), b);
    out.replaceChildren(box);
    requestAnimationFrame(() => { if (box.isConnected)
        scrollNear(box); });
}
function atkLine(a) {
    const p = [];
    if (a.hit !== undefined)
        p.push(signed(a.hit));
    if (a.dc)
        p.push(`Сл ${a.dc} ${AB_SAVE[a.save] || ''}`.trim());
    if (a.dmg)
        p.push(`${a.rep ? a.rep + ' × ' : ''}${dd(a.dmg)}${a.t && a.t !== 'roll' ? ' ' + dmgWord(a.t) : ''}`);
    for (const x of a.extra || [])
        p.push(`+ ${dd(x.d)} ${dmgWord(x.t)}`.trim());
    return p.join(' · ');
}
function atkDmg(a) {
    if (!a.dmg)
        return '';
    const p = [`${a.rep ? a.rep + ' × ' : ''}${dd(a.dmg)}${a.t && a.t !== 'roll' ? ' ' + dmgWord(a.t) : ''}`];
    for (const x of a.extra || [])
        p.push(`+ ${dd(x.d)} ${dmgWord(x.t)}`.trim());
    return p.join(' ');
}
function awayLike(ctx, a) {
    return (ctx.sheet.attacks || []).filter((x) => x.kind === 'weapon' && x.away && x.with === a.with);
}
function attacksBlock(ctx) {
    const block = el('section', 'ft-block ft-atk');
    const head = el('div', 'ft-bhead');
    head.append(el('h2', 'tk-title', 'Атаки'));
    if (ctx.sheet.attacksPerAction > 1)
        head.append(el('span', 'ft-bh-v', `${ctx.sheet.attacksPerAction} ${plural(ctx.sheet.attacksPerAction, 'атака', 'атаки', 'атак')} за действие`));
    block.append(head);
    const grid = el('div', 'ft-grid');
    block.append(grid);
    const list = attackList(ctx);
    return { block, grid, items: list.map((a) => () => atkCard(ctx, a)), more: () => atkAllSheet(ctx, list) };
}
function atkTile(ctx, a) {
    var _a, _b;
    const cost = atkCost(ctx, a);
    const lie = a.away ? awayLike(ctx, a).length : 0;
    const rec = a.kind === 'spell' ? ctx.rules.spells.get(a.with) : null;
    const st = rec ? tileOf(ctx, { kind: 'spell', rec, sp: ctx.sheet.spells.find((x) => x.id === a.with) }) : null;
    return ({
        kind: 'atk', id: a.uid || a.with, lvl: a.kind === 'spell' ? a.lvl || 0 : 0, cost, res: (st === null || st === void 0 ? void 0 : st.res) || null, race: st === null || st === void 0 ? void 0 : st.race,
        pay: (st === null || st === void 0 ? void 0 : st.pay) || [],
        conc: a.kind === 'spell' && !!((_a = ctx.rules.spells.get(a.with)) === null || _a === void 0 ? void 0 : _a.conc),
        n: a.kind === 'unarmed' ? 'Удар без оружия' : a.n || ((_b = ctx.rules.spells.get(a.with)) === null || _b === void 0 ? void 0 : _b.n) || a.with,
        gist: a.away ? `лежит${lie > 1 ? ` ${lie} шт.` : ''}: поднять` : atkDmg(a) || atkLine(a),
        spent: !costOpen(ctx, cost) || twfWait(ctx, a) || (a.kind === 'spell' && !!spellLack(ctx, ctx.rules.spells.get(a.with))),
    });
}
function atkCard(ctx, a) {
    return tileEl(atkTile(ctx, a), () => atkSheet(ctx, a), a.away ? { cls: 'is-off' } : {});
}
function twfWait(ctx, a) {
    var _a, _b;
    const t = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn;
    return a.kind === 'weapon' && a.hand === 'off' && !!(t === null || t === void 0 ? void 0 : t.me) && !((_b = t.used) === null || _b === void 0 ? void 0 : _b.twf);
}
function twfReady(ctx) {
    var _a, _b, _c;
    const t = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn;
    if (!(t === null || t === void 0 ? void 0 : t.me) || !((_b = t.used) === null || _b === void 0 ? void 0 : _b.twf) || ((_c = t.used) === null || _c === void 0 ? void 0 : _c.bonus))
        return [];
    const seen = new Set();
    return (ctx.sheet.attacks || []).filter((a) => a.kind === 'weapon' && !a.away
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
    flow.append(el('p', 'drawer-foot', 'Бонусным действием можно ударить лёгким оружием во второй руке: вблизи или метнуть.'));
    for (const off of list) {
        const b = btn('go go-2', () => atkSheet(ctx, off, { off: true }));
        b.dataset.twf = off.uid;
        b.textContent = `Второй рукой: ${off.n}`;
        flow.append(b);
    }
}
function atkAllSheet(ctx, list) {
    ctx.drawer.show({
        title: 'Атаки', sub: `${list.length} ${plural(list.length, 'атака', 'атаки', 'атак')}`,
        body: (box) => {
            const g = el('div', 'tk-list');
            for (const a of list)
                g.append(atkCard(ctx, a));
            box.append(g);
        },
    });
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
export function useHead(t, ref) {
    return () => {
        const b = tileEl(t, () => { }, { lit: true });
        if (ref)
            b.dataset.desc = ref;
        return b;
    };
}
function atkSheet(ctx, a, mode = {}) {
    var _a;
    const rec = a.kind === 'spell' ? ctx.rules.spells.get(a.with) : null;
    const sp = rec ? ctx.sheet.spells.find((x) => x.id === rec.id) : null;
    const cost = mode.opp || mode.ready || mode.held ? 'reaction' : mode.off ? 'bonus' : atkCost(ctx, a);
    const name = a.kind === 'unarmed' ? 'Удар без оружия' : a.n || (rec === null || rec === void 0 ? void 0 : rec.n) || a.with;
    const canThrow = (a.kind === 'weapon' || a.kind === 'act') && !!a.throw && !mode.opp && !a.away;
    const sub = [
        a.away ? 'брошено' : mode.opp ? 'провоцированная атака' : mode.ready ? 'подготовленная атака' : mode.held ? 'подготовленное заклинание' : mode.off ? 'вторая рука' : '',
        a.away ? '' : a.kind === 'spell' ? (a.lvl ? `${roman(a.lvl)} круг` : 'заговор') : canThrow ? (a.throw.impro ? 'рукопашная атака, можно бросить' : 'рукопашная атака, можно метнуть') : `${a.range === 'ranged' ? 'дальнобойная атака' : 'рукопашная атака'}${a.kind === 'act' && a.spell ? ' заклинанием' : ''}`,
        a.away ? '' : COST_WORDS[cost] || '', (rec === null || rec === void 0 ? void 0 : rec.conc) ? 'концентрация' : '',
    ].filter(Boolean).join(' · ');
    let how = canThrow && ((_a = ctx.ui.how) === null || _a === void 0 ? void 0 : _a[a.uid]) === 'throw' ? 'throw' : 'hit';
    const asAct = a.kind === 'act' ? (ctx.sheet.acts || []).find((x) => x.id === a.act) : null;
    const marks = mode.held || mode.opp || mode.ready ? [] : rec && sp ? marksOf(ctx, { kind: 'spell', rec, sp }) : asAct ? marksOf(ctx, { kind: 'act', act: asAct }) : [];
    ctx.drawer.push({
        title: name, sub, marks,
        body: (box) => {
            const top = actsOf(box);
            const draw = () => {
                var _a, _b, _c, _d, _e, _f, _g;
                box.replaceChildren();
                top.replaceChildren();
                if (a.kind === 'weapon' && a.away)
                    return awayPart(ctx, box, a, mode);
                const thr = how === 'throw';
                const x = thr ? { ...a, ...a.throw, range: 'ranged', extra: a.throw.extra } : a;
                if (canThrow)
                    top.append(howRow(a, how, (k) => { how = k; (ctx.ui.how = ctx.ui.how || {})[a.uid] = k; draw(); }));
                const facts = el('dl', 'tk-facts');
                const fact = (k, v) => { if (v)
                    facts.append(el('dt', '', k), el('dd', '', v)); };
                if (x.hit !== undefined)
                    fact('Попадание', `${signed(x.hit)} к к20`);
                if (x.dc)
                    fact('Спасбросок', `${AB_SAVE[x.save] || x.save}, Сл ${x.dc}${x.half ? ', при успехе половина' : ''}`);
                if (x.dmg)
                    fact('Урон', `${x.rep ? x.rep + ' × ' : ''}${dd(x.dmg)}${x.t && x.t !== 'roll' ? ' ' + dmgWord(x.t) : ''}${(x.extra || []).map((e) => ` + ${dd(e.d)} ${dmgWord(e.t)} (${e.n || ''})`).join('')}`);
                if (a.kind === 'act') {
                    if (thr || a.range === 'ranged')
                        fact('Дальность', x.rng ? (x.rng[0] === x.rng[1] ? `${x.rng[0]} футов` : `${x.rng[0]} футов, до ${x.rng[1]} футов с помехой`) : '');
                    else
                        fact('Дальность', `${a.reach || 5} футов`);
                    fact('Свойства', (a.props || []).map((p) => PROPS[p] || p).join(', '));
                }
                if (a.kind === 'weapon') {
                    if (thr)
                        fact('Дальность', `${x.rng[0]} футов, до ${x.rng[1]} футов с помехой`);
                    else
                        fact('Дальность', a.range === 'ranged' && a.rng ? `${a.rng[0]} футов, до ${a.rng[1]} футов с помехой` : `${a.reach || 5} футов`);
                    fact('Свойства', (a.props || []).map((p) => PROPS[p] || p).join(', '));
                    if (a.hand === 'off' || mode.off)
                        fact('Вторая рука', `бонусным действием, после атаки лёгким оружием основной рукой${a.offNoMod || mode.off ? '; к урону без прибавки характеристики' : ''}`);
                }
                if (rec) {
                    const f = spellFacts(rec, (_b = (_a = ctx.sheet.attacks) === null || _a === void 0 ? void 0 : _a.find((y) => y.with === rec.id)) === null || _b === void 0 ? void 0 : _b.far);
                    fact('Время', f.time);
                    fact('Дальность', f.range);
                    fact('Длительность', f.dur);
                    fact('Компоненты', f.comp);
                }
                box.append(facts);
                if (thr && a.kind === 'weapon')
                    box.append(el('p', 'drawer-foot', throwWords(ctx, a)));
                else if (a.kind === 'weapon' && !held(ctx, a))
                    box.append(el('p', 'drawer-foot', `«${name}» возьмётся в руку само при атаке: менять оружие ход не тратит.`));
                if (a.kind === 'act') {
                    const view = (ctx.sheet.acts || []).find((v) => v.id === a.act);
                    const t = view ? actText(view) : null;
                    if (t === null || t === void 0 ? void 0 : t.f)
                        sayMarked(box, t.f);
                    else if (t === null || t === void 0 ? void 0 : t.s)
                        sayMarked(box, t.s);
                    else if ((view === null || view === void 0 ? void 0 : view.note) || ((_f = (_e = (_d = (_c = ctx.rules.acts) === null || _c === void 0 ? void 0 : _c.get) === null || _d === void 0 ? void 0 : _d.call(_c, a.act)) === null || _e === void 0 ? void 0 : _e.a) === null || _f === void 0 ? void 0 : _f.note))
                        say(box, (view === null || view === void 0 ? void 0 : view.note) || ctx.rules.acts.get(a.act).a.note);
                }
                if (rec) {
                    const t = spellTexts[rec.id];
                    if (t === null || t === void 0 ? void 0 : t.f)
                        sayMarked(box, t.f);
                    else if (t === null || t === void 0 ? void 0 : t.s)
                        sayMarked(box, t.s);
                    if (t === null || t === void 0 ? void 0 : t.up)
                        sayMarked(box, t.up);
                }
                if (a.twfNo && !mode.off)
                    box.append(el('p', 'drawer-foot', a.twfNo));
                const flow = el('div', 'ft-flow');
                top.append(flow);
                (_g = ctx.useFlow) === null || _g === void 0 ? void 0 : _g.call(ctx, flow, {
                    name,
                    tile: useHead(atkTile(ctx, a), rec ? 'spell:' + rec.id : a.kind === 'weapon' ? 'item:' + a.with : a.kind === 'act' && ctx.rules.acts.get(a.act) ? actRef(ctx, ctx.rules.acts.get(a.act).a) : ''),
                    steps: x.hit !== undefined && x.dmg ? ['Попадание', 'Урон'] : undefined,
                });
                if (twfWait(ctx, a) && !mode.opp && !mode.ready) {
                    const out = el('p', 'ft-note');
                    noLine(ctx, out, { n: 'Второй рукой бьют бонусным действием после атаки основной рукой.', go: 'attack' }, () => { });
                    flow.append(out);
                    return;
                }
                const lack = a.kind === 'spell' && !mode.held ? spellLack(ctx, rec, sp) : null;
                if (lack) {
                    const out = el('p', 'ft-note ft-lack');
                    noLine(ctx, out, lack, () => { });
                    top.prepend(out);
                    return;
                }
                if (a.kind !== 'spell') {
                    return hitStep(ctx, flow, x, { with: a.uid || a.with, ...(thr ? { throw: true } : {}), ...(mode.off ? { off: true } : {}), ...(mode.opp ? { opp: true } : {}), ...(mode.ready ? { ready: true } : {}) });
                }
                spellStep(ctx, flow, a, rec, sp, mode);
            };
            draw();
        },
    });
}
function howRow(a, how, set) {
    const row = el('div', 'ft-types ft-how');
    for (const [k, n] of [['hit', a.range === 'ranged' ? 'Выстрелить' : 'Ударить вблизи'], ['throw', a.throw.impro ? 'Бросить как подручный предмет' : 'Метнуть']]) {
        const b = btn('ft-chip', () => set(k));
        b.dataset.how = k;
        b.textContent = n;
        b.classList.toggle('is-on', how === k);
        b.setAttribute('aria-pressed', String(how === k));
        row.append(b);
    }
    return row;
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
    p.push('Брошенное лежит там, куда упало: чтобы поднять, нажмите на его карточку.');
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
export { modeRow };
function foeLine(ctx) {
    var _a;
    const id = pickedFoe(ctx);
    const f = (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.foes) || []).find((x) => x.id === id);
    return f ? `Цель: ${f.n}.` : '';
}
function hitStep(ctx, flow, a, base) {
    var _a;
    flow.replaceChildren();
    useMark(flow, true, 0);
    const redo = () => hitStep(ctx, flow, a, base);
    if (!((_a = ctx.useOn) === null || _a === void 0 ? void 0 : _a.call(ctx)))
        flow.append(modeRow(ctx, redo));
    const fl = foeLine(ctx);
    if (fl)
        flow.append(el('p', 'drawer-foot', fl));
    if (a.power)
        flow.append(toggleCard('−5 к атаке, +10 к урону', 'Мастер большого оружия или Меткий стрелок: решите до броска', !!base.power, (on) => {
            if (on)
                base.power = true;
            else
                delete base.power;
            redo();
        }));
    const out = el('div', 'ft-note');
    const fire = () => {
        var _a;
        const foe = pickedFoe(ctx);
        const insp = ctx.ui.insp && !inspReroll(ctx.hero, ctx.rules) ? { insp: true } : {};
        const cmd = { t: 'attack', ...base, ...(ctx.adv ? { adv: ctx.adv } : {}), ...(foe ? { foe } : {}), ...insp };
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
        if (insp.insp)
            ctx.ui.insp = false;
        ctx.redraw();
        const roll = logOf(ctx, (_a = r.out.attack) === null || _a === void 0 ? void 0 : _a.roll);
        hitResult(ctx, flow, a, base, roll);
        if (r.out.sentinel)
            flow.insertBefore(el('p', 'ft-note', 'Страж: если попали, скорость цели 0 до конца этого хода.'), flow.children[1] || null);
    };
    flow.append(useBtn(fire, { say: `бросок атаки ${signed(a.hit - (base.power ? 5 : 0))}` }), out);
}
function toggleCard(title, note, on, set) {
    let v = on;
    const card = btn('ft-offer ft-add-o', () => {
        v = !v;
        card.classList.toggle('is-on', v);
        card.setAttribute('aria-pressed', String(v));
        set(v);
    });
    card.setAttribute('aria-pressed', String(v));
    if (v)
        card.classList.add('is-on');
    const t = el('span', 'ft-offer-t');
    t.append(el('b', '', title), el('span', '', note));
    card.append(el('i', 'ft-tick'), t);
    return card;
}
function hitResult(ctx, flow, a, base, roll, afterMiss) {
    var _a, _b, _c, _d;
    flow.replaceChildren();
    useMark(flow, true, 0);
    const win = inWin(flow);
    const res = el('div', 'ft-roll');
    res.append(rollAt(el('b', 'ft-roll-v', `${(_a = roll === null || roll === void 0 ? void 0 : roll.total) !== null && _a !== void 0 ? _a : '?'}`), roll === null || roll === void 0 ? void 0 : roll.id), roll ? explainTap(ctx, el('span', '', `к20: ${d20Text(roll)} ${signed(roll.mod)}`), roll) : el('span', '', ''));
    if (!win)
        flow.append(res);
    if (roll === null || roll === void 0 ? void 0 : roll.crit) {
        flow.append(el('p', 'ft-note', win ? 'Кости урона бросаются дважды.' : '20 на кубике: критическое попадание. Кости урона бросаются дважды.'));
        const c = btn('go', () => dmgStep(ctx, flow, a, base, true, true));
        c.textContent = 'Бросить урон крита';
        flow.append(c);
        reveal(flow);
        (_b = ctx.trayAsk) === null || _b === void 0 ? void 0 : _b.call(ctx, [{ n: 'Бросить урон крита', main: true, go: () => c.click() }]);
        return;
    }
    if (roll === null || roll === void 0 ? void 0 : roll.fumble) {
        if (!win)
            flow.append(el('p', 'ft-note', '1 на кубике: промах, что бы ни было.'));
    }
    else if (!win)
        flow.append(el('p', 'ft-note', 'Назовите число мастеру. Что он скажет?'));
    let preHere = false;
    if (roll && !roll.fumble) {
        const ev = { t: 'attack', with: base.with, roll: roll.id, ...(pickedFoe(ctx) ? { foe: pickedFoe(ctx) } : {}) };
        const pre = offers(ctx.hero, ev, ctx.rules).list.filter((o) => !o.auto);
        const inTray = pre.length > 0 && !!((_c = ctx.trayMore) === null || _c === void 0 ? void 0 : _c.call(ctx, roll.id, () => attackItems(ctx, ev)));
        preHere = pre.length > 0 && !inTray;
        if (preHere)
            offersBlock(ctx, flow, { list: pre, title: 'До ответа мастера можно' }, (n) => {
                hitResult(ctx, flow, a, base, logOf(ctx, roll.id));
                flow.prepend(el('p', 'ft-note', n));
            });
    }
    const row = el('div', 'ft-two');
    if (!(roll === null || roll === void 0 ? void 0 : roll.fumble)) {
        const hit = btn('go', () => dmgStep(ctx, flow, a, base, false, true));
        hit.textContent = 'Попал';
        row.append(hit);
    }
    const miss = btn('go go-2', () => {
        var _a, _b, _c;
        const foe = pickedFoe(ctx);
        const missOffers = offers(ctx.hero, { t: 'miss', with: base.with, ...(roll ? { roll: roll.id } : {}), ...(foe ? { foe } : {}) }, ctx.rules);
        const auto = missOffers.list.filter((x) => x.auto);
        let note = 'Мимо.';
        if (auto.length) {
            const r = ctx.play({ t: 'attack', ...base, mode: 'miss', ...(foe ? { foe } : {}) });
            ctx.redraw();
            if (!r.no && ((_a = r.out.sum) === null || _a === void 0 ? void 0 : _a.total))
                note = `Мимо, но ${auto.map((x) => x.n).join(', ')}: урон ${r.out.sum.total} (${byWords(r.out.sum.by)}).`;
        }
        flow.replaceChildren(el('p', 'ft-note', note));
        useMark(flow, false);
        (_b = ctx.trayMean) === null || _b === void 0 ? void 0 : _b.call(ctx, 'Мимо');
        const hookOf = (x) => { var _a, _b; return (_b = (_a = ctx.rules.acts.get(x.id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.hook; };
        const again = roll && !afterMiss ? missOffers.list.filter((x) => { var _a, _b; return !x.auto && x.can && (hookOf(x) === 'reroll-fail' || hookOf(x) === 'new-attack' || (AFTER_ROLL.has(hookOf(x)) && ((_b = (_a = x.cmd) === null || _a === void 0 ? void 0 : _a.opts) === null || _b === void 0 ? void 0 : _b.roll) === roll.id)); }) : [];
        const inTray = again.length > 0 && !!((_c = ctx.trayMore) === null || _c === void 0 ? void 0 : _c.call(ctx, roll.id, () => afterItems(ctx, roll.id, 'miss', { with: base.with, ...(foe ? { foe } : {}) }, () => {
            hitStep(ctx, flow, a, base);
            flow.prepend(el('p', 'ft-note', 'Ещё одна атака: бросьте её.'));
        }), true));
        if (again.length && !inTray) {
            flow.append(el('p', 'ft-note', 'После промаха можно'));
            for (const o of again) {
                const re = hookOf(o) === 'reroll-fail';
                const again2 = hookOf(o) === 'new-attack';
                const no = el('div', 'ft-note');
                const b = btn('ft-offer ft-add-o', () => {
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
                    send(re ? { t: 'reroll', roll: roll.id, via: o.id } : { t: 'use', act: o.id, opts: o.cmd.opts });
                });
                b.dataset.again = o.id;
                const t = el('span', 'ft-offer-t');
                t.append(el('b', '', re ? `${o.n}: перебросить к20` : again2 ? `${o.n}: ещё одна атака` : o.n), el('span', '', o.note || ''));
                b.append(t);
                flow.append(b, no);
            }
        }
        if (!base.opp && !base.ready)
            twfNext(ctx, flow, a);
        useTail(ctx, flow, !auto.length && !again.length);
    });
    miss.textContent = 'Мимо';
    row.append(miss);
    flow.append(row);
    reveal(flow);
    const hitB = (row.querySelector('.go:not(.go-2)'));
    if (hitB && !preHere)
        (_d = ctx.trayAsk) === null || _d === void 0 ? void 0 : _d.call(ctx, [{ n: 'Попал', main: true, go: () => hitB.click() }, { n: 'Мимо', go: () => miss.click() }]);
}
export function rollAt(node, ids) {
    const list = ([]).concat(ids || []).filter(Boolean);
    if (list.length)
        node.dataset.rollAt = list.join(' ');
    return node;
}
function reveal(flow) {
    requestAnimationFrame(() => { if (flow.lastElementChild)
        scrollNear(flow.lastElementChild); });
}
function byWords(by) {
    return Object.entries(by || {}).map(([t, v]) => `${dmgWord(t) || 'урон'} ${v}`).join(', ');
}
function dmgStep(ctx, flow, a, base0, crit, quick) {
    var _a;
    if (base0.blow) {
        base0.blow([crit]);
        return;
    }
    flow.replaceChildren();
    useMark(flow, true, 1);
    const { leap, ...base } = base0;
    const foe = leap ? undefined : pickedFoe(ctx);
    const o = offers(ctx.hero, { t: 'my-hit', with: base.with, crit, ...(foe ? { foe } : {}) }, ctx.rules);
    const chosen = addPicker(flow, o);
    let savage = false;
    if (a.savage)
        flow.append(toggleCard('Дикий атакующий', 'Перебросить кости урона оружия и взять лучшее. Раз в ход', false, (on) => { savage = on; }));
    const out = el('div', 'ft-note');
    const go = btn('go', () => {
        const add = o.list.filter((x) => chosen.has(x.id)).map((x) => x.cmd);
        const cmd = { t: 'attack', ...base, mode: crit ? 'crit' : 'dmg', ...(foe ? { foe } : {}), ...(add.length ? { add } : {}), ...(savage ? { savage: true } : {}) };
        const shown = (r) => {
            var _a;
            dmgResult(ctx, flow, r);
            if ((_a = r.out.chaos) === null || _a === void 0 ? void 0 : _a.leap)
                flow.append(leapAsk(ctx, flow, a, base));
            afterRolls(ctx, flow, dmgEvent(ctx, base, r.out.dmg));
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
    go.textContent = crit ? 'Бросить урон крита' : 'Бросить урон';
    flow.append(go, out);
    reveal(flow);
    const flat = !/d/.test(String((_a = a.dmg) !== null && _a !== void 0 ? _a : 'd'));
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
            const card = btn('ft-offer ft-add-o', (e) => {
                if (onName(e) || !x.can || x.auto)
                    return;
                if (chosen.has(x.id))
                    chosen.delete(x.id);
                else
                    chosen.add(x.id);
                card.classList.toggle('is-on', chosen.has(x.id));
                card.setAttribute('aria-pressed', String(chosen.has(x.id)));
            });
            if (!x.can)
                card.classList.add('is-no');
            if (x.auto)
                card.classList.add('is-auto');
            card.dataset.add = x.id;
            const t = el('span', 'ft-offer-t');
            const n = el('b', '');
            const sign = costSign(x.cost);
            if (sign)
                n.append(sign, ' ');
            n.append(nameNode(x.n, '', true));
            t.append(n);
            const f = offerFacts(x);
            if (f)
                t.append(el('span', '', f));
            if ((_b = x.ask) === null || _b === void 0 ? void 0 : _b.length)
                t.append(el('span', 'ft-ask', `Только если ${x.ask.join('; ')}.`));
            if (!x.can && x.no)
                t.append(el('span', 'ft-no', x.no.n));
            card.append(el('i', 'ft-tick'), t);
            flow.append(card);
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
    const go = btn('cond-b sg-go', () => {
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
        if (was.some((x) => { var _a; return (_a = (x).classList) === null || _a === void 0 ? void 0 : _a.contains('sg-ask'); }))
            flow.dataset.surge = '1';
        hitResult(ctx, flow, a, next, logOf(ctx, (_a = r.out.attack) === null || _a === void 0 ? void 0 : _a.roll));
    });
    go.textContent = 'Бросить атаку по новой цели';
    box.append(el('p', 'ft-note', 'На двух к8 одно число: снаряд перескакивает на другое существо в 30 футах от цели. Мастер назовёт кого.'), go, out);
    return box;
}
const plusWords = (ctx, r) => (r.out.plus || []).map((x) => { var _a, _b, _c; return `ещё ${x.n} · ${((_b = (_a = ctx.rules.acts.get(x.from)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.n) || ((_c = ctx.rules.spells.get(x.from)) === null || _c === void 0 ? void 0 : _c.n) || 'по отмеченной цели'}`; }).join(', ');
const noteLine = (note) => (note ? `${note.charAt(0).toUpperCase()}${note.slice(1)}${/[.!?]$/.test(note) ? '' : '.'}` : '');
function addLines(ctx, r) {
    var _a, _b, _c, _d, _e;
    const apart = new Set(((_a = r.out.apart) === null || _a === void 0 ? void 0 : _a.rolls) || []);
    const out = [];
    for (const x of r.out.adds || []) {
        const own = (x.rolls || []).filter((id) => apart.has(id));
        if (!x.save && !own.length)
            continue;
        const view = (ctx.sheet.acts || []).find((a) => a.id === x.act);
        const def = ((_b = ctx.rules.acts.get(x.act)) === null || _b === void 0 ? void 0 : _b.a) || view || {};
        const spell = ctx.rules.spells.get((_c = view === null || view === void 0 ? void 0 : view.src) === null || _c === void 0 ? void 0 : _c.id) || ctx.rules.spells.get(String(x.act).replace(/-hit$/, ''));
        const n = own.reduce((k, id) => { var _a; return k + (((_a = logOf(ctx, id)) === null || _a === void 0 ? void 0 : _a.total) || 0); }, 0);
        const kind = own.length ? dmgWord((_e = (_d = logOf(ctx, own[0])) === null || _d === void 0 ? void 0 : _d.tags) === null || _e === void 0 ? void 0 : _e[0]) : '';
        out.push([
            `${def.n || (view === null || view === void 0 ? void 0 : view.n) || (spell === null || spell === void 0 ? void 0 : spell.n) || 'Добавка'}.`,
            own.length ? `Отдельно ${n} (${kind || 'урон'}), в сумму удара не входит.` : '',
            x.save ? saveWords(ctx, { save: x.save }, { out: { use: { rolls: x.rolls, save: x.save } } }) : '',
            noteLine(def.note || (spell === null || spell === void 0 ? void 0 : spell.note)),
        ].filter(Boolean).join(' '));
    }
    return out;
}
function dmgResult(ctx, flow, r) {
    var _a, _b, _c, _d, _e, _f, _g;
    flow.replaceChildren();
    useMark(flow, false, 1);
    const win = inWin(flow);
    const sum = r.out.sum || { total: 0, by: {} };
    const rolls = (r.events || []).filter((e) => e.t === 'roll');
    const res = el('div', 'ft-roll');
    res.append(rollAt(el('b', 'ft-roll-v', `${sum.total}`), rolls.map((e) => e.id)), el('span', '', byWords(sum.by)));
    if (!win)
        flow.append(res);
    else if (!rolls.some((e) => { var _a; return (_a = e.dice) === null || _a === void 0 ? void 0 : _a.length; }))
        (_a = ctx.trayFlat) === null || _a === void 0 ? void 0 : _a.call(ctx, sum.total, `Назовите урон мастеру${kindsOf(sum.by)}`, rolls[0]);
    else
        (_b = ctx.trayTotal) === null || _b === void 0 ? void 0 : _b.call(ctx, { total: sum.total, apart: (_c = r.out.apart) === null || _c === void 0 ? void 0 : _c.rolls, plus: plusWords(ctx, r) });
    const kinds = (((_d = r.out.chaos) === null || _d === void 0 ? void 0 : _d.types) || []).map((t) => dmgWord(t));
    if (kinds.length)
        flow.append(el('p', 'ft-note', kinds.length > 1 ? `Вид урона решили к8: ${kinds.join(' или ')}. Выберите один и назовите мастеру.` : `Вид урона решили к8: ${kinds[0]}.`));
    for (const t of addLines(ctx, r))
        flow.append(el('p', 'ft-note', t));
    for (const x of r.out.adds || [])
        if (x.spent === 'stay')
            flow.append(el('p', 'drawer-foot', `${((_e = ctx.rules.spells.get(x.act)) === null || _e === void 0 ? void 0 : _e.n) || ((_g = (_f = ctx.rules.acts.get(x.act)) === null || _f === void 0 ? void 0 : _f.a) === null || _g === void 0 ? void 0 : _g.n) || x.act}: эффект остаётся на цели.`));
    if (!win)
        flow.append(el('p', 'drawer-foot', 'Назовите урон мастеру.'));
    reveal(flow);
}
function spellStep(ctx, flow, a, rec, sp, mode = {}) {
    var _a;
    flow.replaceChildren();
    useMark(flow, true, 0);
    delete flow.dataset.surge;
    const redo = () => spellStep(ctx, flow, a, rec, sp, mode);
    if (a.hit !== undefined && !((_a = ctx.useOn) === null || _a === void 0 ? void 0 : _a.call(ctx)))
        flow.append(modeRow(ctx, redo));
    const fl = foeLine(ctx);
    if (fl)
        flow.append(el('p', 'drawer-foot', fl));
    const multi = !!rec.atk && rec.rep !== undefined;
    if (multi)
        flow.append(wayRow(ctx, 'rayHit', 'Броски попадания', redo));
    let raysSaid;
    castButtons(ctx, flow, rec, sp, (r, cmd, again) => {
        var _a, _b, _c, _d;
        const ids = ((_a = r.out.cast) === null || _a === void 0 ? void 0 : _a.rolls) || [];
        const atkRolls = ids.map((id) => logOf(ctx, id)).filter((x) => (x === null || x === void 0 ? void 0 : x.kind) === 'attack');
        const atkRoll = atkRolls[0];
        const surge = !!((_b = r.out.cast) === null || _b === void 0 ? void 0 : _b.surgeAsk);
        if (surge)
            flow.dataset.surge = '1';
        const n = ((_c = r.out.cast) === null || _c === void 0 ? void 0 : _c.rays) || atkRolls.length;
        const ww = withWords(ctx, r, cmd);
        if (n > 1) {
            raysSaid = raysStep(ctx, flow, { with: rec.id, ...(cmd.slot ? { slot: cmd.slot } : {}) }, n, atkRolls, surge, again ? raysSaid : undefined);
            if (ww)
                flow.append(el('p', 'ft-note act-with', ww));
            return;
        }
        if (atkRoll) {
            hitResult(ctx, flow, a, { with: rec.id, ...(cmd.slot ? { slot: cmd.slot } : {}) }, atkRoll);
            if (ww)
                flow.append(el('p', 'ft-note act-with', ww));
            if (surge && !inWin(flow))
                flow.append(surgeAsk(ctx, flow));
            return;
        }
        flow.replaceChildren();
        useMark(flow, false);
        const win = inWin(flow);
        if (ww)
            flow.append(el('p', 'ft-note act-with', ww));
        const dmg = ids.map((id) => logOf(ctx, id)).filter((x) => (x === null || x === void 0 ? void 0 : x.kind) === 'dmg');
        if (dmg.length) {
            const total = dmg.reduce((s, x) => s + x.total, 0);
            const res = el('div', 'ft-roll');
            res.append(rollAt(el('b', 'ft-roll-v', `${total}`), dmg.map((x) => x.id)), el('span', '', dmg.length > 1 ? dmg.map((x) => x.total).join(' + ') : dmgWord((_d = dmg[0].tags) === null || _d === void 0 ? void 0 : _d[0])));
            if (!win)
                flow.append(res);
        }
        flow.append(el('p', 'ft-note', [`${rec.n}: наложено${cmd.slot ? `, ячейка ${roman(cmd.slot)} круга` : ''}.`,
            a.dc ? `Цели бросают спасбросок ${AB_SAVE[a.save] || a.save} против Сл ${a.dc}${a.half ? ': при успехе половина урона' : ''}.` : '',
            a.rep && dmg.length > 1 ? 'Каждый снаряд — своей цели или одной, как решите.' : ''].filter(Boolean).join(' ')));
        if (surge && !win)
            flow.append(surgeAsk(ctx, flow));
        useTail(ctx, flow, false);
        reveal(flow);
    }, multi ? () => (ctx.ui.rayHit === 'one' ? { one: true } : {}) : undefined, { ...mode, roll: a.hit !== undefined && !mode.prep });
}
function wayRow(ctx, key, label, redo) {
    const wrap = el('div', 'ft-way');
    wrap.append(el('span', 'ft-way-t', label));
    const row = el('div', 'row mode ft-mode');
    row.setAttribute('role', 'radiogroup');
    row.setAttribute('aria-label', label);
    const cur = ctx.ui[key] === 'one' ? 'one' : 'all';
    for (const [v, n] of [['all', 'Все сразу'], ['one', 'По одному']]) {
        const b = btn('mode-b', () => { ctx.ui[key] = v; redo(); });
        b.textContent = n;
        b.dataset.way = v;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(cur === v));
        if (cur === v)
            b.classList.add('is-on');
        row.append(b);
    }
    wrap.append(row);
    return wrap;
}
function rayCard(ctx, i, roll, ans, set, win, one = 'Луч') {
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
    const row = el('div', 'ft-ray-a');
    for (const [v, n] of ([[true, 'Попал'], [false, 'Мимо']])) {
        const b = btn('ft-ray-b', () => set(v));
        b.dataset.hit = v ? '1' : '0';
        b.textContent = n;
        b.classList.toggle('is-on', ans === v);
        b.setAttribute('aria-pressed', String(ans === v));
        row.append(b);
    }
    card.append(row);
    return card;
}
function raysStep(ctx, flow, base, n, rolls, surge, was, blow) {
    var _a, _b, _c;
    const list = rolls.slice();
    useMark(flow, true, 0);
    const more = (roll, foe) => {
        var _a;
        if (roll && !roll.fumble)
            (_a = ctx.trayMore) === null || _a === void 0 ? void 0 : _a.call(ctx, roll.id, () => attackItems(ctx, { t: 'attack', with: base.with, roll: roll.id, ...(foe ? { foe } : {}) }));
    };
    if (list.length > 1) {
        const foe = pickedFoe(ctx);
        const first = list.find((x) => x && !x.fumble);
        if (first)
            (_a = ctx.trayMore) === null || _a === void 0 ? void 0 : _a.call(ctx, first.id, () => list.flatMap((x, i) => (!x || x.fumble ? [] : attackItems(ctx, { t: 'attack', with: base.with, roll: x.id, ...(foe ? { foe } : {}) })
                .map((it) => ({ ...it, key: `${it.key}@${i + 1}`, n: `${it.n} · ${blow ? 'атака' : 'луч'} ${i + 1}` })))));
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
            flow.append(el('h3', 'ft-h3', list.length < n ? `Лучи: брошено ${list.length} из ${n}` : `Лучи: ${n}`));
        if (list.length) {
            const free = list.some((_, i) => !auto(i));
            if (free)
                flow.append(el('p', 'ft-note ft-ray-q', list.length > 1 ? `Что сказал мастер про ${blow ? 'каждую атаку' : 'каждый луч'}?` : 'Что сказал мастер?'));
            const rays = el('div', 'ft-rays');
            list.forEach((roll, i) => rays.append(rayCard(ctx, i, roll, said.get(i), (v) => {
                said.set(i, v);
                for (const b of rays.querySelectorAll(`[data-ray="${i + 1}"] .ft-ray-b`)) {
                    const on = (b).dataset.hit === (v ? '1' : '0');
                    b.classList.toggle('is-on', on);
                    b.setAttribute('aria-pressed', String(on));
                }
                drawGo();
            }, win, blow ? 'Атака' : 'Луч')));
            flow.append(rays);
        }
        if (list.length < n) {
            if (!((_a = ctx.useOn) === null || _a === void 0 ? void 0 : _a.call(ctx)))
                flow.append(modeRow(ctx, draw));
            const fl = foeLine(ctx);
            if (fl)
                flow.append(el('p', 'drawer-foot', fl));
            const go = btn('go', () => {
                var _a;
                const foe = pickedFoe(ctx);
                const k = list.length;
                const r = ctx.play({ t: 'attack', ...base, ray: true, ...(ctx.adv ? { adv: ctx.adv } : {}), ...(foe ? { foe } : {}) }, (r2) => {
                    var _a, _b, _c, _d, _e, _f, _g;
                    ctx.redraw();
                    if (r2.cancelled) {
                        list.splice(k, 1);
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
                more(roll, foe);
                draw();
            });
            go.textContent = `Бросить луч ${list.length + 1} из ${n}`;
            flow.append(go);
        }
        flow.append(goBox, out);
        if (surge && !win)
            flow.append(surgeAsk(ctx, flow));
        drawGo();
        reveal(flow);
    };
    const goBox = el('div', 'ft-ray-go');
    const noHits = () => {
        flow.replaceChildren(el('p', 'ft-note', blow ? 'Все атаки мимо.' : 'Все лучи мимо.'));
        useMark(flow, false);
        useTail(ctx, flow, true);
    };
    const drawGo = () => {
        goBox.replaceChildren();
        if (list.length < n)
            return;
        const row = el('div', 'ft-two');
        const add = (cls, text, f) => {
            const b = btn(cls, f);
            b.textContent = text;
            row.append(b);
        };
        const open = list.map((_, i) => i).filter((i) => !auto(i) && !said.has(i));
        goBox.append(row);
        if (open.length) {
            const rest = open.length < n;
            if (open.length > 1 || !rest) {
                add('go', rest ? 'Остальные попали' : 'Попали все', () => { for (const i of open)
                    said.set(i, true); draw(); });
                add('go go-2', rest ? 'Остальные мимо' : 'Все мимо', () => {
                    for (const i of open)
                        said.set(i, false);
                    if (list.some((_, i) => isHit(i)))
                        draw();
                    else
                        noHits();
                });
            }
            else
                add('go is-wait', `Ответьте про ${blow ? 'атаку' : 'луч'} ${open[0] + 1}`, () => { });
            const w = row.querySelector('.is-wait');
            if (w)
                (w).disabled = true;
            row.classList.toggle('ft-two', !w);
            return;
        }
        const hits = list.map((_, i) => i).filter(isHit);
        if (!hits.length) {
            add('go', 'Все мимо: закончить', noHits);
            row.classList.remove('ft-two');
            return;
        }
        if (blow) {
            add('go', 'Бросить урон', () => blow(hits.map((i) => { var _a; return !!((_a = list[i]) === null || _a === void 0 ? void 0 : _a.crit); })));
            row.classList.remove('ft-two');
            return;
        }
        const dmg = (way) => raysDmg(ctx, flow, base, hits.map((i) => { var _a; return ({ i, crit: !!((_a = list[i]) === null || _a === void 0 ? void 0 : _a.crit) }); }), way);
        add('go', hits.length > 1 ? `Урон ${hits.length} лучей разом` : `Урон луча ${hits[0] + 1}`, () => dmg('all'));
        if (hits.length > 1)
            add('go go-2', 'Урон по очереди', () => dmg('one'));
        else
            row.classList.remove('ft-two');
    };
    draw();
    if (((_b = ctx.useOn) === null || _b === void 0 ? void 0 : _b.call(ctx)) && !list.length)
        (_c = (flow.querySelector('button.go'))) === null || _c === void 0 ? void 0 : _c.click();
    return { list, said };
}
function raysDmg(ctx, flow, base, hits, way) {
    var _a;
    flow.replaceChildren();
    useMark(flow, true, 1);
    const win = inWin(flow);
    const foe = pickedFoe(ctx);
    const o = offers(ctx.hero, { t: 'my-hit', with: base.with, crit: hits[0].crit, ...(foe ? { foe } : {}) }, ctx.rules);
    const chosen = addPicker(flow, o);
    if (o.list.some((x) => x.can && !x.auto) && hits.length > 1)
        flow.append(el('p', 'drawer-foot', 'Выбранное здесь добавится к первому лучу.'));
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
    const nameRays = (r, part) => { var _a; return (_a = ctx.trayNames) === null || _a === void 0 ? void 0 : _a.call(ctx, Object.fromEntries((r.out.rays || []).flatMap((x, k) => (x.rolls || []).map((id) => [id, `Луч ${part[k].i + 1}`])))); };
    const pick = () => o.list.filter((x) => chosen.has(x.id)).map((x) => x.cmd);
    const roll = (from, count) => {
        const part = hits.slice(from, from + count);
        const add = from === 0 ? pick() : [];
        const cmd = { t: 'attack', ...base, mode: 'dmg', rays: part.map((h) => h.crit), ...(from ? { from } : {}), ...(foe ? { foe } : {}), ...(add.length ? { add } : {}) };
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
            const res = el('div', 'ft-roll');
            res.append(el('b', 'ft-roll-v', `${total}`), el('span', '', byWords(by)));
            tally.append(res);
            for (const x of done)
                tally.append(el('p', 'drawer-foot ft-ray-d', `Луч ${x.i + 1}${x.crit ? ', крит' : ''}: ${x.total} (${byWords(x.by)})`));
        }
        else if (done.length > 1 && way === 'one') {
            tally.append(el('p', 'ft-note ft-ray-all', `По лучам: ${done.map((x) => `луч ${x.i + 1}: ${x.total}`).join(', ')}. Всего ${total} (${byWords(by)})`));
        }
        box.replaceChildren();
        if (fin) {
            if (!win)
                tally.append(el('p', 'drawer-foot', 'Назовите урон мастеру.'));
            afterRolls(ctx, tally, dmgEvent(ctx, base, ids));
            useTail(ctx, flow, false);
            reveal(flow);
            return;
        }
        if (way === 'all' && !done.length) {
            const go = btn('go', () => roll(0, hits.length));
            go.textContent = hits.some((h) => h.crit) ? 'Бросить урон (крит у своих лучей)' : 'Бросить урон';
            box.append(go);
        }
        else {
            const next = hits[done.length];
            const go = btn('go', () => roll(done.length, 1));
            go.textContent = `Урон луча ${next.i + 1}${next.crit ? ' — крит' : ''}`;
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
            o.rays = raysStep(ctx, flow, base, rolls.length, rolls, false, o.rays);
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
        o.rays = raysStep(ctx, flow, base, rolls.length, rolls, false, o.rays, blow);
    else
        hitResult(ctx, flow, a, base, rolls[0]);
    return true;
}
export function useTail(ctx, flow, plain) {
    var _a;
    if (!inWin(flow))
        return;
    if (flow.dataset.surge) {
        delete flow.dataset.surge;
        flow.append(surgeAsk(ctx, flow));
        return;
    }
    if (plain && !flow.querySelector('button'))
        (_a = ctx.useClose) === null || _a === void 0 ? void 0 : _a.call(ctx);
}
function dmgEvent(ctx, base, ids) {
    const spell = ctx.rules.spells.has(base.with) ? base.with : undefined;
    return { t: 'my-dmg', rolls: ids || [], with: base.with, ...(spell ? { spell } : {}), ...(spell && base.slot ? { slot: base.slot } : {}) };
}
function castEvents(ctx, r) {
    var _a;
    const c = (_a = r.out) === null || _a === void 0 ? void 0 : _a.cast;
    if (!c)
        return [];
    const rolls = (c.rolls || []).map((id) => logOf(ctx, id)).filter(Boolean);
    const more = { spell: c.spell, ...(c.slot ? { slot: c.slot } : {}) };
    const out = [];
    const dmg = rolls.filter((x) => x.kind === 'dmg').map((x) => x.id);
    const heal = rolls.filter((x) => x.kind === 'heal').map((x) => x.id);
    if (dmg.length)
        out.push({ t: 'my-dmg', rolls: dmg, ...more });
    if (heal.length)
        out.push({ t: 'my-heal', rolls: heal, ...more });
    return out;
}
export function afterRolls(ctx, box, ev) {
    var _a;
    if (!((_a = ev.rolls) === null || _a === void 0 ? void 0 : _a.length))
        return;
    const sec = el('div', 'ft-offers ft-after');
    sec.dataset.after = ev.t;
    box.append(sec);
    const used = new Set();
    const draw = (note) => {
        var _a, _b;
        sec.replaceChildren();
        if (note)
            sec.append(el('p', 'ft-note ft-after-done', note));
        const list = offers(ctx.hero, ev, ctx.rules).list.filter((x) => { var _a; return !x.auto && !used.has(x.id) && ((_a = x.no) === null || _a === void 0 ? void 0 : _a.code) !== 'max'; });
        if (!list.length)
            return;
        sec.append(el('h3', 'ft-h3', ev.t === 'my-heal' ? 'К этому лечению можно' : 'К этому урону можно'));
        for (const x of list) {
            const card = el('div', 'ft-offer');
            card.dataset.act = x.id;
            if (!x.can)
                card.classList.add('is-no');
            const t = el('div', 'ft-offer-t');
            const n = el('b', '');
            const sign = costSign(x.cost);
            if (sign)
                n.append(sign, ' ');
            n.append(nameNode(x.n));
            t.append(n);
            const facts = offerFacts(x);
            if (facts)
                t.append(el('span', '', facts));
            if ((_a = x.ask) === null || _a === void 0 ? void 0 : _a.length)
                t.append(el('span', 'ft-ask', `Только если ${x.ask.join('; ')}.`));
            card.append(t);
            const out = el('div', 'ft-note');
            if (!x.can && x.no)
                noLine(ctx, out, x.no, () => draw());
            else if (x.can && ((_b = x.cmd) === null || _b === void 0 ? void 0 : _b.t)) {
                const row = el('div', 'ft-types');
                const go = (label, cmd) => {
                    const b = btn('ft-chip ft-chip-go', () => send(cmd, x, out));
                    b.textContent = label;
                    row.append(b);
                };
                if (x.heal) {
                    go('Себе', { ...x.cmd, opts: { ...(x.cmd.opts || {}), self: true } });
                    go('Другому', x.cmd);
                }
                else
                    go('Сделать', x.cmd);
                out.append(row);
            }
            card.append(out);
            sec.append(card);
        }
    };
    const send = (cmd, x, out) => {
        var _a;
        const r = ctx.play(cmd);
        if (r.no) {
            if (r.no.need) {
                askNeed(ctx, out, r.no, cmd, (c) => send(c, x, out));
                return;
            }
            noLine(ctx, out, r.no, () => draw());
            return;
        }
        ctx.redraw();
        used.add(x.id);
        const a = (_a = r.out) === null || _a === void 0 ? void 0 : _a.after;
        const big = (box.querySelector('.ft-roll-v'));
        if (big && (a === null || a === void 0 ? void 0 : a.total) !== undefined && ev.t === 'my-dmg' && /^\d+$/.test(big.textContent || ''))
            big.textContent = String(Number(big.textContent) + a.total - a.was);
        draw(afterWords(ctx, x, r, cmd));
    };
    draw();
}
function afterWords(ctx, x, r, cmd) {
    var _a, _b, _c, _d, _e;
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
            p.push(`${x.n}: готово.`);
    }
    return p.join(' ');
}
export function withList(ctx, rec) {
    var _a, _b;
    const list = [];
    const seen = new Set();
    const ways = castWays(ctx.sheet, ctx.rules, rec.id);
    const rite = ways.length > 0 && ways.every((w) => w.via === 'ritual');
    for (const v of ctx.sheet.acts || []) {
        if (seen.has(v.id))
            continue;
        const raw = (_a = ctx.rules.acts.get(v.id)) === null || _a === void 0 ? void 0 : _a.a;
        if (!(raw === null || raw === void 0 ? void 0 : raw.alter))
            continue;
        const meta = v.id.startsWith('mm-');
        if (!meta && !([]).concat(raw.when || []).includes('cast'))
            continue;
        seen.add(v.id);
        const key = meta ? v.id.slice(3) : v.id;
        const cmd = { t: 'cast', spell: rec.id, ...(rite ? { via: 'ritual' } : rec.lvl ? { slot: rec.lvl } : {}), ...(meta ? { meta: [key] } : { opts: { with: [v.id] } }) };
        let no;
        try {
            no = apply(ctx.hero, cmd, ctx.rules, { src: () => 0 }).no;
        }
        catch (_c) {
            continue;
        }
        if (no && ['meta-if', 'meta-atk', 'with-if', 'none'].includes(no.code))
            continue;
        const p = (raw.pay || []).find((x) => x.res === 'sorcery-points');
        const cost = p ? (typeof p.n === 'number' ? `${p.n} ${plural(p.n, 'единица', 'единицы', 'единиц')}` : 'единица за круг') : raw.hook === 'overchannel' && ctx.sheet.res[v.id] && ctx.sheet.res[v.id].left <= 0 ? 'ранит вас' : '';
        list.push({ id: key, n: raw.n || ((_b = v.src) === null || _b === void 0 ? void 0 : _b.n) || v.id, cost, meta });
    }
    return list;
}
function withWords(ctx, r, cmd) {
    var _a, _b, _c, _d, _e, _f;
    const names = [...(cmd.meta || []).map((m) => `mm-${m}`), ...(((_a = cmd.opts) === null || _a === void 0 ? void 0 : _a.with) || [])]
        .map((id) => { var _a, _b, _c, _d; return ((_b = (_a = ctx.rules.acts.get(id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.n) || ((_d = (_c = ctx.sheet.acts.find((v) => v.id === id)) === null || _c === void 0 ? void 0 : _c.src) === null || _d === void 0 ? void 0 : _d.n) || id; });
    if (!names.length)
        return '';
    const p = [`${names.join(', ')}${((_c = (_b = r.out) === null || _b === void 0 ? void 0 : _b.cast) === null || _c === void 0 ? void 0 : _c.max) ? ': урон по максимуму' : ''}.`];
    const h = (_d = r.out) === null || _d === void 0 ? void 0 : _d.selfHurt;
    if (h)
        p.push(`${((_f = (_e = ctx.rules.acts.get(h.by)) === null || _e === void 0 ? void 0 : _e.a) === null || _f === void 0 ? void 0 : _f.n) || h.by} ранила вас: ${h.n} некротического урона, сопротивление не помогает. Хиты уже уменьшены.`);
    return p.join(' ');
}
function withChips(ctx, box, rec) {
    const list = withList(ctx, rec);
    if (!list.length)
        return null;
    const on = new Set();
    box.append(el('p', 'drawer-foot', 'Изменить заклинание (по желанию):'));
    const row = el('div', 'ft-types ft-with');
    for (const x of list) {
        const chip = btn('ft-chip', () => {
            const was = on.has(x);
            if (was)
                on.delete(x);
            else
                on.add(x);
            chip.classList.toggle('is-on', !was);
            chip.setAttribute('aria-pressed', String(!was));
        });
        chip.dataset.with = x.id;
        chip.textContent = x.cost ? `${x.n} · ${x.cost}` : x.n;
        chip.setAttribute('aria-pressed', 'false');
        row.append(chip);
    }
    box.append(row);
    return () => ({ meta: [...on].filter((x) => x.meta).map((x) => x.id), with: [...on].filter((x) => !x.meta).map((x) => x.id) });
}
function withPicked(cmd, p) {
    let c = cmd;
    if (p.meta.length)
        c = { ...c, meta: p.meta };
    if (p.with.length)
        c = { ...c, opts: { ...(c.opts || {}), with: p.with } };
    return c;
}
export function castButtons(ctx, box, rec, sp, done, more, mode = {}) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m;
    const wrap = el('div', 'tk-cast');
    const out = el('div', 'ft-note');
    const pre = el('div', 'app-notice-pre');
    let card = null;
    const fam = mode.prep ? null : touchFamiliar(ctx, rec);
    let by;
    if (fam) {
        const chip = byChip(fam, false, (on) => {
            by = on ? fam.uid : undefined;
            chip.classList.toggle('is-on', on);
            chip.setAttribute('aria-pressed', String(on));
        });
        pre.append(chip);
    }
    const foes = [];
    const alive = (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.foes) || []).filter((f) => !f.down);
    if (rec.save && !rec.atk && !((_b = rec.eff) === null || _b === void 0 ? void 0 : _b.foe) && alive.length && !mode.prep) {
        pre.append(el('p', 'drawer-foot', 'По кому? Отметьте цели: урон и состояния лягут на них сами.'));
        const row = el('div', 'ft-types');
        for (const f of alive) {
            const chip = btn('ft-chip', () => {
                const i = foes.indexOf(f.id);
                if (i >= 0)
                    foes.splice(i, 1);
                else
                    foes.push(f.id);
                chip.classList.toggle('is-on', i < 0);
                chip.setAttribute('aria-pressed', String(i < 0));
            });
            chip.dataset.foe = f.id;
            chip.textContent = f.n;
            chip.setAttribute('aria-pressed', 'false');
            row.append(chip);
        }
        pre.append(row);
    }
    const picks = mode.held ? null : withChips(ctx, pre, rec);
    box.append(wrap, out);
    const add = (cmd) => wrap.append(useBtn(() => {
        if (!pre.childElementCount) {
            send(cmd);
            return;
        }
        card = notice(wrap, { title: `${mode.prep ? 'Подготовить' : 'Наложить'} «${rec.n}»`, body: pre, yes: mode.prep ? 'Подготовить' : 'Наложить', onYes: () => send(cmd), onNo: () => { card = null; } });
    }, { label: mode.prep ? 'Подготовить' : undefined }));
    let swapOk = false;
    const send = (c1) => {
        var _a, _b, _c, _d;
        const cx = picks ? withPicked(c1, picks()) : c1;
        const c0 = more ? { ...cx, ...more() } : mode.prep ? { ...cx, ready: mode.prep } : cx;
        if (!swapOk && concAsk(ctx, out, c0, () => { swapOk = true; send(c1); }))
            return;
        const c00 = foes.length && ((_a = c0.opts) === null || _a === void 0 ? void 0 : _a.foes) === undefined ? { ...c0, opts: { ...(c0.opts || {}), foes: [...foes] } } : c0;
        const c = by && ((_b = c00.opts) === null || _b === void 0 ? void 0 : _b.by) === undefined ? { ...c00, opts: { ...(c00.opts || {}), by } } : c00;
        const foe = pickedFoe(ctx);
        const eff = (_c = rec.eff) === null || _c === void 0 ? void 0 : _c.foe;
        const c2 = eff && foe && !((_d = c.opts) === null || _d === void 0 ? void 0 : _d.foe) ? { ...c, opts: { ...(c.opts || {}), foe } } : c;
        const cmd = mode.roll && ctx.adv && c2.adv === undefined ? { ...c2, adv: ctx.adv } : c2;
        let last = null;
        const finish = (r1, again = false) => {
            var _a;
            last = r1;
            if ((_a = r1.out) === null || _a === void 0 ? void 0 : _a.ask) {
                wrap.replaceChildren();
                askThen(ctx, out, r1.out.ask, done);
                return;
            }
            done(r1, cmd, again);
            if (!mode.prep)
                for (const ev of castEvents(ctx, r1))
                    afterRolls(ctx, box, ev);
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
    const choose = (cmd) => { if (card)
        card.run(() => send(cmd));
    else
        send(cmd); };
    if (mode.held) {
        add({ t: 'cast', spell: rec.id, held: true });
        return;
    }
    const sh = ctx.sheet;
    const inFight = !!((_c = ctx.hero.state) === null || _c === void 0 ? void 0 : _c.turn);
    const ways = castWays(sh, ctx.rules, rec.id).filter((w) => {
        var _a, _b;
        return !(mode.prep && (w.via === 'act' || w.via === 'ritual' || w.via === 'alt'))
            && !(w.via === 'ritual' && !w.quick && inFight)
            && !(w.via === 'alt' && !w.ok && ((_a = w.left) !== null && _a !== void 0 ? _a : 0) >= ((_b = w.price) !== null && _b !== void 0 ? _b : 1));
    });
    if (!rec.lvl) {
        if (ways.length || sp)
            add(((_d = ways.find((w) => w.via === 'free')) === null || _d === void 0 ? void 0 : _d.cmd) || { t: 'cast', spell: rec.id });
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
            let name;
            if (ref && hasDesc(ctx, ref)) {
                const s = el('span', 'desc-link', n);
                s.setAttribute('role', 'button');
                s.tabIndex = 0;
                s.dataset.desc = ref;
                name = s;
            }
            else
                name = nameNode(n, '', true);
            return [lead + ' · ', name];
        };
        const waysOf = (v) => ways.filter((w) => w.via === v);
        const from = (w) => (w.from ? ' · ' + w.from : '');
        for (const w of waysOf('free')) {
            const lvl = (_e = w.lvl) !== null && _e !== void 0 ? _e : rec.lvl;
            way(el('i', 'way-inf', '∞'), titleOf('Без ячейки', w.from), `Сколько угодно раз, только ${roman(lvl)} кругом: усилить нельзя.`, w.cmd, false);
        }
        for (const w of waysOf('res')) {
            const r = (_f = sh.res) === null || _f === void 0 ? void 0 : _f[(w.res)];
            if (!r)
                continue;
            const n = ((_g = r.src) === null || _g === void 0 ? void 0 : _g.n) || w.from || '';
            const times = timesWords(r);
            way(resPipsEl((w.res), r), titleOf('Своим запасом', n, r.src), r.left ? `Ячейка заклинаний не тратится, тратится ${times}: ${leftOf(r.left, r.max)}. ${backWords(r)}`.trim()
                : `Ячейка заклинаний не тратится, но ${times} уже потрачен. ${backWords(r)}`.trim(), w.cmd);
        }
        for (const w of waysOf('pact')) {
            way(resPipsEl((w.res), { left: (_h = w.left) !== null && _h !== void 0 ? _h : 0, max: (_j = w.max) !== null && _j !== void 0 ? _j : 0 }), `Ячейкой договора · ${roman((_k = w.lvl) !== null && _k !== void 0 ? _k : rec.lvl)} круг`, w.left ? `Осталось ${w.left} из ${w.max}. Вернётся после короткого или долгого отдыха.` : 'Потрачено. Вернётся после короткого или долгого отдыха.', w.cmd);
        }
        for (const w of waysOf('alt')) {
            const r = w.res ? (_l = sh.res) === null || _l === void 0 ? void 0 : _l[w.res] : null;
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
                const t = btn('slot-tile', () => choose({ ...slotWay.cmd, slot: sl.lvl }));
                t.dataset.lvl = String(sl.lvl);
                t.setAttribute('aria-label', `${mode.prep ? 'Подготовить ячейкой' : 'Ячейкой'} ${roman(sl.lvl)} круга, ${leftOf(sl.left, sl.max)}`);
                if (!sl.left)
                    t.disabled = true;
                const pips = el('span', 'pips');
                for (let i = 0; i < sl.max; i++) {
                    const p = el('i', 'pip rs rs-slot');
                    if (i >= sl.left)
                        p.classList.add('is-spent');
                    pips.append(p);
                }
                t.append(el('b', 'tk-lvl', roman(sl.lvl)), pips);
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
            const r = w.quick && w.res ? (_m = sh.res) === null || _m === void 0 ? void 0 : _m[w.res] : null;
            if (r)
                way(resPipsEl((w.res), r), 'Быстрым ритуалом', `Ячейка не тратится, время обычное: ${spellFacts(rec).time}. ${leftOf(r.left, r.max)}. ${backWords(r)}`.trim(), w.cmd);
            else
                way(el('i', 'way-inf', '◷'), w.n === 'ритуалом' ? 'Ритуалом' : 'Ритуалом из книги', `Ячейка не тратится. Займёт ${minsWords(ritualMins(rec))}.`, w.cmd);
        }
        const spendMark = () => {
            var _a, _b, _c, _d, _e;
            if (ok.some((x) => x.left)) {
                const m = el('i', 'pip rs rs-slot');
                return m;
            }
            const live = ways.filter((w) => w.ok && w.via !== 'slot');
            if (live.length !== 1)
                return null;
            const w = live[0];
            const r = w.res ? (_a = sh.res) === null || _a === void 0 ? void 0 : _a[w.res] : null;
            if (w.via === 'res' && r && ((_b = r.src) === null || _b === void 0 ? void 0 : _b.kind) === 'race')
                return raceSign(((_c = ctx.hero.build) === null || _c === void 0 ? void 0 : _c.race) || 'human', r.left > 0);
            if (w.via === 'res' && r)
                return resPipsEl((w.res), r);
            if (w.via === 'pact')
                return resPipsEl((w.res), { left: (_d = w.left) !== null && _d !== void 0 ? _d : 0, max: (_e = w.max) !== null && _e !== void 0 ? _e : 0 });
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
            }, { label: mode.prep ? 'Подготовить' : undefined, mark: rite ? null : spendMark(), say: rite ? 'провести ритуал, ячейка не тратится' : 'потратится ячейка или запас, выбор в окошке' }));
        }
    }
    const all = wrap.childElementCount || !inFight ? [] : castWays(sh, ctx.rules, rec.id);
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
export function touchFamiliar(ctx, rec) {
    if (!rec || rec.range !== 'touch')
        return null;
    return (ctx.sheet.sum || []).find((s) => s.kind === 'familiar' && !s.away) || null;
}
function byChip(fam, on, flip) {
    const b = btn('ft-chip ft-by', () => flip(b.getAttribute('aria-pressed') !== 'true'));
    b.textContent = `Через фамильяра: ${fam.n} (его реакция)`;
    b.setAttribute('aria-pressed', String(on));
    if (on)
        b.classList.add('is-on');
    return b;
}
function moreBlock(ctx) {
    const block = el('section', 'ft-block ft-more');
    const head = el('div', 'ft-bhead');
    head.append(el('h2', 'tk-title', 'Заклинания и умения'));
    const slots = (ctx.sheet.slots || []).filter((x) => x.max > 0);
    if (slots.length) {
        const row = btn('tk-slots', () => slotsSheet(ctx));
        row.setAttribute('aria-label', 'Ячейки заклинаний');
        for (const x of slots) {
            const g = el('span', 'tk-slot');
            g.append(el('b', '', roman(x.lvl)));
            const pips = el('span', 'pips');
            for (let i = 0; i < x.max; i++) {
                const p = el('i', 'pip pip-gem rs rs-slot');
                if (i >= x.left)
                    p.classList.add('is-spent');
                pips.append(p);
            }
            g.append(pips);
            row.append(g);
        }
        head.append(row);
    }
    block.append(head);
    const grid = el('div', 'ft-grid');
    block.append(grid);
    const list = moreList(ctx);
    return { block, grid, items: list.map((x) => () => moreCard(ctx, x)), more: () => moreAllSheet(ctx, list) };
}
function moreCard(ctx, x) {
    return tile(ctx, x, () => (x.kind === 'spell' ? spellSheet(ctx, x) : actSheet(ctx, x.act)));
}
function oppCard(ctx) {
    return tileEl({ kind: 'basic', id: 'opportunity', n: 'Провоцированная атака', lvl: 0, cost: 'reaction', gist: 'враг уходит от вас', res: null, spent: !costOpen(ctx, 'reaction') }, () => basicSheet(ctx, undefined, 'opportunity'));
}
const TRIG_SHORT = { hit: 'по вам попали', 'hit-melee': 'по вам попали', damage: 'вас ранили', 'damage-elemental': 'урон стихией', 'see-cast': 'враг колдует', 'magic-missile': 'в вас Волшебная стрела', attacked: 'вас атакуют', zero: 'хиты на нуле', 'fail-save': 'провал спасброска', save: 'враг заставил делать спасбросок', 'ally-hit': 'по союзнику попали', leave: 'враг уходит' };
function moreAllSheet(ctx, list) {
    ctx.drawer.show({
        title: 'Заклинания и умения', sub: `${list.length} в бою`,
        body: (box) => {
            const g = el('div', 'tk-list');
            for (const x of list)
                g.append(moreCard(ctx, x));
            box.append(g);
        },
    });
}
export function useTile(mark, t, sub, onTap, off) {
    const b = btn('way-tile', onTap);
    if (off)
        b.disabled = true;
    const m = el('span', 'way-mark');
    m.append(mark);
    const head = el('b', '');
    head.append(...[].concat((t)));
    const tx = el('span', 'way-tx');
    tx.append(head, el('small', '', sub));
    b.append(m, tx);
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
export function spellSheet(ctx, x, mode = {}) {
    var _a, _b;
    const { rec, sp } = x;
    const f = spellFacts(rec, (_b = (_a = ctx.sheet.attacks) === null || _a === void 0 ? void 0 : _a.find((a) => a.with === rec.id)) === null || _b === void 0 ? void 0 : _b.far);
    const ways = mode.held ? [] : castWays(ctx.sheet, ctx.rules, rec.id);
    const rite = ways.length > 0 && ways.every((w) => w.via === 'ritual') ? `ритуал, ${minsWords(ritualMins(rec))}` : '';
    if (rite)
        f.time = rite;
    ctx.drawer.push({
        title: rec.n, sub: [mode.held ? 'подготовленное заклинание' : mode.book ? 'в книге, не подготовлено' : '', rec.lvl ? `${roman(rec.lvl)} круг` : 'заговор', mode.held ? COST_WORDS.reaction : rite || COST_WORDS[rec.time] || f.time, rec.conc ? 'концентрация' : ''].filter(Boolean).join(' · '),
        marks: mode.held ? [] : marksOf(ctx, mode.book ? { kind: 'book', rec } : { kind: 'spell', rec, sp, srcs: x.srcs }),
        body: (box) => {
            var _a, _b;
            const facts = el('dl', 'tk-facts');
            for (const [k, v] of [['Время', f.time], ['Дальность', f.range], ['Длительность', f.dur], ['Компоненты', f.comp]])
                if (v)
                    facts.append(el('dt', '', k), el('dd', '', v));
            if (rec.when)
                facts.append(el('dt', '', 'Когда'), el('dd', '', [].concat(rec.when).map((w) => TRIG_SHORT[w]).filter(Boolean).join(', ')));
            box.append(facts);
            const t = spellTexts[rec.id];
            if (t === null || t === void 0 ? void 0 : t.f)
                sayMarked(box, t.f);
            else if (t === null || t === void 0 ? void 0 : t.s)
                sayMarked(box, t.s);
            if (t === null || t === void 0 ? void 0 : t.up)
                sayMarked(box, t.up);
            if (mode.book)
                say(box, 'Сейчас его можно провести ритуалом прямо из книги. Чтобы накладывать ячейкой, подготовьте его после продолжительного отдыха.');
            const flow = el('div', 'ft-flow');
            actsOf(box).append(flow);
            (_a = ctx.useFlow) === null || _a === void 0 ? void 0 : _a.call(ctx, flow, { name: rec.n, tile: useHead(tileOf(ctx, mode.book ? { kind: 'book', rec } : { kind: 'spell', rec, sp }), 'spell:' + rec.id) });
            useMark(flow, true);
            delete flow.dataset.surge;
            const fl = ((_b = rec.eff) === null || _b === void 0 ? void 0 : _b.foe) ? foeLine(ctx) : '';
            if (fl)
                flow.append(el('p', 'drawer-foot', fl));
            castButtons(ctx, flow, rec, sp, (r, cmd) => {
                var _a, _b;
                const { slot, via } = r.out.cast || {};
                const how = mode.held ? `выпущено${slot ? `, ${roman(slot)} круг` : ''}`
                    : via === 'ritual' ? `ритуал проведён${cmd.quick ? '' : ` за ${minsWords(ritualMins(rec))}`}, ячейка не потрачена`
                        : `наложено${slot ? (via === 'slot' || via === 'pact' ? `, ячейка ${roman(slot)} круга` : `, ${roman(slot)} круг`) : ''}`;
                flow.replaceChildren(el('p', 'ft-note', `${rec.n}: ${how}.${rollsLine(ctx, r)}`));
                useMark(flow, false);
                if ((_a = r.out.cast) === null || _a === void 0 ? void 0 : _a.surgeAsk) {
                    if (inWin(flow))
                        flow.dataset.surge = '1';
                    else
                        flow.append(surgeAsk(ctx, flow));
                }
                if ((_b = r.out.cast) === null || _b === void 0 ? void 0 : _b.grant)
                    grantAtks(ctx, flow, r.out.cast.grant);
                useTail(ctx, flow, false);
            }, undefined, mode);
        },
    });
}
export function actSheet(ctx, a, note, done) {
    var _a, _b, _c, _d;
    if (a.item && a.spell) {
        itemSpellSheet(ctx, a, note);
        return;
    }
    const asRow = a.row && !done ? (ctx.sheet.attacks || []).find((x) => x.kind === 'act' && x.act === a.id) : null;
    if (asRow) {
        atkSheet(ctx, asRow);
        return;
    }
    const t = actText(a);
    const def = ((_c = (_b = (_a = ctx.rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a) || {};
    ctx.drawer.push({
        title: actN(a), sub: [...new Set([COST_WORDS[a.cost] || '', actHint(ctx, a)])].filter(Boolean).join(' · '),
        pips: a.res && ((_d = ctx.sheet.res) === null || _d === void 0 ? void 0 : _d[a.res]) && !(a.item && a.spell) ? { id: a.res, r: ctx.sheet.res[a.res] } : null,
        marks: marksOf(ctx, { kind: 'act', act: a }),
        body: (box) => {
            var _a, _b;
            if (note)
                box.append(el('p', 'ft-note', note));
            const og = originBox(ctx, actOrigin(ctx, a, actN(a)), actN(a), true);
            if (og)
                box.append(og);
            if (t === null || t === void 0 ? void 0 : t.f)
                sayMarked(box, t.f);
            else if (t === null || t === void 0 ? void 0 : t.s)
                sayMarked(box, t.s);
            else if (a.note)
                say(box, a.note);
            if (t === null || t === void 0 ? void 0 : t.up)
                sayMarked(box, t.up);
            const sv = saveWords(ctx, a, done);
            if (sv)
                box.append(el('p', 'drawer-foot act-save', sv));
            const top = actsOf(box);
            if (done && actAfter(ctx, top, a, done))
                return;
            const out = el('div', 'ft-note');
            const flow = ((_a = ctx.useOn) === null || _a === void 0 ? void 0 : _a.call(ctx)) ? el('div', 'ft-flow') : null;
            const host = flow || top;
            if (flow) {
                top.append(flow);
                (_b = ctx.useFlow) === null || _b === void 0 ? void 0 : _b.call(ctx, flow, { name: actN(a), tile: useHead(tileOf(ctx, { kind: 'act', act: a }), actRef(ctx, a)), steps: blowSteps(ctx, a) });
                useMark(flow, true);
            }
            const blow = ({ end: (r1) => actDone(ctx, (flow), a, `${actN(a)}: готово.${actRollWords(ctx, r1)}`, r1) });
            let swapOk = false;
            const send = (c, then) => {
                if (!swapOk && concAsk(ctx, out, c, () => { swapOk = true; send(c, then); }))
                    return;
                const shown = (r1) => { if (!blowNext(ctx, flow, a, r1, blow))
                    blow.end(r1); };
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
                    noLine(ctx, out, r.no, () => actSheet(ctx, a));
                    return;
                }
                ctx.redraw();
                if (then) {
                    then(r);
                    return;
                }
                if (flow && inWin(flow)) {
                    shown(r);
                    return;
                }
                actSheet(ctx, a, `${actN(a)}: готово.${actRollWords(ctx, r)}`, r);
            };
            const next = done ? tableNext(ctx, done) : null;
            if (next) {
                top.append(el('p', 'drawer-foot', `Выпало: «${actN(next)}». Заряд уже потрачен.`), useBtn(() => actSheet(ctx, next)));
                return;
            }
            if (def.cost === 'auto' || a.cost === 'auto') {
                const p = el('p', 'drawer-foot auto-note');
                p.append(autoMark(), ' ', autoWords(ctx, a));
                top.append(p);
                return;
            }
            if (def.check) {
                actChecks(ctx, host, a, def.check, send, out);
                return;
            }
            if (def.alter && (a.id.startsWith('mm-') || ([]).concat(def.when || []).includes('cast'))) {
                box.append(el('p', 'drawer-foot act-with', 'Отмечается на самом заклинании: откройте заклинание и включите это умение над кнопками «Наложить». Цена спишется вместе с заклинанием.'));
                return;
            }
            const costs = spendOf(ctx, a);
            const c = costs[0];
            const spendSay = c ? (c.r.left ? `запас «${c.r.n || actN(a)}», ${leftOf(c.r.left, c.r.max)}, уйдёт ${c.n}` : `запас «${c.r.n || actN(a)}» потрачен`) : undefined;
            host.append(useBtn(() => send({ t: 'use', act: a.id }), { mark: spendMarkOf(ctx, a), spent: !!c && !c.r.left, say: spendSay }), out);
        },
    });
}
function actDone(ctx, flow, a, say, r) {
    var _a, _b, _c, _d, _e;
    flow.replaceChildren(el('p', 'ft-note', say));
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
    if (next) {
        flow.append(el('p', 'drawer-foot', `Выпало: «${actN(next)}». Заряд уже потрачен.`), useBtn(() => actSheet(ctx, next), { label: `Использовать «${actN(next)}»` }));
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
    const parts = Object.entries(sum).map(([k, v]) => ` ${ROLL_KIND[k]} ${v}.`);
    return parts.join('') + tableWords(ctx, r) + rollsLine(ctx, { out: { cast: r.out.cast, dmg: r.out.dmg } });
}
export function tableWords(ctx, r) {
    const row = tableRow(ctx, r);
    return row ? ` По таблице: ${row[2]}.` : '';
}
function tableNext(ctx, r) {
    var _a;
    const id = (_a = tableRow(ctx, r)) === null || _a === void 0 ? void 0 : _a[3];
    return id ? (ctx.sheet.acts || []).find((a) => a.id === id) || null : null;
}
function tableRow(ctx, r) {
    var _a, _b, _c, _d, _e;
    const id = (_b = (_a = r.out) === null || _a === void 0 ? void 0 : _a.use) === null || _b === void 0 ? void 0 : _b.act;
    const def = id ? (_e = (_d = (_c = ctx.rules.acts) === null || _c === void 0 ? void 0 : _c.get) === null || _d === void 0 ? void 0 : _d.call(_c, id)) === null || _e === void 0 ? void 0 : _e.a : null;
    if (!(def === null || def === void 0 ? void 0 : def.table))
        return null;
    const die = (r.out.use.rolls || []).map((x) => logOf(ctx, x)).find((e) => (e === null || e === void 0 ? void 0 : e.kind) === 'die');
    if (!die)
        return null;
    return def.table.find((t) => die.total >= t[0] && die.total <= t[1]) || null;
}
export function saveWords(ctx, a, done) {
    var _a, _b, _c, _d, _e, _f;
    const s = a.save;
    if (!s)
        return '';
    const abs = ([]).concat(s.ab || []);
    const ab = abs.length > 2 ? 'той характеристикой, которой колдует' : abs.map((x) => AB_SAVE[(x)] || x).join(' или ');
    const dc = (_a = s.dc) !== null && _a !== void 0 ? _a : (_d = (_c = (_b = done === null || done === void 0 ? void 0 : done.out) === null || _b === void 0 ? void 0 : _b.use) === null || _c === void 0 ? void 0 : _c.save) === null || _d === void 0 ? void 0 : _d.dc;
    const head = `Цель бросает спасбросок ${ab}${dc != null ? `, Сл ${dc}` : ', Сл считается в момент действия'}.`;
    const dmg = (((_f = (_e = done === null || done === void 0 ? void 0 : done.out) === null || _e === void 0 ? void 0 : _e.use) === null || _f === void 0 ? void 0 : _f.rolls) || []).map((id) => logOf(ctx, id)).filter((e) => (e === null || e === void 0 ? void 0 : e.kind) === 'dmg').reduce((n, e) => n + e.total, 0);
    const fail = s.fail ? ` Провалила — ${s.fail}.` : '';
    if (!dmg)
        return head + (s.half ? ' При успехе урон вдвое меньше.' : '') + fail + ' Назовите Сл мастеру.';
    if (s.full)
        return s.fail ? `${head}${fail} Спаслась — ${dmg} урона.` : `${head} Урон ${dmg} проходит в любом случае, спасбросок решает остальное.`;
    return `${head} Провалила — ${dmg} урона${s.fail ? ` и ${s.fail}` : ''}, спаслась — ${s.half ? Math.floor(dmg / 2) : 0}.`;
}
function actAfter(ctx, box, a, r) {
    var _a, _b, _c, _d, _e, _f;
    const def = (_c = (_b = (_a = ctx.rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a;
    const then = ((_d = r.out) === null || _d === void 0 ? void 0 : _d.then) ? (ctx.sheet.attacks || []).find((x) => x.kind === 'act' && x.act === r.out.then) : null;
    if (then) {
        box.append(el('p', 'drawer-foot', 'Атака этим же действием уже оплачена:'));
        const list = el('div', 'tk-list act-atks');
        list.append(atkCard(ctx, then));
        box.append(list);
        return true;
    }
    const g = ((_e = r.out) === null || _e === void 0 ? void 0 : _e.grant) || (!((_f = ctx.hero.state) === null || _f === void 0 ? void 0 : _f.turn) && (def === null || def === void 0 ? void 0 : def.grant));
    if (!g)
        return false;
    return grantAtks(ctx, box, g);
}
function grantAtks(ctx, box, g) {
    var _a, _b, _c, _d, _e;
    const fit = attackList(ctx).filter((x) => held(ctx, x) && x.kind !== 'spell' && grantOk(g.only, x));
    if (!fit.length)
        return false;
    const n = (_e = (_d = (_c = (_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn) === null || _b === void 0 ? void 0 : _b.used) === null || _c === void 0 ? void 0 : _c.grant) === null || _d === void 0 ? void 0 : _d.n) !== null && _e !== void 0 ? _e : g.n;
    box.append(el('p', 'drawer-foot', n > 1 ? `Оплачено атак: ${n}. Выберите, чем бить:` : 'Атака оплачена. Выберите, чем бить:'));
    const list = el('div', 'tk-list act-atks');
    for (const x of fit)
        list.append(atkCard(ctx, x));
    box.append(list);
    return true;
}
function actChecks(ctx, box, a, spec, send, out) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
    const vs = ([]).concat(spec.vs || []);
    if (vs.length)
        box.append(el('p', 'drawer-foot', `Против проверки цели: ${vs.map((id) => skillName(id)).join(' или ')}. Мастер бросает за неё.`));
    if (spec.adv)
        box.append(el('p', 'drawer-foot', 'Проверка идёт с преимуществом.'));
    if (spec.dc)
        box.append(el('p', 'drawer-foot', `Нужно ${spec.dc} или больше.`));
    const list = el('div', 'rolls ft-brolls act-rolls');
    const foot = el('div', 'rr-box');
    const sk = formNow(ctx) && ((_a = ctx.sheet.form) === null || _a === void 0 ? void 0 : _a.skills) ? ctx.sheet.form.skills : ctx.sheet.skills;
    for (const id of ([]).concat(spec.skill)) {
        const isAb = (ABILITIES).includes(id);
        const k = isAb ? { v: (_f = (_d = (formNow(ctx) && ((_c = (_b = ctx.sheet.form) === null || _b === void 0 ? void 0 : _b.checks) === null || _c === void 0 ? void 0 : _c[id]))) !== null && _d !== void 0 ? _d : (_e = ctx.sheet.checks) === null || _e === void 0 ? void 0 : _e[id]) !== null && _f !== void 0 ? _f : 0, prof: 0 } : (sk === null || sk === void 0 ? void 0 : sk[id]) || { v: 0, prof: 0 };
        const res = el('span', 'roll-out');
        const b = btn('roll', () => {
            out.replaceChildren();
            let die = 0;
            const shown = (r) => {
                var _a;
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
                else if (spec.dc)
                    out.textContent = total >= spec.dc ? `Успех: ${total}${plus}, нужно было ${spec.dc}.` : `Провал: ${total}${plus}, нужно было ${spec.dc}.`;
                else
                    out.textContent = `Назовите итог мастеру: ${total}${plus}.`;
            };
            send({ t: 'use', act: a.id }, (r0) => {
                var _a, _b, _c;
                die = (((_b = (_a = r0.out) === null || _a === void 0 ? void 0 : _a.use) === null || _b === void 0 ? void 0 : _b.rolls) || []).map((id) => logOf(ctx, id)).filter((e) => (e === null || e === void 0 ? void 0 : e.kind) === 'die').reduce((n, e) => n + e.total, 0);
                const adv = spec.adv ? Math.max(1, ctx.adv || 0) : ctx.adv;
                const cmd = isAb ? { t: 'roll.check', ab: id, ...(adv ? { adv } : {}) } : { t: 'roll.check', ab: (_c = (SKILLS)[id]) === null || _c === void 0 ? void 0 : _c.ab, skill: id, ...(adv ? { adv } : {}) };
                const r = ctx.play(cmd, (r2) => shown(r2));
                ctx.redraw();
                if (!r.no)
                    shown(r);
                else
                    noLine(ctx, out, r.no, () => actSheet(ctx, a));
            });
        });
        b.dataset.skill = id;
        const n = el('span', 'roll-n');
        n.append(el('i', 'prof prof-' + String(k.prof || 0).replace('.', '_')), skillName(id));
        b.append(n, el('b', 'roll-v', signed(k.v || 0)), res);
        list.append(b);
    }
    box.append(list, foot);
    if ((_k = (_j = (_h = (_g = ctx.rules.acts) === null || _g === void 0 ? void 0 : _g.get) === null || _h === void 0 ? void 0 : _h.call(_g, a.id)) === null || _j === void 0 ? void 0 : _j.a) === null || _k === void 0 ? void 0 : _k.roll) {
        const only = btn('go go-2', () => send({ t: 'use', act: a.id }));
        only.textContent = 'Только бросить кость';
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
    const win = btn('ft-chip use-go', () => { out.replaceChildren(el('span', '', 'Победа: умение действует.')); end(); });
    win.textContent = 'Победил';
    const lose = btn('ft-chip use-go', () => {
        var _a;
        const on = (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).find((x) => x.id === a.id);
        if (on) {
            ctx.play({ t: 'act.end', id: a.id });
            ctx.redraw();
        }
        out.replaceChildren(el('span', '', 'Не вышло: умение не подействовало, цена потрачена.'));
        end();
    });
    lose.textContent = 'Не вышло';
    row.append(win, lose);
    out.append(row);
}
function itemSpellSheet(ctx, a, note) {
    var _a, _b, _c;
    const rec = ctx.rules.spells.get(a.spell);
    const f = spellFacts(rec, (_b = (_a = ctx.sheet.attacks) === null || _a === void 0 ? void 0 : _a.find((a) => a.with === rec.id)) === null || _b === void 0 ? void 0 : _b.far);
    ctx.drawer.push({
        title: a.n, sub: [(_c = a.src) === null || _c === void 0 ? void 0 : _c.n, COST_WORDS[a.cost] || f.time].filter(Boolean).join(' · '),
        marks: marksOf(ctx, { kind: 'act', act: a }),
        body: (box) => {
            var _a, _b, _c, _d;
            if (note)
                box.append(el('p', 'ft-note', note));
            const facts = el('dl', 'tk-facts');
            const sv = rec.save ? (a.dc !== undefined ? `Сл ${a.dc} (вещи)` : 'Сл ваша') : '';
            const ch = (_a = ctx.sheet.charges) === null || _a === void 0 ? void 0 : _a[a.item];
            for (const [k, v] of [['Из вещи', (_b = a.src) === null || _b === void 0 ? void 0 : _b.n], ['Цена', spellCost(ctx, a)], ['Заряды', ch ? leftOf(ch.left, ch.max) : ''], ['Спасбросок', sv], ['Атака', a.hit !== undefined ? `+${a.hit} (вещи)` : ''],
                ['Дальность', f.range], ['Длительность', f.dur]])
                if (v)
                    facts.append(el('dt', '', k), el('dd', '', v));
            box.append(facts);
            const t = spellTexts[rec.id];
            if (t === null || t === void 0 ? void 0 : t.f)
                sayMarked(box, t.f);
            else if (t === null || t === void 0 ? void 0 : t.s)
                sayMarked(box, t.s);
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
                itemSpellSheet(ctx, a, castWords(ctx, a, r));
            });
        },
    });
}
function readyNow(ctx) {
    var _a;
    return (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).find((a) => a.id === 'ready' && a.src === 'basic') || null;
}
function footRow(ctx) {
    var _a;
    const row = el('div', 'row ft-foot');
    const m = btn('ft-basic ft-onme has-ic', () => othersSheet(ctx, () => nowSheet(ctx)));
    m.append(lineIcon('act-on-me', 'ft-basic-ic'));
    const mt = el('span', 'ft-basic-t');
    mt.append(el('span', 'ft-basic-n', 'На меня наложили…'), el('span', 'ft-basic-h', 'Благословение, Вдохновение барда'));
    m.append(mt, el('span', 'ft-basic-more', '›'));
    const on = [...(((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.cond) || []).map((c) => CONDITIONS[c.id]), ctx.sheet.exh ? `Истощение ${ctx.sheet.exh}` : ''].filter(Boolean);
    const c = btn('ft-basic ft-cond has-ic', () => condSheet(ctx));
    c.append(lineIcon('cond', 'ft-basic-ic'));
    const ct = el('span', 'ft-basic-t');
    ct.append(el('span', 'ft-basic-n', 'Состояния'));
    if (on.length) {
        c.classList.add('has-on');
        ct.append(el('span', 'ft-basic-h is-on', on.join(', ')));
    }
    c.append(ct, el('span', 'ft-basic-more', '›'));
    row.append(m, c);
    row.classList.add('is-two');
    if (ctx.openMagic) {
        const a = btn('ft-basic ft-allmg has-ic', () => ctx.openMagic());
        const ic = tabIcon('book');
        ic.classList.add('ft-basic-ic');
        const at = el('span', 'ft-basic-t');
        at.append(el('span', 'ft-basic-n', 'Все умения'));
        a.append(ic, at, el('span', 'ft-basic-more', '›'));
        row.append(a);
        row.classList.add('is-three');
    }
    row.style.setProperty('--ft-foot-n', String(row.children.length));
    return row;
}
function actsBtn(ctx) {
    var _a;
    const b = btn('ft-basic has-ic', () => basicSheet(ctx));
    const sign = costSign('action');
    if (sign)
        b.append(sign);
    const t = el('span', 'ft-basic-t');
    const rd = readyNow(ctx);
    t.append(el('span', 'ft-basic-n', 'Общие действия'), el('span', 'ft-basic-h', rd ? `Подготовлено: ${((_a = rd.opts) === null || _a === void 0 ? void 0 : _a.when) || ''}` : 'Рывок, Отход, Захват, Подготовка и другие'));
    b.append(t, el('span', 'ft-basic-more', 'все ›'));
    if (!costOpen(ctx, 'action') && !costOpen(ctx, 'reaction'))
        b.classList.add('is-spent');
    if (rd)
        b.classList.add('is-ready');
    return b;
}
const BASIC_MEANING = [
    { k: 'guard', n: 'Защититься', ids: ['dodge', 'cover-half', 'cover-three'] },
    { k: 'move', n: 'Двигаться', ids: ['dash', 'disengage'] },
    { k: 'wait', n: 'Ждать', ids: ['ready'] },
    { k: 'wrestle', n: 'Бороться', ids: ['grapple', 'shove', 'escape'] },
    { k: 'reaction', n: 'Реакцией', ids: ['opportunity'] },
    { k: 'aid', n: 'Помочь', ids: ['help', 'stabilize'] },
    { k: 'item', n: 'Предмет', ids: ['use-object'] },
    { k: 'look', n: 'Спрятаться и искать', ids: ['hide', 'search'] },
];
const BASIC_COST = { grapple: 'attack', shove: 'attack', 'cover-half': 'free', 'cover-three': 'free', opportunity: 'reaction' };
const BASIC_COST_WORDS = { action: 'тратит действие', attack: 'вместо одной атаки действия «Атака»', free: 'ничего не тратит', reaction: 'тратит реакцию' };
const READY_WHAT = { attack: 'Атака', spell: 'Заклинание', move: 'Перемещение', other: 'Другое' };
export function basicSheet(ctx, note, open) {
    const ts = turnState(ctx);
    const theirs = !!ts && !ts.me;
    const a0 = open ? BASIC_ACTS.find((x) => x.id === open) : null;
    if (a0) {
        ctx.drawer.push({
            title: a0.n, sub: BASIC_COST_WORDS[BASIC_COST[a0.id] || 'action'],
            body: (box) => {
                const wrap = el('div', 'ft-acts is-detail');
                wrap.append(basicRow(ctx, a0, true));
                box.append(wrap);
            },
        });
        return;
    }
    let groups = BASIC_MEANING;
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
            const rd = readyNow(ctx);
            if (rd)
                wrap.append(readyCard(ctx, rd));
            const grid = el('div', 'ft-bgroups');
            for (const g of groups) {
                const ids = g.ids.filter((id) => id !== 'escape' || grappled);
                if (!ids.length)
                    continue;
                const sec = el('div', 'ft-bgroup');
                sec.dataset.group = g.k;
                sec.style.setProperty('--n', String(ids.length));
                const h = el('div', 'ft-bgroup-h');
                h.append(el('span', '', g.n));
                const tiles = el('div', 'ft-btiles');
                for (const id of ids) {
                    const a = BASIC_ACTS.find((x) => x.id === id);
                    if (a)
                        tiles.append(basicTile(ctx, a));
                }
                sec.append(h, tiles);
                grid.append(sec);
            }
            wrap.append(grid);
            box.append(wrap);
            fitLabels(grid, '.ft-bact-t b', '--bt-fit', (n) => {
                const h = (n.closest('.ft-bact-h'));
                const cs = getComputedStyle(h);
                return h.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
            });
        },
    });
}
function costLegend() {
    const row = el('div', 'ft-legend');
    for (const [k, n] of [['action', 'действие'], ['reaction', 'реакция'], ['free', 'бесплатно']]) {
        const s = el('span', 'ft-legend-i');
        s.dataset.cost = k;
        s.textContent = n;
        const rule = k === 'action' ? 'action' : k === 'reaction' ? 'reaction' : '';
        if (rule) {
            s.dataset.desc = 'rule:' + rule;
            s.setAttribute('role', 'button');
            s.classList.add('mk-desc');
        }
        row.append(s);
    }
    return row;
}
function basicTile(ctx, a) {
    const cost = BASIC_COST[a.id] || 'action';
    const card = el('div', 'ft-bact');
    card.dataset.basic = a.id;
    card.dataset.cost = cost;
    const head = btn('ft-bact-h', () => basicSheet(ctx, undefined, a.id));
    head.setAttribute('aria-expanded', 'false');
    const t = el('span', 'ft-bact-t');
    t.append(el('b', 'ft-bact-n', a.n));
    const c = cost === 'attack' ? 'action' : cost;
    const sign = costSign(c);
    if (sign)
        head.append(sign);
    head.append(lineIcon(`act-${a.id}`, 'ft-bact-ic'), t);
    if ((c === 'action' || c === 'reaction') && !costOpen(ctx, c))
        card.classList.add('is-spent');
    card.append(head);
    return card;
}
function basicRow(ctx, a, on) {
    const card = el('div', 'ft-bact');
    card.dataset.basic = a.id;
    card.dataset.cost = BASIC_COST[a.id] || 'action';
    const body = el('div', 'ft-bact-b');
    const top = el('div', 'ft-bact-top');
    top.append(lineIcon(`act-${a.id}`, 'ft-bact-ic'), el('p', 'drawer-text', BASIC_TEXT[a.id] || a.note || ''));
    body.append(top);
    const out = el('div', 'ft-note');
    if (a.id === 'opportunity')
        oppBody(ctx, body, out);
    else if (a.id === 'ready')
        readyBody(ctx, body, out);
    else if (BASIC_ROLLS[a.id])
        basicRolls(ctx, a, body, out);
    else {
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
            basicSheet(ctx, basicDone(a, r));
        };
        if (BASIC_GO[a.id])
            body.append(el('p', 'drawer-foot ft-bact-what', BASIC_GO[a.id]));
        body.append(useBtn(() => send({ t: 'use', act: a.id })));
        if (a.id === 'use-object') {
            const bag = btn('go go-2', () => { ctx.drawer.hide(); ctx.go('bag'); });
            bag.textContent = 'Открыть сумку';
            body.append(bag);
        }
    }
    body.append(out);
    if (on)
        card.classList.add('is-open');
    card.append(body);
    return card;
}
const BASIC_GO = {
    dash: 'Рывок: скорость вдвое на этот ход',
    disengage: 'Отойти без провоцированных атак',
    dodge: 'Уклоняться до начала своего хода',
    help: 'Помочь: тратит действие',
    'use-object': 'Потратить действие на предмет',
    'cover-half': 'Встать за укрытие: +2 к КД',
    'cover-three': 'Встать за укрытие: +5 к КД',
};
const BASIC_ROLLS = ({
    search: { skills: ['perception', 'investigation'] },
    hide: { skills: ['stealth'] },
    stabilize: { skills: ['medicine'], dc: 10 },
    grapple: { skills: ['athletics'], contest: true },
    shove: { skills: ['athletics'], contest: true },
    escape: { skills: ['athletics', 'acrobatics'] },
});
function basicRolls(ctx, a, body, out) {
    var _a, _b;
    const spec = BASIC_ROLLS[a.id];
    const list = el('div', 'rolls ft-brolls');
    const foot = el('div', 'rr-box');
    const sk = formNow(ctx) && ((_a = ctx.sheet.form) === null || _a === void 0 ? void 0 : _a.skills) ? ctx.sheet.form.skills : ctx.sheet.skills;
    for (const id of spec.skills) {
        const k = (sk === null || sk === void 0 ? void 0 : sk[id]) || { v: 0, prof: 0 };
        const name = ((_b = (SKILLS)[id]) === null || _b === void 0 ? void 0 : _b.n) || id;
        const res = el('span', 'roll-out');
        const b = btn('roll', () => {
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
                out.textContent = rollAfter(a, r, ev);
                rerollOffer(ctx, foot, ev.id, 'fail-check');
            };
            let cmd = { t: 'use', act: a.id, ...(a.id === 'escape' ? { opts: { skill: id } } : {}) };
            if (spec.contest || a.id === 'escape') {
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
            cmd = { t: 'roll.check', ab: (_a = (SKILLS)[id]) === null || _a === void 0 ? void 0 : _a.ab, skill: id, ...(ctx.adv ? { adv: ctx.adv } : {}) };
            const r = ctx.play(cmd, (r2) => shown(r2));
            ctx.redraw();
            shown(r);
        });
        b.dataset.skill = id;
        const n = el('span', 'roll-n');
        n.append(el('i', 'prof prof-' + String(k.prof || 0).replace('.', '_')), name);
        b.append(n, el('b', 'roll-v', signed(k.v || 0)), res);
        list.append(b);
    }
    body.append(list, foot);
}
function rollAfter(a, r, ev) {
    if (a.id === 'grapple' || a.id === 'shove' || a.id === 'escape')
        return basicDone(a, r);
    if (a.id === 'stabilize')
        return ev.total >= 10 ? 'Успех: существо стабилизировано, больше не бросает спасброски от смерти.' : 'Меньше 10: не вышло. Можно попробовать снова следующим действием.';
    if (a.id === 'hide')
        return 'Назовите итог мастеру: он сравнит с внимательностью врагов.';
    return 'Назовите итог мастеру: он скажет, что вы нашли.';
}
function basicDone(a, r) {
    const esc = r.out.escape;
    const ct = r.out.contest;
    if (ct) {
        const what = ct.kind === 'grapple' ? 'Захват' : 'Толчок';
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
    const feats = new Set((ctx.sheet.feats || []).map((f) => f.id));
    const hints = [];
    if (feats.has('sentinel'))
        hints.push('Страж: попали — скорость цели 0 до конца хода; Отход от вас не спасает.');
    if (feats.has('polearm-master'))
        hints.push('Мастер древкового оружия: с глефой, алебардой, пикой, боевым посохом или копьём враг провоцирует и когда входит в вашу досягаемость.');
    if (feats.has('war-caster'))
        hints.push('Боевой заклинатель: вместо удара можно наложить заклинание со временем «1 действие», нацеленное только на этого врага. Наложите его с «Боя».');
    for (const x of hints)
        body.append(el('p', 'drawer-foot', x));
    const list = reactAttacks(ctx, true);
    if (!list.length) {
        body.append(el('p', 'drawer-foot', 'Рукопашной атаки нет: возьмите оружие ближнего боя на «Экипировке» или бейте без оружия.'));
        return;
    }
    body.append(el('p', 'drawer-foot', 'Чем ударить?'));
    const row = el('div', 'ft-types');
    for (const a of list) {
        const b = btn('ft-chip', () => atkSheet(ctx, a, { opp: true }));
        b.textContent = a.kind === 'unarmed' ? 'Без оружия' : a.n || a.with;
        b.dataset.atk = a.uid || a.with;
        row.append(b);
    }
    if (!costOpen(ctx, 'reaction'))
        out.textContent = 'Реакция уже потрачена: она вернётся в начале вашего хода.';
    body.append(row);
}
function readyBody(ctx, body, out) {
    const when = (el('input', 'ft-input'));
    when.placeholder = 'Когда… например, «гоблин выйдет из-за угла»';
    when.maxLength = 120;
    when.setAttribute('aria-label', 'Что должно случиться');
    when.value = ctx.ui.readyWhen || '';
    when.addEventListener('input', () => { ctx.ui.readyWhen = when.value; });
    body.append(el('p', 'drawer-foot', 'Что должно случиться?'), when, el('p', 'drawer-foot', 'Что тогда сделаете?'));
    const chips = el('div', 'ft-types');
    const sub = el('div', 'ft-flow');
    const spells = readySpells(ctx);
    for (const k of ['attack', 'spell', 'move', 'other']) {
        if (k === 'spell' && !spells.length)
            continue;
        const b = btn('ft-chip', () => {
            for (const x of chips.children) {
                x.classList.remove('is-on');
                x.setAttribute('aria-pressed', 'false');
            }
            b.classList.add('is-on');
            b.setAttribute('aria-pressed', 'true');
            out.replaceChildren();
            sub.replaceChildren();
            const text = () => when.value.trim();
            if (k === 'spell') {
                readySpellPick(ctx, sub, spells, text, out);
                return;
            }
            const go = btn('go', () => {
                const r = ctx.play({ t: 'ready', what: k, when: text() });
                if (r.no) {
                    noLine(ctx, out, r.no, () => { });
                    return;
                }
                ctx.ui.readyWhen = '';
                ctx.redraw();
                basicSheet(ctx, `Подготовлено: ${text()}. Когда это случится, нажмите «Сработало» — это ваша реакция.`);
            });
            go.textContent = 'Подготовить';
            sub.append(go);
        });
        b.textContent = READY_WHAT[k];
        b.dataset.what = k;
        b.setAttribute('aria-pressed', 'false');
        chips.append(b);
    }
    body.append(chips, sub);
}
function readySpells(ctx) {
    const list = [];
    const seen = new Set();
    for (const sp of ctx.sheet.spells || []) {
        const rec = ctx.rules.spells.get(sp.id);
        if (!rec || rec.time !== 'action' || seen.has(rec.id) || !fightSpell(rec))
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
    const row = el('div', 'ft-types');
    const slotBox = el('div', 'ft-flow');
    for (const x of spells) {
        const b = btn('ft-chip', () => {
            for (const y of row.children)
                y.classList.remove('is-on');
            b.classList.add('is-on');
            slotBox.replaceChildren();
            if (!text()) {
                out.textContent = 'Сначала напишите, что должно случиться.';
                return;
            }
            out.replaceChildren();
            castButtons(ctx, slotBox, x.rec, x.sp, () => {
                ctx.ui.readyWhen = '';
                basicSheet(ctx, `Подготовлено: «${x.rec.n}» — ${text()}. Когда это случится, нажмите «Выпустить» — это ваша реакция.`);
            }, undefined, { prep: text() });
        });
        b.textContent = x.rec.n;
        b.dataset.spell = x.rec.id;
        row.append(b);
    }
    sub.append(row, slotBox);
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
            const b = btn('ft-chip ft-chip-go', () => atkSheet(ctx, a, { ready: true }));
            b.textContent = `Сработало: ${a.kind === 'unarmed' ? 'без оружия' : a.n || a.with}`;
            row.append(b);
        }
    }
    else if (rec) {
        const b = btn('ft-chip ft-chip-go', () => {
            const sp = ctx.sheet.spells.find((x) => x.id === rec.id);
            const atk = (ctx.sheet.attacks || []).find((x) => x.kind === 'spell' && x.with === rec.id);
            if (atk)
                atkSheet(ctx, atk, { held: true });
            else
                spellSheet(ctx, { rec, sp }, { held: true });
        });
        b.textContent = 'Сработало: выпустить';
        row.append(b);
    }
    else {
        const b = btn('ft-chip ft-chip-go', () => {
            const r = ctx.play({ t: 'ready.go' });
            if (r.no) {
                noLine(ctx, out, r.no, () => { });
                return;
            }
            ctx.redraw();
            basicSheet(ctx, `Сработало: ${o.when || ''}. Реакция потрачена.`);
        });
        b.textContent = 'Сработало';
        row.append(b);
    }
    const off = btn('ft-chip', () => {
        const r = ctx.play({ t: 'act.end', id: 'ready' });
        if (r.no) {
            noLine(ctx, out, r.no, () => { });
            return;
        }
        ctx.redraw();
        basicSheet(ctx, rec ? `«${rec.n}» отпущено: ячейка потрачена зря.` : 'Подготовка отменена.');
    });
    off.textContent = 'Отменить';
    row.append(off);
    card.append(row, out);
    return card;
}
export function fitFields(side, f, ui) {
    var _a, _b;
    const cls = f.cls;
    const blocks = [f.action, f.bonus, f.reaction, ...(cls ? [cls] : [])];
    const fill = fillPlace;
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
        fill(f.action, f.action.picked ? need(f.action) : Math.min(3, need(f.action)));
        for (const b of [f.bonus, f.reaction])
            fill(b, b.picked ? need(b) : 1);
        if (cls)
            fill(cls, need(cls));
        tight(false);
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
        const order = [f.action, ...(f.shared ? [] : [f.bonus, f.reaction]), ...(cls ? [cls] : [])];
        let grew = true;
        while (grew) {
            grew = false;
            for (const b of order)
                if (more(b))
                    grew = true;
        }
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
        const fieldH = (n, cols = 2) => (n ? pad + rowsH(n, cols) : EMPTY_FIELD);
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
                const two = nb <= 1 && nr <= 1 ? Math.max(fieldH(nb, 1), fieldH(nr, 1)) : fieldH(of(f.bonus)) + fieldH(of(f.reaction)) + line;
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
    requestAnimationFrame(fit);
    (_b = (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready) === null || _b === void 0 ? void 0 : _b.then(() => requestAnimationFrame(fit));
    addEventListener('resize', fit);
}
const EMPTY_FIELD = 37;
export function openPinned(ctx, p) {
    const s = ctx.sheet;
    if (p.k === 'atk') {
        const a = s.attacks.find((x) => (x.uid || x.with) === p.id);
        if (!a)
            return false;
        atkSheet(ctx, a);
        return true;
    }
    if (p.k === 'spell') {
        const rec = ctx.rules.spells.get(p.id);
        const sp = s.spells.find((x) => x.id === p.id);
        if (!rec || !sp)
            return false;
        const a = s.attacks.find((x) => x.kind === 'spell' && x.with === p.id);
        if (a)
            atkSheet(ctx, a);
        else
            spellSheet(ctx, { rec, sp });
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
