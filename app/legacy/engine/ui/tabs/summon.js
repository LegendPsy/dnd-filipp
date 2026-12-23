// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/summon.js
import { resPipsEl, leftOf } from '../res.js';
import { explainTap } from '../roll-explain.js';
import { CONDITIONS, BASIC_ACTS, SIZES, CREATURE_TYPES, LANGS, DAMAGE, ABILITY_NAMES, SKILLS } from '../../format/dict.js';
import { spellTexts } from '../../../texts/ru/spells/index.js';
import { actText } from '../../../texts/ru/describe.js';
import { descLink, srcRef, originBox, actOrigin } from '../desc.js';
import { signed, roman, spellFacts } from '../words.js';
import { el, btn, useBtn, say, sayMarked, vals } from './parts.js';
import { spendMarkOf, spellReady } from './charges.js';
import { dice } from './bag.js';
import { dmgMark, condMark } from '../marks.js';
import { beingTop } from './top.js';
import { fightCoins, askNeed, askThen, noLine, fixLine, modeRow, costSign, costOpen, castButtons, numField, logOf, d20Text, useHead, dmgWord, COST_WORDS, BASIC_TEXT, rollAt, useMark, inWin, useTail, } from './fight.js';
import { actsOf } from '../drawer.js';
import { tile, tileOf, marksOf } from '../tile.js';
import { fitPlaces } from '../place.js';
import { summonPlaces } from '../../core/places.js';
import { isV2 } from '../ver.js';
import { mountSummon2, sumPick } from './summon2.js';
const TURN_WORDS = {
    'after-me': 'ходит сразу после вас',
    'own-init': 'ходит в свою очередь инициативы',
    'my-turn': 'действует в ваш ход',
};
export const TURN_SHORT = { 'after-me': 'ходит после вас', 'own-init': 'своя очередь', 'my-turn': 'в ваш ход' };
export const ORDER_WORDS = { none: 'слушается сам', bonus: 'приказ бонусным действием', action: 'приказ действием' };
export const SUM_BASIC = ['dodge', 'dash', 'disengage', 'help', 'hide'];
const SPEED_WORDS = { walk: '', fly: 'полёт', swim: 'плавание', climb: 'лазание', burrow: 'копание' };
export const speedList = (s) => Object.entries(s.speed || {}).filter(([k]) => k !== 'hover').map(([k, v]) => `${SPEED_WORDS[k] ? SPEED_WORDS[k] + ' ' : ''}${v}`);
const SENSE_WORDS = { darkvision: 'тёмное зрение', blindsight: 'слепое зрение', tremorsense: 'чувство вибрации', truesight: 'истинное зрение' };
export function mountSummon(pane, ctx) {
    if (isV2()) {
        mountSummon2(pane, ctx);
        return;
    }
    const box = el('div', 'fight summon');
    pane.append(box);
    const main = el('div', 'ft-main');
    main.append(fightCoins(ctx));
    const side = el('div', 'ft-side');
    const P = summonPlaces(ctx.sheet, ctx.rules);
    const near = nearPlace(ctx, P.near);
    const call = callPlace(ctx, P.call);
    side.append(near.field, call.field);
    box.append(main, side);
    fitPlaces(side, [near, call]);
    if (ctx.ui.hl)
        box.dataset.hl = ctx.ui.hl;
}
export function sumList(ctx) {
    const all = ctx.sheet.sum || [];
    const seen = {};
    const many = (id) => all.filter((x) => x.id === id).length > 1;
    return all.map((s) => {
        seen[s.id] = (seen[s.id] || 0) + 1;
        return { s, name: many(s.id) ? `${s.n} ${seen[s.id]}` : s.n || s.id };
    });
}
function nearPlace(ctx, pl) {
    const block = el('section', 'ft-block sm-near');
    const head = el('div', 'ft-bhead');
    head.append(el('h2', 'tk-title', 'Рядом с вами'));
    const list = sumList(ctx);
    block.append(head);
    const grid = el('div', 'ft-grid');
    block.append(grid);
    const items = pl.items.map((r) => {
        const x = list.find((y) => y.s.uid === r.id);
        return { key: r.key, cost: r.cost, rank: r.rank, n: (x === null || x === void 0 ? void 0 : x.name) || '', make: () => sumCard(ctx, (x)) };
    }).filter((it) => it.n);
    return {
        id: pl.id, field: block, grid, cols: 2, kind: 'near', items, all: items, picked: false, more: () => nearAllSheet(ctx, list),
        empty: 'Никого нет. Призвать можно заклинанием или умением ниже.',
    };
}
function sumState(ctx, s) {
    var _a;
    if (s.missing)
        return 'нет в правилах';
    if (s.away)
        return 'в кармане';
    if (s.free)
        return `вне контроля, ещё ${leftWord(s.left)}`;
    if (s.wild)
        return 'власть кончилась, не слушается';
    if (s.loose)
        return 'вне контроля';
    if (s.cond.length)
        return s.cond.map((k) => (CONDITIONS[(k)] || k).toLowerCase()).join(', ');
    if (s.ride)
        return 'вы верхом';
    const fight = !!((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn);
    if (fight && s.order !== 'none')
        return s.ordered ? 'приказ отдан' : 'ждёт приказа';
    if (fight && s.on)
        return 'его ход';
    if (s.ctrl)
        return `власть ещё ${leftWord(s.ctrl)}`;
    return TURN_SHORT[s.turn] || '';
}
export function leftWord(left) {
    const m = /^(\d+) (round|min|h|d)$/.exec(String(left || ''));
    if (!m)
        return '';
    let n = Number(m[1]);
    let u = m[2];
    if (u === 'h' && n > 48 && n % 24 === 0) {
        n /= 24;
        u = 'd';
    }
    const w = { round: ['раунд', 'раунда', 'раундов'], min: ['минута', 'минуты', 'минут'], h: ['час', 'часа', 'часов'], d: ['день', 'дня', 'дней'] }[(u)];
    const k = n % 10 === 1 && n % 100 !== 11 ? 0 : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 1 : 2;
    return `${n} ${w[k]}`;
}
function sumCard(ctx, x) {
    var _a;
    const s = x.s;
    const b = btn('ft-card sm-card', () => sumSheet(ctx, s.uid));
    b.dataset.uid = s.uid;
    const n = el('span', 'ft-card-n');
    n.append(el('span', 'ft-card-nm', x.name));
    const st = sumState(ctx, s);
    if (s.noHarm) {
        const h = el('span', 'ft-card-h', ['создание заклинания', st].filter(Boolean).join(' · '));
        if (st === 'ждёт приказа')
            h.classList.add('is-ask');
        b.append(n, h);
        return b;
    }
    const hp = el('span', 'sm-hp');
    hp.append(el('b', '', `${s.hp.cur}`), el('small', '', `/${s.hp.max}`));
    if (s.hp.temp)
        hp.append(el('small', 'ft-temp', ` +${s.hp.temp}`));
    n.append(hp);
    const bar = el('div', 'hp-bar sm-bar');
    const fill = el('div', 'hp-fill');
    fill.style.width = `${Math.max(0, Math.min(1, s.hp.cur / (s.hp.max || 1))) * 100}%`;
    bar.append(fill);
    const h = el('span', 'ft-card-h', [`КД ${s.ac}`, st].filter(Boolean).join(' · '));
    if (st === 'ждёт приказа' || ((_a = s.cond) === null || _a === void 0 ? void 0 : _a.length))
        h.classList.add('is-ask');
    b.append(n, bar, h);
    return b;
}
function nearAllSheet(ctx, list) {
    ctx.drawer.show({
        title: 'Рядом с вами', sub: `${list.length}`,
        body: (box) => {
            const g = el('div', 'tk-list');
            for (const x of list)
                g.append(sumCard(ctx, x));
            box.append(g);
        },
    });
}
export function sumSheet(ctx, uid, st = {}) {
    var _a, _b, _c, _d;
    const x = sumList(ctx).find((y) => y.s.uid === uid);
    if (!x) {
        ctx.drawer.show({ title: 'Призванный ушёл', body: (box) => { if (st.note)
                box.append(el('p', 'ft-note', st.note)); say(box, 'Его больше нет рядом. Вернуть последний шаг можно кнопкой «Отменить» вверху экрана.'); } });
        return;
    }
    const s = x.s;
    const mode = st.mode || 'act';
    if (isV2() && (mode === 'act' || s.missing)) {
        sumPick(ctx, uid, st.note);
        return;
    }
    const via = ((_a = ctx.rules.spells.get(s.via)) === null || _a === void 0 ? void 0 : _a.n) || ((_b = ctx.sheet.acts.find((a) => a.id === s.via)) === null || _b === void 0 ? void 0 : _b.n) || ((_d = (_c = ctx.rules.acts.get(s.via)) === null || _c === void 0 ? void 0 : _c.a) === null || _d === void 0 ? void 0 : _d.n) || '';
    if (isV2()) {
        ctx.drawer.show({
            title: { roll: 'Броски', hp: 'Хиты', cond: 'Состояния', info: 'О существе' }[(mode)], sub: x.name,
            body: (box) => {
                if (st.note)
                    box.append(el('p', 'ft-note sm-note', st.note));
                if (mode === 'roll')
                    rollPart(ctx, box, x, st);
                else if (mode === 'hp')
                    hpPart(ctx, box, x);
                else if (mode === 'cond')
                    condPart(ctx, box, x);
                else {
                    infoPart(ctx, box, x);
                    loosePart(ctx, box, x);
                    endPart(ctx, box, x);
                }
            },
        });
        return;
    }
    ctx.drawer.show({
        title: x.name,
        sub: [`хиты ${s.hp.cur} из ${s.hp.max}${s.hp.temp ? `, временные ${s.hp.temp}` : ''}`, `КД ${s.ac}`, via && `${via}${s.slot ? `, ${roman(s.slot)} круг` : ''}`].filter(Boolean).join(' · '),
        body: (box) => {
            if (!s.missing)
                box.append(beingTop({ id: s.id, n: x.name, hp: s.hp, ac: s.ac }, () => sumSheet(ctx, uid, { mode: 'hp' })));
            const seg = el('div', 'row mode ft-seg');
            seg.setAttribute('role', 'tablist');
            const modes = s.noHarm ? [['act', 'Действовать'], ['hp', 'Хиты'], ['cond', 'Состояния'], ['info', 'Сведения']]
                : [['act', 'Действовать'], ['roll', 'Броски'], ['hp', 'Хиты'], ['cond', 'Состояния'], ['info', 'Сведения']];
            seg.style.gridTemplateColumns = `repeat(${modes.length}, minmax(min-content, 1fr))`;
            for (const [k, n] of modes) {
                const b = btn('mode-b', () => sumSheet(ctx, uid, { mode: k }));
                b.textContent = n;
                b.dataset.mode = k;
                b.setAttribute('role', 'tab');
                b.setAttribute('aria-selected', String(mode === k));
                if (mode === k)
                    b.classList.add('is-on');
                seg.append(b);
            }
            box.append(seg);
            if (st.note)
                box.append(el('p', 'ft-note sm-note', st.note));
            if (s.missing) {
                say(box, 'Этого существа нет в правилах приложения. Его можно только отпустить.');
                endPart(ctx, box, x);
                return;
            }
            if (mode === 'act')
                actPart(ctx, box, x);
            else if (mode === 'roll')
                rollPart(ctx, box, x, st);
            else if (mode === 'hp')
                hpPart(ctx, box, x);
            else if (mode === 'cond')
                condPart(ctx, box, x);
            else
                infoPart(ctx, box, x);
            endPart(ctx, box, x);
        },
    });
}
export function sumPlay(ctx, out, cmd, done, again) {
    const fresh = (r0) => {
        var _a;
        const o = structuredClone(r0.out || {});
        const logE = (id) => (ctx.hero.log || []).find((x) => x.id === id);
        for (const k of ['save', 'check']) {
            const e = ((_a = o[k]) === null || _a === void 0 ? void 0 : _a.roll) ? logE(o[k].roll) : null;
            if (e) {
                o[k].total = e.total;
                if (e.ok !== undefined)
                    o[k].ok = !!e.ok;
            }
        }
        const e = o.roll && o.total !== undefined ? logE(o.roll) : null;
        if (e) {
            o.total = e.total;
            o.crit = !!e.crit;
            o.fumble = !!e.fumble;
        }
        return { ...r0, out: o };
    };
    const send = (c) => {
        let first;
        const r = ctx.play(c, (r2) => {
            if (r2.cancelled) {
                ctx.redraw();
                again();
                return;
            }
            if (r2.no || !first)
                return;
            ctx.redraw();
            done(fresh(first));
        });
        if (!r.no)
            first = r;
        if (r.no) {
            if (r.no.need) {
                askNeed(ctx, out, r.no, c, send);
                return;
            }
            const HERE = {
                'summon.order': ['Отдать приказ', () => sumPlay(ctx, out, { t: 'summon.order', uid: cmd.uid }, () => again(), again)],
                'summon.turn': ['Его ход', () => sumPlay(ctx, out, { t: 'summon.turn', uid: cmd.uid }, () => again(), again)],
                'summon.cond': ['Открыть «Состояния»', () => sumSheet(ctx, cmd.uid, { mode: 'cond' })],
                'summon.attack': ['Открыть атаки', () => sumSheet(ctx, cmd.uid, { mode: 'act' })],
            };
            const h = HERE[r.no.go];
            if (!h) {
                noLine(ctx, out, r.no, again);
                return;
            }
            fixLine(out, r.no.n, h[0], () => { h[1](); ctx.redraw(); });
            return;
        }
        ctx.redraw();
        done(r);
    };
    send(cmd);
}
export function sumRolls(ctx, ids) {
    var _a;
    const by = {};
    let total = 0;
    for (const id of ids || []) {
        const r = logOf(ctx, id);
        if (!r)
            continue;
        total += r.total;
        const t = ((_a = r.tags) === null || _a === void 0 ? void 0 : _a[0]) || '';
        by[t] = (by[t] || 0) + r.total;
    }
    return { total, by };
}
export const byWords = (by) => Object.entries(by).map(([t, v]) => `${dmgWord(t) || 'урон'} ${v}`).join(', ');
export const dmgLine = (dmg) => (dmg || []).map((d) => `${dice(d.d)}${d.t && d.t !== 'roll' ? ' ' + dmgWord(d.t) : ''}`).join(' + ');
function actPart(ctx, box, x) {
    var _a, _b, _c, _d, _e, _f, _g;
    const s = x.s;
    const again = (note) => sumSheet(ctx, s.uid, { mode: 'act', note });
    const turn = el('div', 'sm-turn');
    turn.append(el('p', 'drawer-text', s.loose ? `${cap(TURN_WORDS[s.turn] || '')}.` : `${cap(TURN_WORDS[s.turn] || '')}; ${ORDER_WORDS[s.order] || ''}.`));
    const out = el('div', 'ft-note');
    if (s.kind === 'familiar')
        familiarPart(ctx, turn, out, x, again);
    if (s.kind === 'steed')
        steedPart(ctx, turn, out, x, again);
    const loose = (_c = (_b = (_a = ctx.rules.spells.get(s.via)) === null || _a === void 0 ? void 0 : _a.summon) === null || _b === void 0 ? void 0 : _b.loose) !== null && _c !== void 0 ? _c : (_f = (_e = (_d = ctx.rules.acts.get(s.via)) === null || _d === void 0 ? void 0 : _d.a) === null || _e === void 0 ? void 0 : _e.summon) === null || _f === void 0 ? void 0 : _f.loose;
    if (s.loose) {
        turn.append(el('p', 'drawer-text', s.free
            ? `Вне контроля: заклинания уже нет, а он здесь ещё ${leftWord(s.left)}. Что он делает, решает мастер.`
            : 'Вне контроля: приказов не слушается. Что он делает, решает мастер.'));
    }
    else if (loose === null || loose === void 0 ? void 0 : loose.cmd) {
        const b = btn('go go-2', () => sumPlay(ctx, out, { t: 'summon.loose', uid: s.uid }, () => again('Отмечено: он больше не обязан слушаться.'), () => again('')));
        b.textContent = 'Проверка Харизмы провалена';
        turn.append(b, el('p', 'drawer-foot', 'Приказ против его желаний: ваша Харизма (Обман, Запугивание или Убеждение) против его Мудрости (Проницательность). Проиграли — нажмите.'));
    }
    if (s.order !== 'none' && !s.loose) {
        const b = btn('go', () => sumPlay(ctx, out, { t: 'summon.order', uid: s.uid }, () => again('Приказ отдан: в этот ход он делает то, что вы сказали.'), () => again('')));
        const sign = costSign(s.order);
        if (sign)
            b.append(sign, ' ');
        b.append(s.ordered ? 'Приказ уже отдан' : `Отдать приказ · ${COST_WORDS[s.order]}`);
        if (s.ordered || !costOpen(ctx, s.order))
            b.classList.add('is-spent');
        turn.append(b);
        if (!s.ordered)
            turn.append(el('p', 'drawer-foot', 'Без приказа он только уклоняется (действие Уклонение) и двигается сам.'));
        if (s.kind === 'companion')
            companionMore(ctx, turn, out, x, again);
    }
    if (s.turn === 'own-init') {
        const b = btn('go go-2', () => sumPlay(ctx, out, { t: 'summon.turn', uid: s.uid }, () => again('Его ход: действие, бонусное действие и передвижение у него свои.'), () => again('')));
        b.textContent = s.on ? 'Сейчас его ход' : 'Его ход';
        turn.append(b);
    }
    turn.append(out);
    box.append(turn);
    if (s.attacks.length && !s.ride && !(s.kind === 'familiar' && !s.chain && !s.invest)) {
        box.append(el('h3', 'ft-h3', 'Атаки'));
        if (s.multi && s.multi.list.reduce((k, m) => k + m.n, 0) > 1) {
            const parts = s.multi.list.map((m) => { var _a; return `${m.n} × ${((_a = [...s.attacks, ...(s.acts || [])].find((a) => { var _a; return ((_a = a.with) !== null && _a !== void 0 ? _a : a.id) === m.a; })) === null || _a === void 0 ? void 0 : _a.n) || m.a}`; });
            box.append(el('p', 'drawer-foot', `${s.multi.n}: за одно действие ${parts.join(', ')}. Бросайте каждую атаку отдельно.`));
        }
        if (!((_g = ctx.useOn) === null || _g === void 0 ? void 0 : _g.call(ctx)))
            box.append(modeRow(ctx, () => sumSheet(ctx, s.uid, { mode: 'act' })));
        for (const a of s.attacks)
            box.append(atkRow(ctx, x, a));
    }
    if (s.acts.length) {
        box.append(el('h3', 'ft-h3', 'Действия'));
        for (const a of s.acts)
            box.append(useRow(ctx, x, a));
    }
    box.append(el('h3', 'ft-h3', 'Общие действия'));
    const basic = el('div', 'ft-types');
    const bout = el('div', 'ft-note');
    for (const id of SUM_BASIC) {
        const a = BASIC_ACTS.find((b) => b.id === id);
        if (!a)
            continue;
        const b = btn('ft-chip', () => sumPlay(ctx, bout, { t: 'summon.use', uid: s.uid, act: id }, () => again(`${a.n}: готово. ${BASIC_TEXT[id] || ''}`.trim()), () => again('')));
        b.textContent = a.n;
        b.dataset.basic = id;
        basic.append(b);
    }
    box.append(basic, bout);
}
function atkRow(ctx, x, a) {
    const row = el('div', 'ft-bact sm-atk');
    row.dataset.atk = a.with;
    const head = el('div', 'ft-bact-h');
    const n = el('b', '');
    const sign = costSign(a.cost || 'action');
    if (sign)
        n.append(sign, ' ');
    n.append(a.n);
    head.append(n);
    row.append(head);
    const facts = [a.hit !== null && a.hit !== undefined ? `${signed(a.hit)} к попаданию` : '', a.feet ? `${a.range === 'melee' ? 'досягаемость' : 'дальность'} ${a.feet} футов` : '', dmgLine(a.dmg)].filter(Boolean);
    row.append(el('p', 'drawer-text', facts.join(' · ')));
    if (a.note)
        row.append(el('p', 'drawer-foot', a.note));
    const flow = el('div', 'ft-flow');
    row.append(flow);
    atkStart(ctx, flow, x, a);
    return row;
}
export function atkStart(ctx, flow, x, a, more) {
    const start = () => {
        var _a;
        flow.replaceChildren();
        useMark(flow, true, 0);
        const out = el('div', 'ft-note');
        const go = btn('go', () => {
            useNow(ctx, flow, x, a.n, ['Попадание', 'Урон'], a);
            sumPlay(ctx, out, { t: 'summon.attack', uid: x.s.uid, with: a.with, ...(ctx.adv ? { adv: ctx.adv } : {}), ...(a.cost === 'reaction' ? { react: true } : {}), ...((more === null || more === void 0 ? void 0 : more()) || {}) }, (r) => { var _a; return hitResult(ctx, flow, x, a, logOf(ctx, (_a = r.out.attack) === null || _a === void 0 ? void 0 : _a.roll), r.out.attack); }, start);
        });
        go.textContent = `Бросить атаку ${signed((_a = a.hit) !== null && _a !== void 0 ? _a : 0)}`;
        flow.append(go, out);
    };
    start();
}
export function useNow(ctx, flow, x, n, steps, a) {
    var _a, _b;
    if (!((_a = ctx.useOn) === null || _a === void 0 ? void 0 : _a.call(ctx)))
        return;
    (_b = ctx.useFlow) === null || _b === void 0 ? void 0 : _b.call(ctx, flow, { name: `${x.name}: ${n}`, steps, ...(a ? { tile: useHead(tileOf(ctx, { kind: 'sum', s: x.s, a })) } : {}), after: () => sumSheet(ctx, x.s.uid, { mode: 'act' }) });
}
function hitResult(ctx, flow, x, a, roll, at) {
    var _a, _b, _c, _d;
    flow.replaceChildren();
    useMark(flow, true, 0);
    const win = inWin(flow);
    if (!win) {
        const res = el('div', 'ft-roll');
        res.append(rollAt(el('b', 'ft-roll-v', `${(_b = (_a = at === null || at === void 0 ? void 0 : at.total) !== null && _a !== void 0 ? _a : roll === null || roll === void 0 ? void 0 : roll.total) !== null && _b !== void 0 ? _b : '?'}`), roll === null || roll === void 0 ? void 0 : roll.id), roll ? explainTap(ctx, el('span', '', `к20: ${d20Text(roll)} ${signed(roll.mod)}`), roll) : el('span', '', ''));
        flow.append(res);
    }
    const dmgGo = (crit, charge = false) => {
        const out = el('div', 'ft-note');
        useMark(flow, true, 1);
        sumPlay(ctx, out, { t: 'summon.attack', uid: x.s.uid, with: a.with, mode: crit ? 'crit' : 'dmg', ...(charge ? { charge: true } : {}) }, (r) => {
            const sum = sumRolls(ctx, r.out.rolls);
            flow.replaceChildren();
            useMark(flow, false, 1);
            const ran = charge ? chargeNote(r.out.charge) : '';
            if (inWin(flow)) {
                if (ran)
                    flow.append(el('p', 'ft-note', ran));
                return;
            }
            const d = el('div', 'ft-roll');
            d.append(rollAt(el('b', 'ft-roll-v', `${sum.total}`), r.out.rolls), el('span', '', byWords(sum.by)));
            flow.append(d, el('p', 'drawer-foot', 'Назовите урон мастеру.'));
            if (ran)
                flow.append(el('p', 'ft-note', ran));
        }, () => { });
        flow.append(out);
    };
    const run = isV2() && (at === null || at === void 0 ? void 0 : at.charge) ? (crit) => {
        const b = btn('go go-2', () => dmgGo(crit, true));
        b.textContent = `${crit ? 'Урон крита' : 'Попал'} с разбега ${at.charge} футов`;
        return b;
    } : null;
    if (at === null || at === void 0 ? void 0 : at.crit) {
        if (!win)
            flow.append(el('p', 'ft-note', '20 на кубике: критическое попадание. Кости урона бросаются дважды.'));
        const c = btn('go', () => dmgGo(true));
        c.textContent = 'Бросить урон крита';
        flow.append(c);
        if (run)
            flow.append(run(true));
        (_c = ctx.trayAsk) === null || _c === void 0 ? void 0 : _c.call(ctx, [{ n: 'Бросить урон крита', main: true, go: () => c.click() }]);
        return;
    }
    if (!win)
        flow.append(el('p', 'ft-note', (at === null || at === void 0 ? void 0 : at.fumble) ? '1 на кубике: промах, что бы ни было.' : 'Назовите число мастеру. Что он скажет?'));
    const two = el('div', 'ft-two');
    if (!(at === null || at === void 0 ? void 0 : at.fumble)) {
        const hit = btn('go', () => dmgGo(false));
        hit.textContent = 'Попал';
        two.append(hit);
    }
    if (run && !(at === null || at === void 0 ? void 0 : at.fumble))
        flow.append(run(false));
    const miss = btn('go go-2', () => {
        flow.replaceChildren(el('p', 'ft-note', 'Мимо.'));
        useMark(flow, false);
        useTail(ctx, flow, true);
    });
    miss.textContent = 'Мимо';
    two.append(miss);
    flow.append(two);
    const hitB = (two.querySelector('.go:not(.go-2)'));
    if (hitB)
        (_d = ctx.trayAsk) === null || _d === void 0 ? void 0 : _d.call(ctx, [{ n: 'Попал', main: true, go: () => hitB.click() }, { n: 'Мимо', go: () => miss.click() }]);
}
function chargeNote(o) {
    if (!o)
        return '';
    const cond = o.cond ? (CONDITIONS[(([]).concat(o.cond)[0])] || '').toLowerCase() : '';
    const bonus = o.bonus ? 'Цель сбита с ног — он может сразу ударить её ещё раз бонусным действием.' : '';
    return [o.save ? `С разбега: цель делает спасбросок ${abWord(o.save)}, Сл ${o.dc}${cond ? `. Провал — она ${cond}` : ''}.` : '', bonus].filter(Boolean).join(' ');
}
function useRow(ctx, x, a) {
    var _a;
    const row = el('div', 'ft-bact sm-use');
    row.dataset.act = a.id;
    const head = el('div', 'ft-bact-h');
    const n = el('b', '');
    const sign = costSign(a.cost || 'action');
    if (sign)
        n.append(sign, ' ');
    n.append(a.n);
    head.append(n);
    const out = el('div', 'ft-note');
    const spent = (a.left !== undefined && a.left <= 0) || (a.recharge && !a.recharge.ready);
    const flow = ((_a = ctx.useOn) === null || _a === void 0 ? void 0 : _a.call(ctx)) ? el('div', 'ft-flow') : null;
    const go = btn('ft-chip ft-chip-go', () => {
        if (flow) {
            useMark(flow, true);
            useNow(ctx, flow, x, a.n);
        }
        sumPlay(ctx, out, { t: 'summon.use', uid: x.s.uid, act: a.id }, (r) => {
            if (flow && inWin(flow)) {
                flow.replaceChildren(el('p', 'ft-note', useNote(ctx, a, r.out.use)));
                useMark(flow, false);
                return;
            }
            sumSheet(ctx, x.s.uid, { mode: 'act', note: useNote(ctx, a, r.out.use) });
        }, () => { });
    });
    go.textContent = 'Сделать';
    if (spent)
        go.classList.add('is-spent');
    head.append(go);
    row.append(head);
    const facts = [
        a.save ? `спасбросок ${abWord(a.save.ab)}, Сл ${a.save.dc}${a.save.half ? ', при успехе половина' : ''}` : '',
        a.dmg ? dmgLine(a.dmg) : '', a.heal ? `лечит ${dice(a.heal)}` : '', a.thp ? `временные хиты ${dice(a.thp)}` : '',
        a.left !== undefined ? leftOf(a.left) : '', a.recharge ? (a.recharge.ready ? `перезарядка ${a.recharge.at}–6` : `ждёт перезарядки ${a.recharge.at}–6`) : '',
    ].filter(Boolean);
    if (facts.length)
        row.append(el('p', 'drawer-text', facts.join(' · ')));
    if (a.note)
        row.append(el('p', 'drawer-foot', a.note));
    row.append(out);
    if (flow)
        row.append(flow);
    return row;
}
export function useNote(ctx, a, u) {
    var _a, _b, _c, _d, _e;
    if (!u)
        return `${a.n}: готово.`;
    const p = [`${a.n}: готово.`];
    if (u.save)
        p.push(`Цели делают спасбросок ${abWord(u.save)}, Сл ${u.dc}${u.half ? ', при успехе половина урона' : ''}.`);
    if ((_a = u.rolls) === null || _a === void 0 ? void 0 : _a.length) {
        const sum = sumRolls(ctx, u.rolls);
        p.push(`Урон ${sum.total} (${byWords(sum.by)}).`);
    }
    if (u.heal)
        p.push(`Лечение ${(_c = (_b = logOf(ctx, u.heal)) === null || _b === void 0 ? void 0 : _b.total) !== null && _c !== void 0 ? _c : '?'}: запишите тому, кого лечили.`);
    if (u.thp)
        p.push(`Временные хиты ${(_e = (_d = logOf(ctx, u.thp)) === null || _d === void 0 ? void 0 : _d.total) !== null && _e !== void 0 ? _e : '?'}.`);
    return p.join(' ');
}
function stepBtn(ctx, out, label, cost, cmd, note, again, cls = 'go') {
    const b = btn(cls, () => sumPlay(ctx, out, cmd, () => again(note), () => again('')));
    const sign = cost ? costSign(cost) : null;
    if (sign)
        b.append(sign, ' ');
    b.append(label);
    if (cost && !costOpen(ctx, cost))
        b.classList.add('is-spent');
    return b;
}
function familiarPart(ctx, box, out, x, again) {
    var _a;
    const s = x.s;
    const fight = !!((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn);
    if (s.away) {
        box.append(el('p', 'drawer-foot', 'Он в кармане: его не ранить и не увидеть, но и он ничего не делает. Позовёте — появится рядом, в 30 футах от вас.'));
        box.append(stepBtn(ctx, out, 'Позвать из кармана', fight ? 'action' : null, { t: 'summon.away', uid: s.uid, off: true }, 'Фамильяр снова рядом.', again));
        return;
    }
    box.append(el('p', 'drawer-foot', s.chain || s.invest
        ? 'Сам не атакует, только по вашему приказу. Заклинание с дальностью «касание» может передать он: при накладывании включите «Через фамильяра».'
        : 'Фамильяр не атакует. Он помогает, разведывает и передаёт ваше заклинание с дальностью «касание»: при накладывании включите «Через фамильяра».'));
    if (s.chain) {
        box.append(stepBtn(ctx, out, s.atkOk ? 'Приказ атаковать отдан' : 'Атака вместо вашей · одна ваша атака', null, { t: 'summon.order', uid: s.uid, how: 'forgo' }, 'Вы отказались от одной своей атаки: фамильяр атакует реакцией. Бросайте его атаку ниже.', again));
    }
    if (s.invest) {
        box.append(stepBtn(ctx, out, s.atkOk ? 'Приказ атаковать отдан' : `Приказ атаковать · ${COST_WORDS.bonus}`, 'bonus', { t: 'summon.order', uid: s.uid, how: 'bonus' }, 'Приказ отдан: в свой ход фамильяр атакует.', again, 'go go-2'));
    }
    box.append(stepBtn(ctx, out, 'Спрятать в карман', fight ? 'action' : null, { t: 'summon.away', uid: s.uid }, 'Фамильяр в кармане. Позвать его можно здесь же.', again, 'go go-2'));
}
function steedPart(ctx, box, out, x, again) {
    const s = x.s;
    if (s.ride) {
        box.append(el('p', 'drawer-foot', 'Вы верхом: он ходит в ваш ход и только бежит (Рывок), отходит (Отход) или уклоняется (Уклонение).'));
        box.append(stepBtn(ctx, out, 'Спешиться', null, { t: 'summon.ride', uid: s.uid, off: true }, 'Вы спешились: он снова ходит в свою очередь.', again, 'go go-2'));
        return;
    }
    box.append(el('p', 'drawer-foot', 'Сесть и слезть стоит половину вашей скорости. Верхом он ходит в ваш ход.'));
    box.append(stepBtn(ctx, out, 'Сесть верхом', null, { t: 'summon.ride', uid: s.uid }, 'Вы верхом.', again));
}
function companionMore(ctx, box, out, x, again) {
    const s = x.s;
    if (s.ordered)
        return;
    if (s.order === 'bonus') {
        box.append(stepBtn(ctx, out, 'Атака вместо вашей · одна ваша атака', null, { t: 'summon.order', uid: s.uid, how: 'forgo' }, 'Вы отказались от одной своей атаки: спутник атакует. Бросайте его атаку ниже.', again, 'go go-2'));
    }
    if (s.order === 'action' && (ctx.sheet.feats || []).some((f) => f.id === 'exceptional-training')) {
        box.append(stepBtn(ctx, out, `Рывок, Отход или Помощь · ${COST_WORDS.bonus}`, 'bonus', { t: 'summon.order', uid: s.uid, how: 'bonus' }, 'Приказ отдан: спутник бежит, отходит или помогает. Выберите ниже в «Общих действиях».', again, 'go go-2'));
    }
}
export function abWord(ab) {
    return { str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' }[ab] || ab;
}
const cap = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);
function hpPart(ctx, box, x) {
    var _a;
    const s = x.s;
    if (s.noHarm) {
        say(box, 'Это создание заклинания: ранить его нельзя. Оно исчезает, когда кончается заклинание.');
        return;
    }
    const again = (note) => sumSheet(ctx, s.uid, { mode: 'hp', note });
    const nm = ((_a = s.props) === null || _a === void 0 ? void 0 : _a.nm) ? (s.props.nm.t || ['blunt', 'pierce', 'slash']) : [];
    const kinds = [...new Set([...s.res, ...s.imm, ...s.vuln, ...nm])].filter((t) => DAMAGE[(t)]);
    const v2 = isV2();
    const hurt = numField(v2 ? 'Сколько хитов' : 'Ранили на');
    const pack = v2 && !nm.length ? packPart(ctx, box, x) : null;
    box.append(hurt.lab);
    let type;
    if (kinds.length) {
        const nmWord = nm.length ? `${s.props.nm.imm ? 'иммунитет' : 'сопротивление'} к немагическому оружию${s.props.nm.but === 'silver' ? ' (кроме посеребрённого)' : s.props.nm.but === 'adamantine' ? ' (кроме адамантинового)' : ''}` : '';
        box.append(el('p', 'drawer-foot', `Вид урона важен: ${[resWords(s), nmWord].filter(Boolean).join('; ')}. Если урон другой, не выбирайте.`));
        const wrap = el('div', 'ft-types');
        for (const t of kinds) {
            const b = btn('ft-chip', () => {
                type = type === t ? undefined : t;
                for (const c of wrap.children)
                    c.classList.toggle('is-on', (c).dataset.type === type);
            });
            b.dataset.type = t;
            b.textContent = DAMAGE[(t)];
            dmgMark(b, t);
            wrap.append(b);
        }
        box.append(wrap);
    }
    const out = el('div', 'ft-note');
    const go = btn('go', () => {
        const n = Math.floor(Number(hurt.inp.value));
        if (!(n > 0)) {
            out.textContent = 'Впишите, сколько урона.';
            return;
        }
        if (pack && pack.others().length) {
            const note = pack.hurt(n, type);
            sumSheet(ctx, s.uid, { note });
            return;
        }
        sumPlay(ctx, out, { t: 'summon.hurt', uid: s.uid, n, ...(type ? { type } : {}) }, (r) => {
            var _a;
            const hp = r.events.find((e) => e.t === 'summon.hp');
            const gone = r.events.some((e) => e.t === 'summon.out');
            const how = { res: 'сопротивление, вдвое меньше', imm: 'иммунитет, урона нет', vuln: 'уязвимость, вдвое больше' }[(hp === null || hp === void 0 ? void 0 : hp.res)] || '';
            const got = hp ? -hp.n : n;
            const note = `Урон ${got}${how ? ` (${how})` : ''}.${gone ? ` Хиты на нуле: ${x.name} исчезает.` : ` Осталось ${(_a = hp === null || hp === void 0 ? void 0 : hp.cur) !== null && _a !== void 0 ? _a : '?'} хитов.`}`;
            sumSheet(ctx, s.uid, { mode: v2 ? 'act' : 'hp', note });
        }, () => again(''));
    });
    go.textContent = v2 ? 'Ранили' : 'Записать урон';
    const heal = v2 ? hurt : numField('Вылечили на');
    if (!v2)
        box.append(go, heal.lab);
    const hgo = btn('go go-2', () => {
        const n = Math.floor(Number(heal.inp.value));
        if (!(n > 0)) {
            out.textContent = 'Впишите, сколько лечения.';
            return;
        }
        sumPlay(ctx, out, { t: 'summon.heal', uid: s.uid, n }, () => { var _a, _b; return (v2 ? (t) => sumSheet(ctx, s.uid, { note: t }) : again)(`Вылечили. Хиты: ${(_b = (_a = (ctx.sheet.sum || []).find((y) => y.uid === s.uid)) === null || _a === void 0 ? void 0 : _a.hp.cur) !== null && _b !== void 0 ? _b : '?'} из ${s.hp.max}.`); }, () => again(''));
    });
    hgo.textContent = v2 ? 'Вылечили' : 'Записать лечение';
    if (v2) {
        const two = el('div', 'ft-two');
        two.append(go, hgo);
        box.append(two, out);
    }
    else
        box.append(hgo, out);
}
function packPart(ctx, box, x) {
    const all = sumList(ctx).filter((y) => y.s.id === x.s.id && (y.s.uid === x.s.uid || !y.s.away));
    if (all.length < 2)
        return null;
    const mates = all.filter((y) => y.s.uid !== x.s.uid);
    const on = new Set();
    const wrap = el('div', 'ft-types sm2-hit');
    for (const y of all) {
        if (y.s.uid === x.s.uid) {
            wrap.append(el('span', 'ft-chip is-on', x.name));
            continue;
        }
        const b = btn('ft-chip', () => {
            if (on.has(y.s.uid))
                on.delete(y.s.uid);
            else
                on.add(y.s.uid);
            b.classList.toggle('is-on', on.has(y.s.uid));
            b.setAttribute('aria-pressed', String(on.has(y.s.uid)));
        });
        b.dataset.uid = y.s.uid;
        b.setAttribute('aria-pressed', 'false');
        b.textContent = y.name;
        wrap.append(b);
    }
    box.append(el('p', 'tk-field-n', 'Кого задело тем же уроном'), wrap);
    return {
        others: () => [...on],
        hurt: (n, type) => {
            const hit = [x, ...mates.filter((y) => on.has(y.s.uid))];
            const gone = [];
            let got = n;
            for (const y of hit) {
                const r = ctx.play({ t: 'summon.hurt', uid: y.s.uid, n, ...(type ? { type } : {}) });
                if (r.no)
                    continue;
                const hp = r.events.find((e) => e.t === 'summon.hp');
                if (hp === null || hp === void 0 ? void 0 : hp.res)
                    got = -hp.n;
                if (r.events.some((e) => e.t === 'summon.out'))
                    gone.push(y.name);
            }
            return `Урон ${got}: ${hit.map((y) => y.name).join(', ')}.${gone.length ? ` ${gone.length > 1 ? 'Исчезли' : 'Исчез'}: ${gone.join(', ')}.` : ''}`;
        },
    };
}
const SENSE_BY = { smell: 'на нюх', hear: 'на слух', sight: 'на зрение' };
function rollPart(ctx, box, x, st) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
    const s = x.s;
    const adv = (_a = st.adv) !== null && _a !== void 0 ? _a : 0;
    const magic = !!st.magic;
    const again = (note, more = {}) => sumSheet(ctx, s.uid, { mode: 'roll', note, adv, magic, ...more });
    const mode = el('div', 'row mode ft-mode sm-adv');
    mode.setAttribute('role', 'radiogroup');
    for (const [v, n] of ([[-1, 'Помеха'], [0, 'Обычный'], [1, 'Преимущество']])) {
        const b = btn('mode-b' + (v > 0 ? ' mode-adv' : v < 0 ? ' mode-dis' : ''), () => sumSheet(ctx, s.uid, { mode: 'roll', adv: v, magic }));
        b.textContent = n;
        b.dataset.adv = String(v);
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(adv === v));
        if (adv === v)
            b.classList.add('is-on');
        mode.append(b);
    }
    box.append(mode);
    const out = el('div', 'ft-note');
    const advOpt = adv ? { adv } : {};
    box.append(el('h3', 'ft-h3', 'Спасбросок'));
    if ((_b = s.props) === null || _b === void 0 ? void 0 : _b.magicRes) {
        const m = btn('ft-chip sm-magic' + (magic ? ' is-on' : ''), () => sumSheet(ctx, s.uid, { mode: 'roll', adv, magic: !magic }));
        m.textContent = 'Против заклинания или магии';
        m.setAttribute('aria-pressed', String(magic));
        box.append(m, el('p', 'drawer-foot', 'Сопротивление магии: против заклинаний и магии спасается с преимуществом.'));
    }
    const saves = el('div', 'sm-rolls');
    for (const [ab, n] of Object.entries(ABILITY_NAMES)) {
        const b = btn('sm-roll', () => sumPlay(ctx, out, { t: 'summon.save', uid: s.uid, ab, ...advOpt, ...(magic ? { magic: true } : {}) }, (r) => {
            const v = r.out.save;
            again(v.auto ? `Спасбросок ${abWord(ab)}: провал сам (${(s.cond || []).map((k) => (CONDITIONS[(k)] || k).toLowerCase()).join(', ')}).`
                : `Спасбросок ${abWord(ab)}: ${v.total}${v.adv > 0 ? ', с преимуществом' : v.adv < 0 ? ', с помехой' : ''}. Сравните со Сл, которую назовёт мастер.`);
        }, () => again('')));
        b.dataset.save = ab;
        b.append(el('span', 'sm-roll-n', n), el('b', '', signed((_d = (_c = s.saves) === null || _c === void 0 ? void 0 : _c[ab]) !== null && _d !== void 0 ? _d : 0)));
        saves.append(b);
    }
    box.append(saves);
    if (s.noCheck) {
        box.append(el('p', 'drawer-foot', `${x.name} проверок не делает: только спасброски.`));
        box.append(out);
        return;
    }
    box.append(el('h3', 'ft-h3', 'Проверка'));
    const chips = el('div', 'ft-types sm-skills');
    const chip = (label, v, cmd, what, mark) => {
        var _a;
        const b = btn('ft-chip sm-skill', () => sumPlay(ctx, out, { t: 'summon.check', uid: s.uid, ...cmd, ...advOpt }, (r) => {
            const c = r.out.check;
            again(`${what}: ${c.total}${c.why ? ` (преимущество: ${c.why.join(', ')})` : ''}. Сравните со Сл, которую назовёт мастер.`);
        }, () => again('')));
        b.append(el('span', '', label), el('b', '', signed(v)));
        if (mark)
            b.append(el('small', 'sm-skill-why', mark));
        b.dataset.check = (_a = cmd.skill) !== null && _a !== void 0 ? _a : cmd.ab;
        if (cmd.sense)
            b.dataset.sense = cmd.sense;
        chips.append(b);
    };
    const keen = (s.keen || []);
    const skills = Object.keys(s.skills || {});
    if (keen.length && !skills.includes('perception'))
        skills.unshift('perception');
    for (const k of skills) {
        const sk = SKILLS[(k)];
        if (!sk)
            continue;
        const v = (_h = (_f = (_e = s.skills) === null || _e === void 0 ? void 0 : _e[k]) !== null && _f !== void 0 ? _f : (_g = s.mod) === null || _g === void 0 ? void 0 : _g[sk.ab]) !== null && _h !== void 0 ? _h : 0;
        chip(sk.n, v, { skill: k }, sk.n);
        if (k === 'perception')
            for (const sense of keen)
                chip(SENSE_BY[sense] || sense, v, { skill: k, sense }, `${sk.n} ${SENSE_BY[sense] || sense}`);
    }
    if (keen.length)
        box.append(el('p', 'drawer-foot', `Острые чувства: Восприятие ${keen.map((k) => SENSE_BY[k] || k).join(' или ')} — с преимуществом.`));
    if (chips.children.length)
        box.append(chips);
    const checks = el('div', 'sm-rolls');
    for (const [ab, n] of Object.entries(ABILITY_NAMES)) {
        const b = btn('sm-roll', () => sumPlay(ctx, out, { t: 'summon.check', uid: s.uid, ab, ...advOpt }, (r) => {
            again(`Проверка ${abWord(ab)}: ${r.out.check.total}. Сравните со Сл, которую назовёт мастер.`);
        }, () => again('')));
        b.dataset.check = ab;
        b.append(el('span', 'sm-roll-n', n), el('b', '', signed((_k = (_j = s.mod) === null || _j === void 0 ? void 0 : _j[ab]) !== null && _k !== void 0 ? _k : 0)));
        checks.append(b);
    }
    box.append(checks, out);
}
function resWords(s) {
    const w = (l) => l.map((t) => dmgWord(t) || t).join(', ');
    return [s.res.length && `сопротивление: ${w(s.res)}`, s.imm.length && `иммунитет: ${w(s.imm)}`, s.vuln.length && `уязвимость: ${w(s.vuln)}`].filter(Boolean).join('; ');
}
function condPart(ctx, box, x) {
    const s = x.s;
    say(box, 'Отметьте, что с ним сделали: приложение учтёт это в его бросках (Сбитый с ног атакует с помехой, Ошеломлённый не действует). Снять — нажать ещё раз.');
    const wrap = el('div', 'ft-types');
    const out = el('div', 'ft-note');
    for (const [k, n] of Object.entries(CONDITIONS)) {
        if (k === 'exhaustion')
            continue;
        const on = s.cond.includes(k);
        const b = btn('ft-chip', () => sumPlay(ctx, out, { t: 'summon.cond', uid: s.uid, id: k, ...(on ? { off: true } : {}) }, () => sumSheet(ctx, s.uid, { mode: 'cond', note: `${n}: ${on ? 'снято' : 'отмечено'}.` }), () => { }));
        b.textContent = n;
        b.dataset.cond = k;
        condMark(b);
        if (on)
            b.classList.add('is-on');
        if (s.cimm.includes(k))
            b.classList.add('is-spent');
        b.setAttribute('aria-pressed', String(on));
        wrap.append(b);
    }
    box.append(wrap, out);
}
function infoPart(ctx, box, x) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    const s = x.s;
    const facts = el('dl', 'tk-facts');
    const fact = (k, v) => { if (v)
        facts.append(el('dt', '', k), el('dd', '', v)); };
    const factList = (k, v) => { if (v.length) {
        const dd = el('dd', '');
        dd.append(vals('', v));
        facts.append(el('dt', '', k), dd);
    } };
    fact('Существо', s.made ? `${SIZES[(s.size)] || ''} ${ctx.rules.spells.has(s.via) ? 'создание заклинания' : 'создание умения'}`.trim()
        : [SIZES[(s.size)], (CREATURE_TYPES[(s.type)] || '').toLowerCase()].filter(Boolean).join(' '));
    const viaN = ((_a = ctx.rules.spells.get(s.via)) === null || _a === void 0 ? void 0 : _a.n) || ((_b = ctx.sheet.acts.find((a) => a.id === s.via)) === null || _b === void 0 ? void 0 : _b.n) || ((_d = (_c = ctx.rules.acts.get(s.via)) === null || _c === void 0 ? void 0 : _c.a) === null || _d === void 0 ? void 0 : _d.n);
    if (viaN) {
        const dd = el('dd', '');
        dd.append(descLink(ctx, viaN, srcRef(ctx, { kind: ctx.rules.spells.has(s.via) ? 'spell' : 'act', id: s.via }), 'src-link'));
        facts.append(el('dt', '', 'Призван'), dd);
    }
    if (s.ctrl)
        fact('Власть', `ещё ${leftWord(s.ctrl)}; чтобы продлить, наложите заклинание снова до конца срока`);
    if (s.wild)
        fact('Власть', 'кончилась: он больше не слушается, но остаётся');
    fact('Класс доспеха', `${s.ac}${s.acNote ? ` (${s.acNote})` : ''}`);
    fact('Скорость', speedList(s).map((v) => `${v} футов`).join(', ') + (((_e = s.speed) === null || _e === void 0 ? void 0 : _e.hover) ? ', парит' : ''));
    fact('Кто это', { familiar: 'фамильяр', steed: 'скакун', companion: 'спутник' }[(s.kind)] || '');
    fact('Ход', cap(TURN_WORDS[s.turn] || ''));
    fact('Приказ', cap(ORDER_WORDS[s.order] || ''));
    fact('Защита', cap(resWords(s)));
    factList('Не бывает', s.cimm.map((k) => (CONDITIONS[(k)] || k).toLowerCase()));
    fact('Чувства', Object.entries(s.senses || {}).map(([k, v]) => (k === 'pp' ? `пассивное Восприятие ${v}` : `${SENSE_WORDS[k] || k} ${v} футов`)).join(', '));
    factList('Языки', (s.langs || []).map((l) => LANGS[(l)] || l));
    box.append(facts);
    const ab = el('div', 'sm-abs');
    for (const [k, n] of [['str', 'Сил'], ['dex', 'Лов'], ['con', 'Тел'], ['int', 'Инт'], ['wis', 'Мдр'], ['cha', 'Хар']]) {
        const c = el('div', 'sm-ab');
        c.append(el('span', 'sm-ab-n', n), el('b', '', `${(_g = (_f = s.scores) === null || _f === void 0 ? void 0 : _f[k]) !== null && _g !== void 0 ? _g : '—'}`), el('small', '', `спас ${signed((_j = (_h = s.saves) === null || _h === void 0 ? void 0 : _h[k]) !== null && _j !== void 0 ? _j : 0)}`));
        ab.append(c);
    }
    box.append(ab);
    for (const t of s.traits || []) {
        const p = el('p', 'drawer-text');
        p.append(el('b', '', `${t.n}. `), t.note || '');
        box.append(p);
    }
}
function loosePart(ctx, box, x) {
    var _a, _b, _c, _d, _e, _f;
    const s = x.s;
    const loose = (_c = (_b = (_a = ctx.rules.spells.get(s.via)) === null || _a === void 0 ? void 0 : _a.summon) === null || _b === void 0 ? void 0 : _b.loose) !== null && _c !== void 0 ? _c : (_f = (_e = (_d = ctx.rules.acts.get(s.via)) === null || _d === void 0 ? void 0 : _d.a) === null || _e === void 0 ? void 0 : _e.summon) === null || _f === void 0 ? void 0 : _f.loose;
    if (s.loose || !(loose === null || loose === void 0 ? void 0 : loose.cmd))
        return;
    const out = el('div', 'ft-note');
    const b = btn('go go-2', () => sumPlay(ctx, out, { t: 'summon.loose', uid: s.uid }, () => sumSheet(ctx, s.uid, { note: 'Отмечено: он больше не обязан слушаться.' }), () => sumSheet(ctx, s.uid, { mode: 'info' })));
    b.textContent = 'Проверка Харизмы провалена';
    box.append(el('p', 'drawer-foot', 'Приказ против его желаний: ваша Харизма (Обман, Запугивание или Убеждение) против его Мудрости (Проницательность). Проиграли — нажмите.'), b, out);
}
function endPart(ctx, box, x) {
    const out = el('div', 'ft-note');
    const b = btn('go go-2 sm-end', () => sumPlay(ctx, out, { t: 'summon.end', uid: x.s.uid }, () => {
        if (isV2()) {
            sumPick(ctx, '', `${x.name}: ушёл. Ошиблись — «Отменить» вверху.`);
            return;
        }
        ctx.drawer.show({ title: x.name, sub: 'ушёл', body: (bx) => say(bx, `${x.name} уходит. Если это была ошибка, нажмите «Отменить» вверху экрана.`) });
    }, () => { }));
    b.textContent = 'Отпустить';
    if (!isV2())
        box.append(el('h3', 'ft-h3', 'Конец'));
    box.append(b, out);
}
function callPlace(ctx, pl) {
    const block = el('section', 'ft-block sm-call');
    const head = el('div', 'ft-bhead');
    head.append(el('h2', 'tk-title', 'Призвать'));
    block.append(head);
    const grid = el('div', 'ft-grid');
    block.append(grid);
    const list = pl.items.map((r) => (r.kind === 'spell' ? { kind: 'spell', rec: r.rec, sp: r.sp, cost: r.cost } : { kind: 'act', act: r.act, cost: r.cost }));
    const items = pl.items.map((r, i) => { var _a, _b; return ({ key: r.key, cost: r.cost, rank: r.rank, n: ((_a = r.rec) === null || _a === void 0 ? void 0 : _a.n) || ((_b = r.act) === null || _b === void 0 ? void 0 : _b.n) || '', make: () => callCard(ctx, list[i]) }); });
    return {
        id: pl.id, field: block, grid, cols: 2, kind: 'call', items, all: items, picked: false, more: () => callAllSheet(ctx, list),
        empty: 'Заклинаний и умений призыва у героя нет.',
    };
}
export function callCard(ctx, x) {
    return tile(ctx, x, () => (x.kind === 'spell' ? callSpellSheet(ctx, x) : callActSheet(ctx, x.act)));
}
function callAllSheet(ctx, list) {
    ctx.drawer.show({
        title: 'Призвать', sub: `${list.length}`,
        body: (box) => {
            const g = el('div', 'tk-list');
            for (const x of list)
                g.append(callCard(ctx, x));
            box.append(g);
        },
    });
}
function afterCall(ctx, r, name) {
    var _a, _b, _c, _d, _e, _f;
    if ((_a = r.out) === null || _a === void 0 ? void 0 : _a.renewed) {
        const left = ((_b = r.out.renewLeft) === null || _b === void 0 ? void 0 : _b.length) || 0;
        const uid0 = r.out.renewed[0];
        const note = `${name}: власть продлена над ${r.out.renewed.length} на сутки.${left ? ` Ещё ${left} — без продления: когда срок выйдет, перестанут слушаться.` : ''}`;
        if (uid0) {
            sumSheet(ctx, uid0, { note });
            return;
        }
    }
    const uid = (_d = (_c = r.out) === null || _c === void 0 ? void 0 : _c.uids) === null || _d === void 0 ? void 0 : _d[0];
    const n = ((_f = (_e = r.out) === null || _e === void 0 ? void 0 : _e.uids) === null || _f === void 0 ? void 0 : _f.length) || 0;
    if (uid)
        sumSheet(ctx, uid, { note: `${name}: ${n > 1 ? `пришли ${n}, у каждого ${isV2() ? 'свои хиты' : 'своя карточка'}` : 'пришёл'}.` });
    else
        ctx.drawer.hide();
}
function callSpellSheet(ctx, x) {
    var _a, _b;
    const { rec, sp } = x;
    const f = spellFacts(rec, (_b = (_a = ctx.sheet.attacks) === null || _a === void 0 ? void 0 : _a.find((a) => a.with === rec.id)) === null || _b === void 0 ? void 0 : _b.far);
    ctx.drawer[isV2() ? 'push' : 'show']({
        title: rec.n, sub: [rec.lvl ? `${roman(rec.lvl)} круг` : 'заговор', COST_WORDS[rec.time] || f.time, rec.conc ? 'концентрация' : ''].filter(Boolean).join(' · '),
        marks: marksOf(ctx, { kind: 'spell', rec, sp }),
        body: (box) => {
            var _a, _b, _c, _d;
            const facts = el('dl', 'tk-facts');
            for (const [k, v] of [['Время', f.time], ['Дальность', f.range], ['Длительность', f.dur], ['Компоненты', f.comp]])
                if (v)
                    facts.append(el('dt', '', k), el('dd', '', v));
            box.append(facts);
            const t = spellTexts[rec.id];
            if (t === null || t === void 0 ? void 0 : t.f)
                sayMarked(box, t.f);
            else if (t === null || t === void 0 ? void 0 : t.s)
                sayMarked(box, t.s);
            if (t === null || t === void 0 ? void 0 : t.up)
                sayMarked(box, t.up);
            if (rec.conc)
                box.append(el('p', 'drawer-foot', ((_b = (_a = rec.summon) === null || _a === void 0 ? void 0 : _a.loose) === null || _b === void 0 ? void 0 : _b.stay) ? 'Пока держится концентрация, призванные рядом. Прервётся раньше срока — вышедший из-под контроля останется ещё на время.' : 'Пока держится концентрация, призванные рядом. Прервётся концентрация — они уйдут.'));
            const flow = el('div', 'ft-flow');
            actsOf(box).append(flow);
            const got = (_d = (_c = ctx.hero.state) === null || _c === void 0 ? void 0 : _c.sumRoll) === null || _d === void 0 ? void 0 : _d[rec.id];
            if (got) {
                const out = el('div', 'ft-note');
                flow.append(out);
                const sum = rec.summon;
                const from = [...ctx.rules.creatures.values()].filter((c) => c.type === sum.from.type && (!sum.from.sub || c.sub === sum.from.sub) && c.cr !== null && c.cr <= got.cr).map((c) => c.id);
                askThen(ctx, out, { n: `Выпало ${got.d}: придут ${got.n}. Кого призвать?`, need: { field: 'creature', n: 'Существо', from }, cmd: { t: 'summon.add', via: rec.id } }, (r) => afterCall(ctx, r, rec.n));
                return;
            }
            castButtons(ctx, flow, rec, sp, (r) => afterCall(ctx, r, rec.n));
        },
    });
}
function callActSheet(ctx, a) {
    const t = actText(a);
    ctx.drawer[isV2() ? 'push' : 'show']({
        title: a.n, sub: COST_WORDS[a.cost] || '',
        marks: marksOf(ctx, { kind: 'act', act: a }),
        body: (box) => {
            const og = originBox(ctx, actOrigin(ctx, a), a.n, true);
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
            const out = el('div', 'ft-note');
            const send = (c) => {
                const r = ctx.play(c);
                if (r.no) {
                    if (r.no.need) {
                        askNeed(ctx, out, r.no, c, send);
                        return;
                    }
                    noLine(ctx, out, r.no, () => callActSheet(ctx, a));
                    return;
                }
                ctx.redraw();
                afterCall(ctx, r, a.n);
            };
            actsOf(box).append(useBtn(() => send({ t: 'use', act: a.id }), { mark: spendMarkOf(ctx, a), spent: !spellReady(ctx, a) }), out);
        },
    });
}
