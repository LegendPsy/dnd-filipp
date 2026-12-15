// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/pins.js
import { resPipsEl } from './res.js';
import { ABILITIES, ABILITY_NAMES, SKILLS } from '../format/dict.js';
import { signed, roman } from './words.js';
import { el, btn, say, rollSheet } from './tabs/parts.js';
import { openPinned, actLabel } from './tabs/fight.js';
import { itemSheet, nameOf } from './tabs/bag.js';
const AB_OF = { str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' };
const MAX = 6;
export function pinView(ctx, p) {
    var _a, _b, _c;
    const s = ctx.sheet;
    switch (p.k) {
        case 'skill': {
            const x = SKILLS[(p.id)];
            return { n: (x === null || x === void 0 ? void 0 : x.n) || p.id, v: x ? signed(s.skills[p.id].v) : '', ok: !!x };
        }
        case 'save': return { n: `Спасбросок ${AB_OF[p.id] || ''}`.trim(), v: s.saves[p.id] ? signed(s.saves[p.id].v) : '', ok: !!s.saves[p.id] };
        case 'atk': {
            const a = s.attacks.find((x) => (x.uid || x.with) === p.id);
            return { n: a ? (a.kind === 'unarmed' ? 'Удар без оружия' : a.n || p.id) : 'Атака', v: a ? signed(a.hit) : '', ok: !!a };
        }
        case 'spell': {
            const rec = ctx.rules.spells.get(p.id);
            const ok = s.spells.some((x) => x.id === p.id);
            return { n: (rec === null || rec === void 0 ? void 0 : rec.n) || p.id, v: rec ? (rec.lvl ? roman(rec.lvl) : 'заговор') : '', ok };
        }
        case 'act': {
            const a = s.acts.find((x) => x.id === p.id);
            const r = a ? (_a = s.res) === null || _a === void 0 ? void 0 : _a[a.res || a.id] : undefined;
            return { n: a ? actLabel(a) : 'Умение', v: '', ok: !!a, res: r ? { id: a.res || a.id, r } : undefined };
        }
        case 'item': {
            const it = (((_b = ctx.hero.bag) === null || _b === void 0 ? void 0 : _b.items) || []).find((x) => x.uid === p.id);
            return { n: it ? nameOf(ctx, it) : 'Вещь', v: it && ((_c = it.n) !== null && _c !== void 0 ? _c : 1) > 1 ? String(it.n) : '', ok: !!it };
        }
    }
    return { n: p.id, v: '', ok: false };
}
function openPin(ctx, p) {
    var _a;
    const s = ctx.sheet;
    if (p.k === 'skill' && SKILLS[(p.id)]) {
        const x = SKILLS[(p.id)];
        rollSheet(ctx, { mode: true, title: x.n, sub: ABILITY_NAMES[x.ab], rows: [{ n: x.n, v: s.skills[p.id].v, prof: s.skills[p.id].prof, cmd: { t: 'roll.check', ab: x.ab, skill: p.id } }] });
        return;
    }
    if (p.k === 'save' && s.saves[p.id]) {
        rollSheet(ctx, { mode: true, title: `Спасбросок ${AB_OF[p.id]}`, rows: [{ n: `Спасбросок ${AB_OF[p.id]}`, v: s.saves[p.id].v, prof: s.saves[p.id].prof ? 1 : 0, cmd: { t: 'roll.save', ab: p.id } }] });
        return;
    }
    if (p.k === 'item' && (((_a = ctx.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).some((x) => x.uid === p.id)) {
        itemSheet(ctx, p.id);
        return;
    }
    if (!openPinned(ctx, p))
        pinsSheet(ctx, 'Этого сейчас нет у героя: уберите плитку или закрепите другое.');
}
export function pinsRow(ctx, cls = '') {
    var _a;
    const pins = ((_a = ctx.hero.prefs) === null || _a === void 0 ? void 0 : _a.pins) || [];
    const row = el('div', `pins ${cls}`.trim());
    row.setAttribute('aria-label', 'Любимое');
    for (const p of pins) {
        const v = pinView(ctx, p);
        const b = btn('pin', () => openPin(ctx, p));
        b.dataset.pin = `${p.k}:${p.id}`;
        if (!v.ok)
            b.classList.add('is-gone');
        b.append(el('span', 'pin-n', v.n));
        if (v.v)
            b.append(el('b', 'pin-v', v.v));
        if (v.res)
            b.append(resPipsEl(v.res.id, v.res.r));
        row.append(b);
    }
    const add = btn(pins.length ? 'pin pin-add' : 'pin pin-add is-empty', () => pinsSheet(ctx));
    add.setAttribute('aria-label', 'Закрепить любимое');
    add.textContent = pins.length ? '+' : '+ Закрепить любимое';
    row.append(add);
    return row;
}
export function pinsSheet(ctx, note) {
    var _a;
    ctx.drawer.show({
        title: 'Любимое наверху листа', sub: `${(((_a = ctx.hero.prefs) === null || _a === void 0 ? void 0 : _a.pins) || []).length} из ${MAX}`,
        body: (box) => {
            var _a, _b;
            const s = ctx.sheet;
            if (note)
                box.append(el('p', 'ft-note', note));
            say(box, `Выберите до ${MAX}: что нажимаете чаще всего. Они встанут строкой на «Персонаже» и в «Бою». Нажмите ещё раз, чтобы убрать.`);
            const out = el('p', 'ft-note');
            const pins = ((_a = ctx.hero.prefs) === null || _a === void 0 ? void 0 : _a.pins) || [];
            const on = (k, id) => pins.some((p) => p.k === k && p.id === id);
            const group = (title, list) => {
                if (!list.length)
                    return;
                box.append(el('h3', 'ft-h3', title));
                const g = el('div', 'ft-types pins-pick');
                for (const x of list) {
                    const b = btn('ft-chip', () => {
                        const r = ctx.play({ t: 'pin', k: x.k, id: x.id, on: !on(x.k, x.id) });
                        if (r.no) {
                            out.textContent = r.no.n;
                            return;
                        }
                        ctx.redraw();
                        pinsSheet(ctx);
                    });
                    if (on(x.k, x.id))
                        b.classList.add('is-on');
                    b.textContent = x.n;
                    g.append(b);
                }
                box.append(g);
            };
            const gone = pins.filter((p) => !pinView(ctx, p).ok).map((p) => ({ ...p, n: `${pinView(ctx, p).n} (нет)` }));
            group('Уже нет у героя', gone);
            group('Атаки', s.attacks.filter((a) => a.kind !== 'spell').map((a) => ({ k: 'atk', id: a.uid || a.with, n: a.kind === 'unarmed' ? 'Удар без оружия' : a.n || a.with })));
            group('Заклинания', s.spells.map((x) => { var _a; return ({ k: 'spell', id: x.id, n: ((_a = ctx.rules.spells.get(x.id)) === null || _a === void 0 ? void 0 : _a.n) || x.id }); })
                .filter((x, i, all) => all.findIndex((y) => y.id === x.id) === i));
            group('Умения', s.acts.filter((a) => ['action', 'bonus', 'reaction', 'free'].includes(a.cost) && !a.item).map((a) => ({ k: 'act', id: a.id, n: actLabel(a) })));
            group('Вещи', (((_b = ctx.hero.bag) === null || _b === void 0 ? void 0 : _b.items) || []).filter((it) => { var _a, _b; return !it.hid && ((_b = (_a = ctx.rules.items.get(it.id)) === null || _a === void 0 ? void 0 : _a.acts) === null || _b === void 0 ? void 0 : _b.length); }).map((it) => ({ k: 'item', id: it.uid, n: nameOf(ctx, it) })));
            group('Навыки', Object.entries(SKILLS).map(([id, x]) => ({ k: 'skill', id, n: x.n })));
            group('Спасброски', ABILITIES.map((ab) => ({ k: 'save', id: ab, n: `Спасбросок ${AB_OF[ab]}` })));
            box.append(out);
        },
    });
}
