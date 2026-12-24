// Два-три слова на плитку варианта при создании героя: чем он отличается от соседних.
// Полный текст варианта лежит на своём месте (words.js, features, races…) и виден под списком.
// У народа и предыстории слова собирает engine/ui/create/about.js: прибавки к характеристикам и навыки.

/** Миры; у приключения подписью стоит его мир. @type {Record<string, string>} */
export const campHints = {
  any: 'видно всё из всех книг',
  fr: 'самый частый мир',
  greyhawk: 'классический',
  eberron: 'магия и машины',
  ravnica: 'город-мир',
  theros: 'боги и мифы',
  exandria: 'магия времени',
  strixhaven: 'университет магии',
  krynn: 'война с драконами',
  spelljammer: 'корабли между мирами',
  planes: 'двери на все планы',
  'adv-wbtw': 'страна фей',
  'adv-cos': 'готический ужас',
  'adv-kftgv': 'ограбления',
  'adv-jttrc': 'разные миры',
};

/** @type {Record<string, string>} */
export const classHints = {
  barbarian: 'ярость и живучесть',
  bard: 'песни и магия',
  cleric: 'лечит и карает',
  druid: 'природа и звери',
  fighter: 'оружие и доспехи',
  monk: 'удары руками, ци',
  paladin: 'клятва и кара',
  ranger: 'охота и следы',
  rogue: 'хитрость и скрытность',
  sorcerer: 'врождённая магия',
  warlock: 'договор с силой',
  wizard: 'книга заклинаний',
  artificer: 'магия и механизмы',
};

/** Путь, который выбирают на первом уровне. @type {Record<string, string>} */
export const subHints = {
  'draconic-bloodline': 'чешуя, стихия, крылья',
  'wild-magic': 'хаос и удача',
  'divine-soul': 'магия жреца, крылья',
  'shadow-magic': 'тьма и гончая',
  'storm-sorcery': 'ветер и молния',
  'aberrant-mind': 'псионика, чужие мысли',
  'clockwork-soul': 'порядок и защита',
  'lunar-sorcery': 'фазы луны',
  'knowledge-domain': 'языки, науки, видения',
  'life-domain': 'сильное лечение',
  'light-domain': 'огонь и сияние',
  'nature-domain': 'звери и растения',
  'tempest-domain': 'гром и молния',
  'trickery-domain': 'иллюзии и скрытность',
  'war-domain': 'лишние атаки',
  'death-domain': 'некротический урон',
  'arcana-domain': 'магия волшебника',
  'forge-domain': 'оружие и доспехи',
  'grave-domain': 'спасает умирающих',
  'order-domain': 'направляет союзников',
  'peace-domain': 'узы союзников',
  'twilight-domain': 'зрение во тьме',
  archfey: 'чары и страх',
  fiend: 'огонь и живучесть',
  'great-old-one': 'телепатия',
  undying: 'трудно умереть',
  celestial: 'лечит светом',
  hexblade: 'бой оружием',
  fathomless: 'щупальце и холод',
  genie: 'сосуд и стихии',
  undead: 'устрашающий облик',
};

/** Боевой стиль и способ получить характеристики. @type {Record<string, string>} */
export const optHints = {
  archery: '+2 к атаке издалека',
  defense: '+1 КД в доспехе',
  dueling: '+2 к урону одной рукой',
  'great-weapon-fighting': 'переброс 1 и 2 урона',
  protection: 'прикрыть соседа щитом',
  'two-weapon-fighting': 'вторая рука бьёт сильнее',
  'gen:array': '15, 14, 13, 12, 10, 8',
  'gen:buy': '27 очков',
  'gen:roll': 'кубики решают',
  'gen:manual': 'числа назвал мастер',
};
