// «К БОЮ» (Алексей 2026-12-23: «предметы, которые ты подготавливаешь к бою… те, которые ты просто носишь на продажу,
// они, конечно же, не появляются в бою»). На «Бое» видно только то, что в руках, надето, настроено или взято к бою.
// К бою берут оружие (it.rdy с 2026-12-18) и вещи, которыми пользуются прямо из сумки: зелья, свитки, алхимический огонь.
// Надетое, волшебная палочка в руке и настроенная вещь работают сами: отметка им не нужна.
// Правило одно на оба вида: пока ни у одной вещи вида отметки нет (герой из прежнего времени), к бою считается всё;
// с первой отметки или с первой новой вещи — только отмеченное (things.js readyInit).

import { costNow } from '../format/retime.js';

/** Цена хода: то, что успевают за свой ход или в ответ. Минута, час, ритуал — не для боя. */
const TURN = ['action', 'bonus', 'reaction', 'free'];

/**
 * МОЖНО ЛИ ПОСТАВИТЬ НА «БОЙ» (Алексей 2026-12-30: «его можно реализовать в бою, потому что оно мгновенное, его не нужно
 * час или минуту колдовать… заклинания, которые накладываются ритуалом… в бою не будут работать»). Решает одно: сколько
 * его накладывают. Что заклинание делает, не важно: «Изгнание», «Свет» и «Врата» ставит на «Бой» сам игрок.
 * Отдаёт цену хода или '' (долгое либо только ритуалом).
 * @param {any} rec @param {any[]} mine записи этого заклинания у героя (sheet.spells): своё время бывает у записи
 * @returns {string}
 */
export function turnCost(rec, mine) {
  const live = mine.filter((s) => s.ritual !== 'only');
  const own = live.find((s) => TURN.includes(s.time));
  return own ? own.time : live.some((s) => !s.time) && TURN.includes(rec.time) ? rec.time : '';
}

/**
 * Герой не может действовать вообще: погиб или лежит без сознания. Одно правило на ядро (отказ) и на карточки (красный знак
 * сразу, до нажатия, ВП-41). В облике со своими хитами (2014) хиты героя не в счёт; «Ярость превыше смерти» держит в сознании.
 * @param {any} st состояние героя @param {any} flags признаки листа @returns {{code: string, n: string, go?: string} | null}
 */
export function outCold(st, flags) {
  if (st.death?.dead) return { code: 'dead', n: 'Герой мёртв: вернуть его может только мастер. Если это ошибка нажатия, отмените последний шаг' };
  if ((st.hp?.cur ?? 1) <= 0 && !st.form?.hp && !flags?.zeroAwake) return { code: 'zero', n: 'Герой без сознания: сейчас только спасброски от смерти', go: 'roll.death' };
  return null;
}

export { costNow };

/**
 * Встаёт ли на «Бой» САМО, пока игрок не выбирал: что-то делает в бою (урон, эффект, спасбросок, лечение, состояние) или
 * идёт бонусным действием и реакцией. Остальное быстрое (turnCost) ждёт в списке «Можно поставить». @param {any} rec
 */
export function fightSpell(rec) {
  if (rec.where && !rec.where.includes('fight')) return false;
  if (rec.where?.includes('fight')) return true;
  // спасбросок сам по себе не значит бой (Свет: спасбросок, если предмет держит враг)
  return !!(rec.eff || rec.heal || rec.cond || rec.summon || rec.atk || rec.dmg || rec.area) || rec.time === 'bonus' || rec.time === 'reaction';
}

/** Чем бьют: цифры оружия у самой вещи или у её основы. @param {any} rules @param {any} it */
export function isArm(rules, it) {
  const rec = it.id !== undefined ? rules.items.get(it.id) : undefined;
  const base = it.base !== undefined ? rules.items.get(it.base) : undefined;
  return !!(rec?.weapon ?? base?.weapon);
}

/**
 * Вещь, которой пользуются прямо из сумки ценой хода: зелье, свиток, алхимический огонь. Боеприпас тратит атака, а вещь
 * с настройкой работает от настройки. @param {any} rules @param {any} it
 */
export function isUse(rules, it) {
  const rec = it.id !== undefined ? rules.items.get(it.id) : undefined;
  if (!rec || rec.when !== 'carried' || rec.cat === 'ammo' || rec.magic?.attune || isArm(rules, it)) return false;
  return (rec.acts || []).some((/** @type {any} */ a) => TURN.includes(a.cost) && !a.when);
}

/** Вещи, которыми пользуются из сумки: взяты ли к бою. @param {any} hero @param {any} rules @returns {{it: any, on: boolean}[]} */
export function usesOf(hero, rules) {
  const list = (hero.bag?.items || []).filter((/** @type {any} */ x) => isUse(rules, x));
  const old = !list.some((/** @type {any} */ x) => x.rdy !== undefined);
  return list.map((/** @type {any} */ it) => ({ it, on: it.eq !== undefined || !!it.rdy || (old && it.rdy === undefined) }));
}

/**
 * Заклинание накладывает вещь: своей кнопкой или кнопкой своего эффекта. Самой вещи может уже не быть (зелье выпито), поэтому
 * смотреть надо сюда, а не на a.item: окно, плитка и «Бой» обязаны узнавать его одинаково (ОЩ-208).
 * @param {any} a умение из листа @returns {boolean}
 */
export const itemCast = (a) => !!a?.spell && (!!a.item || a.src?.kind === 'item');
