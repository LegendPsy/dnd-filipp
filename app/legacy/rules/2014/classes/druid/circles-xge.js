// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/druid/circles-xge.js
const DRUID = 'druid';
export const circleOfDreams = {
    id: 'circle-of-dreams', n: 'Круг Снов', en: 'Circle of Dreams', book: 'xge', page: 22, cls: DRUID,
    levels: { 2: ['balm-of-the-summer-court'], 6: ['hearth-of-moonlight-and-shadow'], 10: ['hidden-paths'], 14: ['walker-in-dreams'] },
    feats: [
        {
            id: 'balm-of-the-summer-court', n: 'Бальзам Летнего двора', en: 'Balm of the Summer Court',
            res: [{ id: 'summer-balm', n: 'Кости бальзама (к6)', max: 'clvl', on: 'long', die: 6 }],
            acts: [{
                    id: 'balm-of-the-summer-court', n: 'Бальзам Летнего двора', cost: 'bonus', range: 120, tgt: { n: 1, self: true },
                    pay: [{ res: 'summer-balm', n: 'n', min: 1, max: 'max(1, clvl / 2)' }], heal: '(n)d6', thp: 'n',
                    note: 'костей за раз — не больше половины уровня друида (вниз); 1 временный хит за каждую кость',
                }],
        },
        {
            id: 'hearth-of-moonlight-and-shadow', n: 'Очаг лунного света и тени', en: 'Hearth of Moonlight and Shadow',
            acts: [{
                    id: 'hearth-of-moonlight-and-shadow', n: 'Очаг лунного света и тени', cost: 'free', when: ['rest-short', 'rest-long'],
                    range: 'self', area: { shape: 'sphere', size: 30 }, eff: { id: 'moonlit-hearth', dur: 'disp', end: 'rest-end', mods: [{ k: 'skill.stealth', v: 5 }, { k: 'skill.perception', v: 5 }] },
                    note: 'в начале отдыха; +5 к Скрытности и Восприятию всем внутри; свет огня изнутри снаружи не виден; кончается с отдыхом или если друид ушёл',
                }],
        },
        {
            id: 'hidden-paths', n: 'Скрытые тропы', en: 'Hidden Paths',
            res: [{ id: 'hidden-paths', n: 'Скрытые тропы', max: 'max(1, mod.wis)', on: 'long' }],
            acts: [
                { id: 'hidden-paths-self', n: 'Скрытая тропа', cost: 'bonus', pay: [{ res: 'hidden-paths' }], range: 60, tags: ['teleport'], note: 'телепорт в свободное место, которое видите' },
                { id: 'hidden-paths-other', n: 'Скрытая тропа для другого', cost: 'action', pay: [{ res: 'hidden-paths' }], range: 'touch', tags: ['teleport'], note: 'согласное существо, которого касаетесь, — в свободное место в 30 футах, которое видите' },
            ],
        },
        {
            id: 'walker-in-dreams', n: 'Бродящий в снах', en: 'Walker in Dreams',
            res: [{ id: 'walker-in-dreams', n: 'Бродящий в снах', max: 1, on: 'long' }],
            acts: [['dream', 'Сон'], ['scrying', 'Наблюдение'], ['teleportation-circle', 'Круг телепортации']].map(([spell, n]) => ({
                id: `walker-in-dreams-${spell}`, n, cost: 'free', when: 'rest-short', pay: [{ res: 'walker-in-dreams' }], spell,
                note: 'без ячейки и материальных компонентов; сразу после короткого отдыха' + (spell === 'teleportation-circle' ? '; только к месту последнего продолжительного отдыха на этом плане' : ''),
            })),
        },
    ],
};
const totem = (kind, n, more, inner = [], mods) => ({
    id: `spirit-totem-${kind}`, n, cost: 'bonus', range: 60, area: { shape: 'sphere', size: 30 },
    pay: [{ res: 'spirit-totem' }], ...more,
    eff: {
        id: `spirit-totem-${kind}`, dur: '1 min', end: 'incapacitated',
        acts: [{ id: `spirit-totem-${kind}-move`, n: 'Передвинуть духа', cost: 'bonus', range: 60, note: 'на расстояние до 60 футов, в место, которое видите' }, ...inner],
        ...(mods ? { mods } : {}),
    },
});
export const circleOfTheShepherd = {
    id: 'circle-of-the-shepherd', n: 'Круг Пастыря', en: 'Circle of the Shepherd', book: 'xge', page: 23, cls: DRUID,
    levels: { 2: ['speech-of-the-woods', 'spirit-totem'], 6: ['mighty-summoner'], 10: ['guardian-spirit'], 14: ['faithful-summons'] },
    feats: [
        { id: 'speech-of-the-woods', n: 'Язык леса', en: 'Speech of the Woods', mods: [{ k: 'lang.sylvan' }] },
        {
            id: 'spirit-totem', n: 'Дух-тотем', en: 'Spirit Totem',
            res: [{ id: 'spirit-totem', n: 'Дух-тотем', max: 1, on: 'short' }],
            acts: [
                totem('bear', 'Дух медведя', { tgt: { self: true, many: true, ask: 'Кому временные хиты в ауре духа?' }, thp: '5 + clvl', note: 'временные хиты — существам по выбору в ауре при её появлении; преимущество на Силу (проверки и спасброски) в ауре' }, [], [{ k: 'adv.check-str', if: 'near:30' }, { k: 'adv.save-str', if: 'near:30' }]),
                totem('hawk', 'Дух ястреба', { note: 'вы и союзники в ауре — преимущество на Мудрость (Восприятие)' }, [{ id: 'spirit-totem-hawk-aid', n: 'Помощь ястреба', cost: 'reaction', when: 'other-roll', note: 'существо атакует цель в ауре духа: дайте этому броску атаки преимущество' }], [{ k: 'adv.skill-perception', if: 'near:30' }]),
                totem('unicorn', 'Дух единорога', { note: 'преимущество на проверки для поиска существ в ауре; лечащее заклинание ячейкой — существа по выбору в ауре получают хиты, равные уровню друида' }, [{ id: 'spirit-totem-unicorn-heal', n: 'Единорог лечит', cost: 'free', when: 'heal-roll', if: 'lvl:1', tgt: { self: true, many: true, kin: 'all' }, heal: 'clvl', note: 'существам по выбору в ауре духа, когда лечащее заклинание ячейкой восстановило хиты кому-то в ауре или вне её' }]),
            ],
        },
        { id: 'mighty-summoner', n: 'Могучий призыватель', en: 'Mighty Summoner', note: 'призванные заклинанием звери и феи: +2 хита за кость хитов; их природное оружие магическое' },
        { id: 'guardian-spirit', n: 'Дух-хранитель', en: 'Guardian Spirit', acts: [{ id: 'guardian-spirit', n: 'Дух-хранитель', cost: 'free', if: 'act:spirit-totem-bear|spirit-totem-hawk|spirit-totem-unicorn', tgt: { n: 1, self: false, kin: 'one' }, heal: 'floor(clvl / 2)', note: 'призванный или созданный вашим заклинанием зверь или фея закончил ход в ауре духа-тотема' }], note: 'призванный зверь или фея, закончивший ход в ауре духа-тотема, лечится на половину уровня друида' },
        {
            id: 'faithful-summons', n: 'Верный призыв', en: 'Faithful Summons',
            acts: [{ id: 'faithful-summons', n: 'Верный призыв', cost: 'free', when: 'zero', use: { n: 1, on: 'long' }, tags: ['summon'], summon: { from: { type: 'beast', cr: 2 }, n: 4, turn: 'own-init', like: 'conjure-animals' }, eff: { id: 'faithful-summons', dur: '1 h' }, note: 'хиты упали до 0 или вы недееспособны против воли: четыре зверя с показателем опасности до 2 в 20 футах от вас на час, без концентрации; не получив приказа, защищают вас' }],
        },
    ],
};
