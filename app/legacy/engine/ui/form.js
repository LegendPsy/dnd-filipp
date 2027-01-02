// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/form.js
import { el, btn, say, sayMarked } from './tabs/parts.js';
import { plural, kindWords, MOVE_WORDS } from './words.js';
import { tileOf, tileEl, costSign, costOpen } from './tile.js';
import { pickList, chooseOne, pickActs } from './picks.js';
import { LOVED, lovedOf, withStar } from './loved.js';
import { hideGlyph } from './being-signs.js';
import { actsOf } from './drawer.js';
import { leftOf } from './res.js';
import { modeSwitch } from './modes.js';
import { lineIcon } from './icons.js';
import { itemSheet } from './tabs/bag.js';
import { noLine } from './tabs/fight.js';
import { descSheet, hasDesc } from './desc.js';
import { featSheet } from './magic.js';
import { CREATURE_TYPES } from '../format/dict.js';
import { BODY_GO, heroSheet, heroWords } from '../core/forms.js';
import { derive } from '../core/derive.js';
import { summonMeta } from '../core/summons.js';
import { deedBtn } from './kit.js';
import { askActs } from './ask-box.js';
export function formNow(ctx) {
    var _a;
    const f = ctx.sheet.form;
    return ((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.form) && f && !f.missing ? f : null;
}
export function crText(cr) {
    if (cr === undefined)
        return '?';
    return cr === 0.125 ? '1/8' : cr === 0.25 ? '1/4' : cr === 0.5 ? '1/2' : String(cr);
}
function moveText(sp) {
    return Object.entries(sp || {}).filter(([, v]) => typeof v === 'number' && v > 0).map(([k, v]) => `${MOVE_WORDS[k] || k} ${v}`).join(', ');
}
export const leftText = (ctx) => { var _a, _b; return leftWords((_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.form) === null || _b === void 0 ? void 0 : _b.left); };
function leftWords(v) {
    const m = /^(\d+(?:\.\d+)?) (\w+)$/.exec(String(v || ''));
    if (!m)
        return '';
    const n = Number(m[1]);
    const unit = m[2];
    const sec = unit === 'h' ? n * 3600 : unit === 'min' ? n * 60 : unit === 'round' ? n * 6 : n;
    if (sec >= 3600)
        return `осталось ${Math.round((sec / 3600) * 10) / 10}\u00a0ч`;
    if (sec >= 60)
        return `осталось ${Math.round(sec / 60)}\u00a0мин`;
    const r = Math.max(1, Math.round(sec / 6));
    return `осталось ${r}\u00a0${plural(r, 'раунд', 'раунда', 'раундов')}`;
}
const kindText = (c) => kindWords(c === null || c === void 0 ? void 0 : c.size, c === null || c === void 0 ? void 0 : c.type);
function viaOf(ctx, via) {
    var _a, _b, _c, _d;
    const spell = ctx.rules.spells.get(via);
    if (spell)
        return { n: spell.n, spell, left: null };
    const a = (_a = ctx.rules.acts.get(via)) === null || _a === void 0 ? void 0 : _a.a;
    const id = ((_c = (_b = a === null || a === void 0 ? void 0 : a.pay) === null || _b === void 0 ? void 0 : _b.find((p) => typeof p.res === 'string')) === null || _c === void 0 ? void 0 : _c.res) || via;
    const r = ctx.sheet.own ? (_d = ctx.sheet.res) === null || _d === void 0 ? void 0 : _d[id] : null;
    return { n: (a === null || a === void 0 ? void 0 : a.n) || '', spell: null, left: r && r.max > 0 ? { left: r.left, max: r.max } : null };
}
export function formMark(ctx) {
    const look = ctx.sheet.look;
    if (!look)
        return null;
    const b = btn('fm-off', () => leaveSheet(ctx));
    b.setAttribute('aria-label', `Снять облик: ${look.n}`);
    const i = el('i', 'fm-off-i');
    i.innerHTML = hideGlyph();
    b.append(i, el('span', 'fm-off-n', 'Снять'));
    return b;
}
export function leavePlan(ctx) {
    var _a, _b, _c, _d, _e, _f, _g;
    const s = ctx.sheet;
    const look = s.look;
    if (!look)
        return null;
    const st = ctx.hero.state || {};
    const f = formNow(ctx);
    const rows = [];
    if (!f) {
        const a = (st.act || []).find((x) => x.id === look.id);
        const left = leftWords(a === null || a === void 0 ? void 0 : a.left);
        if (left)
            rows.push({ k: 'Время', v: `${left[0].toUpperCase() + left.slice(1)}. Оно пропадёт.` });
        if (a === null || a === void 0 ? void 0 : a.conc)
            rows.push({ k: 'Концентрация', v: 'Закончится вместе с обликом.' });
        rows.push({ k: 'Вы', v: 'Всё, что давал облик, уйдёт. На «Бой» вернутся ваши обычные плитки.' });
        return { n: look.n, rows, cmd: { t: 'act.end', id: look.id }, again: 'То, что вы потратили на облик, не вернётся.' };
    }
    const own = s.hp;
    const via = viaOf(ctx, f.via);
    const spare = f.hp.own && ((_a = st.hp) === null || _a === void 0 ? void 0 : _a.from) === f.via ? f.hp.temp : 0;
    rows.push({ k: 'Хиты', v: !f.hp.own ? `Станут вашими: ${own.cur} из ${own.max}. Хиты облика (${f.hp.cur}) пропадут.` : `Они и так ваши: ${own.cur} из ${own.max}.${spare ? ` Временные хиты облика (${spare}) пропадут.` : ''}` });
    const left = leftText(ctx);
    if (left)
        rows.push({ k: 'Время', v: `${left[0].toUpperCase() + left.slice(1)}. Оно пропадёт.` });
    if (((_b = st.conc) === null || _b === void 0 ? void 0 : _b.id) === f.via)
        rows.push({ k: 'Концентрация', v: `Закончится: ею держится «${via.n}».` });
    rows.push({ k: 'Вернётся', v: [s.off.some((x) => x.kind === 'spell') ? 'заклинания' : '', 'умения', s.shows.gear ? '' : 'вещи', 'ваши плитки на «Бое»'].filter(Boolean).join(', ').replace(/^./, (c) => c.toUpperCase()) + '.' });
    const again = via.spell ? `Чтобы превратиться снова, «${via.n}» придётся наложить ещё раз.`
        : via.left ? (via.left.left > 0 ? `Чтобы превратиться снова, потратите ещё один «${via.n}»: ${leftOf(via.left.left, via.left.max)}.` : `Превратиться снова не выйдет до отдыха: «${via.n}» потрачен весь.`)
            : 'То, что вы потратили на облик, не вернётся.';
    return { n: f.n, rows, cmd: { t: 'form.leave' }, ...(via.spell && !(((_c = via.spell.form) === null || _c === void 0 ? void 0 : _c.leave) && ((_d = st.conc) === null || _d === void 0 ? void 0 : _d.id) !== f.via) ? {} : { cost: (_g = (_f = (_e = via.spell) === null || _e === void 0 ? void 0 : _e.form) === null || _f === void 0 ? void 0 : _f.leave) !== null && _g !== void 0 ? _g : 'bonus' }), again };
}
export function leaveSheet(ctx) {
    var _a;
    const p = leavePlan(ctx);
    if (!p)
        return;
    const cost = ((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn) ? p.cost : undefined;
    ctx.drawer.show({
        title: 'Снять облик?', sub: p.n,
        body: (box) => {
            const list = el('dl', 'fm-then');
            for (const r of p.rows)
                list.append(el('dt', '', r.k), el('dd', '', r.v));
            box.append(list);
            const out = el('div', 'ft-note');
            say(box, [cost ? 'Тратит бонусное действие.' : '', p.again].filter(Boolean).join(' '));
            const b = deedBtn('', () => {
                const r = ctx.play(p.cmd);
                if (r.no) {
                    out.replaceChildren(el('p', 'gr-todo', r.no.n));
                    return;
                }
                ctx.redraw();
                ctx.drawer.hide();
            });
            const c = cost ? costSign(cost) : null;
            if (c)
                b.append(c);
            b.append(el('span', '', 'Снять облик'));
            if (cost && !costOpen(ctx, cost))
                b.classList.add('is-spent');
            b.dataset.cmd = p.cmd.t;
            actsOf(box).append(askActs({ no: 'Остаться', onNo: () => ctx.drawer.hide(), yes: b }), out);
        },
    });
}
export function heroCtx(ctx) {
    const own = heroSheet(ctx.sheet, ctx.rules);
    return own === ctx.sheet ? ctx : Object.create(ctx, { sheet: { value: own } });
}
export function offSheet(ctx, h, o) {
    const act = (box) => {
        const out = el('div', 'ft-note ft-lack');
        noLine(ctx, out, { n: heroWords(ctx.sheet, o.no, o.n), go: BODY_GO }, () => { });
        box.append(out);
    };
    if (o.f) {
        featSheet(h, o.f, act);
        return;
    }
    const ref = (o.refs || []).find((r) => hasDesc(h, r));
    if (ref) {
        descSheet(h, ref, act);
        return;
    }
    ctx.drawer.show({ title: o.n, body: (box) => { act(actsOf(box)); if (o.note)
            say(box, o.note); } });
}
export function formInfo(ctx) {
    const f = formNow(ctx);
    if (!f)
        return;
    const c = ctx.rules.creatures.get(f.id);
    const via = viaOf(ctx, f.via);
    const own = ctx.sheet.own || {};
    ctx.drawer.show({
        title: f.n, sub: ['ваш облик', leftText(ctx)].filter(Boolean).join(' · '),
        body: (box) => {
            var _a, _b, _c, _d, _e, _f, _g;
            const list = el('dl', 'fm-then');
            const row = (k, v) => { if (v)
                list.append(el('dt', '', k), el('dd', '', v)); };
            row('Кто это', [kindText(c), (c === null || c === void 0 ? void 0 : c.cr) !== undefined && (c === null || c === void 0 ? void 0 : c.cr) !== null ? `опасность ${crText(c.cr)}` : ''].filter(Boolean).join(' · '));
            row('Движение', moveText(f.speed));
            row('Чем принят', via.n ? `«${via.n}»` : '');
            row('Под обликом', `${((_a = ctx.hero.who) === null || _a === void 0 ? void 0 : _a.name) || 'Герой'}: хиты ${ctx.sheet.hp.cur} из ${ctx.sheet.hp.max}, класс доспеха ${(_b = own.ac) !== null && _b !== void 0 ? _b : '—'}`);
            box.append(list);
            say(box, f.kind === 'poly'
                ? 'Вкладки сейчас показывают это существо: его характеристики, ум, спасброски и атаки. Боковые шторки по-прежнему ваши: умения, заклинания и вещи стоят там тусклыми и вернутся вместе с вашим телом.'
                : 'Вкладки сейчас показывают этот облик и то, что в этом теле можно. Сила, Ловкость и Телосложение его; Интеллект, Мудрость, Харизма и ваши владения остались с вами. Боковые шторки по-прежнему ваши: чего в этом теле нельзя, там тускло.');
            const thp = (_g = ((_d = (_c = ctx.rules.spells.get(f.via)) === null || _c === void 0 ? void 0 : _c.form) !== null && _d !== void 0 ? _d : (_f = (_e = ctx.rules.acts.get(f.via)) === null || _e === void 0 ? void 0 : _e.a) === null || _f === void 0 ? void 0 : _f.form)) === null || _g === void 0 ? void 0 : _g.thp;
            say(box, !f.hp.own ? 'Урон сначала снимает хиты облика. Когда они кончатся, облик спадёт сам, а лишний урон перейдёт на ваши хиты.'
                : `Хиты в этом облике ваши собственные, а хиты облика пришли временными: урон сначала снимает их. ${thp === 'out' ? 'Когда временные кончатся, облик спадёт сам.' : 'Кончатся временные — облик останется, пока длится заклинание.'}`);
            if (thp === true && !f.hp.own)
                say(box, 'Хиты облика здесь временные: лечение идёт вашим собственным хитам, а другие временные хиты эти не заменят.');
            const traits = ((c === null || c === void 0 ? void 0 : c.traits) || []).filter((t) => t.n && t.note);
            if (traits.length) {
                box.append(el('h3', 'fm-traits', 'Особенности облика'));
                for (const t of traits) {
                    const d = el('div', 'fm-trait');
                    d.append(el('b', '', t.n));
                    sayMarked(d, t.note);
                    box.append(d);
                }
            }
        },
    });
}
export function bodyThings(ctx, tab) {
    var _a, _b;
    const s = ctx.sheet;
    const f = formNow(ctx);
    if (!f || s.shows.gear)
        return null;
    const box = el('div', 'fm-things ft-new');
    const worn = !!s.shows.worn;
    if (tab === 'gear' && ((_a = s.body) === null || _a === void 0 ? void 0 : _a.ask)) {
        box.append(modeSwitch([{ v: 'melt', n: 'Слились с телом' }, { v: 'on', n: 'Надеты' }], worn ? 'on' : 'melt', (v) => {
            const r = ctx.play({ t: 'form.gear', on: v === 'on' });
            if (!r.no)
                setTimeout(() => ctx.redraw(), 180);
        }, { label: 'Что с вещами в облике', key: 'form-gear' }));
    }
    const plate = el('section', 'fm-where');
    const i = el('i', 'fm-where-i');
    i.append(lineIcon('tab-bag'));
    plate.append(i);
    const on = worn ? (((_b = ctx.hero.bag) === null || _b === void 0 ? void 0 : _b.items) || []).filter((x) => x.eq) : [];
    const t = el('div', 'fm-where-t');
    if (worn && tab === 'gear') {
        t.append(el('b', '', on.length ? 'Надетое работает само' : 'Ничего не надето'), el('p', '', 'Может ли это тело носить ваши вещи, решает мастер. Взять что-то в руки или применить в облике нельзя.'));
    }
    else {
        t.append(el('b', '', worn ? 'Сумка на вас, но открыть её нечем' : 'Вещи слились с телом'), el('p', '', 'Они целы и вернутся вместе с вашим обликом.'));
    }
    plate.append(t);
    box.append(plate);
    if (tab === 'gear' && on.length) {
        const grid = el('div', 'fm-worn');
        for (const it of on)
            grid.append(tileEl(tileOf(ctx, { kind: 'item', it }), () => itemSheet(ctx, it.uid)));
        box.append(grid);
    }
    return box;
}
const MULTI_IF = /вместо|замен|помех|только|перед этим|до или после|если|попал|столько|сразу|ещё одн|и ещё|Ослабляющ|по одной цели|каждая оживл|каждый/i;
export function multiCap(lists, nameOf, notes = []) {
    const all = (lists || []).filter((list) => list.every((m) => nameOf(m.a))).map((list) => list.map((m) => ({ a: m.a, n: Math.floor(Number(m.n)) || 1 }))).filter((l) => l.reduce((k, m) => k + m.n, 0) > 1);
    if (!all.length)
        return null;
    return el('p', 'sm2-cap', `За одно действие: ${all.map((l) => l.map((m) => `${m.n > 1 ? `${m.n}\u00a0×\u00a0` : ''}${nameOf(m.a)}`).join(' и ')).join(', или ')}${[...new Set(notes.filter((t) => t && MULTI_IF.test(t)))].map((t) => `. ${t[0].toUpperCase()}${t.slice(1)}`).join('')}`);
}
export function creatureSheet(ctx, o) {
    ctx.drawer.show({
        title: o.title, pips: o.pips || null,
        body: (box) => {
            if (o.text)
                say(box, o.text);
            const out = el('div', 'ft-note');
            const list = el('div', 'fm-out');
            box.append(out, list);
            creatureChooser(ctx, list, o.from, (id) => o.pick(id, out), { acts: actsOf(box), go: o.go, loved: o.loved, cmd: o.cmd });
        },
    });
}
export function enterSheet(ctx, act, from) {
    var _a, _b, _c, _d, _e, _f, _g;
    const res = ((_b = (_a = act.pay) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.res) || act.id;
    const r = (_c = ctx.sheet.res) === null || _c === void 0 ? void 0 : _c[res];
    const fm = act.form || {};
    const hours = fm.hours ? `на ${fm.hours} ${plural(fm.hours, 'час', 'часа', 'часов')}` : '';
    const only = (_g = (_f = (_e = (_d = ctx.rules.acts.get(act.id)) === null || _d === void 0 ? void 0 : _d.a) === null || _e === void 0 ? void 0 : _e.form) === null || _f === void 0 ? void 0 : _f.from) === null || _g === void 0 ? void 0 : _g.only;
    const limits = only ? [hours] : [`опасность до ${crText(fm.cr)}`, fm.swim ? 'можно плавающих' : 'без плавающих', fm.fly ? 'можно летающих' : 'без летающих', hours];
    creatureSheet(ctx, {
        title: act.n, pips: r ? { id: res, r } : null, from, go: 'Принять облик', loved: !only,
        text: `${only ? 'Стать элементалем' : fm.types ? `Принять облик: ${fm.types.map((t) => CREATURE_TYPES[t].toLowerCase()).join(', ')}` : 'Стать зверем, которого вы видели'}: ${limits.filter(Boolean).join(', ')}.`,
        pick: (id, out) => {
            const r1 = ctx.play({ t: 'form.enter', via: act.id, creature: id });
            if (r1.no) {
                out.replaceChildren(el('p', 'gr-todo', r1.no.n));
                return;
            }
            ctx.redraw();
            ctx.drawer.hide();
        },
    });
}
function beingNums(ctx, ids, cmd) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    const via = (cmd === null || cmd === void 0 ? void 0 : cmd.spell) || (cmd === null || cmd === void 0 ? void 0 : cmd.act) || (cmd === null || cmd === void 0 ? void 0 : cmd.via);
    const spell = via ? ctx.rules.spells.get(via) : null;
    const raw = (_a = spell === null || spell === void 0 ? void 0 : spell.summon) !== null && _a !== void 0 ? _a : (via ? (_c = (_b = ctx.rules.acts.get(via)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.summon : null);
    if (!raw)
        return new Map();
    const slot = (_j = (_h = (_d = cmd.slot) !== null && _d !== void 0 ? _d : (_g = (_f = (_e = ctx.hero.state) === null || _e === void 0 ? void 0 : _e.sumRoll) === null || _f === void 0 ? void 0 : _f[via]) === null || _g === void 0 ? void 0 : _g.slot) !== null && _h !== void 0 ? _h : spell === null || spell === void 0 ? void 0 : spell.lvl) !== null && _j !== void 0 ? _j : 0;
    const sum = ids.map((id) => ({ ...summonMeta(raw), uid: `see:${id}`, id, via, slot, hp: { cur: 0 } }));
    const seen = derive({ ...ctx.hero, state: { ...ctx.hero.state, sum } }, ctx.rules).sum;
    return new Map(seen.map((s) => { var _a; return [s.id, { ac: s.ac, hp: (_a = s.hp) === null || _a === void 0 ? void 0 : _a.max }]; }));
}
export function creatureChooser(ctx, out, ids, pick, o = {}) {
    const loved = o.loved ? lovedOf(ctx) : null;
    const nums = beingNums(ctx, ids, o.cmd);
    const recs = ids.map((id) => ctx.rules.creatures.get(id)).filter(Boolean)
        .sort((a, b) => { var _a, _b; return ((_a = b.cr) !== null && _a !== void 0 ? _a : 0) - ((_b = a.cr) !== null && _b !== void 0 ? _b : 0) || String(a.n).localeCompare(String(b.n), 'ru'); });
    const acts = o.acts || pickActs();
    const mark = chooseOne(acts, { wait: 'Выберите существо', word: (c) => [o.go || 'Выбрать', c.n], run: (c) => pick(c.id) });
    const picks = recs.map((c) => {
        const t = tileEl(tileOf(ctx, { kind: 'being', c, own: nums.get(c.id) }), () => mark(t, c), { cls: 'gr-opt fm-c' });
        t.dataset.creature = c.id;
        return { el: loved ? withStar(ctx, t, c) : t, n: c.n, g: (loved === null || loved === void 0 ? void 0 : loved.has(c.id)) ? LOVED : c.cr === null ? '' : crText(c.cr) };
    });
    const groups = [...new Set(picks.map((p) => p.g))].sort((a, b) => Number(b === LOVED) - Number(a === LOVED));
    out.append(pickList('being.pick', picks, { findCls: 'gr-find', groups: groups.map((g) => ({ key: g, title: g === LOVED || !g ? g : `Опасность ${g}` })) }));
    if (!o.acts)
        out.append(acts);
}
