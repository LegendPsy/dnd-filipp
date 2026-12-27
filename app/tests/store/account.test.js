// Вход через Google: ответ после «#» принимается только на свою попытку, ключ обновляется сам и один раз, отказ не теряет героев,
// значок айфона входит через браузер. Сервер входа — подделка fetch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { DOOR_MS, doorNumber, enter, knock, leave, leaveAtDoor, loginUrl, me, openDoor, shutDoor, signedRpc, takeBack, token, waiting, wentOut } from '../../engine/store/account.js';
import { memKV, manualTime } from './fakes.js';

const sha = (/** @type {string} */ s) => createHash('sha256').update(s).digest('hex');
const BACK = 'https://x.test/app/';

/** Вход Supabase и две функции двери. */
function server() {
  const st = { online: true, n: 0, refresh: 'r0', dead: false, asked: /** @type {string[]} */ ([]), tokens: new Set(), doors: new Map(), bad: 0 };
  const session = () => {
    const access = 'a' + ++st.n;
    st.refresh = 'r' + st.n;
    st.tokens.add(access);
    return { access_token: access, refresh_token: st.refresh, expires_in: 3600, user: { id: 'u1', email: 'geroy@example.com', user_metadata: { name: 'Игрок' } } };
  };
  const f = /** @type {any} */ (async (/** @type {string} */ url, /** @type {any} */ o) => {
    if (!st.online) throw new TypeError('Failed to fetch');
    const path = url.replace(/^https:\/\/[^/]+/, ''), b = JSON.parse(o.body), auth = o.headers.Authorization?.slice(7);
    st.asked.push(path);
    const re = (/** @type {any} */ v, status = 200) => new Response(status === 204 ? null : JSON.stringify(v), { status });
    if (path.startsWith('/auth/v1/token?grant_type=id_token')) return b.id_token === 'google-' + sha(b.nonce) ? re(session()) : re({ message: 'nonce' }, 400);
    if (path.startsWith('/auth/v1/token?grant_type=refresh_token')) return !st.dead && b.refresh_token === st.refresh ? re(session()) : re({ message: 'revoked' }, 400);
    if (path.startsWith('/auth/v1/logout')) return re(null, 204);
    if (path.endsWith('app_door_put')) { st.doors.set(b.p_door, { token: b.p_token, nonce: b.p_nonce }); return re(true); }
    if (path.endsWith('app_door_take')) { const k = sha(b.p_key), v = st.doors.get(k) ?? null; st.doors.delete(k); return re(v); }
    if (st.bad-- > 0) return re({ message: 'JWT expired' }, 401);
    return re({ as: auth ?? null });
  });
  return { st, f };
}
const env = (/** @type {any} */ srv, time = manualTime(), kv = memKV()) => ({ kv, fetch: srv.f, now: time.now, time, url: 'https://s.test' });
/** Что вернул бы Google на этот адрес. @param {string} url */
const google = (url) => { const q = new URL(url).searchParams; return `#state=${q.get('state')}&id_token=google-${q.get('nonce')}&authuser=0`; };
/** @param {any} e @param {any} [o] */
async function login(e, o) {
  const g = /** @type {any} */ (takeBack(e, google(await loginUrl(e, BACK, o))));
  assert.equal(g.ok, true);
  return { g, r: await enter(e, g) };
}

test('вход: адрес Google, ответ принят один раз и только на свою попытку', async () => {
  const srv = server(), e = env(srv), url = await loginUrl(e, BACK, { to: '?party=K7M4PX' }), q = new URL(url).searchParams;
  assert.equal(new URL(url).host, 'accounts.google.com');
  assert.deepEqual([q.get('redirect_uri'), q.get('response_type'), q.get('scope')], [BACK, 'id_token', 'openid email profile']);
  assert.equal(takeBack(e, '#раздел'), null, 'обычный адрес не трогаем');
  assert.deepEqual(takeBack(e, '#state=чужая&id_token=t'), { ok: false, why: 'other' });
  const hash = google(url), g = /** @type {any} */ (takeBack(e, hash));
  assert.equal(g.to, '?party=K7M4PX');
  assert.deepEqual(takeBack(e, hash), { ok: false, why: 'other' }, 'второй раз тот же ответ не годится');
  assert.deepEqual(await enter(e, g), { ok: true });
  assert.deepEqual([me(e.kv)?.id, me(e.kv)?.name, me(e.kv)?.mail], ['u1', 'Игрок', 'geroy@example.com']);
});

test('передумал, Google не пустил, нет сети, чужой ответ: никто не вошёл, сказано почему', async () => {
  const srv = server(), e = env(srv);
  const back = async (/** @type {string} */ x) => takeBack(e, `#state=${new URL(await loginUrl(e, BACK)).searchParams.get('state')}&${x}`);
  assert.equal(/** @type {any} */ (await back('error=access_denied')).why, 'cancel');
  assert.equal(/** @type {any} */ (await back('error=server_error')).why, 'refused');
  assert.deepEqual(await enter(e, { token: 'google-подделка', nonce: 'n' }), { ok: false, why: 'refused' });
  srv.st.online = false;
  assert.deepEqual(await enter(e, { token: 't', nonce: 'n' }), { ok: false, why: 'net' });
  assert.equal(me(e.kv), null);
});

test('ключ: годный не обновляем, к концу часа обновляем один раз на всех, отказ сервера — тоже', async () => {
  const srv = server(), e = env(srv), rpc = signedRpc(e);
  assert.deepEqual(await rpc('f', {}), { ok: true, data: { as: null } }, 'не вошли: без имени, как раньше');
  await login(e);
  assert.deepEqual(await rpc('f', {}), { ok: true, data: { as: 'a1' } });
  e.time.tick(3_590_000);
  const all = await Promise.all([rpc('f', {}), rpc('f', {}), rpc('f', {})]);
  assert.ok(all.every((r) => r.ok), JSON.stringify(all));
  assert.equal(me(e.kv)?.again, undefined);
  srv.st.bad = 1;
  assert.equal((await rpc('f', {})).ok, true, 'ключ не приняли: взяли новый и повторили');
  srv.st.bad = 5;
  assert.equal((await rpc('f', {})).ok, false, 'второй раз не повторяем');
});

test('нет сети: вошедший остаётся вошедшим и без имени не спрашивает; вход отозван: войти ещё раз', async () => {
  const srv = server(), e = env(srv), rpc = signedRpc(e);
  await login(e);
  e.time.tick(4_000_000);
  srv.st.online = false;
  assert.deepEqual(await token(e), { ok: false, why: 'нет сети' });
  assert.equal(me(e.kv)?.again, undefined);
  srv.st.online = true;
  srv.st.dead = true;
  const n = srv.st.asked.length, r = /** @type {any} */ (await rpc('f', {}));
  assert.deepEqual([r.ok, r.own, r.firm], [false, 'sign', true]);
  assert.equal(srv.st.asked.length, n + 1, 'сам вызов без имени не ушёл');
  assert.equal(me(e.kv)?.again, true);
  srv.st.dead = false;
  await login(e);
  assert.equal(me(e.kv)?.again, undefined);
});

test('выход: сервер забывает этот вход, на устройстве его нет', async () => {
  const srv = server(), e = env(srv);
  await login(e);
  await leave(e);
  assert.equal(me(e.kv), null);
  assert.ok(srv.st.asked.includes('/auth/v1/logout?scope=local'));
});

test('со значка айфона: вошли в браузере, значок забрал вход своим ключом; число одно и то же', async () => {
  const srv = server(), time = manualTime(), icon = env(srv, time), web = env(srv, time);
  const d = await openDoor(icon);
  assert.equal(d.door, sha(d.key));
  assert.equal((await openDoor(icon)).door, d.door, 'пока ждём, дверь та же');
  assert.equal(waiting(icon), false);
  wentOut(icon);
  assert.equal(waiting(icon), true);
  assert.equal(await knock(icon), null, 'в браузере ещё не вошли');
  // браузер
  assert.equal(doorNumber(d.door), d.number);
  const g = /** @type {any} */ (takeBack(web, google(await loginUrl(web, BACK, { door: d.door }))));
  assert.equal(g.door, d.door);
  assert.deepEqual(await leaveAtDoor(web, g.door, g), { ok: true });
  assert.equal(me(web.kv), null, 'сам браузер не вошёл');
  // чужой ключ ничего не заберёт
  const thief = env(srv, time);
  await openDoor(thief);
  wentOut(thief);
  assert.equal(await knock(thief), null);
  assert.deepEqual(await knock(icon), { ok: true });
  assert.equal(me(icon.kv)?.id, 'u1');
  assert.equal(waiting(icon), false);
});

test('со значка: связь пропала посреди входа — ответ не потерян; десять минут прошли или отменили — больше не ждём', async () => {
  const srv = server(), icon = env(srv), web = env(srv);
  const d = await openDoor(icon);
  wentOut(icon);
  const g = /** @type {any} */ (takeBack(web, google(await loginUrl(web, BACK, { door: d.door }))));
  await leaveAtDoor(web, g.door, g);
  const f = icon.fetch;
  icon.fetch = /** @type {any} */ (async (/** @type {string} */ u, /** @type {any} */ o) => { if (u.includes('/auth/')) throw new TypeError('x'); return f(u, o); });
  assert.deepEqual(await knock(icon), { ok: false, why: 'net' });
  assert.equal(waiting(icon), true);
  icon.fetch = f;
  assert.deepEqual(await knock(icon), { ok: true });
  const d2 = await openDoor(icon);
  assert.notEqual(d2.door, d.door);
  wentOut(icon);
  icon.time.tick(DOOR_MS + 1);
  assert.equal(waiting(icon), false);
  await openDoor(icon, { fresh: true });
  wentOut(icon);
  shutDoor(icon);
  assert.equal(waiting(icon), false);
});
