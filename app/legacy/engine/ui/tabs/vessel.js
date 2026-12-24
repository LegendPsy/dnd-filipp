// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/vessel.js
import { el, btn, useBtn, sayMarked } from './parts.js';
import { factBox, addFact } from '../nums.js';
import { partHead } from '../heads.js';
import { facePic } from '../rows.js';
import { textField } from '../fields.js';
import { moreBtn, softBtn } from '../kit.js';
import { actsOf } from '../drawer.js';
import { descSheet } from '../desc.js';
import { vesselPic } from '../vessel-pics.js';
import { VESSEL, vesselOf } from '../../core/vessel.js';
import { VESSEL_LOOKS } from '../../format/dict.js';
import { backWords } from '../res.js';
import { noLine } from './fight.js';
export const inVessel = (ctx) => { var _a; return !!((_a = vesselOf(ctx.hero, ctx.sheet, ctx.rules)) === null || _a === void 0 ? void 0 : _a.inside); };
function looksSheet(ctx, now) {
    ctx.drawer.push({
        title: 'Как выглядит сосуд', sub: 'на правила не влияет',
        body: (box) => {
            const g = el('div', 'vessel-looks');
            g.dataset.stay = '';
            for (const [id, n] of Object.entries(VESSEL_LOOKS)) {
                const b = btn('vessel-look' + (id === now ? ' is-on' : ''), () => { ctx.play({ t: 'vessel.look', id }); ctx.redraw(); ctx.drawer.back(); });
                b.setAttribute('aria-pressed', String(id === now));
                b.innerHTML = vesselPic(id, false);
                b.append(el('span', '', n));
                g.append(b);
            }
            box.append(g);
        },
    });
}
export function vesselSheet(ctx) {
    const v0 = vesselOf(ctx.hero, ctx.sheet, ctx.rules);
    if (!v0)
        return;
    const st = { who: [], all: false, extra: [] };
    ctx.drawer.push({
        title: 'Сосуд гения', sub: v0.inside ? 'вы внутри' : 'действие · войти внутрь',
        body: (box) => {
            var _a, _b, _c;
            const v = (vesselOf(ctx.hero, ctx.sheet, ctx.rules));
            const root = el('div', 'vessel');
            root.dataset.stay = '';
            const bar = actsOf(box), out = el('p', 'drawer-foot');
            const res = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[VESSEL], left = res ? res.left : 1;
            const name = String(((_b = ctx.hero.who) === null || _b === void 0 ? void 0 : _b.name) || 'Вы');
            const pic = btn('vessel-b' + (v.inside ? ' is-in' : ''), () => looksSheet(ctx, v.look));
            pic.innerHTML = vesselPic(v.look, v.inside);
            const cap = el('span', 'vessel-n', VESSEL_LOOKS[v.look]);
            if (v.inside)
                pic.disabled = true;
            else {
                cap.append(el('small', '', 'изменить'));
                pic.setAttribute('aria-label', 'Как выглядит сосуд: изменить');
            }
            pic.append(cap);
            const facts = factBox();
            addFact(facts, 'Защита', `КД ${v.ac}`);
            addFact(facts, 'Хиты', String(v.hp));
            addFact(facts, 'Внутри', `до ${v.hours} часов`);
            const top = el('div', 'vessel-top');
            top.append(pic, facts);
            root.append(top);
            const seats = el('div', 'vessel-seats');
            const word = (t) => { const w = act.querySelector('.use-btn-t'); if (w)
                w.textContent = t; };
            const flip = (n) => { st.who = st.who.includes(n) ? st.who.filter((x) => x !== n) : [...st.who, n]; };
            const seat = (n, on, go, tap) => {
                const cls = 'vessel-seat' + (on ? ' is-on' : '') + (go ? ' is-out' : '');
                const b = tap ? btn(cls, () => { tap(); draw(); }) : el('span', cls);
                b.append(facePic(undefined, n === 'Вы' ? name : n), el('span', '', n));
                if (v.inside)
                    b.append(el('small', '', go ? 'выходит' : 'внутри'));
                if (tap)
                    b.setAttribute('aria-pressed', String(v.inside ? go : on));
                seats.append(b);
            };
            const act = useBtn(() => {
                const r = ctx.play(!v.inside ? { t: 'use', act: VESSEL, ...(st.who.length ? { opts: { who: st.who } } : {}) }
                    : { t: 'act.leave', id: VESSEL, ...(!st.all && st.who.length ? { who: st.who } : {}) });
                if (r.no) {
                    noLine(ctx, out, r.no, () => vesselSheet(ctx));
                    return;
                }
                ctx.redraw();
                ctx.drawer.hide();
            }, { label: ' ' });
            const mates = [...new Set([...(((_c = ctx.partyMates) === null || _c === void 0 ? void 0 : _c.call(ctx)) || []), ...st.extra])];
            const draw = () => {
                seats.replaceChildren();
                if (v.inside) {
                    seat('Вы', true, st.all, v.who.length ? () => { st.all = !st.all; st.who = []; } : null);
                    for (const n of v.who)
                        seat(n, true, st.all || st.who.includes(n), () => { if (st.all) {
                            st.all = false;
                            st.who = v.who.filter((x) => x !== n);
                        }
                        else
                            flip(n); });
                    const some = !st.all && st.who.length > 0;
                    word(some ? (st.who.length === 1 ? `Выпустить: ${st.who[0]}` : `Выпустить: ${st.who.length}`) : v.who.length ? 'Выйти всем' : 'Выйти из сосуда');
                    out.textContent = some ? 'Бонусное действие. Вы остаётесь внутри. Вернуть вышедших до долгого отдыха нельзя.' : st.all ? 'Бонусное действие. Вы выходите, значит, выходят все.'
                        : v.who.length ? 'Бонусное действие. Выпустить не всех? Отметьте, кто выходит.' : 'Бонусное действие.';
                    return;
                }
                if (v.seats) {
                    seat('Вы', true, false, null);
                    for (const n of mates)
                        seat(n, st.who.includes(n), false, () => { if (st.who.includes(n) || st.who.length < v.seats)
                            flip(n); });
                }
                word(st.who.length ? `Войти вместе: ${st.who.length + 1}` : left ? 'Войти в сосуд' : 'Войти после отдыха');
                act.disabled = !left;
                out.textContent = left ? '' : backWords(res) || 'Войти снова можно после долгого отдыха.';
                cnt.textContent = `${st.who.length} из ${v.seats}`;
            };
            const cnt = el('span', 'part-h-t', v.inside ? '' : `${st.who.length} из ${v.seats}`);
            if (v.inside || v.seats)
                root.append(partHead(v.inside ? 'Кто внутри' : 'Кого берёте с собой', { s: true, side: v.inside ? null : cnt }), seats);
            if (!v.inside && v.seats) {
                const add = el('div', 'vessel-add'), f = textField({ hint: mates.length ? 'Кого-то ещё' : 'Имя спутника', label: 'Имя спутника', max: 24 });
                f.enterKeyHint = 'done';
                const put = () => {
                    const n = f.value.trim();
                    if (!n) {
                        f.focus();
                        return;
                    }
                    if (!mates.includes(n)) {
                        mates.push(n);
                        st.extra.push(n);
                    }
                    if (!st.who.includes(n) && st.who.length < v.seats)
                        st.who.push(n);
                    f.value = '';
                    draw();
                };
                f.addEventListener('keydown', (e) => { if (e.key === 'Enter') {
                    put();
                    f.blur();
                } });
                add.append(f, softBtn('Взять', put));
                root.append(add);
            }
            draw();
            box.append(root);
            sayMarked(box, v.inside
                ? `Вы слышите всё, что происходит вокруг сосуда.${v.heal ? ` Пробыли внутри 10 минут: у всех короткий отдых, и к вылеченному костями хитов прибавится ${v.heal}.` : ''}`
                : 'Сосуд остаётся там, где вы стояли, а вы внутри: подушки, столики, слышно всё снаружи. Время говорит мастер.');
            box.append(moreBtn(() => descSheet(ctx, `act:${VESSEL}`), { away: true }));
            bar.append(act, out);
        },
    });
}
