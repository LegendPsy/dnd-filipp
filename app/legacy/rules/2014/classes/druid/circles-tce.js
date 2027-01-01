// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/druid/circles-tce.js
const DRUID = 'druid';
const circleSpells = (byLvl) => Object.entries(byLvl).flatMap(([at, ids]) => ids.map((id) => ({ id, how: 'prepared', cls: DRUID, at: Number(at) })));
const HALO = 'step(clvl, 2:4, 6:6, 10:8, 14:10)';
export const circleOfSpores = {
    id: 'circle-of-spores', n: 'Круг Спор', en: 'Circle of Spores', book: 'tce', page: 36, cls: DRUID,
    levels: { 2: ['circle-spells-spores', 'halo-of-spores', 'symbiotic-entity'], 6: ['fungal-infestation'], 10: ['spreading-spores'], 14: ['fungal-body'] },
    feats: [
        {
            id: 'circle-spells-spores', n: 'Заклинания круга', en: 'Circle Spells',
            spells: circleSpells({ 2: ['chill-touch'], 3: ['blindness-deafness', 'gentle-repose'], 5: ['animate-dead', 'gaseous-form'], 7: ['blight', 'confusion'], 9: ['cloudkill', 'contagion'] }),
        },
        {
            id: 'halo-of-spores', n: 'Ореол спор', en: 'Halo of Spores',
            acts: [
                {
                    id: 'halo-of-spores', n: 'Ореол спор', cost: 'reaction', when: 'near-enter', if: '!act:symbiotic-entity & !act:spreading-spores', range: 10, tgt: { n: 1 }, save: { ab: 'con' },
                    dmg: [{ d: `1d(${HALO})`, t: 'necro' }], note: 'урон только при провале',
                },
                {
                    id: 'halo-of-spores-symbiotic', n: 'Ореол спор (сущность)', cost: 'reaction', when: 'near-enter', if: 'act:symbiotic-entity & !act:spreading-spores', range: 10, tgt: { n: 1 }, save: { ab: 'con' },
                    dmg: [{ d: `2d(${HALO})`, t: 'necro' }], note: 'при Симбиотической сущности кость Ореола бросается дважды; урон только при провале',
                },
            ],
        },
        {
            id: 'symbiotic-entity', n: 'Симбиотическая сущность', en: 'Symbiotic Entity',
            acts: [{
                    id: 'symbiotic-entity', n: 'Симбиотическая сущность', cost: 'action', pay: [{ res: 'wild-shape' }], tgt: { self: 'only' }, thp: '4 * clvl',
                    eff: { id: 'symbiotic-entity', dur: '10 min', end: ['temp-out', 'wild-shape'], mods: [{ k: 'dmg.dice.melee-weapon', v: '1d6', t: 'necro' }] },
                    note: 'кончается раньше, если временные хиты кончились или снова применён Дикий облик; +1к6 некротического к рукопашным атакам оружием',
                }],
        },
        {
            id: 'fungal-infestation', n: 'Грибное заражение', en: 'Fungal Infestation',
            res: [{ id: 'fungal-infestation', n: 'Грибное заражение', max: 'max(1, mod.wis)', on: 'long' }],
            acts: [{
                    id: 'fungal-infestation', n: 'Грибное заражение', cost: 'reaction', when: 'near-death', range: 10, pay: [{ res: 'fungal-infestation' }],
                    summon: { creature: 'zombie', hp: 1, order: 'none' }, eff: { id: 'fungal-zombie', dur: '1 h' },
                    note: 'Маленький или Средний зверь или гуманоид; у зомби 1 хит; ходит сразу после вас и слушается мысленных приказов; из действий — только Атака, одна атака',
                }],
        },
        {
            id: 'spreading-spores', n: 'Распространение спор', en: 'Spreading Spores',
            acts: [{
                    id: 'spreading-spores', n: 'Распространение спор', cost: 'bonus', if: 'act:symbiotic-entity', range: 30, area: { shape: 'cube', size: 10 },
                    eff: {
                        id: 'spreading-spores', dur: '1 min', with: 'symbiotic-entity', quit: 'bonus',
                        acts: [{ id: 'spreading-spores-burn', n: 'Споры жгут', cost: 'free', tgt: { n: 1 }, save: { ab: 'con' }, dmg: [{ d: `2d(${HALO})`, t: 'necro' }], note: 'существо вошло в споры или начинает там ход; раз в ход на существо; урон только при провале' }],
                    },
                    note: 'урон — тот же, что у Ореола (при сущности вдвое); раз за ход на существо; кончается вместе с сущностью, новым облаком или по вашему желанию бонусным действием',
                }],
        },
        {
            id: 'fungal-body', n: 'Грибное тело', en: 'Fungal Body',
            mods: [{ k: 'cimm.blinded' }, { k: 'cimm.deafened' }, { k: 'cimm.frightened' }, { k: 'cimm.poisoned' }],
            note: 'критические попадания по вам — обычные, если вы не недееспособны',
        },
    ],
};
const STARRY = 'starry-form';
const STAR_DIE = '(step(clvl, 2:1, 10:2))d8 + mod.wis';
const starry = (kind, n, effMore, note) => ({
    id: `${STARRY}-${kind}`, n: `Звёздный облик: ${n}`, cost: 'bonus', spot: kind === 'archer' ? 'bar' : 'window', pay: [{ res: 'wild-shape' }], tgt: { self: 'only' },
    ...(kind === 'archer' ? { then: 'starry-archer-shot' } : {}),
    eff: { id: `${STARRY}-${kind}`, dur: '10 min', tags: ['light', 'starry'], cap: { tag: 'starry', n: 1 }, end: 'incapacitated', ...effMore }, note,
});
export const circleOfStars = {
    id: 'circle-of-stars', n: 'Круг Звёзд', en: 'Circle of Stars', book: 'tce', page: 38, cls: DRUID,
    levels: { 2: ['star-map', 'starry-form'], 6: ['cosmic-omen'], 10: ['twinkling-constellations'], 14: ['full-of-stars'] },
    feats: [
        {
            id: 'star-map', n: 'Звёздная карта', en: 'Star Map',
            spells: [
                { id: 'guidance', how: 'known', cls: DRUID },
                { id: 'guiding-bolt', how: 'prepared', cls: DRUID },
                { id: 'guiding-bolt', how: 'innate', cls: DRUID, slot: 1, use: { n: 'pb', on: 'long' } },
            ],
            note: 'всё это — пока карта у вас в руках; потерянную карту возвращает часовой обряд во время отдыха',
        },
        {
            id: 'starry-form', n: 'Звёздный облик', en: 'Starry Form',
            acts: [
                starry('archer', 'Лучник', { acts: [{ id: 'starry-archer-shot', n: 'Звёздная стрела', cost: 'bonus', range: 60, atk: 'ranged-spell', dmg: [{ d: STAR_DIE, t: 'rad' }], note: 'первый выстрел — в том же бонусном действии, что и вход в облик' }] }, 'дальнобойная атака заклинанием при входе и каждым следующим бонусным действием'),
                starry('chalice', 'Чаша', { acts: [{ id: 'starry-chalice-heal', n: 'Чаша звёзд', cost: 'free', when: 'heal-roll', if: 'lvl:1', range: 30, tgt: { n: 1, self: true }, heal: STAR_DIE, note: 'когда тратите ячейку на лечащее заклинание' }] }, 'лечащее заклинание ячейкой лечит ещё одно существо в 30 футах'),
                starry('dragon', 'Дракон', { mods: [{ k: 'roll.min.check-int', v: 10 }, { k: 'roll.min.check-wis', v: 10 }, { k: 'roll.min.conc', v: 10 }, { k: 'speed.fly', v: 'step(clvl, 2:0, 10:20)' }, { k: 'hover', if: 'act:starry-form-dragon' }] }, 'проверки Инт и Муд и концентрация: 9 и ниже на к20 считаются 10; с 10 уровня полёт 20 футов с парением'),
            ],
            note: 'свои показатели и заклинания остаются; кончается раньше при недееспособности или смерти; яркий свет 10 футов и тусклый ещё 10',
        },
        {
            id: 'cosmic-omen', n: 'Космическое знамение', en: 'Cosmic Omen',
            res: [{ id: 'cosmic-omen', n: 'Космическое знамение', max: 'pb', on: 'long' }],
            modes: [{ id: 'cosmic-omen', n: 'Знамение', set: 'long', opts: [{ id: 'weal', n: 'Благо (чётное)' }, { id: 'woe', n: 'Горе (нечётное)' }] }],
            acts: [
                { id: 'cosmic-omen-weal', n: 'Благо', cost: 'reaction', spot: 'bar', when: 'other-roll', if: 'mode:cosmic-omen=weal', range: 30, pay: [{ res: 'cosmic-omen' }], roll: '1d6', hook: 'add-to-roll', note: 'прибавить к6 к атаке, проверке или спасброску' },
                { id: 'cosmic-omen-woe', n: 'Горе', cost: 'reaction', spot: 'bar', when: ['other-roll', 'hit', 'ally-hit'], if: 'mode:cosmic-omen=woe', range: 30, pay: [{ res: 'cosmic-omen' }], roll: '1d6', hook: 'add-to-roll', note: 'вычесть к6 из атаки, проверки или спасброска' },
            ],
            note: 'вид знамения — бросок любой кости после продолжительного отдыха: чётное Благо, нечётное Горе',
        },
        {
            id: 'twinkling-constellations', n: 'Мерцающие созвездия', en: 'Twinkling Constellations', lifts: ['starry-form'],
            acts: [['archer', 'Лучник'], ['chalice', 'Чаша'], ['dragon', 'Дракон']].map(([kind, n], i, all) => ({
                id: `twinkling-${kind}`, n: `Сменить созвездие: ${n}`, cost: 'free', spot: 'window', when: 'turn-start', hook: 'starry-switch',
                if: `act:${all.filter((_, j) => j !== i).map(([k]) => `${STARRY}-${k}`).join('|')}`, note: 'в начале своего хода; облик длится, сколько оставалось',
            })),
            note: '2к8 и полёт — в формулах Звёздного облика; смена созвездия в начале своего хода',
        },
        {
            id: 'full-of-stars', n: 'Состоящий из звёзд', en: 'Full of Stars', lifts: ['starry-form'],
            mods: ['blunt', 'pierce', 'slash'].flatMap((t) => ['archer', 'chalice', 'dragon'].map((k) => ({ k: `res.${t}`, if: `act:${STARRY}-${k}` }))),
        },
    ],
};
export const circleOfWildfire = {
    id: 'circle-of-wildfire', n: 'Круг Дикого Огня', en: 'Circle of Wildfire', book: 'tce', page: 39, cls: DRUID,
    levels: { 2: ['circle-spells-wildfire', 'summon-wildfire-spirit'], 6: ['enhanced-bond'], 10: ['cauterizing-flames'], 14: ['blazing-revival'] },
    feats: [
        {
            id: 'circle-spells-wildfire', n: 'Заклинания круга', en: 'Circle Spells',
            spells: circleSpells({ 2: ['burning-hands', 'cure-wounds'], 3: ['flaming-sphere', 'scorching-ray'], 5: ['plant-growth', 'revivify'], 7: ['aura-of-life', 'fire-shield'], 9: ['flame-strike', 'mass-cure-wounds'] }),
        },
        {
            id: 'summon-wildfire-spirit', n: 'Призыв духа дикого огня', en: 'Summon Wildfire Spirit',
            acts: [{
                    id: 'summon-wildfire-spirit', n: 'Дух дикого огня', cost: 'action', pay: [{ res: 'wild-shape' }], range: 30,
                    area: { shape: 'sphere', size: 10 }, save: { ab: 'dex' }, dmg: [{ d: '2d6', t: 'fire' }],
                    summon: { creature: 'wildfire-spirit', order: 'bonus', mortal: true }, eff: { id: 'wildfire-spirit', dur: '1 h' },
                    note: 'урон — существам в 10 футах от места появления, при провале; дух ходит после вас, слушается бонусным действием',
                }],
        },
        {
            id: 'enhanced-bond', n: 'Усиленная связь', en: 'Enhanced Bond',
            mods: [{ k: 'dmg.dice.spell', v: '1d8', if: 'act:wildfire-spirit & type:fire', once: 'cast' }],
            acts: [{ id: 'enhanced-bond-heal', n: 'Усиленная связь: лечение', cost: 'free', when: 'heal-roll', if: 'act:wildfire-spirit', roll: '1d8', hook: 'add-die', note: '+1к8 к одному броску лечения заклинанием, пока дух призван' }],
            note: 'пока дух призван: +1к8 к одному броску урона огнём или лечения заклинанием; заклинание может исходить от духа (к урону огнём кость прибавляется сама, к лечению — кнопкой под итогом броска)',
        },
        {
            id: 'cauterizing-flames', n: 'Прижигающее пламя', en: 'Cauterizing Flames',
            res: [{ id: 'cauterizing-flames', n: 'Прижигающее пламя', max: 'pb', on: 'long' }],
            acts: [
                { id: 'cauterizing-flames-heal', n: 'Пламя лечит', cost: 'reaction', when: 'enter-flame', pay: [{ res: 'cauterizing-flames' }], tgt: { n: 1, self: true }, heal: '2d10 + mod.wis' },
                { id: 'cauterizing-flames-burn', n: 'Пламя жжёт', cost: 'reaction', when: 'enter-flame', pay: [{ res: 'cauterizing-flames' }], tgt: { n: 1 }, dmg: [{ d: '2d10 + mod.wis', t: 'fire' }] },
            ],
            note: 'пламя появляется само, когда в 30 футах от вас или духа умирает Маленькое или крупнее существо; держится минуту',
        },
        {
            id: 'blazing-revival', n: 'Пылающее возрождение', en: 'Blazing Revival',
            acts: [{ id: 'blazing-revival', n: 'Пылающее возрождение', cost: 'free', when: 'zero', if: 'act:wildfire-spirit', use: { n: 1, on: 'long' }, tgt: { self: 'only' }, heal: 'hp.max / 2', cure: ['prone'], hook: 'blazing-revival', note: 'дух должен быть в 120 футах; он исчезает (0 хитов); вы сразу встаёте' }],
        },
    ],
};
