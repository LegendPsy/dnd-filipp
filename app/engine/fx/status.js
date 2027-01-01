// @ts-check
// Какие эффекты ещё ждут автора (этап G) и чем отвечает живая панель, пока они не нарисованы (D5).
//
// У заклинания и умения в правилах есть необязательное поле `fx` — id авторского эффекта. Пока поля нет, запись
// «ждёт авторского эффекта»: на экране её показывает общий ответ панели (B3: 13 видов урона; кубик; числа листа).
// Когда эффект будет нарисован, его id вписывается в запись, и она выходит из очереди сама.

import * as D from '../format/dict.js';

/** Пометка на экранах разработчика и в отчётах. */
export const FX_WAITS = 'ждёт авторского эффекта';

/** Состояние записи: 'ready' — у неё есть авторский эффект, 'waits' — ждёт его. @param {{fx?: string}} entry @returns {'ready'|'waits'} */
export const fxState = (entry) => (entry.fx ? 'ready' : 'waits');

/**
 * Очередь авторских эффектов: все заклинания и умения набора правил, у которых ещё нет `fx`.
 * @param {{spells: Map<string, any>, acts: Map<string, {a: any}>}} rules набор после makeRules
 * @returns {{spells: {id: string, n: string, lvl: number}[], acts: {id: string, n: string}[], total: {spells: number, acts: number}}}
 */
export function fxQueue(rules) {
  const spells = [...rules.spells.values()];
  const acts = [...rules.acts.values()].map((x) => x.a);
  return {
    spells: spells.filter((s) => fxState(s) === 'waits').map((s) => ({ id: s.id, n: s.n, lvl: s.lvl })),
    acts: acts.filter((a) => fxState(a) === 'waits').map((a) => ({ id: a.id, n: a.n ?? a.id })),
    total: { spells: spells.length, acts: acts.length },
  };
}

/**
 * Общий ответ приложения на каждое событие ядра (словарь `D.EVENTS`) до этапа G.
 *   how: 'dice'   — кубик на столе (B2: бросок, переброс, кубик несёт свой вид урона);
 *        'body'   — удар по телам панели по виду урона (B3: таблица `DAMAGE`, 13 видов);
 *        'number' — лист показывает новое число или состояние, картинки нет (так решено: эффекты пока не рисуем);
 *   later: true — у события появится авторская картинка в этапе G (заклинание, состояние, умение, облик…).
 * Завет 3: ничего не мигает и не бегает по таймеру; ответ только на действие.
 * @type {Record<string, {how: 'dice'|'body'|'number', later?: boolean}>}
 */
export const ANSWER = {
  roll: { how: 'dice' },
  'hp.hit': { how: 'body' },
  'hp.heal': { how: 'number', later: true },
  'hp.temp': { how: 'number', later: true },
  'hp.zero': { how: 'number', later: true },
  'death.save': { how: 'dice' },
  'death.stable': { how: 'number' },
  'death.dead': { how: 'number', later: true },
  'slot.spend': { how: 'number' },
  'slot.gain': { how: 'number' },
  'res.spend': { how: 'number' },
  'res.gain': { how: 'number' },
  cast: { how: 'number', later: true },
  'conc.start': { how: 'number', later: true },
  'conc.check': { how: 'dice' },
  'conc.break': { how: 'number', later: true },
  'act.on': { how: 'number', later: true },
  'act.off': { how: 'number' },
  'act.go': { how: 'number' },
  'cond.on': { how: 'number', later: true },
  'cond.off': { how: 'number' },
  'ill.on': { how: 'number' },
  'ill.off': { how: 'number' },
  'soul.name': { how: 'number' },
  'store.set': { how: 'number' },
  'elixir.give': { how: 'number' },
  'drake.name': { how: 'number' },
  exh: { how: 'number', later: true },
  rest: { how: 'number' },
  level: { how: 'number', later: true },
  'item.on': { how: 'number' },
  'item.off': { how: 'number' },
  'item.split': { how: 'number' },
  'item.ready': { how: 'number' },
  'item.away': { how: 'number' },
  'item.pick': { how: 'number' },
  'ammo.pick': { how: 'number' },
  'form.in': { how: 'number', later: true },
  'form.out': { how: 'number', later: true },
  'summon.in': { how: 'number', later: true },
  'summon.out': { how: 'number' },
  'summon.hp': { how: 'number', later: true },
  'summon.cond': { how: 'number', later: true },
  'summon.order': { how: 'number' },
  'summon.ride': { how: 'number' },
  'summon.away': { how: 'number' },
  'summon.touch': { how: 'number' },
  'summon.turn': { how: 'number' },
  'summon.loose': { how: 'number' },
  turn: { how: 'number' },
  surge: { how: 'dice', later: true },
  use: { how: 'number', later: true },
  mode: { how: 'number' },
  pick: { how: 'number' },
  'item.add': { how: 'number' },
  'item.drop': { how: 'number' },
  'item.spend': { how: 'number' },
  'item.attune': { how: 'number' },
  // находки (этап И2): ответ — подпись вещи в сумке («не изучено», цена) и деньги в кошельке, без эффекта
  'item.study': { how: 'number' },
  // свиток: заклинание записано на него (расходники, этап И8)
  'item.write': { how: 'number' },
  'item.price': { how: 'number' },
  'item.sell': { how: 'number' },
  'charge.spend': { how: 'number' },
  'charge.gain': { how: 'number' },
  // последний заряд (И4б): ответ — записка в шторке вещи и сама сумка (вещи нет или она другая); эффект — этап G
  'item.gone': { how: 'number' },
  'item.into': { how: 'number' },
  // проклятие вещи (И9): ответ — блок «Проклятие» в шторке вещи и подпись «проклята», без эффекта
  'item.curse': { how: 'number' },
  'item.uncurse': { how: 'number' },
  'item.put': { how: 'number' },
  pin: { how: 'number' },
  // закреплённая плитка «Де/бафф»: ответ — булавка на плитке и её место в шторке, без эффекта
  'onme.pin': { how: 'number' },
  'fight.pick': { how: 'number' },
  'vessel.look': { how: 'number' },
  // любимый облик: ответ — звезда на плитке зверя и его место в списке, без эффекта
  'loved.set': { how: 'number' },
  // руна на вещи: ответ — камень переезжает на плитку вещи в самом окне
  'rune.set': { how: 'number' },
  // строка таблицы выбрана (всплеск дикости): ответ — исход на полосе и в окне
  'row.pick': { how: 'number' },
  // чужая тень: ответ — запись на «Отыгрыше» и плитка «Чужая тень»
  'shade.note': { how: 'number' },
  'shade.drop': { how: 'number' },
  money: { how: 'number' },
  cost: { how: 'number' },
  insp: { how: 'number' },
  // характер записан (C2): ответ — сама строка «Характер» на «Общении», без эффекта
  'who.about': { how: 'number' },
  // имя или портрет изменены: ответ — сама шапка героя, без эффекта
  'who.set': { how: 'number' },
  // свои записи на «Отыгрыше»: ответ — плитка записи в своей категории, без эффекта
  'note.set': { how: 'number' },
  'note.del': { how: 'number' },
  // правило мастера изменено (волна 1): ответ — переключатель в «Пути героя», без эффекта
  house: { how: 'number' },
  // заклинание переписано в книгу (волшебник): ответ — новая строка книги и списанное золото
  'book.copy': { how: 'number' },
  // цели боя и отметки (тред Б3): лист показывает имя цели и метку на ней; картинка отметки — этап G
  'foe.add': { how: 'number' },
  'foe.name': { how: 'number' },
  'foe.down': { how: 'number' },
  'foe.off': { how: 'number' },
  // «Поле боя»: хиты, состояния и правка врагов и союзников — числа и слова на медальонах; картинки — этап G
  'foe.set': { how: 'number' },
  'foe.hp': { how: 'number' },
  'foe.cond': { how: 'number' },
  'ally.add': { how: 'number' },
  'ally.set': { how: 'number' },
  'ally.off': { how: 'number' },
  'ally.hp': { how: 'number' },
  'ally.cond': { how: 'number' },
  'ally.eff': { how: 'number' },
  // урон зоны по врагу: число в записке; картинка зоны — этап G
  zone: { how: 'number', later: true },
  mark: { how: 'number', later: true },
  time: { how: 'number' },
  undo: { how: 'number' },
};

/** События без ответа (должно быть пусто: новое событие в словаре без строки здесь — ошибка проверки). */
export const unanswered = () => Object.keys(D.EVENTS).filter((t) => !ANSWER[t]);
