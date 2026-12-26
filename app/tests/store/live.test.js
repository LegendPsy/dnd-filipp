// @ts-check
// Живая связь (engine/store/live.js): вход в закрытый канал, звонок, молчаливый обрыв, повторы, запасной опрос, сворачивание.
// Сокеты понарошку (stand/sheet/fake-socket.js), время ручное.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeLive } from '../../engine/store/live.js';
import { fakeSockets } from '../../stand/sheet/fake-socket.js';
import { manualTime, settle } from './fakes.js';

const CH = 'app-' + 'c'.repeat(64), HCH = 'app-' + 'd'.repeat(64);
const calm = async () => { for (let i = 0; i < 8; i++) await settle(); };

/** @param {{poll?: number}} [o] */
function set(o = {}) {
  const net = fakeSockets(), time = manualTime();
  const live = makeLive({ url: 'https://пример', key: 'ключ', Socket: net.Socket, setTimer: time.setTimer, clearTimer: time.clearTimer, now: time.now });
  /** @type {(number | null)[]} */
  const got = [];
  const line = { poll: o.poll ?? 10_000, rest: 0 };
  live.on('party', { news: (v) => got.push(v), poll: () => line.poll, rest: () => { line.rest++; } });
  /** Сколько раз пришло с прошлого вопроса. */
  const take = () => got.splice(0);
  /** Прожить столько секунд. @param {number} s */
  const live4 = async (s) => { for (let i = 0; i < s; i++) { time.tick(1000); await calm(); } };
  return { net, time, live, line, take, live4 };
}

test('канал открылся: линия спрашивает один раз, дальше только звонки; чужой канал не слышно', async () => {
  const { net, live, take, live4 } = set();
  live.tune('party', CH);
  await calm();
  assert.deepEqual([live.ready('party'), take()], [true, [null]]);
  net.ring(CH, 7);
  net.ring(HCH, 9);
  await calm();
  assert.deepEqual(take(), [7]);
  await live4(60);
  assert.deepEqual(take(), [], 'пока канал открыт, сама не спрашивает');
  assert.equal(net.opened, 1);
  assert.ok([...net.open][0].url.startsWith('wss://пример/realtime/v1/websocket?apikey=ключ&vsn=1.0.0'));
});

test('без имени канала сокет не открывается; линии партии и героя делят один сокет', async () => {
  const { net, live, take, live4 } = set();
  await live4(3);
  assert.equal(net.opened, 0);
  /** @type {any[]} */
  const hero = [];
  live.on('hero', { news: (v) => hero.push(v), poll: () => 60_000 });
  live.tune('hero', HCH);
  live.tune('party', CH);
  await calm();
  assert.equal(net.opened, 1);
  net.ring(HCH, 3);
  await calm();
  assert.deepEqual([hero, take()], [[null, 3], [null]]);
  // партия сменила канал: прежний не слышен, сокет тот же
  live.tune('party', CH.replace(/c/g, 'e'));
  await calm();
  net.ring(CH, 8);
  net.ring(CH.replace(/c/g, 'e'), 9);
  await calm();
  assert.deepEqual([take(), net.opened], [[null, 9], 1]);
  live.tune('party', null);
  live.tune('hero', null);
  assert.equal(net.open.size, 0, 'слушать нечего — сокет закрыт');
});

test('связь оборвалась: спрашивает сразу и раз в 10 с, открывает заново, после открытия спрашивает ещё раз', async () => {
  const { net, live, take, live4 } = set();
  live.tune('party', CH);
  await calm();
  take();
  net.down = true;
  net.cut();
  assert.deepEqual([live.ready('party'), take()], [false, [null]]);
  await live4(35);
  assert.equal(take().length, 3, 'попытки открыть канал не сбивают счёт опроса');
  assert.ok(net.opened >= 4 && net.opened <= 7, `попыток ${net.opened}`);
  net.down = false;
  await live4(31);
  assert.equal(live.ready('party'), true);
  take();
  await live4(30);
  assert.deepEqual(take(), []);
});

test('сокет умер молча (айфон): без ответа на «ты здесь?» канал открывается заново не позже чем через 12 с', async () => {
  const { net, live, take, live4 } = set();
  live.tune('party', CH);
  await calm();
  take();
  net.dumb = true;
  await live4(10);
  assert.ok(take().length >= 1);
  assert.equal(live.ready('party'), false);
  net.dumb = false;
  await live4(12);
  assert.equal(live.ready('party'), true);
});

test('«Партия» не на экране: «ты здесь?» раз в 25 с и без опроса; открыли — чаще', async () => {
  const { net, live, line, take, live4 } = set({ poll: 0 });
  live.tune('party', CH);
  await live4(100);
  assert.ok(net.beats === 3 || net.beats === 4, `${net.beats}`);
  net.beats = 0;
  line.poll = 10_000;
  live.look();
  await live4(30);
  assert.ok(net.beats >= 4 && net.beats <= 5, `${net.beats}`);
  line.poll = 0;
  live.look();
  net.down = true;
  net.cut();
  take();
  await live4(60);
  assert.deepEqual(take(), []);
});

test('сервер не пускает: частить не пробует, линия спрашивает сама', async () => {
  const { net, live, take, live4 } = set();
  net.refuse = 'Unauthorized: You do not have permissions to read from this Channel topic';
  live.tune('party', CH);
  await live4(200);
  assert.equal(net.opened, 1);
  assert.equal(take().length, 20);
  net.refuse = '';
  await live4(110);
  assert.equal(live.ready('party'), true);
});

test('мест на сервере нет: пробует снова всё реже, опрос идёт ровно', async () => {
  const { net, live, take, live4 } = set();
  net.refuse = 'ConnectionRateLimitReached: Too many connected users';
  live.tune('party', CH);
  await live4(300);
  assert.equal(take().length, 30);
  assert.ok(net.opened > 5 && net.opened < 12, `попыток ${net.opened}`);
});

test('свернули: сокет закрыт, ничего не идёт; вернулись: сразу спросил и открыл заново', async () => {
  const { net, time, live, line, take, live4 } = set();
  live.tune('party', CH);
  await calm();
  take();
  live.rest();
  assert.deepEqual([net.open.size, line.rest, time.pending()], [0, 1, 0]);
  await live4(600);
  assert.deepEqual([take(), net.opened], [[], 1]);
  live.wake();
  assert.deepEqual(take(), [null], 'не ждёт канала');
  await calm();
  assert.deepEqual([take(), live.ready('party')], [[null], true]);
  live.stop();
  assert.deepEqual([net.open.size, time.pending()], [0, 0]);
});

test('открывается слишком долго: не висит, пробует снова', async () => {
  const { net, live, live4 } = set();
  net.dumb = true; // сокет открылся, а сервер молчит
  live.tune('party', CH);
  await live4(12);
  net.dumb = false;
  await live4(16);
  assert.equal(live.ready('party'), true);
});

test('сокетов в этом браузере нет: линия спрашивает сама', async () => {
  const time = manualTime();
  const live = makeLive({ Socket: undefined, setTimer: time.setTimer, clearTimer: time.clearTimer, now: time.now });
  let n = 0;
  live.on('party', { news: () => { n++; }, poll: () => 10_000 });
  live.tune('party', CH);
  for (let i = 0; i < 30; i++) time.tick(1000);
  assert.equal(n, 3);
});

test('новая линия на место прежней (лист открыли заново): канал остаётся, прежняя остановлена', async () => {
  const { net, live, take } = set();
  let stopped = 0;
  live.on('party', { news: () => {}, poll: () => 0, stop: () => { stopped++; } });
  live.tune('party', CH);
  await calm();
  /** @type {any[]} */
  const got = [];
  live.on('party', { news: (v) => got.push(v), poll: () => 0 });
  live.tune('party', CH);
  net.ring(CH, 4);
  await calm();
  assert.deepEqual([stopped, got, net.opened, take()], [1, [4], 1, []]);
});
