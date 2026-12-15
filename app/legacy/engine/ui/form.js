// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/form.js
import { resPipsEl } from './res.js';
import { ABILITY_NAMES, ABILITIES } from '../format/dict.js';
import { el, btn, say } from './tabs/parts.js';
import { signed, plural } from './words.js';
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
    const w = { walk: 'ходит', swim: 'плавает', fly: 'летает', climb: 'лазает', burrow: 'копает' };
    return Object.entries(sp || {}).filter(([, v]) => typeof v === 'number' && v > 0).map(([k, v]) => `${(w)[k] || k} ${v}`).join(', ');
}
function leftText(ctx) {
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
    var _a, _b, _c, _d, _e;
    const f = formNow(ctx);
    if (!f) {
        const act = (ctx.sheet.acts || []).find((a) => a.form);
        if (!act)
            return null;
        const r = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[((_c = (_b = act.pay) === null || _b === void 0 ? void 0 : _b[0]) === null || _c === void 0 ? void 0 : _c.res) || act.id];
        const b = btn('fm-row fm-go', () => enterSheet(ctx, act));
        b.append(el('b', 'fm-n', `${act.n}: стать зверем`));
        if (r)
            b.append(resPipsEl(((_e = (_d = act.pay) === null || _d === void 0 ? void 0 : _d[0]) === null || _e === void 0 ? void 0 : _e.res) || act.id, r));
        b.append(el('span', 'fm-h', '›'));
        return b;
    }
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
export function enterSheet(ctx, act) {
    var _a, _b, _c, _d, _e;
    const r = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[((_c = (_b = act.pay) === null || _b === void 0 ? void 0 : _b[0]) === null || _c === void 0 ? void 0 : _c.res) || act.id];
    const fm = act.form || {};
    ctx.drawer.show({
        title: act.n, pips: r ? { id: ((_e = (_d = act.pay) === null || _d === void 0 ? void 0 : _d[0]) === null || _e === void 0 ? void 0 : _e.res) || act.id, r } : null,
        body: (box) => {
            var _a;
            const limits = [`опасность до ${crText(fm.cr)}`, fm.swim ? 'можно плавающих' : 'без плавающих', fm.fly ? 'можно летающих' : 'без летающих'];
            if (fm.hours)
                limits.push(`на ${fm.hours} ${plural(fm.hours, 'час', 'часа', 'часов')}`);
            say(box, `Стать зверем, которого вы видели: ${limits.join(', ')}. ${((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn) ? 'В бою это действие.' : ''}`.trim());
            const out = el('div', 'fm-out');
            box.append(out);
            const ask = ctx.play({ t: 'use', act: act.id });
            if (!ask.no) {
                ctx.redraw();
                formSheet(ctx);
                return;
            }
            if (!ask.no.need) {
                out.append(el('p', 'gr-todo', ask.no.n));
                return;
            }
            creatureChooser(ctx, out, ask.no.need.from, (id) => {
                var _a;
                const res = ctx.play({ t: 'form.enter', via: act.id, creature: id });
                if (res.no) {
                    out.replaceChildren(el('p', 'gr-todo', res.no.n));
                    return;
                }
                ctx.redraw();
                formSheet(ctx, `Вы — ${((_a = ctx.rules.creatures.get(id)) === null || _a === void 0 ? void 0 : _a.n) || id}.`);
            });
        },
    });
}
export function creatureChooser(ctx, out, ids, pick) {
    var _a;
    const recs = ids.map((id) => ctx.rules.creatures.get(id)).filter(Boolean)
        .sort((a, b) => { var _a, _b; return ((_a = b.cr) !== null && _a !== void 0 ? _a : 0) - ((_b = a.cr) !== null && _b !== void 0 ? _b : 0) || String(a.n).localeCompare(String(b.n), 'ru'); });
    const find = (el('input', 'gr-find'));
    find.type = 'search';
    find.placeholder = 'Найти по названию';
    find.setAttribute('aria-label', 'Найти по названию');
    const list = el('div', 'gr-list fm-list');
    const rows = [];
    for (const c of recs) {
        const b = btn('cond-b gr-opt fm-c', () => pick(c.id));
        b.dataset.creature = c.id;
        const hp = (_a = c.hpAvg) !== null && _a !== void 0 ? _a : '?';
        b.append(el('b', '', c.n), el('span', '', `опасность ${crText(c.cr)} · хиты ${hp} · КД ${typeof c.ac === 'number' ? c.ac : '?'} · ${moveText(c.speed)}`));
        rows.push({ b, n: String(c.n).toLowerCase() });
        list.append(b);
    }
    find.addEventListener('input', () => {
        const t = find.value.trim().toLowerCase().replace(/ё/g, 'е');
        for (const r of rows)
            r.b.hidden = !!t && !r.n.replace(/ё/g, 'е').includes(t);
    });
    if (recs.length >= 8)
        out.append(find);
    out.append(list);
}
