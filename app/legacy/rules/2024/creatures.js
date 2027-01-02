// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2024/creatures.js
import { edit } from './spells/edit.js';
const HALF = (id, a) => ({ id, n: 'Мультиатака', cost: 'action', multi: [{ a, n: 'floor(slot / 2)' }], note: 'ударов столько, сколько половина круга ячейки' });
function steed(v) {
    const id = `otherworldly-steed-${v}`;
    const n = { celestial: 'небожитель', fey: 'фея', fiend: 'исчадие' }[v];
    const use = { n: 1, on: 'long' };
    const own = {
        celestial: { id: `${id}-touch`, n: 'Исцеляющее касание', cost: 'bonus', use, heal: '2d8 + slot', note: 'одно существо в 5 футах от скакуна' },
        fey: { id: `${id}-step`, n: 'Шаг феи', cost: 'bonus', use, note: 'скакун вместе с всадником переносится на свободное место в 60 футах; место выбираете вы' },
        fiend: { id: `${id}-glare`, n: 'Злобный взгляд', cost: 'bonus', use, range: 60, save: { ab: 'wis', dc: 'spell' }, cond: [{ id: 'frightened' }], note: 'одно существо, которое скакун видит; испуг держится до конца вашего следующего хода' },
    }[v];
    return {
        id, n: `Иномирный скакун (${n})`, en: `Otherworldly Steed (${v[0].toUpperCase() + v.slice(1)})`, book: 'phb', page: 273, size: 'large', type: v, align: 'n',
        ac: '10 + slot', hp: '5 + 10 * slot', hd: '(slot)d10', speed: { walk: 60, fly: 'step(slot, 2:0, 4:60)' },
        ab: { str: 18, dex: 12, con: 14, int: 6, wis: 12, cha: 8 }, senses: { pp: 11 }, cr: null, pb: 'pb',
        traits: [{ id: `${id}-bond`, n: 'Связь жизни', note: 'заклинание 1 круга и выше лечит вас — скакун в 5 футах от вас лечится на столько же' }],
        actions: [{ id: `${id}-slam`, n: 'Иномирный удар', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d8 + slot', t: { celestial: 'rad', fey: 'psy', fiend: 'necro' }[v] }] }],
        bonus: [own],
        note: 'ходит в вашу очередь; верхом вы управляете им сами; вы недееспособны — он ходит сразу после вас и защищает вас; мысленно говорит только с вами, в пределах мили; летает с ячейкой 4 круга и выше',
    };
}
function battle(v) {
    const id = `battle-familiar-${v}`;
    const n = { brute: 'Громила', flyer: 'Летун', stalker: 'Охотник' }[v];
    return {
        id, n: `Боевой фамильяр (${n})`, en: `Battle Familiar (${v[0].toUpperCase() + v.slice(1)})`, book: 'au', page: 36, size: 'medium', type: 'celestial', align: 'n',
        ac: v === 'brute' ? '13 + slot' : '11 + slot', hp: `${v === 'brute' ? 30 : 20} + 5 * (slot - 2)`,
        speed: { walk: 40, ...(v === 'flyer' ? { fly: 30, hover: true } : {}), swim: 30 },
        ab: { str: 16, dex: 16, con: 12, int: 8, wis: 13, cha: 10 }, cimm: ['charmed', 'frightened'], senses: { darkvision: 60, pp: 11 }, cr: null, pb: 'pb',
        traits: [
            { id: `${id}-talented`, n: 'Одарённый', prop: { every: 'floor(slot / 2)' }, note: 'к каждой проверке и спасброску — половина круга ячейки' },
            ...(v === 'flyer' ? [{ id: `${id}-flyby`, n: 'Пролёт', note: 'улетая от врага, не даёт ему внеочередной атаки' }] : []),
        ],
        actions: [
            HALF(`${id}-multi`, `${id}-rend`),
            { id: `${id}-rend`, n: 'Раздирание', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d8 + 3 + slot', t: 'force' }] },
            ...(v === 'stalker' ? [{ id: `${id}-prowl`, n: 'Крадущийся шаг', cost: 'action', note: 'проходит до половины скорости, не давая внеочередных атак, и потом может Спрятаться; им можно заменить один удар Мультиатаки' }] : []),
        ],
        note: 'ходит сам, по своей инициативе; понимает языки, которые знаете вы',
    };
}
function insect(v) {
    const id = `giant-insect-${v}`;
    const n = { centipede: 'сороконожка', spider: 'паук', wasp: 'оса' }[v];
    const jab = `${id}-jab`, bolt = `${id}-web`;
    return {
        id, n: `Гигантское насекомое (${n})`, en: `Giant Insect (${v[0].toUpperCase() + v.slice(1)})`, book: 'phb', page: 279, size: 'large', type: 'beast', align: 'none',
        ac: '11 + slot', hp: '30 + 10 * (slot - 4)', speed: { walk: 40, climb: 40, ...(v === 'wasp' ? { fly: 40 } : {}) },
        ab: { str: 17, dex: 13, con: 15, int: 4, wis: 14, cha: 3 }, senses: { darkvision: 60, pp: 12 }, cr: null, pb: 'pb',
        traits: [{ id: `${id}-climb`, n: 'Паучье лазание', note: 'ползёт по любой поверхности, и по потолку, без проверок' }],
        actions: [
            HALF(`${id}-multi`, jab),
            { id: jab, n: 'Ядовитый укол', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 10, dmg: [{ d: '1d6 + 3 + slot', t: 'pierce' }, { d: '1d4', t: 'poi' }] },
            ...(v === 'spider' ? [{ id: bolt, n: 'Выстрел паутиной', cost: 'action', atk: 'ranged-weapon', hit: 'spell.atk', range: 60, dmg: [{ d: '1d10 + 3 + slot', t: 'blunt' }], note: 'скорость цели 0 до начала следующего хода паука; выстрелом можно заменить любой укол Мультиатаки' }] : []),
        ],
        ...(v === 'centipede' ? { bonus: [{ id: `${id}-spew`, n: 'Плевок ядом', cost: 'bonus', range: 10, save: { ab: 'con', dc: 'spell' }, cond: [{ id: 'poisoned', dur: '1 round' }], note: 'одно существо в 10 футах, которое сороконожка видит; отравлено до начала её следующего хода' }] } : {}),
        note: 'ходит сразу после вас и слушается без затрат; без приказа только Уклоняется',
    };
}
function plant(v) {
    const id = `plant-spirit-${v}`;
    const n = { fungus: 'гриб', tree: 'дерево', vine: 'лоза' }[v];
    const hit = `${id}-${v === 'fungus' ? 'spray' : 'slam'}`;
    const spores = { hit: 'spell.atk', dmg: [{ d: '1d4 + slot', t: 'poi' }], cond: [{ id: 'poisoned', dur: '1 round' }], note: 'цель отравлена до конца своего следующего хода; уже отравлена — вместо этого ещё 3к4 ядом' };
    return {
        id, n: `Дух растения (${n})`, en: `Plant Spirit (${v[0].toUpperCase() + v.slice(1)})`, book: 'au', page: 44, size: 'large', type: 'plant', align: 'n',
        ac: v === 'tree' ? '13 + slot' : '11 + slot', hp: '50 + 10 * (slot - 5)', speed: { walk: 40, ...(v === 'vine' ? { climb: 40 } : {}) },
        ab: { str: 17, dex: 13, con: 14, int: 10, wis: 13, cha: 10 }, vuln: [v === 'tree' ? 'fire' : 'slash'], senses: { pp: 11 }, cr: null, pb: 'pb',
        ...(v === 'tree' ? { traits: [{ id: `${id}-siege`, n: 'Осадное чудовище', note: 'предметам и постройкам наносит двойной урон' }] } : {}),
        actions: [
            HALF(`${id}-multi`, hit),
            ...(v === 'fungus' ? [
                { id: hit, n: 'Облако спор', cost: 'action', atk: 'melee-weapon', reach: 5, ...spores },
                { id: `${hit}-far`, n: 'Облако спор издали', cost: 'action', atk: 'ranged-weapon', range: 30, ...spores },
                { id: `${hit}-more`, n: 'Споры по отравленной', cost: 'free', dmg: [{ d: '3d4', t: 'poi' }], note: 'цель была отравлена ещё до попадания' },
            ] : [{ id: hit, n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d10 + 3 + slot', t: 'blunt' }] }]),
        ],
        ...(v === 'vine' ? { bonus: [{ id: `${id}-twist`, n: 'Ускользнуть', cost: 'bonus', note: 'Рывок или Отход на выбор' }] } : {}),
        note: 'ходит сразу после вас и слушается без затрат; без приказа только Уклоняется; понимает языки, которые знаете вы',
    };
}
const object = (size, hp, d, say = '') => ({
    by: 'spell:animate-objects',
    edit: (r) => edit(r, {
        page: 240, ac: 15, hp: String(hp), pb: 'pb', ab: { str: 16, dex: 10, con: 10, int: 3, wis: 3, cha: 1 },
        traits: [r.traits[0], r.traits[2]],
        actions: [edit(r.actions[0], { hit: 'spell.atk', dmg: [{ d, t: 'force' }], note: undefined })],
        note: say + 'ходит сразу после вас; один приказ бонусным действием слышат все вещи в 500 футах от вас, без приказа вещь Уклоняется и бережёт себя',
    }),
});
const ROUGH = { id: 'dinosaur-tough', n: 'Крепкий', note: 'к спасброскам Силы и Телосложения прибавляет половину круга заклинания' };
const dinosaur = (v, n, en, more) => ({
    id: `dinosaur-spirit-${v}`, n: `Дух динозавра (${n})`, en: `Dinosaur Spirit (${en})`, book: 'au', page: 43, size: 'huge', type: 'beast', align: 'n',
    ac: '11 + slot', hp: '60 + 10 * (slot - 6)', speed: { walk: 40 },
    ab: { str: 21, dex: 11, con: 15, int: 4, wis: 12, cha: 9 }, saves: { str: '5 + floor(slot / 2)', con: '2 + floor(slot / 2)' },
    senses: { pp: 11 }, cr: null, pb: 'pb', note: 'понимает языки, которые знаете вы',
    ...more,
});
const slam = (v) => ({ id: `dinosaur-${v}-slam`, n: 'Удар', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 10, dmg: [{ d: '1d10 + 5 + slot', t: 'blunt' }] });
const spirit = (spell, page, f) => ({ by: `spell:${spell}`, edit: (r) => edit(r, { book: 'phb', page, acNote: undefined, ...f(r) }) });
const redo = (list, end, more) => list.map((a) => (a.id.endsWith(end) ? edit(a, more) : a));
const WYRM = ['acid', 'cold', 'fire', 'elec', 'poi'];
const spirits = {
    ...Object.fromEntries(['avenger', 'defender'].map((v) => [`celestial-spirit-${v}`, spirit('summon-celestial', 323, (r) => (v === 'avenger' ? { actions: redo(r.actions, '-bow', { range: 600, note: undefined }) } : {}))])),
    ...Object.fromEntries(['clay', 'metal', 'stone'].map((v) => [`construct-spirit-${v}`, spirit('summon-construct', 324, (r) => ({
            cimm: ['charmed', 'exhaustion', 'frightened', 'paralyzed', 'poisoned'],
            ...(v === 'clay' ? { reactions: [{ ...r.reactions[0], note: 'существо ранило духа: он бьёт его «Ударом», а если не достаёт, проходит к нему до половины скорости, не провоцируя атак' }] } : {}),
            ...(v === 'metal' ? {
                traits: [{ ...r.traits[0], note: 'кто попал по духу ближней атакой или начал ход в захвате с ним, получает 1к10 огня' }],
                actions: redo(r.actions, '-burn', { n: 'Обжёгся о духа', note: 'попал по духу ближней атакой или начал ход в захвате с ним' }),
            } : {}),
            ...(v === 'stone' ? { traits: [{ ...r.traits[0], note: 'видимое духу существо начало ход в 10 футах от него: спасбросок Мудрости (Сл ваших заклинаний), провал — до начала своего следующего хода скорость вдвое меньше и нет внеочередных атак' }] } : {}),
        }))])),
    'draconic-spirit': spirit('summon-draconic-spirit', 325, (r) => ({
        res: WYRM,
        choose: [
            { id: 'spirit-share', n: 'Общее сопротивление', from: { dmg: WYRM } },
            { id: 'spirit-breath-kind', n: 'Урон дыхания', from: { dmg: WYRM } },
        ],
        actions: redo(r.actions, 'spirit-breath', { dmg: [{ d: '2d6', t: '$spirit-breath-kind' }], note: 'вид урона вы выбрали, когда призывали духа' }),
    })),
    ...Object.fromEntries(Object.entries({ air: 'elec', earth: 'blunt', fire: 'fire', water: 'cold' }).map(([v, t]) => [`elemental-spirit-${v}`, spirit('summon-elemental', 325, (r) => ({
            cimm: ['exhaustion', 'paralyzed', 'petrified', 'poisoned'], actions: redo(r.actions, '-slam', { dmg: [{ d: '1d10 + 4 + slot', t }] }),
        }))])),
    ...Object.fromEntries(['fuming', 'mirthful', 'tricksy'].map((v) => [`fey-spirit-${v}`, spirit('summon-fey', 326, (r) => ({
            speed: { walk: 30, fly: 30 }, actions: redo(r.actions, '-sword', { n: 'Клинок феи', dmg: [{ d: '2d6 + 3 + slot', t: 'force' }] }),
            ...(v === 'tricksy' ? { bonus: [{ ...r.bonus[0], note: 'телепорт до 30 футов, затем куб 10 футов рядом заполняется магической тьмой до конца следующего хода духа' }] } : {}),
        }))])),
    ...Object.fromEntries(['demon', 'devil', 'yugoloth'].map((v) => [`fiendish-spirit-${v}`, spirit('summon-fiend', 327, (r) => (v === 'devil' ? {
            actions: [
                ...redo(r.actions, '-flame', { n: 'Огненный удар издали', note: undefined }),
                HALF(`${r.id}-multi-near`, `${r.id}-strike`),
                { id: `${r.id}-strike`, n: 'Огненный удар вблизи', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '2d6 + 3 + slot', t: 'fire' }] },
            ],
        } : {}))])),
    ...Object.fromEntries(['ghostly', 'putrid', 'skeletal'].map((v) => [`undead-spirit-${v}`, spirit('summon-undead', 328, (r) => (v === 'ghostly' ? { actions: redo(r.actions, '-touch', { save: undefined, cond: [{ id: 'frightened', dur: '1 round' }], note: 'цель испугана до конца своего следующего хода, без спасброска' }) }
            : v === 'putrid' ? { actions: redo(r.actions, '-claw', { save: undefined, cond: undefined, note: 'уже отравленная цель парализована до конца своего следующего хода, без спасброска' }) } : {}))])),
};
const primal = (page, f) => ({ by: 'sub:beast-master', edit: (r) => edit(r, { book: 'phb', page, ac: '13 + mod.wis', acNote: undefined, ...f(r) }) });
const blow = (id, dmg) => [{ id, n: 'Вид урона', from: { dmg } }];
const companions = {
    'beast-of-the-land': primal(123, (r) => ({
        choose: blow('land-blow', ['blunt', 'pierce', 'slash']),
        traits: [{
                ...r.traits[0], prop: { charge: { a: ['land-maul'], dmg: [{ d: '1d6', t: '$land-blow' }], cond: ['prone'] } },
                note: 'пробежал к цели не меньше 20 футов по прямой и попал: ещё 1к6 такого же урона, и цель Большого размера или меньше падает ничком, без спасброска',
            }, ...r.traits.slice(1)],
        actions: [edit(r.actions[0], { n: 'Удар зверя', dmg: [{ d: '1d8 + 2 + mod.wis', t: '$land-blow' }] })],
    })),
    'beast-of-the-sea': primal(124, (r) => ({
        choose: blow('sea-blow', ['blunt', 'pierce']),
        senses: { ...r.senses, darkvision: 90 },
        actions: [edit(r.actions[0], { n: 'Удар зверя', dmg: [{ d: '1d6 + 2 + mod.wis', t: '$sea-blow' }], note: 'цель схвачена (вырваться: Сл ваших заклинаний)' })],
    })),
    'beast-of-the-sky': primal(124, (r) => ({ actions: [edit(r.actions[0], { n: 'Удар зверя', dmg: [{ d: '1d4 + 3 + mod.wis', t: 'slash' }] })] })),
    'steel-defender': {
        by: 'sub:battle-smith',
        edit: (r) => edit(r, {
            book: 'efa', page: 19, ac: '12 + mod.int', acNote: undefined, hp: '5 + 5 * lvl.artificer', saves: undefined, skills: undefined, senses: { darkvision: 60, pp: 10 },
            traits: [{ id: 'defender-bond', n: 'Стальная связь', prop: { every: 'pb' }, note: 'к каждой его проверке и спасброску — ваш бонус мастерства' }],
            actions: redo(redo(r.actions, '-rend', { dmg: [{ d: '1d8 + 2 + mod.int', t: 'force' }] }), '-repair', { heal: '2d8 + mod.int' }),
        }),
    },
};
export const creatures = {
    ...spirits,
    ...companions,
    ...Object.fromEntries((['celestial', 'fey', 'fiend']).map((v) => [`otherworldly-steed-${v}`, steed(v)])),
    ...Object.fromEntries((['brute', 'flyer', 'stalker']).map((v) => [`battle-familiar-${v}`, battle(v)])),
    'homunculus-of-gem': {
        id: 'homunculus-of-gem', n: 'Слуга-гомункул', en: 'Homunculus Servant', book: 'efa', page: 21, size: 'tiny', type: 'construct', align: 'n',
        ac: 13, hp: '5 + 5 * slot', hd: '(slot)d4', speed: { walk: 20, fly: 30 }, ab: { str: 4, dex: 15, con: 12, int: 10, wis: 10, cha: 7 },
        imm: ['poi'], cimm: ['exhaustion', 'poisoned'], senses: { darkvision: 60, pp: 10 }, cr: null, pb: 'pb',
        traits: [
            { id: 'homunculus-of-gem-evasion', n: 'Увёртливость', note: 'спасбросок Ловкости на половину урона: успех — без урона, провал — половина; недееспособному не помогает' },
            { id: 'homunculus-of-gem-bond', n: 'Магическая связь', prop: { every: 'slot' }, note: 'к каждой проверке и спасброску — круг ячейки' },
        ],
        actions: [
            { id: 'homunculus-of-gem-strike', n: 'Удар силой вблизи', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d6 + slot', t: 'force' }] },
            { id: 'homunculus-of-gem-bolt', n: 'Удар силой издали', cost: 'action', atk: 'ranged-weapon', hit: 'spell.atk', range: 30, dmg: [{ d: '1d6 + slot', t: 'force' }] },
        ],
        reactions: [{ id: 'homunculus-of-gem-channel', n: 'Проводник магии', cost: 'reaction', when: 'cast', note: 'касается цели вместо вас: ваше заклинание с дальностью «касание», если гомункул в 120 футах от вас' }],
        note: 'ходит сразу после вас и слушается без затрат; без приказа только Уклоняется; мысленно говорит только с вами, в пределах мили',
    },
    'spiritual-weapon': {
        by: 'spell:spiritual-weapon',
        edit: (r) => edit(r, { page: 319, actions: [{ ...r.actions[0], dmg: [{ d: '(slot - 1)d8 + spell.mod', t: 'force' }] }] }),
    },
    ...Object.fromEntries((['centipede', 'spider', 'wasp']).map((v) => [`giant-insect-${v}`, insect(v)])),
    'aberrant-spirit-eyes': { by: 'spell:summon-aberration', edit: (r) => edit(r, { book: 'phb', page: 322 }) },
    'aberrant-spirit-leaper': { by: 'spell:summon-aberration', edit: (r) => edit(r, { book: 'phb', page: 322 }) },
    'aberrant-spirit-starborn': { by: 'spell:summon-aberration', edit: (r) => edit(r, { book: 'phb', page: 322, n: 'Дух аберрации (щупальцеликий)', en: 'Aberrant Spirit (Mind Flayer)' }) },
    'faithful-hound': {
        by: 'spell:mordenkainens-faithful-hound',
        edit: (r) => edit(r, {
            page: 300,
            traits: [{ ...r.traits[0], note: 'видите его только вы; громко лает, когда существо Маленького размера или больше подходит на 30 футов, не сказав пароль; невидимое и иллюзии видит как есть; исчезает, если вы дальше 300 футов' }],
            actions: [
                { id: 'faithful-hound-bite', n: 'Укус', cost: 'auto', save: { ab: 'dex', dc: 'spell' }, dmg: [{ d: '4d8', t: 'force' }], note: 'в начале вашего хода: один враг в 5 футах от пса; успех — урона нет' },
                { id: 'faithful-hound-move', n: 'Сдвинуть пса', cost: 'action', note: 'вашим действием, до 30 футов' },
            ],
        }),
    },
    ...Object.fromEntries((['fungus', 'tree', 'vine']).map((v) => [`plant-spirit-${v}`, plant(v)])),
    'animated-object-medium': object('medium', 10, '(slot - 4)d4 + 3', 'маленькая и крошечная вещь такие же; '),
    'animated-object-large': object('large', 20, '(slot - 3)d6 + 3 + spell.mod'),
    'animated-object-huge': object('huge', 40, '(slot - 3)d12 + 3 + spell.mod'),
    'arcane-hand': {
        by: 'spell:bigbys-hand',
        edit: (r) => edit(r, {
            page: 246,
            traits: [{ ...r.traits[0], note: 'хиты равны вашему максимуму хитов; на 0 хитов заклинание кончается; своё место рука не занимает' }],
            actions: [
                edit(r.actions[0], { dmg: [{ d: '(2 * slot - 5)d8', t: 'force' }], note: 'бьёт цель в 5 футах от руки' }),
                { id: 'arcane-hand-push', n: 'Могучая длань', cost: 'action', save: { ab: 'str', dc: 'spell' }, note: 'существо Огромного размера или меньше в 5 футах от руки: провал — отлетает на 5 футов и ещё на 5 за каждую единицу вашего модификатора, рука летит следом' },
                { id: 'arcane-hand-grasp', n: 'Сжимающая длань', cost: 'action', save: { ab: 'dex', dc: 'spell' }, cond: [{ id: 'grappled' }], note: 'существо Огромного размера или меньше в 5 футах от руки; Сложность вырваться равна вашей Сложности заклинаний' },
                { id: 'arcane-hand-crush', n: 'Сдавить схваченного', cost: 'action', dmg: [{ d: '(2 * slot - 6)d6 + spell.mod', t: 'blunt' }], note: 'вашим бонусным действием: рука давит того, кого держит' },
                { id: 'arcane-hand-block', n: 'Преграждающая длань', cost: 'action', note: 'вы в половинном укрытии от всего, что летит из места руки или сквозь него; врагам по этому месту трудно идти' },
            ],
        }),
    },
    'arcane-sword': {
        by: 'spell:mordenkainens-sword',
        edit: (r) => edit(r, {
            book: 'phb', page: 302, speed: { fly: 30, hover: true },
            actions: [{ ...r.actions[0], dmg: [{ d: '4d12 + spell.mod', t: 'force' }], note: 'бонусным действием в свой ход меч летит на 30 футов и снова бьёт цель в 5 футах от себя' }],
        }),
    },
    'dinosaur-spirit-ankylosaur': dinosaur('ankylosaur', 'анкилозавр', 'Ankylosaur', {
        ac: '13 + slot',
        traits: [{ id: 'dinosaur-siege', n: 'Осадное чудовище', note: 'урон предметам и постройкам вдвое больше' }, ROUGH],
        actions: [HALF('dinosaur-ankylosaur-multi', 'dinosaur-ankylosaur-slam'), slam('ankylosaur')],
    }),
    'dinosaur-spirit-triceratops': dinosaur('triceratops', 'трицератопс', 'Triceratops', {
        traits: [{ ...ROUGH, id: 'dinosaur-tough-triceratops' }, {
                id: 'dinosaur-triceratops-charge', n: 'Разбег', prop: { charge: { a: ['dinosaur-triceratops-gore'], dmg: [{ d: '1d10', t: 'pierce' }], cond: ['prone'] } },
                note: 'прошёл прямо к цели не меньше 20 футов и попал рогами — ещё 1к10 колющего урона, и цель Огромного размера или меньше падает ничком',
            }],
        actions: [
            HALF('dinosaur-triceratops-multi', 'dinosaur-triceratops-gore'),
            {
                id: 'dinosaur-triceratops-gore', n: 'Бодание', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 5, dmg: [{ d: '1d10 + 5 + slot', t: 'pierce' }],
            },
            slam('triceratops'),
        ],
    }),
    'dinosaur-spirit-tyrannosaur': dinosaur('tyrannosaur', 'тираннозавр', 'Tyrannosaur', {
        traits: [{ ...ROUGH, id: 'dinosaur-tough-tyrannosaur' }],
        actions: [
            HALF('dinosaur-tyrannosaur-multi', 'dinosaur-tyrannosaur-bite'),
            {
                id: 'dinosaur-tyrannosaur-bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', hit: 'spell.atk', reach: 10, dmg: [{ d: '2d10 + 5 + slot', t: 'pierce' }],
                note: 'цель Большого размера или меньше схвачена и опутана, пока держит хватка; вырваться — Сл ваших заклинаний',
            },
            slam('tyrannosaur'),
        ],
    }),
};
