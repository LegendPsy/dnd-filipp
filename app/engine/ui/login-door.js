// СТРАНИЦА ВХОДА ДЛЯ ЗНАЧКА: на айфоне приложение с экрана «Домой» входит через браузер (почему — store/account.js), и браузер
// открывает не приложение, а эту маленькую страницу: /vhod-proba/ рядом с /app/.
//
// Почему не само приложение: браузер помнит свою копию приложения и открывает её первой, а копия может быть старой и про вход не
// знать (айфон Алексея 2026-12-27: вместо кнопки пустая главная). Без копии он сначала качал бы приложение целиком. Страница
// лежит ВНЕ папки app/, поэтому сторож копии (sw.js) её не трогает: она всегда свежая и открывается сразу.
//
// Папка называется vhod-proba, потому что этот адрес вписан у Google как разрешённый. Переименовать — сначала вписать новый там.

import { el } from './dom.js';
import { goldBtn, goldLink } from './buttons.js';
import { doorNumber, leaveAtDoor, loginUrl, takeBack } from '../store/account.js';

/** Почему вход не вышел, и что сделать. */
export const WHY = {
  net: 'Нет связи с сервером. Нажмите ещё раз, когда появится интернет.',
  cancel: 'Вход не закончен. Нажмите ещё раз, когда захотите.',
  other: 'Этот вход начинали не здесь или слишком давно. Нажмите ещё раз.',
  refused: 'Сервер не принял вход. Подождите минуту и нажмите ещё раз.',
  late: 'Вход в браузере не закончился. Нажмите ещё раз.',
  stopped: 'Не получилось войти? Нажмите ещё раз.',
};
/** @typedef {keyof typeof WHY} Why */

/** Адрес этой страницы без всего, что после «?»: на него Google возвращает ответ. */
export const homeUrl = () => location.origin + location.pathname.replace(/index\.html$/, '');
/** Адрес страницы входа; зовут из приложения. @param {string} door отпечаток ключа значка */
export const doorLink = (door) => new URL('../vhod-proba/?door=' + door, homeUrl()).href;

/** Нарисовать страницу. @param {HTMLElement} root @param {Storage} kv */
export async function doorPage(root, kv) {
  const g = takeBack({ kv }, location.hash), asked = new URLSearchParams(location.search).get('door') || '';
  const door = g ? g.door : /^[0-9a-f]{64}$/.test(asked) ? asked : undefined;
  if (g) history.replaceState(null, '', homeUrl() + (door ? '?door=' + door : '')); // ответ Google в адресе не оставляем
  if (!door) {
    show(root, 'lost', [title('Вход в приложение'), note('Начните вход в приложении: нажмите там «Войти через Google».'), goldLink('Открыть приложение', '../app/', 'acc-go')]);
    return;
  }
  if (!g) {
    ask(root, kv, door);
    return;
  }
  if (g.ok) show(root, 'busy', [title('Входим…'), number(door)]);
  const r = g.ok ? await leaveAtDoor({ kv }, door, g) : g;
  if (r.ok) show(root, 'done', [title('Готово'), number(door), note('Вернитесь в приложение: оно войдёт само. На айфоне для этого есть маленькая стрелка «◀» слева вверху.')]);
  else ask(root, kv, door, r.why);
}

/**
 * Число здесь и в приложении одно и то же: так видно, что впускаешь свой телефон, а не того, кто прислал ссылку.
 * @param {HTMLElement} root @param {Storage} kv @param {string} door @param {Why} [why]
 */
function ask(root, kv, door, why) {
  const go = goldBtn('Войти через Google', async () => {
    go.disabled = true;
    location.assign(await loginUrl({ kv }, homeUrl(), { door }));
  }, 'acc-go');
  // вернулись стрелкой «назад» со страницы Google: кнопка снова живая
  window.addEventListener('pageshow', () => { go.disabled = false; });
  show(root, 'door', [title('Вход в приложение'), number(door),
    note('Такое же число сейчас на экране приложения? Тогда входите. Числа там нет или оно другое, значит, ссылку прислал кто-то чужой: закройте эту страницу.'),
    go, ...(why ? [el('p', 'acc-t is-bad', WHY[why])] : [])]);
}

const title = (/** @type {string} */ t) => el('h1', 'home-title', t);
const note = (/** @type {string} */ t) => el('p', 'home-note', t);
const number = (/** @type {string} */ door) => el('b', 'acc-n', String(doorNumber(door)));

/** @param {HTMLElement} root @param {string} st @param {HTMLElement[]} kids */
function show(root, st, kids) {
  const panel = el('section', 'panel'), col = el('div', 'home'), box = el('section', 'acc');
  panel.dataset.body = 'panel';
  box.dataset.st = st;
  for (const k of kids) if (k.matches('.go')) k.dataset.press = '';
  box.append(...kids);
  col.append(box);
  panel.append(col);
  root.replaceChildren(panel);
}
