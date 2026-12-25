// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/stars.js
import { stripBar } from '../kit.js';
import { fixPart, resFixes } from '../fix.js';
import { openPinned } from './fight.js';
import { el, useBtn, svg, note, foot, head, win, go, pickGrid, row, rows, keep, meter, pips, acts, actOf, onAct, hasFeat, lvlOf, low, relabel } from './own-kit.js';
const FORM = 'starry-form', OMEN = 'cosmic-omen', BOLT = 'guiding-bolt', SWITCH = 'twinkling-constellations';
const ST = {
    archer: {
        n: 'Лучник', s: 'Стреляете звездой', t: 'Сразу и потом каждым бонусным действием вы пускаете сияющую стрелу на 60 футов.', up: 'С вашим уровнем кости удвоены.',
        d: [[14, 40], [25, 27], [40, 12], [47, 27], [44, 44], [30, 34]], l: 'M14 40L25 27L40 12L47 27L44 44M25 27L30 34L44 44M30 34L47 27',
    },
    chalice: {
        n: 'Чаша', s: 'Лечите ещё одного', t: 'Когда лечите кого-то заклинанием за ячейку, вы или кто-то в 30 футах от вас тоже получает хиты.', up: 'С вашим уровнем кости удвоены.',
        d: [[14, 14], [46, 14], [40, 30], [20, 30], [30, 40], [30, 50]], l: 'M14 14L20 30L30 40L40 30L46 14L14 14M30 40L30 50',
    },
    dragon: {
        n: 'Дракон', s: 'Ум не подводит', t: 'В проверках Интеллекта и Мудрости и на концентрацию всё ниже 10 на кубике считается десяткой.', up: 'С вашим уровнем он ещё и летает: 20 футов, может парить.',
        d: [[10, 18], [22, 12], [32, 22], [28, 36], [40, 46], [52, 38], [46, 20]], l: 'M10 18L22 12L32 22L28 36L40 46L52 38M32 22L46 20L52 38',
    },
};
const starPic = (k, on, cls = '') => svg('ow-con' + (on ? ' is-on' : '') + (cls ? ' ' + cls : ''), '0 0 60 60', `<path class="l" d="${ST[k].l}"/>${ST[k].d.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 2 : 3}"/>`).join('')}`);
const lit = (ctx) => Object.keys(ST).find((k) => onAct(ctx, `${FORM}-${k}`));
const omenOf = (ctx) => { var _a, _b; return (_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.modes) === null || _b === void 0 ? void 0 : _b[OMEN]; };
const omenOpen = (ctx) => { var _a; return hasFeat(ctx, OMEN) && (!omenOf(ctx) || (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.modesOpen) || []).includes(OMEN)); };
export function starBar(ctx) {
    if (!hasFeat(ctx, FORM))
        return [];
    const k = lit(ctx), om = omenOf(ctx);
    const word = k ? `горит ${ST[k].n}` : omenOpen(ctx) ? 'бросьте знамение' : om ? `знамение: ${om === 'weal' ? 'благо' : 'горе'}` : 'не горит';
    return [stripBar('Звёздная карта', [el('span', 'as-st' + (k ? ' is-on' : ''), word)], () => starSheet(ctx), { cls: 'is-star', pic: starPic(k || 'archer', !!k, 'is-mini'), say: `Звёздная карта: ${word}. Открыть` })];
}
export function starSheet(ctx, o = {}) {
    const now = lit(ctx), swap = hasFeat(ctx, SWITCH), up = lvlOf(ctx, 'druid') >= 10;
    let k = o.at || now || 'archer';
    const again = () => starSheet(ctx, { ...o, at: k });
    win(ctx, 'Звёздная карта', now ? `горит ${ST[now].n}` : 'какое созвездие зажечь', (box, top, out) => {
        var _a;
        const say = el('div', 'ow-stack'), pay = el('div'), f = foot('');
        const b = useBtn(() => go(ctx, out, { t: 'use', act: now && swap ? `twinkling-${k}` : `${FORM}-${k}` }, { again }));
        const draw = () => {
            const c = ST[k], here = k === now;
            say.replaceChildren(keep(`${c.n}: ${low(c.s)}`, up ? `${c.t} ${c.up}` : c.t, here), ...(here && k === 'archer' ? [acts(ctx, 'own.star-arrow', ['starry-archer-shot'])] : []));
            b.hidden = here;
            relabel(b, `${now && swap ? 'Сменить на' : 'Зажечь'} созвездие «${c.n}»`);
            pay.replaceChildren(...(here || swap && now ? [] : [meter(ctx, 'wild-shape', -1, 'Дикий облик')]));
            f.textContent = here ? 'Держится 10 минут. Погасить раньше можно знаком под сердцем.'
                : !now ? 'Бонусное действие, на 10 минут. Тратит один Дикий облик, но тело остаётся вашим.'
                    : swap ? 'В начале своего хода, даром.' : `Бонусное действие и ещё один Дикий облик. «${ST[now].n}» погаснет, новое горит 10 минут.`;
        };
        box.append(pickGrid(Object.keys(ST).map((x) => ({ v: x, pic: starPic(x, x === now), n: ST[x].n, s: x === now ? 'горит' : ST[x].s })), k, (v) => { k = v; draw(); }, { cls: 'is-star', label: 'Созвездие' }), say);
        if (hasFeat(ctx, OMEN))
            omenPart(ctx, box, out, again);
        const bolt = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[BOLT];
        if (bolt)
            box.append(head('С карты, даром'), rows([row('Направляющий снаряд', pips(BOLT, bolt), 'Заклинание без ячейки. Нажмите, чтобы наложить.', () => { openPinned(ctx, { k: 'spell', id: BOLT }); })]));
        if (o.fix)
            fixPart(ctx, box, resFixes(ctx, OMEN), again);
        top.append(pay, b, f);
        draw();
    });
}
function omenPart(ctx, box, out, again) {
    var _a;
    const om = omenOf(ctx), r = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[OMEN];
    box.append(head('Знамение на сегодня'));
    if (omenOpen(ctx)) {
        const set = (opt) => { go(ctx, out, { t: 'mode.set', mode: OMEN, opt }, { again, stay: () => { ctx.drawer.back(); again(); } }); };
        box.append(note('После долгого отдыха бросьте любой кубик и отметьте, что выпало.'), pickGrid([
            { v: 'weal', n: 'Чётное', s: 'Благо: прибавлять к6' }, { v: 'woe', n: 'Нечётное', s: 'Горе: вычитать к6' }
        ], om, set, { cols: 2, label: 'Что выпало' }));
        return;
    }
    const good = om === 'weal';
    box.append(keep(good ? 'Благо: прибавить к6' : 'Горе: вычесть к6', good ? 'Реакцией помогите броску того, кого видите в 30 футах.' : 'Реакцией испортьте бросок тому, кого видите в 30 футах.'));
    if (actOf(ctx, `${OMEN}-${om}`))
        box.append(acts(ctx, 'own.star-omen', [`${OMEN}-${om}`]));
    if (r && !r.left)
        box.append(note('На сегодня знамения кончились. Вернутся после долгого отдыха.'));
}
