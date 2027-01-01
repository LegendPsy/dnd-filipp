// Воинские архетипы «Руководства приключенца по Побережью Мечей» (Рыцарь пурпурного дракона, он же Баннерет, стр. 128)
// и «Руководства исследователя Уайлдмаунта» (Рыцарь эха, стр. 183). Внесено заново из правил (этап F, воин).
// Сверка: английский оригинал (зеркало 5etools, class-fighter.json, источники SCAG и EGW).

const FIGHTER = 'fighter';

/** @type {any} */
export const purpleDragonKnight = {
  id: 'purple-dragon-knight', n: 'Рыцарь пурпурного дракона', en: 'Purple Dragon Knight (Banneret)', book: 'scag', page: 128, cls: FIGHTER,
  levels: { 3: ['rallying-cry'], 7: ['royal-envoy'], 10: ['inspiring-surge'], 15: ['bulwark'], 18: ['inspiring-surge'] },
  feats: [
    {
      // со «Вторым дыханием»: до трёх союзников в 60 футах, которые видят или слышат, получают хиты, равные уровню воина
      id: 'rallying-cry', n: 'Сплачивающий крик', en: 'Rallying Cry', lifts: ['second-wind'],
      acts: [{ id: 'rallying-cry', n: 'Сплачивающий крик', cost: 'free', if: 'did:second-wind', range: 60, tgt: { n: 3, self: false }, heal: 'clvl', note: 'вместе со «Вторым дыханием»; до трёх союзников, которые видят или слышат вас' }],
    },
    {
      // владение Убеждением (если уже есть — Уход за животными, Проницательность, Запугивание или Выступление); Убеждение с двойным бонусом мастерства
      id: 'royal-envoy', n: 'Посланник короны', en: 'Royal Envoy',
      mods: [{ k: 'skill.prof.persuasion' }, { k: 'skill.exp.persuasion' }],
      choose: [{ id: 'royal-envoy-skill', n: 'Другой навык вместо Убеждения', have: 'skill.persuasion', from: { skills: ['animals', 'insight', 'intimidation', 'performance'] } }],
      note: 'если Убеждением уже владел — владение одним из: Уход за животными, Проницательность, Запугивание, Выступление',
    },
    {
      // со «Всплеском действий»: союзник в 60 футах, который видит или слышит, реакцией атакует оружием; с 18 уровня — два союзника
      id: 'inspiring-surge', n: 'Вдохновляющий всплеск', en: 'Inspiring Surge', lifts: ['action-surge'],
      acts: [{ id: 'inspiring-surge', n: 'Вдохновляющий всплеск', cost: 'free', if: 'did:action-surge', range: 60, tgt: { n: 'step(clvl, 10:1, 18:2)' }, note: 'вместе со «Всплеском действий»; союзник реакцией совершает одну атаку оружием' }],
    },
    // «Упорный» на спасбросок Интеллекта, Мудрости или Харизмы: союзник в 60 футах, проваливший тот же спасбросок, тоже перебрасывает
    { id: 'bulwark', n: 'Оплот', en: 'Bulwark', lifts: ['indomitable'], note: 'вместе с «Упорным» на спасбросок Инт, Мдр или Хар; вы не недееспособны; союзник видит или слышит вас' },
  ],
};

/** @type {any} */
export const echoKnight = {
  id: 'echo-knight', n: 'Рыцарь эха', en: 'Echo Knight', book: 'egw', page: 183, cls: FIGHTER,
  levels: { 3: ['manifest-echo', 'unleash-incarnation'], 7: ['echo-avatar'], 10: ['shadow-martyr'], 15: ['reclaim-potential'], 18: ['legion-of-one'] },
  feats: [
    {
      // Эхо: бонусным действием в 15 футах; КД 14 + бонус мастерства, 1 хит, иммунитет к состояниям, спасброски как у тебя;
      // двигается до 30 футов без действия; дальше 30 футов в конце хода — исчезает. Атаки действием Атака — из своего места или места эха;
      // бонусным действием поменяться местами (15 футов перемещения); провоцированная атака с места эха.
      id: 'manifest-echo', n: 'Манифест эха', en: 'Manifest Echo',
      mods: [{ k: 'x.echo_ac', v: '14 + pb' }],
      acts: [
        {
          id: 'manifest-echo', n: 'Призвать эхо', cost: 'bonus', range: 15,
          // эхо — призванное (creatures/class-kin.js); с 18 уровня (Легион единого) сразу два, новый призыв прогоняет прежних
          summon: { creature: 'echo', n: 'step(lvl.fighter, 1:1, 18:2)', turn: 'my-turn', out: 'bonus', awake: true },
          note: 'эхо: КД 14 + бонус мастерства, 1 хит, иммунитет к состояниям, спасброски как у вас; новое эхо прогоняет старое',
        },
        { id: 'echo-swap', n: 'Поменяться с эхом', cost: 'bonus', if: 'sum:echo', note: 'телепорт на место эха за 15 футов перемещения, на любом расстоянии' },
        { id: 'echo-opportunity', n: 'Провоцированная атака от эха', cost: 'reaction', when: 'enemy-leaves', if: 'sum:echo', grant: { n: 1, only: 'melee' }, note: 'существо в 5 футах от эха отходит от него на 5 футов и больше' },
      ],
    },
    {
      // действием Атака — ещё одна рукопашная атака с места эха; раз — модификатор Телосложения (не меньше 1), до продолжительного отдыха
      id: 'unleash-incarnation', n: 'Раскрыть потенциал', en: 'Unleash Incarnation',
      acts: [{ id: 'unleash-incarnation', n: 'Раскрыть потенциал', cost: 'free', if: 'turn:own & sum:echo', afterAct: 'attack', use: { n: 'max(1, mod.con)', on: 'long' }, grant: { n: 1, only: 'melee' }, note: 'ещё одна рукопашная атака с места эха в действии Атака' }],
    },
    {
      // действием смотришь и слушаешь через эхо до 10 минут (ты ослеплён и оглох), эхо может быть до 1000 футов
      id: 'echo-avatar', n: 'Аватар эха', en: 'Echo Avatar',
      acts: [{ id: 'echo-avatar', n: 'Аватар эха', cost: 'action', if: 'sum:echo & !act:echo-avatar', eff: { id: 'echo-avatar', dur: '10 min', cond: ['blinded', 'deafened'] }, note: 'эхо держится до 1000 футов от вас; закончить — без действия' }],
    },
    {
      // реакцией до броска атаки по видимому существу: эхо телепортируется в 5 футов от цели, атака идёт по эху; раз до отдыха
      id: 'shadow-martyr', n: 'Эхо-мученик', en: 'Shadow Martyr',
      acts: [{ id: 'shadow-martyr', n: 'Эхо-мученик', cost: 'reaction', if: 'sum:echo', when: 'ally-attacked', use: { n: 1, on: 'short' }, note: 'бросок атаки идёт по эху' }],
    },
    {
      // эхо уничтожено уроном — 2к6 + модификатор Телосложения временных хитов, если их сейчас нет; Тел раз (не меньше 1) до продолжительного отдыха
      id: 'reclaim-potential', n: 'Поглотить потенциал', en: 'Reclaim Potential',
      acts: [{ id: 'reclaim-potential', n: 'Поглотить потенциал', cost: 'free', when: 'echo-gone', if: '!hp:temp', use: { n: 'max(1, mod.con)', on: 'long' }, tgt: { self: 'only' }, thp: '2d6 + mod.con', note: 'только если временных хитов нет' }],
    },
    {
      // два эха одновременно; третье прогоняет оба. Инициатива без «Высвобождения воплощения» — одно использование возвращается
      id: 'legion-of-one', n: 'Легион единого', en: 'Legion of One', lifts: ['manifest-echo'],
      mods: [{ k: 'back.unleash-incarnation.init-empty', v: 1 }],
      note: 'бонусным действием сразу два эха; всё, что можно с места одного эха, можно и с места другого',
    },
  ],
};
