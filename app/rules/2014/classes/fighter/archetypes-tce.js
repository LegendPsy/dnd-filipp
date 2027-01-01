// Воинские архетипы «Котла Таши со всякой всячиной»: Пси-воин (стр. 42), Рыцарь рун (стр. 44).
// Внесено заново из правил (этап F, воин). Сверка: английский оригинал (зеркало 5etools, class-fighter.json, источник TCE).

const FIGHTER = 'fighter';
/** Кость псионической энергии: к6, к8 с 5, к10 с 11, к12 с 17 уровня. */
const PSI = [{ res: 'psionic-energy' }];
const PSI_DC = '8 + pb + mod.int';

/** @type {any} */
export const psiWarrior = {
  id: 'psi-warrior', n: 'Пси-воин', en: 'Psi Warrior', book: 'tce', page: 42, cls: FIGHTER,
  levels: { 3: ['psionic-power'], 7: ['telekinetic-adept'], 10: ['guarded-mind'], 15: ['bulwark-of-force'], 18: ['telekinetic-master'] },
  feats: [
    {
      // костей вдвое больше бонуса мастерства; возвращаются после продолжительного отдыха; бонусным действием одна — раз до короткого отдыха
      id: 'psionic-power', n: 'Псионическая сила', en: 'Psionic Power',
      res: [{ id: 'psionic-energy', n: 'Кости псионической энергии', max: 'pb * 2', on: 'long', die: 'step(clvl, 3:6, 5:8, 11:10, 17:12)' }],
      acts: [
        // реакцией: ты или видимое существо в 30 футах получает урон — меньше на кость + Интеллект (не меньше 1)
        { id: 'protective-field', n: 'Защитное поле', cost: 'reaction', when: ['damage', 'ally-damage'], range: 30, pay: PSI, roll: 'max(1, 1d(die) + mod.int)', less: 'roll', note: 'урон меньше на выпавшее, не меньше чем на 1' },
        // раз в свой ход, попав по цели в 30 футах оружием: кость + Интеллект урона силовым полем
        { id: 'psionic-strike', n: 'Псионический удар', cost: 'free', if: 'atk:weapon & !atk:unarmed & turn:own', when: 'my-hit', pay: PSI, use: { n: 1, on: 'turn' }, dmg: [{ d: '1d(die) + mod.int', t: 'force' }], note: 'раз в свой ход; цель в 30 футах, урон оружием прошёл' },
        // действием: предмет до Большого размера или согласное существо (не ты) в 30 футах — на 30 футов; крошечный предмет — в руку или из руки
        { id: 'telekinetic-movement', n: 'Сдвинуть мыслью', cost: 'action', range: 30, use: { n: 1, on: 'short' }, payAlt: PSI, note: 'по горизонтали, вертикали или обоим; в свободное видимое место' },
        // бонусным действием вернуть одну потраченную кость; снова — после короткого или продолжительного отдыха
        { id: 'psi-replenish', n: 'Вернуть кость псионической энергии', cost: 'bonus', use: { n: 1, on: 'short' }, hook: 'regain-one', note: 'одна потраченная кость возвращается' },
      ],
      note: 'бонусным действием вернуть одну потраченную кость — раз до короткого или продолжительного отдыха',
    },
    {
      id: 'telekinetic-adept', n: 'Адепт-телекинетик', en: 'Telekinetic Adept',
      acts: [
        // бонусным действием до конца хода скорость полёта вдвое больше скорости ходьбы
        { id: 'psi-powered-leap', n: 'Псионический прыжок', cost: 'bonus', use: { n: 1, on: 'short' }, payAlt: PSI, eff: { id: 'psi-powered-leap', dur: 'special', end: 'turn-end', mods: [{ k: 'speed.fly', v: 'speed.walk * 2' }] } },
        // урон Псионическим ударом — спасбросок Силы, провал: сбита с ног или отброшена на 10 футов
        { id: 'telekinetic-thrust', n: 'Телекинетический толчок', cost: 'free', if: 'atk:weapon & !atk:unarmed & turn:own', when: 'my-hit', needs: 'psionic-strike', save: { ab: 'str', dc: PSI_DC }, note: 'вместе с Псионическим ударом; провал — сбить с ног или сдвинуть на 10 футов по горизонтали' },
      ],
    },
    {
      // сопротивление психической энергии; ход начат очарованным или испуганным — кость, и все такие эффекты кончаются
      id: 'guarded-mind', n: 'Защищённый разум', en: 'Guarded Mind',
      mods: [{ k: 'res.psy' }],
      acts: [{ id: 'guarded-mind', n: 'Защищённый разум', cost: 'free', when: 'turn-start', if: 'cond:charmed|frightened', pay: PSI, cure: ['charmed', 'frightened'], note: 'кончаются все эффекты, которые очаровывают или пугают' }],
    },
    {
      // бонусным действием: существа в 30 футах (Интеллект, не меньше одного, можно себя) — укрытие наполовину на минуту
      id: 'bulwark-of-force', n: 'Оплот силы', en: 'Bulwark of Force',
      acts: [{ id: 'bulwark-of-force', n: 'Оплот силы', cost: 'bonus', use: { n: 1, on: 'long' }, payAlt: PSI, range: 30, tgt: { n: 'max(1, mod.int)', self: true },
        eff: { id: 'bulwark-of-force', dur: '1 min', end: 'incapacitated', mods: [{ k: 'ac', v: 2 }, { k: 'save.dex', v: 2 }] }, note: 'укрытие наполовину: +2 к КД и спасброскам Ловкости; с другим укрытием не складывается' }],
    },
    {
      // «Телекинез» без компонентов, Интеллект; раз до продолжительного отдыха или за кость; пока держишь концентрацию — бонусным действием атака оружием
      id: 'telekinetic-master', n: 'Мастер телекинеза', en: 'Telekinetic Master',
      spells: [{ id: 'telekinesis', how: 'innate', ab: 'int', use: { n: 1, on: 'long' }, payAlt: PSI }],
      acts: [{ id: 'telekinetic-master-attack', n: 'Атака при телекинезе', cost: 'bonus', if: 'act:telekinesis', grant: { n: 1, only: 'weapon' }, note: 'одна атака оружием в каждый свой ход, пока держите концентрацию на «Телекинезе»' }],
      note: 'без компонентов',
    },
  ],
};

/** @type {any} */
export const runeKnight = {
  id: 'rune-knight', n: 'Рунный рыцарь', en: 'Rune Knight', book: 'tce', page: 44, cls: FIGHTER,
  levels: { 3: ['rune-knight-proficiencies', 'giants-might', 'rune-carver'], 7: ['runic-shield'], 10: ['great-stature'], 15: ['master-of-runes'], 18: ['runic-juggernaut'] },
  feats: [
    // инструменты кузнеца и Великаний язык
    { id: 'rune-knight-proficiencies', n: 'Дополнительные владения', en: 'Bonus Proficiencies', mods: [{ k: 'prof.tool.smiths-tools' }, { k: 'lang.giant' }] },
    {
      // бонусным действием на минуту: Большой (если меньше и есть место), преимущество на проверки и спасброски Силы,
      // раз в ход +1к6 урона атакой оружием или безоружным ударом (1к8 с 10, 1к10 с 18); раз — бонус мастерства до продолжительного отдыха
      id: 'giants-might', n: 'Мощь великана', en: "Giant's Might",
      acts: [
        {
          id: 'giants-might', n: 'Мощь великана', cost: 'bonus', use: { n: 'pb', on: 'long' },
          eff: { id: 'giants-might', dur: '1 min', mods: [{ k: 'size.min', v: 3 }, { k: 'adv.check-str' }, { k: 'adv.save-str' }] },
          note: 'вы становитесь Большим, если были меньше и хватает места, вместе со всем, что на вас надето; с 18 уровня можно Огромным, тогда досягаемость +5 футов',
        },
        { id: 'giants-might-hit', n: 'Удар великана', cost: 'free', when: 'my-hit', if: 'act:giants-might & atk:weapon|unarmed & turn:own', use: { n: 1, on: 'turn' }, dmg: [{ d: '1d(step(clvl, 3:6, 10:8, 18:10))', t: 'weapon' }], note: 'раз в ход' },
      ],
    },
    {
      // руны: 2 на 3 уровне, ещё по одной на 7, 10, 15; на каждом новом уровне воина одну можно заменить
      id: 'rune-carver', n: 'Резьба рун', en: 'Rune Carver',
      choose: [{ id: 'runes', n: 'Руны', from: { grp: 'rune' }, count: { 3: 2, 7: 1, 10: 1, 15: 1 }, swap: 'level' }],
      note: 'после продолжительного отдыха каждая известная руна наносится на свою вещь: оружие, доспех, щит, украшение или то, что вы носите или держите в руке',
    },
    {
      // реакцией: по видимому существу в 60 футах попали — атакующий перебрасывает к20; раз — бонус мастерства до продолжительного отдыха
      id: 'runic-shield', n: 'Рунический щит', en: 'Runic Shield',
      acts: [{ id: 'runic-shield', n: 'Рунический щит', cost: 'reaction', when: 'ally-hit', range: 60, use: { n: 'pb', on: 'long' }, note: 'атакующий перебрасывает к20 и берёт новый бросок' }],
    },
    // рост +3к4 дюйма; кость Мощи великана к8
    { id: 'great-stature', n: 'Великий рост', en: 'Great Stature', lifts: ['giants-might'], note: 'вы вырастаете на 3к4 дюйма; кость «Мощи великана» к8' },
    { id: 'master-of-runes', n: 'Мастер рун', en: 'Master of Runes', note: 'каждую руну можно пробудить дважды до короткого или продолжительного отдыха (формула use у рун)' },
    { id: 'runic-juggernaut', n: 'Рунический джаггернаут', en: 'Runic Juggernaut', lifts: ['giants-might'], mods: [{ k: 'size.min', v: 4, if: 'act:giants-might' }, { k: 'reach', v: 5, if: 'act:giants-might' }], note: 'кость «Мощи великана» к10; можно стать Огромным, досягаемость +5 футов' },
  ],
};
