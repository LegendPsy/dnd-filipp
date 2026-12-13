// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/field.js
import { CONDITIONS, DAMAGE, CREATURE_TYPES } from '../../format/dict.js';
import { allyOffersOf, hitPlan, moments } from '../../core/offers.js';
import { allyView } from '../../core/allies.js';
import { roman, signed } from '../words.js';
import { dice } from './bag.js';
import { el, btn, say } from './parts.js';
import { AB_SAVE, COST_WORDS, askNeed, costSign, dmgWord, noLine, numField } from './fight.js';
import { dmgMark, condMark } from '../marks.js';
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
        var _a, _b, _c;
        const rec = a.src === 'spell' ? ctx.rules.spells.get(a.id) : (_a = ctx.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a;
        return { a, n: (rec === null || rec === void 0 ? void 0 : rec.n) || a.id, move: (_c = (_b = rec === null || rec === void 0 ? void 0 : rec.eff) === null || _b === void 0 ? void 0 : _b.foe) === null || _c === void 0 ? void 0 : _c.move };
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
            const nums = el('div', 'ft-types');
            for (const n of COUNTS) {
                const b = btn('ft-chip', () => addFoesSheet(ctx, { count: n, same }));
                b.textContent = String(n);
                if (n === count)
                    b.classList.add('is-on');
                nums.append(b);
            }
            box.append(nums);
            const rows = [];
            if (count > 1) {
                const seg = el('div', 'row mode ft-seg');
                seg.style.gridTemplateColumns = '1fr 1fr';
                for (const [v, n] of ([[true, 'Все одинаковые'], [false, 'Все разные']])) {
                    const b = btn('mode-b', () => addFoesSheet(ctx, { count, same: v }));
                    b.textContent = n;
                    if (v === same)
                        b.classList.add('is-on');
                    seg.append(b);
                }
                box.append(seg);
            }
            const lines = same ? 1 : count;
            for (let i = 0; i < lines; i++) {
                const r = el('div', 'fd-form');
                const name = (el('input', 'ft-input'));
                name.placeholder = same ? (count > 1 ? 'Имя: «Гоблин» → Гоблин 1, 2 …' : 'Имя, например «Гоблин»') : `Враг ${i + 1}: имя`;
                name.maxLength = 36;
                name.setAttribute('aria-label', 'Имя');
                const hp = numInput('Хиты');
                const ac = numInput('КД');
                r.append(name, hp, ac);
                box.append(r);
                rows.push({ n: name, hp, ac });
            }
            const out = el('p', 'drawer-foot');
            const go = btn('go', () => {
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
            go.textContent = count > 1 ? `Добавить врагов: ${count}` : 'Добавить врага';
            box.append(go, out);
            say(box, 'Хиты и класс доспеха можно не писать: тогда лист помнит только имя и ваши метки. С хитами урон ваших атак по врагу отнимается сам.');
        },
    });
}
function numInput(label) {
    const i = (el('input', 'ft-input fd-num'));
    i.type = 'number';
    i.inputMode = 'numeric';
    i.min = '1';
    i.max = '999';
    i.placeholder = label;
    i.setAttribute('aria-label', label);
    return i;
}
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
                const hurt = btn('ft-chip ft-chip-go', () => { if (n() >= 0 && inp.value)
                    play({ t: 'foe.hurt', foe: f.id, n: n() }, `Минус ${n()}.`); });
                hurt.textContent = 'Ранили';
                const heal = btn('ft-chip', () => { if (n() > 0)
                    play({ t: 'foe.heal', foe: f.id, n: n() }, `Плюс ${n()}.`); });
                heal.textContent = 'Вылечился';
                hpRow.append(hurt, heal);
            }
            const set = btn('ft-chip', () => { if (n() >= 1)
                play({ t: 'foe.set', foe: f.id, ...(f.hp ? { hp: Math.min(n(), f.hp.max) } : { max: n() }) }, 'Хиты записаны.'); });
            set.textContent = f.hp ? 'Хиты стали' : 'Записать хиты';
            hpRow.append(set);
            box.append(hpRow);
            box.append(el('h3', 'ft-h3', 'Состояния на цели'));
            const cs = el('div', 'ft-types');
            for (const k of CONDS) {
                const on = (f.cond || []).includes(k);
                const b = btn('ft-chip', () => play({ t: 'foe.cond', foe: f.id, id: k, ...(on ? { off: true } : {}) }, on ? `Снято: ${condWord(k)}.` : `На цели: ${condWord(k)}.`));
                b.textContent = CONDITIONS[(k)];
                condMark(b);
                if (on)
                    b.classList.add('is-on');
                cs.append(b);
            }
            box.append(cs);
            const round = ((_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn) === null || _b === void 0 ? void 0 : _b.round) || 0;
            if (round <= 1) {
                const ex = el('div', 'ft-types');
                const surp = btn('ft-chip', () => play({ t: 'foe.set', foe: f.id, surp: !f.surp }, f.surp ? 'Уже не врасплох.' : 'Застигнут врасплох.'));
                surp.textContent = 'Застигнут врасплох';
                if (f.surp)
                    surp.classList.add('is-on');
                const acted = btn('ft-chip', () => play({ t: 'foe.set', foe: f.id, acted: !f.acted }, f.acted ? 'Ещё не ходил.' : 'Уже ходил в этом раунде.'));
                acted.textContent = 'Уже ходил';
                if (f.acted)
                    acted.classList.add('is-on');
                ex.append(surp, acted);
                box.append(el('h3', 'ft-h3', 'Первый раунд'), ex);
            }
            box.append(el('h3', 'ft-h3', 'Вид существа'));
            const kinds = el('div', 'ft-types');
            for (const [k, v] of Object.entries(CREATURE_TYPES)) {
                const b = btn('ft-chip', () => play({ t: 'foe.set', foe: f.id, kind: f.kind === k ? '' : k }, `Вид: ${v.toLowerCase()}.`));
                b.textContent = v;
                if (f.kind === k)
                    b.classList.add('is-on');
                kinds.append(b);
            }
            box.append(kinds);
            box.append(el('h3', 'ft-h3', 'Сопротивление урону'));
            const res = el('div', 'ft-types');
            for (const [k, v] of Object.entries(DAMAGE)) {
                const on = (f.res || []).includes(k);
                const b = btn('ft-chip', () => play({ t: 'foe.set', foe: f.id, res: on ? (f.res || []).filter((x) => x !== k) : [...(f.res || []), k] }, on ? 'Сопротивление снято.' : `Сопротивление: ${v.toLowerCase()}.`));
                b.textContent = v;
                dmgMark(b, k);
                if (on)
                    b.classList.add('is-on');
                res.append(b);
            }
            box.append(res);
            const name = el('label', 'ft-name');
            name.append(el('span', 'tk-field-n', 'Имя цели'));
            const ni = (el('input', 'ft-input'));
            ni.value = f.n;
            ni.maxLength = 40;
            const save = btn('ft-chip', () => { const v = ni.value.trim(); if (v && v !== f.n)
                play({ t: 'foe.name', foe: f.id, n: v }, 'Имя записано.'); });
            save.textContent = 'Назвать';
            name.append(ni, save);
            box.append(name);
            const down = btn('go', () => play({ t: 'foe.down', foe: f.id, ...(f.down ? { up: true } : {}) }, f.down ? 'Цель снова на ногах.' : 'У цели 0 хитов.'));
            down.textContent = f.down ? 'Снова на ногах' : 'У цели 0 хитов';
            const off = btn('go go-2', () => {
                const r = ctx.play({ t: 'foe.off', foe: f.id });
                if (r.no) {
                    again(r.no.n);
                    return;
                }
                ctx.redraw();
                ctx.drawer.hide();
            });
            off.textContent = 'Ушёл из боя';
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
            const fail = btn('ft-chip ft-chip-go', () => hit('fail'));
            fail.textContent = `Провалил ${AB_SAVE[rec.save.ab] || ''}`.trim();
            const ok = btn('ft-chip', () => hit('ok'));
            ok.textContent = 'Спасся';
            z.append(fail, ok);
        }
        else {
            const b = btn('ft-chip ft-chip-go', () => hit(undefined));
            b.textContent = 'Урон';
            z.append(b);
        }
        z.append(out);
        card.append(z);
    }
    const go = btn('ft-chip ft-chip-go fd-go', () => { ctx.ui.foe = f.id; ctx.go('fight'); });
    go.textContent = 'Бить по нему ›';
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
            const name = (el('input', 'ft-input'));
            name.placeholder = 'Имя, например «Торн»';
            name.maxLength = 40;
            name.setAttribute('aria-label', 'Имя');
            const hp = numInput('Хиты');
            const ac = numInput('КД');
            r.append(name, hp, ac);
            box.append(r);
            const out = el('p', 'drawer-foot');
            const go = btn('go', () => {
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
            go.textContent = 'Добавить союзника';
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
            if (note)
                box.append(el('p', 'ft-note', note));
            if (a.live)
                say(box, 'Хиты и состояния приходят из его приложения.');
            const { lab, inp } = numField(a.hp ? 'Сколько' : 'Максимум хитов');
            box.append(lab);
            const n = () => Number(inp.value);
            const hpRow = el('div', 'ft-types');
            if (a.hp) {
                const hurt = btn('ft-chip ft-chip-go', () => { if (inp.value)
                    play({ t: 'ally.hurt', ally: a.id, n: n() }, `Минус ${n()}.`); });
                hurt.textContent = 'Ранили';
                const heal = btn('ft-chip', () => { if (n() > 0)
                    play({ t: 'ally.heal', ally: a.id, n: n() }, `Плюс ${n()}.`); });
                heal.textContent = 'Вылечили';
                hpRow.append(hurt, heal);
            }
            const set = btn('ft-chip', () => { if (n() >= 1)
                play({ t: 'ally.set', ally: a.id, ...(a.hp ? { hp: Math.min(n(), a.hp.max) } : { max: n() }) }, 'Хиты записаны.'); });
            set.textContent = a.hp ? 'Хиты стали' : 'Записать хиты';
            hpRow.append(set);
            box.append(hpRow);
            box.append(el('h3', 'ft-h3', 'Состояния'));
            const cs = el('div', 'ft-types');
            for (const k of CONDS) {
                const on = (a.cond || []).includes(k);
                const b = btn('ft-chip', () => play({ t: 'ally.cond', ally: a.id, id: k, ...(on ? { off: true } : {}) }, on ? `Снято: ${condWord(k)}.` : `На нём: ${condWord(k)}.`));
                b.textContent = CONDITIONS[(k)];
                condMark(b);
                if (on)
                    b.classList.add('is-on');
                cs.append(b);
            }
            box.append(cs);
            if (a.mine.length) {
                box.append(el('h3', 'ft-h3', 'Ваше на нём'));
                say(box, a.mine.map((x) => x.n + (x.conc ? ' (концентрация)' : '')).join(', '));
            }
            box.append(el('h3', 'ft-h3', 'Что ещё на нём (наложил кто-то другой)'));
            const effs = el('div', 'ft-types');
            for (const e of a.eff || []) {
                const b = btn('ft-chip is-on', () => play({ t: 'ally.eff', ally: a.id, n: e.n, off: true }, `Снято: ${e.n}.`));
                b.textContent = `${e.n} ✕`;
                effs.append(b);
            }
            box.append(effs);
            const er = el('label', 'ft-name');
            er.append(el('span', 'tk-field-n', 'Эффект словами: «Ускорение», «проклятие»'));
            const ei = (el('input', 'ft-input'));
            ei.maxLength = 40;
            const add = btn('ft-chip', () => { const v = ei.value.trim(); if (v)
                play({ t: 'ally.eff', ally: a.id, n: v }, `Записано: ${v}.`); });
            add.textContent = 'Записать';
            er.append(ei, add);
            box.append(er);
            const off = btn('go go-2', () => {
                const r = ctx.play({ t: 'ally.off', ally: a.id });
                if (r.no) {
                    again(r.no.n);
                    return;
                }
                ctx.ui.fdSel = 'foe';
                ctx.redraw();
                ctx.drawer.hide();
            });
            off.textContent = 'Ушёл с поля боя';
            box.append(off);
        },
    });
}
