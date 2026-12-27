// Запросы к серверу: только функции app_hero_save / app_hero_load, публичный ключ в заголовке apikey,
// любая ошибка сети — {ok:false}, без исключений. Настоящая сеть не используется.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { makeCloud, SERVER } from '../../engine/store/cloud.js';

const ID = 'a'.repeat(32);

/** @param {(url: string, init: any) => any} answer */
function fakeFetch(answer) {
  /** @type {{url: string, init: any}[]} */
  const calls = [];
  const f = /** @type {any} */ (async (/** @type {string} */ url, /** @type {any} */ init) => {
    calls.push({ url, init });
    return answer(url, init);
  });
  return { f, calls };
}
const json = (/** @type {any} */ v, status = 200) => ({ ok: status < 300, status, json: async () => v });

test('запись: функция app_hero_save, тело {p_id, p_data, p_base}, ключ в apikey', async () => {
  const { f, calls } = fakeFetch(() => json({ rev: 3, conflict: false }));
  const c = makeCloud({ fetch: f });
  const r = await c.save(ID, { fmt: 1, id: ID }, 2);
  assert.deepEqual(r, { ok: true, rev: 3, conflict: false });
  assert.equal(calls[0].url, `${SERVER.url}/rest/v1/rpc/app_hero_save`);
  assert.equal(calls[0].init.headers.apikey, SERVER.key);
  assert.deepEqual(JSON.parse(calls[0].init.body), { p_id: ID, p_data: { fmt: 1, id: ID }, p_base: 2 });
});

test('чтение: app_hero_load; героя нет → found:false', async () => {
  const { f, calls } = fakeFetch((url) => json(url.endsWith('app_hero_load') ? null : {}));
  const r = await makeCloud({ fetch: f }).load(ID);
  assert.deepEqual(r, { ok: true, found: false });
  assert.match(calls[0].url, /rpc\/app_hero_load$/);
});

test('никогда не трогает таблицы и функции старых листов', async () => {
  const { f, calls } = fakeFetch(() => json({ rev: 1, data: { fmt: 1 } }));
  const c = makeCloud({ fetch: f });
  await c.save(ID, { fmt: 1 }, 0);
  await c.load(ID);
  for (const x of calls) assert.match(x.url, /\/rest\/v1\/rpc\/app_hero_(save|load)$/);
});

test('нет сети, ошибка сервера, долгий ответ → {ok:false}, без исключений', async () => {
  const down = makeCloud({ fetch: /** @type {any} */ (async () => { throw new TypeError('Failed to fetch'); }) });
  assert.equal((await down.save(ID, { fmt: 1 }, 0)).ok, false);
  const err = makeCloud({ fetch: fakeFetch(() => json({}, 500)).f });
  assert.equal((await err.load(ID)).ok, false);
  const slow = makeCloud({
    wait: 20,
    fetch: /** @type {any} */ ((/** @type {string} */ _u, /** @type {any} */ init) => new Promise((_, rej) => init.signal.addEventListener('abort', () => rej(new Error('abort'))))),
  });
  assert.equal((await slow.load(ID)).ok, false);
});

test('герой с кодом не для сервера (тестовый) на сервер не уходит', async () => {
  const { f, calls } = fakeFetch(() => json({}));
  const c = makeCloud({ fetch: f });
  assert.equal((await c.save('paper-a', { fmt: 1 }, 0)).ok, false);
  assert.deepEqual(await c.load('paper-a'), { ok: true, found: false });
  assert.equal(calls.length, 0);
});

test('повторять или нет: нет сети, 5xx и 429 — позже (firm нет); 400 — сервер отказал насовсем', async () => {
  for (const [st, firm] of /** @type {[number, boolean][]} */ ([[500, false], [503, false], [429, false], [408, false], [400, true], [401, true], [413, true]])) {
    const r = /** @type {any} */ (await makeCloud({ fetch: fakeFetch(() => json({}, st)).f }).save(ID, { fmt: 1 }, 0));
    assert.deepEqual([r.ok, r.status, r.firm], [false, st, firm], String(st));
  }
  const r = /** @type {any} */ (await makeCloud({ fetch: /** @type {any} */ (async () => { throw new TypeError('x'); }) }).save(ID, { fmt: 1 }, 0));
  assert.ok(!r.firm);
});

test('портрет: шлём отпечаток sha256 вместо картинки; отпечаток считать нечем — целиком', async () => {
  const h = { fmt: 1, who: { name: 'Ф', portrait: 'data:image/webp;base64,AAAA' } };
  const { f, calls } = fakeFetch(() => json({ rev: 2, conflict: false }));
  await makeCloud({ fetch: f }).save(ID, h, 1);
  const body = JSON.parse(calls[0].init.body);
  assert.deepEqual(body.p_data, { fmt: 1, who: { name: 'Ф' } });
  assert.equal(body.p_pic, createHash('sha256').update(h.who.portrait).digest('hex'));
  assert.equal(h.who.portrait.length, 27, 'герой на телефоне не тронут');
  const digest = crypto.subtle.digest;
  crypto.subtle.digest = () => { throw new Error('нет'); };
  try {
    await makeCloud({ fetch: f }).save(ID, h, 1);
  } finally {
    crypto.subtle.digest = digest;
  }
  assert.deepEqual(JSON.parse(calls[1].init.body), { p_id: ID, p_data: h, p_base: 1 });
});

test('предел сервера: слово из ответа, «слишком часто» и «мало места» повторяются сами, «слишком большой» — нет', async () => {
  const no = async (/** @type {number} */ status, /** @type {any} */ body) => {
    const { ok, limit, firm } = /** @type {any} */ (await makeCloud({ fetch: fakeFetch(() => json(body, status)).f }).save(ID, { fmt: 1 }, 0));
    return [ok, limit, firm];
  };
  assert.deepEqual(await no(429, { code: 'PT429', message: 'limit: many' }), [false, 'many', false]);
  assert.deepEqual(await no(429, { code: 'PT429', message: 'limit: room' }), [false, 'room', false]);
  assert.deepEqual(await no(413, { code: 'PT413', message: 'limit: big' }), [false, 'big', true]);
  assert.deepEqual(await no(429, { message: 'другое' }), [false, undefined, false]);
});
