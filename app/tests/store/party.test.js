// Партия на сервере (engine/store/party.js): код из 6 знаков (русские двойники понимаются), карточка — party-card.test.js,
// ответы сервера → {ok, party, no}. Сервер понарошку повторяет tools/sql/app-party.sql (engine/ui/learn/party-fake.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeParty, normCode, showCode } from '../../engine/store/party.js';
import { fakePartyServer } from '../../engine/ui/learn/party-fake.js';

const A = 'a'.repeat(32), B = 'b'.repeat(32), C = 'c'.repeat(32);

test('код: заглавные, без чёрточек и пробелов, русские двойники; похожие 0/O/1/I/L не бывают', () => {
  assert.equal(normCode('k7m-4px'), 'K7M4PX');
  assert.equal(normCode('К7М 4РХ'), 'K7M4PX');
  assert.equal(normCode('K7M4P'), '');
  assert.equal(normCode('K0M4PX'), '');
  assert.equal(normCode('KIM4PX'), '');
  assert.equal(showCode('K7M4PX'), 'K7M-4PX');
});

test('собрать, войти по коду, казна и запасы общие; никто не уходит в минус', async () => {
  const s = fakePartyServer({ heroes: [A, B] });
  const p = makeParty({ rpc: s.rpc });
  assert.deepEqual(await p.mine(A), { ok: true, party: null });
  const made = await p.make(A, { n: 'Филипп' }, 'Тест');
  assert.ok(made.ok && made.party);
  const code = /** @type {any} */ (made).party.code;
  assert.match(code, /^[2-9A-HJKMNP-Z]{6}$/);
  const bad = await p.join(B, 'ZZZZZZ', { n: 'Арадия' });
  assert.deepEqual(bad, { ok: true, party: null, no: 'code' });
  const j = /** @type {any} */ (await p.join(B, code.toLowerCase(), { n: 'Арадия' }));
  assert.deepEqual(j.party.members.map((/** @type {any} */ m) => [m.card.n, m.me]), [['Филипп', false], ['Арадия', true]]);
  // код героя соратникам не уходит
  assert.ok(!JSON.stringify(j.party).includes(A));
  const m = /** @type {any} */ (await p.change(B, { money: { gp: 50 }, note: 'партия нашла 50 золотых' }));
  assert.deepEqual(m.party.money, { gp: 50 });
  const no = /** @type {any} */ (await p.change(A, { money: { gp: -60 } }));
  assert.equal(no.no, 'money');
  assert.deepEqual(no.party.money, { gp: 50 }, 'ничего не изменилось, числа свежие');
  await p.change(A, { stock: { k: 'potion-of-healing', id: 'potion-of-healing', name: 'Зелье лечения', d: 2 } });
  const left = /** @type {any} */ (await p.change(B, { stock: { k: 'potion-of-healing', d: -2 } }));
  assert.deepEqual(left.party.stock, [], 'кончилось — строка ушла');
  assert.equal(/** @type {any} */ (await p.change(C, { money: { gp: 1 } })).no, 'party');
  assert.deepEqual(await p.leave(B), { ok: true, left: true });
  assert.equal(/** @type {any} */ (await p.mine(A)).party.members.length, 1);
});

test('нет сети и неверный код героя: {ok:false} и no:hero без запроса', async () => {
  const s = fakePartyServer({ heroes: [A], off: true });
  const p = makeParty({ rpc: s.rpc });
  assert.deepEqual(await p.mine(A), { ok: false, why: 'нет сети' });
  s.calls.length = 0;
  assert.deepEqual(await p.make('test-hero', {}), { ok: true, party: null, no: 'hero' });
  assert.equal(s.calls.length, 0);
});

test('запросы идут к функциям app_party_* с ключом apikey', async () => {
  /** @type {any[]} */
  const calls = [];
  const f = /** @type {any} */ (async (/** @type {string} */ url, /** @type {any} */ init) => { calls.push({ url, init }); return { ok: true, status: 200, json: async () => null }; });
  await makeParty({ fetch: f }).mine(A, { n: 'X' });
  assert.match(calls[0].url, /\/rest\/v1\/rpc\/app_party_mine$/);
  assert.deepEqual(JSON.parse(calls[0].init.body), { p_hero: A, p_card: { n: 'X' } });
  assert.ok(calls[0].init.headers.apikey);
});

test('новый код: прежний не пускает, кто в партии, остаётся; второй раз с прежним кодом ничего не меняет', async () => {
  const s = fakePartyServer({ heroes: [A, B] });
  const p = makeParty({ rpc: s.rpc });
  const { code } = /** @type {any} */ (await p.make(A, { n: 'Филипп' })).party;
  const next = /** @type {any} */ (await p.recode(A, code)).party;
  assert.notEqual(next.code, code);
  assert.deepEqual([next.members.length, next.log[0].what], [1, 'новый код партии, прежний больше не пускает']);
  assert.equal(/** @type {any} */ (await p.join(B, code, {})).no, 'code');
  assert.equal(/** @type {any} */ (await p.recode(A, code)).party.code, next.code);
  // действие, которое ждало связи с прежним кодом
  assert.equal(/** @type {any} */ (await p.change(A, { party: code, money: { gp: 5 } }, '0'.repeat(20))).party.money.gp, 5);
  assert.deepEqual(await p.recode(B, code), { ok: true, party: null });
  assert.equal(/** @type {any} */ (await p.join(B, next.code, { n: 'Арадия' })).party.members.length, 2);
});

test('убрать из партии: по месту, герой соратника может вернуться по коду', async () => {
  const s = fakePartyServer({ heroes: [A, B] });
  const p = makeParty({ rpc: s.rpc });
  const { code } = /** @type {any} */ (await p.make(A, { n: 'Филипп' })).party;
  const { members } = /** @type {any} */ (await p.join(B, code, { n: 'Арадия' })).party;
  const left = /** @type {any} */ (await p.drop(A, members[1].seat));
  assert.deepEqual(left.party.members.map((/** @type {any} */ m) => m.card.n), ['Филипп']);
  assert.equal(left.party.log[0].what, 'Арадия больше не в партии');
  assert.deepEqual(await p.mine(B), { ok: true, party: null });
  assert.equal(/** @type {any} */ (await p.join(B, code, { n: 'Арадия' })).party.members.length, 2);
});
