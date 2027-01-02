// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/ranger/archetypes-phb.js
import { RANGER } from './parts.js';
const pick = (id, n, opts) => ({ id: `${id}-pick`, n, from: { opts } });
export const hunter = {
    id: 'hunter', n: 'Охотник', en: 'Hunter', book: 'phb', page: 93, srd: true, cls: RANGER,
    levels: { 3: ['hunters-prey'], 7: ['defensive-tactics'], 11: ['hunter-multiattack'], 15: ['superior-hunters-defense'] },
    feats: [
        {
            id: 'hunters-prey', n: 'Добыча охотника', en: "Hunter's Prey",
            choose: [pick('hunters-prey', 'Добыча охотника', [
                    {
                        id: 'colossus-slayer', n: 'Убийца колоссов', en: 'Colossus Slayer',
                        acts: [{ id: 'colossus-slayer', n: 'Убийца колоссов', cost: 'free', if: 'atk:weapon', when: 'my-hit', use: { n: 1, on: 'each-turn' }, dmg: [{ d: '1d8', t: 'weapon' }], note: 'атака оружием по существу, у которого хитов уже меньше максимума' }],
                    },
                    {
                        id: 'giant-killer', n: 'Убийца великанов', en: 'Giant Killer',
                        acts: [{ id: 'giant-killer', n: 'Убийца великанов', cost: 'reaction', when: ['hit', 'missed-me'], if: 'target:large', range: 5, grant: { n: 1, only: 'weapon' }, note: 'Большое или крупнее существо в 5 футах атаковало вас (попало или нет): атака по нему сразу после его атаки; вы его видите' }],
                    },
                    {
                        id: 'horde-breaker', n: 'Сокрушитель орд', en: 'Horde Breaker',
                        acts: [{ id: 'horde-breaker', n: 'Сокрушитель орд', cost: 'free', when: 'attack', if: 'atk:weapon', use: { n: 1, on: 'turn' }, grant: { n: 1, only: 'weapon' }, note: 'ещё одна атака тем же оружием по другому существу в 5 футах от первой цели' }],
                    },
                ])],
        },
        {
            id: 'defensive-tactics', n: 'Оборонительная тактика', en: 'Defensive Tactics',
            choose: [pick('defensive-tactics', 'Оборонительная тактика', [
                    { id: 'escape-the-horde', n: 'Побег от орды', en: 'Escape the Horde', mods: [{ k: 'dis.attacked', if: 'vs:opportunity' }] },
                    {
                        id: 'multiattack-defense', n: 'Защита от мультиатаки', en: 'Multiattack Defense',
                        acts: [{ id: 'multiattack-defense', n: 'Защита от мультиатаки', cost: 'free', when: 'hit', eff: { id: 'multiattack-defense', dur: '1 round', mods: [{ k: 'ac', v: 4 }] }, note: '+4 к КД только против следующих атак того же существа в этот ход; против других не считайте, а в конце его хода снимите' }],
                    },
                    { id: 'steel-will', n: 'Стальная воля', en: 'Steel Will', mods: [{ k: 'adv.save', if: 'vs:frightened' }] },
                ])],
        },
        {
            id: 'hunter-multiattack', n: 'Мультиатака', en: 'Multiattack',
            choose: [pick('hunter-multiattack', 'Мультиатака', [
                    {
                        id: 'volley', n: 'Залп', en: 'Volley',
                        acts: [{ id: 'volley', n: 'Залп', cost: 'action', area: { shape: 'sphere', size: 10 }, grant: { n: 'n', only: 'ranged-weapon' }, note: 'по отдельному броску атаки на каждую цель; на каждую — свой снаряд' }],
                    },
                    {
                        id: 'whirlwind-attack', n: 'Вихревая атака', en: 'Whirlwind Attack',
                        acts: [{ id: 'whirlwind-attack', n: 'Вихревая атака', cost: 'action', area: { shape: 'emanation', size: 5 }, grant: { n: 'n', only: 'melee' }, note: 'по отдельному броску атаки на каждое существо в 5 футах' }],
                    },
                ])],
        },
        {
            id: 'superior-hunters-defense', n: 'Улучшенная защита охотника', en: "Superior Hunter's Defense",
            choose: [pick('superior-hunters-defense', 'Улучшенная защита охотника', [
                    { id: 'hunter-evasion', n: 'Увёртливость', en: 'Evasion', acts: [{ id: 'hunter-evasion', n: 'Увёртливость', cost: 'auto', when: 'half-save', note: 'успех — урона нет, провал — половина' }] },
                    {
                        id: 'stand-against-the-tide', n: 'Стоять против течения', en: 'Stand Against the Tide',
                        acts: [{ id: 'stand-against-the-tide', n: 'Стоять против течения', cost: 'reaction', when: 'missed-me', note: 'враг повторяет ту же атаку по другому существу на ваш выбор (не по себе)' }],
                    },
                    {
                        id: 'hunter-uncanny-dodge', n: 'Невероятное уклонение', en: 'Uncanny Dodge',
                        acts: [{ id: 'hunter-uncanny-dodge', n: 'Невероятное уклонение', cost: 'reaction', when: 'hit', hook: 'half-dmg', note: 'урон этой атаки по вам вдвое меньше; атакующего вы видите' }],
                    },
                ])],
        },
    ],
};
const FURY = 'step(lvl.ranger, 1:1, 11:2)';
export const beastMaster = {
    id: 'beast-master', n: 'Повелитель зверей', en: 'Beast Master', book: 'phb', page: 93, cls: RANGER,
    levels: { 3: ['beast-master-companion'], 7: ['exceptional-training'], 11: ['bestial-fury'], 15: ['share-spells'] },
    feats: [
        {
            id: 'beast-master-companion', n: 'Спутник следопыта', en: "Ranger's Companion",
            choose: [{
                    id: 'beast-master-companion-pick', n: 'Спутник',
                    from: {
                        opts: [
                            {
                                id: 'rangers-companion', n: 'Спутник следопыта', en: "Ranger's Companion",
                                acts: [{
                                        id: 'rangers-companion-call', n: 'Взять спутника', cost: 'free',
                                        summon: { from: { type: 'beast', cr: 0.25, size: 'medium' }, kind: 'companion', group: 'ranger-companion', turn: 'my-turn', order: 'action', pb: true, hpMin: '4 * lvl.ranger', atks: FURY },
                                        note: 'зверь до Среднего с опасностью до 1/4; нашли и сдружились за 8 часов; ходит в вашу инициативу; приказ действием (Атака, Рывок, Отход, Помощь), без приказа — Уклонение; с Дополнительной атакой, приказав Атаку, вы сами атакуете оружием один раз',
                                    }],
                                note: 'бонус мастерства к КД, атакам, урону, спасброскам и навыкам зверя; хиты — больший из обычного максимума и 4 × уровень следопыта; погиб — новый через 8 часов связи',
                            },
                            {
                                id: 'primal-companion', n: 'Первичный спутник', en: 'Primal Companion', book: 'tce', opt: 'tce',
                                acts: [
                                    {
                                        id: 'primal-companion-call', n: 'Призвать спутника', cost: 'free',
                                        summon: { creature: ['beast-of-the-land', 'beast-of-the-sea', 'beast-of-the-sky'], kind: 'companion', group: 'ranger-companion', turn: 'my-turn', order: 'bonus', atks: FURY },
                                        note: 'после продолжительного отдыха можно взять другого; ходит в ваш ход; без приказа — Уклонение; приказ бонусным действием — любое его действие; вместо одной вашей атаки — его Атака',
                                    },
                                    { id: 'primal-companion-revive', n: 'Вернуть спутника', cost: 'action', range: 'touch', pay: [{ slot: 1 }], revive: 'primal-companion-call', eff: { dur: '1 min' }, note: 'зверь погиб не больше часа назад; оживает через минуту со всеми хитами' },
                                ],
                                note: 'Земной зверь, Морской зверь или Небесный зверь; после продолжительного отдыха можно призвать другого',
                            },
                        ],
                    },
                }],
        },
        {
            id: 'exceptional-training', n: 'Исключительная дрессировка', en: 'Exceptional Training',
            note: 'в ход, когда спутник не атакует, бонусным действием прикажите ему Рывок, Отход или Помощь (кнопка у спутника во вкладке «Призванные»); его атаки — магические против сопротивления и иммунитета',
        },
        { id: 'bestial-fury', n: 'Звериная ярость', en: 'Bestial Fury', note: 'по приказу Атака спутник атакует дважды или использует свою Мультиатаку' },
        { id: 'share-spells', n: 'Общие заклинания', en: 'Share Spells', mods: [{ k: 'say.cast', v: 'если накладываете на себя, оно действует и на спутника в 30 футах от вас' }], note: 'заклинание, нацеленное на вас, может действовать и на спутника в 30 футах' },
    ],
};
export const archetypesPhb = [hunter, beastMaster];
