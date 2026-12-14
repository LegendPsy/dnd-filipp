// «На меня наложили»: что заклинание делает с тем, на кого его наложил другой (поле on у заклинания, rules/…/spells/on-me.js).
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
  if (sp?.eff && !sp.eff.foe && !on?.keep) return sp.eff;
  return { dur: sp?.dur, ...(sp?.conc ? { conc: true } : {}) };
}

/** Запись заклинания для эффекта от другого: eff заменён эффектом цели. @param {any} sp */
export function otherRec(sp) {
  return sp ? { ...sp, eff: onMeEff(sp) } : undefined;
}

/**
 * Можно ли найти заклинание в «На меня наложили»: есть запись on (кроме skip), эффект не «на себя» или облик на другого.
 * @param {any} sp
 */
export function onMeOk(sp) {
  if (!sp || sp.on?.skip) return false;
  if (sp.on) return true;
  if (sp.range === 'self') return false;
  return !!((sp.eff && !sp.eff.foe) || sp.form);
}

/** Все заклинания, которые можно найти в «На меня наложили». @param {any} rules */
export function onMeSpells(rules) {
  return [...rules.spells.values()].filter(onMeOk);
}

/** Что заклинание делает с вами — словами: запись on, иначе заметка заклинания. @param {any} sp */
export function onMeNote(sp) {
  return sp?.on?.note || sp?.note || '';
}
