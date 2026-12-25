// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/shapes.js
import { formBeasts } from '../../core/actions.js';
import { signed, MOVE_WORDS } from '../words.js';
import { dice } from '../level-words.js';
import { factBox } from '../nums.js';
import { findBox } from '../fields.js';
import { tray, settle } from '../picks.js';
import { tileEl, tileOf, dmgWord } from '../tile.js';
import { crText, multiCap } from '../form.js';
import { LOVED, love, lovedOf, lovePic, withStar } from '../loved.js';
import { el, softBtn, svg, note, head, win, row, rows, actOf, cap } from './own-kit.js';
const SHAPE = 'wild-shape';
const plain = (t) => t.toLowerCase().replace(/ё/g, 'е');
const AB = { str: 'Сила', dex: 'Ловкость', con: 'Телосложение' };
export const pawPic = () => svg('ow-ic is-full', '0 0 24 24', '<ellipse cx="6" cy="10" rx="2.1" ry="3"/><ellipse cx="10" cy="5.5" rx="2.1" ry="3"/><ellipse cx="14.5" cy="5.5" rx="2.1" ry="3"/><ellipse cx="18.5" cy="10" rx="2.1" ry="3"/><path d="M12.2 11c3 0 6 4.5 5.5 7-.5 2.3-3 1.5-5.5 1.5S7.3 20.3 6.8 18c-.5-2.5 2.4-7 5.4-7z"/>');
export const hasShapes = (ctx) => (ctx.sheet.feats || []).some((f) => f.id === SHAPE);
function beasts(ctx) {
    var _a, _b;
    const raw = (_a = ctx.rules.acts.get(SHAPE)) === null || _a === void 0 ? void 0 : _a.a, form = (_b = actOf(ctx, SHAPE)) === null || _b === void 0 ? void 0 : _b.form;
    return (raw === null || raw === void 0 ? void 0 : raw.form) && form ? formBeasts(ctx.rules, raw, form).sort((a, b) => { var _a, _b; return ((_a = b.cr) !== null && _a !== void 0 ? _a : 0) - ((_b = a.cr) !== null && _b !== void 0 ? _b : 0) || a.n.localeCompare(b.n, 'ru'); }) : [];
}
export function formsSheet(ctx) {
    const all = beasts(ctx);
    win(ctx, 'Облики', `зверей вам доступно: ${all.length}`, (box) => {
        const host = el('div');
        let q = '';
        const draw = (cell) => {
            const at = (cell === null || cell === void 0 ? void 0 : cell.getBoundingClientRect().top) || 0, inLove = !!(cell === null || cell === void 0 ? void 0 : cell.closest('[data-love]')), list = cell === null || cell === void 0 ? void 0 : cell.closest('.drawer-body');
            const loved = lovedOf(ctx), fit = all.filter((c) => !q || plain(c.n).includes(q));
            host.replaceChildren();
            const part = (t, l, place) => {
                if (!l.length)
                    return;
                const g = tray('own.' + place, l.map((c) => withStar(ctx, tileEl(tileOf(ctx, { kind: 'being', c }), () => beastSheet(ctx, c, () => draw()), { cls: 'fm-c' }), c, draw)));
                g.dataset.stay = '';
                if (place === 'loved')
                    g.dataset.love = '';
                host.append(head(t, { count: l.length }), settle(g));
            };
            const mine = all.filter((c) => loved.has(c.id));
            if (!q && mine.length)
                part(LOVED, mine, 'loved');
            else if (!q) {
                const h = note('Нажмите звезду на плитке зверя: он встанет сюда, а при превращении будет первым.');
                h.classList.add('love-0');
                h.prepend(lovePic(true));
                host.append(head(LOVED), h);
            }
            for (const cr of [...new Set(fit.map((c) => c.cr))])
                part(`Опасность ${crText(cr)}`, fit.filter((c) => c.cr === cr), 'beasts');
            if (!fit.length)
                host.append(note('Такого зверя среди доступных нет.'));
            const now = cell && !inLove ? [...host.querySelectorAll(`[data-being="${cell.dataset.being}"].love-w`)].at(-1) : null;
            if (now && list)
                list.scrollTop += now.getBoundingClientRect().top - at;
        };
        box.append(note('Нажмите имя, чтобы прочитать о звере: облик от этого не тратится.'), findBox('Найти зверя', (t) => { q = plain(t.trim()); draw(); }).el, host);
        draw();
    });
}
function beastSheet(ctx, c, changed) {
    win(ctx, c.n, `зверь, опасность ${crText(c.cr)}`, (box, top) => {
        var _a, _b, _c;
        const speed = Object.entries(c.speed || {}).filter(([, v]) => typeof v === 'number' && v).map(([k, v]) => `${(MOVE_WORDS)[k] || k} ${v}`).join(', ');
        box.append(factBox([
            ['Хиты облика', String((_a = c.hpAvg) !== null && _a !== void 0 ? _a : '')], ['Класс доспеха', String((_b = c.ac) !== null && _b !== void 0 ? _b : '')], ['Движение', speed],
            ...Object.entries(AB).map(([k, n]) => { var _a; return ([n, ((_a = c.ab) === null || _a === void 0 ? void 0 : _a[k]) === undefined ? '' : `${c.ab[k]} (${signed(Math.floor((c.ab[k] - 10) / 2))})`]); }),
        ]));
        const acts = c.actions || [], hits = acts.filter((a) => a.hit !== undefined || a.save);
        const many = multiCap(acts.filter((a) => a.multi).map((a) => a.multi), (id) => { var _a; return (_a = acts.find((a) => a.id === id)) === null || _a === void 0 ? void 0 : _a.n; });
        if (hits.length) {
            box.append(head('Чем бьёт'), ...(many ? [many] : []), rows(hits.map((a) => row(a.n, a.hit !== undefined ? signed(a.hit) : '', [(a.dmg || []).map((d) => `${dice(d.d)} ${dmgWord(d.t)}`).join(' и '), a.note ? cap(a.note) : ''].filter(Boolean).join('. ')))));
        }
        if ((_c = c.traits) === null || _c === void 0 ? void 0 : _c.length)
            box.append(head('Что умеет тело'), rows(c.traits.map((t) => row(t.n, '', cap(t.note || '')))));
        const b = softBtn('', () => { love(ctx, c.id); say(); changed(); });
        b.classList.add('love-go');
        const say = () => { const on = lovedOf(ctx).has(c.id); b.replaceChildren(lovePic(on), on ? 'Убрать из любимых' : 'Сделать любимым'); };
        say();
        top.append(b);
    });
}
