// Происхождения чародея из «Котла Таши со всякой всячиной»: Аберрантный разум, Заводная душа.
// Внесено заново из правил (тред D1), сверено с dnd.su (класс 101-sorcerer).

const SORC = 'sorcerer';

/**
 * Заклинание подкласса: известно, не считается в лимите; при каждом новом уровне чародея одно такое можно
 * заменить заклинанием того же круга нужной школы из списка чародея, колдуна или волшебника.
 * @param {string} id @param {number} at @param {string[]} schools @param {object} [more]
 */
const known = (id, at, schools, more = {}) => ({
  id, how: 'known', cls: SORC, at, swap: { schools, lists: ['sorcerer', 'warlock', 'wizard'] }, ...more,
});

// ——— Аберрантный разум ———

const DIV_ENCH = ['divination', 'enchantment'];

/**
 * «Псионическое чародейство» (с 6 уровня): заклинание 1+ круга из «Псионических заклинаний» можно наложить
 * за единицы, равные кругу; тогда без вербального, соматического и нерасходуемого материального компонента.
 * @param {string} id @param {number} at
 */
const psionic = (id, at) =>
  known(id, at, DIV_ENCH, { payAlt: [{ res: 'sorcery-points', n: 'slot', at: 6 }], alter: [{ k: 'comp', v: 'VSM', if: 'pay:alt' }] });

/**
 * Одно из преимуществ «Откровения во плоти»: каждое — 1 единица, несколько можно взять одним бонусным действием (combo).
 * @param {string} id @param {string} n @param {any[]} mods @param {string} [note]
 */
const flesh = (id, n, mods, note = '') => ({
  id: `revelation-${id}`, n, cost: 'bonus', combo: true, pay: [{ res: 'sorcery-points', n: 1 }],
  eff: { id: 'revelation-in-flesh', dur: '10 min', mods }, ...(note ? { note } : {}),
});

/** @type {any} */
export const aberrantMind = {
  id: 'aberrant-mind', n: 'Аберрантный разум', en: 'Aberrant Mind', book: 'tce', cls: SORC,
  levels: { 1: ['psionic-spells', 'telepathic-speech'], 6: ['psionic-sorcery', 'psychic-defenses'], 14: ['revelation-in-flesh'], 18: ['warping-implosion'] },
  feats: [
    {
      // Таблица «Псионические заклинания»: 1 — расщепление разума, руки Хадара, диссонирующий шёпот;
      // 3 — умиротворение, обнаружение мыслей; 5 — голод Хадара, послание; 7 — Чёрные щупальца,
      // призыв духа аберрации; 9 — ментальная связь, телекинез.
      id: 'psionic-spells', n: 'Псионические заклинания', en: 'Psionic Spells',
      spells: [
        known('mind-sliver', 1, DIV_ENCH),
        psionic('arms-of-hadar', 1), psionic('dissonant-whispers', 1),
        psionic('calm-emotions', 3), psionic('detect-thoughts', 3),
        psionic('hunger-of-hadar', 5), psionic('sending', 5),
        psionic('evards-black-tentacles', 7), psionic('summon-aberration', 7),
        psionic('rarys-telepathic-bond', 9), psionic('telekinesis', 9),
      ],
    },
    {
      // Бонусным действием — телепатическая связь с одним видимым существом в 30 футах.
      id: 'telepathic-speech', n: 'Телепатическая речь', en: 'Telepathic Speech',
      acts: [{
        id: 'telepathic-speech', cost: 'bonus', range: 30, tgt: { n: 1 }, eff: { id: 'telepathic-speech', dur: 'special', end: 'incapacitated' },
        note: 'длится минут — уровень чародея; действует в милях — модификатор Харизмы (не меньше 1); нужен общий язык',
      }],
    },
    { id: 'psionic-sorcery', n: 'Псионическое чародейство', en: 'Psionic Sorcery', note: 'Псионические заклинания можно оплатить единицами чародейства вместо ячейки' },
    // Сопротивление психической энергии; преимущество на спасброски от очарования и испуга.
    { id: 'psychic-defenses', n: 'Психическая защита', en: 'Psychic Defenses', mods: [{ k: 'res.psy' }, { k: 'adv.save', if: 'vs:charmed|frightened' }] },
    {
      // Бонусным действием, по 1 единице за каждое преимущество, на 10 минут.
      id: 'revelation-in-flesh', n: 'Откровение во плоти', en: 'Revelation in Flesh',
      acts: [
        flesh('sight', 'Видеть невидимое', [{ k: 'sense.invisible', v: 60 }], 'кроме тех, кто за полным укрытием'),
        flesh('fly', 'Полёт', [{ k: 'speed.fly', v: 'speed.walk' }, { k: 'hover' }]),
        flesh('swim', 'Плавание', [{ k: 'speed.swim', v: 'speed.walk * 2' }, { k: 'breathe.water' }]),
        flesh('slick', 'Скользкое тело', [], 'проходит в щель в 1 дюйм без протискивания; 5 футов движения — вырваться из немагических пут или захвата'),
      ],
    },
    {
      // Действием телепорт до 120 футов; существа в 30 футах от прежнего места — спасбросок Силы, 3к10 силовым полем
      // и притягивание к месту (успех — половина урона). Раз до продолжительного отдыха или за 5 единиц.
      id: 'warping-implosion', n: 'Искажающий взрыв', en: 'Warping Implosion',
      acts: [{
        id: 'warping-implosion', cost: 'action', use: { n: 1, on: 'long' }, payAlt: [{ res: 'sorcery-points', n: 5 }],
        range: 120, area: { shape: 'emanation', size: 30 }, save: { ab: 'str', half: true }, dmg: [{ d: '3d10', t: 'force' }],
        tags: ['teleport'], note: 'круг — вокруг места, откуда вы исчезли; при провале существо притягивает к этому месту',
      }],
    },
  ],
};

// ——— Заводная душа ———

const ABJ_TRANS = ['abjuration', 'transmutation'];

/** @type {any} */
export const clockworkSoul = {
  id: 'clockwork-soul', n: 'Заводная душа', en: 'Clockwork Soul', book: 'tce', cls: SORC,
  levels: { 1: ['clockwork-magic', 'restore-balance'], 6: ['bastion-of-law'], 14: ['trance-of-order'], 18: ['clockwork-cavalcade'] },
  feats: [
    {
      // Таблица «Заводные заклинания»: 1 — сигнал тревоги, защита от зла и добра; 3 — подмога, малое восстановление;
      // 5 — рассеивание магии, защита от энергии; 7 — свобода перемещения, призыв духа конструкта;
      // 9 — высшее восстановление, силовая стена.
      id: 'clockwork-magic', n: 'Заводная магия', en: 'Clockwork Magic',
      spells: [
        known('alarm', 1, ABJ_TRANS), known('protection-from-evil-and-good', 1, ABJ_TRANS),
        known('aid', 3, ABJ_TRANS), known('lesser-restoration', 3, ABJ_TRANS),
        known('dispel-magic', 5, ABJ_TRANS), known('protection-from-energy', 5, ABJ_TRANS),
        known('freedom-of-movement', 7, ABJ_TRANS), known('summon-construct', 7, ABJ_TRANS),
        known('greater-restoration', 9, ABJ_TRANS), known('wall-of-force', 9, ABJ_TRANS),
      ],
    },
    {
      // Видимое существо в 60 футах бросает к20 с преимуществом или помехой — реакцией бросок идёт без них.
      // Раз — бонус мастерства, все возвращаются после продолжительного отдыха.
      id: 'restore-balance', n: 'Восстановление баланса', en: 'Restore Balance',
      acts: [{ id: 'restore-balance', cost: 'reaction', when: 'adv-roll', range: 60, use: { n: 'pb', on: 'long' }, note: 'бросок идёт без преимущества и помехи' }],
    },
    {
      // Действием 1–5 единиц: щит из стольких же к8 на вас или видимое существо в 30 футах — до продолжительного отдыха
      // или следующего использования. Получая урон, защищённый тратит сколько угодно костей и уменьшает урон на выпавшее.
      id: 'bastion-of-law', n: 'Бастион закона', en: 'Bastion of Law',
      acts: [{
        id: 'bastion-of-law', cost: 'action', pay: [{ res: 'sorcery-points', n: 'n', min: 1, max: 5 }], range: 30, tgt: { n: 1, self: true },
        eff: {
          id: 'bastion-of-law', dur: 'special', end: 'rest-long',
          acts: [{ id: 'bastion-of-law-ward', cost: 'free', when: 'damage', roll: '(n)d8', less: 'roll', note: 'тратит сколько угодно оставшихся костей щита; урон меньше на выпавшее' }],
        },
        note: 'новое использование заменяет прежний щит',
      }],
    },
    {
      // Бонусным действием на минуту: атаки по вам без преимущества; «9» и ниже на к20 атаки, проверки, спасброска — как «10».
      // Раз до продолжительного отдыха или за 5 единиц.
      id: 'trance-of-order', n: 'Медитация порядка', en: 'Trance of Order',
      acts: [{
        id: 'trance-of-order', cost: 'bonus', use: { n: 1, on: 'long' }, payAlt: [{ res: 'sorcery-points', n: 5 }],
        eff: { id: 'trance-of-order', dur: '1 min', mods: [{ k: 'noadv.attacked' }, { k: 'roll.min.attack', v: 10 }, { k: 'roll.min.check', v: 10 }, { k: 'roll.min.save', v: 10 }] },
      }],
    },
    {
      // Действием духи порядка в кубе 30 футов вокруг вас: до 100 хитов делятся между существами по выбору, чинятся предметы,
      // кончаются заклинания 6 круга и ниже на выбранных. Раз до продолжительного отдыха или за 7 единиц.
      id: 'clockwork-cavalcade', n: 'Заводная кавалькада', en: 'Clockwork Cavalcade',
      acts: [{
        id: 'clockwork-cavalcade', cost: 'action', use: { n: 1, on: 'long' }, payAlt: [{ res: 'sorcery-points', n: 7 }],
        range: 'self', area: { shape: 'cube', size: 30 }, tgt: { self: true, many: true, share: true }, heal: 100,
        note: '100 хитов делятся между существами по выбору; чинит предметы целиком в кубе; заканчивает заклинания 6 круга и ниже на выбранных',
      }],
    },
  ],
};
