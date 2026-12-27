// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/login-door.js
import { el } from './dom.js';
import { goldBtn, goldLink } from './buttons.js';
import { doorNumber, leaveAtDoor, loginUrl, takeBack } from '../store/account.js';
export const WHY = {
    net: 'Нет связи с сервером. Нажмите ещё раз, когда появится интернет.',
    cancel: 'Вход не закончен. Нажмите ещё раз, когда захотите.',
    other: 'Этот вход начинали не здесь или слишком давно. Нажмите ещё раз.',
    refused: 'Сервер не принял вход. Подождите минуту и нажмите ещё раз.',
    late: 'Вход в браузере не закончился. Нажмите ещё раз.',
    stopped: 'Не получилось войти? Нажмите ещё раз.',
};
export const homeUrl = () => location.origin + location.pathname.replace(/index\.html$/, '');
export const doorLink = (door) => new URL('../vhod-proba/?door=' + door, homeUrl()).href;
export async function doorPage(root, kv) {
    const g = takeBack({ kv }, location.hash), asked = new URLSearchParams(location.search).get('door') || '';
    const door = g ? g.door : /^[0-9a-f]{64}$/.test(asked) ? asked : undefined;
    if (g)
        history.replaceState(null, '', homeUrl() + (door ? '?door=' + door : ''));
    if (!door) {
        show(root, 'lost', [title('Вход в приложение'), note('Начните вход в приложении: нажмите там «Войти через Google».'), goldLink('Открыть приложение', '../app/', 'acc-go')]);
        return;
    }
    if (!g) {
        ask(root, kv, door);
        return;
    }
    if (g.ok)
        show(root, 'busy', [title('Входим…'), number(door)]);
    const r = g.ok ? await leaveAtDoor({ kv }, door, g) : g;
    if (r.ok)
        show(root, 'done', [title('Готово'), number(door), note('Вернитесь в приложение: оно войдёт само. На айфоне для этого есть маленькая стрелка «◀» слева вверху.')]);
    else
        ask(root, kv, door, r.why);
}
function ask(root, kv, door, why) {
    const go = goldBtn('Войти через Google', async () => {
        go.disabled = true;
        location.assign(await loginUrl({ kv }, homeUrl(), { door }));
    }, 'acc-go');
    window.addEventListener('pageshow', () => { go.disabled = false; });
    show(root, 'door', [title('Вход в приложение'), number(door),
        note('Такое же число сейчас на экране приложения? Тогда входите. Числа там нет или оно другое, значит, ссылку прислал кто-то чужой: закройте эту страницу.'),
        go, ...(why ? [el('p', 'acc-t is-bad', WHY[why])] : [])]);
}
const title = (t) => el('h1', 'home-title', t);
const note = (t) => el('p', 'home-note', t);
const number = (door) => el('b', 'acc-n', String(doorNumber(door)));
function show(root, st, kids) {
    const panel = el('section', 'panel'), col = el('div', 'home'), box = el('section', 'acc');
    panel.dataset.body = 'panel';
    box.dataset.st = st;
    for (const k of kids)
        if (k.matches('.go'))
            k.dataset.press = '';
    box.append(...kids);
    col.append(box);
    panel.append(col);
    root.replaceChildren(panel);
}
