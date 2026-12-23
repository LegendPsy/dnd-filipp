// @ts-check
// «‹ ОТКУДА ПРИШЛИ» — одна на всё приложение строка «шаг назад» (Алексей 2026-12-23: «ты её нажимаешь, и просто
// закрывается нынешняя вкладочка, и возвращается предыдущая… Вот так, очень классно»). Стоит над названием окна и
// называет окно, в которое вернёт. Карточки (drawer.js) и описания внутри окна броска (tray-boost.js) берут её отсюда;
// другой кнопки «Назад» для чтения не заводить. Вид — .up-line в cards.css.

/**
 * @param {string} cls свои классы места @param {() => void} onTap
 * @returns {{ b: HTMLButtonElement, say: (from: string) => void }} say — назвать, куда вернёт
 */
export function upLine(cls, onTap) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `up-line ${cls}`;
  b.addEventListener('click', onTap);
  return {
    b,
    say(from) {
      b.textContent = from;
      b.setAttribute('aria-label', `Назад: ${from}`);
    },
  };
}
