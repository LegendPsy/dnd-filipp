// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/barbarian/paths-phb.js
import { BARBARIAN, RAGING, NO_HEAVY, STR_DC } from './parts.js';
import { DAMAGE } from '../../../../engine/format/dict.js';
const BEAR_RES = Object.keys(DAMAGE).filter((t) => t !== 'psy').map((t) => ({ k: `res.${t}`, if: RAGING }));
export const berserker = {
    id: 'berserker', n: 'Путь берсерка', en: 'Path of the Berserker', book: 'phb', page: 49, cls: BARBARIAN,
    levels: { 3: ['frenzy'], 6: ['mindless-rage'], 10: ['intimidating-presence'], 14: ['retaliation'] },
    feats: [
        {
            id: 'frenzy', n: 'Бешенство', en: 'Frenzy',
            acts: [{
                    id: 'frenzy', n: 'Бешенство', cost: 'free', if: RAGING,
                    eff: { id: 'frenzy', dur: '1 min', with: 'rage', exh: 1, acts: [{ id: 'frenzy-attack', n: 'Атака в бешенстве', cost: 'bonus', grant: { n: 1, only: 'melee-weapon' }, note: 'одна рукопашная атака оружием; со следующего хода после начала бешенства' }] },
                    note: 'только когда впадаете в Ярость; когда Ярость кончится — одна степень истощения (приложение поставит само)',
                }],
        },
        { id: 'mindless-rage', n: 'Бездумная ярость', en: 'Mindless Rage', lifts: ['rage'], mods: [{ k: 'cimm.charmed', if: RAGING }, { k: 'cimm.frightened', if: RAGING }] },
        {
            id: 'intimidating-presence', n: 'Пугающее присутствие', en: 'Intimidating Presence',
            acts: [{
                    id: 'intimidating-presence', n: 'Пугающее присутствие', cost: 'action', range: 30, tgt: { n: 1 },
                    save: { ab: 'wis', dc: '8 + pb + mod.cha' }, cond: [{ id: 'frightened', dur: 'special' }],
                    note: 'испуг до конца вашего следующего хода, продлевается действием; кончается, если цель закончила ход вне обзора или дальше 60 футов; после успеха — на неё не действует 24 часа',
                }],
        },
        {
            id: 'retaliation', n: 'Ответный удар', en: 'Retaliation',
            acts: [{ id: 'retaliation', n: 'Ответный удар', cost: 'reaction', when: 'damage', grant: { n: 1, only: 'melee-weapon' }, note: 'урон от существа в 5 футах; рукопашная атака оружием по нему' }],
        },
    ],
};
const TOTEM_SPIRIT = [
    { id: 'totem-spirit-bear', n: 'Медведь', mods: BEAR_RES },
    {
        id: 'totem-spirit-eagle', n: 'Орёл',
        acts: [{ id: 'eagle-dash', n: 'Рывок орла', cost: 'bonus', if: `${RAGING} & ${NO_HEAVY}`, eff: { id: 'eagle-dash', dur: 'special', end: 'turn-end', mods: [{ k: 'speed.dash', v: 1 }] } }],
        mods: [{ k: 'dis.attacked', if: `${RAGING} & ${NO_HEAVY} & vs:opportunity` }],
        note: 'в Ярости без тяжёлого доспеха: провоцированные атаки по вам с помехой, Рывок — бонусным действием',
    },
    { id: 'totem-spirit-elk', n: 'Лось', book: 'scag', mods: [{ k: 'speed.walk.add', v: 15, if: `${RAGING} & ${NO_HEAVY}` }] },
    { id: 'totem-spirit-tiger', n: 'Тигр', book: 'scag', mods: [{ k: 'say.now', v: 'прыжок в длину +10 футов, в высоту +3 фута', if: RAGING }, { k: 'say.speed', v: 'в Ярости прыжок в длину +10 футов, в высоту +3 фута' }], note: 'в Ярости прыжок в длину +10 футов, в высоту +3 фута' },
    { id: 'totem-spirit-wolf', n: 'Волк', mods: [{ k: 'say.now', v: 'друзья бьют в рукопашной с преимуществом ваших врагов в 5 футах от вас', if: RAGING }], note: 'в Ярости ваши друзья атакуют в рукопашной с преимуществом врагов в 5 футах от вас' },
];
const ASPECT = [
    { id: 'aspect-bear', n: 'Медведь', mods: [{ k: 'carry.mul', v: 2 }, { k: 'adv.check-str', if: 'vs:lift' }] },
    { id: 'aspect-eagle', n: 'Орёл', note: 'видите на милю, мелочи — как за 100 футов; тусклый свет не даёт помехи Восприятию' },
    { id: 'aspect-elk', n: 'Лось', book: 'scag', note: 'темп путешествия вдвое больше, и у десяти спутников в 60 футах, пока вы дееспособны' },
    {
        id: 'aspect-tiger', n: 'Тигр', book: 'scag',
        choose: [{ id: 'aspect-tiger-skills', n: 'Два навыка тигра', from: { skills: ['athletics', 'acrobatics', 'stealth', 'survival'] }, count: 2 }],
    },
    { id: 'aspect-wolf', n: 'Волк', note: 'выслеживаете на быстром темпе и крадётесь на обычном' },
];
const ATTUNEMENT = [
    { id: 'attunement-bear', n: 'Медведь', mods: [{ k: 'say.now', v: 'враги в 5 футах бьют с помехой всех, кроме вас', if: RAGING }], note: 'в Ярости враги в 5 футах атакуют с помехой всех, кроме вас (и других с этим умением); не действует на тех, кто вас не видит и не слышит или не может быть испуган' },
    { id: 'attunement-eagle', n: 'Орёл', mods: [{ k: 'speed.fly', v: 'speed.walk', if: RAGING }], note: 'полёт короткими рывками: закончили ход в воздухе — падаете' },
    {
        id: 'attunement-elk', n: 'Лось', book: 'scag',
        acts: [{
                id: 'elk-trample', n: 'Натиск лося', cost: 'bonus', if: RAGING, tgt: { n: 1 },
                save: { ab: 'str', dc: STR_DC }, dmg: [{ d: '1d12 + mod.str', t: 'blunt' }], cond: [{ id: 'prone' }],
                note: 'во время перемещения проходите сквозь пространство Большого или меньшего существа; провал — сбито с ног и урон',
            }],
    },
    {
        id: 'attunement-tiger', n: 'Тигр', book: 'scag',
        acts: [{ id: 'tiger-pounce', n: 'Прыжок тигра', cost: 'bonus', if: RAGING, grant: { n: 1, only: 'melee-weapon' }, note: 'сразу после 20 футов по прямой к Большой или меньшей цели и рукопашной атаки оружием по ней — ещё одна такая атака' }],
    },
    {
        id: 'attunement-wolf', n: 'Волк',
        acts: [{ id: 'wolf-takedown', n: 'Хватка волка', cost: 'bonus', when: 'my-hit', if: `${RAGING} & atk:melee & atk:weapon`, cond: [{ id: 'prone' }], note: 'попали рукопашной атакой оружием по Большому или меньшему существу — оно сбито с ног' }],
    },
];
export const totemWarrior = {
    id: 'totem-warrior', n: 'Путь тотемного воина', en: 'Path of the Totem Warrior', book: 'phb', page: 50, cls: BARBARIAN,
    levels: { 3: ['spirit-seeker', 'totem-spirit'], 6: ['aspect-of-the-beast'], 10: ['spirit-walker'], 14: ['totemic-attunement'] },
    feats: [
        {
            id: 'spirit-seeker', n: 'Искатель духов', en: 'Spirit Seeker',
            spells: [{ id: 'beast-sense', how: 'innate', cls: BARBARIAN, ab: 'wis', ritual: 'only' }, { id: 'speak-with-animals', how: 'innate', cls: BARBARIAN, ab: 'wis', ritual: 'only' }],
            note: 'оба заклинания — только ритуалом',
        },
        {
            id: 'totem-spirit', n: 'Тотемный дух', en: 'Totem Spirit', lifts: ['rage'],
            choose: [{ id: 'totem-spirit-pick', n: 'Тотемный дух', from: { opts: TOTEM_SPIRIT } }],
            note: 'тотем — вещь из меха, перьев, когтей, зубов или костей зверя',
        },
        { id: 'aspect-of-the-beast', n: 'Аспект зверя', en: 'Aspect of the Beast', choose: [{ id: 'aspect-pick', n: 'Аспект зверя', from: { opts: ASPECT } }] },
        {
            id: 'spirit-walker', n: 'Гуляющий с духами', en: 'Spirit Walker',
            spells: [{ id: 'commune-with-nature', how: 'innate', cls: BARBARIAN, ab: 'wis', ritual: 'only' }],
            note: 'только ритуалом; дух тотемного зверя приносит ответы',
        },
        { id: 'totemic-attunement', n: 'Гармония тотема', en: 'Totemic Attunement', lifts: ['rage'], choose: [{ id: 'attunement-pick', n: 'Гармония тотема', from: { opts: ATTUNEMENT } }] },
    ],
};
