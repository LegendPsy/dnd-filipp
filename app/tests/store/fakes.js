// @ts-check
// Подделки для проверок хранилища: память вместо localStorage, сервер в памяти, ручные часы и таймеры.

/** @param {{full?: number}} [o] full — сколько символов влезает (для проверки «место кончилось») */
export function memKV(o = {}) {
  /** @type {Map<string, string>} */
  const m = new Map();
  const size = () => [...m].reduce((a, [k, v]) => a + k.length + v.length, 0);
  return {
    m,
    getItem: (/** @type {string} */ k) => (m.has(k) ? /** @type {string} */ (m.get(k)) : null),
    setItem(/** @type {string} */ k, /** @type {string} */ v) {
      const old = m.get(k);
      m.set(k, String(v));
      if (o.full != null && size() > o.full) {
        if (old == null) m.delete(k);
        else m.set(k, old);
        throw new Error('QuotaExceededError');
      }
    },
    removeItem: (/** @type {string} */ k) => void m.delete(k),
  };
}

/** Сервер в памяти, ведёт себя как app_hero_save / app_hero_load. */
export function memCloud() {
  /** @type {Map<string, {rev: number, data: any}>} */
  const rows = new Map();
  /** @type {{id: string, rev: number, data: any, why: string}[]} */
  const history = [];
  const st = { online: true, calls: 0, saves: 0 };
  /** @type {(() => void)[]} */
  const held = [];
  let hold = false;
  const gate = () => (hold ? new Promise((r) => held.push(() => r(undefined))) : Promise.resolve());
  return {
    rows,
    history,
    st,
    /** задержать ответы сервера, пока не вызовут release() */
    hold() {
      hold = true;
    },
    release() {
      hold = false;
      held.splice(0).forEach((f) => f());
    },
    /** @type {import('../../engine/store/cloud.js').Cloud} */
    api: {
      async save(id, hero, base) {
        st.calls++;
        await gate();
        if (!st.online) return { ok: false, why: 'нет сети' };
        st.saves++;
        const row = rows.get(id);
        const data = JSON.parse(JSON.stringify(hero));
        if (!row) {
          rows.set(id, { rev: 1, data });
          history.push({ id, rev: 1, data, why: 'new' });
          return { ok: true, rev: 1, conflict: false };
        }
        const conflict = (base || 0) !== row.rev;
        if (conflict) history.push({ id, rev: row.rev, data: row.data, why: 'conflict' });
        rows.set(id, { rev: row.rev + 1, data });
        return { ok: true, rev: row.rev + 1, conflict };
      },
      async load(id) {
        st.calls++;
        await gate();
        if (!st.online) return { ok: false, why: 'нет сети' };
        const row = rows.get(id);
        return row ? { ok: true, found: true, rev: row.rev, hero: JSON.parse(JSON.stringify(row.data)) } : { ok: true, found: false };
      },
      async remove(id) {
        st.calls++;
        await gate();
        if (!st.online) return { ok: false, why: 'нет сети' };
        const row = rows.get(id);
        if (!row) return { ok: true, found: false };
        history.push({ id, rev: row.rev, data: row.data, why: 'deleted' });
        rows.delete(id);
        return { ok: true, found: true };
      },
    },
  };
}

/** Ручные часы и таймеры. */
export function manualTime(t0 = 1_000_000) {
  let t = t0;
  /** @type {Map<number, {at: number, fn: () => void}>} */
  const timers = new Map();
  let n = 0;
  return {
    now: () => t,
    setTimer: (/** @type {() => void} */ fn, /** @type {number} */ ms) => {
      timers.set(++n, { at: t + ms, fn });
      return n;
    },
    clearTimer: (/** @type {number} */ id) => void timers.delete(id),
    /** @param {number} ms */
    tick(ms) {
      t += ms;
      for (const [id, x] of [...timers]) if (x.at <= t) {
        timers.delete(id);
        x.fn();
      }
    },
    pending: () => timers.size,
  };
}

/** Дождаться всех микрозадач. */
export const settle = () => new Promise((r) => setTimeout(r, 0));
