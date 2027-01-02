// @ts-check
// Действия с общим партии: взять из казны и запасов, положить туда, «нашли, потратили», имя партии.
// Одно действие выполняется ОДИН раз, где бы ни оборвалась связь или закрылось приложение.
//
// Как это держится:
// 1. У действия есть номер. Он придуман один раз и записан на телефон до отправки; сервер помнит номера и повтор
//    того же номера ничего не меняет (tools/sql/app-party.sql, app_party_change). Поэтому повторять можно сколько угодно.
// 2. Очередь (Box) лежит в ТОЙ ЖЕ записи телефона, что и герой (local.js). «Герой изменился» и «действие вычеркнуто
//    или записано» — одна запись: между ними приложение закрыть нельзя.
//      взять:    записали намерение → сервер сказал «да» → вещь у героя и намерение вычеркнуто одной записью;
//      положить: вещь ушла от героя и намерение записано одной записью → сервер. «Нет» возвращает вещь герою.
// 3. Перекладывание не шаг игры: «↶» его не отменяет, монеты уже у всех. Но герой, вернувшийся на шаг назад, был бы
//    прежним, с монетами, которых у него нет. Поэтому перекладывания пронумерованы (led), герой помнит, сколько из них
//    в нём учтено (journal.num), и вернувшийся герой догоняет остальные (catchUp). Догнать нельзя (монеты из отменяемого
//    шага уже в казне) — такой шаг не отменяется, и игрок видит почему.
// 4. ДВА УСТРОЙСТВА (ПТ-8). Казна общая сразу, а сам герой уходит на сервер через пару секунд, и при расхождении остаётся одна его
//    запись целиком. Поэтому каждое перекладывание записано и в самом герое (prefs.moved, с номером действия): на какой бы записи
//    ни сошлись, недостающие к ней прибавляются (joinMoves), а уже учтённые второй раз не ложатся.
//
// Сервер прежнего вида номеров не знает (404): действие ждёт в очереди. Без номера не шлём никогда: потерянный ответ
// снова раздвоил бы монеты.

import { apply } from '../core/apply.js';
import { numsOf } from '../core/journal.js';
import { makeRetry } from './retry.js';
import { bare, faceOf } from './whole.js';

/**
 * Что перешло к герою или от него.
 * @typedef {{m: Record<string, number>}
 *   | {in: {id?: string, name?: string, n?: number}}
 *   | {out: {uid: string, id?: string, name?: string, n: number}}
 *   | {back: {it: any, n: number}}
 *   | {got: {it: any, n: number}}} Move   got — готовая вещь целиком; m — монеты (+ герою); in — новая вещь; out — вещь ушла; back — та же вещь вернулась
 *
 * @typedef {Object} Intent
 * @property {string} op              номер действия
 * @property {'take'|'give'|'only'} kind  взять; положить; изменить только общее
 * @property {any} ch                 что меняется в партии (party.js Change)
 * @property {string} key             чего касается: 'money:gp', 'stock:<ключ вещи>', 'name'
 * @property {string} n               словами для игрока
 * @property {number} at              когда нажали
 * @property {Move} [own]             взять: что придёт герою; положить: что вернётся, если сервер откажет
 * @property {string} [from]          вещь от друга: чьё имя сказать, когда она ляжет в сумку
 * @property {string} [res]           ответ сервера, если герой его ещё не получил: 'yes' или причина отказа
 *
 * @typedef {{wait: Intent[], led: {n: number, move: Move, op?: string, at?: number}[], num: number, said?: {n: string, no: string, kind: string, key?: string}, got?: Got[]}} Box
 * @typedef {{x: Omit<Intent, 'at'>, move: Move, uid?: string}} Deal
 * @typedef {{by: string, it: any, n: number, uid: string}} Got  вещь пришла от друга, а игрок ещё не нажал «Понятно»
 *   wait — очередь; led — перекладывания для догоняющего героя; num — номер последнего; said — отказ, который игрок ещё не видел
 *
 * @typedef {{op: string, move: Move, at: number}} Moved  перекладывание, учтённое в герое
 * @typedef {import('../core/journal.js').Journal} Journal
 */

/** @returns {Box} */
export const emptyBox = () => ({ wait: [], led: [], num: 0 });

/** Старше этого действие не шлём: сервер помнит номера 30 дней, дальше повтор уже не узнал бы. */
export const OLD_MS = 29 * 24 * 60 * 60 * 1000;
/** Сколько последних перекладываний держать, даже если прошлым шагам они уже не нужны. */
const LED_KEEP = 50;
/** Через сколько снова посмотреть, свободен ли лист (идёт бросок, игрок печатает). */
const HOLD_MS = 400;
const FULL = { n: 'На устройстве кончилось место, записать действие некуда. Удалите ненужных героев на главной' };

/** Сколько последних перекладываний помнит сам герой: с запасом на вечер без связи на втором устройстве. */
export const MOVED_MAX = 30;

/** Перекладывания, учтённые в герое. @param {any} hero @returns {Moved[]} */
const movedOf = (hero) => (Array.isArray(hero?.prefs?.moved) ? hero.prefs.moved : []);
/** Учтено ли. @param {any} hero @param {string | undefined} op */
const has = (hero, op) => op !== undefined && movedOf(hero).some((x) => x.op === op);
/** Отметить учтённое. @param {any} hero @param {Moved} x */
const noted = (hero, x) => ({ ...hero, prefs: { ...hero.prefs, moved: [...movedOf(hero), x].slice(-MOVED_MAX) } });
/** Чего нет в одной записи героя, а в другой есть. Давнее, что из полного списка уже вытеснено, не в счёт. @param {any} hero @param {any} other */
const lacks = (hero, other) => {
  const mine = movedOf(hero), since = mine.length >= MOVED_MAX ? mine[0].at : -Infinity;
  return movedOf(other).filter((x) => x?.op && x.move && x.at >= since && !has(hero, x.op));
};

/** @param {any} a @param {any} b одна и та же вещь по правилам или по своему названию */
const same = (a, b) => (a.id !== undefined || b.id !== undefined ? a.id === b.id : a.name === b.name);

/**
 * Перенести на героя. То, что приходит, приходит всегда (ядро отказало — кладём сами: монеты уже сняты с казны).
 * @param {any} hero @param {Move} move @param {any} rules
 * @returns {{hero: any, cmds: any[], uid?: string, no?: undefined} | {no: {n: string}}}
 */
export function moveOn(hero, move, rules) {
  const by = (/** @type {any} */ cmd) => {
    try {
      const r = apply(hero, cmd, rules);
      return r.no ? { no: /** @type {{n: string}} */ (r.no) } : { hero: r.hero, cmds: [cmd] };
    } catch (e) {
      return { no: { n: String(e) } };
    }
  };
  /** @param {(bag: any) => void} f */
  const raw = (f) => {
    const h = structuredClone(hero);
    h.bag = h.bag || { items: [], money: {} };
    f(h.bag);
    return { hero: h, cmds: [] };
  };
  const put = (/** @type {any} */ bag, /** @type {any} */ it) => {
    const uids = new Set(bag.items.map((/** @type {any} */ x) => x.uid));
    let uid = it.uid || 'i1';
    for (let n = 1; uids.has(uid); n++) uid = 'i' + n;
    bag.items.push({ ...it, uid });
  };

  if ('m' in move) {
    const r = by({ t: 'money.add', ...move.m });
    if (!r.no || Object.values(move.m).some((v) => v < 0)) return r;
    return raw((bag) => {
      bag.money = { ...bag.money };
      for (const [k, v] of Object.entries(move.m)) bag.money[k] = (bag.money[k] || 0) + v;
    });
  }
  if ('in' in move) {
    const r = by({ t: 'item.add', ...move.in });
    return r.no ? raw((bag) => put(bag, { ...move.in })) : r;
  }
  if ('got' in move) {
    // готовая вещь ложится целиком: заклинание свитка, заряды, описание, «не изучено»; такая же уже есть — в её стопку
    const it = bare(move.got.it), { n } = move.got;
    let uid = '';
    const r = raw((bag) => {
      const pile = bag.items.find((/** @type {any} */ x) => x.eq === undefined && faceOf(x) === faceOf(it));
      if (pile) pile.n = (pile.n ?? 1) + n;
      else put(bag, { ...it, uid: 'i1', ...(n > 1 ? { n } : {}) });
      uid = (pile || bag.items.at(-1)).uid;
    });
    return { ...r, uid };
  }
  if ('back' in move) {
    return raw((bag) => {
      const { eq, att, in: inside, ...it } = structuredClone(move.back.it);
      const left = bag.items.find((/** @type {any} */ x) => x.uid === it.uid && same(x, it));
      if (left) left.n = (left.n ?? 1) + move.back.n;
      else put(bag, move.back.n > 1 ? { ...it, n: move.back.n } : (({ n, ...one }) => one)(it));
    });
  }
  const { uid, n } = move.out;
  const fits = (/** @type {any} */ x) => same(x, move.out) && (x.n ?? 1) >= n;
  const items = hero.bag?.items || [];
  const it = items.find((/** @type {any} */ x) => x.uid === uid && fits(x)) || items.find((/** @type {any} */ x) => x.eq === undefined && fits(x));
  return it ? by({ t: 'item.drop', uid: it.uid, n }) : { no: { n: 'Такой вещи в сумке нет' } };
}

/**
 * Герой, вернувшийся назад («↶», «Отменить всё»), догоняет перекладывания с партией, которых в нём ещё нет.
 * @param {Journal} j @param {Box | undefined} box @param {any} rules
 * @returns {{journal: Journal, no?: undefined} | {no: {code: string, n: string}}}
 */
export function catchUp(j, box, rules) {
  const from = j.num || 0;
  if (!box || from >= box.num) return { journal: j };
  const no = { no: { code: 'party', n: 'Этот шаг пока не отменить: то, что вы тогда получили, лежит в общем у партии. Сначала заберите это назад' } };
  const late = box.led.filter((x) => x.n > from);
  if (late.length !== box.num - from) return no;
  const list = late.filter((x) => !has(j.hero, x.op)); // пришло вместе с героем с другого устройства
  // важен итог, а не порядок: положил 400 и забрал 100 — это минус 300; вещь сперва приходит, потом уходит
  /** @type {Record<string, number>} */
  const m = {};
  for (const { move } of list) if ('m' in move) for (const [k, v] of Object.entries(move.m)) m[k] = (m[k] || 0) + v;
  const moves = list.map((x) => x.move);
  const all = [...(Object.values(m).some(Boolean) ? [{ m }] : []), ...moves.filter((x) => !('m' in x) && !('out' in x)), ...moves.filter((x) => 'out' in x)];
  let hero = j.hero;
  for (const x of all) {
    const r = moveOn(hero, x, rules);
    if (r.no) return no;
    hero = r.hero;
  }
  for (const x of list) if (x.op) hero = noted(hero, { op: x.op, move: x.move, at: x.at ?? 0 });
  return { journal: { ...j, hero, num: box.num, nums: numsOf(j) } };
}

/**
 * Герой догоняет перекладывания, которые учтены в другой его записи (второе устройство, соседняя закладка), а здесь их нет.
 * Положить нечего (монеты здесь уже потрачены) — остаётся как есть: отнять того, чего нет, нельзя.
 * @param {Journal} j @param {Box | undefined} box @param {any} other другая запись того же героя @param {any} rules
 * @returns {{journal: Journal, box: Box | undefined}} нечего догонять — то же самое, что пришло
 */
export function joinMoves(j, box, other, rules) {
  const list = lacks(j.hero, other);
  if (!list.length) return { journal: j, box };
  const up = catchUp(j, box, rules);
  if (up.no) return { journal: j, box };
  let out = up.journal, b = box || emptyBox();
  for (const x of list) {
    if (has(out.hero, x.op)) continue;
    const r = moveOn(out.hero, x.move, rules);
    if (r.no) {
      out = { ...out, hero: noted(out.hero, x) };
      continue;
    }
    const num = b.num + 1;
    out = { ...out, hero: noted(r.hero, x), num, nums: numsOf(out) };
    b = { ...b, num, led: [...b.led, { n: num, move: x.move, op: x.op, at: x.at }] };
  }
  return { journal: out, box: b };
}

const newOp = () => Array.from(globalThis.crypto.getRandomValues(new Uint8Array(12)), (x) => x.toString(16).padStart(2, '0')).join('');

/**
 * @typedef {Object} Store  где лежат герой и очередь (session.js или память)
 * @property {() => Journal} journal   сверенный с записью телефона (session.js now)
 * @property {() => Box | undefined} box
 * @property {(j: Journal, box: Box) => boolean} write  одной записью; false — не записалось, всё осталось как было
 *
 * @typedef {Object} Host  лист на экране
 * @property {any} rules
 * @property {() => boolean} busy   сейчас герой меняться не должен: идёт бросок, игрок печатает
 * @property {(j: Journal, cmds: any[], deal?: Deal) => void} adopt  герой сменился: показать; deal — чем сменился: само действие, что перешло и куда легло
 * @property {(r: any) => void} answer  ответ сервера о партии
 * @property {() => void} changed   очередь изменилась
 *
 * @typedef {{no: {n: string}} | {no?: undefined, op: string, done: Promise<'yes' | 'no' | 'wait'>}} Began
 */

/**
 * Почта партии: очередь действий одного героя.
 * @param {{api: {change: (hero: string, ch: any, op: string) => Promise<any>}, hero: string, store: Store,
 *   setTimer?: (fn: () => void, ms: number) => any, clearTimer?: (t: any) => void, now?: () => number}} o
 */
export function makePost(o) {
  const { api, hero, store } = o;
  const setTimer = o.setTimer ?? ((/** @type {() => void} */ fn, /** @type {number} */ ms) => setTimeout(fn, ms));
  const clearTimer = o.clearTimer ?? ((/** @type {any} */ t) => clearTimeout(t));
  const now = o.now ?? (() => Date.now());
  /** @type {Host | null} */
  let host = null;
  let off = false;
  /** @type {Promise<void> | null} */
  let pumping = null;
  let again = false;
  /** @type {any} */
  let hold = null;
  /** Кто ждёт первого исхода действия. @type {Map<string, (r: 'yes' | 'no' | 'wait') => void>} */
  const asks = new Map();
  const retry = makeRetry({ run: () => void flush(), setTimer, clearTimer });

  const box = () => store.box() || emptyBox();
  /** Очередь, сверенная с соседней закладкой: перед тем, как её менять. */
  const boxNow = () => {
    store.journal();
    return box();
  };
  const tell = (/** @type {string} */ op, /** @type {'yes' | 'no' | 'wait'} */ r) => {
    asks.get(op)?.(r);
    asks.delete(op);
  };

  /** Записать новую очередь, а с нею и героя, если к нему что-то перешло. @param {Box} b @param {Move | null} move @param {string} mark номер перекладывания @param {Omit<Intent, 'at'>} x само действие @returns {{n: string} | null} почему нельзя */
  function write(b, move, mark, x) {
    const now0 = store.journal();
    const up = catchUp(now0, box(), host?.rules);
    let j = up.no ? now0 : up.journal;
    /** @type {any[]} */
    let cmds = [];
    /** @type {Deal | undefined} */
    let deal;
    if (move && !has(j.hero, mark)) { // учтено — его уже принесла соседняя закладка
      const r = moveOn(j.hero, move, host?.rules);
      if (r.no) return r.no;
      cmds = r.cmds;
      deal = { x, move, uid: r.uid };
      const num = b.num + 1, at = now();
      j = { ...j, hero: noted(r.hero, { op: mark, move, at }), num, nums: numsOf(j) };
      // перекладывания, которые есть уже во всех прошлых шагах, помнить незачем
      const need = Math.min(num, .../** @type {number[]} */ (j.nums));
      b = { ...b, num, led: [...b.led, { n: num, move, op: mark, at }].filter((x) => x.n > need || x.n > num - LED_KEEP) };
      // окошко «вам передали» помнится вместе с вещью: закрыли приложение — оно придёт при следующем открытии
      if (x.from && 'got' in move) b = { ...b, got: [...(b.got || []), { by: x.from, it: move.got.it, n: move.got.n, uid: r.uid || '' }] };
    }
    if (!store.write(j, b)) return FULL;
    if (j !== now0) host?.adopt(j, cmds, deal);
    return null;
  }

  /** @param {Omit<Intent, 'op' | 'at'>} x @param {Move | null} lose @returns {Began} */
  function begin(x, lose) {
    if (!host) return { no: { n: 'Лист ещё не открыт' } };
    const b = boxNow();
    if (b.wait.some((w) => w.key === x.key)) return { no: { n: 'Прошлое такое действие ещё ждёт связи. Оно дойдёт само' } };
    const op = newOp();
    const { said, ...rest } = b;
    const no = write({ ...rest, wait: [...b.wait, { ...x, op, at: now() }] }, lose, op, { ...x, op });
    if (no) return { no };
    /** @type {Promise<'yes' | 'no' | 'wait'>} */
    const done = new Promise((ok) => asks.set(op, ok));
    void flush();
    return { op, done };
  }

  /**
   * Довести действие до конца: сервер ответил. Одной записью: вещь у героя, действие вычеркнуто.
   * false — сейчас нельзя (идёт бросок, нет места): ответ подождёт. @param {Intent} x @param {string} res
   */
  function finish(x, res) {
    const yes = res === 'yes';
    const move = x.own && (x.kind === 'take') === yes ? x.own : null;
    if (move && host?.busy()) return false;
    const b = boxNow();
    if (!b.wait.some((w) => w.op === x.op)) { // соседняя закладка довела его до конца сама
      tell(x.op, yes ? 'yes' : 'no');
      host?.changed();
      return true;
    }
    const rest = { ...b, wait: b.wait.filter((w) => w.op !== x.op) };
    if (write(yes ? rest : { ...rest, said: { n: x.n, no: res, kind: x.kind, key: x.key } }, move, x.kind === 'take' ? x.op : x.op + '-', x)) return false;
    tell(x.op, yes ? 'yes' : 'no');
    host?.changed();
    return true;
  }

  /** Раздать то, на что сервер уже ответил, а лист был занят. */
  function land() {
    if (hold != null) clearTimer(hold);
    hold = null;
    if (off || !host) return;
    for (const x of box().wait) {
      if (!x.res || finish(x, x.res)) continue;
      hold = setTimer(land, HOLD_MS);
      return;
    }
  }

  async function pump() {
    for (;;) {
      const x = box().wait.find((w) => !w.res);
      if (off || !x) return;
      const old = now() - x.at > OLD_MS;
      const r = old ? { ok: true, no: 'old' } : await api.change(hero, x.ch, x.op);
      if (off) return;
      // 401, 403, 404: сервер не умеет или не пускает, действие ни при чём — ждём
      if (!r.ok && (!r.firm || [401, 403, 404].includes(r.status))) {
        retry.fail();
        host?.answer(r);
        tell(x.op, 'wait');
        host?.changed();
        return;
      }
      retry.ok();
      const res = r.ok ? r.no || 'yes' : 'bad';
      if (r.ok && !old) host?.answer(r);
      if (finish(x, res)) continue;
      // лист занят: ответ записан рядом, спрашивать снова не придётся (а спросим — номер тот же)
      const b = boxNow();
      if (store.write(store.journal(), { ...b, wait: b.wait.map((w) => (w.op === x.op ? { ...w, res } : w)) })) land();
      else retry.fail();
      tell(x.op, 'wait');
      host?.changed();
      if (!box().wait.some((w) => w.op === x.op && w.res)) return;
    }
  }

  /** Отправить всё, что ждёт. Один разговор с сервером за раз. */
  function flush() {
    if (off || !host) return Promise.resolve();
    land();
    if (pumping) again = true; // разговор может как раз заканчиваться: новое действие он бы не увидел
    else pumping = (async () => {
      try {
        do {
          again = false;
          await pump();
        } while (again && !off);
      } finally {
        pumping = null;
      }
    })();
    return pumping;
  }

  return {
    /** Лист открыт (или открыт заново). @param {Host} h */
    attach(h) {
      host = h;
      void flush();
    },
    /** Взять из общего себе. @param {{ch: any, own: Move, key: string, n: string, from?: string}} x */
    take: (x) => begin({ kind: 'take', ...x }, null),
    /** Положить своё в общее; back — что вернуть, если откажут. @param {{ch: any, lose: Move, back: Move, key: string, n: string}} x */
    give: ({ lose, back, ...x }) => begin({ kind: 'give', ...x, own: back }, lose),
    /** Изменить только общее. @param {{ch: any, key: string, n: string}} x */
    only: (x) => begin({ kind: 'only', ...x }, null),
    /** Что ещё ждёт. */
    waiting: () => box().wait,
    /** Ждёт ли действие с этим. @param {string} key */
    has: (key) => box().wait.some((w) => w.key === key),
    /** Отказ, о котором игрок ещё не знает; seen — больше не показывать. */
    said: () => box().said,
    seen() {
      const { said, ...b } = boxNow();
      if (said) store.write(store.journal(), b);
    },
    /** Вещи от друзей, о которых игрок ещё не нажал «Понятно»; gotSeen — нажал. */
    got: () => box().got || [],
    gotSeen() {
      const { got, ...b } = boxNow();
      if (got) store.write(store.journal(), b);
    },
    /** Герой после отмены догоняет партию. @param {Journal} j */
    catchUp: (j) => catchUp(j, store.box(), host?.rules),
    flush,
    rest: () => retry.rest(),
    wake() {
      retry.wake();
      return flush();
    },
    stop() {
      off = true;
      retry.stop();
      if (hold != null) clearTimer(hold);
    },
  };
}
