// @ts-check
// Один герой открыт в двух местах: на двух устройствах (ПТ-8) и в двух закладках одного браузера (ЛМ-6). Казна партии общая сразу,
// а герой доходит до сервера через пару секунд: сумма монет у героя и в казне обязана остаться прежней, в каком бы порядке ни жали.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { play } from '../../engine/core/journal.js';
import { paperRules } from '../format/paper/rules.js';
import { paperHeroes } from '../format/paper/heroes.js';
import { openHero, PUSH_MS, CALM_MS } from '../../engine/store/session.js';
import { makeParty } from '../../engine/store/party.js';
import { makePost, joinMoves, MOVED_MAX } from '../../engine/store/post.js';
import { readForks, writeLocal } from '../../engine/store/local.js';
import { makeLive } from '../../engine/store/live.js';
import { fakePartyServer } from '../../engine/ui/learn/party-fake.js';
import { memKV, memCloud, manualTime, settle } from './fakes.js';
import { fakeSockets } from '../../stand/sheet/fake-socket.js';

const rules = makeRules(paperRules());
const ME = 'a'.repeat(32), CODE = 'K7M4PX';
const hero0 = () => ({ ...paperHeroes().B, id: ME });
const turn = () => new Promise((ok) => setImmediate(ok));
const gp = (/** @type {any} */ h) => h.bag.money.gp || 0;

/** Мир: сервер героев, сервер партии со 100 золотыми, звонки и общие часы. */
function world() {
  const cloud = memCloud(), time = manualTime(), net = fakeSockets({ rings: cloud.rings });
  const party = fakePartyServer({ ms: 0, seed: { code: CODE, money: { gp: 100 }, stock: [], members: [{ hero: ME, card: { n: 'Я' } }] } });
  cloud.rows.set(ME, { rev: 1, data: hero0() });
  const pass = async (/** @type {number} */ ms) => { const by = ms > 20_000 ? 1000 : 100; for (let t = 0; t < ms; t += by) { time.tick(by); await settle(); for (let i = 0; i < 3; i++) await turn(); await settle(); } };
  return { cloud, time, net, party, pass, chest: () => party.parties.get(CODE).money.gp || 0 };
}
/** Устройство: своё хранилище и своя связь. */
function device(/** @type {ReturnType<typeof world>} */ w) {
  const kv = memKV(), st = { online: true };
  const ears = new Set();
  writeLocal(kv, ME, { hero: hero0(), past: [], rev: 1, dirty: false, at: 1 });
  return { kv, st, ears, w };
}
/** Закладка: сессия, почта партии и лист понарошку. Запись в хранилище слышат соседние закладки, как событие storage. */
async function tab(/** @type {ReturnType<typeof device>} */ d, asks = false) {
  const { w } = d, ui = { calm: true, shown: 0, asked: 0 };
  const api = Object.fromEntries(Object.entries(w.cloud.api).map(([k, f]) => [k, async (/** @type {any[]} */ ...x) => (d.st.online ? /** @type {any} */ (f)(...x) : { ok: false, why: 'нет сети' })]));
  const live = makeLive({ Socket: w.net.Socket, setTimer: w.time.setTimer, clearTimer: w.time.clearTimer, now: w.time.now });
  /** @type {any} */
  let s = null;
  const ear = () => s?.beside();
  const kv = { ...d.kv, setItem: (/** @type {string} */ k, /** @type {string} */ v) => { d.kv.setItem(k, v); if (k === 'app-hero:' + ME) for (const f of d.ears) if (f !== ear) queueMicrotask(/** @type {any} */ (f)); } };
  d.ears.add(ear);
  const mode = memKV();
  mode.setItem('app-mode:' + ME, 'play');
  s = await openHero(ME, /** @type {any} */ ({ kv, tab: mode, cloud: api, live, now: w.time.now, setTimer: w.time.setTimer, clearTimer: w.time.clearTimer,
    calm: () => ui.calm, onChange: () => { ui.shown++; }, ...(asks ? { onFork: () => { ui.asked++; } } : {}), join: (/** @type {any} */ j, /** @type {any} */ b, /** @type {any} */ o) => joinMoves(j, b, o, rules) }));
  await s.ready;
  const post = makePost({ api: makeParty({ rpc: async (fn, body) => (d.st.online ? w.party.rpc(fn, body) : { ok: false, why: 'нет сети' }) }), hero: ME, now: w.time.now, setTimer: w.time.setTimer, clearTimer: w.time.clearTimer,
    store: { journal: () => s.now(), box: () => s.box(), write: (j, b) => s.commit(j, b) } });
  post.attach({ rules, busy: () => !ui.calm, adopt: () => {}, answer: () => {}, changed: () => {} });
  const step = (/** @type {any} */ cmd) => {
    const r = play(s.journal, cmd, rules), up = cmd.t === 'undo' ? post.catchUp(r.journal) : { journal: r.journal };
    assert.equal(r.no, undefined);
    s.commit(/** @type {any} */ (up).journal);
  };
  return { s, post, ui, step, live, gp: () => gp(s.journal.hero), hp: () => s.journal.hero.state.hp.cur,
    take: (/** @type {number} */ n) => post.take({ key: 'money:gp', n: String(n), ch: { party: CODE, money: { gp: -n } }, own: { m: { gp: n } } }),
    give: (/** @type {number} */ n) => post.give({ key: 'money:gp', n: String(n), ch: { party: CODE, money: { gp: n } }, lose: { m: { gp: -n } }, back: { m: { gp: n } } }) };
}
const SUM = gp(hero0()) + 100;

test('ПТ-8: взял монету на одном, ранили на другом, в любом порядке и с любым разрывом — сумма та же', async () => {
  for (const gap of [0, 300, 900, 2400, 2600]) for (const ring of [true, false]) for (const first of ['казна', 'рана']) {
    const w = world(), a = await tab(device(w)), b = await tab(device(w)), what = `${first}, ${gap} мс, звонки ${ring}`;
    await w.pass(1000);
    if (!ring) { w.net.down = true; w.net.cut(); }
    if (first === 'казна') a.take(1); else b.step({ t: 'hp.damage', n: 1 });
    await w.pass(gap);
    if (first === 'казна') b.step({ t: 'hp.damage', n: 1 }); else a.take(1);
    await w.pass(ring ? 9000 : 140_000);
    assert.deepEqual([w.chest(), a.gp(), b.gp(), gp(w.cloud.rows.get(ME)?.data)], [99, SUM - 99, SUM - 99, SUM - 99], what);
    for (const x of [a, b]) { x.s.close(); x.live.stop(); }
  }
});

test('ПТ-8 наоборот: один кладёт, другой дважды берёт — лишних монет нет', async () => {
  const w = world(), a = await tab(device(w)), b = await tab(device(w));
  await w.pass(1000);
  a.give(1);
  await w.pass(1000);
  await /** @type {any} */ (b.take(1)).done;
  await /** @type {any} */ (b.take(1)).done;
  await w.pass(9000);
  assert.equal(w.chest(), 99);
  assert.deepEqual([a.gp(), b.gp()], [SUM - 99, SUM - 99]);
  // отмена на обоих монет не множит
  b.step({ t: 'hp.damage', n: 2 });
  await w.pass(100);
  b.step({ t: 'undo' });
  await w.pass(9000);
  assert.deepEqual([w.chest() + a.gp(), w.chest() + b.gp()], [SUM, SUM]);
});

test('один весь вечер без связи: перекладывания второго не пропадают и не повторяются', async () => {
  const w = world(), da = device(w), db = device(w), a = await tab(da), b = await tab(db);
  await w.pass(1000);
  db.st.online = false;
  b.step({ t: 'hp.damage', n: 2 });
  for (let i = 0; i < 5; i++) { a.take(3); await w.pass(600); }
  a.give(4);
  await w.pass(4000);
  db.st.online = true;
  await b.s.wake();
  await w.pass(9000);
  assert.equal(w.chest(), 100 - 11);
  assert.deepEqual([a.gp(), b.gp()], [SUM - 89, SUM - 89]);
  assert.equal(a.hp(), b.hp());
  assert.ok((b.s.journal.hero.prefs.moved || []).length <= MOVED_MAX);
});

test('ответ о записи потерялся: сервер впереди, но это мы сами — монеты не двоятся', async () => {
  const w = world(), d = device(w), a = await tab(d);
  await w.pass(1000);
  const { save } = w.cloud.api;
  let lose = true;
  w.cloud.api.save = async (...x) => { const r = await save(...x); return lose ? { ok: false, why: 'нет сети' } : r; };
  const b = await tab(d); // та же запись, сервер отвечает через сломанный save
  a.s.close();
  b.take(5);
  await w.pass(PUSH_MS + 500);
  lose = false;
  await w.pass(12_000);
  assert.deepEqual([w.chest(), b.gp(), b.s.status().server], [95, SUM - 95, 'same']);
  assert.deepEqual(readForks(d.kv, ME), []);
});

test('ЛМ-6: две закладки без связи — каждая берёт сделанное в другой, отмена общая', async () => {
  const w = world(), d = device(w), a = await tab(d), b = await tab(d), hp = a.hp();
  d.st.online = false;
  a.step({ t: 'hp.damage', n: 4 });
  await w.pass(100);
  assert.deepEqual([b.hp(), b.ui.shown], [hp - 4, 1]);
  b.step({ t: 'money.add', gp: 10 });
  await w.pass(100);
  a.step({ t: 'hp.damage', n: 1 });
  await w.pass(100);
  assert.deepEqual([a.hp(), b.hp(), a.gp(), b.gp()], [hp - 5, hp - 5, SUM - 90, SUM - 90]);
  b.step({ t: 'undo' });
  await w.pass(100);
  assert.deepEqual([a.hp(), a.gp()], [hp - 4, SUM - 90]);
  // связь вернулась: одна запись, без спора с самим собой
  d.st.online = true;
  await a.s.wake();
  await b.s.wake();
  await w.pass(9000);
  assert.equal(w.cloud.rows.get(ME)?.data.state.hp.cur, hp - 4);
  assert.equal(w.cloud.history.filter((h) => h.why === 'conflict').length, 0);
});

test('ЛМ-6: идёт бросок — лист ждёт; казна из двух закладок не двоится', async () => {
  const w = world(), d = device(w), a = await tab(d), b = await tab(d), hp = a.hp();
  await w.pass(1000);
  b.ui.calm = false;
  a.step({ t: 'hp.damage', n: 4 });
  await w.pass(500);
  assert.equal(b.hp(), hp);
  b.ui.calm = true;
  await w.pass(CALM_MS + 100);
  assert.equal(b.hp(), hp - 4);
  a.take(5);
  b.take(5); // та же вещь ещё в пути: либо отказ, либо второе настоящее действие
  await w.pass(9000);
  assert.equal(w.chest() + a.gp(), SUM);
  assert.equal(a.gp(), b.gp());
  // шаг под броском поверх чужой монеты: монета цела
  b.ui.calm = false;
  a.take(7);
  await w.pass(300);
  b.step({ t: 'hp.damage', n: 1 });
  b.ui.calm = true;
  await w.pass(9000);
  assert.equal(w.chest() + b.gp(), SUM);
  assert.equal(a.gp(), b.gp());
});

test('СД-6: оба играли без связи — спрашивают один раз, второй лист берётся шагом, «Отменить» возвращает, казна сходится', async () => {
  for (const take of [true, false]) {
    const w = world(), da = device(w), db = device(w), a = await tab(da, true), b = await tab(db, true);
    await w.pass(1000);
    db.st.online = false;
    a.take(3);
    a.step({ t: 'hp.damage', n: 2 });
    await w.pass(5000);
    b.step({ t: 'hp.damage', n: 5 });
    const full = hero0().state.hp.cur;
    db.st.online = true;
    void b.s.wake();
    await w.pass(9000);
    assert.deepEqual([a.ui.asked, b.ui.asked, b.hp(), b.gp(), w.chest()], [0, 1, full - 5, SUM - 97, 97]);
    assert.equal(b.s.other()?.hero.state.hp.cur, full - 2);
    b.s.pick(take);
    assert.equal(b.s.other(), null);
    await w.pass(6000);
    const hp = take ? full - 2 : full - 5;
    assert.deepEqual([a.hp(), b.hp(), a.gp(), b.gp(), w.chest()], [hp, hp, SUM - 97, SUM - 97, 97]);
    if (take) {
      b.step({ t: 'undo' });
      assert.deepEqual([b.hp(), b.gp()], [full - 5, SUM - 97]);
      await w.pass(6000);
      assert.equal(a.hp(), full - 5);
    }
    assert.deepEqual([a.ui.asked, b.ui.asked, readForks(db.kv, ME).length], [0, 1, 0]);
    for (const x of [a, b]) { x.s.close(); x.live.stop(); }
  }
});

test('СД-6: не о чем спрашивать — ответ на своё сохранение потерялся или разошлась только казна', async () => {
  const w = world(), da = device(w), a = await tab(da, true);
  await w.pass(1000);
  const save = w.cloud.api.save;
  w.cloud.api.save = async (...x) => { await save(...x); return /** @type {any} */ ({ ok: false, why: 'ответ потерялся' }); };
  a.step({ t: 'hp.damage', n: 1 });
  await w.pass(3000);
  w.cloud.api.save = save;
  a.step({ t: 'hp.damage', n: 1 });
  await w.pass(20_000);
  assert.deepEqual([a.ui.asked, a.s.status().server], [0, 'same']);
  a.s.close();
  a.live.stop();
});
