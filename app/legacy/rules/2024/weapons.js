// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2024/weapons.js
const PROPS = {
    cleave: ['halberd', 'greataxe'],
    graze: ['glaive', 'greatsword'],
    nick: ['dagger', 'light-hammer', 'sickle', 'scimitar'],
    push: ['greatclub', 'pike', 'warhammer', 'heavy-crossbow', 'shotgun'],
    sap: ['mace', 'spear', 'flail', 'longsword', 'morningstar', 'war-pick', 'revolver', 'antimatter-rifle'],
    slow: ['club', 'javelin', 'light-crossbow', 'sling', 'whip', 'longbow', 'musket', 'automatic-rifle', 'hunting-rifle', 'laser-rifle'],
    topple: ['quarterstaff', 'battleaxe', 'lance', 'maul', 'trident'],
    vex: ['handaxe', 'dart', 'shortbow', 'rapier', 'shortsword', 'blowgun', 'hand-crossbow', 'pistol', 'automatic-pistol', 'laser-pistol'],
};
export const MASTERY = Object.fromEntries(Object.entries(PROPS).flatMap(([p, ids]) => ids.map((id) => [id, p])));
const LIKE = {
    'rod-of-lordly-might': 'mace', 'wand-of-orcus': 'mace', nightbringer: 'mace', 'witchlight-vane': 'mace', 'rod-of-seven-parts': 'quarterstaff',
    'ruby-rod-of-asmodeus': 'morningstar', 'red-wizard-blade': 'dagger', thunderbuss: 'pistol', 'lucent-destroyer': 'musket',
    'advg-pearl-hand-crossbow': 'hand-crossbow', 'advg-pink-glass-rapier': 'rapier', 'advg-windmill-longsword': 'longsword',
};
export const masteryItem = (r) => {
    const p = MASTERY[r.id], like = LIKE[r.id];
    return r.weapon && (p || like) ? { ...r, weapon: { ...r.weapon, ...(p ? { mastery: p } : { like }) } } : r;
};
const prop = (id, n, en, rec) => ({ id: `mastery-${id}`, grp: 'mastery', n, en, book: 'phb', ...rec });
const props = [
    prop('cleave', 'Рассекающее', 'Cleave', {
        page: 214,
        acts: [{ id: 'mastery-cleave', n: 'Рассекающее', cost: 'free', when: 'my-hit', if: 'mastery:cleave & atk:melee', use: { n: 1, on: 'each-turn' }, grant: { n: 1, only: 'same', noMod: true }, note: 'второе существо не дальше 5 футов от первого и в досягаемости оружия' }],
        text: {
            s: 'Попали в ближнем бою: раз в ход ударьте этим же оружием второе существо рядом с первым.',
            f: 'Вы попали рукопашной атакой этим оружием, и замах идёт дальше: сразу ударьте им ещё одно существо. Оно должно стоять не дальше 5 футов от первого и там, куда вы дотягиваетесь.\n— Это обычный бросок атаки, хода он не тратит.\n— Урон второму существу — кость оружия без вашего модификатора характеристики. Отрицательный модификатор вычитается.\n— Так можно раз в ход.',
        },
    }),
    prop('graze', 'Задевающее', 'Graze', {
        page: 214,
        acts: [{ id: 'mastery-graze', n: 'Задевающее', cost: 'auto', when: 'miss', if: 'mastery:graze', fixed: true, dmg: [{ d: 'max(0, hit.mod)', t: 'weapon' }], note: 'промах всё равно ранит: урон равен модификатору характеристики атаки' }],
        text: {
            s: 'Промахнулись: цель всё равно получает урон, равный модификатору характеристики этой атаки.',
            f: 'Тяжёлый клинок задевает цель, даже когда вы промахнулись. Она получает урон, равный модификатору характеристики, которой вы бросали атаку. Вид урона — как у оружия.\n— Прибавки к урону сюда не идут: число растёт только вместе с самой характеристикой.',
        },
    }),
    prop('nick', 'Быстрое', 'Nick', {
        page: 214,
        text: {
            s: 'Второй удар двумя лёгкими оружиями входит в действие «Атака»: бонусное действие остаётся.',
            f: 'Когда вы бьёте двумя лёгкими оружиями, второй удар входит в само действие «Атака» и не забирает бонусное действие. Оно остаётся для другого: Рывка плута, зелья, заклинания.\n— Второй удар всё равно один за ход.\n— Остальное как обычно: к его урону модификатор характеристики не прибавляется, если умение не говорит иначе.',
        },
    }),
    prop('push', 'Отталкивающее', 'Push', {
        page: 214,
        acts: [{ id: 'mastery-push', n: 'Отталкивающее', cost: 'auto', when: 'my-hit', if: 'mastery:push', note: 'можно оттолкнуть цель прямо от себя на 10 футов, если она не больше Большого размера' }],
        text: {
            s: 'Попали: можно оттолкнуть цель от себя на 10 футов, если она не больше Большого размера.',
            f: 'Попали этим оружием — можете оттолкнуть цель прямо от себя на расстояние до 10 футов.\n— Действует на существ Большого размера и меньше.\n— Спасброска нет. Отталкивать не обязательно, расстояние выбираете вы.',
        },
    }),
    prop('sap', 'Ослабляющее', 'Sap', {
        page: 214,
        acts: [{ id: 'mastery-sap', n: 'Ослабляющее', cost: 'auto', when: 'my-hit', if: 'mastery:sap', note: 'следующая атака цели до начала вашего хода с помехой' }],
        text: {
            s: 'Попали: следующую свою атаку цель бросает с помехой, если сделает её до начала вашего хода.',
            f: 'Удар сбивает врага с ритма. Попали этим оружием — следующий бросок атаки цели до начала вашего следующего хода будет с помехой. По кому она бьёт, не важно.\nСкажите мастеру: бросает он.',
        },
    }),
    prop('slow', 'Замедляющее', 'Slow', {
        page: 214,
        acts: [{ id: 'mastery-slow', n: 'Замедляющее', cost: 'auto', when: 'my-hit', if: 'mastery:slow', note: 'если цель ранена, её скорость на 10 футов меньше до начала вашего хода' }],
        text: {
            s: 'Попали и ранили: скорость цели на 10 футов меньше до начала вашего хода.',
            f: 'Попали этим оружием и нанесли урон — скорость цели становится на 10 футов меньше до начала вашего следующего хода.\n— Попали таким оружием несколько раз: всё равно только 10 футов.',
        },
    }),
    prop('topple', 'Опрокидывающее', 'Topple', {
        page: 214,
        acts: [{ id: 'mastery-topple', n: 'Опрокидывающее', cost: 'auto', when: 'my-hit', if: 'mastery:topple', save: { ab: 'con', dc: '8 + hit.mod + pb' }, cond: [{ id: 'prone' }], note: 'провал: цель сбита с ног' }],
        text: {
            s: 'Попали: цель спасается Телосложением, при провале она сбита с ног.',
            f: 'Попали этим оружием — можете заставить цель сделать спасбросок Телосложения. При провале она сбита с ног.\n— Сложность: 8 + модификатор характеристики, которой вы бросали атаку, + ваш бонус мастерства.\n— Спасбросок бросает мастер.',
        },
    }),
    prop('vex', 'Отвлекающее', 'Vex', {
        page: 214,
        acts: [{ id: 'mastery-vex', n: 'Отвлекающее', cost: 'auto', when: 'my-hit', if: 'mastery:vex', eff: { id: 'mastery-vex', dur: 'next-turn-end', foe: {}, foeAdv: true, once: true, many: 'foe' }, note: 'если цель ранена, ваша следующая атака по ней с преимуществом' }],
        text: {
            s: 'Попали и ранили: ваша следующая атака по этой цели с преимуществом.',
            f: 'Попали этим оружием и нанесли урон — следующую атаку по этому же существу вы бросаете с преимуществом. Успеть надо до конца вашего следующего хода.\n— Преимущество тратит первая же атака по этой цели, попала она или нет.\n— Каким оружием или заклинанием вы ударите потом, не важно.',
        },
    }),
];
const BRIEF = {
    cleave: 'попали — ударьте ещё одного врага рядом', graze: 'промахнулись — урон всё равно есть', nick: 'второй удар не тратит бонусное действие',
    push: 'попали — цель отлетает на 10 футов', sap: 'попали — следующая атака цели с помехой', slow: 'ранили — цель медленнее на 10 футов',
    topple: 'попали — цель может упасть', vex: 'ранили — ваша следующая атака по ней с преимуществом',
};
const KIND = { slash: 'рубящий', pierce: 'колющий', blunt: 'дробящий', rad: 'излучением', necro: 'некротической энергией' };
const say = (w) => {
    const p = props.find((x) => x.id === `mastery-${MASTERY[w.id]}`), d = String(w.weapon.d).replace('d', 'к');
    return {
        s: `${p.n}: ${BRIEF[MASTERY[w.id]]}. Урон ${d} ${KIND[w.weapon.t]}.`,
        f: `Урон {d:${w.weapon.t}|${d}}, ${KIND[w.weapon.t]}. Если освоить это оружие, работает свойство «${p.n}».\n${p.text.f}`,
    };
};
const kinds = (items) => items.filter((w) => MASTERY[w.id] && w.weapon).map((w) => ({
    id: `mastery-${w.id}`, grp: 'weapon-mastery', n: w.n, ...(w.en ? { en: w.en } : {}), book: 'phb', page: 213,
    pre: { or: [{ prof: `weapon.${w.weapon.props.includes('firearm') ? 'firearm' : w.weapon.cat}` }, { prof: `weapon.${w.id}` }] },
    mods: [{ k: `mastery.${w.id}` }], brings: [`mastery-${MASTERY[w.id]}`], text: say(w),
}));
export const masteryOptions = (items) => [...props, ...kinds(items)];
const MELEE = ['quarterstaff', 'mace', 'club', 'dagger', 'spear', 'light-hammer', 'javelin', 'greatclub', 'handaxe', 'sickle', 'halberd', 'war-pick', 'warhammer', 'battleaxe', 'glaive', 'greatsword', 'lance', 'longsword', 'whip', 'shortsword', 'maul', 'morningstar', 'pike', 'rapier', 'greataxe', 'scimitar', 'trident', 'flail'];
const skill = (cls, page, count, o) => (c) => ({
    ...c,
    levels: { ...c.levels, 1: [...c.levels[1], `${cls}-weapon-mastery`] },
    feats: [...c.feats, {
            id: `${cls}-weapon-mastery`, n: 'Мастерство оружия', en: 'Weapon Mastery', book: 'phb', page,
            choose: [{ id: `${cls}-mastery`, n: 'Освоенное оружие', from: { grp: 'weapon-mastery', ...(o.only ? { only: o.only.map((id) => `mastery-${id}`) } : {}) }, count }],
            rest: { swap: `${cls}-mastery`, ...(o.all ? { all: true } : {}) },
            text: { s: o.s, f: o.f },
        }],
});
const WHAT = 'У каждого оружия есть своё свойство мастерства: одно сбивает с ног, другое отталкивает, третье ранит даже при промахе. Пользуется им только тот, кто это оружие освоил.';
const TWO = 'Вы осваиваете два вида оружия из тех, которыми владеете, и пользуетесь их свойствами мастерства.';
const ALL = `${WHAT}\n— Вы осваиваете два вида оружия, которыми владеете.\n— После продолжительного отдыха выбор можно сменить, хоть оба вида сразу.`;
export const masteryClasses = {
    barbarian: skill('barbarian', 52, { 1: 2, 4: 1, 10: 1 }, {
        only: MELEE, s: 'Вы осваиваете рукопашное оружие и пользуетесь его свойствами мастерства.',
        f: `${WHAT}\n— Вы осваиваете два вида простого или воинского рукопашного оружия, на 4 уровне третий, на 10 четвёртый.\n— После продолжительного отдыха один вид можно сменить на другой.`,
    }),
    fighter: skill('fighter', 91, { 1: 3, 4: 1, 10: 1, 16: 1 }, {
        s: 'Вы осваиваете простое и воинское оружие и пользуетесь его свойствами мастерства.',
        f: `${WHAT}\n— Вы осваиваете три вида простого или воинского оружия, на 4 уровне четвёртый, на 10 пятый, на 16 шестой.\n— После продолжительного отдыха один вид можно сменить на другой.`,
    }),
    paladin: skill('paladin', 110, { 1: 2 }, { all: true, s: TWO, f: ALL }),
    ranger: skill('ranger', 120, { 1: 2 }, { all: true, s: TWO, f: ALL }),
    rogue: skill('rogue', 128, { 1: 2 }, { all: true, s: TWO, f: ALL }),
};
