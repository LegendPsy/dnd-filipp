// КАЖДЫЙ ВИД ПРИБАВКИ И ГДЕ ИГРОК О НЁМ УЗНАЁТ. Вид прибавки — ключ из словаря MODS (engine/format/dict.js).
// Завёл новый вид — добавь его сюда: какое окно или дело его показывает, в каком файле и каким словом он там читается.
// Без строки проверка tests/rules/promise-kinds.test.js не пройдёт: прибавка, которую никто не читает, — пустое обещание.
// Строка: [виды], где видно, файл, что в нём искать. Файл null — у вида нет своего места, игрок видит само умение под его именем
// («Особенности» или карточка вещи); таких видов должно быть как можно меньше.

/** @type {Array<[string[], string, string|null, string?]>} */
export const KINDS = [
  // характеристики, КД, хиты, скорость
  [['ab.<ab>', 'ab.<ab>.min', 'ab.<ab>.cap', 'ab.<ab>.max', 'ab.<ab>.top'], '«Персонаж»: характеристики', 'ui/tabs/character.js', 'scores?.'],
  [['ac', 'ac.calc', 'ac.natural', 'ac.armor.none', 'ac.min', 'ac.dex.medium'], 'щит в шапке и окно «Класс доспеха»', 'ui/tabs/top.js', 's.ac'],
  [['hp.max', 'hp.max.mul', 'hp.max.keep'], 'сердце хитов в шапке', 'ui/tabs/top.js', 'hp.max'],
  [['speed.<move>', 'speed.<move>.add', 'speed.mul', 'speed.mul.<move>', 'speed.max', 'speed.dash', 'speed.only.<move>'], '«Персонаж»: скорость', 'ui/tabs/character.js', '.speed'],
  [['hover'], '«Призванные»: «парит» рядом со скоростью; у героя — слова эффекта', 'ui/tabs/summon.js', '.hover'],
  [['size', 'size.min'], '«Персонаж»: окно «Скорость», строка «Размер», и слова эффекта', 'ui/tabs/character.js', 's.size'],
  [['armor.str.none'], 'скорость в тяжёлом доспехе без нужной Силы', 'ui/tabs/character.js', '.speed'],
  [['pb.add'], '«Персонаж»: бонус мастерства', 'ui/tabs/character.js', 's.pb'],
  [['carry.mul'], '«Предметы»: полоска «Груз»', 'ui/tabs/bag2.js', 'sheet.carry'],

  // спасброски, проверки, навыки
  [['save.<ab>', 'save.all', 'save.prof.<ab>', 'save.fail.<ab>'], 'левая шторка: спасброски', 'ui/side.js', '.saves'],
  [['check.<ab>', 'check.all', 'check.half', 'check.half.up.<ab>'], 'левая шторка: проверки характеристик', 'ui/side.js', '.checks'],
  [['skill.<skill>', 'skill.prof.<skill>', 'skill.exp.<skill>', 'skill.or.<skill>', 'skill.up.<skill>', 'check.exp.<ab>', 'stealth.armor', 'stealth.armor.medium'], 'левая шторка: навыки', 'ui/side.js', '.skills'],
  [['init'], 'бросок инициативы', 'ui/side.js', 'init'],
  [['passive.<skill>'], '«Персонаж»: пассивные чувства', 'ui/tabs/character.js', '.passive'],
  [['check.fail'], 'окно броска: «без этого чувства — провал»', 'ui/tray-boost.js', 'check.fail'],
  [['save.death', 'save.conc'], 'бросок: спасбросок от смерти, концентрация', 'core/rolls.js', 'save.conc'],

  // к20: преимущества, переброс, границы
  [['adv.<roll>', 'dis.<roll>', 'noadv.<roll>', 'nodis.<roll>'], 'окно броска: «С преимуществом», «С помехой» и почему', 'ui/tray-boost.js', 'adv'],
  [['roll.min.<roll>', 'total.min.<roll>', 'd20.set.<roll>', 'third.<roll>', 'luck.<roll>', 'fate.<roll>'], 'сам бросок: кубик и итог', 'core/rolls.js', 'total.min.'],
  [['d20.reroll1', 'd20.reroll1.off'], 'сам бросок: единица перебрасывается', 'core/dice.js', 'reroll1'],

  // атака и урон
  [['atk.<atk>', 'dmg.<atk>', 'dmg.dice.<atk>', 'weapon.ab', 'weapon.ab.ranged', 'weapon.finesse.<weapon>', 'weapon.prof', 'monk.weapon.<weapon>', 'improvised.prof', 'dmg.offhand.mod',
    'weapon.type.<dmg>', 'weapon.storm', 'weapon.die', 'weapon.dice', 'weapon.dice.mul', 'martial.die', 'unarmed.die', 'unarmed.type.<dmg>', 'unarmed.ab', 'unarmed.ab.<ab>'], 'плитка и окно атаки: попадание и урон', 'ui/tabs/fight.js', '.dmg'],
  [['attacks', 'twf.heavy', 'twf.off', 'weapon.light'], 'бой: сколько атак и можно ли второй рукой', 'core/actions.js', '.attacks'],
  [['mastery.<weapon>'], 'окно атаки: «Мастерство», и что свойство делает после попадания или промаха', 'ui/tabs/fight.js', 'masteryWord'],
  [['atk.magic'], 'удар магический: сопротивление обычному оружию его не держит', 'core/actions.js', '.magic'],
  [['crit.range'], 'бросок атаки: с какого числа крит', 'core/rolls.js', '.crit'],
  [['crit.dice'], 'урон при критическом попадании: лишние кости', 'core/actions.js', 'critDice'],
  [['dmg.die.min'], 'урон: кость не ниже', 'core/actions.js', 'dmg.die.min'],
  [['dmg.reroll'], 'окно урона: «Перебросить»', 'ui/tray-boost.js', 'dmg.reroll'],
  [['dmg.savage'], 'окно урона: второй бросок костей', 'ui/tabs/fight.js', '.savage'],
  [['dmg.twice.opp'], 'окно урона провоцированной атаки: второй бросок костей', 'ui/tabs/fight.js', '.oppTwice'],
  [['power.attack'], 'окно атаки: «−5 к попаданию, +10 к урону»', 'ui/tabs/fight.js', '.power'],
  [['reach', 'unarmed.reach', 'weapon.thrown'], 'окно атаки: досягаемость и дальность', 'ui/tabs/fight.js', '.reach'],
  [['range.long', 'range.near', 'cover.ignore'], 'окно атаки: строка про расстояние и укрытие', 'ui/tabs/fight.js', 'cover.ignore'],
  [['weapon.returns'], 'окно атаки: брошенное возвращается', 'ui/tabs/fight.js', '.returns'],
  [['ammo.none'], 'окно атаки: боеприпасы', 'ui/tabs/fight.js', '.ammo'],
  [['loading.none'], 'бой: «одна атака за действие»', 'core/actions.js', '.one'],
  [['foe.unseen'], 'бросок по врагу, которого не видно', 'core/foes.js', 'foe.unseen'],
  [['ignore.res.<dmg>'], 'окно урона: «сопротивление не мешает»', 'core/actions.js', 'ignore.res.'],

  // заклинания
  [['spell.dc', 'spell.atk'], '«Персонаж»: Сложность и атака заклинаний', 'ui/tabs/character.js', '.dc'],
  [['spell.range', 'spell.range.mul', 'spell.range.add'], 'окно заклинания: дистанция', 'ui/tabs/fight.js', '.range'],
  [['conc.keep'], 'концентрация держится сама', 'core/life.js', 'conc.keep'],
  [['conc.awake'], 'концентрация не падает от оглушения и недееспособности', 'core/life.js', 'conc.awake'],
  [['save.half.cantrip'], 'окно заговора: «при успехе половина»', 'ui/tabs/fight.js', '.half'],
  [['spell.two'], 'бой: второе заклинание в ход', 'core/actions.js', 'spell.two'],
  [['cantrip.attack'], 'бой: заговор вместо атаки', 'core/actions.js', 'cantrip.attack'],
  [['only.cantrip'], 'отказ: «только заговоры»', 'core/actions.js', 'only.cantrip'],
  [['cast.hurts'], 'накладывание ранит', 'core/actions.js', 'cast.hurts'],
  [['cast.form'], 'заклинания в облике', 'core/forms.js', 'cast.form'],
  [['cast.nocomp'], 'карточка заклинания: строка «Нужны» без голоса, жестов и материала', 'ui/words.js', 'cast.nocomp'],
  [['sum.hp', 'sum.res.<dmg>'], '«Призванные»: хиты и сопротивления существа', 'core/summons.js', 'sum.hp'],
  [['cast.somatic.full', 'cast.opportunity'], 'само умение под своим именем', null],
  [['ritual.book'], 'окно заклинания: «Ритуалом»', 'core/ritual.js', 'ritualBook'],
  [['copy.half.<school>'], 'переписать заклинание: время и деньги', 'core/book.js', 'copyHalf'],
  [['prep.<var>'], 'окно подготовки: сколько заклинаний', 'ui/prep.js', '.max'],

  // урон по герою и защита
  [['res.<dmg>', 'res.all', 'res.<dmg>.or', 'imm.<dmg>', 'vuln.<dmg>', 'vuln.all', 'cimm.<cond>', 'immune.<tag>'], '«Персонаж»: «Защита»', 'ui/tabs/character.js', '.vuln'],
  [['thp.add'], 'сердце хитов: сколько временных хитов пришло', 'core/life.js', 'thp.add'],
  [['dmg.taken'], 'окно раны: сколько вычесть', 'ui/tabs/fight.js', 'dmg.taken'],
  [['dmg.void.<dmg>'], 'рана: урон уходит в оболочку', 'core/life.js', 'dmg.void.'],
  [['crit.taken.near'], 'рана вплотную: критическая', 'core/life.js', 'critTakenNear'],

  // хиты, отдых, смерть
  [['heal.spell', 'heal.back', 'heal.max', 'heal.mine.max', 'heal.reroll', 'heal.die.min', 'heal.more'], 'лечение: сколько хитов', 'core/actions.js', 'heal.back'],
  [['rest.short.dc'], 'окно «Отдых»: строка о спасброске перед коротким отдыхом', 'ui/rest.js', 'restSave'],
  [['hd.heal.min', 'hd.reroll', 'hd.max', 'hd.heal.add', 'hd.heal.mul', 'exh.short'], 'отдых: кости хитов и истощение', 'core/time.js', 'hdHealAdd'],
  [['rest.long.h'], 'окно «Отдых»: сколько часов', 'ui/rest.js', 'rest.long.h'],
  [['zero.awake', 'zero.hold'], 'на нуле хитов', 'core/life.js', 'zeroHold'],
  [['death.stable.auto'], 'начало хода на нуле хитов', 'core/time.js', 'autoStable'],
  [['jump.run'], '«Персонаж»: окно «Скорость», строка о прыжке', 'ui/tabs/character.js', 'jump.run'],
  [['stand.cost'], '«Действует сейчас»: сколько стоит подняться', 'ui/now.js', 'stand'],
  [['surprise.rage'], 'захваченный врасплох впадает в ярость', 'core/actions.js', 'surprise.rage'],

  // напоминания словами: у каждой минуты своё окно, это держит tests/rules/says.test.js
  [['say.dmg', 'say.spell', 'say.<say>'], 'строка-напоминание в ту минуту, когда решают', 'core/says.js', 'say.'],

  // чувства, языки, владения
  [['sense.<sense>', 'sense.<sense>.add', 'sense.<sense>.or', 'sense.<sense>.else'], '«Персонаж»: чувства', 'ui/tabs/character.js', '.senses'],
  [['lang.<lang>'], '«Отыгрыш»: языки', 'ui/tabs/talk2.js', 'sheet.langs'],
  [['prof.armor.<armor>', 'prof.weapon.<weapon>', 'prof.tool.<tool>', 'tool.exp.<tool>'], '«Персонаж»: владения', 'ui/tabs/character.js', 'toolsExp'],
  [['prof.worn'], 'надетый доспех без владения не мешает', 'core/derive.js', 'prof.worn'],
  [['breathe.water'], 'слова эффекта и вещи: «дышите под водой»', 'ui/eff-words.js', 'breathe.water'],
  [['hand.free', 'hand.light'], 'захват без свободной руки', 'core/actions.js', 'handFree'],
  [['no.<act>'], 'отказ: чего сейчас нельзя', 'core/ctx.js', 'no.'],

  // запасы
  [['pool.<choice>', 'back.<res>.<rest>', 'uses.<res>', 'free.<res>'], '«Запасы»: сколько осталось и когда вернётся', 'core/derive.js', "'back.'"],
  [['x.<var>', 'x.<var>.add'], 'число внутри другого умения', 'ui/level-words.js', 'x.'],
];

/**
 * Прибавки с условием, которого лист не знает («немагическим оружием», «под открытым небом»): игроку о них говорит или спрашивает окно.
 * В окне броска к20 это происходит само, остальные окна названы здесь: вид, где сказано, файл, что в нём искать.
 * Слово 'условие' значит: в файле обязано стоять само условие (список «где» у скорости).
 * @type {Array<[RegExp, string, string, string]>}
 */
export const ASKED = [
  [/^(res|imm|vuln)\./, 'окно раны: «Урон немагический?»', 'ui/tabs/fight.js', 'function askedOf'],
  [/^cimm\./, '«Персонаж»: «Защита», состояние с условием', 'ui/tabs/character.js', 'cimm\\.(.+)'],
  [/^dmg\.taken$/, 'окно раны: «урон меньше на 3, если…»', 'ui/tabs/fight.js', 'function cutsOf'],
  [/^ac$/, 'окно «Класс доспеха»: «Прибавится само, если»', 'core/acups.js', "h.k !== 'ac'"],
  [/^speed\./, '«Персонаж»: окно «Скорость»', 'ui/tabs/character.js', 'условие'],
  [/^(crit\.range|dmg\.all)$/, 'удар по отмеченной цели: крит с 19, прибавка к урону', 'core/actions.js', "foeMods(sh, ['crit.range']"],
  [/^heal\.max$/, 'лечение упавшего: «наибольшее на костях»', 'core/heal-full.js', "'heal.max'"],
  [/^say\./, 'напоминание в окне урона', 'core/actions.js', "'say.dmg'"],
];
