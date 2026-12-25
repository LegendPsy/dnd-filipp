// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/options/runes.js
import { tools } from '../../2014/items/tools.js';
const DC = '8 + pb + mod.con';
const USE = { n: 'step(lvl.fighter, 3:1, 15:2)', on: 'short' };
const rune = (id, n, en, body) => ({ id, n, en, book: 'tce', page: 44, grp: 'rune', ...body });
export const runes = [
    rune('cloud-rune', 'Руна облака', 'Cloud Rune', {
        mods: [{ k: 'adv.skill-sleight' }, { k: 'adv.skill-deception' }],
        acts: [{ id: 'cloud-rune', n: 'Пробудить руну облака', cost: 'reaction', spot: 'bar', when: ['hit', 'ally-hit'], use: USE, note: 'та же атака с тем же броском переходит на другое существо в 30 футах, кроме атакующего' }],
    }),
    rune('fire-rune', 'Руна огня', 'Fire Rune', {
        acts: [{
                id: 'fire-rune', n: 'Пробудить руну огня', cost: 'free', spot: 'bar', when: 'my-hit', if: 'atk:weapon & !atk:unarmed', use: USE, dmg: [{ d: '2d6', t: 'fire' }], save: { ab: 'str', dc: DC, full: true }, cond: [{ id: 'restrained', dur: '1 min' }],
                eff: { id: 'fire-rune', dur: '1 min', acts: [{ id: 'fire-rune-burn', n: 'Огненные оковы', cost: 'free', spot: 'bar', dmg: [{ d: '2d6', t: 'fire' }], note: 'в начале каждого хода опутанной цели; освободилась — закончите эффект' }] },
                note: 'провал — опутана на минуту: в начале каждого своего хода получает 2к6 огня; спасбросок в конце хода',
            }],
        mods: tools.map((t) => ({ k: `tool.exp.${t.id}` })),
        note: 'двойной бонус мастерства к проверкам с инструментами, которыми владеете',
    }),
    rune('frost-rune', 'Руна мороза', 'Frost Rune', {
        mods: [{ k: 'adv.skill-animals' }, { k: 'adv.skill-intimidation' }],
        acts: [{
                id: 'frost-rune', n: 'Пробудить руну мороза', cost: 'bonus', spot: 'bar', use: USE,
                eff: { id: 'frost-rune', dur: '10 min', mods: [{ k: 'check.str', v: 2 }, { k: 'check.con', v: 2 }, { k: 'save.str', v: 2 }, { k: 'save.con', v: 2 }] },
            }],
    }),
    rune('stone-rune', 'Руна камня', 'Stone Rune', {
        mods: [{ k: 'adv.skill-insight' }, { k: 'sense.darkvision', v: 120 }],
        acts: [{
                id: 'stone-rune', n: 'Пробудить руну камня', cost: 'reaction', spot: 'bar', when: 'end-turn-near', range: 30, use: USE, save: { ab: 'wis', dc: DC }, cond: [{ id: 'charmed', dur: '1 min' }],
                note: 'очарованное: скорость 0, недееспособно; спасбросок в конце каждого его хода',
            }],
    }),
    rune('hill-rune', 'Руна холма', 'Hill Rune', {
        lvl: 7,
        mods: [{ k: 'adv.save', if: 'vs:poison' }, { k: 'res.poi' }],
        acts: [{ id: 'hill-rune', n: 'Пробудить руну холма', cost: 'bonus', spot: 'bar', use: USE, eff: { id: 'hill-rune', dur: '1 min', mods: [{ k: 'res.blunt' }, { k: 'res.pierce' }, { k: 'res.slash' }] } }],
    }),
    rune('storm-rune', 'Руна бури', 'Storm Rune', {
        lvl: 7,
        mods: [{ k: 'adv.skill-arcana' }],
        acts: [{ id: 'storm-rune', n: 'Пробудить руну бури', cost: 'bonus', spot: 'bar', use: USE, eff: {
                    id: 'storm-rune', dur: '1 min', end: 'incapacitated',
                    acts: [{ id: 'storm-rune-fate', n: 'Предвидение бури', cost: 'reaction', spot: 'bar', when: ['other-roll', 'check-or-save', 'attacked'], range: 60, note: 'до броска атаки, спасброска или проверки, вашей или существа, которое видите: этот бросок с преимуществом или с помехой' }],
                }, note: 'пока длится: реакцией бросок атаки, спасбросок или проверка ваша или видимого существа в 60 футах — с преимуществом или помехой' }],
        note: 'пока не недееспособен, вас нельзя застать врасплох',
    }),
];
