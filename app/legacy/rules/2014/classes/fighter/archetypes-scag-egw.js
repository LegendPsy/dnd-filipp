// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/fighter/archetypes-scag-egw.js
const FIGHTER = 'fighter';
export const purpleDragonKnight = {
    id: 'purple-dragon-knight', n: 'Рыцарь пурпурного дракона', en: 'Purple Dragon Knight (Banneret)', book: 'scag', page: 128, cls: FIGHTER,
    levels: { 3: ['rallying-cry'], 7: ['royal-envoy'], 10: ['inspiring-surge'], 15: ['bulwark'], 18: ['inspiring-surge'] },
    feats: [
        {
            id: 'rallying-cry', n: 'Сплачивающий крик', en: 'Rallying Cry', lifts: ['second-wind'],
            acts: [{ id: 'rallying-cry', n: 'Сплачивающий крик', cost: 'free', if: 'did:second-wind', range: 60, tgt: { n: 3, self: false }, heal: 'clvl', note: 'вместе со «Вторым дыханием»; до трёх союзников, которые видят или слышат вас' }],
        },
        {
            id: 'royal-envoy', n: 'Посланник короны', en: 'Royal Envoy',
            mods: [{ k: 'skill.prof.persuasion' }, { k: 'skill.exp.persuasion' }],
            choose: [{ id: 'royal-envoy-skill', n: 'Другой навык вместо Убеждения', have: 'skill.persuasion', from: { skills: ['animals', 'insight', 'intimidation', 'performance'] } }],
            note: 'если Убеждением уже владел — владение одним из: Уход за животными, Проницательность, Запугивание, Выступление',
        },
        {
            id: 'inspiring-surge', n: 'Вдохновляющий всплеск', en: 'Inspiring Surge', lifts: ['action-surge'],
            acts: [{ id: 'inspiring-surge', n: 'Вдохновляющий всплеск', cost: 'free', if: 'did:action-surge', range: 60, tgt: { n: 'step(clvl, 10:1, 18:2)' }, note: 'вместе со «Всплеском действий»; союзник реакцией совершает одну атаку оружием' }],
        },
        { id: 'bulwark', n: 'Оплот', en: 'Bulwark', lifts: ['indomitable'], note: 'вместе с «Упорным» на спасбросок Инт, Мдр или Хар; вы не недееспособны; союзник видит или слышит вас' },
    ],
};
export const echoKnight = {
    id: 'echo-knight', n: 'Рыцарь эха', en: 'Echo Knight', book: 'egw', page: 183, cls: FIGHTER,
    levels: { 3: ['manifest-echo', 'unleash-incarnation'], 7: ['echo-avatar'], 10: ['shadow-martyr'], 15: ['reclaim-potential'], 18: ['legion-of-one'] },
    feats: [
        {
            id: 'manifest-echo', n: 'Манифест эха', en: 'Manifest Echo',
            mods: [{ k: 'x.echo_ac', v: '14 + pb' }],
            acts: [
                {
                    id: 'manifest-echo', n: 'Призвать эхо', cost: 'bonus', range: 15,
                    summon: { creature: 'echo', n: 'step(lvl.fighter, 1:1, 18:2)', turn: 'my-turn', out: 'bonus', awake: true },
                    note: 'эхо: КД 14 + бонус мастерства, 1 хит, иммунитет к состояниям, спасброски как у вас; новое эхо прогоняет старое',
                },
                { id: 'echo-swap', n: 'Поменяться с эхом', cost: 'bonus', if: 'sum:echo', note: 'телепорт на место эха за 15 футов перемещения, на любом расстоянии' },
                { id: 'echo-opportunity', n: 'Провоцированная атака от эха', cost: 'reaction', when: 'enemy-leaves', if: 'sum:echo', grant: { n: 1, only: 'melee' }, note: 'существо в 5 футах от эха отходит от него на 5 футов и больше' },
            ],
        },
        {
            id: 'unleash-incarnation', n: 'Раскрыть потенциал', en: 'Unleash Incarnation',
            acts: [{ id: 'unleash-incarnation', n: 'Раскрыть потенциал', cost: 'free', if: 'turn:own & sum:echo', afterAct: 'attack', use: { n: 'max(1, mod.con)', on: 'long' }, grant: { n: 1, only: 'melee' }, note: 'ещё одна рукопашная атака с места эха в действии Атака' }],
        },
        {
            id: 'echo-avatar', n: 'Аватар эха', en: 'Echo Avatar',
            acts: [{ id: 'echo-avatar', n: 'Аватар эха', cost: 'action', if: 'sum:echo & !act:echo-avatar', eff: { id: 'echo-avatar', dur: '10 min', cond: ['blinded', 'deafened'] }, note: 'эхо держится до 1000 футов от вас; закончить — без действия' }],
        },
        {
            id: 'shadow-martyr', n: 'Эхо-мученик', en: 'Shadow Martyr',
            acts: [{ id: 'shadow-martyr', n: 'Эхо-мученик', cost: 'reaction', if: 'sum:echo', when: 'ally-attacked', use: { n: 1, on: 'short' }, note: 'бросок атаки идёт по эху' }],
        },
        {
            id: 'reclaim-potential', n: 'Поглотить потенциал', en: 'Reclaim Potential',
            acts: [{ id: 'reclaim-potential', n: 'Поглотить потенциал', cost: 'free', when: 'echo-gone', if: '!hp:temp', use: { n: 'max(1, mod.con)', on: 'long' }, tgt: { self: 'only' }, thp: '2d6 + mod.con', note: 'только если временных хитов нет' }],
        },
        {
            id: 'legion-of-one', n: 'Легион единого', en: 'Legion of One', lifts: ['manifest-echo'],
            mods: [{ k: 'back.unleash-incarnation.init-empty', v: 1 }],
            note: 'бонусным действием сразу два эха; всё, что можно с места одного эха, можно и с места другого',
        },
    ],
};
