// Сервис-воркер приложения: хранит всё приложение на телефоне и даёт открывать его без интернета.
//
// Как работает (простыми словами):
// 1. Установка: скачивает ВСЕ файлы из списка FILES и сверяет отпечаток каждого.
//    Хоть один не совпал или не скачался → установка не удалась, остаётся прежняя версия.
//    Так никогда не бывает «половина файлов старая, половина новая».
//    Файлы, которые не изменились, берутся из прежней версии на телефоне, а не качаются заново.
//    Связь оборвалась → скачанное остаётся (у каждого файла свой отпечаток) и следующая попытка продолжает с того же места.
//    Сколько уже есть, воркер говорит открытым страницам: по этому идёт полоса первого запуска (whole.js).
// 2. Новая версия ждёт. Включается при следующем запуске приложения (это делает boot.js),
//    чтобы ничего не менялось посреди игры. Если же открыта только главная (нет героя ?h= и создания ?make=),
//    новая версия включается сразу и главная сама перезагружается: старая копия не висит на экране
//    (так было у Алексея 2026-12-12: старая сборка без кнопок, а новая лежала и ждала).
//    Скины из списка LATER заранее не качаются: их файлы приходят, когда скин надели или рассматривают в «Оформлении»,
//    и с этого мига лежат на телефоне. Новая версия обновляет вместе со всеми те из них, что на телефоне уже есть.
// 3. Включение: удаляет только СВОИ старые хранилища (имена начинаются с «app-»).
// 4. Открытие: файлы отдаются с телефона. Стенд (stand/) берётся «сначала из сети»,
//    чтобы на проверке было видно самое свежее.
//
// VERSION, FILES и LATER дописывает сверху tools/stamp.js.

/** @type {ServiceWorkerGlobalScope} */
const sw = /** @type {any} */ (self);
const PREFIX = 'app-';
const CACHE = PREFIX + VERSION;
const SCOPE = sw.registration.scope; // …/app/
const HASH_HEADER = 'x-app-hash';

sw.addEventListener('install', (event) => {
  event.waitUntil(precache().then(switchIfCalm));
});

/** Открыта ли на этой странице игра: герой (?h=) или создание (?make=). @param {string} href */
const busy = (href) => {
  const u = new URL(href);
  return u.searchParams.has('h') || u.searchParams.has('make');
};

/** Сразу включаемся, если ни на одной вкладке нет игры. */
let calmSwitch = false;
async function switchIfCalm() {
  // самая первая установка ничего не перезагружает: открытая страница уже новая
  if (!sw.registration.active) return;
  const tabs = await sw.clients.matchAll({ type: 'window', includeUncontrolled: true });
  if (tabs.some((c) => busy(c.url))) return;
  calmSwitch = true;
  await sw.skipWaiting();
}

sw.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((n) => n.startsWith(PREFIX) && n !== CACHE).map((n) => caches.delete(n)));
      await sw.clients.claim();
      // Не ждём: пока включение не кончилось, айфон не отдаёт ни одной страницы. Ждали здесь перезагрузку главной,
      // а она ждала конца включения: оба стояли вечно, «Новая версия…» висела (Алексей 2027-01-01).
      if (calmSwitch) showNew();
    })()
  );
});

/** Главная со старой копией перезагружается и показывает новую. */
async function showNew() {
  const tabs = (await sw.clients.matchAll({ type: 'window' })).filter((c) => !busy(c.url));
  // страница перезагружается сама по сообщению (engine/shell/update.js)
  for (const c of tabs) c.postMessage('reload');
  // не услышала (совсем старая копия) — её перезагружает воркер
  await new Promise((r) => setTimeout(r, 3000));
  for (const c of tabs) if (await sw.clients.get(c.id)) await c.navigate(c.url).catch(() => null);
}

sw.addEventListener('message', (event) => {
  if (event.data === 'activate') sw.skipWaiting();
  if (event.data === 'version' && event.source) event.source.postMessage({ version: VERSION });
  // какая версия на сервере (строка «Обновить» на главной, engine/shell/fresh.js); спрашивает воркер,
  // чтобы без интернета страница не сыпала ошибками в журнал
  if (event.data === 'server-version' && event.source) {
    const to = event.source;
    event.waitUntil(serverVersion().then((v) => to.postMessage({ serverVersion: v })));
  }
});

/** Версия sw.js на сервере и когда его выложили. */
async function serverVersion() {
  try {
    const res = await fetch(SCOPE + 'sw.js?fresh=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) return null;
    const m = /const VERSION = '([0-9a-f]+)'/.exec(await res.text());
    return m ? { version: m[1], at: res.headers.get('last-modified') } : null;
  } catch {
    return null;
  }
}

sw.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(SCOPE)) return;
  event.respondWith(answer(event));
});

/**
 * Скачивает всю версию целиком: общие файлы и те скины, что на этом телефоне уже есть.
 */
async function precache() {
  const cache = await caches.open(CACHE);
  const paths = [...Object.keys(FILES), ...(await ownLater())];
  let have = 0, said = 0, i = 0;
  /** @type {any} */ let bad = null;
  /** @param {string} [end] */
  const say = async (end) => {
    said = Date.now();
    for (const c of await sw.clients.matchAll({ type: 'window', includeUncontrolled: true })) c.postMessage({ load: { have, all: paths.length, end } });
  };
  // Восемь файлов разом; первая неудача останавливает всех, но начатое дожидаемся.
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (!bad && i < paths.length) {
      const p = paths[i++];
      try { await fetchOne(cache, p); have++; } catch (err) { bad ||= err; }
      if (Date.now() - said > 120) await say();
    }
  }));
  if (!bad) return;
  // кончилось место: недокачанное только мешает
  const full = bad.name === 'QuotaExceededError';
  if (full) await caches.delete(CACHE);
  await say(full ? 'full' : bad.net ? 'net' : 'bad');
  throw bad;
}

/** Файлы скинов, которые лежат в прежней версии на телефоне: игрок их надевал. */
async function ownLater() {
  /** @type {Set<string>} */ const own = new Set();
  for (const name of await caches.keys()) {
    if (!name.startsWith(PREFIX) || name === CACHE) continue;
    for (const r of await (await caches.open(name)).keys()) own.add(r.url.slice(SCOPE.length));
  }
  return Object.keys(LATER).filter((p) => own.has(p));
}

/**
 * @param {Cache} cache
 * @param {string} path
 */
async function fetchOne(cache, path) {
  const want = FILES[path] || LATER[path];
  const url = SCOPE + path;
  // уже лежит с прошлой, оборванной попытки
  const mine = await cache.match(url);
  if (mine && mine.headers.get(HASH_HEADER) === want) return;
  const old = await findOld(url, want);
  if (old) {
    await cache.put(url, old);
    return;
  }
  /** Связь оборвалась: до ответа или посреди файла. @param {any} err */
  const cut = (err) => { throw Object.assign(new Error(`${path}: ${err.message}`), { net: true }); };
  const res = await fetch(url, { cache: 'reload' }).catch(cut);
  if (!res.ok) throw new Error(`${path}: ответ ${res.status}`);
  const buf = await res.arrayBuffer().catch(cut);
  const got = await hash(buf);
  if (got !== want) throw new Error(`${path}: отпечаток ${got}, ждали ${want} (сервер ещё не обновился?)`);
  // Только тип файла и отпечаток: заголовки сжатия и длины от сервера к уже распакованному телу не подходят.
  const headers = new Headers({ [HASH_HEADER]: got });
  const type = res.headers.get('content-type');
  if (type) headers.set('content-type', type);
  await cache.put(url, new Response(buf, { status: 200, statusText: 'OK', headers }));
}

/**
 * Тот же файл с тем же отпечатком в прежней версии на телефоне.
 * @param {string} url
 * @param {string} want
 */
async function findOld(url, want) {
  for (const name of await caches.keys()) {
    if (!name.startsWith(PREFIX) || name === CACHE) continue;
    const hit = await (await caches.open(name)).match(url);
    if (hit && hit.headers.get(HASH_HEADER) === want) return hit;
  }
  return null;
}

/** @param {ArrayBuffer} buf */
async function hash(buf) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', buf));
  return Array.from(d.slice(0, 8), (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Ответ на запрос страницы приложения.
 * @param {FetchEvent} event
 */
async function answer(event) {
  const req = event.request;
  const url = new URL(req.url);
  let path = url.pathname.slice(new URL(SCOPE).pathname.length);
  if (path === '' || path.endsWith('/')) path += 'index.html';

  if (await fromStand(event, path)) return networkFirst(req, path);

  const cache = await caches.open(CACHE);
  const hit = await cache.match(SCOPE + path);
  if (hit) return hit;
  // Файл скина понадобился впервые: берём из сети и оставляем на телефоне. Не вышло (сервер уже новее, нет места) —
  // ниже он придёт прямо из сети, просто не запомнится.
  if (LATER[path]) {
    const got = await fetchOne(cache, path).then(() => cache.match(SCOPE + path)).catch(() => null);
    if (got) return got;
  }
  // Неизвестный адрес внутри приложения при открытии страницы → главная приложения.
  if (req.mode === 'navigate') {
    const home = await cache.match(SCOPE + 'index.html');
    if (home) return home;
  }
  return fetch(req);
}

/**
 * Запрос со стенда или к стенду?
 * @param {FetchEvent} event
 * @param {string} path
 */
async function fromStand(event, path) {
  if (path.startsWith('stand/')) return true;
  if (!event.clientId) return false;
  const client = await sw.clients.get(event.clientId);
  return !!client && client.url.startsWith(SCOPE + 'stand/');
}

/**
 * Сначала из сети (самое свежее), без сети из телефона.
 * @param {Request} req
 * @param {string} path
 */
async function networkFirst(req, path) {
  try {
    // И страницу, и файлы сверяем с сервером (no-cache): иначе браузер может отдать
    // страницу или файл из своей памяти, и новая страница встретится со старым кодом.
    const fresh = req.mode === 'navigate' ? new Request(req.url, { cache: 'no-cache', credentials: 'same-origin', redirect: 'manual' }) : new Request(req, { cache: 'no-cache' });
    return await fetch(fresh);
  } catch (err) {
    const hit = await (await caches.open(CACHE)).match(SCOPE + path);
    if (hit) return hit;
    throw err;
  }
}
