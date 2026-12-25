// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/options/arcane-shots.js
const PAY = [{ res: 'arcane-shot' }, { res: 'arcane-shot-turn' }];
const DC = '8 + pb + mod.int';
const BIG = '(step(lvl.fighter, 3:2, 18:4))d6';
const SMALL = '(step(lvl.fighter, 3:1, 18:2))d6';
const NO_ROLL = { when: 'attack', cost: 'action', instead: 'attack', asHit: true };
const shot = (id, n, en, act) => ({
    id, n, en, book: 'xge', page: 29, grp: 'arcane-shot',
    acts: [{ id: `shot-${id}`, n, cost: 'free', spot: 'bar', when: 'my-hit', if: 'with:shortbow|longbow & turn:own', pay: PAY, ...act }],
});
export const arcaneShots = [
    shot('banishing-arrow', 'Изгоняющая стрела', 'Banishing Arrow', {
        save: { ab: 'cha', dc: DC, full: true }, dmg: [{ d: '(step(lvl.fighter, 3:0, 18:2))d6', t: 'force' }], cond: [{ id: 'incapacitated', dur: 'special' }], note: 'провал — исчезает до конца своего следующего хода: скорость 0, недееспособна',
    }),
    shot('beguiling-arrow', 'Чарующая стрела', 'Beguiling Arrow', {
        dmg: [{ d: BIG, t: 'psy' }], save: { ab: 'wis', dc: DC, full: true }, cond: [{ id: 'charmed', dur: 'special' }], note: 'провал — очарована выбранным союзником в 30 футах от неё; кончается, если он её атакует или ранит',
    }),
    shot('bursting-arrow', 'Разрывная стрела', 'Bursting Arrow', {
        dmg: [{ d: BIG, t: 'force', apart: true }], area: { shape: 'sphere', size: 10 }, note: 'цель и все существа в 10 футах от неё',
    }),
    shot('enfeebling-arrow', 'Ослабляющая стрела', 'Enfeebling Arrow', {
        dmg: [{ d: BIG, t: 'necro' }], save: { ab: 'con', dc: DC, full: true }, note: 'провал — урон её атак оружием уменьшается вдвое до начала вашего следующего хода',
    }),
    shot('grasping-arrow', 'Опутывающая стрела', 'Grasping Arrow', {
        dmg: [{ d: BIG, t: 'poi' }],
        eff: { id: 'grasping-arrow', dur: '1 min', acts: [{ id: 'grasping-arrow-thorns', n: 'Колючки ранят', cost: 'free', dmg: [{ d: BIG, t: 'slash' }], note: 'цель впервые за ход сдвинулась на 1 фут и больше, не телепортом' }] },
        note: 'скорость цели −10 футов; двигаясь, она ранится о колючки; 1 минута или до снятия проверкой Силы (Атлетика) против Сл выстрела',
    }),
    shot('piercing-arrow', 'Пронзающая стрела', 'Piercing Arrow', {
        ...NO_ROLL, area: { shape: 'line', size: 30 }, save: { ab: 'dex', dc: DC, half: true }, dmg: [{ d: SMALL, t: 'pierce' }], note: 'вместо одной атаки, без броска к20: урон самой стрелы и ещё к6; проходит сквозь предметы и укрытия',
    }),
    shot('seeking-arrow', 'Ищущая стрела', 'Seeking Arrow', {
        ...NO_ROLL, save: { ab: 'dex', dc: DC, half: true }, dmg: [{ d: SMALL, t: 'force' }], note: 'вместо одной атаки, без броска к20: урон самой стрелы и ещё к6; при провале узнаёте, где цель',
    }),
    shot('shadow-arrow', 'Теневая стрела', 'Shadow Arrow', {
        dmg: [{ d: BIG, t: 'psy' }], save: { ab: 'wis', dc: DC, full: true }, note: 'провал — до начала вашего следующего хода не видит дальше 5 футов',
    }),
];
