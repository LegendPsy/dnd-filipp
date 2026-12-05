// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/conditions.js
export const conditions = [
    {
        id: 'blinded', n: 'Ослеплённый', en: 'Blinded', book: 'phb', srd: true,
        mods: [{ k: 'dis.attack' }, { k: 'adv.attacked' }, { k: 'check.fail', if: 'sense:sight' }],
    },
    {
        id: 'charmed', n: 'Очарованный', en: 'Charmed', book: 'phb', srd: true,
    },
    {
        id: 'deafened', n: 'Оглохший', en: 'Deafened', book: 'phb', srd: true,
        mods: [{ k: 'check.fail', if: 'sense:hear' }],
    },
    {
        id: 'frightened', n: 'Испуганный', en: 'Frightened', book: 'phb', srd: true,
        mods: [{ k: 'dis.check', if: 'see:frightened' }, { k: 'dis.attack', if: 'see:frightened' }],
    },
    {
        id: 'grappled', n: 'Схваченный', en: 'Grappled', book: 'phb', srd: true,
        mods: [{ k: 'speed.mul', v: 0 }],
    },
    {
        id: 'incapacitated', n: 'Недееспособный', en: 'Incapacitated', book: 'phb', srd: true,
        mods: [{ k: 'no.action' }, { k: 'no.bonus' }, { k: 'no.reaction' }, { k: 'check.fail', if: 'vs:grapple' }],
    },
    {
        id: 'invisible', n: 'Невидимый', en: 'Invisible', book: 'phb', srd: true,
        mods: [{ k: 'adv.attack' }, { k: 'dis.attacked' }],
    },
    {
        id: 'paralyzed', n: 'Парализованный', en: 'Paralyzed', book: 'phb', srd: true, implies: ['incapacitated'],
        mods: [{ k: 'no.move' }, { k: 'no.speech' }, { k: 'save.fail.str' }, { k: 'save.fail.dex' }, { k: 'adv.attacked' }, { k: 'crit.taken.near' }],
    },
    {
        id: 'petrified', n: 'Окаменевший', en: 'Petrified', book: 'phb', srd: true, implies: ['incapacitated'],
        mods: [
            { k: 'no.move' }, { k: 'no.speech' }, { k: 'save.fail.str' }, { k: 'save.fail.dex' }, { k: 'adv.attacked' },
            { k: 'res.all' }, { k: 'cimm.poisoned' }, { k: 'immune.poison' }, { k: 'immune.disease' },
        ],
    },
    {
        id: 'poisoned', n: 'Отравленный', en: 'Poisoned', book: 'phb', srd: true,
        mods: [{ k: 'dis.attack' }, { k: 'dis.check' }],
    },
    {
        id: 'prone', n: 'Сбитый с ног', en: 'Prone', book: 'phb', srd: true,
        mods: [{ k: 'dis.attack' }, { k: 'adv.attacked', if: 'near:5' }, { k: 'dis.attacked', if: '!near:5' }],
    },
    {
        id: 'restrained', n: 'Опутанный', en: 'Restrained', book: 'phb', srd: true,
        mods: [{ k: 'speed.mul', v: 0 }, { k: 'adv.attacked' }, { k: 'dis.attack' }, { k: 'dis.save-dex' }],
    },
    {
        id: 'stunned', n: 'Ошеломлённый', en: 'Stunned', book: 'phb', srd: true, implies: ['incapacitated'],
        mods: [{ k: 'no.move' }, { k: 'save.fail.str' }, { k: 'save.fail.dex' }, { k: 'adv.attacked' }],
    },
    {
        id: 'unconscious', n: 'Бессознательный', en: 'Unconscious', book: 'phb', srd: true, implies: ['incapacitated', 'prone'],
        mods: [{ k: 'no.move' }, { k: 'no.speech' }, { k: 'save.fail.str' }, { k: 'save.fail.dex' }, { k: 'adv.attacked' }, { k: 'crit.taken.near' }],
    },
    {
        id: 'exhaustion', n: 'Истощение', en: 'Exhaustion', book: 'phb', srd: true,
        steps: [
            [{ k: 'dis.check' }],
            [{ k: 'speed.mul', v: 0.5 }],
            [{ k: 'dis.attack' }, { k: 'dis.save' }],
            [{ k: 'hp.max.mul', v: 0.5 }],
            [{ k: 'speed.mul', v: 0 }],
            [],
        ],
    },
];
