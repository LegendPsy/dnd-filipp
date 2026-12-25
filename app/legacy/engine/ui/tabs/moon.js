// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/moon.js
import { SCHOOLS } from '../../format/dict.js';
import { stripBar } from '../kit.js';
import { fixPart, resFixes } from '../fix.js';
import { tray, settle } from '../picks.js';
import { tile } from '../tile.js';
import { listWords } from '../words.js';
import { openPinned } from './fight.js';
import { el, useBtn, svg, note, foot, head, win, go, pickGrid, keep, meter, acts, actOf, hasFeat, lvlOf, low, relabel } from './own-kit.js';
const MODE = 'lunar-phase', FEAT = 'lunar-embodiment', BOONS = 'lunar-boons';
const POWER = {
    full: 'Можно зажечь лунный свет: в нём вы и друзья лучше ищете и замечаете.',
    new: 'Преимущество на Скрытность. В темноте по вам атакуют с помехой.',
    crescent: 'Сопротивление некротической энергии и излучению.',
};
const moonPic = (ph, cls = '') => svg('ow-moon' + (cls ? ' ' + cls : ''), '0 0 48 48', `<circle class="d" cx="24" cy="24" r="18"/>${ph === 'full' ? '<circle class="l" cx="24" cy="24" r="18"/><path class="c" d="M17 17a3.5 3.5 0 1 0 .1 0M30 27a4.5 4.5 0 1 0 .1 0M29 14a2 2 0 1 0 .1 0"/>'
    : ph === 'crescent' ? '<path class="l" d="M24 6a18 18 0 0 1 0 36 23 23 0 0 0 0-36z"/>' : '<circle class="r" cx="24" cy="24" r="18"/>'}`);
const moonNow = (ctx) => { var _a, _b; return (_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.modes) === null || _b === void 0 ? void 0 : _b[MODE]; };
function phases(ctx) {
    var _a;
    const f = ctx.rules.features.get(FEAT).f, mode = f.modes.find((m) => m.id === MODE);
    const free = (ph) => f.spells.find((s) => s.how === 'innate' && s.if === `mode:${MODE}=${ph}`).id;
    const firsts = new Set(mode.opts.map((o) => free(o.id)));
    const by = new Map();
    let part = [];
    for (const s of f.spells) {
        if (s.how !== 'known')
            continue;
        if (firsts.has(s.id))
            by.set(s.id, (part = []));
        part.push(s);
    }
    return {
        change: ((_a = mode.change) === null || _a === void 0 ? void 0 : _a.at) || 0,
        list: mode.opts.map((o) => {
            var _a, _b, _c;
            return ({
                id: o.id, n: o.n, free: free(o.id), spells: by.get(free(o.id)) || [],
                schools: (((_c = /school:([\w|]+)/.exec(((_b = (_a = ctx.rules.acts.get(`${BOONS}-${o.id}`)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.if) || '')) === null || _c === void 0 ? void 0 : _c[1]) || '').split('|').filter(Boolean),
            });
        }),
    };
}
const schoolWords = (ids) => listWords(ids.map((id) => { const w = SCHOOLS[id].toLowerCase(); return w.slice(0, -1) + (w.endsWith('е') ? 'я' : 'и'); }));
export function moonBar(ctx) {
    var _a;
    if (!hasFeat(ctx, FEAT))
        return [];
    const m = moonNow(ctx), n = ((_a = phases(ctx).list.find((x) => x.id === m)) === null || _a === void 0 ? void 0 : _a.n) || 'фаза не выбрана';
    return [stripBar('Луна', [el('span', 'as-st is-on', n)], () => moonSheet(ctx), { cls: 'is-moon', pic: moonPic(m || 'new', 'is-mini'), say: `Луна: ${n}. Открыть` })];
}
export function moonSheet(ctx, o = {}) {
    var _a;
    const now = moonNow(ctx), L = lvlOf(ctx, 'sorcerer'), all = phases(ctx), of = (id) => all.list.find((x) => x.id === id) || all.list[0];
    const paid = !!now && !(((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.modesOpen) || []).includes(MODE), shut = paid && L < all.change;
    let ph = o.at || now || all.list[0].id;
    win(ctx, 'Луна', now ? `сегодня ${low(of(now).n)}` : 'выберите фазу', (box, top, out) => {
        const say = el('div', 'ow-stack'), foots = foot(''), pay = el('div');
        const b = useBtn(() => go(ctx, out, { t: 'mode.set', mode: MODE, opt: ph }, { again: () => moonSheet(ctx, { ...o, at: ph }) }));
        const draw = () => {
            var _a, _b;
            const x = of(ph), on = ph === now, sp = ctx.rules.spells.get(x.free), used = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[x.free], boons = (_b = ctx.sheet.res) === null || _b === void 0 ? void 0 : _b[BOONS];
            const list = tray('own.moon', x.spells.filter((s) => L >= s.at).map((s) => tile(ctx, { kind: 'spell', rec: ctx.rules.spells.get(s.id), sp: ctx.sheet.spells.find((y) => y.id === s.id) }, () => { openPinned(ctx, { k: 'spell', id: s.id }); })));
            list.dataset.stay = '';
            say.replaceChildren(keep(`Даром раз в день: «${sp === null || sp === void 0 ? void 0 : sp.n}»`, used && !used.left ? 'Сегодня уже было. Вернётся после долгого отдыха.' : 'Без ячейки, пока на небе эта фаза.', on), ...(boons ? [keep('Метамагия дешевле на 1', `Для заклинаний школ ${schoolWords(x.schools)}. Осталось ${boons.left} из ${boons.max}.`, on)] : []), ...(hasFeat(ctx, 'lunar-empowerment') ? [keep('Сила фазы', POWER[ph], on)] : []), head('Заклинания этой фазы'), settle(list), note('Знаете их всегда, в любую фазу.'), ...(on && ph === 'full' && actOf(ctx, 'lunar-empowerment-light') ? [acts(ctx, 'own.moon-light', ['lunar-empowerment-light'])] : []), ...(on && actOf(ctx, `lunar-phenomenon-${ph}`) ? [head('Лунный феномен'), acts(ctx, 'own.moon-deed', [`lunar-phenomenon-${ph}`])] : []));
            b.hidden = on || shut;
            relabel(b, `${now ? 'Сменить на' : 'Выбрать'} ${low(x.n)}`);
            pay.replaceChildren(...(!on && paid && !shut ? [meter(ctx, 'sorcery-points', -1, 'Единицы чародейства')] : []));
            foots.textContent = on ? 'Эта фаза сейчас. Нажмите другую, чтобы посмотреть, что даёт она.'
                : shut ? `На сегодня фаза выбрана. Сменить её можно после долгого отдыха, а с ${all.change} уровня и среди дня за единицу чародейства.`
                    : paid ? 'Бонусное действие. После долгого отдыха фазу выбирают даром.' : 'После долгого отдыха фазу выбирают даром.';
        };
        box.append(pickGrid(all.list.map((x) => ({ v: x.id, pic: moonPic(x.id), n: x.n, s: x.id === now ? 'сейчас' : '' })), ph, (v) => { ph = v; draw(); }, { cls: 'is-moon', label: 'Фаза луны' }), say);
        if (o.fix)
            fixPart(ctx, box, resFixes(ctx, BOONS), () => moonSheet(ctx, { ...o, at: ph }));
        top.append(pay, b, foots);
        draw();
    });
}
