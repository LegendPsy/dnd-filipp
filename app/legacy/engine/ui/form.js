// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/form.js
import { ABILITY_NAMES, ABILITIES } from '../format/dict.js';
import { el, btn, say } from './tabs/parts.js';
import { signed, plural, MOVE_WORDS } from './words.js';
import { tileOf, tileEl } from './tile.js';
import { pickList } from './picks.js';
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
export function leftText(ctx) {
    var _a, _b;
    const left = String(((_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.form) === null || _b === void 0 ? void 0 : _b.left) || '');
    const m = /^(\d+(?:\.\d+)?) (\w+)$/.exec(left);
    if (!m)
        return '';
    const n = Number(m[1]);
    const unit = m[2];
    const sec = unit === 'h' ? n * 3600 : unit === 'min' ? n * 60 : unit === 'round' ? n * 6 : n;
    if (sec >= 3600)
        return `осталось ${Math.round((sec / 3600) * 10) / 10} ч`;
    if (sec >= 60)
        return `осталось ${Math.round(sec / 60)} мин`;
    const r = Math.max(1, Math.round(sec / 6));
    return `осталось ${r} ${plural(r, 'раунд', 'раунда', 'раундов')}`;
}
export function formRow(ctx) {
    const f = formNow(ctx);
    if (!f)
        return null;
    const b = btn('fm-row', () => formSheet(ctx));
    b.append(el('b', 'fm-n', `В облике: ${f.n}`), el('span', 'fm-h', [leftText(ctx), 'свой облик ›'].filter(Boolean).join(' · ')));
    return b;
}
export function formSheet(ctx, note) {
    const f = formNow(ctx);
    if (!f)
        return;
    const own = ctx.sheet.hp;
    ctx.drawer.show({
        title: f.n, sub: ['облик', leftText(ctx)].filter(Boolean).join(' · '),
        body: (box) => {
            var _a;
            if (note)
                box.append(el('p', 'gr-note', note));
            const facts = el('div', 'fm-facts');
            const fact = (n, v) => {
                const r = el('div', 'fm-fact');
                r.append(el('span', '', n), el('b', '', v));
                facts.append(r);
            };
            fact('Хиты зверя', `${f.hp.cur} из ${f.hp.max}`);
            fact('Свои хиты под обликом', `${own.cur} из ${own.max}`);
            fact('Класс доспеха', String(f.ac));
            fact('Движение', moveText(f.speed) || '—');
            fact('Пассивная Внимательность', String(f.passive.perception));
            box.append(facts);
            const abs = el('div', 'fm-abs');
            for (const a of ABILITIES) {
                const c = el('div', 'fm-ab');
                c.append(el('span', '', ABILITY_NAMES[a]), el('b', '', `${f.scores[a]} (${signed(f.mod[a])})`));
                abs.append(c);
            }
            box.append(abs);
            say(box, 'Урон сначала снимает хиты зверя; лишнее переходит на ваши. Ум, мировоззрение и умение говорить — ваши; заклинаний в облике не наложить, а концентрация на уже наложенном держится. Сила, Ловкость и Телосложение — зверя, остальные характеристики — ваши.');
            const out = el('p', 'gr-todo');
            const back = btn('go', () => {
                const r = ctx.play({ t: 'form.leave' });
                if (r.no) {
                    out.textContent = r.no.n;
                    return;
                }
                ctx.redraw();
                ctx.drawer.hide();
            });
            back.textContent = ((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn) ? 'Вернуть свой облик (бонусное действие)' : 'Вернуть свой облик';
            box.append(back, out);
        },
    });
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
            creatureChooser(ctx, list, o.from, (id) => o.pick(id, out));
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
        title: act.n, pips: r ? { id: res, r } : null, from,
        text: `${only ? 'Стать элементалем' : 'Стать зверем, которого вы видели'}: ${limits.filter(Boolean).join(', ')}.`,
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
export function creatureChooser(ctx, out, ids, pick) {
    const recs = ids.map((id) => ctx.rules.creatures.get(id)).filter(Boolean)
        .sort((a, b) => { var _a, _b; return ((_a = b.cr) !== null && _a !== void 0 ? _a : 0) - ((_b = a.cr) !== null && _b !== void 0 ? _b : 0) || String(a.n).localeCompare(String(b.n), 'ru'); });
    const picks = recs.map((c) => {
        const t = tileEl(tileOf(ctx, { kind: 'being', c }), () => pick(c.id), { cls: 'gr-opt fm-c' });
        t.dataset.creature = c.id;
        return { el: t, n: c.n, g: crText(c.cr) };
    });
    out.append(pickList('being.pick', picks, { findCls: 'gr-find', groups: [...new Set(picks.map((p) => p.g))].map((g) => ({ key: g, title: `Опасность ${g}` })) }));
}
