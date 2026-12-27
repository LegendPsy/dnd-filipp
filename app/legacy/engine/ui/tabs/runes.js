// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/runes.js
import { stripBar } from '../kit.js';
import { fixPart, resFixes } from '../fix.js';
import { runeMap, runeThings, runesOf } from '../../core/runes.js';
import { nameOf } from './bag.js';
import { el, useBtn, svg, p, foot, win, go, pickGrid, row, rows, keep, acts, actOf, onAct, cap, low, relabel, strikeBtn } from './own-kit.js';
const RUNES = {
    'fire-rune': { n: 'Огонь', d: 'M24 12v26M24 22l10-9M24 32l-10-9', always: 'Двойной бонус мастерства ко всему, что делаете инструментами, которыми владеете.', wake: 'Когда попали оружием: ещё 2к6 огнём, и цель может запутаться в огненных цепях на минуту.', when: 'в момент попадания', hit: true, more: 'fire-rune-burn' },
    'stone-rune': { n: 'Камень', d: 'M16 13h16v24H16zM16 25h16', always: 'Преимущество на Проницательность и тёмное зрение на 120 футов.', wake: 'Враг закончил ход в 30 футах от вас: может застыть в полусне на минуту.', when: 'реакция' },
    'hill-rune': { n: 'Холм', d: 'M12 36l12-22 12 22M18 36l6-11 6 11', always: 'Сопротивление яду и преимущество на спасброски от отравления.', wake: 'На минуту дробящий, колющий и рубящий урон по вам вдвое меньше.', when: 'бонусное действие' },
    'cloud-rune': { n: 'Облако', d: 'M14 16l20 18M34 16L14 34M24 12v26', always: 'Преимущество на Обман и Ловкость рук.', wake: 'По вам или другу попали: переведите эту атаку на другого в 30 футах.', when: 'реакция' },
    'storm-rune': { n: 'Буря', d: 'M30 11L17 25h13L18 39', always: 'Преимущество на Магию, и вас не застать врасплох.', wake: 'На минуту вы видите наперёд: реакцией даёте любому броску рядом преимущество или помеху.', when: 'бонусное действие', more: 'storm-rune-fate' },
    'frost-rune': { n: 'Мороз', d: 'M24 11v28M13 18l22 14M35 18L13 32', always: 'Преимущество на Запугивание и Уход за животными.', wake: 'На 10 минут +2 ко всем проверкам и спасброскам Силы и Телосложения.', when: 'бонусное действие' },
};
const CUT = '<path class="ow-lit" d="M3 16L13 4L16 9.5L9 18zM13 4L33 3L30.5 9L16 9.5z"/><path class="ow-lit is-low" d="M4 35L3 16L9 18L9.5 33z"/><path class="ow-dim is-low" d="M43 15L44 35L38 33L37.5 17.5z"/><path class="ow-dim" d="M44 35L33 47L30.5 41.5L38 33zM33 47L14 48L16.5 42L30.5 41.5z"/>';
export const runePic = (id, st = '') => svg('ow-rune' + (st ? ' ' + st : ''), '0 0 48 50', `<path class="b" d="M13 4l20-1 10 12 1 20-11 12-19 1L4 35 3 16z"/>${CUT}<path class="ow-dim" d="${RUNES[id].d}" transform="translate(-1 -1.2)"/><path class="g" d="${RUNES[id].d}"/>`);
const mine = (ctx) => { const l = runesOf(ctx.sheet); return Object.keys(RUNES).filter((id) => l.includes(id)); };
const stOf = (ctx, id) => { var _a, _b; return (onAct(ctx, id) ? 'on' : ((_b = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[id]) === null || _b === void 0 ? void 0 : _b.left) ? 'full' : 'off'); };
const mapOf = (ctx) => runeMap(ctx.hero, ctx.rules, mine(ctx));
export function runeBar(ctx) {
    const l = mine(ctx);
    if (!l.length || !l.some((id) => actOf(ctx, id)))
        return [];
    const s = el('span', 'ow-runes');
    s.append(...l.map((id) => runePic(id, `is-${stOf(ctx, id)}`)));
    const word = { on: 'пробуждена', full: 'готова', off: 'спит' };
    return [stripBar('Руны', [s], () => runeSheet(ctx), { cls: 'is-soul', say: `Руны: ${l.map((id) => `${RUNES[id].n}, ${word[stOf(ctx, id)]}`).join('; ')}. Открыть` })];
}
export function runeSheet(ctx, o = {}) {
    const l = mine(ctx), at = mapOf(ctx);
    let id = o.at || l.find((x) => stOf(ctx, x) === 'on') || l[0];
    const again = () => runeSheet(ctx, { ...o, at: id });
    win(ctx, 'Руны', `вы знаете ${l.length}`, (box, top, out) => {
        const say = el('div', 'ow-stack'), f = foot(''), deed = el('div');
        const wake = useBtn(() => go(ctx, out, { t: 'use', act: id }, { again }));
        const hit = strikeBtn(ctx, () => true, 'Ударить');
        const draw = () => {
            var _a, _b;
            const r = RUNES[id], st = stOf(ctx, id), res = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[id];
            const it = (((_b = ctx.hero.bag) === null || _b === void 0 ? void 0 : _b.items) || []).find((x) => x.uid === at[id]);
            say.replaceChildren(rows([row(it ? 'Вырезана на вещи' : 'Ещё не вырезана', it ? nameOf(ctx, it) : '', it ? 'Действует, пока вещь на вас или в руке. Нажмите, чтобы перенести.' : 'Нажмите, чтобы выбрать вещь.', () => thingSheet(ctx, id, again))]), keep('Всегда', r.always), keep(st === 'on' ? 'Пробуждена' : 'Если пробудить', r.wake, st === 'on'), ...(st === 'on' && r.more && actOf(ctx, r.more) ? [acts(ctx, 'own.rune', [r.more])] : []));
            if (st === 'full' && r.hit)
                deed.replaceChildren(...(hit ? [hit] : []));
            else {
                deed.replaceChildren(...(st === 'full' ? [wake] : []));
                relabel(wake, `Пробудить руну: ${low(r.n)}`);
            }
            f.textContent = st === 'on' ? 'Руна уже светится. Сама погаснет, когда выйдет время.'
                : st === 'off' ? 'Спит до отдыха. Хватит и короткого.'
                    : `${cap(r.when)}${r.hit ? ': окно удара предложит руну само' : ''}. ${(res === null || res === void 0 ? void 0 : res.max) > 1 ? `Можно ещё ${res.left} из ${res.max} до отдыха.` : 'Один раз до отдыха, хватит и короткого.'}`;
        };
        const word = (x) => { var _a, _b; return ({ on: 'пробуждена', full: ((_b = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[x]) === null || _b === void 0 ? void 0 : _b.max) > 1 ? `готова, ${ctx.sheet.res[x].left}` : 'готова', off: 'спит' })[stOf(ctx, x)]; };
        box.append(pickGrid(l.map((x) => ({ v: x, pic: runePic(x, `is-big is-${stOf(ctx, x)}`), n: RUNES[x].n, s: word(x) })), id, (v) => { id = v; draw(); }, { label: 'Руна' }), say);
        if (o.fix)
            fixPart(ctx, box, l.flatMap((x) => resFixes(ctx, x).map((y) => ({ ...y, label: RUNES[x].n }))), again);
        top.append(deed, f);
        draw();
    });
}
function stonesMove(g, change) {
    const all = () => ([...g.querySelectorAll('[data-rune]')]);
    const was = new Map(all().map((e) => [e.dataset.rune, e.getBoundingClientRect()]));
    change();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches)
        return;
    for (const e of all()) {
        const a = was.get(e.dataset.rune), b = e.getBoundingClientRect(), x = a ? a.left - b.left : 0, y = a ? a.top - b.top : 0;
        if (Math.abs(x) + Math.abs(y) < 3)
            continue;
        const far = Math.hypot(x, y), ox = (-y / far) * 24, oy = (x / far) * 24;
        e.style.zIndex = '3';
        e.animate([
            { transform: `translate(${x}px, ${y}px)` },
            { transform: `translate(${x * 0.92}px, ${y * 0.92}px) scale(1.2)`, offset: 0.18 },
            { transform: `translate(${x / 2 + ox}px, ${y / 2 + oy}px) scale(1.25)`, offset: 0.55 },
            { transform: 'scale(1.12)', offset: 0.88 }, { transform: 'none' },
        ], { duration: 520, easing: 'ease-in-out' }).onfinish = () => { e.style.zIndex = ''; };
    }
}
function thingSheet(ctx, id, again) {
    win(ctx, 'Куда вырезать руну', 'на одной вещи одна руна', (box, top, out) => {
        const m = mapOf(ctx), was = m[id], all = runeThings(ctx.hero, ctx.rules);
        const who = (uid) => Object.keys(m).find((x) => m[x] === uid);
        const nm = (uid) => nameOf(ctx, all.find((x) => x.uid === uid));
        let at = was;
        const f = foot(''), b = useBtn(() => go(ctx, out, { t: 'rune.set', id, uid: at }, { why: 'руны вырезают подряд, на нескольких вещах', stay: () => { ctx.drawer.back(); ctx.drawer.back(); again(); } }));
        const face = el('div', 'ow-rune-top'), w = el('div');
        w.append(el('b', '', RUNES[id].n), el('small', '', was ? `Сейчас на вещи: ${low(nm(was))}` : 'Ещё не вырезана'));
        face.append(runePic(id, 'is-big is-mine'), w);
        const none = () => el('span', 'ow-rune-no');
        const stone = (r) => { const e = el('span', 'ow-stone'); e.dataset.rune = r; e.append(runePic(r, r === id ? 'is-mine' : 'is-full')); return e; };
        const ghost = (r) => { const e = el('span', 'ow-ghost'); e.append(r ? runePic(r, 'is-full') : none(), svg('ow-to', '0 0 14 10', '<path d="M1 5h11M8 1.5L12 5l-4 3.5"/>')); return e; };
        const g = pickGrid(all.map((it) => ({ v: it.uid, pic: el('span', 'ow-stones'), n: nameOf(ctx, it), s: ' ' })), at, (v) => { at = v; stonesMove(g, draw); }, { cols: 2, cls: 'is-rune', label: 'Вещь' });
        const draw = () => {
            const o = who(at), same = at === was;
            all.forEach((it, i) => {
                var _a;
                const c = (g.children[i]), u = it.uid, r = who(u);
                const next = same ? r : u === at ? id : u === was ? o : r, moved = next !== r;
                (_a = c.querySelector('.ow-stones')) === null || _a === void 0 ? void 0 : _a.replaceChildren(...(moved ? [ghost(r)] : []), next ? stone(next) : none());
                (c.querySelector('small')).textContent = moved ? (next ? `станет ${low(RUNES[next].n)}` : 'освободится') : r === id ? 'руна сейчас здесь' : r ? low(RUNES[r].n) : 'свободна';
                c.classList.toggle('is-mine', next === id);
                c.classList.toggle('is-swap', moved);
                c.classList.toggle('is-here', !moved && r === id);
            });
            b.hidden = same;
            relabel(b, o && !same ? (was ? 'Поменять руны местами' : 'Вырезать вместо прежней') : 'Вырезать здесь');
            f.textContent = same ? (was ? 'Нажмите другую вещь, чтобы перенести руну.' : 'Нажмите вещь, на которой её вырезать.')
                : !o ? 'Вещь свободна.' : was ? `Станет так. ${nm(at)}: ${low(RUNES[id].n)}. ${nm(was)}: ${low(RUNES[o].n)}.` : `Руна «${low(RUNES[o].n)}» отсюда уйдёт и останется без вещи.`;
        };
        box.append(face, ...(all.length ? [g] : []), p(all.length ? 'Подойдёт всё, что носят или держат в руке. Вырезают после долгого отдыха.' : 'Подходящих вещей в сумке нет: нужно то, что носят или держат в руке.'));
        top.append(b, f);
        draw();
    });
}
