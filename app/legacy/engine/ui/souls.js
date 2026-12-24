// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/souls.js
import { el, btn } from './tabs/parts.js';
import { resLook } from './res.js';
import { SOULS } from '../core/souls.js';
const ASK = 'soul-trinket-question', WAIL = 'soul-trinket-wail', OWN_WAIL = 'wails-from-the-grave';
export const soulN = (n) => n || 'Безымянная душа';
export const soulPip = (src, off) => el('i', `pip ${resLook(SOULS, src)}${off ? ' is-spent' : ''}`);
const actOf = (ctx, id) => (ctx.sheet.acts || []).find((a) => a.id === id);
export const ghostNow = (ctx) => { var _a; return (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).some((a) => a.id === 'ghost-walk'); };
const wail = (sheet) => { var _a; const l = ((_a = sheet.levels) === null || _a === void 0 ? void 0 : _a.rogue) || 1; return { d: `${Math.floor((l + 3) / 4)}к6`, both: l >= 17 }; };
export function wailWords(sheet, id) {
    if (id !== WAIL && id !== OWN_WAIL)
        return null;
    const w = wail(sheet);
    return { what: `${w.d} ${w.both ? 'двоим' : 'другому врагу'}`, text: `${w.both ? 'И раненый, и ещё один враг в 30 футах от него получают' : 'Другой враг в 30 футах от раненого получает'} урон некротической энергией.` };
}
export function deeds(ctx) {
    var _a, _b;
    const { d, both } = wail(ctx.sheet), free = (((_b = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a['ghost-walk']) === null || _b === void 0 ? void 0 : _b.left) || 0) > 0, on = ghostNow(ctx);
    const all = [
        { id: ASK, n: 'Спросить духа', title: 'Вопрос духу', sub: 'действие', short: 'один вопрос', go: 'Разбить и спросить',
            text: ['Дух явится и ответит на один вопрос. Говорит коротко, на языке, который знал при жизни, и может соврать. Знает только то, что знал живым. Отвечает мастер.'] },
        { id: WAIL, n: 'Закричать воплями', title: 'Вопли за безделушку', sub: 'сразу после Скрытой атаки', short: `${d} ${both ? 'двоим' : 'другому врагу'}`, go: `Разбить и бросить ${d}`,
            text: [`Только сразу после того, как вы ранили врага Скрытой атакой в свой ход. ${both ? `И он, и ещё один враг в 30 футах от него получают по ${d}` : `Другой враг в 30 футах от него получает ${d}`} урона некротической энергией.`] },
        { id: 'ghost-walk', n: 'Стать призраком', title: 'Призрачная походка', sub: on ? 'вы сейчас призрак' : 'бонусное действие', short: on ? 'вы уже призрак' : free ? 'сейчас даром' : 'на 10 минут',
            list: ['Летаете на 10 футов и можете зависать', 'По вам бьют с помехой', 'Проходите сквозь стены и существ, но вдвое медленнее', 'Остались внутри в конце хода: 1к10 урона вам'],
            on, free, opts: free ? undefined : { alt: true }, go: free ? 'Стать призраком даром' : 'Разбить и стать призраком' },
    ];
    return all.filter((x) => actOf(ctx, x.id));
}
export function soulTile(ctx, a) {
    var _a, _b;
    const r = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[SOULS], w = wailWords(ctx.sheet, a.id);
    if (a.id === OWN_WAIL && w)
        return { gist: w.what };
    if (!r)
        return null;
    const one = (gist, spent, pay = false) => ({ gist, res: pay ? { id: SOULS, r, price: 1 } : null, pay: [], more: [], spent });
    if (a.id === 'soul-trinket')
        return one(r.left >= r.max ? 'мест нет' : 'рядом кто-то умер', r.left >= r.max);
    if (a.id === ASK)
        return one('один вопрос', !r.left, true);
    if (a.id === WAIL && w)
        return one(w.what, !r.left, true);
    if (a.id !== 'ghost-walk')
        return null;
    const on = ghostNow(ctx), free = ((_b = ctx.sheet.res['ghost-walk']) === null || _b === void 0 ? void 0 : _b.left) > 0;
    return one(on ? 'вы призрак' : free ? 'первый раз даром' : 'разбить безделушку', !on && !free && !r.left, !on && !free);
}
export function soulCell(what, tap, radio) {
    const b = btn('so-it', tap);
    if (radio)
        b.setAttribute('role', 'radio');
    b.append(...what);
    return b;
}
export const soulMark = (bs, at) => bs.forEach((b, i) => { b.classList.toggle('is-pick', i === at); b.setAttribute('aria-checked', String(i === at)); });
export function soulGrid(names, src, at, set) {
    const g = el('div', 'so-grid');
    g.dataset.stay = '';
    g.setAttribute('role', 'radiogroup');
    g.setAttribute('aria-label', 'Какую душу разбить');
    const bs = names.map((n, i) => soulCell([soulPip(src), el('span', '', soulN(n))], () => { soulMark(bs, i); set(i); }, true));
    soulMark(bs, at);
    g.append(...bs);
    return g;
}
export function soulPick(names, src, go, set) {
    const t = go.textContent, only = names.length === 1 ? 0 : -1, w = el('div', 'so-tray');
    const draw = (i) => { go.disabled = i < 0; go.textContent = i < 0 ? 'Отметьте душу' : t; if (i >= 0)
        set(i); };
    w.append(el('p', 'so-l', 'Какую душу разбить?'), soulGrid(names, src, only, draw));
    draw(only);
    return w;
}
