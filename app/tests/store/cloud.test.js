// Запросы к серверу: только функции app_hero_save / app_hero_load, публичный ключ в заголовке apikey,
// любая ошибка сети — {ok:false}, без исключений. Настоящая сеть не используется.
import { test } from 'node:test';
import assert from 'node:assert/strict';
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
