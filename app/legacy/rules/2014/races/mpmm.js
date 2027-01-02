// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/races/mpmm.js
import { abPick, spellPick } from '../feats/parts.js';
import { dark, resist, skills, sp, noMat, noComp, saying, wings, castBy, alsoSlots, feyKin, strongBuild, claws6, dreamTool, dreamSkill, modernRace, pickSkills, PB_DAY, } from './parts.js';
import { halfOrc, elf } from './phb.js';
import { goblin, lizardfolk, tabaxi, triton, firbolg, kenku } from './vgm.js';
import { genasi, minotaur, centaur, satyr } from './ggr.js';
import { tortle } from './other.js';
const Y = ' (2022)';
const same = (r, id) => {
    var _a, _b;
    const f = ((_a = r.feats) === null || _a === void 0 ? void 0 : _a.find((x) => x.id === id)) || ((_b = r.subs) === null || _b === void 0 ? void 0 : _b.flatMap((s) => s.feats || []).find((x) => x.id === id));
    if (!f)
        throw new Error(`нет особенности ${id}`);
    return f;
};
const PB = PB_DAY;
const DAY = { n: 1, on: 'long' };
const SELF = { self: 'only' };
const spellWard = (id) => ({ id, n: 'Сопротивление магии', en: 'Magic Resistance', mods: [{ k: 'adv.save', if: 'vs:spell' }], note: 'преимущество на спасброски от заклинаний' });
const race = (old, n, en, page, x) => modernRace('mpmm', `${old}-2022`, `${old}-22`, n + Y, en, page, { kin: [old], ...x });
const gleam = (id, n, t) => {
    const note = 'раз в свой ход, одной цели атаки или заклинания: ещё столько урона, каков бонус мастерства';
    return [
        { id: `${id}-hit`, n: `${n}: урон`, cost: 'free', when: 'my-hit', if: 'turn:own', turnOnce: `${id}-dmg`, dmg: [{ d: 'pb', t }], note },
        { id: `${id}-spell`, n: `${n}: урон заклинанию`, cost: 'free', when: 'cast-dmg', if: 'turn:own', turnOnce: `${id}-dmg`, hook: 'extra-dmg', dmg: [{ d: 'pb', t }], note },
    ];
};
const aasimar22 = race('aasimar', 'Аасимар', 'Aasimar', 7, {
    sizes: true,
    feats: [
        dark('aasimar-22'),
        resist('celestial-resistance', 'Небесное сопротивление', 'Celestial Resistance', ['necro', 'rad']),
        { id: 'healing-hands-2022', n: 'Исцеляющие руки', en: 'Healing Hands', acts: [{ id: 'healing-hands-2022', cost: 'action', range: 'touch', use: DAY, tgt: { n: 1, self: true }, heal: '(pb)d4', note: 'касание: столько к4 хитов, каков бонус мастерства' }] },
        { id: 'light-bearer', n: 'Несущий свет', en: 'Light Bearer', spells: [sp('light', 'cha')] },
    ],
    choose: [{
            id: 'celestial-revelation', n: 'Небесное откровение', count: { 3: 1 },
            from: { opts: [
                    {
                        id: 'necrotic-shroud-2022', n: 'Саван смерти', en: 'Necrotic Shroud',
                        acts: [{
                                id: 'necrotic-shroud-2022', cost: 'bonus', use: DAY, range: 'self', area: { shape: 'emanation', size: 10 },
                                save: { ab: 'cha', dc: '8 + pb + mod.cha' }, cond: [{ id: 'frightened', dur: 'next-turn-end' }],
                                eff: { id: 'necrotic-shroud-2022', dur: '1 min', quit: 'bonus', acts: gleam('necrotic-shroud-2022', 'Саван смерти', 'necro') },
                                note: 'все в 10 футах, кроме союзников, кто вас видит: провал — испуганы вами до конца вашего следующего хода; минуту раз в свой ход ещё урон некротической энергией',
                            }],
                    },
                    {
                        id: 'radiant-consumption-2022', n: 'Испускание сияния', en: 'Radiant Consumption',
                        acts: [{
                                id: 'radiant-consumption-2022', cost: 'bonus', use: DAY, tgt: SELF,
                                eff: {
                                    id: 'radiant-consumption-2022', dur: '1 min', quit: 'bonus',
                                    acts: [
                                        ...gleam('radiant-consumption-2022', 'Испускание сияния', 'rad'),
                                        { id: 'radiant-consumption-2022-burn', n: 'Испускание сияния: конец хода', cost: 'free', when: 'turn-end', turnOnce: 'radiant-consumption-2022-burn', area: { shape: 'emanation', size: 10 }, dmg: [{ d: 'pb', t: 'rad' }], note: 'в конце каждого вашего хода: каждое существо в 10 футах от вас, без спасброска; вам самим не вредит' },
                                    ],
                                },
                                note: 'минуту: яркий свет 10 футов и тусклый ещё 10, в конце вашего хода урон излучением всем в 10 футах, раз в свой ход ещё урон излучением одной цели',
                            }],
                    },
                    {
                        id: 'radiant-soul-2022', n: 'Сияющая душа', en: 'Radiant Soul',
                        acts: [{
                                id: 'radiant-soul-2022', cost: 'bonus', use: DAY, tgt: SELF,
                                eff: { id: 'radiant-soul-2022', dur: '1 min', quit: 'bonus', mods: [{ k: 'speed.fly', v: 'speed.walk' }], acts: gleam('radiant-soul-2022', 'Сияющая душа', 'rad') },
                                note: 'минуту: летаете со скоростью ходьбы, раз в свой ход ещё урон излучением одной цели',
                            }],
                    },
                ] },
        }],
});
const bugbear22 = race('bugbear', 'Багбир', 'Bugbear', 8, {
    feats: [
        dark('bugbear-22'), feyKin('bugbear-22'),
        { id: 'long-limbed', n: 'Длинные конечности', en: 'Long-Limbed', mods: [{ k: 'reach', v: 5, if: 'turn:own' }], note: 'рукопашные атаки в ваш ход: досягаемость больше на 5 футов' },
        strongBuild('bugbear-22'),
        { ...skills('sneaky-2022', 'Скрытность', 'Sneaky', ['stealth']), note: 'проходите и останавливаетесь там, где поместится Маленькое существо, не протискиваясь' },
        {
            id: 'surprise-attack-2022', n: 'Внезапное нападение', en: 'Surprise Attack',
            acts: [{ id: 'surprise-attack-2022', cost: 'free', when: 'my-hit', if: 'target:not-acted', dmg: [{ d: '2d6', t: 'weapon' }], note: 'попали броском атаки по тому, кто ещё не сделал ход в этом бою: ещё 2к6 урона' }],
        },
    ],
});
const goblin22 = race('goblin', 'Гоблин', 'Goblin', 20, {
    small: true,
    feats: [
        dark('goblin-22'), feyKin('goblin-22'),
        {
            id: 'fury-of-the-small-2022', n: 'Разъярённая мелкота', en: 'Fury of the Small',
            acts: [
                { id: 'fury-of-the-small-2022', cost: 'free', when: 'my-hit', if: 'target:bigger', use: PB, turnOnce: 'fury-of-the-small-2022', dmg: [{ d: 'pb', t: 'weapon' }], note: 'урон атакой существу крупнее вас: ещё столько, каков бонус мастерства; не больше раза за ход' },
                { id: 'fury-of-the-small-2022-spell', n: 'Разъярённая мелкота: заклинанию', cost: 'free', when: 'cast-dmg', if: 'target:bigger', pay: [{ res: 'fury-of-the-small-2022' }], turnOnce: 'fury-of-the-small-2022', hook: 'extra-dmg', dmg: [{ d: 'pb', t: 'weapon' }], note: 'урон заклинанием существу крупнее вас: ещё столько, каков бонус мастерства; не больше раза за ход' },
            ],
        },
        same(goblin, 'nimble-escape'),
    ],
});
const HELP = 'действие Помощь бонусным действием';
const hobgoblin22 = race('hobgoblin', 'Хобгоблин', 'Hobgoblin', 23, {
    feats: [
        dark('hobgoblin-22'), feyKin('hobgoblin-22'),
        {
            id: 'fey-gift', n: 'Дар фей', en: 'Fey Gift',
            acts: [
                { id: 'fey-gift', n: 'Дар фей: Помощь', cost: 'bonus', help: true, use: PB, note: `${HELP}; с 3 уровня вместе с ней берите одно из трёх: Гостеприимство, Путь или Злость` },
                { id: 'fey-gift-hospitality', n: 'Дар фей: Гостеприимство', cost: 'bonus', at: 3, pay: [{ res: 'fey-gift' }], tgt: SELF, thp: '1d6 + pb', note: `${HELP}: вы и тот, кому помогаете, получаете столько временных хитов` },
                { id: 'fey-gift-passage', n: 'Дар фей: Путь', cost: 'bonus', at: 3, pay: [{ res: 'fey-gift' }], tgt: SELF, eff: { id: 'fey-gift-passage', dur: '1 round', mods: [{ k: 'speed.walk.add', v: 10 }] }, note: `${HELP}: у вас и у того, кому помогаете, скорость ходьбы +10 футов до начала вашего следующего хода` },
                { id: 'fey-gift-spite', n: 'Дар фей: Злость', cost: 'bonus', at: 3, pay: [{ res: 'fey-gift' }], note: `${HELP}: до начала вашего следующего хода первая цель, по которой попадёт тот, кому помогаете, бросает свою следующую атаку в ближайшую минуту с помехой` },
            ],
        },
        {
            id: 'fortune-from-the-many', n: 'Удача от многих', en: 'Fortune from the Many',
            acts: [{ id: 'fortune-from-the-many', cost: 'free', when: ['miss', 'fail-check', 'fail-save'], use: PB, hook: 'add-to-roll', roll: 'n', upTo: { n: 3, ask: 'Сколько союзников видите в 30 футах?' }, note: 'промахнулись, провалили проверку или спасбросок: к броску прибавляется число видимых союзников в 30 футах, не больше +3' }],
        },
    ],
});
export const trance = (p) => ({
    id: `${p}-trance`, n: 'Транс', en: 'Trance', mods: [{ k: 'immune.sleep-magic' }, { k: 'rest.long.h', v: 4 }],
    acts: [dreamTool(`${p}-trance`, 'Транс: память эльфов', 2)],
    note: 'сон не нужен, магия не усыпляет; продолжительный отдых занимает 4 часа; после транса два владения оружием или инструментами до конца следующего продолжительного отдыха',
});
const keenSenses = same(elf, 'keen-senses');
const FEY_DC = '8 + pb + mod.$eladrin-22-ab.ab';
const seasonAct = (way, n, x) => ({ id: `fey-step-2022-${way}`, n: `Фейский шаг: ${n}`, cost: 'free', if: 'did:fey-step-2022', at: 3, way, ...x });
const eladrin22 = race('eladrin', 'Эладрин', 'Eladrin', 13, {
    kin: ['elf'],
    feats: [
        dark('eladrin-22'), feyKin('eladrin-22'),
        {
            id: 'fey-step-2022', n: 'Фейский шаг', en: 'Fey Step',
            choose: [abPick('eladrin-22-ab')],
            acts: [
                { id: 'fey-step-2022', cost: 'bonus', use: PB, range: 30, tgt: SELF, note: 'телепортироваться в свободное место, которое вы видите; с 3 уровня добавляется действие времени года' },
                {
                    id: 'eladrin-season-2022', n: 'Время года', cost: 'free', use: DAY, tgt: SELF,
                    eff: {
                        id: 'eladrin-season-2022', dur: 'disp', ask: 'какое время года?',
                        pick: [{ id: 'autumn', n: 'Осень' }, { id: 'winter', n: 'Зима' }, { id: 'spring', n: 'Весна' }, { id: 'summer', n: 'Лето' }],
                        acts: [
                            seasonAct('autumn', 'осень', { range: 10, save: { ab: 'wis', dc: FEY_DC }, cond: [{ id: 'charmed', dur: '1 min' }], note: 'сразу после Фейского шага, до двух видимых существ в 10 футах: провал — очарованы вами на минуту или пока вы или ваши спутники не нанесёте им урон' }),
                            seasonAct('winter', 'зима', { range: 5, save: { ab: 'wis', dc: FEY_DC }, cond: [{ id: 'frightened', dur: 'next-turn-end' }], note: 'вместе с Фейским шагом, одно видимое существо в 5 футах от места, откуда вы уходите: провал — испугано вами до конца вашего следующего хода' }),
                            seasonAct('spring', 'весна', { range: 5, note: 'вместе с Фейским шагом коснитесь согласного существа в 5 футах: вместо вас перемещается оно, в видимое вами свободное место в 30 футах' }),
                            seasonAct('summer', 'лето', { range: 5, dmg: [{ d: 'pb', t: 'fire' }], note: 'сразу после Фейского шага: каждое выбранное вами видимое существо в 5 футах, без спасброска' }),
                        ],
                    },
                    note: 'выберите время года; сменить его можно после каждого продолжительного отдыха; с 3 уровня оно меняет Фейский шаг',
                },
            ],
        },
        keenSenses, trance('eladrin-22'),
    ],
});
const seaElf22 = race('sea-elf', 'Морской эльф', 'Sea Elf', 30, {
    kin: ['elf'], speed: { walk: 30, swim: 30 },
    feats: [
        { id: 'child-of-the-sea-2022', n: 'Дитя морей', en: 'Child of the Sea', mods: [{ k: 'breathe.water' }, { k: 'res.cold' }], note: 'дышите воздухом и водой, сопротивление холоду' },
        dark('sea-elf-22'), feyKin('sea-elf-22'), { id: 'friend-of-the-sea-2022', n: 'Друг моря', en: 'Friend of the Sea', note: 'простые мысли можно передавать любому зверю со скоростью плавания; он понимает ваши слова, но дара понимать его у вас нет' }, keenSenses, trance('sea-elf-22'),
    ],
});
const shadarKai22 = race('shadar-kai', 'Шадар-кай', 'Shadar-kai', 31, {
    kin: ['elf'],
    feats: [
        {
            id: 'blessing-of-the-raven-queen-2022', n: 'Благословение Королевы воронов', en: 'Blessing of the Raven Queen',
            acts: [{
                    id: 'blessing-of-the-raven-queen-2022', cost: 'bonus', use: PB, range: 30, tgt: SELF,
                    eff: { id: 'blessing-of-the-raven-queen-2022', dur: '1 round', mods: [{ k: 'res.all', at: 3 }] },
                    note: 'телепортироваться в свободное место, которое вы видите; с 3 уровня до начала вашего следующего хода вы призрачны и сопротивляетесь всему урону',
                }],
        },
        dark('shadar-kai-22'), feyKin('shadar-kai-22'), keenSenses, same(elf, 'necrotic-resistance'), trance('shadar-kai-22'),
    ],
});
const duergar22 = race('duergar', 'Дуэргар', 'Duergar', 12, {
    kin: ['dwarf'],
    feats: [
        dark('duergar-22', 120),
        {
            id: 'duergar-magic-2022', n: 'Дуэргарская магия', en: 'Duergar Magic',
            ...castBy('duergar-22-ab', (a) => [noMat({ ...alsoSlots('enlarge-reduce', a, 3), self: true }), noMat({ ...alsoSlots('invisibility', a, 5), self: true })]),
            note: 'только на себя и без материальных компонентов: «Увеличение/уменьшение» с 3 уровня, «Невидимость» с 5',
        },
        { id: 'dwarven-resilience-2022', n: 'Дварфийская устойчивость', en: 'Dwarven Resilience', mods: [{ k: 'adv.save', if: 'vs:poison' }, { k: 'res.poi' }] },
        { id: 'psionic-fortitude', n: 'Псионическая стойкость', en: 'Psionic Fortitude', mods: [{ k: 'adv.save', if: 'vs:charmed' }, { k: 'adv.save', if: 'vs:stunned' }] },
    ],
});
const deepGnome22 = race('deep-gnome', 'Глубинный гном', 'Deep Gnome', 11, {
    kin: ['gnome', 'deep-gnome'], small: true,
    feats: [
        dark('deep-gnome-22', 120),
        {
            id: 'gift-of-the-svirfneblin', n: 'Дар свирфнеблинов', en: 'Gift of the Svirfneblin',
            ...castBy('deep-gnome-22-ab', (a) => [alsoSlots('disguise-self', a, 3), noMat(alsoSlots('nondetection', a, 5))]),
            note: '«Маскировка» с 3 уровня, «Необнаружимость» с 5 (без материальных компонентов)',
        },
        { id: 'gnomish-magic-resistance', n: 'Гномье сопротивление магии', en: 'Gnomish Magic Resistance', mods: ['int', 'wis', 'cha'].map((a) => ({ k: `adv.save-${a}`, if: 'vs:spell' })) },
        {
            id: 'svirfneblin-camouflage', n: 'Маскировка свирфнеблинов', en: 'Svirfneblin Camouflage',
            acts: [{ id: 'svirfneblin-camouflage', cost: 'free', use: PB, tgt: SELF, eff: { id: 'svirfneblin-camouflage', dur: '1 round', once: true, mods: [{ k: 'adv.skill-stealth' }] }, note: 'до проверки: следующая проверка Ловкости (Скрытность) с преимуществом' }],
        },
    ],
});
const genasi22 = {
    ...race('genasi', 'Дженази', 'Genasi', 16, { sizes: true, feats: [dark('genasi-22')] }),
    subs: [
        {
            id: 'air', n: 'Дженази воздуха', en: 'Air Genasi', speed: { walk: 35 },
            feats: [
                same(genasi, 'unending-breath'),
                resist('lightning-resistance', 'Сопротивление электричеству', 'Lightning Resistance', 'elec'),
                { id: 'mingle-with-the-wind-2022', n: 'Общение с ветром', en: 'Mingle with the Wind',
                    ...castBy('air-genasi-22-ab', (a) => [sp('shocking-grasp', a), noMat(alsoSlots('feather-fall', a, 3)), noMat(alsoSlots('levitate', a, 5))]),
                    note: 'заговор «Электрошок»; «Падение пёрышком» с 3 уровня и «Левитация» с 5, обе без материальных компонентов' },
            ],
        },
        {
            id: 'earth', n: 'Дженази земли', en: 'Earth Genasi',
            feats: [
                { id: 'earth-walk-2022', n: 'Хождение по земле', en: 'Earth Walk', note: 'по земле или полу труднопроходимая местность вас не замедляет, если вы идёте' },
                { id: 'merge-with-stone-2022', n: 'Слияние с камнем', en: 'Merge with Stone',
                    ...castBy('earth-genasi-22-ab', (a) => [sp('blade-ward', a), noMat(alsoSlots('pass-without-trace', a, 5))]),
                    acts: [{ id: 'merge-with-stone-ward', n: 'Защита от оружия: бонусным', cost: 'bonus', use: PB, tgt: SELF, spell: 'blade-ward', note: 'тот же заговор, но бонусным действием' }],
                    note: 'заговор «Защита от оружия» действием сколько угодно, бонусным действием по бонусу мастерства раз; «Бесследное передвижение» с 5 уровня без материальных компонентов' },
            ],
        },
        {
            id: 'fire', n: 'Дженази огня', en: 'Fire Genasi',
            feats: [
                same(genasi, 'fire-resistance'),
                { id: 'reach-to-the-blaze-2022', n: 'Выброс пламени', en: 'Reach to the Blaze',
                    ...castBy('fire-genasi-22-ab', (a) => [sp('produce-flame', a), alsoSlots('burning-hands', a, 3), noMat(alsoSlots('flame-blade', a, 5))]),
                    note: 'заговор «Сотворение пламени»; «Огненные ладони» с 3 уровня, «Горящий клинок» с 5 (без материальных компонентов)' },
            ],
        },
        {
            id: 'water', n: 'Дженази воды', en: 'Water Genasi', speed: { walk: 30, swim: 30 },
            feats: [
                same(genasi, 'acid-resistance'), same(genasi, 'amphibious'),
                { id: 'call-to-the-wave-2022', n: 'Призыв волны', en: 'Call to the Wave',
                    ...castBy('water-genasi-22-ab', (a) => [sp('acid-splash', a), alsoSlots('create-or-destroy-water', a, 3), noMat(alsoSlots('water-walk', a, 5))]),
                    note: 'заговор «Брызги кислоты»; «Сотворение или уничтожение воды» с 3 уровня, «Хождение по воде» с 5 (без материальных компонентов)' },
            ],
        },
    ],
};
const psychicResilience = resist('psychic-resilience', 'Психическая стойкость', 'Psychic Resilience', 'psy');
const githyanki22 = race('githyanki', 'Гитъянки', 'Githyanki', 18, {
    kin: ['gith'],
    feats: [
        {
            id: 'astral-knowledge', n: 'Астральное знание', en: 'Astral Knowledge',
            acts: [dreamSkill('astral-knowledge-skill', 'Астральное знание: навык'), dreamTool('astral-knowledge-tool', 'Астральное знание: оружие или инструмент')],
            note: 'после продолжительного отдыха: владение одним навыком и одним видом оружия или инструментом до конца следующего продолжительного отдыха',
        },
        {
            id: 'githyanki-psionics-2022', n: 'Псионика гитъянки', en: 'Githyanki Psionics',
            ...castBy('githyanki-22-ab', (a) => [saying(noComp(sp('mage-hand', a)), 'рука невидима'), noComp(alsoSlots('jump', a, 3)), noComp(alsoSlots('misty-step', a, 5))]),
            note: 'без компонентов; «Волшебная рука» невидима; «Прыжок» с 3 уровня, «Туманный шаг» с 5',
        },
        psychicResilience,
    ],
});
const githzerai22 = race('githzerai', 'Гитцераи', 'Githzerai', 19, {
    kin: ['gith'],
    feats: [
        {
            id: 'githzerai-psionics-2022', n: 'Псионика гитцераев', en: 'Githzerai Psionics',
            ...castBy('githzerai-22-ab', (a) => [saying(noComp(sp('mage-hand', a)), 'рука невидима'), noComp(alsoSlots('shield', a, 3)), noComp(alsoSlots('detect-thoughts', a, 5))]),
            note: 'без компонентов; «Волшебная рука» невидима; «Щит» с 3 уровня, «Обнаружение мыслей» с 5',
        },
        { id: 'githzerai-mental-discipline', n: 'Ментальная дисциплина', en: 'Mental Discipline', mods: [{ k: 'adv.save', if: 'vs:charmed' }, { k: 'adv.save', if: 'vs:frightened' }] },
        psychicResilience,
    ],
});
const shift = (k, n, en, note, x) => ({
    id: `${k}-2022`, n, en,
    acts: [{
            id: `${k}-shifting-2022`, n: 'Смена формы', cost: 'bonus', pay: [{ res: 'shifting-2022' }], tgt: SELF, thp: `2 * pb${x.thp ? ` + ${x.thp}` : ''}`,
            eff: { id: `${k}-shifting-2022`, dur: '1 min', quit: 'bonus', ...(x.mods ? { mods: x.mods } : {}), ...(x.acts ? { acts: x.acts } : {}) },
            note: `минуту, прекратить можно бонусным действием; временные хиты: два бонуса мастерства${x.thp ? ' и 1к6' : ''}; ${note}`,
        }],
});
const shifter22 = race('shifter', 'Шифтер', 'Shifter', 32, {
    feats: [
        dark('shifter-22'),
        { id: 'shifting-2022', n: 'Смена формы', en: 'Shifting', res: [{ id: 'shifting-2022', n: 'Смена формы', max: 'pb', on: 'long' }], note: 'бонусным действием на минуту принимаете более звериный облик; что он даёт, решает ваш зверь' },
    ],
    choose: [
        pickSkills('bestial-instincts', 'Звериные инстинкты', ['acrobatics', 'athletics', 'intimidation', 'survival']),
        { id: 'shifter-22-beast', n: 'Ваш зверь', from: { opts: [
                    shift('beasthide', 'Зверошкур', 'Beasthide', '+1 к КД', { mods: [{ k: 'ac', v: 1 }], thp: '1d6' }),
                    shift('longtooth', 'Длиннозуб', 'Longtooth', 'сразу и дальше бонусным действием в каждый свой ход безоружный удар клыками', {
                        acts: [{ id: 'longtooth-fangs-2022', n: 'Удар клыками', cost: 'bonus', first: 'free', atk: 'melee-weapon', hit: 'pb + mod.str', dmg: [{ d: '1d6 + mod.str', t: 'pierce' }], note: 'безоружный удар: первый вместе со сменой формы, потом бонусным действием в свои ходы' }],
                    }),
                    shift('swiftstride', 'Быстроног', 'Swiftstride', 'скорость ходьбы +10 футов', {
                        mods: [{ k: 'speed.walk.add', v: 10 }],
                        acts: [{ id: 'swiftstride-step-2022', n: 'Отскок', cost: 'reaction', when: 'end-turn-near', note: 'существо закончило ход в 5 футах от вас: переместитесь до 10 футов без провоцированных атак' }],
                    }),
                    shift('wildhunt', 'Дикий охотник', 'Wildhunt', 'проверки Мудрости с преимуществом; никто в 30 футах не атакует вас с преимуществом, пока вы дееспособны', { mods: [{ k: 'adv.check-wis' }, { k: 'noadv.attacked', if: '!cond:incapacitated' }] }),
                ] } },
    ],
});
const NATURE = ['animals', 'medicine', 'nature', 'perception', 'stealth', 'survival'];
export const mpmm = [
    race('aarakocra', 'Ааракокра', 'Aarakocra', 5, {
        feats: [
            wings('aarakocra-22-flight', 'speed.walk'),
            claws6('talons-2022', 'Когти', 'Talons', 'slash', 'когтями', 'рубящий'),
            { id: 'wind-caller', n: 'Зов ветра', en: 'Wind Caller', ...castBy('aarakocra-22-ab', (a) => [noMat(alsoSlots('gust-of-wind', a, 3))]), note: '«Порыв ветра» с 3 уровня, без материальных компонентов' },
        ],
    }),
    aasimar22,
    bugbear22,
    race('centaur', 'Кентавр', 'Centaur', 9, {
        type: 'fey', speed: { walk: 40 },
        feats: [
            {
                id: 'charge-2022', n: 'Разбег', en: 'Charge',
                acts: [{ id: 'charge-2022', cost: 'bonus', when: 'my-hit', if: 'turn:own & atk:melee & atk:weapon', atk: 'melee-weapon', hit: 'pb + mod.str', dmg: [{ d: '1d6 + mod.str', t: 'blunt' }], note: 'прошли к цели по прямой хотя бы 30 футов и попали по ней рукопашной атакой оружием: ещё одна атака копытами' }],
            },
            same(centaur, 'equine-build'),
            claws6('hooves-2022', 'Копыта', 'Hooves', 'blunt', 'копытами', 'дробящий'),
        ],
        choose: [pickSkills('natural-affinity', 'Близость к природе', ['animals', 'medicine', 'nature', 'survival'])],
    }),
    race('changeling', 'Чейнджлинг', 'Changeling', 10, {
        type: 'fey', sizes: true,
        feats: [{
                id: 'shapechanger-2022', where: ['talk'], n: 'Перевёртыш', en: 'Shapechanger',
                acts: [{ id: 'shapechanger-2022', cost: 'action', note: 'изменить внешность, голос и рост от Маленького до Среднего или вернуть свой облик; числа и снаряжение не меняются; облик того, кого не видели, не скопировать; держится, пока не вернёте его или не погибнете' }],
            }],
        choose: [pickSkills('changeling-22-instincts', 'Инстинкты чейнджлинга', ['deception', 'insight', 'intimidation', 'performance', 'persuasion'], 2)],
    }),
    deepGnome22,
    duergar22,
    eladrin22,
    race('firbolg', 'Фирболг', 'Firbolg', 15, {
        feats: [
            {
                id: 'firbolg-magic-2022', n: 'Магия фирболгов', en: 'Firbolg Magic',
                ...castBy('firbolg-22-ab', (a) => [alsoSlots('detect-magic', a, 1), alsoSlots('disguise-self', a, 1)]),
                note: '«Маскировка» может сделать вас выше или ниже на 3 фута',
            },
            {
                id: 'hidden-step-2022', n: 'Незримая поступь', en: 'Hidden Step',
                acts: [{
                        id: 'hidden-step-2022', cost: 'bonus', use: PB,
                        eff: { id: 'hidden-step-2022', dur: 'upto 1 round', end: ['attack', 'cast-dmg', 'cast-save'], cond: ['invisible'] },
                        note: 'невидимость до начала вашего следующего хода или пока вы не атакуете, не бросите урон и не заставите кого-то делать спасбросок',
                    }],
            },
            strongBuild('firbolg-22'),
            same(firbolg, 'speech-of-beast-and-leaf'),
        ],
    }),
    genasi22,
    githyanki22,
    githzerai22,
    goblin22,
    race('goliath', 'Голиаф', 'Goliath', 21, {
        feats: [
            { id: 'little-giant', n: 'Маленький великан', en: 'Little Giant', mods: [{ k: 'skill.prof.athletics' }, { k: 'carry.mul', v: 2 }], note: 'владение Атлетикой; груз считаете, будто вы на размер крупнее' },
            { ...resist('mountain-born', 'Рождённый в горах', 'Mountain Born', 'cold'), note: 'привыкли к высоте, даже выше 20 000 футов' },
            {
                id: 'stones-endurance-2022', n: 'Выносливость камня', en: "Stone's Endurance",
                acts: [{ id: 'stones-endurance-2022', cost: 'reaction', when: 'damage', use: PB, roll: '1d12 + mod.con', less: 'roll', note: 'уменьшить полученный урон на выпавшую сумму' }],
            },
        ],
    }),
    hobgoblin22,
    race('kenku', 'Кенку', 'Kenku', 24, {
        sizes: true,
        feats: [
            { ...same(kenku, 'expert-forgery'), id: 'expert-duplication', n: 'Искусное копирование', en: 'Expert Duplication', note: 'точная копия своей или чужой рукописи или поделки: проверки с преимуществом' },
            {
                id: 'kenku-recall', n: 'Память кенку', en: 'Kenku Recall',
                choose: [{ id: 'kenku-recall-skills', n: 'Два навыка на выбор', from: { skills: 'any' }, count: 2 }],
                acts: [{ id: 'kenku-recall', cost: 'free', use: PB, tgt: SELF, eff: { id: 'kenku-recall', dur: '1 round', once: true, mods: [{ k: 'adv.check' }] }, note: 'до броска: следующая проверка навыком, которым вы владеете, с преимуществом' }],
            },
            { id: 'mimicry-2022', where: ['talk'], n: 'Имитирование', en: 'Mimicry', note: 'точно подражаете слышанным звукам и голосам; понять, что это подражание, можно проверкой Мудрости (Проницательность), Сл 8 + бонус мастерства + мод. Харизмы' },
        ],
    }),
    race('kobold', 'Кобольд', 'Kobold', 25, {
        small: true,
        feats: [
            dark('kobold-22'),
            {
                id: 'draconic-cry', n: 'Драконий клич', en: 'Draconic Cry',
                acts: [{ id: 'draconic-cry', cost: 'bonus', use: PB, range: 10, tgt: SELF, eff: { id: 'draconic-cry', dur: '1 round', mods: [{ k: 'adv.attack', if: 'target:cry' }] }, note: 'до начала вашего следующего хода вы и ваши союзники атакуете с преимуществом врагов, которые были в 10 футах от вас и слышали клич' }],
            },
        ],
        choose: [{
                id: 'kobold-legacy', n: 'Наследие кобольдов',
                from: { opts: [
                        { id: 'craftiness', n: 'Хитрость', en: 'Craftiness', choose: [pickSkills('kobold-craftiness', 'Навык', ['arcana', 'investigation', 'medicine', 'sleight', 'survival'])] },
                        { id: 'defiance', n: 'Непокорность', en: 'Defiance', mods: [{ k: 'adv.save', if: 'vs:frightened' }] },
                        { id: 'draconic-sorcery', n: 'Драконье чародейство', en: 'Draconic Sorcery', choose: [abPick('kobold-22-ab'), spellPick('kobold-22-cantrip', 'Заговор чародея', { lists: ['sorcerer'], lvl: [0] }, { ab: '$kobold-22-ab.ab' })] },
                    ] },
            }],
    }),
    race('lizardfolk', 'Людоящер', 'Lizardfolk', 26, {
        speed: { walk: 30, swim: 30 },
        feats: [
            claws6('bite-2022', 'Укус', 'Bite', 'slash', 'укусом', 'рубящий'),
            same(lizardfolk, 'hold-breath'),
            {
                id: 'hungry-jaws-2022', n: 'Голодная пасть', en: 'Hungry Jaws',
                acts: [
                    { id: 'hungry-jaws-2022', cost: 'bonus', use: PB, atk: 'melee-weapon', hit: 'pb + mod.str', dmg: [{ d: '1d6 + mod.str', t: 'slash' }], note: 'особая атака укусом; попала — временные хиты, равные бонусу мастерства' },
                    { id: 'hungry-jaws-2022-thp', n: 'Голодная пасть: временные хиты', cost: 'free', when: 'my-hit', if: 'with:hungry-jaws-2022', tgt: SELF, thp: 'pb', note: 'укус Голодной пасти попал' },
                ],
            },
            same(lizardfolk, 'natural-armor'),
        ],
        choose: [pickSkills('lizardfolk-22-intuition', 'Чутьё природы', NATURE, 2)],
    }),
    race('minotaur', 'Минотавр', 'Minotaur', 27, {
        feats: [
            same(minotaur, 'horns'), same(minotaur, 'goring-rush'), same(minotaur, 'hammering-horns'),
            { id: 'labyrinthine-recall', n: 'Память лабиринта', en: 'Labyrinthine Recall', mods: [{ k: 'adv.skill-survival', if: 'target:track' }], note: 'всегда знаете, где север; преимущество на Мудрость (Выживание), чтобы найти путь или идти по следу' },
        ],
    }),
    race('orc', 'Орк', 'Orc', 28, {
        feats: [
            {
                id: 'adrenaline-rush', n: 'Выброс адреналина', en: 'Adrenaline Rush',
                acts: [{ id: 'adrenaline-rush', cost: 'bonus', use: PB, tgt: SELF, thp: 'pb', eff: { id: 'adrenaline-rush', dur: '1 round', end: 'turn-end', mods: [{ k: 'speed.dash', v: 1 }] }, note: 'Рывок бонусным действием и временные хиты, равные бонусу мастерства' }],
            },
            dark('orc-22'), strongBuild('orc-22'),
            same(halfOrc, 'relentless-endurance'),
        ],
    }),
    race('satyr', 'Сатир', 'Satyr', 29, {
        type: 'fey', speed: { walk: 35 },
        feats: [
            claws6('ram-2022', 'Таран', 'Ram', 'blunt', 'головой и рогами', 'дробящий'),
            spellWard('satyr-22-magic-resistance'), same(satyr, 'mirthful-leaps'), same(satyr, 'reveler'),
            { id: 'reveler-instrument', n: 'Гуляка: инструмент', en: 'Reveler', choose: [{ id: 'satyr-22-music-tool', n: 'Музыкальный инструмент', from: { tools: 'music' } }] },
        ],
    }),
    seaElf22,
    shadarKai22,
    shifter22,
    race('tabaxi', 'Табакси', 'Tabaxi', 33, {
        sizes: true, speed: { walk: 30, climb: 30 },
        feats: [dark('tabaxi-22'), claws6('cats-claws-2022', 'Кошачьи когти', "Cat's Claws", 'slash', 'когтями', 'рубящий'), same(tabaxi, 'cats-talent'), same(tabaxi, 'felines-agility')],
    }),
    race('tortle', 'Тортл', 'Tortle', 34, {
        sizes: true,
        feats: [claws6('tortle-claws-2022', 'Когти', 'Claws', 'slash', 'когтями', 'рубящий'), same(tortle, 'tortle-hold-breath'), same(tortle, 'tortle-natural-armor'), same(tortle, 'shell-defense')],
        choose: [pickSkills('tortle-22-intuition', 'Чутьё природы', NATURE)],
    }),
    race('triton', 'Тритон', 'Triton', 35, {
        speed: { walk: 30, swim: 30 },
        feats: [
            same(triton, 'amphibious'),
            {
                id: 'control-air-and-water-2022', n: 'Управление воздухом и водой', en: 'Control Air and Water',
                ...castBy('triton-22-ab', (a) => [alsoSlots('fog-cloud', a, 1), alsoSlots('gust-of-wind', a, 3), alsoSlots('water-walk', a, 5)]),
                note: '«Туманное облако»; «Порыв ветра» с 3 уровня, «Хождение по воде» с 5',
            },
            dark('triton-22'),
            { id: 'emissary-of-the-sea-2022', n: 'Посланник моря', en: 'Emissary of the Sea', note: 'простые мысли можно передавать любому зверю, элементалю или монстру со скоростью плавания; они понимают вас, но вы их не обязательно' },
            resist('guardians-of-the-depths', 'Стражи глубин', 'Guardians of the Depths', 'cold'),
        ],
    }),
    race('yuan-ti', 'Юань-ти', 'Yuan-Ti', 36, {
        kin: ['yuan-ti-pureblood'], sizes: true,
        feats: [
            dark('yuan-ti-22'), spellWard('yuan-ti-22-magic-resistance'),
            { id: 'poison-resilience', n: 'Стойкость к яду', en: 'Poison Resilience', mods: [{ k: 'adv.save', if: 'vs:poison' }, { k: 'res.poi' }] },
            {
                id: 'serpentine-spellcasting', n: 'Змеиная магия', en: 'Serpentine Spellcasting',
                ...castBy('yuan-ti-22-ab', (a) => [sp('poison-spray', a), saying(sp('animal-friendship', a), 'только на змей'), alsoSlots('suggestion', a, 3)]),
                note: '«Дружба с животными» без ограничения, но только на змей; «Внушение» с 3 уровня',
            },
        ],
    }),
];
