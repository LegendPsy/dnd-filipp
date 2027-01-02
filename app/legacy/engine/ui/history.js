// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/history.js
import { SKILLS, ABILITY_NAMES } from '../format/dict.js';
import { el, say } from './tabs/parts.js';
import { rollName } from './insp.js';
import { explainRoll } from './roll-explain.js';
const GAP = 3 * 60 * 60 * 1000;
const AB_OF = { str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' };
export function historyName(ctx, e) {
    var _a;
    if (e.skill && SKILLS[(e.skill)])
        return `Проверка: ${SKILLS[(e.skill)].n}`;
    if (e.kind === 'check' && e.tool)
        return `${((_a = ctx.rules.items.get(e.tool)) === null || _a === void 0 ? void 0 : _a.n) || 'Инструмент'}: ${(ABILITY_NAMES)[e.ab] || ''}`;
    if (e.kind === 'save' && e.ab && !e.of)
        return `Спасбросок ${AB_OF[e.ab] || ''}`.trim();
    if (e.kind === 'check' && e.ab && !e.of)
        return `Проверка: ${(ABILITY_NAMES)[e.ab] || ''}`;
    return rollName(ctx, e);
}
export function historyDice(e) {
    if (e.fail && !e.dice.length)
        return 'провален сам';
    const on = e.dice.filter((d) => !d.off).map((d) => `${d.v}${d.was !== undefined ? ` (было ${d.was})` : ''}`);
    const off = e.dice.filter((d) => d.off).map((d) => d.v);
    const sides = [...new Set(e.dice.map((d) => d.d))].map((d) => 'к' + d).join(', ');
    const mod = e.mod ? (e.mod > 0 ? ` + ${e.mod}` : ` − ${-e.mod}`) : '';
    return `${sides}: ${on.join(' + ')}${off.length ? ` (${off.join(', ')} не в счёт)` : ''}${mod}`;
}
const clock = (at) => {
    const d = new Date(at);
    return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
};
export function historySheet(ctx) {
    const log = [...(ctx.hero.log || [])].reverse();
    ctx.drawer.show({
        title: 'История бросков', sub: log.length ? `последние ${log.length}` : '',
        body: (box) => {
            if (!log.length) {
                say(box, 'Бросков ещё не было. Каждый бросок листа появится здесь: что бросали, что выпало и итог.');
                return;
            }
            const list = el('div', 'hist');
            let prev = (undefined);
            let older = false;
            for (const e of log) {
                if (!older && prev !== undefined && e.at !== undefined && prev - e.at > GAP) {
                    older = true;
                    list.append(el('p', 'hist-sep', 'Раньше'));
                }
                if (e.at !== undefined)
                    prev = e.at;
                const row = el('div', 'hist-r');
                if (e.crit || e.nat === 20)
                    row.classList.add('is-crit');
                if (e.fumble || e.nat === 1)
                    row.classList.add('is-fumble');
                const t = el('div', 'hist-t');
                t.append(el('b', 'hist-n', historyName(ctx, e)));
                const why = explainRoll(e);
                if (why.length)
                    for (const line of why)
                        t.append(el('span', line.startsWith('Итого') ? 'hist-d is-total' : 'hist-d', line));
                else
                    t.append(el('span', 'hist-d', historyDice(e)));
                const v = el('div', 'hist-v');
                v.append(el('b', 'hist-total', String(e.total)));
                const bits = [];
                if (e.dc !== undefined)
                    bits.push(e.ok ? `успех, Сл ${e.dc}` : `провал, Сл ${e.dc}`);
                if (e.adv > 0)
                    bits.push('преимущество');
                if (e.adv < 0)
                    bits.push('помеха');
                if (e.re)
                    bits.push('переброшен');
                if (e.at !== undefined)
                    bits.push(clock(e.at));
                if (bits.length)
                    v.append(el('span', 'hist-m', bits.join(' · ')));
                row.append(t, v);
                list.append(row);
            }
            box.append(list);
        },
    });
}
