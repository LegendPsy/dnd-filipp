// Очередь за машиной GitHub: что делать с телефоном, которому её не дают.
import { DEVICES } from './devices.js';

export const PATIENCE = 3 * 60000; // дольше трёх минут главный айфон без машины: рядом просим запасной
export const TIMES = 3; // сколько раз просить машину заново

/**
 * @param {string} d
 * @param {{status: string, runner_name?: string|null}|undefined} job последняя работа этого телефона на GitHub
 * @param {{devices: string[], instead: Record<string, string>, asked: Record<string, {at: number, times: number}>}} s
 * @param {number} now
 * @returns {'wait'|'again'|'spare'|'dead'}
 */
export function nextMove(d, job, s, now) {
  const ask = s.asked[d] ?? { at: now, times: 1 }, got = !!job?.runner_name;
  // GitHub сам снимает задание, которому 15–20 минут не нашлось машины: это не поломка, просим снова
  if (job?.status === 'completed') return !got && ask.times < TIMES && now - ask.at > 60000 ? 'again' : !got && now - ask.at <= 60000 ? 'wait' : 'dead';
  const spare = DEVICES[d]?.spare;
  if (!got && spare && !s.instead[d] && now - ask.at > PATIENCE) return 'spare';
  return 'wait';
}
