// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/paladin/oaths-phb.js
import { PALADIN, CHANNEL, oathSpells } from './parts.js';
const LONG = { n: 1, on: 'long' };
const AWAKE = '!cond:unconscious';
const OUTSIDERS = 'target:aberration|celestial|elemental|fey|fiend|undead';
const TURNED = 'изгнан на минуту или пока не получит урон: уходит как можно дальше, не подходит ближе 30 футов, без реакций; действием только Рывок или попытка освободиться, некуда идти — Уклонение';
export const devotion = {
    id: 'oath-of-devotion', n: 'Клятва преданности', en: 'Oath of Devotion', book: 'phb', page: 85, srd: true, cls: PALADIN,
    levels: { 3: ['devotion-spells', 'sacred-weapon', 'turn-the-unholy'], 7: ['aura-of-devotion'], 15: ['purity-of-spirit'], 20: ['holy-nimbus'] },
    feats: [
        { id: 'devotion-spells', n: 'Заклинания клятвы', en: 'Oath Spells', spells: oathSpells([['protection-from-evil-and-good', 'sanctuary'], ['lesser-restoration', 'zone-of-truth'], ['beacon-of-hope', 'dispel-magic'], ['freedom-of-movement', 'guardian-of-faith'], ['commune', 'flame-strike']]) },
        {
            id: 'sacred-weapon', n: 'Божественный канал: Священное оружие', en: 'Channel Divinity: Sacred Weapon',
            acts: [{ id: 'sacred-weapon', n: 'Священное оружие', cost: 'action', pay: CHANNEL, eff: { id: 'sacred-weapon', dur: '1 min', end: 'unconscious', weapon: {}, mods: [{ k: 'atk.weapon', v: 'max(1, mod.cha)' }, { k: 'atk.magic' }] }, note: 'только этим оружием; яркий свет 20 футов и тусклый ещё 20; кончается, если выпустили оружие или потеряли сознание, или по желанию в свой ход' }],
        },
        {
            id: 'turn-the-unholy', n: 'Божественный канал: Изгнание нечестивых', en: 'Channel Divinity: Turn the Unholy',
            acts: [{ id: 'turn-the-unholy', n: 'Изгнание нечестивых', cost: 'action', pay: CHANNEL, area: { shape: 'emanation', size: 30 }, save: { ab: 'wis' }, note: `исчадия и нежить; ${TURNED}` }],
        },
        {
            id: 'aura-of-devotion', n: 'Аура преданности', en: 'Aura of Devotion',
            mods: [{ k: 'cimm.charmed', if: AWAKE }], note: 'то же получают дружественные существа в радиусе ауры (x.aura, футов)',
        },
        { id: 'purity-of-spirit', n: 'Чистота духа', en: 'Purity of Spirit', mods: [{ k: 'dis.attacked', if: OUTSIDERS }, { k: 'cimm.charmed', if: OUTSIDERS }, { k: 'cimm.frightened', if: OUTSIDERS }], note: 'на вас всегда действует «Защита от зла и добра»: аберрации, небожители, элементали, феи, исчадия и нежить атакуют вас с помехой и не могут вас очаровать, испугать или вселиться' },
        {
            id: 'holy-nimbus', n: 'Святой нимб', en: 'Holy Nimbus',
            acts: [{ id: 'holy-nimbus', n: 'Святой нимб', cost: 'action', use: LONG, range: 'self', area: { shape: 'emanation', size: 30 },
                    eff: {
                        id: 'holy-nimbus', dur: '1 min', mods: [{ k: 'adv.save', if: 'vs:spell & target:fiend|undead' }],
                        acts: [{ id: 'holy-nimbus-burn', n: 'Свет нимба жжёт', cost: 'free', tgt: { n: 1 }, dmg: [{ d: '10', t: 'rad' }], note: 'враг начинает свой ход в ярком свете нимба, спасброска нет' }],
                    }, note: '10 излучением — врагу, который начинает ход в ярком свете; преимущество — на спасброски от заклинаний исчадий и нежити' }],
        },
    ],
};
export const ancients = {
    id: 'oath-of-the-ancients', n: 'Клятва Древних', en: 'Oath of the Ancients', book: 'phb', page: 86, cls: PALADIN,
    levels: { 3: ['ancients-spells', 'natures-wrath', 'turn-the-faithless'], 7: ['aura-of-warding'], 15: ['undying-sentinel'], 20: ['elder-champion'] },
    feats: [
        { id: 'ancients-spells', n: 'Заклинания клятвы', en: 'Oath Spells', spells: oathSpells([['ensnaring-strike', 'speak-with-animals'], ['moonbeam', 'misty-step'], ['plant-growth', 'protection-from-energy'], ['ice-storm', 'stoneskin'], ['commune-with-nature', 'tree-stride']]) },
        {
            id: 'natures-wrath', n: 'Божественный канал: Гнев природы', en: "Channel Divinity: Nature's Wrath",
            acts: [{ id: 'natures-wrath', n: 'Гнев природы', cost: 'action', pay: CHANNEL, range: 10, tgt: { n: 1 }, save: { ab: 'str' }, cond: [{ id: 'restrained' }], note: 'спасбросок Силы или Ловкости — на выбор цели; повторяет в конце каждого своего хода' }],
        },
        {
            id: 'turn-the-faithless', n: 'Божественный канал: Изгнание неверных', en: 'Channel Divinity: Turn the Faithless',
            acts: [{ id: 'turn-the-faithless', n: 'Изгнание неверных', cost: 'action', pay: CHANNEL, area: { shape: 'emanation', size: 30 }, save: { ab: 'wis' }, note: `феи и исчадия; ${TURNED}; иллюзии и превращения, скрывающие истинный облик, спадают` }],
        },
        {
            id: 'aura-of-warding', n: 'Аура опеки', en: 'Aura of Warding',
            mods: [{ k: 'res.all', if: 'vs:spell' }], note: 'то же получают дружественные существа в радиусе ауры (x.aura, футов)',
        },
        {
            id: 'undying-sentinel', n: 'Неумирающий часовой', en: 'Undying Sentinel',
            mods: [{ k: 'immune.aging' }],
            acts: [{ id: 'undying-sentinel', n: 'Неумирающий часовой', cost: 'auto', when: 'zero', use: LONG, hook: 'relentless', note: 'не при мгновенной смерти' }],
        },
        {
            id: 'elder-champion', n: 'Древний защитник', en: 'Elder Champion',
            acts: [{ id: 'elder-champion', n: 'Древний защитник', cost: 'action', use: LONG, eff: {
                        id: 'elder-champion', dur: '1 min', turn: { heal: 10 },
                        acts: [{ id: 'elder-champion-swift', n: 'Бонусным действием', cost: 'free', when: 'cast', if: 'cls:paladin & time:action', alter: [{ k: 'time', v: 'bonus' }], note: 'заклинание паладина со временем «действие» — бонусным действием' }],
                    }, note: 'заклинания паладина со временем «действие» — бонусным действием; враги в 10 футах спасаются с помехой от ваших заклинаний паладина и канала' }],
        },
    ],
};
export const vengeance = {
    id: 'oath-of-vengeance', n: 'Клятва мщения', en: 'Oath of Vengeance', book: 'phb', page: 87, cls: PALADIN,
    levels: { 3: ['vengeance-spells', 'abjure-enemy', 'vow-of-enmity'], 7: ['relentless-avenger'], 15: ['soul-of-vengeance'], 20: ['avenging-angel'] },
    feats: [
        { id: 'vengeance-spells', n: 'Заклинания клятвы', en: 'Oath Spells', spells: oathSpells([['bane', 'hunters-mark'], ['hold-person', 'misty-step'], ['haste', 'protection-from-energy'], ['banishment', 'dimension-door'], ['hold-monster', 'scrying']]) },
        {
            id: 'abjure-enemy', n: 'Божественный канал: Отречение врага', en: 'Channel Divinity: Abjure Enemy',
            acts: [{ id: 'abjure-enemy', n: 'Отречение врага', cost: 'action', pay: CHANNEL, range: 60, tgt: { n: 1 }, save: { ab: 'wis' }, cond: [{ id: 'frightened', dur: '1 min' }], note: 'исчадия и нежить спасаются с помехой; провал — испуган и скорость 0; успех — скорость вдвое меньше; минута или до любого урона' }],
        },
        {
            id: 'vow-of-enmity', n: 'Божественный канал: Клятва вражды', en: 'Channel Divinity: Vow of Enmity',
            acts: [{ id: 'vow-of-enmity', n: 'Клятва вражды', cost: 'bonus', pay: CHANNEL, range: 10, tgt: { n: 1 }, eff: { id: 'vow-of-enmity', dur: '1 min', foe: { end: 'down' }, mods: [{ k: 'adv.attack', if: 'foe:vow-of-enmity' }] }, note: 'кончается раньше, если у цели 0 хитов или она без сознания' }],
        },
        { id: 'relentless-avenger', n: 'Неумолимый мститель', en: 'Relentless Avenger', mods: [{ k: 'say.opp', v: 'попали — той же реакцией пройдите до половины скорости, провоцированных атак это не вызывает' }], note: 'после попадания провоцированной атакой — до половины скорости той же реакцией, без провоцированных атак' },
        {
            id: 'soul-of-vengeance', n: 'Душа мщения', en: 'Soul of Vengeance',
            acts: [{ id: 'soul-of-vengeance', n: 'Душа мщения', cost: 'reaction', when: 'foe-attacks', if: 'act:vow-of-enmity & foe:vow-of-enmity', grant: { n: 1, only: 'melee-weapon' }, note: 'рукопашная атака оружием по цели Клятвы вражды, если она в досягаемости' }],
        },
        {
            id: 'avenging-angel', n: 'Ангел мщения', en: 'Avenging Angel',
            acts: [{ id: 'avenging-angel', n: 'Ангел мщения', cost: 'action', use: LONG, range: 'self', area: { shape: 'emanation', size: 30 },
                    eff: {
                        id: 'avenging-angel', dur: '1 h', mods: [{ k: 'speed.fly', v: 60 }, { k: 'adv.attack', if: 'target:angel-fear' }],
                        acts: [{ id: 'avenging-angel-menace', n: 'Аура угрозы', cost: 'free', tgt: { n: 1 }, save: { ab: 'wis' }, cond: [{ id: 'frightened', dur: '1 min' }], note: 'враг впервые за бой входит в ауру или начинает в ней ход; минута или до любого урона' }],
                    }, note: 'аура 30 футов: враг, впервые входящий или начинающий в ней ход в бою, спасается от испуга (минута или до урона); атаки по испуганному с преимуществом' }],
        },
    ],
};
export const oathsPhb = [devotion, ancients, vengeance];
