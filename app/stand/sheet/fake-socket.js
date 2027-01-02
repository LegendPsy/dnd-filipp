// @ts-check
// Канал звонков понарошку (стенд и проверки): отвечает телефону теми же словами, что Supabase Realtime (engine/store/live.js).
// Звонит сервер партии понарошку (engine/ui/learn/party-fake.js) или сама проверка — ring(ch, v).

/** @param {{rings?: Set<(ch: string, v: number, to?: string) => void>, ms?: number}} [o] ms — сколько идёт каждое слово */
export function fakeSockets(o = {}) {
  const wait = o.ms ?? 0;
  /** open — живые сокеты; opened — сколько всего открывали; dumb — сервер молчит, сокет выглядит живым; down — не открывается; refuse — во вход не пускают */
  const net = {
    open: /** @type {Set<any>} */ (new Set()), opened: 0, dumb: false, down: false, refuse: '', beats: 0,
    /** @param {string} ch @param {number} v @param {string} [to] */
    ring(ch, v, to) {
      for (const s of net.open) if (s.in.has('realtime:' + ch)) s.hear({ topic: 'realtime:' + ch, event: 'broadcast', payload: { event: 'new', payload: { v, ...(to ? { to } : {}) }, type: 'broadcast' }, ref: null });
    },
    /** Связь оборвалась у всех. */
    cut() {
      for (const s of [...net.open]) s.end();
    },
  };
  o.rings?.add(net.ring);

  class Socket {
    /** @type {any} */ onopen = null;
    /** @type {any} */ onmessage = null;
    /** @type {any} */ onclose = null;
    /** @type {any} */ onerror = null;
    in = new Set();
    /** @param {string} url */
    constructor(url) {
      this.url = url;
      net.opened++;
      setTimeout(() => {
        if (net.down) this.end();
        else if (!this.gone) {
          net.open.add(this);
          this.onopen?.();
        }
      }, wait);
    }
    gone = false;
    /** @param {any} m */
    hear(m) {
      if (!net.dumb) setTimeout(() => { if (!this.gone) this.onmessage?.({ data: JSON.stringify(m) }); }, wait);
    }
    /** @param {string} data */
    send(data) {
      const m = JSON.parse(data);
      const reply = (/** @type {any} */ payload) => this.hear({ topic: m.topic, event: 'phx_reply', payload, ref: m.ref });
      if (m.event === 'heartbeat') { net.beats++; reply({ status: 'ok', response: {} }); } else if (m.event === 'phx_leave') this.in.delete(m.topic);
      else if (m.event === 'phx_join') {
        if (net.refuse) { reply({ status: 'error', response: { reason: net.refuse } }); return; }
        if (net.dumb) return;
        this.in.add(m.topic);
        reply({ status: 'ok', response: { postgres_changes: [] } });
        this.hear({ topic: m.topic, event: 'system', payload: { channel: m.topic, extension: 'system', message: 'ok', status: 'ok' }, ref: null });
      }
    }
    close() {
      this.gone = true;
      net.open.delete(this);
    }
    end() {
      if (this.gone) return;
      this.close();
      this.onclose?.();
    }
  }
  return Object.assign(net, { Socket });
}
