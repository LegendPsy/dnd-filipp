// Божественные домены других книг редакции 2014: Смерть («Руководство мастера», стр. 96), Магия («Руководство приключенца
// по Побережью Мечей», стр. 125), Кузня и Упокоение («Руководство Занатара обо всём», стр. 18–20), Порядок, Мир и Сумерки
// («Котёл Таши для всего», стр. 31–35). Внесено заново из правил (этап F, жрец). Сверка: английский оригинал (зеркало
// 5etools, class-cleric.json). Русские названия — по памяти dnd.su, ждут сверки.

import { CLERIC, domainSpells, divineStrike, potentSpellcasting } from './parts.js';
import { CHANNEL } from './class.js';
import { SKILLS } from '../../../../engine/format/dict.js';

const WIS_USES = { n: 'max(1, mod.wis)', on: 'long' };
const PB_USES = { n: 'pb', on: 'long' };
const HEAVY = [{ k: 'prof.armor.heavy' }];
const MARTIAL = [{ k: 'prof.weapon.martial' }];
/** Выбор одного навыка из списка (варианты с владением). @param {string} id @param {string[]} list */
const skillPick = (id, list) => ({ id, n: 'Навык', count: 1, from: { opts: list.map((s) => ({ id: `${id}-${s}`, n: SKILLS[s].n, mods: [{ k: `skill.prof.${s}` }] })) } });

/** @type {any} */
export const deathDomain = {
  id: 'death-domain', n: 'Домен Смерти', en: 'Death Domain', book: 'dmg', page: 96, cls: CLERIC,
  levels: { 1: ['death-spells', 'death-bonus-proficiency', 'reaper'], 2: ['touch-of-death'], 6: ['inescapable-destruction'], 8: ['death-strike'], 17: ['improved-reaper'] },
  feats: [
    { id: 'death-spells', n: 'Заклинания домена', en: 'Domain Spells', spells: domainSpells([['false-life', 'ray-of-sickness'], ['blindness-deafness', 'ray-of-enfeeblement'], ['animate-dead', 'vampiric-touch'], ['blight', 'death-ward'], ['antilife-shell', 'cloudkill']]) },
    { id: 'death-bonus-proficiency', n: 'Дополнительное владение', en: 'Bonus Proficiency', mods: MARTIAL },
    {
      // заговор некромантии любого класса; заговор некромантии на одну цель может целить двух существ в 5 футах друг от друга
      id: 'reaper', n: 'Жнец', en: 'Reaper',
      choose: [{ id: 'reaper-cantrip', n: 'Заговор некромантии', from: { spells: { lists: ['bard', 'cleric', 'druid', 'paladin', 'ranger', 'sorcerer', 'warlock', 'wizard'], lvl: [0], school: ['necromancy'] } }, count: 1 }],
      mods: [{ k: 'spell.two', if: 'school:necromancy & cantrip' }],
      note: 'заговор некромантии на одно существо можно направить на двух существ в 5 футах друг от друга',
    },
    {
      // попав рукопашной атакой, за канал — ещё 5 + 2 × уровень жреца некротической энергией
      id: 'touch-of-death', n: 'Божественный канал: Касание смерти', en: 'Channel Divinity: Touch of Death',
      acts: [{ id: 'touch-of-death', n: 'Касание смерти', cost: 'free', if: 'atk:melee', when: 'my-hit', pay: CHANNEL, dmg: [{ d: '5 + 2 * clvl', t: 'necro' }], note: 'после попадания рукопашной атакой' }],
    },
    // некротический урон заклинаний и Божественного канала не смягчается сопротивлением
    { id: 'inescapable-destruction', n: 'Неотвратимое разрушение', en: 'Inescapable Destruction', lifts: ['touch-of-death'], mods: [{ k: 'ignore.res.necro', if: 'spell & cls:cleric' }, { k: 'ignore.res.necro', if: 'with:touch-of-death' }] },
    divineStrike('death', 'necro'),
    // заклинание некромантии 1–5 круга на одну цель может целить двух существ в 5 футах друг от друга (одна ячейка, нужны материальные компоненты на обоих)
    { id: 'improved-reaper', n: 'Улучшенный жнец', en: 'Improved Reaper', mods: [{ k: 'spell.two', if: 'school:necromancy & lvl:1 & !lvl:6' }], note: 'заклинание некромантии 1–5 круга на одно существо — на двух в 5 футах друг от друга; расходуемый компонент — на каждую цель' },
  ],
};

/** @type {any} */
export const arcanaDomain = {
  id: 'arcana-domain', n: 'Домен Магии', en: 'Arcana Domain', book: 'scag', page: 125, cls: CLERIC,
  levels: { 1: ['arcana-spells', 'arcane-initiate'], 2: ['arcane-abjuration'], 6: ['spell-breaker'], 8: ['arcana-potent'], 17: ['arcane-mastery'] },
  feats: [
    { id: 'arcana-spells', n: 'Заклинания домена', en: 'Domain Spells', spells: domainSpells([['detect-magic', 'magic-missile'], ['magic-weapon', 'nystuls-magic-aura'], ['dispel-magic', 'magic-circle'], ['arcane-eye', 'leomunds-secret-chest'], ['planar-binding', 'teleportation-circle']]) },
    {
      // владение Магией; два заговора волшебника — для вас заговоры жреца, в число известных не входят
      id: 'arcane-initiate', n: 'Посвящённый в магию', en: 'Arcane Initiate', mods: [{ k: 'skill.prof.arcana' }],
      choose: [{ id: 'arcane-initiate-cantrips', n: 'Заговоры волшебника', from: { spells: { lists: ['wizard'], lvl: [0] } }, count: 2 }],
    },
    {
      // Действием за канал: небожитель, элементаль, фея или исчадие в 30 футах, которое видит или слышит вас, — спасбросок Мудрости;
      // провал — отпугнуто, как от Изгнания нежити, на минуту или пока не получит урон. С 5 уровня вместо этого изгнано на 1 минуту
      // (как заклинанием «Изгнание», без концентрации), если оно не на родном плане и его ПО не выше порога Уничтожения нежити.
      id: 'arcane-abjuration', n: 'Божественный канал: Магическое отречение', en: 'Channel Divinity: Arcane Abjuration',
      acts: [{ id: 'arcane-abjuration', n: 'Магическое отречение', cost: 'action', pay: CHANNEL, range: 30, tgt: { n: 1 }, save: { ab: 'wis' }, eff: { dur: '1 min' }, note: 'небожитель, элементаль, фея или исчадие, которое видит или слышит вас; провал — отпугнуто на минуту или до урона; с 5 уровня — изгнано на 1 минуту без концентрации, если оно не на родном плане и его показатель опасности не выше порога Уничтожения нежити' }],
    },
    // вылечив союзника заклинанием 1 круга и выше, можно окончить на нём одно заклинание круга не выше ячейки
    {
      id: 'spell-breaker', n: 'Разрушитель заклинаний', en: 'Spell Breaker',
      acts: [{ id: 'spell-breaker', n: 'Разрушитель заклинаний', cost: 'free', when: 'my-heal', if: 'lvl:1', note: 'вылечили союзника заклинанием 1 круга и выше: окончите на нём одно заклинание на ваш выбор, круга не выше потраченной ячейки' }],
    },
    potentSpellcasting('arcana'),
    {
      // по одному заклинанию волшебника 6, 7, 8 и 9 круга — доменные (всегда подготовлены)
      id: 'arcane-mastery', n: 'Магическое мастерство', en: 'Arcane Mastery',
      choose: [6, 7, 8, 9].map((l) => ({ id: `arcane-mastery-${l}`, n: `Заклинание волшебника ${l} круга`, from: { spells: { lists: ['wizard'], lvl: [l] } }, count: 1, how: 'prepared' })),
    },
  ],
};

/** @type {any} */
export const forgeDomain = {
  id: 'forge-domain', n: 'Домен Кузни', en: 'Forge Domain', book: 'xge', page: 18, cls: CLERIC,
  levels: { 1: ['forge-spells', 'forge-bonus-proficiencies', 'blessing-of-the-forge'], 2: ['artisans-blessing'], 6: ['soul-of-the-forge'], 8: ['forge-strike'], 17: ['saint-of-forge-and-fire'] },
  feats: [
    { id: 'forge-spells', n: 'Заклинания домена', en: 'Domain Spells', spells: domainSpells([['identify', 'searing-smite'], ['heat-metal', 'magic-weapon'], ['elemental-weapon', 'protection-from-energy'], ['fabricate', 'wall-of-fire'], ['animate-objects', 'creation']]) },
    { id: 'forge-bonus-proficiencies', n: 'Дополнительные владения', en: 'Bonus Proficiencies', mods: [...HEAVY, { k: 'prof.tool.smiths-tools' }] },
    {
      // в конце продолжительного отдыха касанием: немагический доспех или оружие становится +1 до конца следующего продолжительного отдыха
      id: 'blessing-of-the-forge', n: 'Благословение кузни', en: 'Blessing of the Forge',
      acts: [
        { id: 'blessing-of-the-forge', n: 'Благословение кузни: оружие', cost: 'free', when: 'rest-long', use: { n: 1, on: 'long' }, range: 'touch', eff: { dur: 'special', end: 'rest-long', weapon: { not: 'magic', other: true }, mods: [{ k: 'atk.weapon', v: 1 }, { k: 'dmg.weapon', v: 1 }, { k: 'atk.magic' }] }, note: 'в конце продолжительного отдыха: немагическое оружие получает +1 к атаке и урону до конца следующего продолжительного отдыха' },
        { id: 'blessing-of-the-forge-armor', n: 'Благословение кузни: доспех', cost: 'free', when: 'rest-long', pay: [{ res: 'blessing-of-the-forge' }], range: 'touch', tgt: { n: 1, self: true }, eff: { dur: 'special', end: 'rest-long', mods: [{ k: 'ac', v: 1, if: 'armor:light|medium|heavy' }] }, note: 'в конце продолжительного отдыха, вместо оружия: немагический доспех получает +1 к КД до конца следующего продолжительного отдыха' },
      ],
    },
    {
      // ритуал на час за канал: немагический предмет из металла до 100 зм ценой (оружие, доспех, 10 боеприпасов, инструменты…), металл ценой предмета расходуется
      id: 'artisans-blessing', n: 'Божественный канал: Благословение ремесленника', en: "Channel Divinity: Artisan's Blessing",
      acts: [{ id: 'artisans-blessing', n: 'Благословение ремесленника', cost: '1 h', pay: CHANNEL, note: 'немагический предмет с металлом до 100 зм; нужен металл той же цены (монеты годятся)' }],
    },
    // сопротивление огню; в тяжёлом доспехе +1 к КД
    { id: 'soul-of-the-forge', n: 'Душа кузни', en: 'Soul of the Forge', mods: [{ k: 'res.fire' }, { k: 'ac', v: 1, if: 'armor:heavy' }] },
    divineStrike('forge', 'fire'),
    // иммунитет к огню; в тяжёлом доспехе — сопротивление дробящему, колющему и рубящему урону немагических атак
    {
      id: 'saint-of-forge-and-fire', n: 'Святой кузни и огня', en: 'Saint of Forge and Fire',
      mods: [{ k: 'imm.fire' }, ...['blunt', 'pierce', 'slash'].map((t) => ({ k: `res.${t}`, if: 'armor:heavy & vs:nonmagical' }))],
    },
  ],
};

/** @type {any} */
export const graveDomain = {
  id: 'grave-domain', n: 'Домен Упокоения', en: 'Grave Domain', book: 'xge', page: 19, cls: CLERIC,
  levels: { 1: ['grave-spells', 'circle-of-mortality', 'eyes-of-the-grave'], 2: ['path-to-the-grave'], 6: ['sentinel-at-deaths-door'], 8: ['grave-potent'], 17: ['keeper-of-souls'] },
  feats: [
    { id: 'grave-spells', n: 'Заклинания домена', en: 'Domain Spells', spells: domainSpells([['bane', 'false-life'], ['gentle-repose', 'ray-of-enfeeblement'], ['revivify', 'vampiric-touch'], ['blight', 'death-ward'], ['antilife-shell', 'raise-dead']]) },
    {
      // лечение существа с 0 хитов — кости по максимуму; «Уход за умирающим» (вне счёта), бонусным действием, дальность 30 футов
      id: 'circle-of-mortality', n: 'Круг смертности', en: 'Circle of Mortality',
      mods: [{ k: 'heal.max', if: 'target:dying' }],
      spells: [{ id: 'spare-the-dying', how: 'known', cls: CLERIC, time: 'bonus', range: 30 }],
      note: '«Уход за умирающим» — бонусным действием и на дальность 30 футов',
    },
    {
      // действием: до следующего хода знаете, где нежить в 60 футах, не за полным укрытием и не под защитой от прорицания
      id: 'eyes-of-the-grave', n: 'Глаза могилы', en: 'Eyes of the Grave',
      acts: [{ id: 'eyes-of-the-grave', n: 'Глаза могилы', cost: 'action', use: WIS_USES, area: { shape: 'emanation', size: 60 }, eff: { dur: 'next-turn-end' }, note: 'где нежить в 60 футах, не за полным укрытием; кто она — не узнаёте' }],
    },
    {
      // действием за канал: существо в 30 футах уязвимо ко всему урону следующей атаки, что по нему попадёт (до конца вашего следующего хода)
      id: 'path-to-the-grave', n: 'Божественный канал: Путь в могилу', en: 'Channel Divinity: Path to the Grave',
      acts: [{ id: 'path-to-the-grave', n: 'Путь в могилу', cost: 'action', pay: CHANNEL, range: 30, tgt: { n: 1 }, eff: { dur: 'next-turn-end', foe: { vul: true } }, note: 'следующая попавшая по цели атака: уязвимость ко всему её урону; проклятие снимается' }],
    },
    {
      // реакцией: существо в 30 футах (вы или другое), которое видите, получает критическое попадание — оно становится обычным
      id: 'sentinel-at-deaths-door', n: 'Страж у врат смерти', en: "Sentinel at Death's Door",
      acts: [{ id: 'sentinel-at-deaths-door', n: 'Страж у врат смерти', cost: 'reaction', when: ['hit', 'ally-hit'], use: WIS_USES, range: 30, note: 'только против критического попадания: оно становится обычным' }],
    },
    potentSpellcasting('grave'),
    {
      // видимый враг в 60 футах умирает — вы или существо на выбор в 60 футах восстанавливает хиты, равные числу Костей хитов врага;
      // только если вы не недееспособны; снова — с начала вашего следующего хода. Запрета на нежить и конструктов в книге нет.
      id: 'keeper-of-souls', n: 'Хранитель душ', en: 'Keeper of Souls',
      acts: [{ id: 'keeper-of-souls', n: 'Хранитель душ', cost: 'free', use: { n: 1, on: 'round' }, range: 60, tgt: { n: 1, self: true }, upTo: { n: 40, ask: 'Сколько Костей хитов у погибшего врага?' }, heal: 'n', note: 'видимый враг в 60 футах умер — вы или существо на выбор в 60 футах восстанавливает хиты по числу его Костей хитов; если вы не недееспособны; снова — с начала вашего следующего хода' }],
    },
  ],
};

/** @type {any} */
export const orderDomain = {
  id: 'order-domain', n: 'Домен Порядка', en: 'Order Domain', book: 'tce', page: 31, cls: CLERIC,
  levels: { 1: ['order-spells', 'order-bonus-proficiencies', 'voice-of-authority'], 2: ['orders-demand'], 6: ['embodiment-of-the-law'], 8: ['order-strike'], 17: ['orders-wrath'] },
  feats: [
    { id: 'order-spells', n: 'Заклинания домена', en: 'Domain Spells', spells: domainSpells([['command', 'heroism'], ['hold-person', 'zone-of-truth'], ['mass-healing-word', 'slow'], ['compulsion', 'locate-creature'], ['commune', 'dominate-person']]) },
    { id: 'order-bonus-proficiencies', n: 'Дополнительные владения', en: 'Bonus Proficiencies', mods: HEAVY, choose: [skillPick('order-skill', ['intimidation', 'persuasion'])] },
    {
      // наложив на союзника заклинание 1 круга и выше, — он может реакцией сразу совершить одну атаку оружием по видимому вами существу
      id: 'voice-of-authority', n: 'Голос власти', en: 'Voice of Authority',
      acts: [{ id: 'voice-of-authority', n: 'Голос власти', cost: 'free', when: 'cast', if: 'lvl:1', note: 'заклинание 1 круга и выше на союзника: он реакцией совершает атаку оружием по существу, которое вы видите; несколько союзников — выбираете одного' }],
    },
    {
      // действием за канал: существа в 30 футах на выбор — спасбросок Мудрости; провал — очарованы до конца вашего следующего хода или урона, можно заставить выронить предмет
      id: 'orders-demand', n: 'Божественный канал: Требование порядка', en: "Channel Divinity: Order's Demand",
      acts: [{ id: 'orders-demand', n: 'Требование порядка', cost: 'action', pay: CHANNEL, area: { shape: 'emanation', size: 30 }, save: { ab: 'wis' }, cond: [{ id: 'charmed', dur: 'next-turn-end' }], note: 'существа на выбор, которые видят или слышат вас; очарование кончается от урона; провалившие могут выронить предмет' }],
    },
    {
      // заклинание очарования 1 круга и выше временем «действие» — бонусным действием
      id: 'embodiment-of-the-law', n: 'Воплощение закона', en: 'Embodiment of the Law',
      acts: [{ id: 'embodiment-of-the-law', n: 'Воплощение закона', cost: 'free', when: 'cast', if: 'school:enchantment & lvl:1 & time:action', use: WIS_USES, alter: [{ k: 'time', v: 'bonus' }], note: 'заклинание очарования 1 круга и выше, накладываемое действием, — бонусным действием' }],
    },
    divineStrike('order', 'psy'),
    {
      // нанеся в свой ход урон Божественным ударом, — проклятие до начала вашего следующего хода: следующий попавший союзник +2к8
      // психической энергией. Только от Божественного удара (не от Благословенных ударов); раз в ход.
      id: 'orders-wrath', n: 'Гнев порядка', en: "Order's Wrath",
      acts: [{ id: 'orders-wrath', n: 'Гнев порядка', cost: 'free', when: 'my-hit', if: 'turn:own & atk:weapon', needs: 'order-divine-strike', use: { n: 1, on: 'turn' }, eff: { id: 'orders-wrath', dur: '1 round', end: 'turn-start', acts: [{ id: 'orders-wrath-ally', n: 'Гнев порядка: удар союзника', cost: 'free', dmg: [{ d: '2d8', t: 'psy' }], note: 'первый союзник, попавший атакой по проклятой цели; потом снимите проклятие' }] }, note: 'после урона Божественным ударом в свой ход цель проклята до начала вашего следующего хода: следующий союзник, попавший по ней атакой, наносит +2к8; проклятие снимается' }],
    },
  ],
};

/** @type {any} */
export const peaceDomain = {
  id: 'peace-domain', n: 'Домен Мира', en: 'Peace Domain', book: 'tce', page: 32, cls: CLERIC,
  levels: { 1: ['peace-spells', 'implement-of-peace', 'emboldening-bond'], 2: ['balm-of-peace'], 6: ['protective-bond'], 8: ['peace-potent'], 17: ['expansive-bond'] },
  feats: [
    { id: 'peace-spells', n: 'Заклинания домена', en: 'Domain Spells', spells: domainSpells([['heroism', 'sanctuary'], ['aid', 'warding-bond'], ['beacon-of-hope', 'sending'], ['aura-of-purity', 'otilukes-resilient-sphere'], ['greater-restoration', 'rarys-telepathic-bond']]) },
    { id: 'implement-of-peace', n: 'Орудие мира', en: 'Implement of Peace', choose: [skillPick('peace-skill', ['insight', 'performance', 'persuasion'])] },
    {
      // действием: число существ до бонуса мастерства в 30 футах (можно себя) связаны на 10 минут; рядом (30 футов) друг с другом — раз в ход +1к4 к атаке, проверке или спасброску
      id: 'emboldening-bond', n: 'Ободряющая связь', en: 'Emboldening Bond',
      acts: [{ id: 'emboldening-bond', n: 'Ободряющая связь', cost: 'action', use: PB_USES, range: 30, tgt: { n: 'pb', self: true }, eff: { dur: '10 min', spend: true, mods: ['atk', 'check', 'save'].map((k) => ({ k: `${k}.all`, v: '1d4' })) }, note: 'связанный в 30 футах от другого связанного: раз в ход +1к4 к атаке, проверке или спасброску' }],
    },
    {
      // действием за канал: двигаетесь до своей скорости без провоцированных атак; каждое существо на выбор в 5 футах на пути — 2к6 + Мудрость хитов (раз каждое)
      id: 'balm-of-peace', n: 'Божественный канал: Бальзам мира', en: 'Channel Divinity: Balm of Peace',
      acts: [{ id: 'balm-of-peace', n: 'Бальзам мира', cost: 'action', pay: CHANNEL, tgt: { self: false, many: true }, heal: 'max(1, 2d6 + mod.wis)', note: 'движение до своей скорости без провоцированных атак; лечит каждое выбранное существо, мимо которого прошли в 5 футах, один раз' }],
    },
    {
      // реакцией: связанный получает урон — другой связанный в 30 футах телепортируется к нему (5 футов) и получает весь урон сам
      id: 'protective-bond', n: 'Защитная связь', en: 'Protective Bond',
      acts: [{ id: 'protective-bond', n: 'Защитная связь', cost: 'reaction', when: 'ally-damage', range: 30, takes: { ask: true, half: 'step(clvl, 1:0, 17:1)' }, note: 'связанный в 30 футах телепортируется к раненому связанному и принимает весь урон: приняли вы — впишите, сколько; с 17 уровня у принявшего к нему сопротивление' }],
    },
    potentSpellcasting('peace'),
    // Ободряющая и Защитная связь — на 60 футов; принявший урон за другого может получить сопротивление ему
    { id: 'expansive-bond', n: 'Обширная связь', en: 'Expansive Bond', lifts: ['emboldening-bond', 'protective-bond'], note: 'дальность связей 60 футов; Защитная связь: принимающий урон может получить сопротивление ему' },
  ],
};

/** @type {any} */
export const twilightDomain = {
  id: 'twilight-domain', n: 'Домен Сумерек', en: 'Twilight Domain', book: 'tce', page: 34, cls: CLERIC,
  levels: { 1: ['twilight-spells', 'twilight-bonus-proficiencies', 'eyes-of-night', 'vigilant-blessing'], 2: ['twilight-sanctuary'], 6: ['steps-of-night'], 8: ['twilight-strike'], 17: ['twilight-shroud'] },
  feats: [
    { id: 'twilight-spells', n: 'Заклинания домена', en: 'Domain Spells', spells: domainSpells([['faerie-fire', 'sleep'], ['moonbeam', 'see-invisibility'], ['aura-of-vitality', 'leomunds-tiny-hut'], ['aura-of-life', 'greater-invisibility'], ['circle-of-power', 'mislead']]) },
    { id: 'twilight-bonus-proficiencies', n: 'Дополнительные владения', en: 'Bonus Proficiencies', mods: [...MARTIAL, ...HEAVY] },
    {
      // тёмное зрение 300 футов; действием поделиться им с существами до Мудрости (не меньше 1) в 10 футах на час; раз в продолжительный отдых или за любую ячейку
      id: 'eyes-of-night', n: 'Ночное зрение', en: 'Eyes of Night', mods: [{ k: 'sense.darkvision', v: 300 }],
      acts: [{ id: 'eyes-of-night', n: 'Поделиться ночным зрением', cost: 'action', use: { n: 1, on: 'long' }, range: 10, tgt: { n: 'max(1, mod.wis)' }, payAlt: [{ slot: 1 }], eff: { dur: '1 h' }, note: 'тёмное зрение 300 футов на час; снова — за ячейку любого круга' }],
    },
    {
      // действием: одно существо (можно себя) — преимущество на следующую инициативу
      id: 'vigilant-blessing', n: 'Бдительное благословение', en: 'Vigilant Blessing',
      acts: [{ id: 'vigilant-blessing', n: 'Бдительное благословение', cost: 'action', range: 'touch', tgt: { n: 1, self: true }, eff: { dur: 'special', once: true, mods: [{ k: 'adv.init' }] }, note: 'преимущество на следующий бросок инициативы; кончается при броске или при новом благословении' }],
    },
    {
      // действием за канал: сфера сумерек 30 футов вокруг вас на минуту; существо на выбор, заканчивающее ход в ней: 1к6 + уровень жреца временных хитов или конец очарования/испуга
      id: 'twilight-sanctuary', n: 'Божественный канал: Сумеречное святилище', en: 'Channel Divinity: Twilight Sanctuary',
      acts: [{ id: 'twilight-sanctuary', n: 'Сумеречное святилище', cost: 'action', pay: CHANNEL, range: 'self', area: { shape: 'emanation', size: 30 }, eff: { id: 'twilight-sanctuary', dur: '1 min', end: 'incapacitated', acts: [{ id: 'twilight-sanctuary-hp', n: 'Святилище: временные хиты', cost: 'free', tgt: { n: 1, self: true }, thp: '1d6 + clvl', note: 'вам или другому выбранному существу, которое закончило ход в сфере; вместо хитов — конец очарования или испуга' }, { id: 'twilight-sanctuary-cure', n: 'Святилище: снять страх или чары', cost: 'free', tgt: { n: 1, self: true }, cure: ['charmed', 'frightened'], cureOne: true, note: 'вам или другому выбранному существу, которое закончило ход в сфере, вместо временных хитов: кончается один эффект, от которого оно очаровано или испугано' }] }, note: 'каждое выбранное существо, заканчивая ход в сфере: временные хиты или конец очарования или испуга; тусклый свет' }],
    },
    {
      // бонусным действием в тусклом свете или темноте: скорость полёта, равная скорости ходьбы, на минуту
      id: 'steps-of-night', n: 'Шаги ночи', en: 'Steps of Night',
      acts: [{ id: 'steps-of-night', n: 'Шаги ночи', cost: 'bonus', use: PB_USES, tgt: { self: 'only' }, eff: { dur: '1 min', mods: [{ k: 'speed.fly', v: 'speed.walk' }] }, note: 'только в тусклом свете или темноте' }],
    },
    divineStrike('twilight', 'rad'),
    // в Сумеречном святилище вы и союзники за половинным укрытием
    { id: 'twilight-shroud', n: 'Сумеречный покров', en: 'Twilight Shroud', lifts: ['twilight-sanctuary'], mods: [{ k: 'ac', v: 2, if: 'act:twilight-sanctuary' }, { k: 'save.dex', v: 2, if: 'act:twilight-sanctuary' }], note: 'вы и союзники в сфере Сумеречного святилища — за половинным укрытием' },
  ],
};

/** Домены других книг по порядку выхода. @type {any[]} */
export const domainsOther = [deathDomain, arcanaDomain, forgeDomain, graveDomain, orderDomain, peaceDomain, twilightDomain];
