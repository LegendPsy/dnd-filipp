// Луна над долиной сегодня такая же, как за окном.

/** Какая сегодня луна: сколько освещено (0…1) и с какой стороны свет (1 справа, растёт; −1 слева, убывает). @param {Date} [d] @returns {[number, number]} */
export function moonOf(d = new Date()) {
  const age = ((d.getTime() / 864e5 - 10962.76) % 29.530589 + 29.530589) % 29.530589, a = age / 29.530589 * Math.PI * 2;
  return [(1 - Math.cos(a)) / 2, a < Math.PI ? 1 : -1];
}
