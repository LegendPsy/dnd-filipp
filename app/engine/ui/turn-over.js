// ЛИСТ ПЕРЕВОРАЧИВАЕТСЯ: герой принял облик или снял его (Алексей 2026-12-23: «мой лист боя… переворачивается. И мне
// предоставляется теперь лист пантеры… как монетка, когда переворачивается… Потом, когда облик снимается, он также
// переворачивается обратно на основной лист персонажа»).
//
// ФИЗИЧЕСКИЙ СЦЕНАРИЙ (скилл physical-truth-effects). Лист — плотная карта на столе, у неё две стороны: на одной герой,
// на другой облик.
//  Причина: игрок согласился сменить тело (или тело зверя не выдержало удара, вышло время).
//  Сначала со стола уходит всё, что лежало на карте: окна закрываются сами.
//  Карту поддевают за край. Она тяжелее монетки внизу: трогается медленно, набирает ход, отрывается от стола (становится
//  чуть меньше, ближний край выходит к глазам). Свет ложится всё более косо, лицо темнеет, пока карта не встанет ребром.
//  Ребром она тоньше нитки: этот миг и есть смена стороны, подменять что-то на виду не нужно.
//  Другая сторона падает на стол, край касается первым, карта один раз вздрагивает и лежит. Ничего не вспыхивает и не
//  остаётся. Обратно карта крутится в другую сторону.
// «Меньше движения» в системе: лист просто уже другой.
//
// КАК СДЕЛАНО: перед перерисовкой со старой стороны снимается слепок (клон листа), новая рисуется под ним как обычно и
// меряется без поворота; слепок ждёт, пока закроются окна, и уходит на ребро, за ним встаёт настоящий лист.

const FAR = 'perspective(1400px)';

/**
 * @param {HTMLElement} pane лист (вкладка целиком, с шапкой)
 * @param {() => boolean} free на листе ничего не лежит: окна закрылись, кубики убраны
 */
export function turnOver(pane, free) {
  /** Идущий переворот: закончить сразу. @type {(() => void) | null} */
  let stop = null;

  return {
    /** Переворот начался или ждёт. */
    get busy() { return !!stop; },
    /** Лист перерисовывают посреди падения: положить его сразу, иначе плитки измерят наклонённый лист. */
    settle() { if (pane.dataset.turn === 'down') stop?.(); },
    /**
     * Снять слепок старой стороны; зовётся до перерисовки. Вернёт «перевернуть», его зовут после неё.
     * @param {1 | -1} dir 1 — в облик, -1 — обратно
     * @returns {() => void}
     */
    take(dir) {
      stop?.();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || typeof pane.animate !== 'function' || !pane.childElementCount) return () => {};
      const old = /** @type {HTMLElement} */ (pane.cloneNode(true));
      old.classList.add('is-old-side');
      old.inert = true;
      old.setAttribute('aria-hidden', 'true');
      const scrolled = [...pane.querySelectorAll('*')].map((e, i) => /** @type {[number, number]} */ ([i, e.scrollTop])).filter(([, y]) => y > 0);
      pane.after(old);
      const kids = old.querySelectorAll('*');
      for (const [i, y] of scrolled) kids[i].scrollTop = y;

      let live = true;
      /** @type {Animation | null} */
      let run = null;
      const end = () => {
        if (!live) return;
        live = false;
        stop = null;
        run?.cancel();
        old.remove();
        pane.style.visibility = '';
        delete pane.dataset.turn;
      };
      stop = end;

      const up = () => {
        if (!live) return;
        pane.dataset.turn = 'up';
        run = old.animate([
          { transform: `${FAR} rotateY(0deg) scale(1)`, filter: 'brightness(1)' },
          { transform: `${FAR} rotateY(${90 * dir}deg) scale(.94)`, filter: 'brightness(.5)' },
        ], { duration: 270, easing: 'cubic-bezier(.55, .04, .8, .6)', fill: 'forwards' });
        run.onfinish = down;
      };
      const down = () => {
        if (!live) return;
        old.remove();
        pane.style.visibility = '';
        pane.dataset.turn = 'down';
        run = pane.animate([
          { transform: `${FAR} rotateY(${-90 * dir}deg) scale(.94)`, filter: 'brightness(.5)', offset: 0, easing: 'cubic-bezier(.3, .35, .75, .85)' },
          { transform: `${FAR} rotateY(0deg) scale(1)`, filter: 'brightness(1)', offset: .64, easing: 'cubic-bezier(.2, .7, .5, 1)' },
          { transform: `${FAR} rotateY(${-4 * dir}deg) scale(1)`, filter: 'brightness(.97)', offset: .8, easing: 'cubic-bezier(.5, 0, .8, .5)' },
          { transform: `${FAR} rotateY(0deg) scale(1)`, filter: 'brightness(1)', offset: 1 },
        ], { duration: 400 });
        run.onfinish = end;
      };

      return () => {
        if (!live) return;
        // новая сторона уже нарисована под слепком и ждёт своей очереди
        pane.style.visibility = 'hidden';
        pane.dataset.turn = 'wait';
        let clear = 0; // сколько кадров подряд лист чист: последнее окно успевает уйти с глаз, потом карту поддевают
        const wait = () => {
          if (!live) return;
          if (!pane.isConnected) { end(); return; }
          clear = free() ? clear + 1 : 0;
          if (clear > 3) up(); else requestAnimationFrame(wait);
        };
        requestAnimationFrame(wait);
      };
    },
  };
}
