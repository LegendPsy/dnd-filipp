// @ts-check
// Числа заклинания «как в книге», где бы они ни лежали в данных: что бросается сразу при накладывании,
// что потом отдельным действием (eff.acts), что бросает призванное или ловушка (later), урон себе (hurts).
// Когда именно что бросается, проверяет tests/rules/spell-targets.test.js.

/** @param {any} r запись заклинания */
export function wholeSpell(r) {
  if (!r) return r;
  // «следующее попадание» бросает удар, а не заклинание; кары 2024 года — сам этот удар и есть
  const acts = (r.eff?.acts || []).filter((/** @type {any} */ a) => !a.next || [].concat(r.when).includes(/** @type {never} */ ('my-hit')));
  /** @param {any[]} rows */
  const uniq = (rows) => rows.filter((x, i) => rows.findIndex((y) => y.d === x.d && String(y.t) === String(x.t)) === i);
  // кости к своим ударам (Священное оружие) — изменение, а не урон заклинания: их проверяют отдельно
  const extra = !r.dmg && (r.eff?.mods || []).some((/** @type {any} */ m) => m.k.startsWith('dmg.dice.'));
  const dmg = extra ? [] : uniq([...(r.dmg || []), ...(r.later?.dmg || []), ...acts.flatMap((/** @type {any} */ a) => a.dmg || []), ...(r.hurts ? [{ d: r.hurts.d, t: r.hurts.t }] : [])]);
  const save = r.save || r.later?.save;
  const half = save && acts.some((/** @type {any} */ a) => a.save?.half && String(a.save.ab) === String(save.ab));
  const heal = r.heal || r.later?.heal || acts.find((/** @type {any} */ a) => a.heal)?.heal;
  const atk = r.atk || r.later?.atk || acts.find((/** @type {any} */ a) => a.atk)?.atk;
  return { ...r, ...(dmg.length ? { dmg } : {}), ...(save ? { save: half ? { ...save, half: true } : save } : {}), ...(heal ? { heal } : {}), ...(atk ? { atk } : {}) };
}
