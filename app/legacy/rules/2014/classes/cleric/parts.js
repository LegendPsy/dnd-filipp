// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/cleric/parts.js
export const CLERIC = 'cleric';
export function domainSpells(tiers) {
    return tiers.flatMap((pair, i) => pair.map((id) => ({ id, how: 'prepared', cls: CLERIC, at: 1 + i * 2 })));
}
const blessed = (dom) => ({
    id: `${dom}-blessed-strikes`, n: 'Благословенные удары', en: 'Blessed Strikes', book: 'tce', opt: 'tce',
    res: [{ id: `${dom}-blessed-strikes`, n: 'Благословенные удары', max: 1, on: 'turn' }],
    acts: [
        { id: `${dom}-blessed-strikes`, n: 'Благословенные удары', cost: 'free', when: 'my-hit', if: 'atk:weapon|spell & !lvl:1', pay: [{ res: `${dom}-blessed-strikes` }], dmg: [{ d: '1d8', t: 'rad' }], note: 'существо получило урон от вашего заговора или атаки оружием; раз до начала вашего следующего хода' },
        { id: `${dom}-blessed-strikes-cantrip`, n: 'Благословенные удары: заговору', cost: 'free', when: 'cast-dmg', if: 'cantrip & !has:atk', pay: [{ res: `${dom}-blessed-strikes` }], hook: 'extra-dmg', dmg: [{ d: '1d8', t: 'rad' }], note: 'существо получило урон от вашего заговора; раз до начала вашего следующего хода' },
    ],
});
export function divineStrike(dom, t, note) {
    return {
        id: `${dom}-strike`, n: 'Божественный удар', en: 'Divine Strike',
        choose: [{
                id: `${dom}-strike-pick`, n: 'Какое умение взять',
                from: {
                    opts: [
                        {
                            id: `${dom}-divine-strike`, n: 'Божественный удар', en: 'Divine Strike',
                            acts: [{ id: `${dom}-divine-strike`, n: 'Божественный удар', cost: 'free', when: 'my-hit', if: 'atk:weapon & turn:own', use: { n: 1, on: 'turn' }, dmg: [{ d: '(step(clvl, 8:1, 14:2))d8', t }], note: note || 'раз в свой ход, при попадании атакой оружием' }],
                        },
                        blessed(dom),
                    ],
                },
            }],
    };
}
export function potentSpellcasting(dom) {
    return {
        id: `${dom}-potent`, n: 'Мощное колдовство', en: 'Potent Spellcasting',
        choose: [{
                id: `${dom}-potent-pick`, n: 'Какое умение взять',
                from: {
                    opts: [
                        { id: `${dom}-potent-spellcasting`, n: 'Мощное колдовство', en: 'Potent Spellcasting', mods: [{ k: 'dmg.spell', v: 'mod.wis', if: 'cls:cleric & cantrip' }] },
                        blessed(dom),
                    ],
                },
            }],
    };
}
