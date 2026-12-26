// СПИСОК ЭФФЕКТОВ: то, что решает человек. Остальное собирает rows.js из правил приложения.
// Правило Алексея (2026-12-25 и 26): эффект есть там, где что-то произошло, изменилось или с чем-то взаимодействует; нет там,
// где только читают, листают или настраивают. Причина «не нужен» пишется словами у каждой строки.
// Новое событие в словаре EVENTS или новый элемент каталога без строки здесь не пропустит tests/rules/fx-list.test.js.
import { ABILITY_NAMES, CONDITIONS, DAMAGE, SKILLS, TRIGGERS } from '../../engine/format/dict.js';

/** Мигов у дела бывает несколько: заклинание легло, держится, бьёт. */
export const BEATS = {
  use: 'применили', on: 'начало действовать', hold: 'держим концентрацией', roll: 'удар и урон', later: 'ранит потом', heal: 'лечение', change: 'меняет бросок', less: 'гасит урон',
  auto: 'срабатывает само', summon: 'призыв', form: 'смена облика', temp: 'временные хиты', cure: 'снимает состояние', back: 'возвращает запас', thing: 'вещь появилась или сменилась',
  table: 'выпала строка таблицы', alter: 'меняет заклинание', onme: 'легло на вас', event: 'случилось', off: 'кончилось',
};
/** Те же общие действия, но своим способом: у плута «Хитрое действие», у гоблина «Шустрый побег». Третье — что играет сейчас.
 * @type {[RegExp, string, Now][]} */
export const ACTS_COMMON = [[/^Рывок$/, 'Рывок', 'common'], [/^Отход$/, 'Отход', 'common'], [/^Засада$/, 'Засада', 'none'], [/^Уклонение$/, 'Уклонение', 'common'], [/^Помощь$/, 'Помощь', 'common'], [/^Поиск$/, 'Поиск', 'none']];
/** Умения, у которых и способ один, хотя стоят они у разных классов: рисунок у них общий (у «ударов» свой на каждый вид урона). */
export const SAME = new Set(['увертливость', 'невероятное уклонение', 'обуздание божественной силы', 'благословенные удары', 'божественный удар', 'дикий облик', 'непоколебимая стойкость']);

const cond = (/** @type {string} */ id) => /** @type {any} */ (CONDITIONS)[id]?.n || /** @type {any} */ (CONDITIONS)[id] || id;
const dmg = (/** @type {string} */ id) => /** @type {any} */ (DAMAGE)[id]?.n || /** @type {any} */ (DAMAGE)[id] || id;
/** Роды вещей: «часть|кнопка» → один рисунок на весь род. Всё, чего здесь нет, рисуется у вещи своё. @type {[RegExp, string][]} */
const KIN = [
  [/^scroll\|Прочесть$/, 'прочитали свиток заклинания, он рассыпался (дальше играет само заклинание)'], [/^mount\|/, 'вывели скакуна'], [/\|Порча руидия$/, 'порча руидия'], [/^trinket\|Что это$/, 'узнали, что за безделушка'],
  [/^ammo\|Выстрелить$/, 'выстрелили особым снарядом'], [/\|Выпала 1$/, 'на атаке выпала 1, вещь подвела'], [/\|Крит(ический.*)?$/, 'крит особым оружием'], [/^gear\|Яд на оружии$/, 'яд на клинке сработал'], [/\|Найти тайник$/, 'нашли тайник'],
];
/** Слова списка. */
export const WORDS = {
  cond: (/** @type {string} */ id) => cond(id).toLowerCase(),
  when: (/** @type {any} */ w) => [w].flat().map((x) => /** @type {any} */ (TRIGGERS)[x]).filter(Boolean).slice(0, 2).join(' или '),
  area: /** @type {Record<string, string>} */ ({ sphere: 'шар', cube: 'куб', cone: 'конус', line: 'линия', cylinder: 'столб', square: 'площадка', wall: 'стена', emanation: 'вокруг вас' }),
  kin: KIN,
  cat: /** @type {Record<string, string>} */ ({ weapon: 'Оружие', armor: 'Доспехи', shield: 'Щиты', gear: 'Снаряжение', ammo: 'Боеприпасы', potion: 'Зелья', focus: 'Фокусировки', tool: 'Инструменты', pack: 'Наборы', trade: 'Товары', gem: 'Камни', art: 'Украшения', trinket: 'Безделушки', wondrous: 'Чудесные вещи', rod: 'Жезлы', wand: 'Палочки', ring: 'Кольца', staff: 'Посохи', scroll: 'Свитки', mount: 'Скакуны' }),
  grp: /** @type {Record<string, string>} */ ({ metamagic: 'Метамагия', 'land-terrain': 'Местность круга Земли', 'bg-feature': 'Умения предысторий', 'fighting-style': 'Боевые стили', maneuver: 'Приёмы мастера боевых искусств', 'arcane-shot': 'Магические выстрелы', rune: 'Руны', 'pact-boon': 'Дары договора', invocation: 'Таинственные воззвания', 'elemental-discipline': 'Дисциплины стихий', 'artificer-infusion': 'Вливания изобретателя' }),
  /** Вещь без своего действия. @param {any} it */
  still: (it) => (it.cat === 'pack' ? 'играет событие «Набор разложен по сумке»' : /^(armor|shield|ring|wondrous|focus|weapon|rod|wand|staff)$/.test(it.cat) ? 'играют события «Вещь надели», «Настроились», «Сняли»' : 'играют события «Вещь появилась», «Потратили», «Продали»'),
  /** Записи, которых приложение не нажимает, но на столе они меняют то, что происходит: [миг, что видно, сейчас]. Найдены
   * чтением описаний всех записей без действий (2026-12-26). @type {Record<string, [string, string, ('own'|'common'|'none')?]>} */
  extra: {
    'thunderbolt-strike': ['change', 'молния отбрасывает цель на 10 футов'], 'repelling-blast': ['change', 'попавший луч отталкивает цель'], 'grasp-of-hadar': ['change', 'попавший луч подтягивает цель'], 'lance-of-lethargy': ['change', 'попавший луч замедляет цель'],
    'gravity-well': ['change', 'заклинание сдвигает цель на 5 футов'], 'controlled-chaos': ['change', 'две строки волны, берёте одну'], 'controlled-surge': ['change', 'две строки всплеска, берёте одну'], 'mystical-connection': ['change', 'две истории духов, берёте одну'],
    'mote-of-potential': ['change', 'частица у кости вдохновения лопается'], 'combat-inspiration': ['change', 'кость вдохновения уходит в урон или в защиту'], 'unfailing-inspiration': ['back', 'кость вдохновения не пропала'], 'magical-inspiration': ['change', 'кость вдохновения усиливает заклинание'],
    'legion-of-one': ['summon', 'сразу два эха', 'own'], 'improved-duplicity': ['use', 'до четырёх двойников расходятся'], 'hold-the-line': ['change', 'попадание останавливает цель'], 'relentless-avenger': ['use', 'рывок вслед за врагом'], 'mighty-swarm': ['change', 'рой сбивает с ног и прикрывает вас'],
    'instinctive-pounce': ['use', 'впадая в Ярость, бросаетесь вперёд'], 'durable-summons': ['temp', 'призванный получает 30 временных хитов'], 'share-spells': ['use', 'заклинание ложится и на спутника'],
    'flurry-of-healing-and-harm': ['change', 'удар шквала лечит или ранит'], bulwark: ['change', 'переброс достаётся и союзнику'], 'improved-war-magic': ['use', 'заклинание, а следом удар'],
  },
};

/** @typedef {'own'|'common'|'none'} Now */
/** @typedef {{k: string, grp: string, n: string, about?: string, beats?: [string, Now][], need: 'own'|'kin'|'event'|'no', why?: string, draw?: string, ev?: string[], fx?: string[]}} Hand */
/** Событие со своим рисунком: fx — имена эффектов в коде. @param {string} k @param {string} grp @param {string} n @param {string[]} ev @param {string[]} fx @param {string} [about] @returns {Hand} */
const has = (k, grp, n, ev, fx, about) => ({ k: `ev:${k}`, grp, n, ev, fx, about, beats: [['event', 'own']], need: 'own' });
/** Событие без рисунка. @param {string} k @param {string} grp @param {string} n @param {string[]} ev @param {string} about @returns {Hand} */
const gap = (k, grp, n, ev, about) => ({ k: `ev:${k}`, grp, n, ev, about, beats: [['event', 'none']], need: 'own' });
/** Эффект не нужен. @param {string} k @param {string} grp @param {string} n @param {string[]} ev @param {string} why @returns {Hand} */
const no = (k, grp, n, ev, why) => ({ k: `ev:${k}`, grp, n, ev, need: 'no', why });
/** Играет другая строка. @param {string} k @param {string} grp @param {string} n @param {string[]} ev @param {string} why @param {string[]} [fx] @returns {Hand} */
const as = (k, grp, n, ev, why, fx) => ({ k: `ev:${k}`, grp, n, ev, fx, need: 'event', why });

/** Эффекты-проводники: своего события у них нет, они приносят на «Бой» рисунок нажатой плитки. */
export const CARRY = new Set(['tile.deed']);

const HP = 'Хиты, жизнь и смерть', FIGHT = 'Ход боя', MAGIC = 'Магия и запасы', COND = 'Состояния', THING = 'Вещи и деньги', PAL = 'Призванные и облик', OWNM = 'Свои механики классов', REC = 'Записи и настройки', FIELD = 'Враги и союзники';

/** Всё, что ядро сообщает об изменениях (dict.EVENTS), по строке на случай. @type {Hand[]} */
export const EVENT_ROWS = [
  // хиты
  ...Object.keys(DAMAGE).map((t) => /** @type {Hand} */ ({ k: `ev:hit:${t}`, grp: 'Ранили: вид урона', n: `Ранили: ${dmg(t).toLowerCase()}`, about: 'сейчас рана одна и та же у любого вида урона', ev: ['hp.hit'], fx: ['body.hurt'], beats: [['event', 'common']], need: 'own' })),
  gap('hit-crit', HP, 'Ранили критически', ['hp.hit'], 'удар вдвое тяжелее обычной раны'),
  gap('hit-res', HP, 'Защита приняла удар: сопротивление, урон вдвое', ['hp.hit'], 'удар расколот, половина осыпалась'),
  gap('hit-imm', HP, 'Защита приняла удар: иммунитет, урона нет', ['hp.hit'], 'удар разбился о героя'),
  gap('hit-vuln', HP, 'Уязвимость: урон вдвое больше', ['hp.hit'], 'удар нашёл слабое место'),
  gap('hit-less', HP, 'Реакция уменьшила урон', ['hp.hit'], 'парировал, отклонил, увернулся: рисунок своего умения гасит удар'),
  gap('immune-cond', HP, 'Защита приняла удар: состояние не подействовало', ['cond.on'], 'не поддался'),
  has('ward', HP, 'Магическая защита приняла удар', ['hp.hit'], ['over.ward']), has('temp-hit', HP, 'Временные хиты приняли удар', ['hp.hit'], ['over.temp']),
  has('heal', HP, 'Вылечили', ['hp.heal'], ['body.heal']), has('temp', HP, 'Получили временные хиты', ['hp.temp'], ['body.temp']),
  has('zero', HP, 'Упали до 0 хитов', ['hp.zero'], ['body.zero']), has('rise', HP, 'Встали с 0 хитов', ['hp.heal'], ['body.rise']),
  has('stable', HP, 'Стабилизировали', ['death.stable'], ['life.stable']), has('dead', HP, 'Герой умер', ['death.dead'], ['life.dead']), has('revive', HP, 'Героя воскресили', ['hp.heal'], ['life.revive']),
  has('ill', HP, 'Заболели', ['ill.on'], ['life.ill']), has('well', HP, 'Болезнь прошла', ['ill.off'], ['life.well']),
  // состояния
  ...Object.keys(CONDITIONS).flatMap((c) => [has(`cond:${c}`, COND, `${cond(c)}: наложено`, [c === 'exhaustion' ? 'exh' : 'cond.on'], [c === 'unconscious' ? 'cond.sleep' : 'cond.on']), has(`cond:${c}:off`, COND, `${cond(c)}: прошло`, [c === 'exhaustion' ? 'exh' : 'cond.off'], [c === 'unconscious' ? 'cond.wake' : 'cond.off'])]),
  // ход боя
  has('fight-on', FIGHT, 'Начался бой', ['turn'], ['fight.on']), has('fight-off', FIGHT, 'Бой закончился', ['turn'], ['fight.off']),
  gap('turn-start', FIGHT, 'Начался мой ход: действие, бонусное и реакция вернулись', ['turn'], 'монеты хода снова полны'), gap('turn-end', FIGHT, 'Ход окончен', ['turn'], 'лист уступает ход'),
  gap('surprised', FIGHT, 'Застигнуты врасплох', ['turn'], 'первый ход пропал'),
  gap('cost', FIGHT, 'Потратили действие, бонусное действие, реакцию', ['cost'], 'монета хода гаснет от самого дела'),
  has('ready-go', FIGHT, 'Подготовленное сработало', ['use'], ['basic']), has('insp', FIGHT, 'Дали и отдали вдохновение', ['insp'], [], 'звезда падает на лист'),
  has('undo', FIGHT, 'Отменили последнее действие', ['undo'], ['ties.undo']),
  has('rest-short', FIGHT, 'Короткий отдых', ['rest'], ['rest.short']), has('rest-long', FIGHT, 'Продолжительный отдых', ['rest'], ['rest.long']), has('level', FIGHT, 'Новый уровень', ['level'], [], 'золото бьёт в ромб с числом'),
  no('time', FIGHT, 'Прошло время', ['time'], 'игровое время не считаем; кончившееся играет «Действие кончилось»'),
  // магия и запасы
  as('cast', MAGIC, 'Наложили заклинание', ['cast', 'slot.spend'], 'свой рисунок у каждого заклинания, раздел «Заклинания»; ячейка летит в плитку'),
  has('conc', MAGIC, 'Начали держать концентрацию', ['conc.start'], ['ties.focus']), has('conc-off', MAGIC, 'Концентрация прервалась', ['conc.break'], ['ties.lost']), as('conc-check', MAGIC, 'Спасбросок концентрации', ['conc.check'], 'раздел «Броски»'),
  as('act-on', MAGIC, 'Начало действовать умение', ['act.on', 'use', 'res.spend'], 'свой рисунок у каждого умения; запас летит в плитку'), has('act-off', MAGIC, 'Действие кончилось', ['act.off'], ['over.act', 'over.rage']),
  as('act-go', MAGIC, 'Ждавшая кость встала в бросок', ['act.go'], 'раздел «Броски», прибавка к броску'), has('slot-back', MAGIC, 'Ячейка вернулась', ['slot.gain'], ['spells.slot']),
  has('points', MAGIC, 'Ячейка в единицы чародейства и обратно', ['slot.gain', 'res.gain'], ['magic.toSlot', 'magic.toPoints']),
  gap('res-back', MAGIC, 'Запас вернулся: ци, вдохновение барда, кость превосходства', ['res.gain'], 'кроме отдыха: пустой запас наполнился в начале боя, от вещи, от своего умения'),
  has('prep', MAGIC, 'Подготовили и сменили заклинания', ['pick'], ['spells.prep']), has('book', MAGIC, 'Переписали заклинание в книгу', ['book.copy'], ['spells.book']), gap('book-fail', MAGIC, 'Переписать со свитка не вышло', ['book.copy'], 'свиток пропал, страница пустая'),
  gap('pick', MAGIC, 'Сделали выбор после отдыха', ['pick'], 'враг, местность, оружие кэнсэя: выбранное встало на место'), gap('mode', MAGIC, 'Выбран режим', ['mode'], 'кроме луны, брони и знамения звёзд: у них свой'),
  has('onme', MAGIC, 'Другие наложили на вас: доброе и злое', ['act.on'], ['ties.laid']), has('onme-off', MAGIC, 'Наложенное другими кончилось', ['act.off'], ['over.laid']),
  // вещи и деньги
  has('add', THING, 'Вещь появилась', ['item.add'], ['things.found']), has('drop', THING, 'Вещь выбросили, сняли или она кончилась', ['item.drop', 'item.off'], ['things.gone']), has('wear', THING, 'Вещь надели или взяли в руки', ['item.on'], ['things.worn']),
  has('attune', THING, 'Настроились на вещь', ['item.attune'], ['things.attuned']), has('unattune', THING, 'Настройка снята', ['item.attune'], ['goods.unattune']), has('study', THING, 'Изучили находку', ['item.study'], ['goods.study']),
  has('spend', THING, 'Потратили вещь из стопки', ['item.spend'], ['goods.spend']), gap('spend-cast', THING, 'Компонент сгорел в заклинании', ['item.spend'], 'жемчужина рассыпалась вместе с заклинанием'), has('sell', THING, 'Продали', ['item.sell'], ['goods.sell']), has('money', THING, 'Деньги изменились', ['money'], ['things.money']),
  has('unpack', THING, 'Набор разложен по сумке', ['item.add'], ['goods.unpack']), has('write', THING, 'Записали заклинание на свиток', ['item.write'], ['goods.scribe']), has('put', THING, 'Положили в сумку и достали', ['item.put'], ['goods.put', 'goods.take']),
  has('curse', THING, 'Проклятие сработало', ['item.curse'], ['goods.curse']), has('uncurse', THING, 'Проклятие снято', ['item.uncurse'], ['goods.uncurse']), has('charge', THING, 'Заряды потратили и вернули вручную', ['charge.spend', 'charge.gain'], ['goods.spark', 'goods.charge']),
  gap('dawn', THING, 'Заряды вещи вернулись с рассветом', ['charge.gain'], 'после продолжительного отдыха, у самой вещи'), gap('last-charge', THING, 'Последний заряд: вещь рассыпалась', ['item.gone'], 'пепел, пыль, осколки, по веществу вещи'), gap('into', THING, 'Вещь стала другой вещью', ['item.into'], 'та же вещь на глазах меняет вид'),
  gap('ready', THING, 'Взяли к бою и убрали из боя', ['item.ready'], 'оружие встаёт на «Бой»'), gap('away', THING, 'Метнули, оружие лежит', ['item.away'], 'улетело из плитки'), gap('pickup', THING, 'Подняли брошенное', ['item.pick'], 'вернулось в руку'),
  as('split', THING, 'Взяли одну штуку из стопки', ['item.split'], 'играет «Вещь надели или взяли в руки»'), no('price', THING, 'Записали цену', ['item.price'], 'запись числа'),
  // призванные и облик
  has('summon', PAL, 'Призвали', ['summon.in'], ['summon.on', 'summon.echo']), has('summon-off', PAL, 'Призванный ушёл', ['summon.out'], ['summon.off', 'pals.down']), has('pal-hp', PAL, 'Призванного ранили и вылечили', ['summon.hp'], ['pals.hurt', 'pals.heal']),
  has('ride', PAL, 'Сели верхом и слезли', ['summon.ride'], ['pals.ride', 'pals.off']), has('hide-pal', PAL, 'Фамильяра спрятали и вернули', ['summon.away'], ['pals.away', 'pals.back']),
  gap('pal-cond', PAL, 'На призванном состояние: наложено и прошло', ['summon.cond'], 'пятнадцать состояний, на листе существа'), gap('pal-order', PAL, 'Отдали приказ призванному', ['summon.order'], 'приказ уходит от героя к существу'), gap('pal-turn', PAL, 'Ход призванных', ['summon.turn'], 'очередь перешла к ним'),
  gap('pal-loose', PAL, 'Призванный вышел из-под контроля', ['summon.loose'], 'связь лопнула'), gap('pal-touch', PAL, 'Заклинание передал фамильяр', ['summon.touch'], 'касание через существо'),
  has('form', PAL, 'Приняли и сняли облик зверя', ['form.in', 'form.out'], ['form.beast', 'form.off']), gap('form-else', PAL, 'Облик элементаля, слизи, растения, конструкта', ['form.in', 'form.out'], 'сейчас просто переворот листа: шерсть и когти им не подходят'),
  has('stars', PAL, 'Звёздный облик: принять, сменить созвездие, погасить', ['act.on', 'act.off'], ['form.stars', 'fate.swap', 'fate.fall']), gap('form-gear', PAL, 'Вещи в облике надеты или слились с ним', ['mode'], 'доспех уходит в шкуру'),
  // свои механики
  has('surge', OWNM, 'Волна дикой магии и всплеск варвара', ['surge', 'row.pick'], ['wild.surge']), has('rage', OWNM, 'Ярость и Поток хаоса', ['act.on'], ['magic.rage', 'magic.chaos']), has('ward-on', OWNM, 'Магическая защита наполнилась', ['res.gain'], ['magic.ward']),
  has('vessel', OWNM, 'Вошли в сосуд гения и вышли', ['act.on', 'act.off'], ['magic.vesselIn', 'magic.vesselOut']), has('omen', OWNM, 'Знамение: своё, чужое, передумали', ['act.on'], ['fate.mine', 'fate.yours', 'fate.back']),
  has('moon', OWNM, 'Фаза луны, лунный свет, космическое знамение', ['mode'], ['fate.moon', 'fate.light', 'fate.sign']), has('runes', OWNM, 'Руны: вырезать, пробудить, погасла', ['rune.set'], ['rune.set', 'rune.wake', 'rune.off']),
  has('shade', OWNM, 'Тень: поймать, надеть, снять', ['act.on'], ['shade.catch', 'shade.wear', 'shade.off']), has('infuse', OWNM, 'Вливания: сделать, вложить, снять', ['act.on'], ['maker.copy', 'maker.infuse', 'maker.free']),
  has('store', OWNM, 'Заклинание вложено в вещь и вынуто', ['store.set'], ['maker.store', 'maker.unstore']), has('elixir', OWNM, 'Эликсиры: сварить, выпить, дать другу, вернуть', ['elixir.give'], ['potion.brew', 'potion.drink', 'potion.treat', 'potion.give', 'potion.back']),
  has('suit', OWNM, 'Мистический доспех: надеть, снять, сменить модель', ['mode'], ['suit.on', 'suit.off', 'suit.model']), has('gun', OWNM, 'Пушка изобретателя: поставить и убрать', ['summon.in', 'summon.out'], ['gun.on', 'gun.off']),
  gap('soul', OWNM, 'Душа в безделушке: поймана, названа, потеряна', ['soul.name'], 'огонёк в месте безделушки'), gap('mark', OWNM, 'Метка легла на цель и перешла на другую', ['mark'], 'Сглаз, Метка охотника, Клятва вражды'), as('zone', OWNM, 'Сработала своя область', ['zone'], 'рисунок удара своего заклинания'),
  // враги и союзники: вкладка «Поле боя» в архиве
  no('foe', FIELD, 'Враг: появился, назван, поправлен, упал, ушёл, хиты, состояние', ['foe.add', 'foe.name', 'foe.down', 'foe.off', 'foe.set', 'foe.hp', 'foe.cond'], 'вкладка «Поле боя» в архиве, врага ведёт мастер; вернётся вкладка, вернуть и строку'),
  no('ally', FIELD, 'Союзник на «Поле боя»', ['ally.add', 'ally.set', 'ally.off', 'ally.hp', 'ally.cond', 'ally.eff'], 'вкладка в архиве; друзей показывает «Партия», раздел «Впереди»'),
  // записи и настройки
  no('notes', REC, 'Имя, портрет, характер, свои записи', ['who.set', 'who.about', 'note.set', 'note.del'], 'вы пишете, с героем ничего не происходит'), no('pins', REC, 'Закрепить, выбрать плитки «Боя», любимый облик', ['pin', 'onme.pin', 'fight.pick', 'loved.set'], 'настройка листа'),
  no('names', REC, 'Имя дрейка, вид сосуда, запись о тени', ['drake.name', 'vessel.look', 'shade.note', 'shade.drop'], 'запись и вид'), no('house', REC, 'Правило мастера', ['house'], 'настройка'),
  as('roll', REC, 'Брошены кости', ['roll', 'death.save'], 'раздел «Броски и кубики»'),
];

const DICE = 'Проверки и спасброски', FIN = 'Чем кончилось', DMG = 'Урон: вещество', CHG = 'Что меняет бросок';
/** @param {string} k @param {string} grp @param {string} n @param {Now} now @param {string} [about] @returns {Hand} */
const die = (k, grp, n, now, about) => ({ k: `roll:${k}`, grp, n, about, beats: [['roll', now]], need: 'own' });
/** Окно броска: что бросают, чем кончилось, что вмешалось. @type {Hand[]} */
export const ROLL_ROWS = [
  ...Object.entries(SKILLS).map(([id, s]) => die(`skill:${id}`, DICE, `Проверка: ${/** @type {any} */ (s).n}`, 'none', 'навык виден в самом броске')),
  ...Object.entries(ABILITY_NAMES).flatMap(([id, n]) => { const w = /** @type {any} */ (n).n || n; return [die(`check:${id}`, DICE, `Проверка: ${w}`, 'none'), die(`save:${id}`, DICE, `Спасбросок: ${w}`, 'none')]; }),
  die('tool', DICE, 'Проверка с инструментом', 'none'), die('init', DICE, 'Инициатива', 'own'), die('conc', DICE, 'Спасбросок концентрации: выдержали и сорвалась', 'own'), die('death', DICE, 'Спасбросок от смерти: успех, провал, двадцатка', 'own'),
  { k: 'roll:free', grp: DICE, n: 'Просто бросок костей', need: 'no', why: 'бросок ни к чему не относится, хватает самих кубиков' },
  die('20', FIN, 'Двадцатка', 'own'), die('1', FIN, 'Единица', 'own'), die('crit', FIN, 'Критический урон', 'own'), die('miss', FIN, 'Мимо', 'none', 'промах атакой: удар ушёл в сторону'), die('ok', FIN, 'Успех против сложности', 'none'), die('bad', FIN, 'Провал против сложности', 'none'),
  die('auto-fail', FIN, 'Провал сам по правилам: ослеплён, парализован', 'none'), die('spared', FIN, 'Цель спаслась: половина урона или ничего', 'none'),
  ...Object.keys(DAMAGE).map((t) => die(`dmg:${t}`, DMG, `Урон: ${dmg(t).toLowerCase()}`, 'own')), die('dmg:heal', DMG, 'Лечение кубиками', 'own'), die('hd', DMG, 'Кость хитов на коротком отдыхе', 'common', 'та же вспышка, что у лечения заклинанием'),
  die('adv', CHG, 'Преимущество и помеха: два кубика', 'own'), die('insp', CHG, 'Вдохновение перебрасывает кубик', 'own'), die('luck', CHG, 'Везунчик и другая удача', 'own'), die('fate', CHG, 'Знамение подменяет число', 'own'), die('plus', CHG, 'Кость прибавки отдаёт себя к20', 'own'),
  die('power', CHG, 'Мощная атака: −5 к броску, +10 к урону', 'none'), die('many', CHG, 'Несколько лучей и ударов подряд', 'own'), die('leave', CHG, 'Кубики уходят, когда окно закрылось', 'own'),
];

/** @param {string} why */
const quiet = (why) => ({ need: /** @type {'no'} */ ('no'), why });
/** @param {string} why */
const via = (why) => ({ need: /** @type {'event'} */ ('event'), why });
const PRESS = 'хватает отдачи под пальцем: кнопка сжимается и пружинит (press.js)', READ = 'только читают', WRITE = 'поле для текста', LIST = 'строка списка, на ней только читают и выбирают';
/** @param {string} k @param {string} grp @param {string} n @param {Now} now @param {string} [about] @returns {Hand} */
const win = (k, grp, n, now, about) => ({ k: `win:${k}`, grp, n, about, beats: [['event', now]], need: 'own' });
const MOVE = 'Окна приходят и уходят', MAKE = 'Создание героя', HOME = 'Главная и герои', PARTY = 'Партия сейчас';
export const SCREEN_ROWS = {
  /** Каждый код каталога: нужен ли эффект самому элементу. @type {Record<string, any>} */
  kinds: {
    'КН-1': via('кнопка запускает дело, эффект играет у дела'), 'КН-5': quiet(PRESS), 'КН-6': quiet(PRESS), 'КН-9': quiet(PRESS), 'КН-11': via('играют «Начался бой» и «Начался мой ход»'), 'КН-12': via('играет «Вещь появилась»'), 'КН-13': quiet(PRESS), 'КН-14': quiet(PRESS), 'КН-15': quiet(READ), 'КН-16': quiet(READ), 'КН-17': quiet(PRESS), 'КН-18': via('кнопка запускает бросок'), 'КН-19': quiet(PRESS),
    'КН-20': via('играет «Новый уровень»'), 'КН-21': via('играет «Сняли облик»'), 'КН-22': quiet(READ), 'КН-25': quiet(PRESS), 'КН-26': via('играет «Герой удалён с полки»'), 'КН-27': via('играет переброс этого кубика'), 'КН-28': via('играет «Дали и отдали вдохновение»'), 'КН-29': via('играют «Короткий отдых» и «Продолжительный отдых»'), 'КН-30': via('играет «Перелистнули книгу заклинаний»'), 'КН-31': quiet('отметка для себя'),
    'ПЛ-1': via('в плитке играет эффект того, что в ней лежит'), 'ПЛ-2': quiet('настройка «Мест на «Бое»»'), 'ПЛ-3': via('числа теплеют, когда меняются от события'), 'ПЛ-6': via('играют «Запас вернулся» и плата за умение'), 'ПЛ-7': quiet(READ), 'ПЛ-9': via('играют события состояний'), 'ПЛ-12': via('играет «Новый уровень»'), 'ПЛ-16': via('играют «Деньги изменились» и хиты'), 'ПЛ-18': via('играет концентрация'), 'ПЛ-22': via('раздел «Впереди», живая партия'), 'ПЛ-23': via('ячейка летит в заклинание'),
    'ПЛ-24': via('играют «Упали до 0» и спасбросок от смерти'), 'ПЛ-27': via('играет сосуд гения'), 'ПЛ-28': quiet('выбор вида'), 'ПЛ-29': via('играет сосуд гения'), 'ПЛ-30': via('играет своя механика класса'), 'ПЛ-31': via('играет «Душа в безделушке»'), 'ПЛ-32': via('играет умение «Астральное тело»'), 'ПЛ-33': via('играет «Сделали выбор после отдыха»'), 'ПЛ-34': via('играет «Призвали»'),
    'ВК-1': via('играет «Сменили вкладку»'), 'ВК-2': via('играет «Половинки: выбор переехал»'), 'ВК-6': quiet('отбор списка'), 'ВК-7': quiet('листание призванных'), 'ВК-10': via('играет своё наполнение золотом'), 'ВК-11': quiet('раскрыть раздел'), 'ВК-12': quiet('листание полок'), 'ВК-13': quiet('листание кругов'),
    'СТ-1': quiet(LIST), 'СТ-2': quiet(LIST), 'СТ-6': via('играет «Деньги изменились»'), 'СТ-9': quiet(READ), 'СТ-11': quiet(READ), 'СТ-12': quiet(READ), 'СТ-13': via('играет «Переписали заклинание в книгу»'),
    'ПО-1': quiet(WRITE), 'ПО-2': quiet(WRITE), 'ПО-5': via('деление перелетает туда, где его считают (panel-pips.js)'), 'ПО-6': quiet('выбор картинки'),
    'ЗН-1': via('ячейка вылетает из гнезда и возвращается'), 'ЗН-4': via('играет «Потратили действие, бонусное действие, реакцию»'), 'ЗН-6': quiet(READ), 'ЗН-8': quiet(READ), 'ЗН-14': via('играет «Деньги изменились»'), 'ЗН-15': via('играет «Метка легла на цель»'), 'ЗН-16': quiet(READ), 'ЗН-17': via('играет «Запас вернулся» и плата за умение'), 'ЗН-18': via('играет магическая защита'),
    'ЗГ-1': via('на шапке играют хиты, состояния, облик'), 'ЗГ-3': quiet(READ), 'ЗГ-4': quiet(READ), 'ЗГ-6': quiet(READ), 'ЗГ-9': via('играет сам бросок'), 'ЗГ-10': quiet(READ), 'ЗГ-11': via('ячейка вылетает из гнезда и возвращается'), 'ПЛ-26': quiet('вкладка «Поле боя» в архиве'),
  },
  /** Окна целиком и экраны вне листа. @type {Hand[]} */
  windows: [
    win('card', MOVE, 'Карточка раскрылась из плитки и ушла в точку', 'own'), win('side', MOVE, 'Шторки едут за пальцем', 'own'), win('coin', MOVE, 'Вкладка перевернулась монеткой', 'own'), win('tab', MOVE, 'Сменили вкладку', 'own'), win('half', MOVE, 'Половинки: выбор переехал', 'own'), win('book', MOVE, 'Перелистнули книгу заклинаний', 'own'), win('order', MOVE, 'Вкладки переставляют местами', 'own'),
    { k: 'win:refuse', grp: MOVE, n: 'Отказ: так сейчас нельзя', about: 'окно говорит, что сделать; плитка упирается и не поддаётся', beats: [['event', 'common']], need: 'own' },
    { k: 'win:read', grp: MOVE, n: 'Описания, подсказки, «?», обучение, история бросков', need: 'no', why: READ }, { k: 'win:set', grp: MOVE, n: 'Настройки', need: 'no', why: 'настраивают' },
    win('race', MAKE, 'Выбрали расу', 'none'), win('class', MAKE, 'Выбрали класс', 'none', 'у каждого класса свой знак'), win('bg', MAKE, 'Выбрали предысторию', 'none'), win('scores', MAKE, 'Распределили и бросили характеристики', 'none'), win('equip', MAKE, 'Взяли снаряжение и золото', 'none'), win('born', MAKE, 'Герой готов', 'none', 'главный миг создания: рождается лист'),
    win('sub', MAKE, 'Выбрали подкласс', 'none', 'на новом уровне'), win('open', HOME, 'Открыли героя с полки', 'none'), win('del', HOME, 'Герой удалён с полки', 'none'), win('move', HOME, 'Героя перенесли на другой телефон', 'none'),
    win('p-join', PARTY, 'Создали партию и вошли по коду', 'none'), win('p-gold', PARTY, 'Монеты: в казну и из казны', 'none'), win('p-give', PARTY, 'Вещь: в общие запасы и к себе', 'none'), win('p-out', PARTY, 'Вышли из партии', 'none'),
  ],
};

/** @param {string} k @param {string} grp @param {string} n @param {string} about @returns {Hand} */
const soon = (k, grp, n, about) => ({ k: `later:${k}`, grp, n, about, beats: [['event', 'none']], need: 'own' });
const NET = 'Игра партией по сети';
/** Чего ещё нет: план партии по сети, вторая редакция. Строка живёт здесь, пока это не появится в приложении. @type {Hand[]} */
export const LATER = [
  soon('p-hurt', NET, 'Соратника ранили, он упал, поднялся, умер', 'видно на его карточке'), soon('p-heal', NET, 'Соратника вылечили', 'видно на его карточке'), soon('p-cond', NET, 'На соратнике состояние: наложено и прошло', 'видно на его карточке'),
  soon('p-thread', NET, 'Нить концентрации между вами и соратником, её обрыв', 'пока держите на нём заклинание'), soon('p-me', NET, 'Соратник наложил на вас', 'окно «на вас наложили» поверх любого экрана'), soon('p-send', NET, 'Лечение, вещь, монеты улетели к соратнику и дошли', 'посылка'),
  soon('p-get', NET, 'Соратник передал вам вещь или монеты', 'посылка пришла'), soon('p-foe', NET, 'Кто-то на кого-то наложил', 'видно в окне партии'), soon('p-here', NET, 'Соратник зашёл в игру и вышел', 'карточка ожила'), soon('p-rest', NET, 'Общий отдых, общий бой, новый уровень у соратника', 'событие одно на всех'),
  { k: 'later:2024', grp: 'Правила 2024 года', n: 'Все записи второй редакции', need: 'event', why: 'попадут в список сами, как только правила 2024 внесут в приложение' },
];
