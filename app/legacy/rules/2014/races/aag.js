// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/races/aag.js
import { abPick } from '../feats/parts.js';
import { dark, resist, skills, sp, feyKin, dreamTool, dreamSkill, modernRace, PB_DAY } from './parts.js';
const SELF = { self: 'only' };
const race = (id, n, en, page, x) => modernRace('aag', id, id, n, en, page, x);
const FIRE = [['dancing-lights', 'Пляшущие огоньки'], ['light', 'Свет'], ['sacred-flame', 'Священное пламя']];
export const aag = [
    race('astral-elf', 'Астральный эльф', 'Astral Elf', 10, {
        kin: ['elf'],
        feats: [
            {
                id: 'astral-fire', n: 'Астральный огонь', en: 'Astral Fire',
                choose: [
                    { id: 'astral-fire', n: 'Заговор', from: { opts: FIRE.map(([id, n]) => ({ id: `astral-fire-${id}`, n, spells: [sp(id, '$astral-elf-ab.ab')] })) } },
                    abPick('astral-elf-ab'),
                ],
            },
            dark('astral-elf'), feyKin('astral-elf'),
            skills('keen-senses', 'Обострённые чувства', 'Keen Senses', ['perception']),
            {
                id: 'starlight-step', n: 'Звёздный шаг', en: 'Starlight Step',
                acts: [{ id: 'starlight-step', cost: 'bonus', use: PB_DAY, range: 30, tgt: SELF, note: 'телепортироваться в свободное место, которое вы видите' }],
            },
            {
                id: 'astral-trance', n: 'Астральный транс', en: 'Astral Trance', mods: [{ k: 'immune.sleep-magic' }, { k: 'rest.long.h', v: 4 }],
                acts: [dreamSkill('astral-trance-skill', 'Астральный транс: навык'), dreamTool('astral-trance-tool', 'Астральный транс: оружие или инструмент')],
                note: 'сон не нужен, магия не усыпляет; продолжительный отдых занимает 4 часа; после транса владение одним навыком и одним видом оружия или инструментом до конца следующего продолжительного отдыха',
            },
        ],
    }),
    race('autognome', 'Автогном', 'Autognome', 11, {
        small: true, type: 'construct',
        feats: [
            { id: 'armored-casing', n: 'Бронированный корпус', en: 'Armored Casing', mods: [{ k: 'ac.calc', v: '13 + mod.dex', if: 'armor:none' }] },
            {
                id: 'built-for-success', n: 'Создан для успеха', en: 'Built for Success',
                acts: [{ id: 'built-for-success', cost: 'free', when: ['attack', 'miss', 'check', 'fail-check', 'save', 'fail-save'], use: PB_DAY, hook: 'add-to-roll', roll: '1d4', note: '+1к4 к своей атаке, проверке или спасброску: можно после того, как видите к20, но до последствий' }],
            },
            {
                id: 'healing-machine', n: 'Лечащаяся машина', en: 'Healing Machine',
                acts: [{ id: 'healing-machine', cost: 'free', pay: [{ hd: 1 }], tgt: SELF, heal: 'max(1, 1d(die) + mod.con)', note: 'на вас наложили «Починку»: потратьте кость хитов и восстановите выпавшее + мод. Телосложения (минимум 1)' }],
                note: 'хоть вы и конструкт, на вас действуют «Лечение ран», «Лечащее слово», оба их множественных вида и «Уход за умирающим»',
            },
            { id: 'mechanical-nature', n: 'Механическая природа', en: 'Mechanical Nature', mods: [{ k: 'res.poi' }, { k: 'immune.disease' }, { k: 'adv.save', if: 'vs:paralyzed' }, { k: 'adv.save', if: 'vs:poison' }], note: 'есть, пить и дышать не нужно' },
            { id: 'autognome-sentrys-rest', n: 'Отдых часового', en: "Sentry's Rest", mods: [{ k: 'rest.long.h', v: 6 }], note: 'продолжительный отдых: не меньше 6 часов неподвижности вместо сна; вы выглядите выключенным, но всё осознаёте' },
            { id: 'autognome-specialized-design', n: 'Особое устройство', en: 'Specialized Design', choose: [{ id: 'autognome-tools', n: 'Два инструмента на выбор', from: { tools: 'any' }, count: 2 }] },
        ],
    }),
    race('giff', 'Гифф', 'Giff', 12, {
        speed: { walk: 30, swim: 30 },
        feats: [
            {
                id: 'astral-spark', n: 'Астральная искра', en: 'Astral Spark',
                acts: [{ id: 'astral-spark', cost: 'free', when: 'my-hit', if: 'atk:weapon & !atk:unarmed & !atk:improvised', use: PB_DAY, turnOnce: 'astral-spark', dmg: [{ d: 'pb', t: 'force' }], note: 'попали простым или воинским оружием: ещё столько урона силовым полем, каков бонус мастерства; не больше раза за ход' }],
            },
            { id: 'firearms-mastery', n: 'Огнестрельная сноровка', en: 'Firearms Mastery', mods: [{ k: 'prof.weapon.firearm' }, { k: 'loading.none', if: 'weapon:firearm' }, { k: 'range.long', if: 'weapon:firearm' }], note: 'владение всем огнестрельным оружием; свойство «перезарядка» у него не мешает, дальняя дистанция не даёт помехи' },
            { id: 'hippo-build', n: 'Бегемотья стать', en: 'Hippo Build', mods: [{ k: 'adv.check-str' }, { k: 'adv.save-str' }, { k: 'carry.mul', v: 2 }] },
        ],
    }),
    race('hadozee', 'Хадози', 'Hadozee', 13, {
        sizes: true, speed: { walk: 30, climb: 30 },
        feats: [
            { id: 'dexterous-feet', n: 'Ловкие ступни', en: 'Dexterous Feet', acts: [{ id: 'dexterous-feet', cost: 'bonus', note: 'ногами: повозиться с предметом, открыть или закрыть дверь или ёмкость, взять или положить Крошечный предмет' }] },
            { id: 'glide', n: 'Планирование', en: 'Glide', acts: [{ id: 'glide', cost: 'reaction', when: 'fall', note: 'падаете с 10 футов или выше: пролетаете вбок до своей скорости ходьбы, куда хотите, и урона от падения не получаете' }] },
            {
                id: 'hadozee-dodge', n: 'Уворот хадози', en: 'Hadozee Dodge',
                acts: [{ id: 'hadozee-dodge', cost: 'reaction', when: 'damage', use: PB_DAY, roll: '1d6 + pb', less: 'roll', note: 'уменьшить полученный урон на выпавшую сумму' }],
            },
        ],
    }),
    race('plasmoid', 'Плазмоид', 'Plasmoid', 14, {
        sizes: true, type: 'ooze',
        feats: [
            { id: 'amorphous', n: 'Бесформенность', en: 'Amorphous', mods: [{ k: 'adv.skill-athletics', if: 'vs:grapple' }, { k: 'adv.skill-acrobatics', if: 'vs:grapple' }], note: 'протискиваетесь в щель шириной в дюйм, если на вас и при вас ничего нет; преимущество на проверки, чтобы схватить или вырваться' },
            dark('plasmoid'),
            { id: 'plasmoid-hold-breath', n: 'Задержка дыхания', en: 'Hold Breath', note: 'не дышите до 1 часа' },
            { id: 'plasmoid-natural-resilience', n: 'Природная стойкость', en: 'Natural Resilience', mods: [{ k: 'res.acid' }, { k: 'res.poi' }, { k: 'adv.save', if: 'vs:poison' }] },
            {
                id: 'shape-self', n: 'Вылепить себя', en: 'Shape Self',
                acts: [
                    { id: 'shape-self', n: 'Вылепить себя', cost: 'action', note: 'придать себе голову, одну или две руки и ноги с подобием кистей и ступней или снова стать каплей; в человекоподобном виде носите одежду и доспех гуманоида вашего размера' },
                    { id: 'shape-self-pseudopod', n: 'Ложноножка', cost: 'bonus', range: 10, note: 'выпустить или втянуть ложноножку до 10 футов и ею же: повозиться с предметом, открыть или закрыть дверь или ёмкость, взять или положить Крошечный предмет; атаковать, включать волшебные вещи и поднимать больше 10 фунтов она не может' },
                ],
            },
        ],
    }),
    race('thri-kreen', 'Три-крин', 'Thri-kreen', 15, {
        sizes: true, type: 'monstrosity',
        feats: [
            {
                id: 'chameleon-carapace', n: 'Панцирь-хамелеон', en: 'Chameleon Carapace', mods: [{ k: 'ac.calc', v: '13 + mod.dex', if: 'armor:none' }],
                acts: [{ id: 'chameleon-carapace', cost: 'action', tgt: SELF, eff: { id: 'chameleon-carapace', dur: 'disp', mods: [{ k: 'adv.skill-stealth' }] }, note: 'цвет панциря под окружение: Ловкость (Скрытность), чтобы спрятаться именно здесь, с преимуществом; ушли в другое место — снимите и подберите заново' }],
            },
            dark('thri-kreen'),
            { id: 'secondary-arms', n: 'Вторая пара рук', en: 'Secondary Arms', mods: [{ k: 'hand.light' }], note: 'две руки поменьше: возятся с предметами, открывают двери и ёмкости, берут и кладут Крошечные предметы, держат оружие со свойством «лёгкое»' },
            { id: 'sleepless', n: 'Бессонный', en: 'Sleepless', note: 'сон не нужен: продолжительный отдых проводите в сознании, но без тяжёлых дел' },
            { id: 'thri-kreen-telepathy', where: ['talk'], n: 'Телепатия три-кринов', en: 'Thri-kreen Telepathy', note: 'без магии вслух говорите только на языке три-кринов; мысли передаёте согласным существам в 120 футах, общий язык не нужен, но хоть один язык собеседник знать должен; связь рвётся, если вы разошлись дальше 120 футов, кто-то недееспособен или сам её оборвал' },
        ],
    }),
];
