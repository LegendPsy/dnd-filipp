// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/omen.js
import { modeSwitch } from '../modes.js';
import { stripBar } from '../kit.js';
import { omens } from '../own.js';
import { el, useBtn, softBtn, svg, p, foot, win, go, pickGrid, keep, onAct, actOf, relabel } from './own-kit.js';
const die20 = (v, cls = '') => svg('ow-d20' + (cls ? ' ' + cls : ''), '0 0 44 48', `<path class="b" d="M22 2 41 13v22L22 46 3 35V13z"/><path class="e" d="M22 2 9.5 31h25zM3 13l6.5 18L22 46l12.5-15L41 13M9.5 31 3 35m31.5-4L41 35"/><text x="22" y="28">${v}</text>`);
const waits = (ctx) => { var _a, _b; return (_b = (_a = onAct(ctx, 'portent-self')) === null || _a === void 0 ? void 0 : _a.opts) === null || _b === void 0 ? void 0 : _b.v; };
export function omenBar(ctx) {
    var _a;
    if (!((_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a.portent) || !actOf(ctx, 'portent-self'))
        return [];
    const l = omens(ctx) || [], w = waits(ctx), dice = el('span', 'ow-dice');
    dice.append(...l.map((v) => die20(v)));
    const st = w ? [el('span', 'as-st is-on', `${w} ждёт вашего броска`)] : l.length ? [] : [el('span', 'as-st', omens(ctx) ? 'до отдыха' : 'ещё не брошено')];
    return [stripBar('Знамение', [...st, dice], () => omenSheet(ctx), { cls: 'is-soul', say: `Знамение: ${l.join(', ') || 'чисел нет'}. Открыть` })];
}
export function omenSheet(ctx) {
    const r = ctx.sheet.res.portent, l = omens(ctx) || [], fresh = !omens(ctx), w = waits(ctx);
    win(ctx, 'Знамение', l.length ? `чисел: ${l.length}, до следующего отдыха` : 'числа из будущего', (box, top, out) => {
        if (w) {
            box.append(keep(`${w} ждёт вашего броска`, 'Встанет само вместо к20, когда вы бьёте (бросок на попадание), делаете проверку или спасбросок, и на этом уйдёт. Урон бросают как обычно.'), softBtn(`Передумали: вернуть ${w}`, () => go(ctx, out, { t: 'act.end', id: 'portent-self' }, { why: 'вернули число, чтобы распорядиться им иначе', stay: () => omenSheet(ctx) }), 'ps-ret ow-back'));
        }
        if (!l.length) {
            box.append(p(fresh ? `После долгого отдыха вы видите обрывки будущего: бросьте ${r.max === 3 ? 'три' : 'два'} кубика, и эти числа ваши на весь день.` : w ? 'Других чисел на сегодня не осталось.' : 'Все числа на сегодня отданы. Новые появятся сами после долгого отдыха.'));
            if (fresh)
                top.append(useBtn(() => go(ctx, out, { t: 'use', act: 'portent-roll' }), { label: 'Бросить знамения' }));
            return;
        }
        let at = -1, who = 'me';
        const g = pickGrid([
            ...l.map((v, i) => ({ v: i, pic: die20(v, 'is-big'), n: v >= 15 ? 'высокое' : v <= 6 ? 'низкое' : 'среднее', say: `Число ${v}` })),
            ...Array.from({ length: Math.max(0, r.max - l.length) }, () => ({ empty: true, pic: die20('', 'is-big is-off'), n: 'отдано' })),
        ], at, (i) => { at = i; draw(); }, { cols: r.max, cls: 'is-dice', label: 'Какое число взять' });
        const say = el('p', 'pw-at'), b = useBtn(() => {
            if (at < 0) {
                out.textContent = 'Сначала нажмите на кубик наверху.';
                return;
            }
            go(ctx, out, { t: 'use', act: who === 'me' ? 'portent-self' : 'portent', opts: { v: l[at] } });
        });
        const draw = () => {
            const v = l[at];
            relabel(b, at < 0 ? 'Выберите число' : who === 'me' ? `Поставить ${v} на мой бросок` : `Отдать ${v} чужому броску`);
            say.textContent = who === 'me' ? 'Встанет вместо к20 в вашем следующем броске: на попадание, проверке или спасброске. Урон число не меняет.'
                : at < 0 ? 'Чужой бросок делает мастер или друг: скажете им число вслух.' : `Скажите до броска: «Выпадает ${v}». Подходит бросок любого, кого вы видите, врага тоже.`;
        };
        box.append(g, modeSwitch([{ v: 'me', n: 'Мой бросок' }, { v: 'you', n: 'Чужой бросок' }], who, (v) => { who = v; draw(); }, { label: 'Чей бросок заменить', key: 'omen' }), say);
        top.append(b, foot('Решают до броска, один раз за ход. Преимущество и помеха тогда не важны.'));
        draw();
    });
}
