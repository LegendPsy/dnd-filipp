// @ts-check
// СДЕЛАЛ ДЕЛО, И ОКНО УШЛО САМО (Алексей 2026-12-25: «нужно было нажимать на крестик, чтобы закрыть окно и увидеть
// эффект того, что ты сделал… это очень замедляет процесс»). Одно правило на все окна приложения, и оно только здесь.
//
// Вопрос один: ОСТАЛОСЬ ЛИ ИГРОКУ ЧТО ДЕЛАТЬ В ЭТОМ ОКНЕ?
//   нет — окно уходит вместе со всеми, через которые к нему пришли; результат виден под ним (LEAVE);
//   Шторки слева и справа — не окна: их закрывает игрок (Алексей 2026-12-29: «шторку самим не надо закрывать»);
//   да  — окно стоит. Причина всегда словами: шаг не последний, такое делают подряд, правят счётчик…
// Нажали случайно — вернёт стрелка «↶». Просто чтение ничего не играет, поэтому такие окна стоят и так.
//
// Лист (sheet.js) спрашивает leaveAfter() на каждую команду ядра, сыгранную при открытом окне, и закрывает сам:
// без кубиков сразу, с кубиками — когда закрылось окно броска. Окну для этого делать нечего.
//
// НОВАЯ КОМАНДА ЯДРА обязана встать в AFTER: без неё не пройдёт tests/ui/leave.test.js.
// ОКНУ НУЖНО ИНАЧЕ, чем команде вообще:
//   drawer.show({ …, stay: 'почему' })               всё, что делают в этом окне, его не закрывает (списки отметок)
//   drawer.show({ …, stay: { 'item.n': 'почему' } })  то же для названных команд; LEAVE — наоборот, закрыть
//   ctx.stay('почему', () => ctx.play(…))            один этот шаг не последний (помеху убрали, дело ещё впереди)
//   moreMark(node, 'почему')                         в окне осталось что ответить; снимется вместе с узлом

/** Дело сделано: окно уходит. */
export const LEAVE = true;

const STEPPER = 'счётчик правят несколькими нажатиями';
const LIST = 'отметки ставят подряд';
const ROLL = 'меняет бросок, который ещё на столе';
const FOUND = 'дальше читают, чем вещь оказалась и что с ней делать';
const LEVEL = 'новый уровень собирают в своём окне по шагам';

/**
 * Что делать с окном после команды: LEAVE или причина остаться. Функция смотрит на саму команду и её итог.
 * @type {Record<string, true | string | ((cmd: any, r: any, dice: boolean) => true | string)>}
 */
export const AFTER = {
  // броски: число назвало окно броска
  'roll.check': LEAVE, 'roll.save': LEAVE, 'roll.init': LEAVE, 'roll.death': LEAVE, 'roll.free': LEAVE, 'conc.check': LEAVE,
  reroll: ROLL, 'roll.take': ROLL, 'roll.adv': ROLL, 'eff.spend': ROLL, 'die.back': ROLL,
  // применение. Шаги атаки («Попал», «Мимо», урон) ведёт сама карточка: без кубиков это всегда не последний шаг
  cast: LEAVE, use: LEAVE, ready: LEAVE, 'ready.go': LEAVE, 'zone.hit': LEAVE, 'mark.move': LEAVE,
  attack: (_c, _r, dice) => dice || 'шаги атаки ведёт карточка',
  surge: LEAVE, 'surge.pick': LEAVE, 'row.pick': LEAVE,
  // хиты, состояния, эффекты
  'hp.damage': (_c, r) => (r?.out?.concDue !== undefined ? 'за этот урон ещё бросают спасбросок концентрации'
    // хиты не те, что ждали: окно объясняет почему («Разноцветная роза» рассыпалась, умение оставило 1 хит)
    : r?.out?.crumb || typeof r?.out?.kept === 'string' ? 'урон приняла вещь или умение: игрок читает, почему хиты такие' : LEAVE),
  'hp.heal': LEAVE, 'hp.temp': LEAVE, 'death.stable': LEAVE, 'death.revive': LEAVE,
  'conc.drop': LEAVE, 'act.end': LEAVE, 'act.leave': LEAVE, 'eff.add': LEAVE,
  'cond.on': LEAVE, 'cond.off': LEAVE, 'ill.on': LEAVE, 'ill.off': LEAVE, stand: LEAVE, 'exh.set': LEAVE,
  'insp.set': LEAVE, 'form.enter': LEAVE, 'form.leave': LEAVE, 'form.gear': LEAVE,
  // ход, бой, время, отдых
  'fight.start': LEAVE, 'fight.end': LEAVE, 'turn.start': LEAVE, 'turn.end': LEAVE, 
  // за это время что-то кончилось: окно называет, что именно
  'time.pass': (_c, r) => (r?.events || []).some((/** @type {any} */ e) => ['act.off', 'cond.off', 'conc.break', 'form.out', 'summon.out'].includes(e.t)) ? 'игрок читает, что закончилось за это время' : LEAVE,
  'rest.short': LEAVE, 'rest.long': LEAVE, 'prep.set': LEAVE, 'mode.set': LEAVE, 'pick.set': LEAVE,
  // правка запасов рукой
  'res.set': STEPPER, 'slot.set': STEPPER, 'hd.set': STEPPER, 'item.n': STEPPER, 'item.charges': STEPPER, 'money.add': STEPPER,
  // вещи
  'item.add': LEAVE, 'item.write': LEAVE, 'item.sell': LEAVE, 'item.unpack': LEAVE, 'item.drop': LEAVE,
  'item.wear': LEAVE, 'item.off': LEAVE, 'item.ready': LEAVE, 'ammo.pick': 'стрелы снова в сумке, окно оружия показывает новый счёт', 'item.pick': 'подняли оружие, и его карточка снова готова к удару', 'item.attune': LEAVE, 'item.put': LEAVE,
  'item.study': FOUND, 'item.curse': FOUND, 'item.uncurse': LEAVE, 'elixir.give': LEAVE, 'store.set': LEAVE, 'rune.set': LEAVE, 'book.copy': LEAVE,
  'item.price': 'цену записывают, чтобы тут же продать',
  // что лежит под рукой
  pin: LIST, 'onme.pin': LIST, 'fight.pick': LIST, 'loved.set': LIST,
  // призванные
  'summon.add': LEAVE, 'summon.end': LEAVE, 'summon.hurt': (_c, r) => (r?.out && ['burst', 'fort', 'hardy', 'absorb', 'frail'].some((k) => r.out[k] !== undefined) ? 'с существом случилось то, что надо прочесть: взрыв, стойкость, поглощение' : LEAVE),
  'summon.heal': LEAVE, 'summon.save': LEAVE, 'summon.check': LEAVE,
  'summon.cond': LEAVE, 'summon.use': LEAVE, 'summon.ride': LEAVE, 'summon.away': LEAVE, 'summon.loose': LEAVE,
  'summon.order': LEAVE, 'summon.turn': LEAVE, 'summon.attack': (_c, _r, dice) => dice || 'шаги атаки ведёт карточка',
  // враги и союзники на поле боя
  'foe.add': LEAVE, 'foe.hurt': LEAVE, 'foe.heal': LEAVE, 'foe.name': LEAVE, 'foe.off': LEAVE,
  'foe.set': (c) => (c.hp !== undefined || c.max !== undefined) || 'про врага отмечают сразу несколько свойств',
  'foe.cond': LIST,
  'foe.down': (_c, r) => !r?.out?.down?.move?.length || 'метку с упавшего можно сразу перенести',
  'ally.add': LEAVE, 'ally.set': LEAVE, 'ally.hurt': LEAVE, 'ally.heal': LEAVE, 'ally.off': LEAVE,
  'ally.cond': LIST, 'ally.eff': (c) => !c.off || LIST,
  // герой: имя, записи, уровень
  'who.set': LEAVE, 'who.about': LEAVE, 'note.set': LEAVE, 'note.del': LEAVE, 'drake.name': LEAVE, 'shade.drop': LEAVE, 'soul.lose': LEAVE,
  'soul.name': 'поле записывается само, когда из него ушли', 'shade.note': 'поле записывается само, когда из него ушли',
  'vessel.look': 'облик сосуда виден здесь же, в его окне',
  'level.up': LEAVE, 'level.down': 'здесь же сказано, что вернётся вместе с уровнем, и отсюда его берут снова', 'level.roll': LEVEL, 'level.swap': LEAVE, 'level.redo': LEAVE,
  'house.set': 'правила стола настраивают списком',
  'table.set': 'правила стола настраивают списком',
  'gm.set': LIST, 'gm.reset': 'список решений виден здесь же, уже пустой',
  undo: 'отменяют и дальше делают заново',
};

/**
 * Уходит ли окно после сыгранной команды.
 * @param {any} cmd @param {any} r ответ ядра @param {boolean} dice летят ли кубики
 * @param {{ stay?: string | Record<string, true | string> } | null | undefined} spec открытое окно (drawer.js DrawerSpec)
 * @param {string} [hold] этот шаг не последний (ctx.stay)
 * @returns {true | string} LEAVE или почему остаётся
 */
export function leaveAfter(cmd, r, dice, spec, hold) {
  if (hold) return hold;
  const own = typeof spec?.stay === 'string' ? spec.stay : spec?.stay?.[cmd.t];
  if (own !== undefined) return own;
  const rule = AFTER[cmd.t];
  return typeof rule === 'function' ? rule(cmd, r, dice) : rule ?? 'команды нет в AFTER';
}

/**
 * В окне осталось что сделать или ответить: пока узел стоит, окно не уйдёт.
 * @template {HTMLElement} T @param {T} node @param {string} why @returns {T}
 */
export function moreMark(node, why) {
  node.dataset.more = why;
  return node;
}
