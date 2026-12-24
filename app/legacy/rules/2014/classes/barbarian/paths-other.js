// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/barbarian/paths-other.js
import { BARBARIAN, RAGING, CON_DC, STR_DC, RAGE_DMG } from './parts.js';
export const battlerager = {
    id: 'battlerager', n: 'Путь бушующего в бою', en: 'Path of the Battlerager', book: 'scag', page: 121, cls: BARBARIAN,
    levels: { 3: ['battlerager-armor'], 6: ['reckless-abandon'], 10: ['battlerager-charge'], 14: ['spiked-retribution'] },
    note: 'только дворфы; мастер может снять ограничение',
    feats: [
        {
            id: 'battlerager-armor', n: 'Броня бушующего в бою', en: 'Battlerager Armor',
            acts: [
                { id: 'armor-spikes', n: 'Удар шипами доспеха', cost: 'bonus', if: RAGING, atk: 'melee-weapon', reach: 5, dmg: [{ d: '1d4', t: 'pierce' }], note: 'только в шипастом доспехе' },
                { id: 'spiked-grapple', n: 'Захват шипами', cost: 'free', dmg: [{ d: '3', t: 'pierce' }], note: 'успешный захват действием Атака в шипастом доспехе' },
            ],
        },
        {
            id: 'reckless-abandon', n: 'Полное безрассудство', en: 'Reckless Abandon',
            acts: [{ id: 'reckless-abandon', n: 'Полное безрассудство', cost: 'free', if: `${RAGING} & act:reckless-attack`, tgt: { self: 'only' }, thp: 'max(1, mod.con)', note: 'вместе с Безрассудной атакой в Ярости; остатки исчезают с концом Ярости' }],
        },
        {
            id: 'battlerager-charge', n: 'Налёт бушующего в бою', en: 'Battlerager Charge',
            acts: [{ id: 'battlerager-charge', n: 'Рывок', cost: 'bonus', if: RAGING, eff: { id: 'battlerager-charge', dur: 'special', end: 'turn-end', mods: [{ k: 'speed.walk.add', v: 'speed.walk' }] } }],
        },
        {
            id: 'spiked-retribution', n: 'Шипованная расплата', en: 'Spiked Retribution',
            acts: [{ id: 'spiked-retribution', n: 'Шипованная расплата', cost: 'auto', when: 'hit-melee', if: `${RAGING} & !cond:incapacitated`, dmg: [{ d: '3', t: 'pierce' }], note: 'урон атакующему в 5 футах; только в шипастом доспехе' }],
        },
    ],
};
export const ancestralGuardian = {
    id: 'ancestral-guardian', n: 'Путь предка-хранителя', en: 'Path of the Ancestral Guardian', book: 'xge', page: 9, cls: BARBARIAN,
    levels: { 3: ['ancestral-protectors'], 6: ['spirit-shield'], 10: ['consult-the-spirits'], 14: ['vengeful-ancestors'] },
    feats: [
        {
            id: 'ancestral-protectors', n: 'Древние защитники', en: 'Ancestral Protectors',
            acts: [{ id: 'ancestral-protectors', n: 'Древние защитники', cost: 'auto', when: 'my-hit', if: `${RAGING} & turn:own`, use: { n: 1, on: 'turn' }, note: 'первое попадание в ваш ход: цель до начала вашего следующего хода атакует с помехой всех, кроме вас; её жертвы (кроме вас) сопротивляются урону; кончается с Яростью' }],
        },
        {
            id: 'spirit-shield', n: 'Щит предков', en: 'Spirit Shield',
            acts: [{ id: 'spirit-shield', n: 'Щит предков', cost: 'reaction', when: 'ally-damage', if: RAGING, range: 30, roll: '(step(clvl, 6:2, 10:3, 14:4))d6', note: 'урон другого видимого существа в 30 футах меньше на выпавшее' }],
        },
        {
            id: 'consult-the-spirits', n: 'Совет предков', en: 'Consult the Spirits',
            res: [{ id: 'consult-the-spirits', n: 'Совет предков', max: 1, on: 'short' }],
            acts: [
                { id: 'consult-the-spirits-augury', n: 'Совет предков: Гадание', cost: '1 min', pay: [{ res: 'consult-the-spirits' }], spell: 'augury', ab: 'wis', note: 'без ячейки и материальных компонентов; раз до отдыха на оба заклинания' },
                { id: 'consult-the-spirits-clairvoyance', n: 'Совет предков: Ясновидение', cost: '10 min', pay: [{ res: 'consult-the-spirits' }], spell: 'clairvoyance', ab: 'wis', note: 'без ячейки и материальных компонентов; вместо датчика — невидимый дух предка; раз до отдыха на оба заклинания' },
            ],
        },
        {
            id: 'vengeful-ancestors', n: 'Мстительные предки', en: 'Vengeful Ancestors',
            acts: [{ id: 'vengeful-ancestors', n: 'Мстительные предки', cost: 'auto', when: 'ally-damage', if: RAGING, note: 'когда сработал Щит предков: атакующий получает урон силовым полем, равный предотвращённому Щитом духов' }],
        },
    ],
};
const STORM_ENV = [
    {
        id: 'storm-desert', n: 'Пустыня',
        acts: [
            { id: 'storm-aura-desert', n: 'Аура бури: пустыня', cost: 'bonus', if: RAGING, range: 'self', area: { shape: 'emanation', size: 10 }, dmg: [{ d: 'step(clvl, 3:2, 5:3, 10:4, 15:5, 20:6)', t: 'fire' }], note: 'все другие существа в ауре; срабатывает и само, когда впадаете в Ярость' },
            { id: 'storm-desert-ignite', n: 'Поджечь касанием', cost: 'action', at: 6, note: 'горючий предмет, который никто не несёт' },
            { id: 'raging-storm-desert', n: 'Ярость бури: пустыня', cost: 'reaction', when: 'hit', at: 14, if: RAGING, save: { ab: 'dex', dc: CON_DC }, dmg: [{ d: 'clvl / 2', t: 'fire' }], note: 'существо в ауре попало по вам атакой; провал — урон' },
        ],
        mods: [{ k: 'res.fire', at: 6 }],
        note: 'с 6 уровня сильная жара вам нипочём',
    },
    {
        id: 'storm-sea', n: 'Море',
        acts: [
            { id: 'storm-aura-sea', n: 'Аура бури: море', cost: 'bonus', if: RAGING, range: 'self', area: { shape: 'emanation', size: 10 }, tgt: { n: 1 }, save: { ab: 'dex', dc: CON_DC, half: true }, dmg: [{ d: '(step(clvl, 3:1, 10:2, 15:3, 20:4))d6', t: 'elec' }], note: 'одно другое видимое существо в ауре; срабатывает и само, когда впадаете в Ярость' },
            { id: 'raging-storm-sea', n: 'Ярость бури: море', cost: 'reaction', when: 'my-hit', at: 14, if: RAGING, save: { ab: 'str', dc: CON_DC }, cond: [{ id: 'prone' }], note: 'попали атакой по существу в ауре; провал — сбито с ног волной' },
        ],
        mods: [{ k: 'res.elec', at: 6 }, { k: 'breathe.water', at: 6 }, { k: 'speed.swim', v: 30, at: 6 }],
    },
    {
        id: 'storm-tundra', n: 'Тундра',
        acts: [
            { id: 'storm-aura-tundra', n: 'Аура бури: тундра', cost: 'bonus', if: RAGING, range: 'self', area: { shape: 'emanation', size: 10 }, thp: 'step(clvl, 3:2, 5:3, 10:4, 15:5, 20:6)', note: 'каждому выбранному в ауре, и вам; срабатывает и само, когда впадаете в Ярость' },
            { id: 'storm-tundra-freeze', n: 'Заморозить воду', cost: 'action', at: 6, note: 'куб 5 футов воды становится льдом на минуту; не выходит, если в кубе существо' },
            { id: 'raging-storm-tundra', n: 'Ярость бури: тундра', cost: 'free', at: 14, if: RAGING, tgt: { n: 1 }, save: { ab: 'str', dc: CON_DC }, note: 'когда срабатывает аура: одно видимое существо в ней; провал — скорость 0 до начала вашего следующего хода' },
        ],
        mods: [{ k: 'res.cold', at: 6 }],
        note: 'с 6 уровня сильный холод вам нипочём',
    },
];
export const stormHerald = {
    id: 'storm-herald', n: 'Путь буревестника', en: 'Path of the Storm Herald', book: 'xge', page: 10, cls: BARBARIAN,
    levels: { 3: ['storm-aura'], 6: ['storm-soul'], 10: ['shielding-storm'], 14: ['raging-storm'] },
    feats: [
        {
            id: 'storm-aura', n: 'Аура бури', en: 'Storm Aura',
            choose: [{ id: 'storm-env', n: 'Среда бури', from: { opts: STORM_ENV }, swap: 'level' }],
        },
        { id: 'storm-soul', n: 'Душа бури', en: 'Storm Soul', note: 'польза выбранной среды и без ауры: сопротивление, дыхание под водой и плавание, жара или холод' },
        { id: 'shielding-storm', n: 'Ограждающая буря', en: 'Shielding Storm', note: 'выбранные существа в ауре сопротивляются тому же урону, что вы от Души бури' },
        { id: 'raging-storm', n: 'Неистовство бури', en: 'Raging Storm', note: 'ответ бури по выбранной среде (действия «Ярость бури»)' },
    ],
};
export const zealot = {
    id: 'zealot', n: 'Путь фанатика', en: 'Path of the Zealot', book: 'xge', page: 11, cls: BARBARIAN,
    levels: { 3: ['divine-fury', 'warrior-of-the-gods'], 6: ['fanatical-focus'], 10: ['zealous-presence'], 14: ['rage-beyond-death'] },
    feats: [
        {
            id: 'divine-fury', n: 'Божественный гнев', en: 'Divine Fury',
            choose: [{ id: 'divine-fury-type', n: 'Вид урона', from: { opts: [{ id: 'divine-fury-necro', n: 'Некротическая энергия', data: { dmg: 'necro' } }, { id: 'divine-fury-rad', n: 'Излучение', data: { dmg: 'rad' } }] } }],
            acts: [{ id: 'divine-fury', n: 'Божественный гнев', cost: 'free', when: 'my-hit', if: `${RAGING} & atk:weapon & turn:own`, use: { n: 1, on: 'turn' }, dmg: [{ d: '1d6 + clvl / 2', t: '$divine-fury-type.dmg' }], note: 'первое попадание атакой оружием в ваш ход' }],
        },
        { id: 'warrior-of-the-gods', n: 'Воин богов', en: 'Warrior of the Gods', note: 'заклинанию, которое только возвращает вас к жизни (не нежитью), не нужны материальные компоненты' },
        {
            id: 'fanatical-focus', n: 'Концентрация фанатика', en: 'Fanatical Focus',
            acts: [{ id: 'fanatical-focus', n: 'Концентрация фанатика', hook: 'reroll-fail', cost: 'free', when: 'fail-save', if: RAGING, use: { n: 1, on: 'rage' }, note: 'перебросить проваленный спасбросок, взять новый; раз за одну Ярость' }],
        },
        {
            id: 'zealous-presence', n: 'Фанатичное присутствие', en: 'Zealous Presence',
            acts: [{ id: 'zealous-presence', n: 'Фанатичное присутствие', cost: 'bonus', use: { n: 1, on: 'long' }, range: 60, tgt: { n: 10 }, note: 'другие существа, которые слышат вас: преимущество на атаки и спасброски до начала вашего следующего хода' }],
        },
        { id: 'rage-beyond-death', n: 'Ярость превыше смерти', en: 'Rage beyond Death', mods: [{ k: 'zero.awake', if: RAGING }, { k: 'zero.hold', if: RAGING }], note: 'в Ярости 0 хитов не лишает сознания; спасброски от смерти идут, но умираете только когда Ярость кончится и хитов всё ещё 0' },
    ],
};
export const beast = {
    id: 'beast', n: 'Путь зверя', en: 'Path of the Beast', book: 'tce', page: 24, cls: BARBARIAN,
    levels: { 3: ['form-of-the-beast'], 6: ['bestial-soul'], 10: ['infectious-fury'], 14: ['call-the-hunt'] },
    feats: [
        {
            id: 'form-of-the-beast', n: 'Форма зверя', en: 'Form of the Beast',
            acts: [
                {
                    id: 'beast-bite', n: 'Форма зверя: укус', cost: 'free', if: RAGING,
                    eff: { id: 'beast-bite', dur: '1 min', with: 'rage', acts: [
                            { id: 'bite', n: 'Укус', cost: 'action', atk: 'melee-weapon', reach: 5, dmg: [{ d: '1d8', t: 'pierce' }], note: 'раз в ход, если хитов меньше половины и укус нанёс урон, — лечитесь на бонус мастерства' },
                            { id: 'bite-heal', n: 'Укус лечит', cost: 'free', when: 'my-hit', if: 'hp:half & with:bite', use: { n: 1, on: 'turn' }, tgt: { self: 'only' }, heal: 'pb' },
                        ] },
                },
                {
                    id: 'beast-claws', n: 'Форма зверя: когти', cost: 'free', if: RAGING,
                    eff: { id: 'beast-claws', dur: '1 min', with: 'rage', acts: [{ id: 'claws', n: 'Когти', cost: 'action', atk: 'melee-weapon', reach: 5, moreAtk: 1, dmg: [{ d: '1d6', t: 'slash' }], note: 'рука должна быть пуста; раз в ход в действии Атака — ещё одна атака когтями' }] },
                },
                {
                    id: 'beast-tail', n: 'Форма зверя: хвост', cost: 'free', if: RAGING,
                    eff: { id: 'beast-tail', dur: '1 min', with: 'rage', acts: [
                            { id: 'tail', n: 'Хвост', cost: 'action', atk: 'melee-weapon', reach: 10, dmg: [{ d: '1d8', t: 'pierce' }], note: 'досягаемость' },
                            { id: 'tail-swipe', n: 'Взмах хвостом', cost: 'reaction', when: 'hit', roll: '1d8', note: 'видимый атакующий в 10 футах: выпавшее прибавляется к КД против этой атаки' },
                        ] },
                },
            ],
            note: 'облик выбирается заново каждый раз, когда впадаете в Ярость; с 6 уровня природное оружие магическое',
        },
        {
            id: 'bestial-soul', n: 'Звериная душа', en: 'Bestial Soul',
            modes: [{ id: 'bestial-soul', n: 'Звериная душа', set: 'short', opts: [{ id: 'swim', n: 'Плавание' }, { id: 'climb', n: 'Лазание' }, { id: 'jump', n: 'Прыжок' }] }],
            mods: [
                { k: 'speed.swim', v: 'speed.walk', if: 'mode:bestial-soul=swim' },
                { k: 'breathe.water', if: 'mode:bestial-soul=swim' },
                { k: 'speed.climb', v: 'speed.walk', if: 'mode:bestial-soul=climb' },
            ],
            note: 'прыжок: раз в ход проверка Силы (Атлетика), прыжок длиннее на её итог',
        },
        {
            id: 'infectious-fury', n: 'Заразная ярость', en: 'Infectious Fury',
            acts: [{ id: 'infectious-fury', n: 'Заразная ярость', cost: 'free', when: 'my-hit', if: `${RAGING} & with:bite|claws|tail`, use: { n: 'pb', on: 'long' }, save: { ab: 'wis', dc: CON_DC }, dmg: [{ d: '2d12', t: 'psy', apart: true }], note: 'только природным оружием; вместо урона можно заставить цель реакцией атаковать другое существо по вашему выбору' }],
        },
        {
            id: 'call-the-hunt', n: 'Зов охоты', en: 'Call the Hunt',
            acts: [{ id: 'call-the-hunt', n: 'Зов охоты', cost: 'free', if: RAGING, use: { n: 'pb', on: 'long' }, range: 30, tgt: { n: 'max(1, mod.con)' }, note: '5 временных хитов вам за каждого согласного; они до конца Ярости раз в ход +1к6 к урону' }],
        },
    ],
};
const WILD_ROWS = [
    { lo: 1, hi: 1, id: 'barb-surge-1', n: 'Теневые щупальца', cost: 'auto', save: { ab: 'con', dc: CON_DC }, dmg: [{ d: '1d12', t: 'necro' }], thp: '1d12', note: 'выбранные существа в 30 футах; вам — 1к12 временных хитов' },
    { lo: 2, hi: 2, id: 'barb-surge-2', n: 'Телепорт', cost: 'auto', note: 'до 30 футов в видимое свободное место; до конца Ярости — снова бонусным действием в каждый свой ход' },
    { lo: 3, hi: 3, id: 'barb-surge-3', n: 'Взрывной дух', cost: 'auto', save: { ab: 'dex', dc: CON_DC }, dmg: [{ d: '1d6', t: 'force' }], note: 'дух в 5 футах от существа в 30 футах взрывается в конце хода (5 футов); до конца Ярости — снова бонусным действием' },
    { lo: 4, hi: 4, id: 'barb-surge-4', n: 'Оружие силы', cost: 'auto', note: 'до конца Ярости оружие в руке: урон силовым полем, лёгкое и метательное (20/60), возвращается в руку в конце хода' },
    { lo: 5, hi: 5, id: 'barb-surge-5', n: 'Магическое возмездие', cost: 'auto', note: 'до конца Ярости: кто попал по вам атакой — 1к6 силовым полем' },
    { lo: 6, hi: 6, id: 'barb-surge-6', n: 'Защитные огни', cost: 'auto', eff: { id: 'barb-surge-6', dur: '1 min', with: 'rage', mods: [{ k: 'ac', v: 1 }] }, note: 'до конца Ярости +1 к КД вам и союзникам в 10 футах' },
    { lo: 7, hi: 7, id: 'barb-surge-7', n: 'Цветы и лозы', cost: 'auto', note: 'до конца Ярости земля в 15 футах — труднопроходимая для врагов' },
    { lo: 8, hi: 8, id: 'barb-surge-8', n: 'Луч света', cost: 'auto', save: { ab: 'con', dc: CON_DC }, dmg: [{ d: '1d6', t: 'rad' }], cond: [{ id: 'blinded', dur: 'special' }], note: 'другое видимое существо в 30 футах; ослеплено до начала вашего следующего хода; до конца Ярости — снова бонусным действием' },
];
export const wildMagic = {
    id: 'wild-magic-barbarian', n: 'Путь дикой магии', en: 'Path of Wild Magic', book: 'tce', page: 25, cls: BARBARIAN,
    levels: { 3: ['magic-awareness', 'barbarian-wild-surge'], 6: ['bolstering-magic'], 10: ['unstable-backlash'], 14: ['controlled-surge'] },
    feats: [
        {
            id: 'magic-awareness', n: 'Магическая осведомлённость', en: 'Magic Awareness',
            acts: [{ id: 'magic-awareness', n: 'Магическая осведомлённость', cost: 'action', use: { n: 'pb', on: 'long' }, range: 'self', area: { shape: 'sphere', size: 60 }, note: 'до конца следующего хода: где заклинания и магические вещи не за укрытием, школа заклинания' }],
        },
        {
            id: 'barbarian-wild-surge', n: 'Всплеск дикости', en: 'Wild Surge',
            table: { id: 'barbarian-wild-surge', n: 'Дикая магия варвара', die: 8, rows: WILD_ROWS },
            acts: [{ id: 'barbarian-wild-surge', n: 'Всплеск дикости', cost: 'free', if: RAGING, roll: '1d8', note: 'когда впадаете в Ярость; строка таблицы — до конца Ярости' }],
        },
        {
            id: 'bolstering-magic', n: 'Поддерживающая магия', en: 'Bolstering Magic',
            acts: [{ id: 'bolstering-magic', n: 'Поддерживающая магия', cost: 'action', use: { n: 'pb', on: 'long' }, range: 'touch', roll: '1d3', note: '10 минут +1к3 к атакам и проверкам, или вернуть одну ячейку круга не выше выпавшего; одно существо — раз до продолжительного отдыха' }],
        },
        {
            id: 'unstable-backlash', n: 'Нестабильная отдача', en: 'Unstable Backlash',
            acts: [{ id: 'unstable-backlash', n: 'Нестабильная отдача', cost: 'reaction', when: ['damage', 'fail-save'], if: RAGING, roll: '1d8', note: 'новая строка таблицы заменяет прежнюю' }],
        },
        { id: 'controlled-surge', n: 'Контролируемый всплеск', en: 'Controlled Surge', note: 'по таблице бросаете дважды и выбираете; выпало одинаковое — любая строка' },
    ],
};
export const giant = {
    id: 'giant', n: 'Путь великана', en: 'Path of the Giant', book: 'bgg', page: 10, cls: BARBARIAN,
    levels: { 3: ['giant-power', 'giants-havoc'], 6: ['elemental-cleaver'], 10: ['mighty-impel'], 14: ['demiurgic-colossus'] },
    feats: [
        {
            id: 'giant-power', n: 'Сила великана', en: 'Giant Power',
            mods: [{ k: 'lang.giant' }],
            choose: [{ id: 'giant-power-cantrip', n: 'Заговор', from: { spells: { ids: ['druidcraft', 'thaumaturgy'], lvl: [0] } }, ab: 'wis' }],
            note: 'если Великаний уже знаете — другой язык на выбор',
        },
        {
            id: 'giants-havoc', n: 'Великанье разрушение', en: "Giant's Havoc",
            mods: [
                { k: 'dmg.ranged-weapon', v: RAGE_DMG, if: `${RAGING} & weapon:thrown & ab:str` },
                { k: 'size', v: 1, if: RAGING },
            ],
            note: 'досягаемость +5 футов; Большим — только если хватает места',
        },
        {
            id: 'elemental-cleaver', n: 'Стихийный тесак', en: 'Elemental Cleaver',
            acts: [
                { id: 'elemental-cleaver', n: 'Стихийный тесак', cost: 'free', if: RAGING, note: 'когда впадаете в Ярость; оружие меняет вид урона, становится метательным (20/60) и возвращается в руку' },
                { id: 'elemental-cleaver-hit', n: 'Удар стихийного тесака', cost: 'free', when: 'my-hit', if: 'act:rage & atk:weapon', dmg: [{ d: '(step(clvl, 6:1, 14:2))d6', t: ['acid', 'cold', 'fire', 'snd', 'elec'] }], note: 'попадание оружием, наполненным стихией' },
                { id: 'elemental-cleaver-swap', n: 'Сменить стихию тесака', cost: 'bonus', if: RAGING },
            ],
        },
        {
            id: 'mighty-impel', n: 'Пробуждение мощи', en: 'Mighty Impel',
            acts: [{ id: 'mighty-impel', n: 'Пробуждение мощи', cost: 'bonus', if: RAGING, tgt: { n: 1 }, save: { ab: 'str', dc: STR_DC }, note: 'существо в досягаемости (Среднее и меньше, с 14 уровня Большое) — в видимое свободное место в 30 футах; там не на чем стоять — падает и сбито с ног' }],
        },
        { id: 'demiurgic-colossus', n: 'Демиург-колосс', en: 'Demiurgic Colossus', note: 'в Ярости досягаемость +10 футов, размер Большой или Огромный на выбор; Могучий бросок — Большие и меньше; Стихийный тесак 2к6' },
    ],
};
export const pathsOther = [battlerager, ancestralGuardian, stormHerald, zealot, beast, wildMagic, giant];
