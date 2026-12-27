// Проба входа через Google: возвращает ли айфон туда, откуда входили, если приложение открыто со значка.
// Приложение и сервер героев не трогает. После пробы папка vhod-proba/ удаляется.
//
// Как устроено: полный переход на страницу Google, ответ приходит обратно в адрес после «#».
// В метке state записано, откуда входили (icon или safari): память значка и память Safari у айфона разные,
// и только по метке из адреса видно, что вернулись не туда.

/** Имя нашего приложения у Google (Client ID). Не секрет: оно видно в адресе страницы входа. */
const CLIENT = '140971784311-o74ojf5q9d80gkk4lrk0s11bbjviuhmp.apps.googleusercontent.com';
const GOOGLE = 'https://accounts.google.com/o/oauth2/v2/auth';
const HERE = location.origin + location.pathname;
const KEY = 'vhod-proba'; // память сайта общая с приложением, поэтому своё имя и больше ничего не читаем

const $ = (id) => document.getElementById(id);
const place = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches ? 'icon' : 'safari';
/** Айфон может перенести память Safari в новый значок: чужую удачу за свою не считать. */
const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s?.place === place ? s : {}; } catch { return {}; } };
const save = (s) => localStorage.setItem(KEY, JSON.stringify({ ...s, place }));
/** Айфон, открыто со значка: Google здесь открылся бы маленьким окошком, а в нём вход зависает. */
const iosIcon = navigator.standalone === true;
const fromIcon = place === 'safari' && location.search === '?so-znachka';
const random = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');

/** Что написал Google о вошедшем: средняя часть ответа. Подпись здесь не проверяется, в приложении её проверит сервер. */
function claims(token) {
  const bytes = Uint8Array.from(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

/** Разобрать возвращение от Google. Возвращает неприятность словами или ''. */
function comeBack() {
  if (location.hash.length < 2) return '';
  const back = new URLSearchParams(location.hash.slice(1));
  if (!back.has('state')) return '';
  history.replaceState(null, '', location.pathname + location.search); // ответ не должен остаться в адресе
  const s = load(), from = back.get('state').split('.')[0];
  if (back.get('state') !== s.state) {
    return from !== place
      ? `Входили ${from === 'icon' ? 'со значка' : 'в браузере'}, а вернулись ${place === 'icon' ? 'в окно значка' : 'в браузер'}. Это важный ответ: пришли снимок этого экрана.`
      : 'Ответ пришёл на другую попытку. Нажми «Войти» ещё раз.';
  }
  const { nonce, at } = s;
  delete s.state; delete s.nonce; delete s.at;
  save(s);
  if (back.has('error')) return back.get('error') === 'access_denied' ? 'Вход отменён. Можно нажать ещё раз.' : `Google ответил отказом: ${back.get('error')}. Пришли снимок этого экрана.`;
  let who;
  try { who = claims(back.get('id_token')); } catch { return 'Ответ Google не прочитался. Пришли снимок этого экрана.'; }
  if (who.nonce !== nonce || who.aud !== CLIENT) return 'Ответ Google не от нашей попытки. Пришли снимок этого экрана.';
  save({ ...s, name: who.given_name ?? who.name ?? 'без имени', sec: Math.round((Date.now() - at) / 1000) });
  sessionStorage.setItem(KEY, '1');
  return '';
}

function show(trouble) {
  const s = load(), icon = place === 'icon', sent = fromIcon || s.fromIcon;
  $('where').textContent = icon ? 'Открыто со значка' : 'Открыто в браузере';
  const lost = !trouble && s.state && !iosIcon ? 'Прошлая попытка не вернулась сюда. Если не ты её отменил, пришли снимок этого экрана.' : '';
  $('text').textContent = trouble || lost || (s.name ? `Вернулись туда же, откуда входили, за ${s.sec}\u00a0с.` : iosIcon ? 'Нажми кнопку: откроется браузер. Войди там через Google.' : 'Нажми кнопку, выбери свой аккаунт Google и посмотри, вернёшься ли сюда же.');
  $('title').textContent = trouble || lost ? 'Не получилось' : s.name ? `Вход получился, ${s.name}` : 'Проба входа';
  const rows = [
    [trouble || lost ? 'bad' : s.name ? 'ok' : '', icon ? 'Вход со значка' : 'Вход в браузере'],
    [s.kept ? 'ok' : '', 'Помнит тебя после закрытия'],
  ];
  $('checks').replaceChildren(...rows.map(([cls, t]) => {
    const li = document.createElement('li'), mark = document.createElement('b');
    li.className = cls; mark.textContent = cls === 'ok' ? '✓' : cls === 'bad' ? '!' : '○';
    li.append(mark, t);
    return li;
  }));
  $('checks').hidden = iosIcon; // со значка входа больше нет, отмечать нечего
  $('go').textContent = s.name ? 'Войти ещё раз' : 'Войти через Google';
  $('go').hidden = !CLIENT || iosIcon;
  $('out').hidden = !CLIENT || !iosIcon;
  if (!CLIENT) $('text').textContent = 'Кнопка входа появится, когда мы подключим Google.';
  $('wipe').hidden = !s.name && !s.state;
  $('next').textContent = trouble || lost ? '' : !s.name ? (sent ? 'Ты в браузере. Войди здесь: Google должен узнать тебя без пароля.' : '')
    : sent ? 'Получилось. Пришли снимок этого экрана.' : !s.kept ? 'Дальше: закрой это окно совсем и открой снова.'
    : icon ? 'Всё. Пришли снимок этого экрана.'
      : 'Дальше: «Поделиться», потом «На экран „Домой“», и открой пробу со значка.';
}

// Со значка на айфоне вход идёт в браузере, где человек обычно уже вошёл в Google.
// Обычная ссылка открывает маленькое окошко внутри, поэтому у адреса особое начало x-safari- (только для https).
$('out').href = `x-safari-${HERE}?so-znachka`;

$('go').addEventListener('click', () => {
  const state = `${place}.${random()}`, nonce = random();
  save({ ...load(), state, nonce, at: Date.now(), ...(fromIcon ? { fromIcon } : {}) });
  location.assign(`${GOOGLE}?${new URLSearchParams({
    client_id: CLIENT, redirect_uri: HERE, response_type: 'id_token', scope: 'openid email profile', state, nonce, prompt: 'select_account',
  })}`);
});
$('wipe').addEventListener('click', () => { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); show(''); });

const trouble = comeBack();
const s = load();
if (s.name && !sessionStorage.getItem(KEY)) { save({ ...s, kept: true }); sessionStorage.setItem(KEY, '1'); }
show(trouble);
// возвращение кнопкой «Назад»: страница поднимается из памяти, как была
addEventListener('pageshow', (e) => { if (e.persisted) show(''); });
document.documentElement.dataset.ready = '1';
