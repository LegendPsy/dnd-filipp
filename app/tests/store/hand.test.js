// ВЕЩЬ ОТ ДРУГА ДРУГУ (Алексей 2026-12-27): она всегда ровно в одном месте — у того, кто отдал, в пути или у того, кому отдали.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makePost } from '../../engine/store/post.js';
import { makeParty } from '../../engine/store/party.js';
import { fakePartyServer } from '../../engine/ui/learn/party-fake.js';
import { standRules } from '../../stand/sheet/rules.js';

const A = 'a'.repeat(32), B = 'b'.repeat(32), C = 'c'.repeat(32), rules = standRules();
const RING = { uid: 'i1', name: 'Медное кольцо', note: 'Тёплое.', hid: true, n: 3 };

function world() {
  const srv = fakePartyServer({ ms: 0, seed: { code: 'K7M4PX', members: [A, B, C].map((hero) => ({ hero, card: { n: hero[0] } })) } });
  const api = makeParty({ rpc: srv.rpc });
  const phone = (/** @type {string} */ hero, /** @type {any[]} */ items) => {
    /** @type {any} */ let j = { hero: { fmt: 1, id: hero, edition: '2014', build: { lv: [] }, state: {}, bag: { items, money: {} } }, past: [] };
    /** @type {any} */ let box;
    const me = { items: () => j.hero.bag.items, box: () => box, post: /** @type {any} */ (null) };
    /** Приложение открыли (заново): в памяти только то, что записано. */
    const open = () => {
      me.post?.stop();
      me.post = makePost({ api, hero, store: { journal: () => j, box: () => box, write: (a, b) => { j = a; box = b; return true; } }, setTimer: () => 0, clearTimer: () => {} });
      me.post.attach({ rules, busy: () => false, adopt() {}, answer() {}, changed() {} });
    };
    open();
    return Object.assign(me, { open });
  };
  const mail = async (/** @type {string} */ h) => /** @type {any} */ (await api.mine(h)).party.mail;
  const seat = (/** @type {string} */ h) => srv.members.get(h)?.seat;
  return { srv, phone, mail, seat };
}
const send = (/** @type {any} */ p, /** @type {any} */ it, /** @type {number} */ n, /** @type {any} */ to) => p.post.give({ key: 'hand', n: 'x', ch: { hand: { to, it, n } }, lose: { out: { uid: it.uid, name: it.name, n } }, back: { back: { it, n } } });
const fetch1 = (/** @type {any} */ p, /** @type {any} */ x) => p.post.take({ key: 'mail:' + x.id, n: 'x', from: x.byN, ch: { fetch: x.id }, own: { got: { it: x.it, n: x.n } } });
const count = (/** @type {any} */ p) => p.items().reduce((/** @type {number} */ s, /** @type {any} */ x) => s + (x.n ?? 1), 0);

test('часть стопки доходит с описанием и тайной; третий ничего не видит', async () => {
  const w = world(), a = w.phone(A, [structuredClone(RING)]), b = w.phone(B, [{ uid: 'i1', name: 'Другое' }]);
  assert.equal(await send(a, RING, 2, w.seat(B)).done, 'yes');
  assert.equal(count(a), 1);
  assert.deepEqual(await w.mail(C), []);
  const [x] = await w.mail(B);
  assert.equal(await fetch1(b, x).done, 'yes');
  assert.deepEqual(b.items()[1], { uid: 'i2', name: 'Медное кольцо', note: 'Тёплое.', hid: true, n: 2 });
  b.open();
  assert.equal(b.post.got().length, 1, 'закрыли, не нажав «Понятно»: окошко придёт снова');
  assert.equal((await w.mail(A))[0].got, true);
});

test('ответы теряются, приложения закрывают: вещь не двоится и не пропадает', async () => {
  const w = world(), a = w.phone(A, [structuredClone(RING)]), b = w.phone(B, []);
  w.srv.lose = 1;
  assert.equal(await send(a, RING, 3, w.seat(B)).done, 'wait');
  assert.equal(count(a), 0);
  a.open();
  await a.post.flush();
  const list = await w.mail(B);
  assert.equal(list.length, 1);
  w.srv.lose = 1;
  assert.equal(await fetch1(b, list[0]).done, 'wait');
  assert.equal(count(b), 0);
  b.open();
  await b.post.flush();
  assert.equal(count(b), 3);
  assert.deepEqual(await w.mail(B), []);
  assert.equal(a.post.waiting().length + b.post.waiting().length, 0);
});

test('вернуть и получить нажали вместе: вещь у одного', async () => {
  const w = world(), a = w.phone(A, [structuredClone(RING)]), b = w.phone(B, []);
  await send(a, RING, 3, w.seat(B)).done;
  const [x] = await w.mail(B);
  const ends = await Promise.all([fetch1(a, { ...x, byN: undefined }).done, fetch1(b, x).done]);
  assert.deepEqual(ends.sort(), ['no', 'yes']);
  assert.equal(count(a) + count(b), 3);
});

test('друга уже нет в партии: вещь снова у того, кто отдавал', async () => {
  const w = world(), a = w.phone(A, [structuredClone(RING)]);
  assert.equal(await send(a, RING, 3, 'нет-такого').done, 'no');
  assert.deepEqual(a.items(), [RING]);
});

test('друг вышел из партии, не получив: вещь ждёт хозяина, и он её возвращает', async () => {
  const w = world(), a = w.phone(A, [structuredClone(RING)]);
  await send(a, RING, 3, w.seat(B)).done;
  await w.srv.rpc('app_party_leave', { p_hero: B });
  const [x] = await w.mail(A);
  assert.equal(x.lost, true);
  assert.equal(await fetch1(a, { ...x, byN: undefined }).done, 'yes');
  assert.equal(count(a), 3);
  assert.deepEqual(await w.mail(A), []);
});
