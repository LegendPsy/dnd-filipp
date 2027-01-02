// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/monk/traditions-other.js
import { MONK, KI_DC, ki, kiN, LIGHT_ENOUGH } from './parts.js';
const MA = 'x.martial';
const DRAGON_TYPES = ['acid', 'cold', 'fire', 'elec', 'poi'];
const DRAGON_WORDS = { acid: 'Кислота', cold: 'Холод', fire: 'Огонь', elec: 'Электричество', poi: 'Яд' };
export const longDeath = {
    id: 'way-of-the-long-death', n: 'Путь долгой смерти', en: 'Way of the Long Death', book: 'scag', page: 130, cls: MONK,
    levels: { 3: ['long-death-touch'], 6: ['hour-of-reaping'], 11: ['mastery-of-death'], 17: ['touch-of-the-long-death'] },
    feats: [
        {
            id: 'long-death-touch', n: 'Касание смерти', en: 'Touch of Death',
            acts: [{ id: 'long-death-touch', n: 'Касание смерти', cost: 'free', when: 'kill', tgt: { self: 'only' }, thp: 'max(1, mod.wis + clvl)', note: 'существо было в 5 футах от вас' }],
        },
        {
            id: 'hour-of-reaping', n: 'Час жатвы', en: 'Hour of Reaping',
            acts: [{ id: 'hour-of-reaping', n: 'Час жатвы', cost: 'action', area: { shape: 'emanation', size: 30 }, save: { ab: 'wis', dc: KI_DC }, cond: [{ id: 'frightened', dur: 'special' }], note: 'только те, кто вас видит; испуг до конца вашего следующего хода' }],
        },
        {
            id: 'mastery-of-death', n: 'Мастерство смерти', en: 'Mastery of Death',
            acts: [{ id: 'mastery-of-death', n: 'Мастерство смерти', cost: 'auto', when: 'zero', pay: ki(1), hook: 'relentless', note: 'тратится 1 ци; не при мгновенной смерти' }],
        },
        {
            id: 'touch-of-the-long-death', n: 'Касание долгой смерти', en: 'Touch of the Long Death',
            acts: [{ id: 'touch-of-the-long-death', n: 'Касание долгой смерти', cost: 'action', range: 'touch', tgt: { n: 1 }, pay: kiN(1, 10), save: { ab: 'con', dc: KI_DC, half: true }, dmg: [{ d: '(2 * n)d10', t: 'necro' }] }],
        },
    ],
};
export const drunkenMaster = {
    id: 'way-of-the-drunken-master', n: 'Путь пьяного мастера', en: 'Way of the Drunken Master', book: 'xge', page: 34, cls: MONK,
    levels: { 3: ['drunken-bonus-proficiencies', 'drunken-technique'], 6: ['tipsy-sway'], 11: ['drunkards-luck'], 17: ['intoxicated-frenzy'] },
    feats: [
        { id: 'drunken-bonus-proficiencies', n: 'Дополнительные владения', en: 'Bonus Proficiencies', mods: [{ k: 'skill.prof.performance' }, { k: 'prof.tool.brewers-supplies' }] },
        {
            id: 'drunken-technique', n: 'Техника пьяницы', en: 'Drunken Technique',
            acts: [{ id: 'drunken-technique', n: 'Техника пьяницы', cost: 'auto', rides: 'flurry-of-blows', eff: { id: 'drunken-technique', dur: '1 round', end: 'turn-end', mods: [{ k: 'speed.walk.add', v: 10 }] }, note: 'вместе со Шквалом ударов: перемещение не провоцирует атак до конца хода, ходьба +10 футов' }],
        },
        {
            id: 'tipsy-sway', n: 'Пьяная походка', en: 'Tipsy Sway', mods: [{ k: 'stand.cost', v: 5 }],
            acts: [{ id: 'redirect-attack', n: 'Перенаправление атаки', cost: 'reaction', when: 'missed-me', pay: ki(1), note: 'атака попадает по выбранному видимому существу в 5 футах от вас, кроме атакующего' }],
            note: 'Вскочить на ноги: встать из положения лёжа стоит 5 футов перемещения, а не половину скорости',
        },
        {
            id: 'drunkards-luck', n: 'Удача пьяницы', en: "Drunkard's Luck",
            acts: [{ id: 'drunkards-luck', n: 'Удача пьяницы', cost: 'free', pay: ki(2), tgt: { self: 'only' }, eff: { id: 'drunkards-luck', dur: 'inst', mods: [{ k: 'nodis.d20' }] }, note: 'перед проверкой, атакой или спасброском с помехой: у этого броска помехи нет' }],
        },
        { id: 'intoxicated-frenzy', n: 'Опьяняющая ярость', en: 'Intoxicated Frenzy',
            acts: [{ id: 'intoxicated-frenzy', n: 'Опьяняющая ярость', cost: 'free', if: 'turn:own & paid:flurry-of-blows', use: { n: 1, on: 'turn' }, grant: { n: 3, only: 'unarmed', plus: true }, note: 'до трёх безоружных ударов сверх двух в Шквале, если каждый удар Шквала по другому существу' }],
            note: 'Шквал ударов — до трёх атак сверху (всего пять), если каждая по другому существу в этот ход' },
    ],
};
const KENSEI_MELEE = LIGHT_ENOUGH.filter((w) => w.range === 'melee');
const KENSEI_RANGED = [...LIGHT_ENOUGH.filter((w) => w.range === 'ranged'), { id: 'longbow', n: 'Длинный лук', range: 'ranged' }];
const kenseiOpts = (p, list) => list.map((w) => ({ id: `${p}-${w.id}`, n: w.n, mods: [{ k: `monk.weapon.${w.id}` }, { k: `prof.weapon.${w.id}` }, { k: 'atk.magic', if: `with:${w.id}`, at: 6 }] }));
export const kensei = {
    id: 'way-of-the-kensei', n: 'Путь кэнсэя', en: 'Way of the Kensei', book: 'xge', page: 34, cls: MONK,
    levels: { 3: ['path-of-the-kensei', 'agile-parry', 'kenseis-shot'], 6: ['one-with-the-blade'], 11: ['sharpen-the-blade'], 17: ['unerring-accuracy'] },
    feats: [
        {
            id: 'path-of-the-kensei', n: 'Путь кэнсэя', en: 'Path of the Kensei',
            choose: [
                { id: 'kensei-melee', n: 'Рукопашное оружие кэнсэя', from: { opts: kenseiOpts('kensei-m', KENSEI_MELEE) }, count: 1 },
                { id: 'kensei-ranged', n: 'Дальнобойное оружие кэнсэя', from: { opts: kenseiOpts('kensei-r', KENSEI_RANGED) }, count: 1 },
                { id: 'kensei-more', n: 'Ещё оружие кэнсэя', from: { opts: kenseiOpts('kensei-x', [...KENSEI_MELEE, ...KENSEI_RANGED]) }, count: { 6: 1, 11: 1, 17: 1 } },
                { id: 'way-of-the-brush', n: 'Путь кисти', from: { tools: ['calligraphers-supplies', 'painters-supplies'] }, count: 1 },
            ],
        },
        {
            id: 'agile-parry', n: 'Ловкое парирование', en: 'Agile Parry',
            acts: [{ id: 'agile-parry', n: 'Ловкое парирование', cost: 'free', if: 'turn:own & wield:kensei', afterAct: 'attack', afterBy: { if: 'atk:unarmed', n: 'после безоружного удара действием «Атака». Сначала ударьте без оружия' }, eff: { id: 'agile-parry', dur: '1 round', end: ['turn-start', 'incapacitated'], mods: [{ k: 'ac', v: 2, if: 'wield:melee' }] }, note: 'после безоружного удара в действии Атака, держа рукопашное оружие кэнсэя; пока оно в руке и вы дееспособны' }],
        },
        {
            id: 'kenseis-shot', n: 'Выстрел кэнсэя', en: "Kensei's Shot",
            acts: [{
                    id: 'kenseis-shot', n: 'Выстрел кэнсэя', cost: 'bonus', if: 'turn:own',
                    eff: { id: 'kenseis-shot', dur: '1 round', end: 'turn-end', acts: [{ id: 'kenseis-shot-hit', n: 'Выстрел кэнсэя: попадание', cost: 'free', if: 'atk:ranged & atk:weapon & item:kensei', when: 'my-hit', dmg: [{ d: '1d4', t: 'weapon' }], note: 'дальнобойная атака оружием кэнсэя' }] },
                }],
        },
        {
            id: 'one-with-the-blade', n: 'Единство с клинком', en: 'One with the Blade',
            acts: [{ id: 'deft-strike', n: 'Ловкий удар', cost: 'free', when: 'my-hit', if: 'turn:own & atk:weapon & item:kensei', pay: ki(1), use: { n: 1, on: 'turn' }, dmg: [{ d: `1d(${MA})`, t: 'weapon' }], note: 'попадание оружием кэнсэя' }],
            note: 'атаки оружием кэнсэя считаются магическими (против сопротивления и иммунитета к немагическим)',
        },
        {
            id: 'sharpen-the-blade', n: 'Заострённый клинок', en: 'Sharpen the Blade',
            acts: [{ id: 'sharpen-the-blade', n: 'Заострённый клинок', cost: 'bonus', pay: kiN(1, 3), eff: { id: 'sharpen-the-blade', dur: '1 min', weapon: { not: 'bonus', mine: 'monk.weapon' }, mods: [{ k: 'atk.weapon', v: 'n' }, { k: 'dmg.weapon', v: 'n' }] }, note: 'одно оружие кэнсэя: столько к атаке и урону, сколько потрачено ци; не на волшебное оружие с бонусом' }],
        },
        {
            id: 'unerring-accuracy', n: 'Безошибочная точность', en: 'Unerring Accuracy',
            acts: [{ id: 'unerring-accuracy', n: 'Безошибочная точность', cost: 'free', when: 'miss', if: 'turn:own & atk:weapon & !atk:unarmed & item:monk', use: { n: 1, on: 'turn' }, hook: 'reroll-fail', note: 'перебросить промах атакой оружием монаха' }],
        },
    ],
};
const SUN_BOLT = { atk: 'ranged-spell', range: 30, hit: 'pb + mod.dex', dmg: [{ d: `1d(${MA}) + mod.dex`, t: 'rad' }] };
export const sunSoul = {
    id: 'way-of-the-sun-soul', n: 'Путь солнечной души', en: 'Way of the Sun Soul', book: 'xge', page: 35, cls: MONK,
    levels: { 3: ['radiant-sun-bolt'], 6: ['searing-arc-strike'], 11: ['searing-sunburst'], 17: ['sun-shield'] },
    feats: [
        {
            id: 'radiant-sun-bolt', n: 'Луч сияющего солнца', en: 'Radiant Sun Bolt',
            acts: [
                { id: 'radiant-sun-bolt', n: 'Луч сияющего солнца', cost: 'action', ...SUN_BOLT, note: 'одна из атак действия Атака' },
                { id: 'radiant-sun-bolt-bonus', n: 'Два луча сияющего солнца', cost: 'bonus', afterAct: 'attack', if: 'turn:own', follows: 'radiant-sun-bolt', pay: ki(1), rep: 2, ...SUN_BOLT, note: 'если в этот ход действием Атака уже был луч' },
            ],
        },
        {
            id: 'searing-arc-strike', n: 'Удар пылающей дуги', en: 'Searing Arc Strike',
            acts: [{ id: 'searing-arc-strike', n: 'Удар пылающей дуги', cost: 'bonus', afterAct: 'attack', if: 'turn:own', pay: kiN(2, 'clvl / 2'), spell: 'burning-hands', ab: 'wis', slot: 'n - 1', note: 'сразу после действия Атака; каждое ци сверх 2 — круг на 1 выше' }],
        },
        {
            id: 'searing-sunburst', n: 'Пылающий солнечный взрыв', en: 'Searing Sunburst',
            acts: [{ id: 'searing-sunburst', n: 'Пылающий солнечный взрыв', cost: 'action', range: 150, area: { shape: 'sphere', size: 20 }, pay: [{ res: 'ki', n: 'n', min: 0, max: 3 }], save: { ab: 'con', dc: KI_DC }, dmg: [{ d: '(2 * n + 2)d6', t: 'rad' }], note: 'успех — урона нет; за непрозрачным полным укрытием спасбросок не нужен' }],
        },
        {
            id: 'sun-shield', n: 'Солнечный щит', en: 'Sun Shield',
            acts: [{ id: 'sun-shield', n: 'Солнечный щит', cost: 'reaction', when: 'hit-melee', dmg: [{ d: '5 + mod.wis', t: 'rad' }], note: 'пока горит ваш свет (яркий 30 футов, тусклый ещё 30; бонусным действием погасить или зажечь)' }],
        },
    ],
};
export const mercy = {
    id: 'way-of-mercy', n: 'Путь милосердия', en: 'Way of Mercy', book: 'tce', page: 49, cls: MONK,
    levels: { 3: ['implements-of-mercy', 'hand-of-harm', 'hand-of-healing'], 6: ['physicians-touch'], 11: ['flurry-of-healing-and-harm'], 17: ['hand-of-ultimate-mercy'] },
    feats: [
        { id: 'implements-of-mercy', n: 'Орудия милосердия', en: 'Implements of Mercy', mods: [{ k: 'skill.prof.insight' }, { k: 'skill.prof.medicine' }, { k: 'prof.tool.herbalism-kit' }] },
        {
            id: 'hand-of-harm', n: 'Повреждающая рука', en: 'Hand of Harm',
            acts: [{ id: 'hand-of-harm', n: 'Повреждающая рука', cost: 'free', if: 'atk:unarmed', when: 'my-hit', pay: ki(1), within: { by: 'flurry-of-blows', at: 11 }, use: { n: 1, on: 'each-turn' }, dmg: [{ d: `1d(${MA}) + mod.wis`, t: 'necro' }], note: 'попадание безоружным ударом; с 6 уровня цель ещё и отравлена до конца вашего следующего хода; с 11 уровня к удару Шквала — без ци' }],
        },
        {
            id: 'hand-of-healing', n: 'Исцеляющая рука', en: 'Hand of Healing',
            acts: [{ id: 'hand-of-healing', n: 'Исцеляющая рука', cost: 'action', range: 'touch', tgt: { n: 1, self: true }, pay: ki(1), within: { by: 'flurry-of-blows', take: 'step(clvl, 3:1, 11:5)' }, heal: `1d(${MA}) + mod.wis`, note: 'в Шквале ударов — вместо одного удара и без ци (с 11 уровня вместо любого из них)' }],
            note: 'в Шквале ударов один из ударов можно заменить Исцеляющей рукой без траты ци (с 11 уровня — оба)',
        },
        {
            id: 'physicians-touch', n: 'Прикосновение целителя', en: "Physician's Touch", lifts: ['hand-of-harm', 'hand-of-healing'],
            acts: [{ id: 'physicians-touch', n: 'Прикосновение целителя', cost: 'free', if: 'did:hand-of-healing', range: 'touch', tgt: { n: 1, self: true }, cure: ['disease', 'blinded', 'deafened', 'paralyzed', 'poisoned', 'stunned'], cureOne: true, note: 'вместе с Исцеляющей рукой, тому же существу: одна болезнь или одно состояние из названных' }],
            note: 'Исцеляющая рука снимает одну болезнь или одно состояние: ослеплён, оглох, парализован, отравлен, ошеломлён; Повреждающая рука отравляет цель до конца вашего следующего хода (без спасброска)',
        },
        { id: 'flurry-of-healing-and-harm', n: 'Шквал исцеления и повреждения', en: 'Flurry of Healing and Harm', lifts: ['hand-of-harm', 'hand-of-healing'], note: 'в Шквале ударов каждый удар можно заменить Исцеляющей рукой без ци; Повреждающая рука с ударом Шквала — без ци (всё так же раз в ход)' },
        {
            id: 'hand-of-ultimate-mercy', n: 'Рука абсолютного милосердия', en: 'Hand of Ultimate Mercy',
            acts: [{ id: 'hand-of-ultimate-mercy', n: 'Рука абсолютного милосердия', cost: 'action', range: 'touch', tgt: { n: 1, self: false }, pay: ki(5), use: { n: 1, on: 'long' }, heal: '4d10 + mod.wis', note: 'существо умерло не больше 24 часов назад и оживает с этими хитами' }],
        },
    ],
};
const ARMS_MODS = [
    { k: 'unarmed.ab.wis' }, { k: 'unarmed.type.force' }, { k: 'unarmed.reach', v: 5, if: 'turn:own' },
    { k: 'check.str', v: 'max(0, mod.wis - mod.str)' }, { k: 'save.str', v: 'max(0, mod.wis - mod.str)' },
];
const VISAGE_MODS = [{ k: 'sense.darkvision', v: 120 }, { k: 'adv.skill-insight' }, { k: 'adv.skill-intimidation' }];
const ARMS_ON = 'act:arms-of-the-astral-self|awakened-astral-self';
const BODY_ON = 'act:arms-of-the-astral-self|awakened-astral-self & act:visage-of-the-astral-self|awakened-astral-self';
export const astralSelf = {
    id: 'way-of-the-astral-self', n: 'Путь астрального тела', en: 'Way of the Astral Self', book: 'tce', page: 50, cls: MONK,
    levels: { 3: ['arms-of-the-astral-self'], 6: ['visage-of-the-astral-self'], 11: ['body-of-the-astral-self'], 17: ['awakened-astral-self'] },
    feats: [
        {
            id: 'arms-of-the-astral-self', n: 'Руки астрального тела', en: 'Arms of the Astral Self',
            acts: [{
                    id: 'arms-of-the-astral-self', n: 'Руки астрального тела', cost: 'bonus', joins: ['visage-of-the-astral-self'], pay: ki(1), range: 'self', area: { shape: 'emanation', size: 10 },
                    save: { ab: 'dex', dc: KI_DC }, dmg: [{ d: `2d(${MA})`, t: 'force' }],
                    eff: { id: 'arms-of-the-astral-self', dur: '10 min', end: 'incapacitated', mods: ARMS_MODS },
                    note: 'существа на выбор; пока руки есть: проверки и спасброски Силы — Мудростью, удары руками — досягаемость +5 футов в свой ход и урон силовым полем; исчезают, если вы недееспособны',
                }],
        },
        {
            id: 'visage-of-the-astral-self', n: 'Лик астрального тела', en: 'Visage of the Astral Self',
            acts: [{ id: 'visage-of-the-astral-self', n: 'Лик астрального тела', cost: 'bonus', joins: ['arms-of-the-astral-self'], pay: ki(1), eff: { id: 'visage-of-the-astral-self', dur: '10 min', end: 'incapacitated', mods: VISAGE_MODS }, note: 'можно тем же бонусным действием, что и руки; темнота и магическая; голос — одному существу в 60 футах или всем в 600' }],
        },
        {
            id: 'body-of-the-astral-self', n: 'Торс астрального тела', en: 'Body of the Astral Self',
            acts: [
                { id: 'deflect-energy', n: 'Отражение энергии', cost: 'reaction', when: 'damage', if: `${BODY_ON} & type:acid|cold|fire|force|elec|snd`, roll: 'max(1, 1d10 + mod.wis)', less: 'roll', note: 'урон кислотой, холодом, огнём, силовым полем, электричеством или звуком меньше на выпавшее' },
                { id: 'empowered-arms', n: 'Усиленные руки', cost: 'free', when: 'my-hit', if: `turn:own & atk:unarmed & ${BODY_ON}`, use: { n: 1, on: 'turn' }, dmg: [{ d: `1d(${MA})`, t: 'force' }], note: 'попадание руками астрального «я»' },
            ],
        },
        {
            id: 'awakened-astral-self', n: 'Пробуждение астрального тела', en: 'Awakened Astral Self',
            acts: [{
                    id: 'awakened-astral-self', n: 'Пробуждение астрального тела', cost: 'bonus', pay: ki(5),
                    eff: { id: 'awakened-astral-self', dur: '10 min', end: 'incapacitated', over: ['arms-of-the-astral-self', 'visage-of-the-astral-self'], mods: [...ARMS_MODS, ...VISAGE_MODS, { k: 'ac', v: 2 }],
                        acts: [{ id: 'astral-barrage', n: 'Астральный натиск', cost: 'free', if: 'turn:own', afterAct: 'attack-unarmed', use: { n: 1, on: 'turn' }, grant: { n: 1, only: 'unarmed' }, note: 'третья атака в действии «Атака», если все три — астральными руками' }] },
                    note: 'руки, лик и тело вместе; действием Атака — три атаки руками вместо двух; кончается, если вы недееспособны',
                }],
        },
    ],
    note: `Руки работают и при пробуждении: условие ${ARMS_ON}`,
};
const BREATH = { area: { shape: 'cone', size: 20 }, save: { ab: 'dex', dc: KI_DC, half: true }, dmg: [{ d: `(step(clvl, 3:2, 11:3))d(${MA})`, t: DRAGON_TYPES }] };
export const ascendantDragon = {
    id: 'way-of-the-ascendant-dragon', n: 'Путь восходящего дракона', en: 'Way of the Ascendant Dragon', book: 'ftd', page: 13, cls: MONK,
    levels: { 3: ['breath-of-the-dragon', 'draconic-disciple'], 6: ['wings-unfurled'], 11: ['aspect-of-the-wyrm'], 17: ['ascendant-aspect'] },
    feats: [
        {
            id: 'breath-of-the-dragon', n: 'Дыхание дракона', en: 'Breath of the Dragon',
            acts: [{ id: 'breath-of-the-dragon', n: 'Дыхание дракона', cost: 'action', instead: 'attack', if: 'turn:own', use: { n: 'pb', on: 'long' }, payAlt: ki(2), ...BREATH, note: 'вместо одной атаки действия Атака; конус 20 футов или линия 30 футов шириной 5 (на выбор); вид урона на выбор' }],
        },
        {
            id: 'draconic-disciple', n: 'Ученик дракона', en: 'Draconic Disciple',
            acts: [
                { id: 'draconic-strike', n: 'Драконий удар', cost: 'free', tgt: { self: 'only' }, eff: { id: 'draconic-strike', dur: 'disp', pick: DRAGON_TYPES.map((t) => ({ id: t, n: DRAGON_WORDS[t], mods: [{ k: `unarmed.type.${t}` }] })) }, note: 'урон ваших безоружных ударов становится этого вида, пока не смените или не снимете' },
                { id: 'draconic-presence', n: 'Драконье присутствие', hook: 'reroll-fail', cost: 'reaction', when: 'fail-check', kinds: ['intimidation', 'persuasion'], ifOk: true, use: { n: 1, on: 'long' }, note: 'только Запугивание или Убеждение; использование тратится, только если провал стал успехом' },
            ],
            choose: [{ id: 'tongue-of-dragons', n: 'Язык драконов', from: { langs: 'any' }, count: 1 }],
            note: 'Драконий удар: урон безоружным ударом можно сменить на кислоту, холод, огонь, электричество или яд',
        },
        {
            id: 'wings-unfurled', n: 'Расправленные крылья', en: 'Wings Unfurled',
            acts: [{ id: 'wings-unfurled', n: 'Расправленные крылья', cost: 'free', if: 'turn:own & act:step-of-the-wind-dash|step-of-the-wind-disengage', use: { n: 'pb', on: 'long' }, eff: { id: 'wings-unfurled', dur: '1 round', end: 'turn-end', mods: [{ k: 'speed.fly', v: 'speed.walk' }] }, note: 'вместе с Поступью ветра' }],
        },
        {
            id: 'aspect-of-the-wyrm', n: 'Аспект вирма', en: 'Aspect of the Wyrm',
            res: [{ id: 'aspect-of-the-wyrm', n: 'Аспект вирма', max: 1, on: 'long' }],
            acts: [
                {
                    id: 'aspect-of-the-wyrm-fear', n: 'Аспект вирма: ужасающее присутствие', cost: 'bonus', pay: [{ res: 'aspect-of-the-wyrm' }], payAlt: ki(3), range: 'self', area: { shape: 'emanation', size: 10 },
                    tgt: { n: 1 }, save: { ab: 'wis', dc: KI_DC }, cond: [{ id: 'frightened', dur: '1 min' }],
                    eff: { id: 'aspect-of-the-wyrm-fear', dur: '1 min', acts: [{ id: 'wyrm-frighten', n: 'Напугать в ауре', cost: 'bonus', range: 10, tgt: { n: 1 }, save: { ab: 'wis', dc: KI_DC }, cond: [{ id: 'frightened', dur: '1 min' }], note: 'испуганный повторяет спасбросок в конце каждого своего хода' }] },
                    note: 'сразу пугает одно существо в ауре, дальше — по одному бонусным действием в свой ход; испуганный повторяет спасбросок в конце каждого своего хода',
                },
                {
                    id: 'aspect-of-the-wyrm-resist', n: 'Аспект вирма: сопротивление', cost: 'bonus', pay: [{ res: 'aspect-of-the-wyrm' }], payAlt: ki(3), range: 'self', area: { shape: 'emanation', size: 10 },
                    eff: {
                        id: 'aspect-of-the-wyrm-resist', dur: '1 min', ask: 'какой вид урона?',
                        pick: [['acid', 'Кислота'], ['cold', 'Холод'], ['fire', 'Огонь'], ['elec', 'Электричество'], ['poi', 'Яд']].map(([id, n]) => ({ id, n, mods: [{ k: `res.${id}` }] })),
                    },
                    note: 'выбрать вид урона: кислота, холод, огонь, электричество или яд; сопротивление ему у вас и союзников в ауре',
                },
            ],
            note: 'обе ауры — одно умение: раз до продолжительного отдыха на обе вместе',
        },
        {
            id: 'ascendant-aspect', n: 'Аспект восхождения', en: 'Ascendant Aspect', lifts: ['breath-of-the-dragon', 'aspect-of-the-wyrm'],
            mods: [{ k: 'sense.blindsight', v: 10 }],
            acts: [
                {
                    id: 'augment-breath', n: 'Усиленное дыхание', cost: 'action', instead: 'attack', if: 'turn:own', pay: [{ res: 'breath-of-the-dragon', n: 1 }, { res: 'ki', n: 1 }], payAlt: ki(3),
                    area: { shape: 'cone', size: 60 }, save: { ab: 'dex', dc: KI_DC, half: true }, dmg: [{ d: `4d(${MA})`, t: DRAGON_TYPES }],
                    note: 'Дыхание дракона с доплатой 1 ци: конус 60 футов или линия 90 футов шириной 5',
                },
                { id: 'explosive-fury', n: 'Взрывная ярость', cost: 'free', if: 'turn:own & act:aspect-of-the-wyrm-fear|aspect-of-the-wyrm-resist', turnOnce: 'explosive-fury', save: { ab: 'dex', dc: KI_DC }, dmg: [{ d: '3d10', t: DRAGON_TYPES }], note: 'только когда создаёте ауру Аспекта вирма: видимые существа в ней на выбор; при успехе урона нет' },
            ],
        },
    ],
};
export const traditionsOther = [longDeath, drunkenMaster, kensei, sunSoul, mercy, astralSelf, ascendantDragon];
