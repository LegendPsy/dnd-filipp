// @ts-check
// Телефон-робот: то же приложение без экрана. Хранение, почта партии, обмен карточками и живая связь — настоящие
// (engine/store), вместо пальца и глаз — команды проверки. Сеть у каждого своя: её можно оборвать, замедлить, потерять ответ.

import { play } from '../../engine/core/journal.js';
import { derive } from '../../engine/core/derive.js';
import { createHero, openHero } from '../../engine/store/session.js';
import { makeCloud, makeRpc } from '../../engine/store/cloud.js';
import { makeParty, cardOf } from '../../engine/store/party.js';
import { makePost } from '../../engine/store/post.js';
import { makePartySync } from '../../engine/store/party-sync.js';
import { makeLive } from '../../engine/store/live.js';

/** Память телефона. */
const memory = () => {
  /** @type {Map<string, string>} */
  const m = new Map();
  return { getItem: (/** @type {string} */ k) => m.get(k) ?? null, setItem: (/** @type {string} */ k, /** @type {string} */ v) => { m.set(k, String(v)); }, removeItem: (/** @type {string} */ k) => { m.delete(k); } };
};

/**
 * @param {{url: string, key: string, rules: any, hero: any, noLive?: boolean, home?: string, kv?: any, saw?: (p: any) => void}} o
 *   home — с какого адреса ходит телефон (дом партии: у сервера предел на адрес);
 *   noLive — канал звонков у этого телефона не открывается; saw — на экране «Партии» новое
 */
export function makePhone(o) {
  const { url, key, rules } = o;
  /** Что ушло и пришло. */
  const count = { calls: /** @type {Record<string, number>} */ ({}), up: 0, down: 0, rings: 0, beats: 0, sockets: 0 };
  /** off — сети нет; dumb — сеть «есть», но ничего не доходит; lose — сервер сделает, а ответ потеряется. */
  const net = { off: false, dumb: false, lose: 0 };

  /** @param {any} address @param {any} init */
  async function fetchNow(address, init) {
    if (net.off) throw new Error('нет сети');
    if (net.dumb) await new Promise((_, no) => init.signal?.addEventListener('abort', () => no(new Error('долго')), { once: true }));
    const fn = String(address).split('/').pop() || '';
    count.calls[fn] = (count.calls[fn] || 0) + 1;
    count.up += init.body.length;
    const res = await fetch(address, o.home ? { ...init, headers: { ...init.headers, 'cf-connecting-ip': o.home } } : init);
    const text = await res.text();
    count.down += text.length;
    if (net.off || net.lose > 0) {
      net.lose = Math.max(0, net.lose - 1);
      throw new Error('ответ потерялся');
    }
    return { ok: res.ok, status: res.status, json: async () => JSON.parse(text) };
  }

  /** @type {Set<any>} */
  const socks = new Set();
  class Sock {
    /** @type {any} */ onopen = null;
    /** @type {any} */ onmessage = null;
    /** @type {any} */ onclose = null;
    /** @type {any} */ onerror = null;
    /** @param {string} address */
    constructor(address) {
      count.sockets++;
      this.gone = false;
      if (net.off || o.noLive) {
        setTimeout(() => this.end(), 5);
        return;
      }
      const ws = this.ws = new WebSocket(address);
      socks.add(this);
      ws.onopen = () => { if (!this.gone) this.onopen?.(); };
      ws.onmessage = (e) => {
        if (this.gone || net.dumb || net.off) return;
        const t = String(e.data);
        count.down += t.length;
        if (t.includes('"event":"broadcast"')) count.rings++;
        this.onmessage?.({ data: t });
      };
      ws.onclose = ws.onerror = () => this.end();
    }
    /** @param {string} t */
    send(t) {
      if (this.gone || net.dumb || net.off) return;
      count.up += t.length;
      if (t.includes('"heartbeat"')) count.beats++;
      this.ws?.send(t);
    }
    close() {
      this.gone = true;
      socks.delete(this);
      this.ws?.close();
    }
    end() {
      if (this.gone) return;
      this.close();
      this.onclose?.();
    }
  }

  const kv = o.kv ?? memory();
  const rpc = makeRpc({ url, key, fetch: /** @type {any} */ (fetchNow), wait: 5000 });
  const cloud = makeCloud({ rpc });
  const api = makeParty({ rpc });
  /** @type {any} */ let app = null;

  /** Открыть приложение. @param {string} [id] */
  async function open(id) {
    const live = makeLive({ url, key, Socket: Sock });
    const me = { live, busy: false, seen: false };
    const env = { kv, tab: memory(), cloud, live, calm: () => !me.busy, onChange: () => sync?.touch() };
    /** @type {any} */ let sync = null;
    const s = id ? await openHero(id, env) : createHero(o.hero, env);
    if (!s) throw new Error('героя нет');
    if (id) s.choose('play');
    await s.ready;
    const card = () => cardOf(s.journal.hero, derive(s.journal.hero, rules), rules);
    sync = makePartySync({
      api, hero: s.id, live, kv, own: () => ({ card: card(), ver: s.ver() }), seen: () => me.seen, show: () => {},
      kept: (p) => { if (me.seen) o.saw?.(p); },
    });
    const post = makePost({ api, hero: s.id, store: { journal: () => s.journal, box: () => s.box(), write: (j, box) => s.commit(j, box) } });
    post.attach({ rules, busy: () => me.busy, adopt: () => sync.touch(), changed: () => {}, answer: (/** @type {any} */ r) => sync.take(r, true) });
    app = Object.assign(me, { s, sync, post, card });
    return s.id;
  }

  const phone = {
    count, net, kv,
    get id() { return app.s.id; },
    get hero() { return app.s.journal.hero; },
    get party() { return app.sync.party; },
    get status() { return app.s.status(); },
    get waiting() { return app.post.waiting().length; },
    get listening() { return { party: app.live.ready('party'), hero: app.live.ready('hero') }; },
    card: () => app.card(),
    open,
    /** @param {string} name */
    make: async (name) => { const r = await api.make(app.s.id, app.card(), name); app.sync.take(r, true); return r; },
    /** @param {string} code */
    join: async (code) => { const r = await api.join(app.s.id, code, app.card()); app.sync.take(r, true); return r; },
    /** Шаг игры. @param {any} cmd */
    do(cmd) {
      const r = play(app.s.journal, cmd, rules);
      if (r.no) return false;
      app.s.commit(r.journal);
      app.sync.touch();
      return true;
    },
    /** Монеты: из кошелька в казну (n > 0) или обратно. @param {number} n */
    coins(n) {
      const ch = { money: { gp: n }, note: 'робот', party: app.sync.party?.code };
      const key = 'money:gp';
      return n > 0 ? app.post.give({ key, n: 'в казну', ch, lose: { m: { gp: -n } }, back: { m: { gp: n } } })
        : app.post.take({ key, n: 'из казны', ch, own: { m: { gp: -n } } });
    },
    /** Идёт бросок: героя сейчас менять нельзя. @param {boolean} on */
    busy(on) { app.busy = on; },
    /** «Партия» на экране или нет. @param {boolean} on */
    look(on) {
      if (app.seen === on) return;
      app.seen = on;
      app.live.look();
      if (on) app.sync.ask();
    },
    /** Приложение свернули. */
    hide() {
      for (const x of [app.s, app.post, app.live]) { x.flush(); x.rest(); }
    },
    /** Вернулись. */
    show() {
      for (const x of [app.s, app.post, app.live]) x.wake();
    },
    /** Сеть пропала: сокет рвётся с ошибкой (cut) или молча, как на айфоне. @param {boolean} [cut] */
    lost(cut = true) {
      if (!cut) { net.dumb = true; return; }
      net.off = true;
      for (const x of [...socks]) x.end();
    },
    /** Сеть вернулась; телефон об этом узнаёт (online) или нет. @param {boolean} [told] */
    back(told = true) {
      net.off = net.dumb = false;
      if (told) phone.show();
    },
    /** Приложение закрыли и открыли заново: в памяти телефона всё осталось. */
    async again() {
      const { id } = phone, { seen } = app;
      phone.quit();
      await open(id);
      phone.look(seen);
    },
    quit() {
      app.s.close();
      app.post.stop();
      app.live.stop();
      app.sync.stop();
    },
  };
  return phone;
}
