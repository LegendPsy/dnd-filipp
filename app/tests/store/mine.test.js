// Герои аккаунта на двух устройствах: созданный виден везде, удалённый уходит отовсюду, вернуть можно с любого, несохранённое не
// теряется. Сервер — память (fakes.js), его ответы сверены с настоящими функциями в tests/sql/account.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHero, openHero, PUSH_MS } from '../../engine/store/session.js';
import { dropHero, listGone, backHero, sendGone, isGone } from '../../engine/store/gone.js';
import { leaveMine, notHere, quitMine, syncMine } from '../../engine/store/mine.js';
import { me } from '../../engine/store/account.js';
import { KEY, listLocal, mineList, readLocal } from '../../engine/store/local.js';
import { makeRules } from '../../engine/format/check.js';
import { play } from '../../engine/core/journal.js';
import { paperRules } from '../format/paper/rules.js';
import { paperHeroes } from '../format/paper/heroes.js';
import { memKV, memCloud, manualTime, settle } from './fakes.js';

globalThis.fetch = /** @type {any} */ (async () => { throw new TypeError('проверка в сеть не ходит'); });

const rules = makeRules(paperRules());
const WHO = { id: 'u1', name: 'Игрок', mail: 'geroy@example.com', access: 'a', refresh: 'r', until: 9e15 };
/** Устройство: вошли, если не сказано иначе. */
function device(/** @type {any} */ cloud, on = true, kv = memKV()) {
  const time = manualTime();
  if (on) kv.setItem('app-account', JSON.stringify(WHO));
  return { kv, tab: memKV(), cloud: cloud.api, now: time.now, setTimer: time.setTimer, clearTimer: time.clearTimer, time, words: (/** @type {string[]} */ cls) => ({ line: cls.length + ' уровень', cls: cls[0] }) };
}
const hit = (/** @type {any} */ s, /** @type {number} */ n) => s.commit(play(s.journal, { t: 'hp.damage', n }, rules).journal);
const hp = (/** @type {any} */ s) => s.journal.hero.state.hp.cur;
const hpOf = (/** @type {any} */ d, /** @type {string} */ id) => readLocal(d.kv, id)?.hero.state.hp.cur;
const ids = (/** @type {any} */ d) => listLocal(d.kv).map((x) => x.id);
const make = (/** @type {any} */ d) => /** @type {any} */ (createHero(paperHeroes().A, d));
/** Телефон с героем и компьютер, где он уже скачан. */
async function pair() {
  const cloud = memCloud({ account: true }), a = device(cloud), b = device(cloud), s = make(a);
  await s.ready;
  s.close();
  await syncMine(a);
  await syncMine(b);
  return { cloud, a, b, id: s.id };
}

test('вошли на втором устройстве: герои там сами, со всем, что с ними было; лишний раз экран не перерисовывается', async () => {
  const cloud = memCloud({ account: true }), a = device(cloud, false), s = make(a);
  cloud.st.online = false;
  hit(s, 3); // сыграли без связи и без входа
  s.close();
  await settle();
  cloud.st.online = true;
  a.kv.setItem('app-account', JSON.stringify(WHO));
  assert.deepEqual(await syncMine(a), { ok: true, changed: true });
  assert.equal(readLocal(a.kv, s.id)?.dirty, false, 'несохранённое дослали');
  const b = device(cloud);
  assert.deepEqual(await syncMine(b), { ok: true, changed: true });
  assert.deepEqual(ids(b), [s.id]);
  assert.equal(hpOf(b, s.id), 8);
  assert.deepEqual(await syncMine(b), { ok: true, changed: false });
  cloud.st.online = false;
  const t = await openHero(s.id, b);
  assert.equal(hp(t), 8, 'и без интернета открывается');
});

test('сыграли на одном: на другом список и герой свежие; там, где есть свои шаги, их не затирают', async () => {
  const { cloud, a, b, id } = await pair();
  const s = /** @type {any} */ (await openHero(id, a));
  s.choose('play');
  hit(s, 4);
  await s.flush();
  s.close();
  await syncMine(b);
  assert.equal(hpOf(b, id), 7);
  // оба играли, у второго связи не было: правило прежнее, ничего не пропадает
  const t = /** @type {any} */ (await openHero(id, b));
  await t.ready;
  t.choose('play');
  cloud.st.online = false;
  hit(t, 1);
  t.close();
  cloud.st.online = true;
  await syncMine(b);
  assert.equal(cloud.rows.get(id)?.data.state.hp.cur, 6);
});

test('удалили на телефоне: на компьютере его тоже нет, он в «Удалённых»; вернули на компьютере — снова везде', async () => {
  const { cloud, a, b, id } = await pair();
  dropHero(id, a);
  await syncMine(a);
  assert.deepEqual(await syncMine(b), { ok: true, changed: true });
  assert.deepEqual(ids(b), []);
  assert.deepEqual(listGone(b).map((x) => [x.name, x.sent, x.own]), [['Искра', true, true]]);
  assert.equal(b.kv.getItem(KEY.goneHero(id)), null, 'на сервере всё есть');
  assert.deepEqual(await syncMine(b), { ok: true, changed: false });
  // новое устройство видит удалённого в том же списке
  const c = device(cloud);
  await syncMine(c);
  assert.deepEqual([ids(c), listGone(c).length], [[], 1]);
  assert.deepEqual(await backHero(id, b), { ok: true });
  assert.deepEqual(await syncMine(a), { ok: true, changed: true });
  assert.deepEqual([ids(a), listGone(a)], [[id], []]);
});

test('сервер молчит или героя не знает: копия на устройстве цела', async () => {
  const { cloud, a, id } = await pair();
  cloud.st.online = false;
  assert.deepEqual(await syncMine(a), { ok: false, why: 'net' });
  assert.deepEqual(ids(a), [id]);
  cloud.st.online = true;
  cloud.rows.clear(); // сервер вернули из копии, где героя ещё не было
  await syncMine(a);
  assert.deepEqual(ids(a), [id]);
});

test('на компьютере остались шаги, а героя удалили на телефоне: шаги дошли в удалённого, вернули — они в нём', async () => {
  const { cloud, a, b, id } = await pair();
  const t = /** @type {any} */ (await openHero(id, b));
  await t.ready;
  t.choose('play');
  cloud.st.online = false;
  hit(t, 5);
  t.close();
  cloud.st.online = true;
  dropHero(id, a);
  await syncMine(a);
  await syncMine(b);
  assert.equal(cloud.rows.has(id), false, 'сам не ожил');
  assert.deepEqual(ids(b), []);
  assert.deepEqual(await backHero(id, a), { ok: true });
  assert.equal(hpOf(a, id), 6);
});

test('месяц без сети, на сервере герой уже стёрт: уходит в «Удалённые» с копией, вернуть можно целиком', async () => {
  const { cloud, b, id } = await pair();
  cloud.rows.delete(id);
  cloud.over.add(id);
  await syncMine(b);
  assert.deepEqual(ids(b), []);
  assert.equal(listGone(b).length, 1);
  assert.deepEqual(await backHero(id, b), { ok: true });
  await settle();
  await syncMine(b);
  assert.deepEqual([ids(b), cloud.rows.has(id)], [[id], true]);
});

test('вернули без связи: сервер узнаёт об этом при первой сверке, герой снова не пропадает', async () => {
  const { cloud, a, id } = await pair();
  const s = /** @type {any} */ (await openHero(id, a));
  await s.ready;
  s.choose('play');
  cloud.st.online = false;
  hit(s, 2);
  s.close();
  dropHero(id, a);
  cloud.st.online = true;
  await sendGone(a);
  a.kv.setItem(KEY.goneHero(id), JSON.stringify({ hero: cloud.gone.get(id)?.data, rev: 2, dirty: false, past: [] })); // копия осталась
  cloud.st.online = false;
  assert.deepEqual(await backHero(id, a), { ok: true });
  assert.equal(readLocal(a.kv, id)?.back, true);
  cloud.st.online = true;
  await syncMine(a);
  assert.deepEqual([ids(a), cloud.rows.has(id), readLocal(a.kv, id)?.back], [[id], true, undefined]);
});

test('открыт лист, героя удалили на другом устройстве: спросили один раз; вернули — играем дальше; нет — здесь его нет', async () => {
  const { cloud, a, b, id } = await pair();
  let asked = 0;
  const t = /** @type {any} */ (await openHero(id, { ...b, onGone: () => { asked++; } }));
  await t.ready;
  t.choose('play');
  dropHero(id, a);
  await syncMine(a);
  hit(t, 1);
  b.time.tick(PUSH_MS);
  await settle();
  hit(t, 1);
  await t.flush();
  assert.deepEqual([asked, t.gone, cloud.rows.has(id)], [1, true, false]);
  assert.equal(await t.back(), true);
  assert.deepEqual([t.gone, cloud.rows.get(id)?.data.state.hp.cur], [false, 9]);
  hit(t, 1);
  await t.flush();
  assert.equal(cloud.rows.get(id)?.data.state.hp.cur, 8);
});

test('герой другого аккаунта: остаётся на устройстве отдельно, на сервер от вас не уходит, крестик его там не удалит', async () => {
  const { cloud, a } = await pair(), id = 'f'.repeat(32), w = device(cloud, false);
  cloud.rows.set(id, { rev: 3, data: paperHeroes().A });
  (await openHero(id, w))?.close();
  const rec = w.kv.getItem(KEY.hero(id));
  a.kv.setItem(KEY.hero(id), rec || '');
  a.kv.setItem(KEY.list, JSON.stringify([...listLocal(a.kv), { id, name: 'Чужой', at: 1 }]));
  cloud.foreign.add(id);
  cloud.rows.delete(id);
  await syncMine(a);
  assert.deepEqual(mineList(a.kv).other, [id]);
  assert.ok(ids(a).includes(id));
  dropHero(id, a);
  await sendGone(a);
  assert.equal(listGone(a).find((x) => x.id === id)?.own, false);
});

test('выход: всё дослано, герои ушли с устройства и вернулись со входом; без связи с несохранённым выйти нельзя', async () => {
  const { cloud, a, id } = await pair();
  const s = /** @type {any} */ (await openHero(id, a));
  await s.ready;
  s.choose('play');
  cloud.st.online = false;
  hit(s, 2);
  s.close();
  assert.deepEqual(await leaveMine(a), { ok: false, why: 'net' });
  assert.deepEqual([ids(a), !!me(a.kv)], [[id], true]);
  cloud.st.online = true;
  assert.deepEqual(await leaveMine(a), { ok: true });
  assert.deepEqual([ids(a), me(a.kv), a.kv.getItem(KEY.mine)], [[], null, null]);
  assert.equal(cloud.rows.get(id)?.data.state.hp.cur, 9);
  a.kv.setItem('app-account', JSON.stringify(WHO));
  await syncMine(a);
  assert.deepEqual([ids(a), hpOf(a, id)], [[id], 9]);
});

test('дела с партией, которые ждут связи, при выходе не бросаем', async () => {
  const { a, id } = await pair();
  const rec = /** @type {any} */ (readLocal(a.kv, id));
  a.kv.setItem(KEY.hero(id), JSON.stringify({ ...rec, box: { wait: [{}], led: [] } }));
  assert.deepEqual(await leaveMine(a), { ok: false, why: 'stuck', names: ['Искра'] });
  assert.deepEqual(ids(a), [id]);
});

test('аккаунт удалён: герои ушли с этого устройства, на сервере их можно вернуть; несозданный здесь тестовый герой цел', async () => {
  const { cloud, a, id } = await pair(), g = make(a);
  await g.ready;
  g.close();
  cloud.rows.delete(g.id);
  assert.deepEqual(await quitMine({ ...a, guest: (x) => x === g.id }), { ok: true });
  assert.deepEqual([ids(a), me(a.kv), cloud.gone.has(id)], [[g.id], null, true]);
});

test('места на устройстве не хватило: герой виден в списке аккаунта и открывается с сервера', async () => {
  const { cloud, id } = await pair(), c = device(cloud, true, memKV({ full: 900 }));
  await syncMine(c);
  assert.deepEqual(ids(c), []);
  assert.deepEqual(notHere(c.kv).map((x) => [x.id, x.n]), [[id, 'Искра']]);
  assert.equal(isGone(c.kv, id), false);
});
