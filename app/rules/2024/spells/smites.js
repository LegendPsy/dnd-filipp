// @ts-check
// КАРЫ 2024 ГОДА: заклинание накладывают бонусным действием сразу после своего попадания, и его урон входит в этот же удар.
// Запись: when 'my-hit' (к чему: if), а «следующее попадание» (Act.next) срабатывает тем же ударом: ядро накладывает заклинание
// внутри удара (engine/core/actions.js, blowCast), экран предлагает его там, где бросают урон (offers на 'my-hit').

/** Рукопашным оружием (и брошенным: в книге важно оружие, а не бросок) или безоружным ударом. */
export const MELEE = 'atk:melee|throw & atk:weapon';
/** Любым оружием. */
export const WEAPON = 'atk:weapon & !atk:unarmed';
/** Дальнобойным оружием. */
export const RANGED = 'atk:ranged & !atk:throw & atk:weapon';

/**
 * Общие поля кары. hit — что делает сам удар (для каждого варианта pick свой, way); dur — сколько держится потом (нет: всё
 * происходит сразу); acts — кнопки после удара (горение, шипы). @param {string} id @param {string} n @param {string} fit @param {any} o
 */
export const smite = (id, n, fit, { hit, acts = [], dur, ...eff }) => ({
  when: 'my-hit', if: fit, dur: dur || 'inst',
  eff: {
    dur: dur || 'turn-end', ...eff,
    acts: [...hit.map((/** @type {any} */ h) => ({ id: `${id}-hit${h.way && h.way !== eff.pick?.[0].id ? '-' + h.way : ''}`, n, cost: 'auto', when: 'my-hit', next: true, if: fit, ...h })), ...acts],
  },
});
