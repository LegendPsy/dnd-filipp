// ВХОД И АККАУНТ на главной: одна деталь, accountPart. Экран только ставит её на место; она сама знает, вошли ли, слушает сеть,
// сверяет героев с аккаунтом (store/mine.js) и открывает окно «Ваш аккаунт». Вход — store/account.js.
//
// Что видно (data-st):
//   none   «Войти через Google» и зачем
//   offline не вошли, связи нет: «Играть без сети» (вход обязателен, store/gate.js)
//   pass   играет без сети: наигранное уйдёт в аккаунт после входа
//   wait   со значка айфона ушли входить в браузер: число для сверки, «Отменить»
//   busy   «Входим…», «Загружаем ваших героев…»
//   in     строка «Вы вошли» с почтой, по нажатию окно аккаунта
//   off    вошли, связи нет: играть можно
//   again  вход больше не действует: войти ещё раз, герои на месте
//   error  кнопка входа и что случилось
//
// В словах «браузер», а не Safari или Chrome: входить можно из любого (Алексей 2026-12-27).

import { el } from './tabs/parts.js';
import { goldBtn, goldLink, softBtn, riskBtn } from './buttons.js';
import { partHead } from './heads.js';
import { pickRow } from './rows.js';
import { sureAsk } from './ask-box.js';
import { homeSheet } from './home-sheet.js';
import { heroCloud, isSample } from './samples.js';
import { heroLine, mainClass } from './hero-words.js';
import { DOOR_MS, enter, knock, leaveAtDoor, loginUrl, me, openDoor, doorNumber, shutDoor, takeBack, waiting, wentOut } from '../store/account.js';
import { leaveMine, quitMine, syncMine } from '../store/mine.js';
import { endPass, mayPlay, must, pass, passed, reach } from '../store/gate.js';
import { isOwn, listLocal, readLocal } from '../store/local.js';
import { plural } from './words.js';

/** Как часто значок спрашивает, вошли ли в браузере. */
const KNOCK_MS = 2000;
/** Связи нет: как часто смотреть, не появилась ли. */
const AGAIN_MS = 20_000;
/** Вернулись на главную сразу после сверки: второй раз сервер не спрашиваем. */
const FRESH_MS = 5000;

/** Почему вход не вышел, и что сделать. */
const WHY = {
  net: 'Нет связи с сервером. Нажмите ещё раз, когда появится интернет.',
  cancel: 'Вход не закончен. Нажмите ещё раз, когда захотите.',
  other: 'Этот вход начинали не здесь или слишком давно. Нажмите ещё раз.',
  refused: 'Сервер не принял вход. Подождите минуту и нажмите ещё раз.',
  late: 'Вход в браузере не закончился. Нажмите ещё раз.',
  stopped: 'Не получилось войти? Нажмите ещё раз.',
};
/** После чего пускаем играть без сети: вход пробовали, и он не вышел. Передумал на странице Google — не то же самое. */
const LET = ['net', 'refused', 'late', 'stopped'];
/** Почему не вышло выйти или удалить аккаунт. */
const NOT_NOW = {
  net: 'Нет связи с сервером, а сначала надо сохранить ваших героев. Попробуйте, когда появится интернет.',
  server: 'Сервер сейчас не ответил. Попробуйте через минуту.',
  sign: 'Вход больше не действует. Войдите ещё раз и попробуйте снова.',
  left: 'Этот аккаунт уже удалён.',
};

/** Адрес приложения без всего, что после «?»: на него Google возвращает ответ. */
const homeUrl = () => location.origin + location.pathname.replace(/index\.html$/, '');
/** Открыто значком с экрана «Домой» на айфоне: страница Google там зависает, входить надо в браузере. */
const fromIcon = () => /** @type {any} */ (navigator).standalone === true;

/** Чем кончилась последняя попытка войти. @type {keyof typeof WHY | null} */
let trouble = null;
let synced = 0;

/** @param {Storage} kv @returns {import('../store/mine.js').Env} */
const mineEnv = (kv) => ({
  kv, cloud: heroCloud(kv), guest: (id) => isSample(id, kv),
  words: (cls) => { const h = { build: { lv: cls.map((c) => ({ cls: c })) } }; return { line: heroLine(h), cls: mainClass(h) }; },
});

/**
 * Страницу открыл Google: закончить вход. Зовёт boot.js до того, как что-то показать.
 * @param {HTMLElement} root @param {Storage} kv @returns {Promise<boolean>} true — на экране уже всё сказано (вход для значка)
 */
export async function cameBack(root, kv) {
  const g = takeBack({ kv }, location.hash);
  if (!g) return false;
  history.replaceState(null, '', homeUrl() + (g.to || '')); // ответ Google в адресе не оставляем
  if (g.door) {
    const r = g.ok ? await leaveAtDoor({ kv }, g.door, g) : g;
    doorPage(root, g.door, kv, r.ok ? 'done' : r.why);
    return true;
  }
  const r = g.ok ? await enter({ kv }, g) : g;
  trouble = r.ok ? null : r.why;
  return false;
}

/**
 * Страница в браузере: вход для приложения со значка. Число здесь и там одно и то же: так видно, что впускаешь свой телефон,
 * а не того, кто прислал ссылку.
 * @param {HTMLElement} root @param {string} door @param {Storage} kv @param {'done' | keyof typeof WHY} [st]
 */
export function doorPage(root, door, kv, st) {
  root.replaceChildren();
  const panel = el('section', 'panel'), col = el('div', 'home'), box = el('section', 'acc');
  panel.dataset.body = 'panel';
  box.dataset.st = st === 'done' ? 'done' : 'door';
  const n = el('b', 'acc-n', String(doorNumber(door)));
  if (st === 'done') box.append(el('h1', 'home-title', 'Готово'), n, el('p', 'home-note', 'Вернитесь в приложение: оно войдёт само. На айфоне для этого есть маленькая стрелка «◀» слева вверху.'));
  else {
    const go = goldBtn('Войти через Google', async () => {
      go.disabled = true;
      location.assign(await loginUrl({ kv }, homeUrl(), { door }));
    }, 'acc-go');
    go.dataset.press = '';
    box.append(el('h1', 'home-title', 'Вход в приложение'), n, el('p', 'home-note', 'Такое же число сейчас на экране приложения? Тогда входите. Числа там нет или оно другое, значит, ссылку прислал кто-то чужой: закройте эту страницу.'), go);
    if (st) box.append(el('p', 'acc-t is-bad', WHY[st]));
  }
  col.append(box);
  panel.append(col);
  root.append(panel);
}

/**
 * Кнопка входа или строка аккаунта.
 * @param {{kv: Storage, again: () => void}} o again — список героев на экране пора нарисовать заново
 * @returns {HTMLElement}
 */
export function accountPart({ kv, again }) {
  const box = el('section', 'acc'), env = { kv };
  box.setAttribute('aria-live', 'polite');
  /** Дверь для значка: адрес готов до нажатия, иначе айфон не откроет браузер. @type {Awaited<ReturnType<typeof openDoor>> | null} */
  let door = null;
  /** @type {any} */ let timer = null;
  let asking = false, offline = false;
  /** Отвечают ли Google и сервер; пока не знаем, считаем, что да. */
  let net = navigator.onLine !== false;

  /** @param {string} st @param {(Node | string)[]} kids */
  const put = (st, ...kids) => {
    box.dataset.st = st;
    box.replaceChildren(...kids);
  };
  const say = (/** @type {string} */ t, bad = false) => el('p', 'acc-t' + (bad ? ' is-bad' : ''), t);

  /** Кнопка входа: со значка это ссылка в браузер, иначе вся страница уходит к Google. @param {string} label */
  const loginBtn = (label) => {
    if (fromIcon() && door) {
      const a = goldLink(label, 'x-safari-' + homeUrl() + '?door=' + door.door, 'acc-go');
      a.dataset.press = '';
      a.addEventListener('click', (e) => {
        if (!net || !navigator.onLine) {
          e.preventDefault();
          noNet();
          return;
        }
        trouble = null;
        wentOut(env);
        setTimeout(draw, 300); // сначала пусть откроется браузер
      });
      return a;
    }
    const b = goldBtn(label, async () => {
      b.disabled = true;
      net = await reach(); // иначе вместо приложения откроется страница браузера «нет соединения»
      if (!box.isConnected) return;
      if (!net) {
        noNet();
        return;
      }
      trouble = null;
      location.assign(await loginUrl(env, homeUrl(), { to: location.search }));
    }, 'acc-go');
    b.dataset.press = '';
    b.disabled = fromIcon(); // дверь ещё готовится, это доли секунды
    return b;
  };
  /** «Играть без сети»: пускаем к героям до первого возвращения интернета. @param {typeof goldBtn} make */
  const passBtn = (make) => {
    const b = make('Играть без сети', () => { pass(kv, net ? 'fail' : 'net'); again(); }, 'acc-pass');
    b.dataset.press = '';
    return b;
  };
  /** Сколько своих героев ждут входа на этом устройстве. */
  const waitWords = () => {
    const n = listLocal(kv).filter((h) => !isSample(h.id, kv) && isOwn(kv, h.id, readLocal(kv, h.id))).length;
    return n ? `На этом устройстве ${n} ${plural(n, 'герой', 'героя', 'героев')}. После входа ${n === 1 ? 'он перейдёт' : 'они перейдут'} в ваш аккаунт и ${n === 1 ? 'откроется' : 'откроются'} на любом вашем устройстве.`
      : 'Герои будут только вашими и откроются на любом вашем устройстве.';
  };
  const offlineNow = () => {
    put('offline', el('b', 'acc-who', 'Нет интернета'), passBtn(goldBtn), say('Всё, что наиграете, останется на этом устройстве. Интернет появится, войдёте через Google, и оно уйдёт в аккаунт.'));
    timer = setTimeout(wake, AGAIN_MS);
  };
  const noNet = () => (must() && !me(kv) ? offlineNow() : noNetWords());
  const noNetWords = () => put(me(kv) ? 'again' : 'error', loginBtn('Войти через Google'), say('Чтобы войти, нужен интернет. Герои с этого устройства открываются и без него.', true));

  function draw() {
    if (timer) clearTimeout(timer);
    timer = null;
    const m = me(kv);
    if (m) endPass(kv);
    if (waiting(env)) {
      const stop = softBtn('Отменить', () => { shutDoor(env); trouble = must() ? 'stopped' : null; void ready(true); }, 'acc-stop');
      const copy = softBtn('Скопировать ссылку для входа', async () => {
        const ok = await navigator.clipboard.writeText(homeUrl() + '?door=' + door?.door).then(() => true, () => false);
        copy.textContent = ok ? 'Скопировано: вставьте в браузер' : 'Не вышло скопировать';
      }, 'acc-copy');
      for (const b of [stop, copy]) b.dataset.press = '';
      put('wait', say('Войдите в браузере, там должно быть это же число:'), el('b', 'acc-n', String(door?.number ?? '')), say('Потом вернитесь сюда: приложение войдёт само. Браузер не открылся? Скопируйте ссылку и вставьте её в любой браузер на этом телефоне.'), copy, stop);
      timer = setTimeout(tick, KNOCK_MS);
    } else if (!m && must() && passed(kv) === 'net') {
      put('pass', el('b', 'acc-who', 'Игра без сети'), say('Интернет появится, войдёте через Google, и всё наигранное уйдёт в аккаунт.'));
      timer = setTimeout(wake, AGAIN_MS);
    } else if (!m && must() && passed(kv)) {
      put('pass', loginBtn('Войти через Google'), say('Вы играете без входа. Наигранное лежит на этом устройстве и уйдёт в аккаунт, когда войдёте.'));
    } else if (!m && must() && !net) {
      offlineNow();
    } else if (!m) {
      put(trouble ? 'error' : 'none', loginBtn('Войти через Google'), trouble ? say(WHY[trouble], true) : say(waitWords()),
        ...(trouble && must() && LET.includes(trouble) ? [passBtn(softBtn), say('А войти можно и позже: наигранное не пропадёт.')] : []));
    } else if (m.again) {
      put('again', loginBtn('Войти ещё раз'), say(trouble ? WHY[trouble] : 'Google просит войти снова. Герои на месте, играть можно, а в аккаунт они уйдут после входа.', true));
    } else {
      const row = pickRow('Вы вошли', offline ? [m.mail, 'Нет связи, играть можно: в аккаунт уйдёт само'] : m.mail, () => accountSheet(kv, again), { go: true, cls: 'acc-me' });
      put(offline ? 'off' : 'in', row);
    }
  }

  /** Значок: не вошли ли уже в браузере. */
  async function tick() {
    if (!box.isConnected || asking || document.visibilityState === 'hidden') return;
    if (!waiting(env)) {
      trouble = 'late';
      await ready(true);
      return;
    }
    asking = true;
    const r = await knock(env);
    asking = false;
    if (!box.isConnected) return;
    if (r?.ok) {
      trouble = null;
      const shut = !mayPlay(kv);
      endPass(kv);
      await sync(true);
      if (shut) again();
    } else if (r && r.why !== 'net') {
      trouble = r.why;
      await ready(true);
    } else if (waiting(env)) timer = setTimeout(tick, KNOCK_MS);
    else draw();
  }

  /** Приготовить дверь и нарисовать. @param {boolean} [fresh] прежняя больше не нужна */
  async function ready(fresh) {
    if (fromIcon()) door = await openDoor(env, { fresh });
    draw();
  }

  /** Сверить героев с аккаунтом. @param {boolean} [first] только что вошли */
  async function sync(first) {
    const m = me(kv);
    if (!m || m.again || (!first && Date.now() - synced < FRESH_MS)) {
      draw();
      return;
    }
    if (first) put('busy', say('Загружаем ваших героев…'));
    const r = await syncMine(mineEnv(kv));
    if (r.ok) synced = Date.now();
    offline = !r.ok && r.why === 'net';
    if (!box.isConnected) return;
    if ((r.ok && r.changed) || (!r.ok && r.why === 'left')) again();
    else draw();
  }

  /** Вход обязателен: есть ли связь, чтобы войти. Появилась у того, кто играл без сети, — главная снова просит войти. */
  async function check() {
    net = await reach();
    if (!box.isConnected || me(kv) || waiting(env)) return;
    if (net && passed(kv) === 'net') {
      endPass(kv);
      again();
    } else draw();
  }

  function wake() {
    if (!box.isConnected) {
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('online', wake);
      window.removeEventListener('pageshow', wake);
      return;
    }
    if (document.visibilityState === 'hidden') return;
    if (waiting(env)) void tick();
    else if (must() && !me(kv)) void check();
    else void sync();
  }
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('online', wake);
  window.addEventListener('pageshow', wake);

  draw();
  // дальше, когда деталь уже стоит на экране
  setTimeout(async () => {
    if (!box.isConnected) return;
    if (!me(kv) || me(kv)?.again) {
      await ready();
      if (waiting(env)) void tick();
      else if (must() && !me(kv)) await check();
    } else await sync(!synced);
  });
  // дверь живёт 10 минут: если главная открыта дольше, готовим новую
  const renew = setInterval(() => {
    if (!box.isConnected) clearInterval(renew);
    else if (door && !waiting(env) && (!me(kv) || me(kv)?.again)) void ready(true);
  }, DOOR_MS - 60_000);
  return box;
}

/** Окно «Ваш аккаунт». @param {Storage} kv @param {() => void} again */
function accountSheet(kv, again) {
  const m = me(kv);
  if (!m) return;
  const sheet = homeSheet('Ваш аккаунт', { over: true, onClosed: () => sheet.el.remove() });
  const say = (/** @type {string} */ t) => el('p', 'acc-t', t);
  const bad = el('p', 'acc-t is-bad');
  bad.hidden = true;
  const env = mineEnv(kv);

  const out = softBtn('Выйти на этом устройстве', () => run(out, 'Сохраняем и выходим…', () => leaveMine(env)), 'acc-out');
  const quit = riskBtn('Удалить аккаунт и героев', () => sureAsk(quit, {
    title: 'Удалить аккаунт?', sub: m.mail, yes: 'Удалить', text: 'Герои и почта сотрутся с сервера и со всех ваших устройств.\nПередумать можно 30 дней: просто войдите снова.',
    run: () => run(quit, 'Удаляем…', () => quitMine(env)),
  }), 'acc-quit');
  for (const b of [out, quit]) b.dataset.press = '';

  /** @param {HTMLButtonElement} b @param {string} busy @param {() => Promise<{ok: true} | {ok: false, why: string, names?: string[]}>} deed */
  async function run(b, busy, deed) {
    const was = b.textContent || '';
    out.disabled = quit.disabled = true;
    b.textContent = busy;
    bad.hidden = true;
    const r = await deed();
    out.disabled = quit.disabled = false;
    b.textContent = was;
    if (r.ok || r.why === 'left') {
      sheet.close();
      again();
      return;
    }
    bad.textContent = r.why === 'stuck' ? `Ещё не всё сохранено на сервере: ${(r.names || []).join(', ')}. Откройте этого героя, когда есть интернет, подождите немного и выйдите снова.`
      : NOT_NOW[/** @type {keyof typeof NOT_NOW} */ (r.why)] || NOT_NOW.server;
    bad.hidden = false;
  }

  sheet.body.append(
    el('b', 'acc-who', m.name || m.mail), ...(m.name ? [say(m.mail)] : []),
    say('Герои сохранены в вашем аккаунте. Открыть их можете только вы.'),
    partHead('Что о вас хранится', { s: true }),
    say('Почта, имя и картинка из Google, чтобы узнавать вас. Ваши герои. Партия, в которой вы играете. Больше ничего.'),
    partHead('Выйти', { s: true }),
    say('Герои уже на сервере. С этого устройства они уйдут и вернутся, когда вы войдёте снова.'),
    out, bad,
    partHead('Удалить', { s: true }),
    say('Герои и почта сотрутся с сервера. Передумать можно 30 дней: просто войдите снова.'),
    quit,
  );
  (document.getElementById('app') || document.body).append(sheet.el);
  sheet.open(true);
}
