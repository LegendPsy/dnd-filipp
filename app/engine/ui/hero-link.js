// Ссылка и код героя: одни и те же кнопки в «Настройках» («Ваш герой»), после создания героя и на вопросе «Играете или
// смотрите» (open.js). Ссылка — единственный ключ к герою на сервере: память браузера может стереться (Safari стирает её
// через неделю без захода на сайт), телефон может потеряться. Забрал игрок ссылку или код — save.kept(), больше не предлагаем.
import { el } from './tabs/parts.js';
import { softBtn } from './buttons.js';
import { codeGroups } from './home.js';

/** Скопировать текст. @param {string} t @returns {Promise<boolean>} */
async function copy(t) {
  try {
    await globalThis.navigator.clipboard.writeText(t);
    return true;
  } catch {
    return false;
  }
}

/** «Отправить ссылку на героя» и сама ссылка: она видна, только когда её не вышло скопировать. @param {import('./settings.js').SaveInfo} save */
export function shareLink(save) {
  const link = save.link(), url = el('div', 'set-link', link);
  url.hidden = true;
  const share = softBtn('Отправить ссылку на героя', async () => {
    const nav = /** @type {any} */ (globalThis.navigator);
    if (nav?.share) {
      try {
        await nav.share({ title: 'Герой', url: link });
        share.textContent = 'Ссылка отправлена';
        save.kept?.();
        return;
      } catch (e) {
        if (/** @type {any} */ (e)?.name === 'AbortError') return; // передумали отправлять
      }
    }
    // ответ на нажатие прямо на кнопке, без всплывающих уведомлений
    const ok = await copy(link);
    share.textContent = ok ? 'Ссылка скопирована' : 'Скопируйте ссылку ниже';
    url.hidden = ok;
    if (ok) save.kept?.();
  }, 'set-share');
  return [share, url];
}

/** Код героя и «Скопировать код». @param {import('./settings.js').SaveInfo} save */
export function copyCode(save) {
  const code = el('div', 'set-code', codeGroups(save.id));
  code.setAttribute('aria-label', 'Код героя');
  const cp = softBtn('Скопировать код', async () => {
    const ok = await copy(save.id);
    cp.textContent = ok ? 'Код скопирован' : 'Перепишите код выше';
    if (ok) save.kept?.();
  }, 'set-copy');
  return [code, cp];
}
