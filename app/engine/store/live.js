// @ts-check
// Живая связь: сервер «звонит» — есть новое. Телефон сам забирает новое своим ключом (party-sync.js, session.js).
//
// В звонке только номер версии: ни хитов, ни имён, ни кода героя. Поэтому канал ничего не выдаст, даже если его
// подслушать. Имя канала длинное и случайное, его даёт сервер вместе с партией или героем (tools/sql). Канал закрытый:
// телефоны в нём только слушают, звонит одна база.
//
// Правила:
// 1. Канал — удобство, а не опора. Не открылся, молчит, сервер старый: линия сама спрашивает «нет ли нового» раз в poll() мс.
// 2. «Открыт» — это когда сервер сказал, что звонки уже идут (system ok), а не когда открылся сокет. В этот миг линия ещё раз
//    спрашивает новое: между прошлым ответом и открытием звонок мог пройти мимо.
// 3. Верим ответу, а не состоянию: на айфоне сокет в фоне умирает молча. Свернули — закрываем сами; вернулись или
//    появилась сеть — спрашиваем новое сразу и открываем заново. Пока открыт, спрашиваем «ты здесь?» и ждём ответа:
//    на виду (poll короткий) каждые 6 с, иначе раз в 25 с, как просит Supabase.
// 4. Свёрнутое приложение не делает ничего.
//
// Язык сервера: https://supabase.com/docs/guides/realtime/protocol, вид 1.0.0 (только текст). Библиотека Supabase не нужна:
// нам хватает «войти», «я здесь» и «пришёл звонок».

import { SERVER } from './cloud.js';

/** «Ты здесь?» — как часто и сколько ждать ответа: линия на виду и нет. */
const BEAT = { near: 6000, nearWait: 4000, far: 25_000, farWait: 8000 };
/** Линия на виду: без канала спрашивает чаще, чем раз в полминуты. */
const NEAR_POLL = 30_000;
/** Сколько ждать, пока откроется сокет и сервер пустит во все каналы. */
const OPEN_MS = 12_000;
/** Через сколько пробовать снова после n-й неудачи подряд; сервер не пускает — реже. */
const AGAIN = [1000, 2000, 5000, 10_000, 30_000, 60_000];
const REFUSED_MS = 5 * 60_000;
const REFUSED = /^(Unauthorized|RealtimeDisabled|TenantNotFound|PrivateOnly)/;
/** Канал продержался столько — прошлые неудачи забыты. */
const FIRM_MS = 30_000;

/**
 * @typedef {Object} Line  кто слушает
 * @property {(v: number | null, to?: string) => void} news  есть новое: v — версия из звонка; null — неизвестно, спросите сервер
 * @property {() => number} poll   как часто спрашивать, пока канала нет, мс; 0 — не спрашивать
 * @property {() => void} [rest]   приложение свернули
 * @property {() => void} [stop]   вместо этой линии встала другая
 *
 * @typedef {Line & {ch: string | null, on: boolean, ref: string, timer: any}} Wire
 * @typedef {ReturnType<typeof makeLive>} Live
 */

/**
 * @param {{url?: string, key?: string, Socket?: any, setTimer?: (fn: () => void, ms: number) => any, clearTimer?: (t: any) => void, now?: () => number}} [o]
 */
export function makeLive(o = {}) {
  const Socket = 'Socket' in o ? o.Socket : globalThis.WebSocket;
  const address = `${(o.url ?? SERVER.url).replace(/^http/, 'ws')}/realtime/v1/websocket?apikey=${o.key ?? SERVER.key}&vsn=1.0.0`;
  const setTimer = o.setTimer ?? ((/** @type {() => void} */ fn, /** @type {number} */ ms) => setTimeout(fn, ms));
  const clearTimer = o.clearTimer ?? ((/** @type {any} */ t) => clearTimeout(t));
  const now = o.now ?? (() => Date.now());

  /** @type {Map<string, Wire>} */
  const lines = new Map();
  let awake = true, off = false;
  /** @type {any} */
  let sock = null;
  let up = false; // сокет открыт, можно писать
  let ref = 0, fails = 0, since = 0, beatRef = '';
  /** @type {any} */ let again = null; // когда открыть снова
  /** @type {any} */ let late = null; // открывается слишком долго
  /** @type {any} */ let beat = null; // следующий «ты здесь?»
  /** @type {any} */ let reply = null; // ждём ответа на него

  const drop = (/** @type {any} */ t) => {
    if (t != null) clearTimer(t);
    return null;
  };
  const all = () => [...lines.values()];
  const near = () => all().some((l) => l.poll() > 0 && l.poll() < NEAR_POLL);

  /** @param {string} topic @param {string} event @param {any} payload @param {string} [join] номер входа в канал */
  function say(topic, event, payload, join) {
    const r = String(++ref);
    try {
      sock.send(JSON.stringify({ topic, event, payload, ref: r, ...(topic === 'phoenix' ? {} : { join_ref: join || r }) }));
    } catch { /* сокет уже закрылся: об этом скажет он сам или молчание на «ты здесь?» */ }
    return r;
  }

  /** Линия без канала спрашивает сама. Отсчёт с начала; идёт ли он уже, смотрит wait(). @param {Wire} l */
  function ask(l) {
    l.timer = drop(l.timer);
    if (off || !awake || l.on) return;
    const ms = l.poll();
    if (ms > 0) l.timer = setTimer(() => {
      l.timer = null;
      l.news(null);
      ask(l);
    }, ms);
  }

  /** То же, но начатый отсчёт не сбивается: попытки открыть канал чаще, чем poll(). @param {Wire} l */
  const wait = (l) => { if (l.timer == null) ask(l); };

  // ── сокет ──

  /** @param {Wire} l */
  function join(l) {
    l.on = false;
    l.ref = say('realtime:' + l.ch, 'phx_join', {
      config: { private: true, broadcast: { ack: false, self: false, replication_ready: true }, presence: { enabled: false }, postgres_changes: [] },
    });
  }

  /** Все ли каналы открылись вовремя. */
  function hurry() {
    late = drop(late);
    if (sock && all().some((l) => l.ch && !l.on)) late = setTimer(() => lost(), OPEN_MS);
  }

  function open() {
    if (off || !awake || sock || again != null || !Socket || !all().some((l) => l.ch)) return;
    /** @type {any} */
    let s;
    try {
      s = new Socket(address);
    } catch {
      lost();
      return;
    }
    sock = s;
    hurry();
    s.onopen = () => {
      if (s !== sock) return;
      up = true;
      for (const l of all()) if (l.ch) join(l);
      beats();
    };
    s.onmessage = (/** @type {any} */ e) => {
      if (s === sock) heard(e.data);
    };
    s.onclose = s.onerror = () => {
      if (s === sock) lost();
    };
  }

  function shut() {
    const s = sock;
    sock = null;
    up = false;
    late = drop(late);
    beat = drop(beat);
    reply = drop(reply);
    for (const l of all()) l.on = false;
    try {
      s?.close();
    } catch { /* уже закрыт */ }
  }

  /** Канала больше нет (или он не открылся). @param {boolean} [refused] сервер не пускает: частить незачем */
  function lost(refused = false) {
    const had = all().filter((l) => l.on);
    shut();
    if (off || !awake) return;
    if (had.length && now() - since > FIRM_MS) fails = 0;
    const ms = refused ? REFUSED_MS : AGAIN[Math.min(fails, AGAIN.length - 1)];
    fails++;
    drop(again);
    again = setTimer(() => {
      again = null;
      open();
    }, ms);
    for (const l of all()) {
      if (had.includes(l) && l.poll() > 0) l.news(null); // звонок мог пройти мимо
      wait(l);
    }
  }

  /** «Ты здесь?»: нет ответа — канала нет, что бы ни говорил сокет. */
  function beats() {
    beat = drop(beat);
    if (!up || reply != null) return;
    beat = setTimer(() => {
      beat = null;
      beatRef = say('phoenix', 'heartbeat', {});
      reply = setTimer(() => {
        reply = null;
        lost();
      }, near() ? BEAT.nearWait : BEAT.farWait);
    }, near() ? BEAT.near : BEAT.far);
  }

  /** @param {any} data */
  function heard(data) {
    /** @type {any} */
    let m;
    try {
      m = JSON.parse(data);
    } catch {
      return;
    }
    const p = m?.payload || {};
    if (m?.topic === 'phoenix') {
      if (m.event !== 'phx_reply' || m.ref !== beatRef) return;
      reply = drop(reply);
      beats();
      return;
    }
    const l = all().find((x) => x.ch && 'realtime:' + x.ch === m?.topic);
    if (!l) return; // канал, из которого уже ушли
    if (m.event === 'broadcast') {
      const v = Number(p.payload?.v);
      if (p.event === 'new') l.news(Number.isFinite(v) ? v : null, p.payload?.to);
    } else if (m.event === 'system' && p.extension === 'system' && p.status === 'ok') {
      if (l.on) return;
      l.on = true;
      since = now();
      l.timer = drop(l.timer);
      hurry();
      l.news(null);
    } else if (m.event === 'phx_reply') {
      if (m.ref === l.ref && p.status !== 'ok') lost(REFUSED.test(p.response?.reason || ''));
    } else if (m.event === 'phx_error' || m.event === 'phx_close' || (m.event === 'system' && p.status === 'error')) lost();
  }

  return {
    /** Слушать: 'party' или 'hero'. Прежняя линия с этим именем уходит, её канал остаётся новой. @param {string} name @param {Line} line */
    on(name, line) {
      const was = lines.get(name);
      if (was) {
        drop(was.timer);
        was.stop?.();
      }
      const l = { ...line, ch: was?.ch ?? null, on: !!was?.on, ref: was?.ref ?? '', timer: null };
      lines.set(name, l);
      ask(l);
    },
    /** Имя канала от сервера; пусто — слушать нечего. @param {string} name @param {string | null | undefined} ch */
    tune(name, ch) {
      const l = lines.get(name);
      const to = ch || null;
      if (!l || off || l.ch === to) return;
      if (up && l.ch) say('realtime:' + l.ch, 'phx_leave', {}, l.ref);
      l.ch = to;
      l.on = false;
      if (up && to) join(l);
      wait(l);
      if (all().some((x) => x.ch)) {
        hurry();
        open();
      } else shut();
    },
    /** poll() стал другим: «Партию» открыли или ушли с неё. */
    look() {
      for (const l of all()) ask(l);
      beats();
    },
    /** Открыт ли канал линии. @param {string} name */
    ready: (name) => !!lines.get(name)?.on,
    flush: () => Promise.resolve(),
    rest() {
      awake = false;
      again = drop(again);
      shut();
      for (const l of all()) {
        l.timer = drop(l.timer);
        l.rest?.();
      }
    },
    wake() {
      if (off) return Promise.resolve();
      awake = true;
      fails = 0;
      again = drop(again);
      shut();
      open();
      for (const l of all()) {
        l.news(null);
        ask(l);
      }
      return Promise.resolve();
    },
    stop() {
      off = true;
      again = drop(again);
      shut();
      for (const l of all()) {
        drop(l.timer);
        l.stop?.();
      }
    },
  };
}
