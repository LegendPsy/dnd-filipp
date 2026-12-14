// Ошибка iOS в приложении на экране «Домой» (Алексей 2026-12-14, волшебник): после того как один раз открылась
// клавиатура (поиск, имя героя), высота страницы остаётся меньше экрана, пока приложение не закрыть совсем.
// Весь интерфейс уезжает вверх, вкладки висят выше края, внизу пустая тёмная полоса. Это держится и после перехода
// на другую страницу (главная → герой). Лечение: когда клавиатуры нет, а высота меньше экрана, на один кадр убираем
// и возвращаем корень страницы — iOS заново меряет экран. В обычном браузере и на Android ничего не делаем.
// На iOS 26 одного этого мало (главное меню так и оставалось короче): там окно короче, пока сам документ ниже экрана,
// поэтому в skins/base/skin.css документ с экрана «Домой» растёт до полного экрана (min-height html).

/**
 * @param {HTMLElement} root <main id="app">
 * @param {any} [win] окно (в проверках — поддельное)
 * @returns {{ check: () => boolean }} check — проверить и поправить сейчас (true — поправили)
 */
export function keepFullHeight(root, win = globalThis.window) {
  const nav = /** @type {any} */ (win.navigator);
  const standalone = !!(nav?.standalone || win.matchMedia?.('(display-mode: standalone)')?.matches);
  /** Полная высота экрана в этом повороте. */
  const full = () => {
    const a = win.screen?.width || 0, b = win.screen?.height || 0;
    return win.innerWidth <= win.innerHeight ? Math.max(a, b) : Math.min(a, b);
  };
  let max = win.innerHeight;
  /** Клавиатура открыта: поле ввода в фокусе — тогда меньшая высота законна. */
  const typing = () => {
    const a = win.document?.activeElement;
    return !!a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.isContentEditable);
  };
  function check() {
    if (!standalone || typing()) return false;
    max = Math.max(max, win.innerHeight);
    const want = Math.max(max, full());
    // клавиатура могла прокрутить сам документ — после неё он всегда в начале (экран без прокрутки)
    if (win.scrollY || win.document?.scrollingElement?.scrollTop) win.scrollTo?.(0, 0);
    if (want - win.innerHeight <= 4) return false;
    // корень на один кадр убран: iOS пересчитывает высоту видимой части
    const keep = [...root.querySelectorAll('*')].filter((e) => e.scrollTop).map((e) => /** @type {[Element, number]} */ ([e, e.scrollTop]));
    root.style.display = 'none';
    void root.offsetHeight;
    root.style.display = '';
    void root.offsetHeight;
    for (const [e, t] of keep) e.scrollTop = t;
    return true;
  }
  if (standalone) {
    const later = () => win.setTimeout(check, 140);
    win.addEventListener('focusout', later);
    win.addEventListener('pageshow', later);
    win.addEventListener('resize', () => { if (!typing()) max = Math.max(max, win.innerHeight); });
    win.document?.addEventListener('visibilitychange', later);
    later();
  }
  return { check };
}
