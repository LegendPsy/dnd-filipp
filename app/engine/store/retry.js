// @ts-check
// Когда пробовать снова, если сервер не ответил (сохранение героя и действия с общим партии).
//
// После неудачи: через 5 с, 10, 20, 40, дальше раз в 5 минут, пока не выйдет. Удача сбрасывает счёт.
// Приложение свёрнуто — не пробуем и попыток не копим; вернулись — пробуем сразу.
// «Сервер отказал насовсем» (4xx) сюда не попадает: повторять то же самое бесполезно (firm в cloud.js).

const FIRST = [5000, 10000, 20000, 40000];
const SLOW = 5 * 60 * 1000;

/** Сколько ждать после n-й неудачи подряд. @param {number} n */
export const retryMs = (n) => FIRST[n - 1] ?? SLOW;

/**
 * @param {{run: () => void, setTimer: (fn: () => void, ms: number) => any, clearTimer: (t: any) => void}} o
 */
export function makeRetry({ run, setTimer, clearTimer }) {
  let fails = 0, awake = true, off = false;
  /** @type {any} */
  let timer = null;
  const drop = () => {
    if (timer != null) clearTimer(timer);
    timer = null;
  };
  return {
    /** Не вышло: попробуем позже. */
    fail() {
      fails++;
      drop();
      if (!awake || off) return;
      timer = setTimer(() => {
        timer = null;
        run();
      }, retryMs(fails));
    },
    /** Вышло (или повторять нечего). */
    ok() {
      fails = 0;
      drop();
    },
    /** Приложение свернули. */
    rest() {
      awake = false;
      drop();
    },
    /** Вернулись: счёт сначала, пробует сам хозяин. */
    wake() {
      awake = true;
      fails = 0;
      drop();
    },
    stop() {
      off = true;
      drop();
    },
  };
}
