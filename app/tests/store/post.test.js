// Общее с партией (engine/store/post.js): одно действие выполняется один раз, где бы ни оборвалась связь и на какой бы
// записи ни закрылось приложение. Проверка рвёт связь и «выключает телефон» в КАЖДОЙ точке: монеты и вещи не множатся
// и не пропадают. То же самое — на настоящем Postgres с tools/sql. Настоящего сервера проверки не касаются.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { play } from '../../engine/core/journal.js';
import { paperRules } from '../format/paper/rules.js';
import { paperHeroes } from '../format/paper/heroes.js';
import { openHero, PUSH_MS } from '../../engine/store/session.js';
import { makeParty } from '../../engine/store/party.js';
import { makePost, OLD_MS } from '../../engine/store/post.js';
import { readLocal, writeLocal } from '../../engine/store/local.js';
import { fakePartyServer } from '../../engine/ui/learn/party-fake.js';
import { serverSql } from '../../tools/sql/all.js';
import { startPg, noPg } from '../helpers/pg.js';
import { memKV, memCloud, manualTime, settle } from './fakes.js';

const rules = makeRules(paperRules());
const ME = 'a'.repeat(32), PAL = 'b'.repeat(32), CODE = 'K7M4PX';
const heroB = () => ({ ...paperHeroes().B, id: ME });
const gp = (/** @type {any} */ h) => h.bag.money.gp || 0;
const count = (/** @type {any} */ h, /** @type {string} */ id) => h.bag.items.filter((/** @type {any} */ x) => x.id === id).reduce((/** @type {number} */ a, /** @type {any} */ x) => a + (x.n ?? 1), 0);

/** Сервер партии в памяти: 100 золотых и три кинжала. */
const fake = () => {
  const s = fakePartyServer({ ms: 0, seed: { code: CODE, money: { gp: 100 }, stock: [{ k: 'dagger', id: 'dagger', name: 'Кинжал', n: 3 }],
    members: [{ hero: ME, card: { n: 'Я' } }, { hero: PAL, card: { n: 'Друг' } }] } });
  return { rpc: s.rpc, s, look: async () => { const p = s.parties.get(CODE); return { gp: p.money.gp || 0, daggers: p.stock.find((/** @type {any} */ x) => x.k === 'dagger')?.n || 0, stock: p.stock }; } };
};

/** Телефон с героем. Всё, что пережило «выключение», — только kv. */
function phone(/** @type {any} */ kv, /** @type {any} */ rpc, time = manualTime()) {
  return { kv, rpc, time, dead: false };
}
/** Открыть приложение: сессия, почта, лист понарошку. */
async function open(/** @type {ReturnType<typeof phone>} */ ph, /** @type {any} */ cloud = null) {
  const kv = { ...ph.kv, setItem: (/** @type {string} */ k, /** @type {string} */ v) => { if (!ph.dead) ph.kv.setItem(k, v); }, removeItem: (/** @type {string} */ k) => { if (!ph.dead) ph.kv.removeItem(k); } };
  const tab = memKV();
  tab.setItem('app-mode:' + ME, 'play');
  const s = /** @type {any} */ (await openHero(ME, { kv, tab, cloud, now: ph.time.now, setTimer: ph.time.setTimer, clearTimer: ph.time.clearTimer }));
  const ui = { busy: false, said: /** @type {any[]} */ ([]) };
  const post = makePost({ api: makeParty({ rpc: ph.rpc }), hero: ME, now: ph.time.now, setTimer: ph.time.setTimer, clearTimer: ph.time.clearTimer,
    store: { journal: () => s.journal, box: () => s.box(), write: (j, b) => s.commit(j, b) } });
  post.attach({ rules, busy: () => ui.busy, adopt: () => {}, answer: () => {}, changed: () => {} });
  /** Шаг игры, как в листе: отмена догоняет партию. */
  const step = (/** @type {any} */ cmd) => {
    const r = play(s.journal, cmd, rules);
    assert.equal(r.no, undefined, JSON.stringify(r.no));
    const up = cmd.t === 'undo' ? post.catchUp(r.journal) : { journal: r.journal, no: undefined };
    if (up.no) return up.no;
    s.commit(/** @type {any} */ (up).journal);
    return null;
  };
  return { s, post, ui, step, hero: () => s.journal.hero };
}
const starter = () => {
  const kv = memKV();
  writeLocal(kv, ME, { hero: heroB(), past: [], rev: 0, dirty: false, at: 1 });
  return kv;
};
/** Пусть пройдёт сколько нужно времени, чтобы всё дошло. */
async function calm(/** @type {any} */ ph, n = 8, turns = 6) {
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < turns; k++) await settle();
    ph.time.tick(5 * 60_000);
  }
  for (let k = 0; k < turns; k++) await settle();
}

/** Четыре дела: взять и положить, монеты и вещь. d — что должно выйти. */
const DEEDS = /** @type {const} */ ([
  { n: 'взять 40 золотых', d: { gp: 40, dg: 0 }, go: (/** @type {any} */ a) => a.post.take({ key: 'money:gp', n: '40', ch: { party: CODE, money: { gp: -40 } }, own: { m: { gp: 40 } } }) },
  { n: 'положить 40 золотых', d: { gp: -40, dg: 0 }, go: (/** @type {any} */ a) => a.post.give({ key: 'money:gp', n: '40', ch: { party: CODE, money: { gp: 40 } }, lose: { m: { gp: -40 } }, back: { m: { gp: 40 } } }) },
  { n: 'взять кинжал', d: { gp: 0, dg: 1 }, go: (/** @type {any} */ a) => a.post.take({ key: 'stock:dagger', n: 'Кинжал', ch: { party: CODE, stock: { k: 'dagger', d: -1 } }, own: { in: { id: 'dagger' } } }) },
  { n: 'положить два кинжала', d: { gp: 0, dg: -2 }, go: (/** @type {any} */ a) => a.post.give({ key: 'stock:dagger', n: 'Кинжал', ch: { party: CODE, stock: { k: 'dagger', id: 'dagger', name: 'Кинжал', d: 2 } }, lose: { out: { uid: 'b4', id: 'dagger', n: 2 } }, back: { back: { it: { uid: 'b4', id: 'dagger', n: 2 }, n: 2 } } }) },
]);

/** Связь с поломками: 'before' — запрос не дошёл, 'after' — сервер выполнил, ответ потерян, '5xx' — сервер упал до дела. */
function flaky(/** @type {any} */ rpc, /** @type {string[]} */ plan) {
  const left = [...plan];
  return async (/** @type {string} */ fn, /** @type {any} */ body) => {
    const how = left.shift() || 'ok';
    if (how === 'before') return { ok: false, why: 'нет сети' };
    if (how === '5xx') return { ok: false, why: 'сервер ответил 503', status: 503, firm: false };
    const r = await rpc(fn, body);
    return how === 'after' ? { ok: false, why: 'нет сети' } : r;
  };
}
/** Либо сделано один раз, либо не начиналось; очередь пуста. */
async function fair(/** @type {any} */ a, /** @type {any} */ server, /** @type {any} */ d, /** @type {string} */ what, mayNot = false) {
  const h = a.hero(), p = await server.look();
  const got = [gp(h) - 340, count(h, 'dagger') - 2, p.gp - 100, p.daggers - 3];
  const did = [d.gp, d.dg, -d.gp, -d.dg].map((x) => x + 0), none = [0, 0, 0, 0];
  assert.ok(assertSame(got, did) || (mayNot && assertSame(got, none)), `${what}: герой ${got.slice(0, 2)}, партия ${got.slice(2)}, ждали ${did}`);
  assert.deepEqual(a.s.box()?.wait ?? [], [], what);
}
const assertSame = (/** @type {number[]} */ a, /** @type {number[]} */ b) => a.every((x, i) => x === b[i]);

const WAYS = ['ok', 'before', 'after', '5xx'];
const PLANS = WAYS.flatMap((a) => WAYS.flatMap((b) => WAYS.map((c) => [a, b, c])));

test('связь рвётся в каждой точке, три раза подряд: действие выполнено ровно один раз', async () => {
  for (const x of DEEDS) for (const plan of PLANS) {
    const server = fake();
    const ph = phone(starter(), flaky(server.rpc, plan));
    const a = await open(ph);
    assert.equal(x.go(a).no, undefined);
    await calm(ph, 4, 4);
    await fair(a, server, x.d, `${x.n}, ${plan}`);
    // и на телефоне записано то же, что на экране
    assert.deepEqual(readLocal(ph.kv, ME)?.hero, a.hero());
  }
});

test('приложение закрыли на любой записи и при любой поломке связи: после открытия всё сходится', async () => {
  let died = 0;
  for (const x of DEEDS) for (const plan of [['ok'], ['before'], ['after'], ['5xx', 'after']]) for (let at = 0; ; at++) {
    const server = fake();
    const kv = starter();
    const ph = phone(kv, null);
    let sets = 0;
    const set = kv.setItem;
    kv.setItem = (k, v) => { if (sets++ === at) ph.dead = true; else set(k, v); };
    const line = flaky(server.rpc, plan);
    ph.rpc = async (/** @type {string} */ fn, /** @type {any} */ body) => {
      if (ph.dead) return new Promise(() => {});
      const r = await line(fn, body);
      return ph.dead ? new Promise(() => {}) : r;
    };
    const a = await open(ph);
    sets = 0; // считаем записи самого действия
    ph.dead = false;
    x.go(a);
    await calm(ph, 3, 4);
    kv.setItem = set;
    if (!ph.dead) { assert.ok(at >= 3, 'записи есть'); break; }
    died++;
    const again = phone(kv, server.rpc, ph.time);
    const b = await open(again);
    await calm(again, 3, 4);
    await fair(b, server, x.d, `${x.n}, ${plan}, запись ${at}`, true);
  }
  assert.ok(died >= 40, `выключений было ${died}`);
});

test('ответ пришёл, а приложение закрыли до записи: после открытия вещь у героя, второй раз не списана', async () => {
  const server = fake();
  const ph = phone(starter(), null);
  // сервер выполнил, телефон умер, не успев записать
  ph.rpc = async (/** @type {string} */ fn, /** @type {any} */ body) => { await server.rpc(fn, body); ph.dead = true; return new Promise(() => {}); };
  DEEDS[0].go(await open(ph));
  await calm(ph, 1);
  assert.equal((await server.look()).gp, 60);
  assert.equal(gp(readLocal(ph.kv, ME)?.hero), 340);
  assert.equal(readLocal(ph.kv, ME)?.box?.wait.length, 1);
  const again = phone(ph.kv, server.rpc);
  const b = await open(again);
  await calm(again, 1);
  await fair(b, server, DEEDS[0].d, 'после открытия');
});

test('сервер отказал: взять — ничего не пришло; положить — та же вещь вернулась, слова ждут игрока', async () => {
  const server = fake();
  const ph = phone(starter(), server.rpc);
  const a = await open(ph);
  const r = /** @type {any} */ (a.post.take({ key: 'money:gp', n: '500 золотых', ch: { party: CODE, money: { gp: -500 } }, own: { m: { gp: 500 } } }));
  assert.equal(await r.done, 'no');
  assert.equal(gp(a.hero()), 340);
  assert.deepEqual(a.post.said(), { n: '500 золотых', no: 'money', kind: 'take', key: 'money:gp' });
  // палочка с потраченными зарядами: из партии вышли, пока она ехала
  const wand = a.hero().bag.items.find((/** @type {any} */ x) => x.id === 'wand-of-magic-missiles');
  server.s.members.delete(ME);
  const g = /** @type {any} */ (a.post.give({ key: 'stock:w', n: 'Палочка', ch: { party: CODE, stock: { k: 'w', name: 'Палочка', d: 1 } }, lose: { out: { uid: wand.uid, id: wand.id, n: 1 } }, back: { back: { it: wand, n: 1 } } }));
  assert.equal(a.hero().bag.items.some((/** @type {any} */ x) => x.uid === wand.uid), false, 'ушла сразу');
  assert.equal(await g.done, 'no');
  assert.deepEqual(a.hero().bag.items.find((/** @type {any} */ x) => x.uid === wand.uid), wand, 'та же, с теми же зарядами');
  assert.equal(a.post.said()?.no, 'party');
  // слова переживают закрытие, пока их не увидели
  const b = await open(phone(ph.kv, server.rpc));
  assert.equal(b.post.said()?.n, 'Палочка');
  b.post.seen();
  assert.equal(b.post.said(), undefined);
});

test('«↶» после казны: монеты не множатся; шаг, чьи монеты уже в казне, не отменяется', async () => {
  const server = fake();
  const ph = phone(starter(), server.rpc);
  const a = await open(ph);
  a.step({ t: 'hp.damage', n: 3 });
  const hp = a.hero().state.hp.cur;
  await /** @type {any} */ (DEEDS[1].go(a)).done; // −40
  await /** @type {any} */ (DEEDS[2].go(a)).done; // +кинжал
  a.step({ t: 'hp.damage', n: 5 });
  // два шага назад: хиты вернулись, перекладывания остались
  assert.equal(a.step({ t: 'undo' }), null);
  assert.equal(a.hero().state.hp.cur, hp);
  assert.deepEqual([gp(a.hero()), count(a.hero(), 'dagger')], [300, 3]);
  assert.equal(a.step({ t: 'undo' }), null);
  assert.equal(a.hero().state.hp.cur, hp + 3);
  assert.deepEqual([gp(a.hero()), count(a.hero(), 'dagger')], [300, 3], 'герой из прошлого догнал партию');
  assert.equal((await server.look()).gp, 140);

  // нашли 100 золотых, всё положили в казну: «нашли» уже не отменить
  a.step({ t: 'money.add', gp: 100 });
  const g = /** @type {any} */ (a.post.give({ key: 'money:gp', n: '400', ch: { party: CODE, money: { gp: 400 } }, lose: { m: { gp: -400 } }, back: { m: { gp: 400 } } }));
  assert.equal(await g.done, 'yes');
  assert.match(a.step({ t: 'undo' })?.n || '', /заберите/);
  assert.equal(gp(a.hero()), 0);
  // забрали — отменяется
  await /** @type {any} */ (a.post.take({ key: 'money:gp', n: '100', ch: { party: CODE, money: { gp: -100 } }, own: { m: { gp: 100 } } })).done;
  assert.equal(a.step({ t: 'undo' }), null);
  assert.deepEqual([gp(a.hero()), (await server.look()).gp], [0, 440]);

  // то же после закрытия приложения: номера лежат рядом с героем
  a.step({ t: 'hp.damage', n: 1 });
  await /** @type {any} */ (DEEDS[0].go(a)).done;
  const b = await open(phone(ph.kv, server.rpc));
  assert.equal(b.step({ t: 'undo' }), null);
  assert.equal(gp(b.hero()), 40);
});

test('идёт бросок: ответ ждёт, герой под кубиком не меняется, потом приходит', async () => {
  const server = fake();
  const ph = phone(starter(), server.rpc);
  const a = await open(ph);
  a.ui.busy = true;
  const r = /** @type {any} */ (DEEDS[0].go(a));
  assert.equal(await r.done, 'wait');
  assert.equal(gp(a.hero()), 340);
  assert.equal(readLocal(ph.kv, ME)?.box?.wait[0].res, 'yes', 'ответ записан, спрашивать снова не надо');
  a.ui.busy = false;
  ph.time.tick(500);
  await settle();
  await fair(a, server, DEEDS[0].d, 'после броска');
  assert.equal(server.s.calls.length, 1);
});

test('второе такое же нажатие, пока первое ждёт, не принимается; другое — встаёт в очередь', async () => {
  const server = fake();
  server.s.off = true;
  const ph = phone(starter(), server.rpc);
  const a = await open(ph);
  assert.equal(await /** @type {any} */ (DEEDS[0].go(a)).done, 'wait');
  assert.match(/** @type {any} */ (DEEDS[0].go(a)).no.n, /ждёт связи/);
  assert.equal(DEEDS[2].go(a).no, undefined);
  assert.equal(a.post.waiting().length, 2);
  server.s.off = false;
  await a.post.wake();
  assert.deepEqual([gp(a.hero()), count(a.hero(), 'dagger')], [380, 3]);
});

test('место на телефоне кончилось: действие не начинается, сервер о нём не знает; без шагов отмены очередь цела', async () => {
  const server = fake();
  const kv = starter();
  const ph = phone(kv, server.rpc);
  const a = await open(ph);
  const set = kv.setItem;
  kv.setItem = () => { throw new Error('QuotaExceededError'); };
  assert.match(/** @type {any} */ (DEEDS[1].go(a)).no.n, /кончилось место/);
  assert.equal(gp(a.hero()), 340);
  assert.equal(server.s.calls.length, 0);
  assert.deepEqual(a.s.status().phone, true);
  kv.setItem = set;
  // очередь важнее прошлых шагов
  const box = { wait: [/** @type {any} */ ({ op: 'x', kind: 'only', ch: {}, key: 'k', n: 'n', at: 1 })], led: [], num: 1 };
  const small = memKV({ full: 9000 });
  assert.deepEqual(writeLocal(small, ME, { hero: heroB(), past: Array(9).fill(heroB()), rev: 1, dirty: true, at: 1, box, num: 1, nums: Array(9).fill(0) }), { ok: true, trimmed: true });
  assert.deepEqual([readLocal(small, ME)?.box, readLocal(small, ME)?.nums, readLocal(small, ME)?.past], [box, [], []]);
});

test('герой пришёл новее с другого устройства: очередь этого телефона остаётся и доходит', async () => {
  const server = fake();
  server.s.off = true;
  const cloud = memCloud();
  cloud.rows.set(ME, { rev: 1, data: heroB() });
  const kv = memKV();
  writeLocal(kv, ME, { hero: heroB(), past: [], rev: 1, dirty: false, at: 1 });
  const ph = phone(kv, server.rpc);
  const a = await open(ph, cloud.api);
  await /** @type {any} */ (DEEDS[0].go(a)).done;
  a.s.close();
  a.post.stop();
  const newer = heroB();
  newer.bag.money.gp = 200;
  cloud.rows.set(ME, { rev: 2, data: newer });
  server.s.off = false;
  const b = await open(phone(kv, server.rpc, ph.time), cloud.api);
  await b.s.ready;
  await calm(ph, 2);
  assert.equal(gp(b.hero()), 240);
  assert.equal((await server.look()).gp, 60);
});

test('старый сервер без номеров (404): действие ждёт и доходит, когда сервер обновят; 400 — отказ', async () => {
  const server = fake();
  let old = true;
  const ph = phone(starter(), async (/** @type {string} */ fn, /** @type {any} */ body) => (old ? { ok: false, why: 'сервер ответил 404', status: 404, firm: true } : server.rpc(fn, body)));
  const a = await open(ph);
  assert.equal(await /** @type {any} */ (DEEDS[1].go(a)).done, 'wait');
  old = false;
  await calm(ph, 1);
  await fair(a, server, DEEDS[1].d, 'после обновления сервера');
  const c = await open(phone(starter(), async () => ({ ok: false, why: 'сервер ответил 400', status: 400, firm: true })));
  assert.equal(await /** @type {any} */ (DEEDS[1].go(c)).done, 'no');
  assert.equal(gp(c.hero()), 340);
});

test('действие старше 29 дней не шлём: сервер номера уже не помнит', async () => {
  const server = fake();
  server.s.off = true;
  const ph = phone(starter(), server.rpc);
  const a = await open(ph);
  await /** @type {any} */ (DEEDS[1].go(a)).done;
  a.post.rest();
  ph.time.tick(OLD_MS + 1);
  server.s.off = false;
  await a.post.wake();
  assert.equal(gp(a.hero()), 340, 'вернулось герою');
  assert.equal(a.post.said()?.no, 'old');
});

test('перекладываний много: список не растёт без конца, отмена всё равно верная', async () => {
  const server = fake();
  const ph = phone(starter(), server.rpc);
  const a = await open(ph);
  a.step({ t: 'hp.damage', n: 1 });
  for (let i = 0; i < 70; i++) await /** @type {any} */ (a.post.give({ key: 'money:gp', n: '1', ch: { party: CODE, money: { gp: 1 } }, lose: { m: { gp: -1 } }, back: { m: { gp: 1 } } })).done;
  assert.equal(a.s.box().led.length, 70, 'шагу назад нужны все');
  assert.equal(a.step({ t: 'undo' }), null);
  assert.equal(gp(a.hero()), 270);
  await /** @type {any} */ (DEEDS[0].go(a)).done;
  assert.ok(a.s.box().led.length <= 51);
});

test('запись прежнего вида читается; без партии в записи ничего не прибавилось', async () => {
  const kv = memKV();
  kv.setItem('app-hero:' + ME, JSON.stringify({ hero: heroB(), past: [heroB()], rev: 3, dirty: false, at: 5 }));
  assert.deepEqual(readLocal(kv, ME), { hero: heroB(), past: [heroB()], rev: 3, dirty: false, at: 5 });
  const a = await open(phone(kv, fake().rpc));
  a.step({ t: 'hp.damage', n: 1 });
  assert.deepEqual(Object.keys(JSON.parse(/** @type {string} */ (kv.getItem('app-hero:' + ME)))), ['w', 'hero', 'past', 'rev', 'dirty', 'at', 'own', 'steps']);
});

// ── то же на настоящем Postgres ──
/** @type {Awaited<ReturnType<typeof startPg>>} */ let pg;
before(async () => { if (!noPg) pg = await startPg(); });
after(async () => { await pg?.stop(); });

test('настоящий Postgres: связь рвётся дважды подряд, всё выполнено ровно один раз', { skip: noPg }, async () => {
  const b = await pg.base();
  await b.run(serverSql());
  await b.rpc('app_hero_save', { p_id: ME, p_data: heroB(), p_base: 0 });
  await b.run(`insert into app_parties(code) values ('${CODE}'); insert into app_party_members(hero_id, code) values ('${ME}', '${CODE}')`);
  const server = { look: async () => { const [p] = await b.rows('select money, stock from app_parties'); return { gp: p.money.gp || 0, daggers: p.stock.find((/** @type {any} */ x) => x.k === 'dagger')?.n || 0 }; } };
  for (const x of DEEDS) for (const plan of [['ok'], ['after'], ['before', 'after'], ['after', 'after'], ['5xx', 'after']]) {
    await b.run(`update app_parties set money = '{"gp": 100}', stock = '[{"k":"dagger","id":"dagger","name":"Кинжал","n":3}]'`);
    let calls = 0;
    const line = flaky(b.rpc, plan);
    const ph = phone(starter(), async (/** @type {string} */ fn, /** @type {any} */ body) => { const r = await line(fn, body); calls++; return r; });
    const a = await open(ph);
    x.go(a);
    for (let i = 1; i <= plan.length + (plan.at(-1) === 'ok' ? 0 : 1); i++) {
      while (calls < i) await new Promise((r) => setTimeout(r, 2));
      for (let k = 0; k < 4; k++) await settle();
      ph.time.tick(5 * 60_000);
    }
    await fair(a, server, x.d, `${x.n}, ${plan}`);
  }
});

test('сохранения героя и очередь не мешают друг другу: сервер молчит 40 минут, потом всё уходит само', async () => {
  const server = fake();
  server.s.off = true;
  const cloud = memCloud();
  cloud.rows.set(ME, { rev: 1, data: heroB() });
  const kv = memKV();
  writeLocal(kv, ME, { hero: heroB(), past: [], rev: 1, dirty: false, at: 1 });
  const ph = phone(kv, server.rpc);
  const a = await open(ph, cloud.api);
  await a.s.ready;
  cloud.st.online = false;
  DEEDS[1].go(a);
  ph.time.tick(PUSH_MS);
  for (let i = 0; i < 40; i++) { await settle(); await settle(); ph.time.tick(60_000); }
  assert.equal(a.s.status().server, 'waiting');
  cloud.st.online = true;
  server.s.off = false;
  for (let i = 0; i < 6; i++) { await settle(); await settle(); ph.time.tick(60_000); }
  await settle();
  assert.equal(a.s.status().server, 'same');
  assert.equal(gp(cloud.rows.get(ME)?.data), 300);
  assert.equal((await server.look()).gp, 140);
});
