// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/arcane-armor.js
import { SUIT, wornArmor } from '../../core/artificer.js';
import { stripBar } from '../kit.js';
import { modeSwitch } from '../modes.js';
import { restSheet } from '../rest.js';
import { atkSheet } from './fight.js';
import { el, useBtn, svg, p, note, foot, head, win, go, row, rows, keep, acts, actOf, onAct, hasFeat, lvlOf, cap, low, relabel } from './own-kit.js';
const MODE = 'armor-model';
const AM = {
    guardian: { n: 'Страж', s: 'впереди, прикрывает своих', w: 'thunder-gauntlets' },
    infiltrator: { n: 'Лазутчик', s: 'быстрый и тихий, бьёт издали', w: 'lightning-launcher' },
};
export const suit = (k, on, cls = '') => svg('ow-suit' + (on ? ' is-on' : '') + (cls ? ' ' + cls : ''), '0 0 72 92', k === 'guardian'
    ? '<path class="b" d="M26 12c0-7 20-7 20 0v10H26z"/><path class="b" d="M12 28l12-5h24l12 5 2 20-9 2v20H19V50l-9-2z"/><path class="b" d="M22 70h12v18H20zM38 70h12l2 18H38z"/><path class="f" d="M6 44h11v13H6zM55 44h11v13H55z"/><path class="l" d="M30 14h12M36 28v26M26 38h20"/>'
    : '<path class="b" d="M29 12c0-8 14-8 14 0v9H29z"/><path class="b" d="M20 27l9-4h14l9 4 2 22-6 1-2-9v25H26V41l-2 9-6-1z"/><path class="b" d="M27 66h8l-1 22h-7zM37 66h8v22h-7z"/><path class="f" d="M50 25h15v7H54z"/><path class="l" d="M32 13h8M36 32l-4 6h8l-4 6"/><path class="f" d="M65 26.500h5"/>');
const model = (ctx) => { var _a, _b; return (_b = (_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.modes) === null || _b === void 0 ? void 0 : _b[MODE]; };
const suited = (ctx) => !!onAct(ctx, SUIT) && !(ctx.sheet.idle || []).includes(SUIT);
export function armorBar(ctx) {
    if (!actOf(ctx, SUIT) || !hasFeat(ctx, SUIT))
        return [];
    const m = model(ctx), on = suited(ctx), st = !on ? 'не на вас' : m ? AM[m].n : 'модель не выбрана';
    return [stripBar('Мистический доспех', [el('span', 'as-st' + (on ? ' is-on' : ''), st)], () => armorSheet(ctx), { cls: 'is-soul', mat: on ? SUIT : '', pic: suit(m || 'guardian', on, 'is-mini'), say: `Мистический доспех: ${low(st)}. Открыть` })];
}
export function armorSheet(ctx, look) {
    var _a, _b, _c, _d, _e, _f;
    const now = model(ctx), on = suited(ctx), L = lvlOf(ctx, 'artificer'), bare = !wornArmor(ctx.hero);
    const dc = (_c = (_b = (_a = actOf(ctx, 'perfected-guardian-pull')) === null || _a === void 0 ? void 0 : _a.save) === null || _b === void 0 ? void 0 : _b.dc) !== null && _c !== void 0 ? _c : (_d = (ctx.sheet.spellcasting || []).find((x) => x.cls === 'artificer')) === null || _d === void 0 ? void 0 : _d.dc;
    const free = !now || (((_e = ctx.hero.state) === null || _e === void 0 ? void 0 : _e.modesOpen) || []).includes(MODE), fight = !!((_f = ctx.hero.state) === null || _f === void 0 ? void 0 : _f.turn);
    let k = look || now || 'guardian';
    win(ctx, 'Мистический доспех', on ? (now ? `сейчас ${low(AM[now].n)}` : 'выберите модель') : 'не на вас', (box, top, out) => {
        const pic = el('div', 'ow-suits'), say = el('div', 'ow-stack'), f = foot(''), hit = el('div', 'ow-stack is-bare');
        const again = () => armorSheet(ctx, k);
        const b = useBtn(() => {
            if (bare)
                ctx.go('gear');
            else if (!on)
                go(ctx, out, { t: 'use', act: SUIT }, { again });
            else if (!free)
                restSheet(ctx);
            else
                go(ctx, out, { t: 'mode.set', mode: MODE, opt: k }, { again });
        });
        const draw = () => {
            const g = k === 'guardian', live = on && k === now;
            const wp = (ctx.sheet.attacks || []).find((a) => a.act === AM[k].w);
            pic.replaceChildren(suit(k, live, 'is-big'));
            say.replaceChildren(el('p', 'pw-at', cap(AM[k].s)), keep(g ? 'Громовые перчатки' : 'Метатель молний', g ? 'Бьют звуком вблизи. Кого задели, тому труднее бить ваших друзей: только по вам без помехи.' : 'Стреляет молнией на 90 футов. Раз в ход, когда попали, можно добавить ещё 1к6: окно урона само предложит.', live), keep(g ? 'Защитное поле' : 'Лёгкие шаги', g ? `Бонусным действием временные хиты: ${L}.` : 'Скорость на 5 больше, и красться легче: Скрытность с преимуществом.', live), ...(L >= 15 ? [keep('Доспех доведён до совершенства', g ? `Враг в 30 футах закончил ход: реакцией притяните его к себе. Ему спасбросок Силы${dc ? `, сложность ${dc}` : ''}. Не вышло, и он рядом: бейте.` : 'Кого задела молния, тот светится: по вам бьёт с помехой, а следующая атака по нему с преимуществом. Окно урона само предложит.', live)] : []));
            if (live && g)
                say.append(head('Под рукой'), acts(ctx, 'own.arm', ['defensive-field', 'perfected-guardian-pull']));
            b.hidden = on && (k === now || (!free && fight));
            relabel(b, bare ? 'Открыть «Экипировку»' : !on ? 'Надеть мистический доспех' : !free ? 'Открыть отдых' : `${now ? 'Перестроить' : 'Выбрать'}: ${low(AM[k].n)}`);
            f.textContent = bare ? 'Сначала наденьте обычный доспех: мистическим становится он.' : !on ? 'Действие. В руке инструменты кузнеца.'
                : k === now ? (free ? 'Отдых был: доспех можно перестроить один раз.' : '')
                    : free ? (now ? 'Отдых был, поэтому сейчас можно. Дальше снова после отдыха.' : 'Первый выбор свободный. Дальше модель меняют после отдыха.')
                        : fight ? `Сейчас бой. После него отдохните, хватит и короткого, и доспех можно перестроить: ${low(AM[k].n)}.` : 'Доспех перестраивают после отдыха, хватит и короткого. Там же, сразу после отдыха, и выбирают модель.';
            hit.replaceChildren(...(live && wp ? [useBtn(() => atkSheet(ctx, wp), { label: g ? 'Ударить перчатками' : 'Выстрелить молнией' })] : []));
        };
        box.append(modeSwitch(Object.keys(AM).map((x) => ({ v: x, n: AM[x].n })), k, (v) => { k = v; draw(); }, { label: 'Модель доспеха', hide: true, key: 'ow-armor' }), pic, say);
        if (on) {
            box.append(note('Пока доспех на вас, его не снять против воли, он не требует Силы и сам служит вам для заклинаний.'), rows([row('Снять мистический доспех', '', 'Действие. Оружие модели и поле пропадут, пока не наденете снова.', () => armorOff(ctx))]));
        }
        top.append(hit, b, f);
        draw();
    });
}
function armorOff(ctx) {
    win(ctx, 'Снять мистический доспех', 'действие', (box, top, out) => {
        var _a;
        box.append(p('Доспех станет обычным. Пропадут оружие модели, защитное поле и всё, что давала модель. Сама модель запомнится.'));
        if (actOf(ctx, 'infuse-item') && ((_a = ctx.sheet.x) === null || _a === void 0 ? void 0 : _a.armor_infusions))
            box.append(note('Вливания в сапогах, шлеме и оружии модели останутся на месте, но заработают, когда наденете снова.'));
        top.append(useBtn(() => go(ctx, out, { t: 'act.end', id: SUIT }), { label: 'Снять доспех' }));
    });
}
