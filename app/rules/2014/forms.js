// ОБЛИКИ редакции 2014 одним списком: что облик меняет, а что остаётся (Алексей 2026-12-23: «для всех возможных обликов
// вообще в игре»). Ядро (engine/core/forms.js) спрашивает только эту запись и не помнит, какой облик что разрешает.
// Новый облик без записи здесь не пройдёт проверку (tests/rules/forms.test.js). Сверка — app/srd/5.1 (Wild Shape,
// Beast Spells, Archdruid, Polymorph, True Polymorph, Shapechange, Gaseous Form) и книги умений.

/**
 * Облако (SRD 5.1, «Gaseous Form»: заклинание и зелье): только полёт 10 футов, сопротивление немагическому урону, не
 * говорит, не берёт и не применяет вещи, не атакует и не колдует.
 */
export const CLOUD = [
  { k: 'no.attack' }, { k: 'no.cast' }, { k: 'no.speech' }, { k: 'no.item' }, { k: 'speed.only.fly', v: 10 }, { k: 'hover' },
  { k: 'res.all', if: 'vs:nonmagical' }, { k: 'adv.save-str' }, { k: 'adv.save-dex' }, { k: 'adv.save-con' },
];

/** @type {import('../../engine/format/types.js').Forms} */
export const forms = {
  /**
   * ЧУЖОЕ ТЕЛО (state.form): тело, хиты и класс доспеха существа. Вид тела — form.kind у умения или заклинания.
   *  self — умения класса, расы и черт остаются, если новое тело к ним физически способно (needs ниже);
   *  mind — свои Интеллект, Мудрость, Харизма и владения;
   *  gear — вещи: melt — слились с телом и не действуют; ask — по выбору игрока (слились или надеты и работают);
   *  gearOn — что стоит, пока игрок не выбрал;
   *  hold — надетым можно и пользоваться (палочка, зелье, оружие), а не только носить его;
   *  hands — руки: no — нет, creature — если они есть у самого существа (handed); voice — речь: no — нет, creature — если говорит само существо;
   *  cast — заклинания: no — нельзя; flag — только с умением cast.form («Заклинания зверя»), и тогда лишь заклинания
   *  класса list и без материальных компонентов mat ('free' — «Архидруид»: дешёвые нерасходуемые не нужны); yes — можно.
   */
  kinds: {
    // SRD 5.1, Druid, «Wild Shape»; «Beast Spells» (18 ур.), «Archdruid» (20 ур.)
    wild: { self: true, mind: true, gear: 'ask', gearOn: false, hold: false, hands: 'creature', voice: 'no', cast: 'flag', list: 'druid' },
    // SRD 5.1, «Polymorph», «True Polymorph»: вся статистика существа, снаряжение сливается
    poly: { self: false, mind: false, gear: 'melt', gearOn: false, hold: false, hands: 'no', voice: 'no', cast: 'no' },
    // SRD 5.1, «Animal Shapes»: числа зверя, но свои Интеллект, Мудрость и Харизма; вещи сливаются с телом
    shapes: { self: false, mind: true, gear: 'melt', gearOn: false, hold: false, hands: 'no', voice: 'no', cast: 'no' },
    // SRD 5.1, «Shapechange»: ум и умения свои, снаряжение по выбору, речь — если существо говорит
    shape: { self: true, mind: true, gear: 'ask', gearOn: true, hold: true, hands: 'creature', voice: 'creature', cast: 'yes' },
    // Heroes of Faerûn, с. 42, «Boon of Fluid Forms»: числа существа; ум, хиты, владения и речь свои, из умений класса — только заклинания
    mask: { self: false, mind: true, gear: 'ask', gearOn: true, hold: true, hands: 'creature', voice: 'yes', cast: 'yes' },
  },

  /**
   * СВОЁ ТЕЛО, НО ДРУГОЕ: эффект умения, заклинания или вещи, с которым герой действует иначе. Хиты, числа и вещи свои
   * (меняет их сам эффект), а набор плиток «Боя» у такого облика отдельный: первыми встают его собственные действия.
   * Чего облик не даёт делать — изменениями самого эффекта: no.cast, no.attack, no.item, no.speech.
   */
  looks: [
    // друид
    'starry-form-archer', 'starry-form-chalice', 'starry-form-dragon', 'symbiotic-entity',
    // варвар: Путь зверя; воин: Рунный рыцарь
    'beast-bite', 'beast-claws', 'beast-tail', 'giants-might',
    // чародей: Аберрантный разум, Теневая магия
    'revelation-sight', 'revelation-fly', 'revelation-swim', 'revelation-slick', 'umbral-form',
    // колдун: Нежить. Призрачной походки Фантома и астрального тела монаха здесь нет нарочно (Алексей 2026-12-24):
    // тело своё, лист не переворачивается, у обоих своё окно (ui/tabs/souls.js, ui/tabs/astral.js)
    'form-of-dread', 'spirit-projection',
    // монах: «Пустое тело»
    'empty-body',
    // паладин: облики клятв 20 уровня
    'avenging-angel', 'elder-champion', 'holy-nimbus', 'living-legend',
    // расы: шифтеры, аасимары
    'beasthide-shifting', 'longtooth-shifting', 'swiftstride-shifting', 'wildhunt-shifting',
    'radiant-soul', 'radiant-consumption', 'necrotic-shroud',
    // заклинания
    'alter-self', 'gaseous-form', 'guardian-of-nature', 'tashas-otherworldly-guise', 'tensers-transformation',
    'wind-walk-cloud', 'draconic-transformation', 'investiture-of-flame', 'investiture-of-ice', 'investiture-of-stone', 'investiture-of-wind',
    // вещи
    'potion-of-gaseous-form-use', 'potion-of-aqueous-form-use', 'potion-of-dragons-majesty-use', 'nimbus-coronet-k1',
  ],

  /**
   * ОДИН ИЗ: облики, которые выбирают вместо друг друга; новый кончает прежний («Лучник» сменяет «Чашу», когти —
   * клыки). Книги умений: Круг Звёзд, Путь зверя.
   */
  one: [
    ['starry-form-archer', 'starry-form-chalice', 'starry-form-dragon'],
    ['beast-bite', 'beast-claws', 'beast-tail'],
  ],

  /** ТОЛЬКО ВНЕШНОСТЬ: числа, вещи и умения прежние, поля «Боя» те же. */
  skins: [
    'disguise-self', 'seeming', 'shapechanger', 'mantle-of-whispers', 'hide-in-plain-sight', 'libram-of-souls-and-flesh-p2',
    'crown-of-lies-b1', 'surge-41', 'surge-77',
    'blade-of-broken-mirrors-dormant-k1', 'blade-of-broken-mirrors-awakened-k1', 'blade-of-broken-mirrors-exalted-k1',
  ],

  /** У кого есть руки: ими можно схватить, взять вещь и оружие. */
  handed: [
    'ape', 'baboon', 'azer', 'dust-mephit', 'ice-mephit', 'magma-mephit', 'mud-mephit', 'smoke-mephit', 'steam-mephit', 'magmin', 'gargoyle', 'salamander',
    'galeb-duhr', 'air-myrmidon', 'earth-myrmidon', 'fire-myrmidon', 'water-myrmidon', 'zombie', 'skeleton', 'ghoul', 'ghast', 'wight', 'mummy',
    'dryad', 'pixie', 'satyr', 'sea-hag', 'boggle', 'darkling', 'darkling-elder', 'meenlock', 'quickling', 'green-hag', 'redcap', 'annis-hag', 'sprite',
    'imp', 'quasit', 'manes', 'dretch', 'rutterkin', 'bulezau', 'babau', 'shadow-demon', 'barlgura', 'vrock', 'armanite', 'maurezhi', 'hezrou', 'glabrezu',
    'bearded-devil', 'barbed-devil', 'chain-devil', 'bone-devil',
    // шаг 6 последней сверки: новые элементали, феи, исчадия, гиганты, гуманоиды
    'cinder-hulk', 'dust-hulk', 'lightning-hulk', 'mist-hulk', 'mud-hulk', 'rime-hulk', 'pech', 'four-armed-gargoyle', 'geonid', 'art-elemental-mascot', 'djinni', 'efreeti', 'dao', 'marid',
    'vampire', 'fate-hag', 'riffler', 'naiad', 'dusk-hag', 'conclave-dryad', 'wynling', 'hamadryad', 'sirene', 'faerie-borrower', 'faerie-pathlighter', 'faerie-pest', 'forlarren', 'killmoulis', 'mite',
    'screaming-devilkin', 'sludge-hag', 'alseid', 'lampad', 'oread', 'satyr-reveler', 'satyr-thornbearer', 'bheur-hag', 'nilbog', 'korred', 'leprechaun', 'nereid', 'brigganock',
    'winged-thrull', 'clay-golem', 'flesh-golem', 'iron-golem', 'stone-golem', 'shield-guardian', 'demos-magen', 'galvan-magen', 'hypnos-magen',
    'mind-flayer', 'red-slaad', 'blue-slaad', 'green-slaad', 'gray-slaad', 'death-slaad', 'deva', 'planetar', 'solar',
    'cackler', 'arcanaloth', 'cambion', 'nalfeshnee', 'marilith', 'balor', 'goristro', 'horned-devil', 'erinyes', 'ice-devil', 'pit-fiend', 'mezzoloth', 'nycaloth', 'ultroloth', 'night-hag', 'succubus', 'incubus',
    'firenewt-warlock', 'firenewt-warrior', 'hobgoblin-devastator', 'hobgoblin-iron-shadow', 'berserker', 'veteran', 'orc-war-chief', 'knight', 'githyanki-knight', 'githzerai-zerth',
    'commoner', 'goblin', 'goblin-boss', 'lizardfolk', 'lizard-queen', 'mage', 'priest', 'oni',
    'giant-ape',
  ],

  /** Умения, которые накладывают заклинание, хотя поля spell у них нет: где нельзя колдовать, нельзя и они. */
  casts: ['wild-companion'],

  /**
   * Что умению нужно от тела («если новое тело к этому физически способно»). Умения, которых здесь нет, облик оставляет.
   * Знак * в конце — все умения с таким началом.
   */
  needs: {
    // речь, песня, приказ вслух
    voice: [
      'bardic-inspiration', 'song-of-rest', 'countercharm', 'cutting-words', 'peerless-skill', 'mantle-of-inspiration', 'enthralling-performance',
      'mantle-of-majesty*', 'unbreakable-majesty', 'words-of-terror', 'mantle-of-whispers*', 'shadow-lore', 'unsettling-words',
      'infectious-inspiration', 'universal-speech', 'performance-of-creation', 'animating-performance', 'tales-from-beyond*', 'spirit-session',
      'inspiring-leader-speech', 'commanding-rally', 'rallying-cry', 'inspiring-surge', 'man-rally', 'man-commanders-strike', 'man-commanding-presence',
      'champion-challenge', 'emissary-of-peace', 'master-of-nature', 'bolstering-rally',
      'panache', 'taunt',
    ],
    // вещь в руках: священный символ, книга, инструмент, оружие, щит, доспех, амулет
    gear: [
      'drawmijs-instant-summons-crush', 'swift-quiver-shots',
      'infuse-*', 'warding-maneuver', 'spiked-retribution', 'barb-surge-4', 'lifedrinker',
      'turn-undead', 'harness-divine-power', 'paladin-harness-divine-power', 'preserve-life', 'radiance-of-the-dawn', 'charm-animals-and-plants',
      'arcane-abjuration', 'orders-demand', 'twilight-sanctuary', 'turn-the-unholy', 'turn-the-faithless', 'abjure-enemy', 'abjure-the-extraplanar',
      'sacred-weapon', 'artisans-blessing', 'blessing-of-the-forge*',
      'sneak-attack',
      'wizardly-quill', 'awakened-ritual', 'awakened-type', 'manifest-mind*', 'master-scrivener', 'one-with-the-word', 'master-transmuter*',
      'bottled-respite', 'pact-weapon', 'eldritch-smite', 'bond-of-the-talisman', 'talisman-*', 'rebuke-of-the-talisman',
      'tinker-*', 'the-right-tool-for-the-job', 'experimental-elixir*', 'arcane-armor', 'thunder-gauntlets', 'defensive-field', 'lightning-launcher*',
      'perfected-guardian-pull', 'eldritch-cannon', 'arcane-firearm', 'steel-defender', 'steel-defender-revive', 'arcane-jolt-*',
      'propulsion-gauntlet', 'magical-strength-*', 'mind-sharpener', 'radiant-weapon-*', 'repulsion-shield-push', 'winding-path-step', 'spell-refueling',
      'armor-spikes', 'spiked-grapple', 'elemental-cleaver*', 'agile-parry', 'kenseis-shot*', 'deft-strike', 'sharpen-the-blade', 'unerring-accuracy',
      'blade-flourish', 'defensive-flourish', 'slashing-flourish', 'mobile-flourish', 'masters-*', 'defensive-duelist-parry',
      'crossbow-expert-shot', 'great-weapon-master-cleave', 'polearm-master-butt', 'shield-master-*', 'protection', 'interception', 'poisoner-coat', 'orcish-fury-die', 'precise-strike-*',
      'chromatic-infusion', 'shot-*', 'curving-shot', 'healer-tend', 'healer-raise', 'fast-hands',
      'poisoner-brew', 'poisoner-hit', 'chef-meal', 'chef-treats', 'chef-treat', 'cunning-artisan*', 'eerie-token', 'medical-intuition-tool', 'warding-intuition-tool', 'ever-hospitable-tool',
      'artisans-intuition-tool', 'windwrights-intuition-tool', 'tireless-precision-tool', 'poisonous-skin-blade',
      'cloud-rune', 'fire-rune', 'frost-rune', 'stone-rune', 'hill-rune', 'storm-rune', 'soul-trinket*', 'eerie-token',
      'spiritual-focus',
    ],
    // свободная рука
    hands: [
      'wristpocket-*', 'healing-hands-2022', 'use-object', 'stabilize', 'grapple', 'magic-stone-throw', 'flame-blade-hit', 'shadow-blade-hit', 'produce-flame-throw', 'holy-weapon-burst',
      'deflect-missiles*', 'weapon-bond-*', 'psychic-blade*', 'man-disarming-attack', 'man-quick-toss', 'man-brace',
      'tavern-brawler-grab', 'stone-throw', 'mage-hand-legerdemain', 'spell-thief', 'minor-alchemy',
    ],
    // своё тело: рога, пасть, панцирь, хвост, железы своей расы
    body: [
      'breath-weapon*', 'metallic-breath-weapon', 'repulsion-breath', 'chameleon-carapace', 'shape-self*', 'dexterous-feet', 'glide',
      'charge-2022', 'hungry-jaws-2022*', 'beasthide-shifting-2022', 'longtooth-shifting-2022', 'longtooth-fangs-2022', 'swiftstride-shifting-2022', 'swiftstride-step-2022', 'wildhunt-shifting-2022', 'shapechanger-2022', 'draconic-cry',
      'shell-defense', 'goring-rush', 'hammering-horns', 'hungry-jaws', 'hungry-jaws-thp', 'vampiric-bite', 'vampiric-bite-drain',
      'acid-spit', 'charge', 'daunting-roar', 'dragon-wings', 'dragon-fear-roar', 'protective-wings', 'rabbit-hop',
      'beasthide-shifting', 'longtooth-shifting', 'swiftstride-shifting', 'wildhunt-shifting',
      'beast-bite', 'beast-claws', 'beast-tail', 'bite', 'bite-heal', 'claws', 'tail', 'tail-swipe', 'shapechanger', 'grovel-cower-and-beg',
    ],
  },

  /**
   * То же для умений без кнопки («работает само»): чего телу не хватает, чтобы умение что-то давало. Что видно по самой
   * записи, ядро находит само (bodyFeat в engine/core/forms.js): даёт только заклинания — cast, только владение
   * оружием, доспехами или инструментами — gear, только чувства — body. Здесь остальное. self — о самом превращении.
   */
  passive: {
    cast: [
      '*-extra-spells', 'metamagic', 'sorcerous-versatility', 'cantrip-versatility', 'cleric-cantrip-versatility', 'eldritch-versatility',
      'cantrip-formulas', 'spell-mastery', 'circle-spells-land', 'signature-spells', 'mystic-arcanum-*', 'ranger-spellcasting-focus', 'magical-secrets', 'additional-magical-secrets',
      'psionic-sorcery', 'moon-fire', 'waxing-and-waning', 'divine-magic', 'lunar-embodiment', 'mighty-summoner', 'improved-war-magic',
      'abjuration-savant', 'conjuration-savant', 'divination-savant', 'enchantment-savant', 'evocation-savant', 'illusion-savant', 'necromancy-savant',
      'transmutation-savant', 'improved-abjuration', 'focused-conjuration', 'durable-summons', 'expert-divination', 'split-enchantment', 'potent-cantrip',
      'empowered-evocation', 'improved-minor-illusion', 'undead-thralls', '*-potent', '*-potent-spellcasting', 'disciple-of-life', 'blessed-healer',
      'supreme-healing', 'reaper', 'improved-reaper', 'spell-breaker', 'arcane-initiate', 'arcane-mastery', 'circle-of-mortality', 'celestial-cantrips',
      'magical-ambush', 'share-spells', 'thousand-forms', 'misty-wanderer', 'fey-reinforcements', 'guiding-whispers', 'mystical-connection',
      'alchemical-savant', 'elemental-adept', 'spell-sniper*', 'war-caster', 'ritual-caster*', 'magic-initiate*', 'light-bearer', 'flames-of-phlegethos',
      'artificer-initiate', 'metamagic-adept', 'natural-illusionist',
    ],
    gear: [
      'fighting-style', 'paladin-fighting-style', 'ranger-fighting-style', 'swords-fighting-style', 'additional-fighting-style', 'fighting-initiate',
      'martial-versatility', 'paladin-martial-versatility', 'ranger-martial-versatility', 'monk-tool', 'bard-instruments', 'artificer-tools',
      'artificer-firearms', 'tool-expertise', 'magic-item-*', 'spell-storing-item', 'student-of-war', 'arcane-shot', 'ever-ready-shot', 'rune-carver',
      'master-of-runes', 'path-of-the-kensei', 'kensei-*', 'training-in-war-and-song', 'implements-of-mercy', 'armor-modifications', 'fortified-position',
      'chemical-mastery', 'pact-boon', 'sanctuary-vessel', 'star-map', 'use-magic-device', 'dwarf-tool-proficiency', 'dwarven-speed', 'rogue-expertise-thieves-tools',
      'reveler-instrument', 'dual-wielder', 'medium-armor-master', 'weapon-master', 'gunner', 'gaming', 'music', 'channel-divinity',
      'paladin-channel-divinity', 'destroy-undead', 'dedicated-weapon', 'archery', 'sharpshooter', 'crossbow-expert', 'infuse-item',
      'armor-model', 'perfected-armor', 'arcane-recovery',
    ],
    hands: ['artificers-lore', 'gifted-scribe', 'expert-forgery', 'cunning-artisan', 'born-to-the-saddle', 'mounted-combatant', 'makers-gift'],
    voice: [
      'font-of-inspiration', 'superior-inspiration', 'combat-inspiration', 'unfailing-inspiration', 'creative-crescendo', 'mote-of-potential',
      'magical-inspiration', 'silver-tongue', 'mimicry', 'speech-of-beast-and-leaf', 'speech-of-the-woods', 'actor', 'emissary-of-the-sea',
      'friend-of-the-sea', 'infiltration-expertise', 'impostor',
    ],
    body: [
      'natural-armor', '*-natural-armor', 'cats-claws', 'talons', 'leonin-claws', 'tortle-claws', 'horns', 'hooves', 'ram', 'trunk', 'long-limbed',
      'grappling-appendages', 'amphibious', 'grung-amphibious', 'limited-amphibiousness', 'hold-breath', 'tortle-hold-breath', 'unending-breath',
      'child-of-the-sea', 'manta-glide*', 'nimble-climber*', 'underwater-adaptation*', 'winged', 'carapace', 'flight', 'fairy-flight', 'owlin-flight',
      'spider-climb', 'silent-feathers', 'integrated-protection', 'poisonous-skin', 'standing-leap', 'water-dependency', 'mirthful-leaps', 'equine-build',
      'keen-smell', 'half-elf-swim', 'half-elf-fleet-of-foot', 'drow-sunlight-sensitivity', 'duergar-sunlight-sensitivity', 'kobold-sunlight-sensitivity',
      'stone-camouflage',
    ],
    self: ['wild-shape-improvement', 'circle-forms', 'druid-circle'],
  },
};
