// «Де/бафф»: что заклинание делает с тем, на кого его наложил другой (поле on у заклинания, rules/…/spells/on-me.js).
// Эффект цели может отличаться от эффекта заклинателя (Сглаз: у колдуна урон, у цели помеха на проверки),
// поэтому запись state.act {src: 'other', spell} читается через otherRec: тот же rec, но eff — эффект цели.

/**
 * Эффект на цели. Свой (on.eff) — с длительностью и концентрацией заклинания, если не сказано иначе.
 * Без своего — эффект заклинания, если он не про цели заклинателя (eff.foe). Иначе — только запись со сроком.
 * @param {any} sp заклинание
 */
export function onMeEff(sp) {
  const on = sp?.on;
  if (on?.eff) return { dur: sp.eff?.dur ?? sp.dur, ...(sp.conc ? { conc: true } : {}), ...on.eff };
  if (sp?.eff && !sp.eff.foe && !on?.keep) {
    // кнопки заклинания («Раскалить снова», «Вытягивать жизнь») — у того, кто его держит; у того, на ком оно лежит, только
    // свои (bearer): рывок Ускорения, выдох Дыхания дракона (ОЩ-153)
    const acts = sp.eff.acts?.filter((/** @type {any} */ a) => a.bearer);
    return acts && acts.length < sp.eff.acts.length ? { ...sp.eff, acts } : sp.eff;
  }
  return { dur: sp?.dur, ...(sp?.conc ? { conc: true } : {}) };
}

/** Запись заклинания для эффекта от другого: eff заменён эффектом цели. @param {any} sp */
export function otherRec(sp) {
  return sp ? { ...sp, eff: onMeEff(sp) } : undefined;
}

/**
 * Что заклинание делает с самим заклинателем: его eff, а если он записан «для того, на кого наложили» (Бесследное
 * передвижение: +10 к Скрытности в поле on) — тот эффект. Кроме тех, от которых спасаются: у Духовных стражей в on
 * половина скорости врага, а не жреца. Одно место для листа (derive), подсказок (gather) и конца действия (mineRec).
 * @param {any} sp
 */
export function ownEff(sp) {
  return sp?.eff || (sp?.on?.eff && !sp.save ? onMeEff(sp) : undefined);
}

/**
 * Запись своего заклинания. Своего эффекта у него нет, но есть эффект цели, а цель — сам герой (Убежище, Защита от смерти):
 * действует тот же эффект, что пришёл бы от другого, вместе с его концом.
 * @param {any} sp @param {any} a запись state.act
 */
export function mineRec(sp, a) {
  return sp && !sp.eff && a.opts?.self === true && (ownEff(sp) || sp.on?.keep) ? otherRec(sp) : sp;
}

/**
 * Можно ли найти заклинание в «Де/бафф»: есть запись on (кроме skip), эффект не «на себя» или облик на другого.
 * @param {any} sp
 */
export function onMeOk(sp) {
  if (!sp || sp.on?.skip) return false;
  if (sp.on) return true;
  if (sp.range === 'self') return false;
  return !!((sp.eff && !sp.eff.foe) || sp.form);
}

/** Все заклинания, которые можно найти в «Де/бафф». @param {any} rules */
export function onMeSpells(rules) {
  return [...rules.spells.values()].filter(onMeOk);
}

/** Что заклинание делает с вами — словами: запись on, иначе заметка заклинания. @param {any} sp */
export function onMeNote(sp) {
  return sp?.on?.note || sp?.note || '';
}

/**
 * Эффект действует на самого героя? По умолчанию — да, если заклинание или умение не нацелено на других
 * (нет цели, области, спасброска, атаки) или его дальность «на себя». opts.self в state.act решает явно.
 * @param {any} rec @param {any} a
 */
export function onSelf(rec, a) {
  if (a?.opts?.self === true) return true;
  if (a?.opts?.self === false) return false;
  if (!rec) return false;
  // эффект на цели боя (Сглаз, Клятва вражды) меняет атаки самого героя по этой цели — он «на себе»
  if (rec.eff?.foe || rec.eff?.caster) return true;
  // эффект на чужих (Разящее око: сон, паника) заклинателя не касается, хоть дальность и «на себя»
  if (rec.eff?.them) return false;
  if (rec.range === 'self' || rec.tgt?.self === 'only') return true;
  return !(rec.tgt || rec.area || rec.save || rec.atk);
}
