// @ts-check
// Партия на телефоне = партия на сервере: когда спросить новое и когда отдать соратникам свою карточку.
//
// 1. Свои хиты или состояния изменились → карточка уходит через 0,4 с; шаги за это время уходят вместе. Карточка, которую
//    соратники уже видят, не уходит вовсе: заговор ничего в ней не меняет.
// 2. Сервер позвонил (live.js) → если «Партия» на экране, забираем новое. Свой же звонок узнаём по версии: ответ сервера на
//    своё изменение её уже принёс. «Партия» не на экране → ничего: новое заберём, когда её откроют.
// 3. Канала нет → спрашиваем раз в 10 с, пока «Партия» на экране. Вернулись, появилась сеть → сразу. Канал открылся → сразу, на каком
//    бы экране ни был игрок: пока его не было, звонок «друг прислал вещь» мог пройти мимо (ВП-51). Партию телефон ещё не знает → тоже.
// 4. Сервер не ответил → пробуем сами (retry.js), пока есть что отдать или на что смотреть.
// 5. Один вопрос за раз. Телефон говорит, какую версию показывает; нового нет — ответ короткий.
// 6. Два устройства одного героя: второе отстаёт на пару секунд, и его карточка старше. У карточки есть версия (ver), сервер
//    старую поверх новой не кладёт, а телефон её и не шлёт.

import { makeRetry } from './retry.js';
import { PARTY_KEY, LOST_KEY } from './party.js';

/** Через сколько после шага уходит карточка (и не чаще). */
export const CARD_MS = 400;
/** Не чаще этого забираем новое по звонкам. */
export const GAP_MS = 400;
/** Звонок о своём изменении может обогнать ответ на него: столько ждём ответа. */
export const RING_MS = 120;
/** Канала нет, «Партия» на экране: как часто спрашивать. */
export const ASK_MS = 10_000;
/**
 * Приложение на экране: раз в столько даём знать, что на связи, и узнаём, кто пропал («нет связи с 21:40»). Идёт по своим часам,
 * а не вслед за шагами игрока: по ответу не понять, что он сейчас что-то сделал. Сервер считает пропавшим через 10 минут.
 */
export const HERE_MS = 4 * 60_000;

/** Одинаковы ли карточки: сервер возвращает те же поля в другом порядке. @param {any} x @returns {string} */
const flat = (x) => JSON.stringify(x, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));

/**
 * @typedef {import('./party.js').Party} Party
 * @typedef {import('./party.js').PartyAnswer} PartyAnswer
 */

/**
 * @param {Object} o
 * @param {{mine: (hero: string, card?: any, have?: any, ver?: number) => Promise<PartyAnswer>}} o.api
 * @param {string} o.hero
 * @param {() => {card: any, ver?: number} | null} o.own   своя карточка сейчас; null — отдавать нечего (просто смотрят, лист ещё сверяется)
 * @param {() => boolean} o.seen   «Партия» на экране
 * @param {(r: PartyAnswer) => void} o.show   сервер ответил на вопрос, который телефон задал сам
 * @param {(p: Party | null | undefined, at: number) => void} [o.kept]  партия на телефоне стала другой (at — когда пришла)
 * @param {{getItem: (k: string) => string | null, setItem: (k: string, v: string) => void, removeItem: (k: string) => void}} [o.kv]
 *   память телефона: без связи видно то, что было
 * @param {import('./live.js').Live} [o.live]
 * @param {(fn: () => void, ms: number) => any} [o.setTimer] @param {(t: any) => void} [o.clearTimer] @param {() => number} [o.now]
 */
export function makePartySync(o) {
  const { api, hero, seen, kv } = o;
  const setTimer = o.setTimer ?? ((/** @type {() => void} */ fn, /** @type {number} */ ms) => setTimeout(fn, ms));
  const clearTimer = o.clearTimer ?? ((/** @type {any} */ t) => clearTimeout(t));
  const now = o.now ?? (() => Date.now());
  /** Партия, как её знает телефон; null — партии нет, undefined — ещё не знаем. @type {Party | null | undefined} */
  let party;
  /** Партия, из которой героя убрали: сам он не выходил. Помнится, пока он не войдёт в какую-нибудь. @type {{name: string, code: string} | null} */
  let lost = null;
  /** Когда она пришла с сервера. */
  let at = 0;
  /** То же, но только за это открытие: часы телефона могли перевести. */
  let last = 0;
  const have = () => party;
  let off = false, awake = true;
  let must = false; // спросить, даже если ничего не слышали
  let heard = 0; // версия из звонка
  let missed = false; // звонки могли пройти мимо, а сервер ещё не ответил, что нового
  let tried = ''; // карточка с версией, которую уже отдавали: сервер её не взял — второй раз не поможет
  let started = -Infinity;
  /** @type {Promise<void> | null} */
  let running = null;
  /** @type {any} */
  let timer = null;
  let due = 0;
  /** @type {any} */
  let beat = null;
  const retry = makeRetry({ run: () => { if (seen() || owes() || missed) void ask(); }, setTimer, clearTimer });

  try {
    const was = JSON.parse(kv?.getItem(PARTY_KEY(hero)) || 'null');
    if (was?.party) { party = was.party; at = was.at || 0; }
    lost = JSON.parse(kv?.getItem(LOST_KEY(hero)) || 'null');
  } catch { /* испорченная копия: спросим сервер */ }

  /** @param {Party | null} p @param {boolean} [own] партии нет, потому что герой вышел сам */
  function keep(p, own = false) {
    if (party?.code !== p?.code) heard = 0;
    lost = p || own ? null : party ? { name: party.name, code: party.code } : lost;
    party = p;
    at = last = now();
    if (!off) o.live?.tune('party', p?.ch);
    try {
      if (p) kv?.setItem(PARTY_KEY(hero), JSON.stringify({ party: p, at }));
      else kv?.removeItem(PARTY_KEY(hero));
      if (lost) kv?.setItem(LOST_KEY(hero), JSON.stringify(lost));
      else kv?.removeItem(LOST_KEY(hero));
    } catch { /* места нет: живём в памяти */ }
    o.kept?.(p, at);
  }

  /**
   * Ответ сервера о партии. @param {PartyAnswer} r @param {boolean} [keepOld] при null не забывать партию (ответ на действие)
   * @param {number} [since] когда спросили, если спрашивал сам телефон
   */
  function take(r, keepOld = false, since = 0) {
    if (!r.ok) return;
    if (r.same) {
      if (party) keep({ ...party, members: party.members.map((m, i) => { const { off: _, ...x } = m, gone = r.off?.[i]; return gone ? { ...x, off: gone } : x; }) });
      return;
    }
    // спросили раньше, чем вышли или вошли в другую партию: ответ о прежней
    if (since && since < last && r.party?.code !== party?.code) return;
    // ответ, который обогнали: партия на экране уже новее. Спросили после неё, а версия меньше — сервер вернули из копии
    if (r.party && party && r.party.code === party.code && r.party.rev < party.rev && since <= last) return;
    if (r.party || !keepOld || r.no === 'party') keep(r.party);
  }

  /** Своя карточка, которой у соратников ещё нет. */
  function owes() {
    const p = have();
    const me = p?.members.find((m) => m.me);
    const x = me ? o.own() : null;
    if (!me || !x) return null;
    const now0 = flat(x.card);
    const key = `${x.ver ?? ''}:${now0}`;
    return now0 === flat(me.card) || key === tried || (x.ver ?? Infinity) < (me.ver ?? 0) ? null : { ...x, key };
  }
  const news = () => seen() && heard > (have()?.rev ?? 0);

  /** @param {number} ms */
  function plan(ms) {
    if (off || !awake || (timer != null && due <= now() + ms)) return;
    if (timer != null) clearTimer(timer);
    due = now() + ms;
    timer = setTimer(() => {
      timer = null;
      if (!running && (must || news() || owes())) void go();
    }, ms);
  }
  const gap = () => Math.max(RING_MS, started + GAP_MS - now());

  function go() {
    const asked = (async () => {
      // звонок приходит после записи: ответ на вопрос, заданный сейчас, не старее всего, что уже слышали
      const rung = heard;
      must = false;
      heard = 0;
      const since = started = now();
      const x = owes(), p = have();
      const r = await api.mine(hero, x?.card, p?.ch ? { code: p.code, rev: p.rev } : null, x?.ver);
      if (off) return;
      if (r.ok || r.firm) {
        retry.ok();
        missed = false;
        if (x) tried = x.key;
      } else {
        retry.fail();
        heard = Math.max(heard, rung);
      }
      take(r, false, since);
      o.show(r);
      return r.ok;
    })();
    running = asked.finally(() => { running = null; }).then((ok) => {
      if (!ok || off) return; // не ответил: пробуем не сразу (retry.js)
      if (!awake && owes()) void go(); // свернули, пока шёл ответ: последнее своё ещё успеет
      else if (must || news() || owes()) plan(gap());
    });
    return running;
  }

  /** Часы «я на связи»: идут, пока приложение на экране. */
  function tick() {
    if (beat != null) clearTimer(beat);
    beat = off || !awake ? null : setTimer(() => {
      if (have() && o.own()) void ask();
      tick();
    }, HERE_MS);
  }

  /** Спросить сейчас. */
  function ask() {
    must = true;
    if (!running) return go();
    return running.then(() => (must && !off && !running ? go() : undefined));
  }

  o.live?.on('party', {
    news(v, to) {
      if (v === null) {
        const back = !awake;
        if (back) retry.wake();
        awake = true;
        if (back) tick();
        // канал открыт: с этой минуты звонки идут, а до неё могли пройти мимо
        if (have() && o.own() && o.live?.ready('party')) missed = true;
        if (seen() || owes() || missed || (back && have() && o.own() && now() - started > HERE_MS / 4)) void ask();
        return;
      }
      heard = Math.max(heard, v);
      // друг прислал вещь: забираем, на каком бы экране ни был игрок
      if (to && to === have()?.members.find((m) => m.me)?.seat) { must = true; if (!running) plan(gap()); return; }
      if (!running && news()) plan(gap());
    },
    poll: () => (seen() && have() ? ASK_MS : 0),
    rest() {
      if (owes() && !running) void go(); // последнее своё уходит, пока приложение ещё живо
      awake = false;
      tick();
      retry.rest();
      if (timer != null) clearTimer(timer);
      timer = null;
    },
    stop,
  });

  tick();

  function stop() {
    off = true;
    tick();
    retry.stop();
    if (timer != null) clearTimer(timer);
    timer = null;
  }

  return {
    get party() { return party; },
    get at() { return at; },
    get lost() { return lost; },
    take,
    /** Герой вышел из партии. */
    forget: () => keep(null, true),
    ask,
    /** Свой герой изменился. */
    touch() {
      if (running) return;
      // приложение только открыли: друзьям видно, что герой на связи; новое устройство узнаёт, есть ли у героя партия
      if (have() !== null && o.own() && started === -Infinity) must = missed = true;
      if (must || owes()) plan(CARD_MS);
    },
    stop,
  };
}
