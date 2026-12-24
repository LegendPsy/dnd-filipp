// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/field.js
import { moveCost } from '../../core/foes.js';
import { CONDITIONS, DAMAGE, CREATURE_TYPES } from '../../format/dict.js';
import { allyOffersOf, hitPlan, moments } from '../../core/offers.js';
import { allyView } from '../../core/allies.js';
import { roman, signed } from '../words.js';
import { dice } from './bag.js';
import { el, btn, say } from './parts.js';
import { modeSwitch, manySwitch } from '../modes.js';
import { AB_SAVE, COST_WORDS, askNeed, costSign, dmgWord, noLine, numField } from './fight.js';
import { dmgPart } from '../marks.js';
import { deedBtn, softBtn } from '../kit.js';
import { textField } from '../fields.js';
const COUNTS = [1, 2, 3, 4, 5, 6, 8, 10];
const CONDS = Object.keys(CONDITIONS).filter((k) => k !== 'exhaustion');
const condWord = (k) => (CONDITIONS[(k)] || k).toLowerCase();
export function mountField(pane, ctx) {
    var _a, _b;
    const box = el('div', 'field');
    pane.append(box);
    const round = ((_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn) === null || _b === void 0 ? void 0 : _b.round) || 0;
    const head = el('div', 'fd-head');
    head.append(el('h2', 'fd-title', 'Поле боя'), el('span', 'fd-round', round ? `Раунд ${round}` : 'бой начался'));
    box.append(head);
    box.append(sectionHead('Враги'), foesRow(ctx));
    box.append(noteCard(ctx));
    box.append(sectionHead('Союзники'), alliesRow(ctx));
}
function sectionHead(t) {
    const h = el('div', 'fd-sec');
    h.append(el('h3', 'fd-sec-t', t), el('span', 'fd-sec-line'));
    return h;
}
function medal(o, onTap) {
    const b = btn('fd-medal', onTap);
    b.dataset[o.kind] = o.id;
    if (o.on) {
        b.classList.add('is-on');
        b.setAttribute('aria-pressed', 'true');
    }
    if (o.down)
        b.classList.add('is-down');
    const face = el('span', 'fd-face');
    face.append(el('b', 'fd-letter', (o.n.trim().charAt(0) || '?').toUpperCase()));
    if (o.badge)
        face.append(el('span', 'fd-badge', o.badge));
    b.append(face, el('span', 'fd-n', o.n));
    const bar = el('span', 'fd-hp');
    if (o.down) {
        bar.classList.add('is-down');
        bar.append(el('span', 'fd-hp-t', 'повержен'));
    }
    else if (o.hp) {
        const fill = el('span', 'fd-hp-fill');
        fill.style.width = `${Math.round((100 * o.hp.cur) / o.hp.max)}%`;
        bar.append(fill, el('span', 'fd-hp-t', `${o.hp.cur} / ${o.hp.max}${o.hp.temp ? ` +${o.hp.temp}` : ''}`));
    }
    else {
        bar.classList.add('is-none');
        bar.append(el('span', 'fd-hp-t', 'хиты ?'));
    }
    const line = el('span', 'fd-line');
    line.append(bar);
    if (o.ac !== undefined)
        line.append(el('span', 'fd-ac', String(o.ac)));
    b.append(line);
    return b;
}
function addMedal(label, onTap) {
    const b = btn('fd-medal fd-add', onTap);
    const face = el('span', 'fd-face');
    face.append(el('b', 'fd-letter', '+'));
    b.append(face, el('span', 'fd-n', label));
    return b;
}
function marksOn(ctx, foe) {
    var _a;
    return (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).filter((a) => { var _a, _b; return ((_a = a.opts) === null || _a === void 0 ? void 0 : _a.foe) === foe || (((_b = a.opts) === null || _b === void 0 ? void 0 : _b.foes) || []).includes(foe); }).map((a) => {
        var _a;
        const rec = a.src === 'spell' ? ctx.rules.spells.get(a.id) : (_a = ctx.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a;
        return { a, n: (rec === null || rec === void 0 ? void 0 : rec.n) || a.id, move: moveCost(ctx.sheet, rec === null || rec === void 0 ? void 0 : rec.eff) };
    });
}
function foeBadge(ctx, f) {
    var _a, _b, _c;
    const m = marksOn(ctx, f.id);
    if (m.length)
        return m[0].n;
    if ((_a = f.cond) === null || _a === void 0 ? void 0 : _a.length)
        return condWord(f.cond[0]);
    if (f.surp && (((_c = (_b = ctx.hero.state) === null || _b === void 0 ? void 0 : _b.turn) === null || _c === void 0 ? void 0 : _c.round) || 0) <= 1)
        return 'врасплох';
    return '';
}
function pickedFoe(ctx) {
    var _a;
    const foes = ((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.foes) || [];
    let f = foes.find((x) => x.id === ctx.ui.foe && !x.down);
    if (!f)
        f = foes.find((x) => !x.down);
    ctx.ui.foe = f === null || f === void 0 ? void 0 : f.id;
    return f;
}
function foesRow(ctx) {
    var _a;
    const row = el('div', 'fd-row');
    row.setAttribute('aria-label', 'Враги');
    const pick = pickedFoe(ctx);
    const foes = ((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.foes) || [];
    const order = [...foes.filter((f) => !f.down), ...foes.filter((f) => f.down)];
    for (const f of order) {
        const on = ctx.ui.fdSel !== 'ally' && f === pick;
        row.append(medal({ kind: 'foe', id: f.id, n: f.n, hp: f.hp, ac: f.ac, badge: foeBadge(ctx, f), down: f.down, on }, () => {
            if (!on && !f.down) {
                ctx.ui.foe = f.id;
                ctx.ui.fdSel = 'foe';
                ctx.redraw();
                return;
            }
            foeSheet(ctx, f.id);
        }));
    }
    row.append(addMedal('Добавить врага', () => addFoesSheet(ctx)));
    return row;
}
function addFoesSheet(ctx, st = {}) {
    var _a, _b;
    const count = (_a = st.count) !== null && _a !== void 0 ? _a : 1;
    const same = (_b = st.same) !== null && _b !== void 0 ? _b : true;
    ctx.drawer.show({
        title: 'Добавить врагов', sub: 'хиты и КД — если мастер сказал',
        body: (box) => {
            if (st.note)
                box.append(el('p', 'ft-note', st.note));
            box.append(el('h3', 'ft-h3', 'Сколько'));
            box.append(modeSwitch(COUNTS.map((n) => ({ v: n, n: String(n) })), count, (n) => addFoesSheet(ctx, { count: n, same }), { label: 'Сколько врагов', hide: true, key: 'count', cols: 8 }));
            const rows = [];
            if (count > 1) {
                box.append(modeSwitch([{ v: true, n: 'Все одинаковые' }, { v: false, n: 'Все разные' }], same, (v) => addFoesSheet(ctx, { count, same: v }), { label: 'Какие враги', hide: true, key: 'same' }));
            }
            const lines = same ? 1 : count;
            for (let i = 0; i < lines; i++) {
                const r = el('div', 'fd-form');
                const name = textField({ hint: same ? (count > 1 ? 'Имя: «Гоблин» → Гоблин 1, 2 …' : 'Имя, например «Гоблин»') : `Враг ${i + 1}: имя`, max: 36, label: 'Имя' });
                const hp = numInput('Хиты');
                const ac = numInput('КД');
                r.append(name, hp, ac);
                box.append(r);
                rows.push({ n: name, hp, ac });
            }
            const out = el('p', 'drawer-foot');
            const go = deedBtn(count > 1 ? `Добавить врагов: ${count}` : 'Добавить врага', () => {
                var _a;
                const val = (i) => (i.value.trim() ? Number(i.value) : undefined);
                let cmd;
                if (same) {
                    const x = rows[0];
                    cmd = { t: 'foe.add', ...(x.n.value.trim() ? { n: x.n.value.trim() } : {}), ...(count > 1 ? { count } : {}), ...(val(x.hp) ? { hp: val(x.hp) } : {}), ...(val(x.ac) ? { ac: val(x.ac) } : {}) };
                }
                else {
                    cmd = { t: 'foe.add', list: rows.map((x) => ({ ...(x.n.value.trim() ? { n: x.n.value.trim() } : {}), ...(val(x.hp) ? { hp: val(x.hp) } : {}), ...(val(x.ac) ? { ac: val(x.ac) } : {}) })) };
                }
                const r = ctx.play(cmd);
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                ctx.ui.foe = (_a = r.out.foe) === null || _a === void 0 ? void 0 : _a.id;
                ctx.ui.fdSel = 'foe';
                ctx.redraw();
                ctx.drawer.hide();
            });
            box.append(go, out);
            say(box, 'Хиты и класс доспеха можно не писать: тогда лист помнит только имя и ваши метки. С хитами урон ваших атак по врагу отнимается сам.');
        },
    });
}
const numInput = (label) => textField({ hint: label, label, num: { min: 1, max: 999 }, cls: 'fd-num' });
function foeSheet(ctx, id, note) {
    var _a;
    const f = (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.foes) || []).find((x) => x.id === id);
    if (!f) {
        ctx.drawer.hide();
        return;
    }
    const again = (n) => { ctx.redraw(); foeSheet(ctx, id, n); };
    const play = (cmd, ok) => {
        var _a, _b, _c, _d;
        const r = ctx.play(cmd);
        again(r.no ? r.no.n : [ok, ((_c = (_b = (_a = r.out) === null || _a === void 0 ? void 0 : _a.hurt) === null || _b === void 0 ? void 0 : _b.res) === null || _c === void 0 ? void 0 : _c.length) ? `(${r.out.hurt.res.join(', ')})` : '', ((_d = r.out) === null || _d === void 0 ? void 0 : _d.down) ? 'У цели 0 хитов.' : ''].filter(Boolean).join(' '));
    };
    ctx.drawer.show({
        title: f.n, sub: [f.hp ? `хиты ${f.hp.cur} из ${f.hp.max}` : 'хиты не записаны', f.ac ? `КД ${f.ac}` : ''].filter(Boolean).join(' · '),
        body: (box) => {
            var _a, _b;
            if (note)
                box.append(el('p', 'ft-note', note));
            const { lab, inp } = numField(f.hp ? 'Сколько' : 'Хиты цели (сказал мастер)');
            box.append(lab);
            const hpRow = el('div', 'ft-types');
            const n = () => Number(inp.value);
            if (f.hp) {
                const hurt = softBtn('Ранили', () => { if (n() >= 0 && inp.value)
                    play({ t: 'foe.hurt', foe: f.id, n: n() }, `Минус ${n()}.`); });
                const heal = softBtn('Вылечился', () => { if (n() > 0)
                    play({ t: 'foe.heal', foe: f.id, n: n() }, `Плюс ${n()}.`); });
                hpRow.append(hurt, heal);
            }
            const set = softBtn(f.hp ? 'Хиты стали' : 'Записать хиты', () => { if (n() >= 1)
                play({ t: 'foe.set', foe: f.id, ...(f.hp ? { hp: Math.min(n(), f.hp.max) } : { max: n() }) }, 'Хиты записаны.'); });
            hpRow.append(set);
            box.append(hpRow);
            box.append(el('h3', 'ft-h3', 'Состояния на цели'));
            box.append(manySwitch(CONDS.map((k) => ({ v: k, n: CONDITIONS[(k)], on: (f.cond || []).includes(k), data: { cond: k } })), (k, yes) => play({ t: 'foe.cond', foe: f.id, id: k, ...(yes ? {} : { off: true }) }, yes ? `На цели: ${condWord(k)}.` : `Снято: ${condWord(k)}.`), { label: 'Состояния на цели', hide: true, key: 'cond', cols: 3 }));
            const round = ((_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn) === null || _b === void 0 ? void 0 : _b.round) || 0;
            if (round <= 1) {
                const ex = manySwitch([{ v: 'surp', n: 'Застигнут врасплох', on: !!f.surp }, { v: 'acted', n: 'Уже ходил', on: !!f.acted }], (k, yes) => play({ t: 'foe.set', foe: f.id, [k]: yes }, k === 'surp' ? (yes ? 'Застигнут врасплох.' : 'Уже не врасплох.') : yes ? 'Уже ходил в этом раунде.' : 'Ещё не ходил.'), { label: 'Первый раунд', hide: true, key: 'first' });
                box.append(el('h3', 'ft-h3', 'Первый раунд'), ex);
            }
            box.append(el('h3', 'ft-h3', 'Вид существа'));
            box.append(modeSwitch(Object.entries(CREATURE_TYPES).map(([k, v]) => ({ v: k, n: v, data: { kind: k } })), f.kind, (k) => play({ t: 'foe.set', foe: f.id, kind: k || '' }, k ? `Вид: ${CREATURE_TYPES[(k)].toLowerCase()}.` : 'Вид снят.'), { label: 'Вид существа', hide: true, off: true, key: 'kind', cols: 3 }));
            box.append(el('h3', 'ft-h3', 'Сопротивление урону'));
            box.append(manySwitch(Object.entries(DAMAGE).map(([k, v]) => ({ ...dmgPart(k, v), on: (f.res || []).includes(k) })), (k, yes) => play({ t: 'foe.set', foe: f.id, res: yes ? [...(f.res || []), k] : (f.res || []).filter((x) => x !== k) }, yes ? `Сопротивление: ${DAMAGE[(k)].toLowerCase()}.` : 'Сопротивление снято.'), { label: 'Сопротивление урону', hide: true, key: 'res', cols: 3 }));
            const name = el('label', 'ft-name');
            name.append(el('span', 'tk-field-n', 'Имя цели'));
            const ni = textField({ value: f.n, max: 40 });
            const save = softBtn('Назвать', () => { const v = ni.value.trim(); if (v && v !== f.n)
                play({ t: 'foe.name', foe: f.id, n: v }, 'Имя записано.'); });
            name.append(ni, save);
            box.append(name);
            const down = deedBtn('', () => play({ t: 'foe.down', foe: f.id, ...(f.down ? { up: true } : {}) }, f.down ? 'Цель снова на ногах.' : 'У цели 0 хитов.'));
            down.textContent = f.down ? 'Снова на ногах' : 'У цели 0 хитов';
            const off = softBtn('Ушёл из боя', () => {
                const r = ctx.play({ t: 'foe.off', foe: f.id });
                if (r.no) {
                    again(r.no.n);
                    return;
                }
                ctx.redraw();
                ctx.drawer.hide();
            });
            box.append(down, off);
        },
    });
}
function noteCard(ctx) {
    const card = el('div', 'fd-note');
    const allies = allyView(ctx.hero, ctx.rules);
    const ally = ctx.ui.fdSel === 'ally' ? allies.find((a) => a.id === ctx.ui.ally) : null;
    if (ally) {
        allyNote(ctx, card, ally);
        return card;
    }
    const f = pickedFoe(ctx);
    if (!f) {
        card.classList.add('is-empty');
        say(card, 'Нажмите «Добавить врага», чтобы видеть хиты врагов и итог урона по каждому. Союзников добавьте внизу.');
        return card;
    }
    foeNote(ctx, card, f);
    return card;
}
function dmgText(plan) {
    const parts = plan.dmg.map((d) => `${dice(d.d)} ${dmgWord(d.t)}${d.n ? ` (${d.n})` : ''}`.trim());
    for (const p of plan.plus)
        parts.push(`${p.v} (${p.n})`);
    return parts.join(' + ');
}
function foeNote(ctx, card, f) {
    var _a, _b;
    const top = el('div', 'fd-note-top');
    top.append(el('b', 'fd-note-n', f.n));
    const facts = [f.ac ? `КД ${f.ac}` : '', f.kind ? CREATURE_TYPES[(f.kind)] : '', ...(f.cond || []).map(condWord)].filter(Boolean);
    if (facts.length)
        top.append(el('span', 'fd-note-f', facts.join(' · ')));
    card.append(top);
    const marks = marksOn(ctx, f.id);
    if (marks.length)
        card.append(el('p', 'fd-on', `На нём: ${marks.map((m) => m.n).join(', ')}`));
    const rank = (a) => (a.kind === 'weapon' || a.kind === 'creature' ? 0 : a.kind === 'spell' ? 1 : 2);
    const atks = (ctx.sheet.attacks || []).filter((a) => (a.kind === 'weapon' ? a.eq : a.hit !== undefined))
        .map((a, i) => ({ a, i })).sort((x, y) => rank(x.a) - rank(y.a) || (x.a.lvl || 0) - (y.a.lvl || 0) || x.i - y.i)
        .map((x) => x.a).filter((a, _i, all) => a.kind !== 'unarmed' || all.length === 1).slice(0, 3);
    const list = el('div', 'fd-atks');
    for (const a of atks) {
        const plan = hitPlan(ctx.hero, { with: a.uid || a.with, foe: f.id }, ctx.rules);
        if (!plan)
            continue;
        const r = btn('fd-atk', () => { ctx.ui.foe = f.id; ctx.go('fight'); });
        r.append(el('span', 'fd-atk-n', a.kind === 'unarmed' ? 'Удар без оружия' : a.n || ((_a = ctx.rules.spells.get(a.with)) === null || _a === void 0 ? void 0 : _a.n) || a.with));
        r.append(el('b', 'fd-atk-hit', plan.hit !== undefined ? signed(plan.hit) : ''));
        const d = el('span', 'fd-atk-d', dmgText(plan));
        if (plan.adv)
            d.append(el('em', '', plan.adv > 0 ? ' · с преимуществом' : ' · с помехой'));
        if (plan.autoCrit)
            d.append(el('em', '', ' · попадание критическое'));
        r.append(d);
        list.append(r);
    }
    if (list.childElementCount)
        card.append(list);
    const why = atks.length ? ((_b = hitPlan(ctx.hero, { with: atks[0].uid || atks[0].with, foe: f.id }, ctx.rules)) === null || _b === void 0 ? void 0 : _b.why) || [] : [];
    if (why.length)
        card.append(el('p', 'fd-why', why.join('; ')));
    const zone = moments(ctx.hero, ctx.rules).find((m) => m.t === 'zone');
    for (const id of (zone === null || zone === void 0 ? void 0 : zone.zone) || []) {
        const rec = ctx.rules.spells.get(id);
        const z = el('div', 'fd-zone');
        z.append(el('span', '', `${rec.n}: враг вошёл или начал ход в области`));
        const out = el('span', 'fd-zone-out');
        const hit = (save) => {
            const r = ctx.play({ t: 'zone.hit', id, foe: f.id, ...(save ? { save } : {}) });
            if (r.no) {
                out.textContent = r.no.n;
                return;
            }
            ctx.redraw();
        };
        if (rec.save) {
            const fail = softBtn(`Провалил ${AB_SAVE[rec.save.ab] || ''}`.trim(), () => hit('fail'));
            const ok = softBtn('Спасся', () => hit('ok'));
            z.append(fail, ok);
        }
        else {
            const b = deedBtn('Урон', () => hit(undefined));
            z.append(b);
        }
        z.append(out);
        card.append(z);
    }
    const go = deedBtn('Бить по нему ›', () => { ctx.ui.foe = f.id; ctx.go('fight'); }, 'fd-go');
    card.append(go);
}
function allyNote(ctx, card, a) {
    var _a;
    const top = el('div', 'fd-note-top');
    top.append(el('b', 'fd-note-n', a.n));
    const facts = [a.hp ? `хиты ${a.hp.cur} из ${a.hp.max}` : '', a.ac ? `КД ${a.ac}` : ''].filter(Boolean);
    if (facts.length)
        top.append(el('span', 'fd-note-f', facts.join(' · ')));
    card.append(top);
    const on = [...(a.cond || []).map(condWord), ...a.mine.map((x) => `${x.n} (ваше)`), ...(a.eff || []).map((x) => x.n + (x.by ? ` (${x.by})` : ''))];
    card.append(el('p', 'fd-on', on.length ? `На нём: ${on.join(', ')}` : 'На нём ничего'));
    const list = allyOffersOf(ctx.hero, a.id, ctx.rules);
    if (!list.length) {
        card.append(el('p', 'fd-why', a.hp && a.hp.cur >= a.hp.max && !(a.cond || []).length ? 'Хиты полные, состояний нет: лечить и снимать нечего.' : 'Из ваших заклинаний и умений ему сейчас ничего не подходит.'));
        return;
    }
    const out = el('p', 'ft-note');
    const offs = el('div', 'fd-offers');
    const run = (cmd) => {
        var _a;
        const r = ctx.play(cmd);
        if (((_a = r.no) === null || _a === void 0 ? void 0 : _a.code) === 'need' && r.no.need) {
            askNeed(ctx, out, r.no, cmd, run);
            return;
        }
        if (r.no) {
            noLine(ctx, out, r.no, () => ctx.redraw());
            return;
        }
        ctx.redraw();
    };
    for (const o of list.slice(0, 4)) {
        const b = btn('fd-offer', () => { if (o.can)
            run(o.cmd);
        else if (o.no)
            noLine(ctx, out, o.no, () => ctx.redraw()); });
        if (!o.can)
            b.classList.add('is-no');
        const sign = costSign(o.cost);
        const t = el('span', 'fd-offer-n');
        if (sign)
            t.append(sign, ' ');
        t.append(o.n);
        const what = o.why === 'heal' ? `вылечить${o.heal ? ` ${dice(o.heal)}` : ''}` : o.why === 'down' ? 'поднять с 0 хитов' : o.why === 'cure' ? `снять: ${(o.cure || []).map(condWord).join(', ')}` : 'усилить';
        b.append(t, el('span', 'fd-offer-w', [what, ((_a = o.cmd) === null || _a === void 0 ? void 0 : _a.slot) ? `ячейкой ${roman(o.cmd.slot)}` : '', COST_WORDS[o.cost] && !sign ? COST_WORDS[o.cost] : ''].filter(Boolean).join(' · ')));
        offs.append(b);
    }
    card.append(offs, out);
}
function alliesRow(ctx) {
    var _a, _b, _c, _d;
    const row = el('div', 'fd-row');
    row.setAttribute('aria-label', 'Союзники');
    const list = allyView(ctx.hero, ctx.rules);
    for (const a of list) {
        const on = ctx.ui.fdSel === 'ally' && ctx.ui.ally === a.id;
        const badge = ((_a = a.cond) === null || _a === void 0 ? void 0 : _a.length) ? condWord(a.cond[0]) : ((_b = a.mine[0]) === null || _b === void 0 ? void 0 : _b.n) || ((_d = (_c = a.eff) === null || _c === void 0 ? void 0 : _c[0]) === null || _d === void 0 ? void 0 : _d.n) || '';
        row.append(medal({ kind: 'ally', id: a.id, n: a.n, hp: a.hp, ac: a.ac, badge, down: false, on }, () => {
            if (!on) {
                ctx.ui.ally = a.id;
                ctx.ui.fdSel = 'ally';
                ctx.redraw();
                return;
            }
            allySheet(ctx, a.id);
        }));
    }
    row.append(addMedal('Добавить союзника', () => addAllySheet(ctx)));
    return row;
}
function addAllySheet(ctx) {
    ctx.drawer.show({
        title: 'Добавить союзника', sub: 'сопартиец рядом с вами',
        body: (box) => {
            const r = el('div', 'fd-form');
            const name = textField({ hint: 'Имя, например «Торн»', max: 40, label: 'Имя' });
            const hp = numInput('Хиты');
            const ac = numInput('КД');
            r.append(name, hp, ac);
            box.append(r);
            const out = el('p', 'drawer-foot');
            const go = deedBtn('Добавить союзника', () => {
                var _a;
                const v = name.value.trim();
                if (!v) {
                    out.textContent = 'Напишите имя союзника.';
                    return;
                }
                const res = ctx.play({ t: 'ally.add', n: v, ...(hp.value ? { max: Number(hp.value) } : {}), ...(ac.value ? { ac: Number(ac.value) } : {}) });
                if (res.no) {
                    out.textContent = res.no.n;
                    return;
                }
                ctx.ui.ally = (_a = res.out.ally) === null || _a === void 0 ? void 0 : _a.id;
                ctx.ui.fdSel = 'ally';
                ctx.redraw();
                ctx.drawer.hide();
            });
            box.append(go, out);
            say(box, 'Хиты — максимум союзника, их можно поправить потом. Когда сопартийцы будут играть в этом же приложении, их хиты и состояния будут приходить сами.');
        },
    });
}
function allySheet(ctx, id, note) {
    const a = allyView(ctx.hero, ctx.rules).find((x) => x.id === id);
    if (!a) {
        ctx.drawer.hide();
        return;
    }
    const again = (n) => { ctx.redraw(); allySheet(ctx, id, n); };
    const play = (cmd, ok) => { const r = ctx.play(cmd); again(r.no ? r.no.n : ok); };
    ctx.drawer.show({
        title: a.n, sub: [a.hp ? `хиты ${a.hp.cur} из ${a.hp.max}${a.hp.temp ? `, временные ${a.hp.temp}` : ''}` : 'хиты не записаны', a.ac ? `КД ${a.ac}` : ''].filter(Boolean).join(' · '),
        body: (box) => {
            var _a;
            if (note)
                box.append(el('p', 'ft-note', note));
            if (a.live)
                say(box, 'Хиты и состояния приходят из его приложения.');
            const { lab, inp } = numField(a.hp ? 'Сколько' : 'Максимум хитов');
            box.append(lab);
            const n = () => Number(inp.value);
            const hpRow = el('div', 'ft-types');
            if (a.hp) {
                const hurt = softBtn('Ранили', () => { if (inp.value)
                    play({ t: 'ally.hurt', ally: a.id, n: n() }, `Минус ${n()}.`); });
                const heal = softBtn('Вылечили', () => { if (n() > 0)
                    play({ t: 'ally.heal', ally: a.id, n: n() }, `Плюс ${n()}.`); });
                hpRow.append(hurt, heal);
            }
            const set = softBtn(a.hp ? 'Хиты стали' : 'Записать хиты', () => { if (n() >= 1)
                play({ t: 'ally.set', ally: a.id, ...(a.hp ? { hp: Math.min(n(), a.hp.max) } : { max: n() }) }, 'Хиты записаны.'); });
            hpRow.append(set);
            box.append(hpRow);
            box.append(el('h3', 'ft-h3', 'Состояния'));
            box.append(manySwitch(CONDS.map((k) => ({ v: k, n: CONDITIONS[(k)], on: (a.cond || []).includes(k), data: { cond: k } })), (k, yes) => play({ t: 'ally.cond', ally: a.id, id: k, ...(yes ? {} : { off: true }) }, yes ? `На нём: ${condWord(k)}.` : `Снято: ${condWord(k)}.`), { label: 'Состояния', hide: true, key: 'cond', cols: 3 }));
            if (a.mine.length) {
                box.append(el('h3', 'ft-h3', 'Ваше на нём'));
                say(box, a.mine.map((x) => x.n + (x.conc ? ' (концентрация)' : '')).join(', '));
            }
            box.append(el('h3', 'ft-h3', 'Что ещё на нём (наложил кто-то другой)'));
            if ((_a = a.eff) === null || _a === void 0 ? void 0 : _a.length)
                box.append(manySwitch(a.eff.map((e) => ({ v: e.n, n: `${e.n} ✕`, on: true })), (n) => play({ t: 'ally.eff', ally: a.id, n, off: true }, `Снято: ${n}.`), { label: 'Что ещё на нём', hide: true, key: 'eff' }));
            const er = el('label', 'ft-name');
            er.append(el('span', 'tk-field-n', 'Эффект словами: «Ускорение», «проклятие»'));
            const ei = textField({ max: 40 });
            const add = softBtn('Записать', () => { const v = ei.value.trim(); if (v)
                play({ t: 'ally.eff', ally: a.id, n: v }, `Записано: ${v}.`); });
            er.append(ei, add);
            box.append(er);
            const off = softBtn('Ушёл с поля боя', () => {
                const r = ctx.play({ t: 'ally.off', ally: a.id });
                if (r.no) {
                    again(r.no.n);
                    return;
                }
                ctx.ui.fdSel = 'foe';
                ctx.redraw();
                ctx.drawer.hide();
            });
            box.append(off);
        },
    });
}
