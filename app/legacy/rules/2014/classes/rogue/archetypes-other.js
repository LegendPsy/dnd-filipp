// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/rogue/archetypes-other.js
import { ROGUE, DEX_DC } from './parts.js';
import { PROF_WAYS } from '../parts.js';
export const inquisitive = {
    id: 'inquisitive', n: 'Сыщик', en: 'Inquisitive', book: 'xge', page: 45, cls: ROGUE,
    levels: { 3: ['ear-for-deceit', 'eye-for-detail', 'insightful-fighting'], 9: ['steady-eye'], 13: ['unerring-eye'], 17: ['eye-for-weakness'] },
    feats: [
        { id: 'ear-for-deceit', n: 'Слух на обман', en: 'Ear for Deceit', mods: [{ k: 'roll.min.skill-insight', v: 8, if: 'vs:lie' }] },
        {
            id: 'eye-for-detail', n: 'Внимательный взгляд', en: 'Eye for Detail',
            acts: [{ id: 'eye-for-detail', n: 'Внимательный взгляд', cost: 'bonus', note: 'Восприятие — заметить спрятанное существо или предмет; Анализ — найти или разгадать улики' }],
        },
        {
            id: 'insightful-fighting', n: 'Проницательный бой', en: 'Insightful Fighting',
            acts: [{ id: 'insightful-fighting', n: 'Проницательный бой', cost: 'bonus', check: { skill: 'insight', vs: 'deception' }, tgt: { n: 1 }, eff: { id: 'insightful-fighting', dur: '1 min', foe: {} }, note: 'Проницательность против Обмана цели; успех — Скрытая атака по ней без преимущества (но не с помехой); кончается, если сработает на другой цели' }],
        },
        { id: 'steady-eye', n: 'Неторопливый взгляд', en: 'Steady Eye', mods: [{ k: 'adv.skill-perception', if: 'moved:half' }, { k: 'adv.skill-investigation', if: 'moved:half' }] },
        {
            id: 'unerring-eye', n: 'Безошибочный взгляд', en: 'Unerring Eye',
            acts: [{ id: 'unerring-eye', n: 'Безошибочный взгляд', cost: 'action', use: { n: 'max(1, mod.wis)', on: 'long' }, range: 'self', area: { shape: 'sphere', size: 30 }, note: 'чувствуете, что что-то обманывает чувства, но не что именно; не ослеплены и не оглохли' }],
        },
        {
            id: 'eye-for-weakness', n: 'Взгляд на слабость', en: 'Eye for Weakness', lifts: ['insightful-fighting'],
            acts: [{ id: 'eye-for-weakness', n: 'Взгляд на слабость', cost: 'free', when: 'my-hit', if: 'act:insightful-fighting & foe:insightful-fighting & weapon:finesse|ammunition', use: { n: 1, on: 'each-turn' }, dmg: [{ d: '3d6', t: 'weapon' }], note: 'только вместе со Скрытой атакой по цели Проницательного боя' }],
        },
    ],
};
export const mastermind = {
    id: 'mastermind', n: 'Комбинатор', en: 'Mastermind', book: 'xge', page: 46, cls: ROGUE,
    levels: { 3: ['master-of-intrigue', 'master-of-tactics'], 9: ['insightful-manipulator'], 13: ['misdirection'], 17: ['soul-of-deceit'] },
    feats: [
        {
            id: 'master-of-intrigue', n: 'Интриган', en: 'Master of Intrigue',
            mods: [{ k: 'prof.tool.disguise-kit' }, { k: 'prof.tool.forgery-kit' }, { k: 'say.talk', v: 'послушав существо минуту, повторяете его речь и акцент (если знаете язык)' }],
            choose: [
                { id: 'master-of-intrigue-gaming', n: 'Игровой набор', from: { tools: 'gaming' } },
                { id: 'master-of-intrigue-langs', n: 'Два языка', from: { langs: 'any' }, count: 2 },
            ],
            note: 'послушав существо минуту, безошибочно подражаете его речи и акценту (если знаете язык)',
        },
        {
            id: 'master-of-tactics', n: 'Мастер тактики', en: 'Master of Tactics',
            acts: [{ id: 'master-of-tactics', n: 'Помощь', cost: 'bonus', help: true, range: 30, note: 'помогая союзнику атаковать, цель может быть в 30 футах от вас, если она видит или слышит вас' }],
        },
        {
            id: 'insightful-manipulator', n: 'Проницательный манипулятор', en: 'Insightful Manipulator',
            acts: [{ id: 'insightful-manipulator', n: 'Изучить существо', cost: '1 min', note: 'вне боя; два из: Интеллект, Мудрость, Харизма, уровни классов — равно, выше или ниже ваших' }],
        },
        {
            id: 'misdirection', n: 'Подмена', en: 'Misdirection',
            acts: [{ id: 'misdirection', n: 'Подмена', cost: 'reaction', when: 'attacked', range: 5, note: 'существо в 5 футах даёт вам укрытие от этой атаки — она достаётся ему' }],
        },
        {
            id: 'soul-of-deceit', n: 'Душа обмана', en: 'Soul of Deceit',
            note: 'телепатия и чтение мыслей — только с вашего согласия; ложные мысли — Обман против Проницательности; магия правды не ловит вас на лжи и не заставляет говорить правду',
        },
    ],
};
export const scout = {
    id: 'scout', n: 'Скаут', en: 'Scout', book: 'xge', page: 47, cls: ROGUE,
    levels: { 3: ['skirmisher', 'survivalist'], 9: ['superior-mobility'], 13: ['ambush-master'], 17: ['sudden-strike'] },
    feats: [
        {
            id: 'skirmisher', n: 'Зачинщик', en: 'Skirmisher',
            acts: [{ id: 'skirmisher', n: 'Зачинщик', cost: 'reaction', when: 'end-turn-near', note: 'враг в 5 футах; перемещение до половины скорости без провоцированных атак' }],
        },
        { id: 'survivalist', n: 'Выживальщик', en: 'Survivalist', mods: [{ k: 'skill.prof.nature' }, { k: 'skill.prof.survival' }, { k: 'skill.exp.nature' }, { k: 'skill.exp.survival' }] },
        {
            id: 'superior-mobility', n: 'Превосходная мобильность', en: 'Superior Mobility',
            mods: [{ k: 'speed.walk.add', v: 10 }, { k: 'speed.climb.add', v: 10 }, { k: 'speed.swim.add', v: 10 }],
            note: 'скорости лазания и плавания тоже +10, если они у вас есть',
        },
        {
            id: 'ambush-master', n: 'Мастер засад', en: 'Ambush Master',
            mods: [{ k: 'adv.init' }],
            acts: [{ id: 'ambush-master', n: 'Метка засады', cost: 'free', when: 'my-hit', if: 'turn:round1', use: { n: 1, on: 'init' }, eff: { id: 'ambush-master', dur: '1 round', end: 'turn-start', foe: {}, mods: [{ k: 'adv.attack', if: 'foe:ambush-master' }] }, note: 'первое существо, по которому вы попали в первом раунде боя: до начала вашего следующего хода атаки по нему с преимуществом' }],
        },
        {
            id: 'sudden-strike', n: 'Внезапный удар', en: 'Sudden Strike',
            acts: [{ id: 'sudden-strike', n: 'Внезапный удар', cost: 'bonus', afterAct: 'attack', if: 'turn:own', grant: { n: 1, only: 'weapon' }, eff: { id: 'sudden-strike', dur: '1 round', end: 'turn-end', acts: [{ id: 'sudden-strike-sneak', n: 'Внезапный удар: Скрытая атака', cost: 'free', when: 'my-hit', if: 'turn:own & weapon:finesse|ammunition', dmg: [{ d: '(col.sneak)d6', t: 'weapon' }], next: true, note: 'если Скрытая атака в этот ход уже была: по другой цели, условия Скрытой атаки те же' }] }, note: 'после действия Атака: ещё одна атака оружием; Скрытая атака ещё раз в этот ход — по другой цели' }],
        },
    ],
};
export const swashbuckler = {
    id: 'swashbuckler', n: 'Дуэлянт', en: 'Swashbuckler', book: 'xge', page: 47, cls: ROGUE,
    levels: { 3: ['fancy-footwork', 'rakish-audacity'], 9: ['panache'], 13: ['elegant-maneuver'], 17: ['master-duelist'] },
    feats: [
        {
            id: 'fancy-footwork', n: 'Ловкое маневрирование', en: 'Fancy Footwork',
            acts: [{ id: 'fancy-footwork', n: 'Ловкое маневрирование', cost: 'auto', when: ['my-hit', 'miss'], if: 'turn:own & atk:melee', note: 'существо, которое вы атаковали рукопашной, до конца хода не совершает по вам провоцированных атак' }],
        },
        {
            id: 'rakish-audacity', n: 'Лихая удаль', en: 'Rakish Audacity', lifts: ['sneak-attack'],
            mods: [{ k: 'init', v: 'max(0, mod.cha)' }],
            note: 'Скрытая атака без преимущества: цель в 5 футах, кроме неё никого в 5 футах от вас, у вас нет помехи',
        },
        {
            id: 'panache', n: 'Щегольство', en: 'Panache',
            acts: [{ id: 'panache', n: 'Щегольство', cost: 'action', check: { skill: 'persuasion', vs: 'insight' }, tgt: { n: 1 }, eff: { id: 'panache', dur: '1 min' }, note: 'Убеждение против Проницательности; враждебная цель — помеха на атаки не по вам, без провоцированных атак не по вам (кончается, если ваш союзник атакует её или наложит на неё заклинание или если вы дальше 60 футов); не враждебная — очарована, пока ей не навредят' }],
        },
        {
            id: 'elegant-maneuver', n: 'Элегантный манёвр', en: 'Elegant Maneuver',
            acts: [{ id: 'elegant-maneuver', n: 'Элегантный манёвр', cost: 'bonus', check: { skill: ['acrobatics', 'athletics'] }, eff: { id: 'elegant-maneuver', dur: 'special', end: 'turn-end', once: true, mods: [{ k: 'adv.skill-acrobatics' }, { k: 'adv.skill-athletics' }] }, note: 'только на следующую такую проверку' }],
        },
        {
            id: 'master-duelist', n: 'Мастер дуэлянт', en: 'Master Duelist',
            acts: [{ id: 'master-duelist', n: 'Мастер дуэлянт', cost: 'free', when: 'miss', hook: 'reroll-fail', advReroll: true, use: { n: 1, on: 'short' }, note: 'бросок атаки заново, с преимуществом' }],
        },
    ],
};
const WAIL = [{ d: '((clvl + 3) / 4)d6', t: 'necro', apart: 'other', both: 17 }];
export const phantom = {
    id: 'phantom', n: 'Фантом', en: 'Phantom', book: 'tce', page: 62, cls: ROGUE,
    levels: { 3: ['whispers-of-the-dead', 'wails-from-the-grave'], 9: ['tokens-of-the-departed'], 13: ['ghost-walk'], 17: ['deaths-friend'] },
    feats: [
        {
            id: 'whispers-of-the-dead', n: 'Шёпот мёртвых', en: 'Whispers of the Dead',
            acts: [{ id: 'whispers-of-the-dead', n: 'Шёпот мёртвых', cost: 'free', when: ['rest-short', 'rest-long'], use: { n: 1, on: 'short' }, eff: { dur: 'special', ask: 'какое владение взять у мёртвых?', pick: PROF_WAYS }, note: 'после короткого или продолжительного отдыха: владение одним навыком или инструментом, которого у вас нет, до следующего выбора' }],
        },
        {
            id: 'wails-from-the-grave', n: 'Могильные вопли', en: 'Wails from the Grave',
            acts: [{ id: 'wails-from-the-grave', n: 'Могильные вопли', cost: 'free', if: 'turn:own & weapon:finesse|ammunition', when: 'my-hit', needs: 'sneak-attack', use: { n: 'pb', on: 'long' }, tgt: { n: 1 }, dmg: WAIL, note: 'сразу после Скрытой атаки в свой ход; другое видимое существо в 30 футах от первой цели; с 17 уровня можно и по первой цели тоже' }],
        },
        {
            id: 'tokens-of-the-departed', n: 'Частица души усопшего', en: 'Tokens of the Departed',
            res: [{ id: 'soul-trinkets', n: 'Безделушки души', max: 'pb', on: 'never', gain: true }],
            mods: [{ k: 'adv.death', if: 'have:soul-trinkets' }, { k: 'adv.save-con', if: 'have:soul-trinkets' }],
            acts: [
                { id: 'soul-trinket', n: 'Забрать душу', cost: 'reaction', when: 'near-death', range: 30, hook: 'regain-one', note: 'видимое существо в 30 футах умерло; безделушек не больше бонуса мастерства; пока хоть одна при вас — преимущество на спасброски от смерти и Телосложения' },
                { id: 'soul-trinket-wail', n: 'Вопли за безделушку', cost: 'free', when: 'my-hit', if: 'turn:own & weapon:finesse|ammunition', needs: 'sneak-attack', pay: [{ res: 'soul-trinkets' }], tgt: { n: 1 }, dmg: WAIL, note: 'сразу после Скрытой атаки: Могильные вопли без траты использования' },
                { id: 'soul-trinket-question', n: 'Вопрос духу', cost: 'action', pay: [{ res: 'soul-trinkets' }], note: 'дух отвечает на одном известном ему языке, кратко и не обязательно правдиво' },
            ],
            note: 'безделушка — маленькая вещь с частицей души; новые появляются реакцией',
        },
        {
            id: 'ghost-walk', n: 'Призрачная походка', en: 'Ghost Walk',
            acts: [{ id: 'ghost-walk', n: 'Призрачная походка', cost: 'bonus', use: { n: 1, on: 'long' }, payAlt: [{ res: 'soul-trinkets' }], range: 'self', eff: { id: 'ghost-walk', dur: '10 min', quit: 'bonus', mods: [{ k: 'speed.fly', v: 10 }, { k: 'hover' }, { k: 'dis.attacked' }], acts: [{ id: 'ghost-walk-inside', n: 'Ход кончился внутри предмета', cost: 'free', when: 'turn-end', tgt: { self: 'only' }, dmg: [{ d: '1d10', t: 'force' }], note: 'вы закончили ход внутри существа или предмета — получаете этот урон' }] }, note: 'сквозь существ и предметы как по труднопроходимой местности; закончили ход внутри — 1к10 урона силовым полем; закончить бонусным действием' }],
        },
        {
            id: 'deaths-friend', n: 'Друг смерти', en: "Death's Friend", lifts: ['wails-from-the-grave'],
            mods: [{ k: 'back.soul-trinkets.long-empty', v: 1 }],
            note: 'Могильные вопли — урон и по первой цели тоже; после продолжительного отдыха без безделушек одна появляется в руке',
        },
    ],
};
const PSI = [{ res: 'soulknife-energy' }];
export const soulknife = {
    id: 'soulknife', n: 'Клинок души', en: 'Soulknife', book: 'tce', page: 63, cls: ROGUE,
    levels: { 3: ['soulknife-psionic-power', 'psychic-blades'], 9: ['soul-blades'], 13: ['psychic-veil'], 17: ['rend-mind'] },
    feats: [
        {
            id: 'soulknife-psionic-power', n: 'Псионическая сила', en: 'Psionic Power',
            res: [{ id: 'soulknife-energy', n: 'Кости псионической энергии', max: 'pb * 2', on: 'long', die: 'step(clvl, 3:6, 5:8, 11:10, 17:12)' }],
            acts: [
                { id: 'psi-bolstered-knack', n: 'Пси-усиленная сноровка', hook: 'add-to-roll', cost: 'free', when: 'fail-check', if: 'prof', pay: PSI, ifOk: true, roll: '1d(die)', note: 'кость тратится, только если проверка после этого удалась' },
                { id: 'psychic-whispers', n: 'Психический шёпот', cost: 'action', use: { n: 1, on: 'long' }, payAlt: PSI, tgt: { n: 'pb' }, roll: '1d(die)', note: 'часов связи — сколько выпало; в пределах мили; существо без языка не может; первый раз после продолжительного отдыха кость не тратится, но бросается' },
                { id: 'psionic-recover', n: 'Вернуть кость', cost: 'bonus', use: { n: 1, on: 'short' }, hook: 'regain-one', note: 'одна потраченная кость псионической энергии возвращается' },
            ],
        },
        {
            id: 'psychic-blades', n: 'Психические клинки', en: 'Psychic Blades',
            acts: [
                { id: 'psychic-blade', n: 'Психический клинок', cost: 'action', atk: 'melee-weapon', props: ['finesse', 'thrown'], reach: 5, rng: [60, 60], dmg: [{ d: '1d6', t: 'psy' }], note: 'в действии Атака, свободной рукой; фехтовальный и метательный (60 футов); можно Скрытую атаку' },
                { id: 'psychic-blade-bonus', n: 'Второй психический клинок', cost: 'bonus', if: 'turn:own', follows: 'psychic-blade', atk: 'melee-weapon', props: ['finesse', 'thrown'], reach: 5, rng: [60, 60], dmg: [{ d: '1d4', t: 'psy' }], note: 'после атаки первым клинком, другая рука свободна' },
            ],
        },
        {
            id: 'soul-blades', n: 'Клинки души', en: 'Soul Blades',
            acts: [
                { id: 'homing-strikes', n: 'Самонаводящиеся удары', cost: 'free', when: 'miss', hook: 'add-to-roll', if: 'with:psychic-blade|psychic-blade-bonus', pay: PSI, ifOk: true, roll: '1d(die)', note: 'только атака Психическим клинком; кость тратится, только если стало попаданием' },
                { id: 'psychic-teleportation', n: 'Психическая телепортация', cost: 'bonus', pay: PSI, roll: '1d(die)', note: 'футов — в 10 раз больше выпавшего; в видимое свободное место' },
            ],
        },
        {
            id: 'psychic-veil', n: 'Психическая завеса', en: 'Psychic Veil',
            acts: [{ id: 'psychic-veil', n: 'Психическая завеса', cost: 'action', use: { n: 1, on: 'long' }, payAlt: PSI, range: 'self', eff: { id: 'psychic-veil', dur: '1 h', end: 'harm', cond: ['invisible'] }, note: 'кончается сразу после того, как вы нанесли урон или вынудили к спасброску' }],
        },
        {
            id: 'rend-mind', n: 'Раздирание разума', en: 'Rend Mind',
            acts: [{ id: 'rend-mind', n: 'Раздирание разума', cost: 'free', when: 'my-hit', needs: 'sneak-attack', if: 'with:psychic-blade|psychic-blade-bonus', use: { n: 1, on: 'long' }, payAlt: [{ res: 'soulknife-energy', n: 3 }], save: { ab: 'wis', dc: DEX_DC }, cond: [{ id: 'stunned', dur: '1 min' }], note: 'вместе со Скрытой атакой Психическим клинком; ошеломлена минуту, повтор спасброска в конце каждого её хода' }],
        },
    ],
};
export const archetypesOther = [inquisitive, mastermind, scout, swashbuckler, phantom, soulknife];
