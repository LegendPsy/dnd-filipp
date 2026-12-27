// Сеть для проверок входа: Google и вход Supabase понарошку, функции героев настоящие (пробный Postgres, helpers/pg.js).
// Страницу Google не рисуем: вместо неё сразу ответ выбранного человека, как после нажатия на аккаунт.
import { createHash, randomUUID } from 'node:crypto';
import { serverSql } from '../../tools/sql/all.js';

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };

/** Сервер на всех устройствах один. @param {Awaited<ReturnType<Awaited<ReturnType<typeof import('./pg.js').startPg>>['base']>>} base */
export async function accountServer(base) {
  await base.run(serverSql());
  /** @type {Map<string, string>} */ const people = new Map();
  /** @type {Map<string, {me: {sub: string, session_id: string}, who: string}>} */ const access = new Map(), refresh = new Map();
  const st = {
    base,
    /** Кого человек выберет на странице Google; '' — нажмёт «Отмена». */ who: 'anna',
    /** Есть ли интернет у всех. */ on: true,
    /** Отвечает ли Google. */ google_on: true,
    asked: /** @type {string[]} */ ([]),
    /** Отозвать все входы, как «Выйти везде» в Google. */ revoke() { access.clear(); refresh.clear(); },
  };
  /** @param {{sub: string, session_id: string}} me @param {string} who */
  const session = (me, who) => {
    const a = randomUUID(), r = randomUUID();
    access.set(a, { me, who });
    refresh.set(r, { me, who });
    return { access_token: a, refresh_token: r, expires_in: 3600, user: { id: me.sub, email: `${who}@example.com`, user_metadata: { name: who === 'anna' ? 'Анна' : 'Борис' } } };
  };
  /** Ответ сервера. @param {string} path @param {any} b @param {string} token @returns {Promise<[number, any]>} */
  async function answer(path, b, token) {
    st.asked.push(path.split('/').pop() || '');
    if (path.startsWith('/auth/v1/token?grant_type=id_token')) {
      const [, who, nonce] = String(b.id_token).split('.');
      if (createHash('sha256').update(b.nonce).digest('hex') !== nonce) return [400, { message: 'Nonces mismatch' }];
      if (!people.has(who)) people.set(who, randomUUID());
      return [200, session(await base.login('g-' + who, /** @type {string} */ (people.get(who))), who)];
    }
    if (path.startsWith('/auth/v1/token')) {
      const s = refresh.get(b.refresh_token);
      refresh.delete(b.refresh_token);
      return s ? [200, session(s.me, s.who)] : [400, { message: 'Invalid Refresh Token' }];
    }
    if (path.startsWith('/auth/v1/logout')) return [204, null];
    const me = access.get(token)?.me;
    if (token && !me) return [401, { message: 'JWT expired' }];
    const r = /** @type {any} */ (await base.rpc(path.split('/rpc/')[1], b, undefined, me));
    if (r.ok) return [200, r.data];
    return [r.status, { message: r.own ? 'owner: ' + r.own : r.limit ? 'limit: ' + r.limit : r.err }];
  }
  /** Куда Google вернёт человека. @param {string} url адрес страницы входа */
  function google(url) {
    const q = new URL(url).searchParams;
    return `${q.get('redirect_uri')}#state=${q.get('state')}&` + (st.who ? `id_token=g.${st.who}.${q.get('nonce')}&authuser=0` : 'error=access_denied');
  }
  return Object.assign(st, {
    answer, google,
    /** Подключить устройство. @param {import('playwright').BrowserContext} ctx */
    async plug(ctx) {
      await ctx.route(/supabase\.co/, async (r) => {
        const q = r.request();
        if (!st.on) return r.abort();
        if (/\/health$/.test(q.url())) return r.fulfill({ status: 401, headers: CORS });
        if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: CORS });
        const [status, v] = await answer(q.url().replace(/^https:\/\/[^/]+/, ''), q.postDataJSON(), (q.headers().authorization || '').slice(7));
        return r.fulfill({ status, headers: CORS, contentType: 'application/json', body: v === null && status === 204 ? '' : JSON.stringify(v) });
      });
      await ctx.routeWebSocket(/supabase\.co/, (ws) => { ws.close().catch(() => {}); });
      await ctx.route(/accounts\.google\.com/, (r) => (!st.on || !st.google_on ? r.abort() : /generate_204/.test(r.request().url()) ? r.fulfill({ status: 204 }) : r.fulfill({ status: 302, headers: { location: google(r.request().url()) } })));
    },
  });
}
