// «К БОЮ» (Алексей 2026-12-23: «предметы, которые ты подготавливаешь к бою… те, которые ты просто носишь на продажу,
// они, конечно же, не появляются в бою»). На «Бое» видно только то, что в руках, надето, настроено или взято к бою.
// К бою берут оружие (it.rdy с 2026-12-18) и вещи, которыми пользуются прямо из сумки: зелья, свитки, алхимический огонь.
// Надетое, волшебная палочка в руке и настроенная вещь работают сами: отметка им не нужна.
// Правило одно на оба вида: пока ни у одной вещи вида отметки нет (герой из прежнего времени), к бою считается всё;
// с первой отметки или с первой новой вещи — только отмеченное (things.js readyInit).

/**
 * Заклинание нужно в бою: что-то делает (урон, эффект, спасбросок, лечение, состояние) или идёт бонусным действием
 * и реакцией. @param {any} rec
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
  return (rec.acts || []).some((/** @type {any} */ a) => ['action', 'bonus', 'reaction', 'free'].includes(a.cost) && !a.when
    && !(a.spell && !fightSpell(rules.spells.get(a.spell) || {})));
}

/** Вещи, которыми пользуются из сумки: взяты ли к бою. @param {any} hero @param {any} rules @returns {{it: any, on: boolean}[]} */
export function usesOf(hero, rules) {
  const list = (hero.bag?.items || []).filter((/** @type {any} */ x) => isUse(rules, x));
  const old = !list.some((/** @type {any} */ x) => x.rdy !== undefined);
  return list.map((/** @type {any} */ it) => ({ it, on: it.eq !== undefined || !!it.rdy || (old && it.rdy === undefined) }));
}
