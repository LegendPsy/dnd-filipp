// @ts-check
// Обмен партией (engine/store/party-sync.js): когда уходит своя карточка, когда забираем новое, что при обрыве, второе устройство.
// Сервер и сокеты понарошку, время ручное; настоящие версии сервера проверяет tests/sql.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeParty, PARTY_KEY } from '../../engine/store/party.js';
import { makePartySync, CARD_MS } from '../../engine/store/party-sync.js';
import { makeLive } from '../../engine/store/live.js';
import { fakePartyServer } from '../../engine/ui/learn/party-fake.js';
import { fakeSockets } from '../../stand/sheet/fake-socket.js';
import { manualTime, memKV, settle } from './fakes.js';

const A = 'a'.repeat(32), B = 'b'.repeat(32), C = 'c'.repeat(32);
const calm = async () => { for (let i = 0; i < 12; i++) await settle(); };
const card = (/** @type {string} */ n, /** @type {number} */ hp) => ({ n, hp: [hp, 20, 0] });

function table() {
  const server = fakePartyServer({ ms: 0, seed: { code: 'K7M4PX', members: [{ hero: A, card: card('А', 20) }, { hero: B, card: card('Б', 20) }, { hero: C, card: card('В', 20) }] } });
  const net = fakeSockets({ rings: server.rings });
  const time = manualTime();
  const live4 = async (/** @type {number} */ ms, step = 100) => { for (let t = 0; t < ms; t += step) { time.tick(step); await calm(); } };
  /** Телефон игрока. @param {string} hero @param {string} n */
  const phone = (hero, n, kv = memKV()) => {
    const st = { hp: 20, ver: /** @type {number | undefined} */ (1_000_000), seen: true, own: true, calls: 0, off: false, firm: 0 };
    /** @type {any} */
    const rpc = async (/** @type {string} */ fn, /** @type {any} */ body) => {
      st.calls++;
      if (st.off) return { ok: false, why: 'нет сети' };
      if (st.firm) return { ok: false, why: `сервер ответил ${st.firm}`, status: st.firm, firm: true };
      return server.rpc(fn, body);
    };
    const live = makeLive({ Socket: net.Socket, setTimer: time.setTimer, clearTimer: time.clearTimer, now: time.now });
    const api = makeParty({ rpc });
    /** @type {any[]} */
    const answers = [];
    const sync = makePartySync({ api, hero, live, kv, own: () => (st.own ? { card: card(n, st.hp), ver: st.ver } : null), seen: () => st.seen,
      show: (r) => answers.push(r), setTimer: time.setTimer, clearTimer: time.clearTimer, now: time.now });
    const hps = () => sync.party?.members.map((m) => m.card.hp[0]).join();
    /** Сколько запросов с прошлого вопроса. */
    const calls = () => st.calls - (st.calls = 0);
    return { st, live, api, sync, kv, answers, hps, calls, hit: (/** @type {number} */ d) => { st.hp -= d; st.ver = (st.ver ?? 0) + 1; sync.touch(); } };
  };
  return { server, net, time, live4, phone };
}
async function two() {
  const t = table();
  const a = t.phone(A, 'А'), b = t.phone(B, 'Б');
  await a.sync.ask();
  await b.sync.ask();
  await t.live4(1000);
  a.calls();
  b.calls();
  return { ...t, a, b };
}

test('друг ранен: через секунду видно у другого; своё изменение сам у сервера не переспрашивает', async () => {
  const { a, b, live4 } = await two();
  a.hit(7);
  await live4(1000);
  assert.deepEqual([a.hps(), b.hps()], ['13,20,20', '13,20,20']);
  assert.deepEqual([a.calls(), b.calls()], [1, 1]);
});

test('шаги подряд уходят вместе; шаг, который не видно соратникам, не уходит вовсе', async () => {
  const { a, b, live4 } = await two();
  for (let i = 0; i < 5; i++) a.hit(1);
  await live4(CARD_MS + 600);
  assert.deepEqual([a.calls(), b.calls(), b.hps()], [1, 1, '15,20,20']);
  a.hit(0);
  await live4(3000);
  assert.deepEqual([a.calls(), b.calls()], [0, 0]);
});

test('приложение открыто: раз в четыре минуты даёт знать, что на связи, играет человек или нет; друзей это не будит', async () => {
  const { a, b, server, live4 } = await two();
  a.st.seen = b.st.seen = false;
  const was = server.members.get(A)?.seen;
  b.api.mine = async () => ({ ok: false, why: 'молчит' });
  /** На какой минуте телефон спрашивал сервер. @param {(i: number) => void} play */
  const beats = async (play) => {
    const at = [];
    for (let i = 0; i < 12; i++) { play(i); await live4(60_000, 10_000); if (a.calls()) at.push(i); }
    return at;
  };
  const idle = await beats(() => {});
  assert.equal(idle.length, 3);
  assert.deepEqual(await beats(() => a.hit(0)), idle, 'скрытые шаги не сдвигают этих часов: по ним ничего не понять');
  assert.ok(String(server.members.get(A)?.seen) > String(was));
  a.live.rest();
  a.calls();
  await live4(20 * 60_000, 20_000);
  assert.equal(a.calls(), 0, 'свернули — молчит');
  a.live.wake();
  await live4(1000);
  assert.equal(a.calls(), 2, 'вернулись — сразу на связи, и ещё раз, когда канал открылся: звонок между ними прошёл бы мимо');
});

test('друг пропал со связи: это приходит с коротким ответом и так же уходит', async () => {
  const { a, server, live4 } = await two();
  const old = new Date(Date.now() - 40 * 60_000).toISOString();
  /** @type {any} */ (server.members.get(B)).seen = old;
  await a.sync.ask();
  assert.equal(a.answers.at(-1).same, true);
  assert.equal(String(a.sync.party?.members[1].off).slice(0, 16), old.slice(0, 16));
  /** @type {any} */ (server.members.get(B)).seen = new Date().toISOString();
  await a.sync.ask();
  assert.equal('off' in /** @type {any} */ (a.sync.party?.members[1]), false);
  await live4(100);
});

test('много изменений у всех сразу: забираем не чаще двух с половиной раз в секунду, в конце у всех одно и то же', async () => {
  const { a, b, server, live4 } = await two();
  for (let i = 0; i < 30; i++) {
    a.hit(i % 2 ? 1 : -1);
    b.hit(i % 3 ? 1 : -2);
    await server.rpc('app_party_change', { p_hero: C, p_ch: { money: { gp: 1 } } });
    await live4(100);
  }
  await live4(1500);
  assert.equal(a.hps(), b.hps());
  assert.equal(a.sync.party?.money.gp, 30);
  assert.ok(a.calls() <= 12, 'на три секунды игры');
});

test('«Партия» не на экране: звонки не будят телефон, своя карточка уходит; открыл — всё новое сразу', async () => {
  const { a, b, live4 } = await two();
  b.st.seen = false;
  b.live.look();
  a.hit(3);
  await live4(2000);
  assert.deepEqual([b.calls(), b.hps()], [0, '20,20,20']);
  b.hit(5);
  await live4(1000);
  assert.deepEqual([b.calls(), a.hps()], [1, '17,15,20']);
  b.st.seen = true;
  await b.sync.ask();
  assert.equal(b.hps(), '17,15,20');
});

test('канал закрыт: раз в 10 с спрашивает сам, коротко; новое видно не позже чем через 12 с', async () => {
  const { a, b, net, live4 } = await two();
  net.down = true;
  net.cut();
  await live4(1000);
  b.calls();
  await live4(30_000);
  assert.ok(b.calls() <= 4);
  assert.equal(b.answers.at(-1).same, true);
  a.hit(2);
  await live4(11_500);
  assert.equal(b.hps(), '18,20,20');
});

test('нет сети: карточка ждёт и уходит, когда сеть вернулась; до тех пор повторы всё реже', async () => {
  const { a, b, live4 } = await two();
  a.st.off = true;
  a.st.seen = false;
  a.live.look();
  a.hit(4);
  await live4(40_000);
  const n = a.calls();
  assert.ok(n >= 3 && n <= 5, `попыток ${n}`);
  a.st.off = false;
  a.live.wake(); // «сеть появилась»
  await live4(1000);
  assert.equal(b.hps(), '16,20,20');
});

test('сервер отказал насовсем: одну и ту же карточку не долбим, звонки не превращаются в бесконечные вопросы', async () => {
  const { a, b, live4 } = await two();
  a.st.firm = 400;
  a.hit(4);
  b.hit(1);
  await live4(8000);
  assert.ok(a.calls() <= 3);
});

test('приложение свернули сразу после удара: карточка уходит; в фоне ни одного запроса; вернулись — новое сразу', async () => {
  const { a, b, net, live4 } = await two();
  a.hit(6);
  a.live.rest();
  await live4(500);
  assert.equal(b.hps(), '14,20,20');
  a.calls();
  b.hit(3);
  await live4(60_000);
  assert.equal(a.calls(), 0);
  assert.equal(net.open.size, 1, 'сокет держит только второй телефон');
  a.live.wake();
  await calm();
  assert.equal(a.hps(), '14,17,20');
});

test('второе устройство того же героя отстало: его прежняя карточка не ложится, и оно её не долбит', async () => {
  const { a, server, phone, live4 } = await two();
  a.hit(8);
  await live4(1000);
  const pad = phone(A, 'А'); // герой там ещё прежний
  await pad.sync.ask();
  pad.sync.touch();
  await live4(3000);
  assert.equal(server.members.get(A)?.card.hp[0], 12);
  assert.ok(pad.calls() <= 2);
  // догнало героя и сыграло само
  pad.st.hp = 12;
  pad.st.ver = 2_000_000;
  pad.hit(2);
  await live4(1000);
  assert.deepEqual([server.members.get(A)?.card.hp[0], a.hps()], [10, '10,20,20']);
});

test('просто смотрит: карточку не отдаёт, новое видит', async () => {
  const { a, b, server, live4 } = await two();
  b.st.own = false;
  b.hit(9);
  a.hit(1);
  await live4(1500);
  assert.deepEqual([server.members.get(B)?.card.hp[0], b.hps()], [20, '19,20,20']);
});

test('вышел, пока шёл ответ: партия не возвращается; остальные слушают новый канал', async () => {
  const { a, b, server, live4 } = await two();
  const old = a.sync.party?.ch;
  const late = a.sync.ask();
  await a.api.leave(A);
  await settle();
  a.sync.forget();
  await late;
  await live4(1500);
  assert.equal(a.sync.party, null);
  assert.equal(a.kv.getItem(PARTY_KEY(A)), null);
  assert.notEqual(b.sync.party?.ch, old);
  await server.rpc('app_party_mine', { p_hero: C, p_card: card('В', 1) });
  await live4(1000);
  assert.equal(b.hps(), '20,1');
});

test('без связи видно то, что было; сервер вернули из копии (версия меньше) — принимаем её', async () => {
  const { a, server, phone, live4 } = await two();
  a.hit(5);
  await live4(1000);
  const again = phone(A, 'А', a.kv);
  assert.equal(again.hps(), '15,20,20');
  assert.ok(again.sync.at > 0);
  server.parties.get('K7M4PX').rev = 1;
  await a.sync.ask();
  assert.equal(a.sync.party?.rev, 1);
});

test('старый сервер (новых параметров не знает): спрашивает по-старому, каналов нет, партия работает', async () => {
  const { server, time } = table();
  /** @type {string[][]} */
  const asked = [];
  /** @type {any} */
  const rpc = async (/** @type {string} */ fn, /** @type {any} */ body) => {
    asked.push(Object.keys(body));
    if ('p_ver' in body || 'p_code' in body) return { ok: false, why: 'сервер ответил 404', status: 404, firm: true };
    const r = await server.rpc(fn, body);
    if (r.data) delete r.data.ch;
    return r;
  };
  let hp = 20;
  const sync = makePartySync({ api: makeParty({ rpc }), hero: A, own: () => ({ card: card('А', hp), ver: 5 }), seen: () => true, show: () => {},
    setTimer: time.setTimer, clearTimer: time.clearTimer, now: time.now });
  await sync.ask();
  hp = 3;
  sync.touch();
  time.tick(CARD_MS);
  await calm();
  hp = 2;
  sync.touch();
  time.tick(1000);
  await calm();
  assert.equal(server.members.get(A)?.card.hp[0], 2);
  assert.deepEqual(asked.map((x) => x.length), [2, 3, 2, 2]);
});

test('убрали из партии — телефон помнит, из какой и какой код, и после перезапуска; вышел сам или вошёл снова — нет', async () => {
  const { a, b, server, live4, phone } = await two();
  const name = b.sync.party?.name, seat = a.sync.party?.members.find((m) => m.card.n === 'Б')?.seat;
  a.sync.take(await a.api.drop(A, String(seat)), true);
  await live4(1500);
  assert.equal(b.sync.party, null);
  assert.deepEqual(b.sync.lost, { name, code: 'K7M4PX' });
  assert.equal(a.sync.lost, null);
  const again = phone(B, 'Б', b.kv);
  await again.sync.ask();
  assert.deepEqual(again.sync.lost, { name, code: 'K7M4PX' });
  again.sync.take(await again.api.join(B, 'K7M4PX', card('Б', 20)), true);
  assert.equal(again.sync.party?.code, 'K7M4PX');
  assert.equal(again.sync.lost, null);
  await again.api.leave(B);
  again.sync.forget();
  await again.sync.ask();
  assert.deepEqual([again.sync.party, again.sync.lost, server.members.has(B)], [null, null, false]);
});

test('друг передал вещь, пока связи не было: она приходит, как только канал открылся, на любом экране (ВП-51)', async () => {
  const { a, b, server, net, live4 } = await two();
  b.st.seen = false;
  b.st.off = true;
  b.live.rest(); // связь пропала: сокет закрыт, звонок уйдёт мимо
  const to = server.members.get(B)?.seat;
  await a.api.change(A, { hand: { to: to ?? '', it: { uid: 'q', name: 'Кинжал' }, n: 1 } }, 'e'.repeat(24));
  b.st.off = false;
  b.live.wake();
  await live4(2000);
  assert.equal(b.sync.party?.mail?.filter((x) => !x.got).length, 1);
  b.calls();
  await live4(30_000);
  assert.equal(b.calls(), 0, 'спросил и замолчал');
  assert.ok(net);
});

test('новое устройство: партию герой узнаёт сразу, «Партию» открывать не нужно (ВП-51)', async () => {
  const t = table(), b = t.phone(B, 'Б');
  b.st.seen = false;
  b.sync.touch();
  await t.live4(1500);
  assert.equal(b.sync.party?.code, 'K7M4PX');
});
