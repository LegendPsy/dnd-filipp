// Удалённые герои (находка СД-11, решение 2026-12-27): 30 дней можно вернуть, потом стираются; без сети удаление ждёт связи, и
// последний шаг не теряется; чужой герой у хозяина цел (СД-2). Сервер и память телефона подделаны.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { play } from '../../engine/core/journal.js';
import { paperRules } from '../format/paper/rules.js';
import { paperHeroes } from '../format/paper/heroes.js';
import { createHero, openHero, PUSH_MS } from '../../engine/store/session.js';
import { readLocal, writeLocal, listLocal, setKept, KEY } from '../../engine/store/local.js';
import { listGone, dropHero, backHero, sendGone, daysLeft, goesFromServer, isGone } from '../../engine/store/gone.js';
import { memKV, memCloud, manualTime, settle } from './fakes.js';

const DAY = 86_400_000;
const rules = makeRules(paperRules());
const device = (/** @type {any} */ cloud, time = manualTime(), kv = memKV()) => ({ kv, tab: memKV(), cloud: cloud.api, now: time.now, setTimer: time.setTimer, clearTimer: time.clearTimer, time });
const hit = (/** @type {any} */ s, /** @type {number} */ n) => s.commit(play(s.journal, { t: 'hp.damage', n }, rules).journal);
const hp = (/** @type {any} */ s) => s.journal.hero.state.hp.cur;
/** Созданный герой, сервер его уже знает. */
async function made(cloud = memCloud()) {
  const d = device(cloud);
  const s = /** @type {any} */ (createHero(paperHeroes().A, d));
  await s.ready;
  return { cloud, d, s, id: s.id };
}

test('свой герой: удалён отсюда и с сервера, 30 дней возвращается целиком, на 31-й его в списке нет', async () => {
  const { cloud, d, s, id } = await made();
  hit(s, 3);
  await s.flush();
  s.close();
  assert.equal(goesFromServer(d.kv, id), true);
  dropHero(id, d, { line: '1 уровень · Воин', cls: 'fighter' });
  assert.deepEqual(listLocal(d.kv), []);
  assert.equal(readLocal(d.kv, id), null);
  assert.equal(isGone(d.kv, id), true);
  await sendGone(d);
  assert.equal(cloud.rows.has(id), false);
  assert.equal(d.kv.getItem(KEY.goneHero(id)), null, 'на сервере всё есть, копия места не занимает');
  const [x] = listGone(d);
  assert.deepEqual([x.name, x.line, x.sent, daysLeft(x, d.now())], ['Искра', '1 уровень · Воин', true, 30]);
  d.time.tick(29.5 * DAY);
  assert.equal(daysLeft(listGone(d)[0], d.now()), 1);
  assert.deepEqual(await backHero(id, d), { ok: true });
  assert.deepEqual(listGone(d), []);
  assert.equal(cloud.rows.has(id), true);
  const t = /** @type {any} */ (await openHero(id, d));
  assert.equal(hp(t), 8);
  assert.equal(goesFromServer(d.kv, id), true, 'и снова свой');
  t.close();
  dropHero(id, d);
  await sendGone(d);
  d.time.tick(30 * DAY);
  assert.deepEqual(listGone(d), []);
  assert.equal(d.kv.getItem(KEY.gone), '[]');
});

test('без связи: удаление и последние шаги ждут, вернуть можно сразу; связь появилась — сервер узнал всё', async () => {
  const { cloud, d, s, id } = await made();
  cloud.st.online = false;
  hit(s, 4);
  s.close();
  dropHero(id, d);
  await sendGone(d);
  assert.equal(listGone(d)[0].sent, false);
  assert.equal(cloud.rows.has(id), true);
  // вернули без связи
  assert.deepEqual(await backHero(id, d), { ok: true });
  const t = /** @type {any} */ (await openHero(id, d));
  assert.equal(hp(t), 7, 'последний шаг цел');
  t.close();
  // удалили снова, связь появилась
  dropHero(id, d);
  cloud.st.online = true;
  await sendGone(d);
  assert.equal(listGone(d)[0].sent, true);
  assert.equal(cloud.rows.has(id), false);
  assert.equal(cloud.gone.get(id)?.data.state.hp.cur, 7, 'и сервер хранит последний шаг');
  const calls = cloud.st.calls;
  await sendGone(d);
  assert.equal(cloud.st.calls, calls, 'второй раз не беспокоим');
  assert.deepEqual(await backHero(id, d), { ok: true });
  assert.equal(readLocal(d.kv, id)?.hero.state.hp.cur, 7);
});

test('герой, которого сервер ещё не видел: сначала уходит туда, потом удаляется; вернуть можно', async () => {
  const cloud = memCloud();
  cloud.st.online = false;
  const { d, s, id } = await made(cloud);
  s.close();
  dropHero(id, d);
  cloud.st.online = true;
  await sendGone(d);
  assert.deepEqual([cloud.rows.has(id), cloud.gone.has(id)], [false, true]);
  assert.deepEqual(await backHero(id, d), { ok: true });
});

test('вернули, пока сервер ещё отвечал об удалении: герой здесь, и при открытии он снова на сервере', async () => {
  const { cloud, d, s, id } = await made();
  s.close();
  dropHero(id, d);
  cloud.hold();
  const sent = sendGone(d);
  await settle();
  assert.deepEqual(await backHero(id, d), { ok: true });
  cloud.release();
  await sent;
  assert.deepEqual(listGone(d), []);
  const t = /** @type {any} */ (await openHero(id, d));
  await t.ready;
  assert.equal(cloud.rows.has(id), true);
});

test('СД-2: чужого героя, которого только смотрели, крестик убирает лишь отсюда; у хозяина он цел, вернуть можно', async () => {
  const { cloud, s, id } = await made();
  const b = device(cloud);
  const t = /** @type {any} */ (await openHero(id, b));
  t.choose('view');
  hit(t, 1);
  t.close();
  b.kv.setItem(KEY.grow(id), '{}');
  setKept(b.kv, id);
  assert.equal(goesFromServer(b.kv, id), false);
  const calls = cloud.st.calls;
  dropHero(id, b);
  await sendGone(b);
  assert.equal(cloud.st.calls, calls, 'сервер об этом не узнаёт');
  for (const k of [...b.kv.m.keys(), ...b.tab.m.keys()]) assert.ok(!k.includes(id), `остался ключ ${k}`);
  hit(s, 2);
  await s.flush();
  assert.equal(s.status().server, 'same');
  assert.deepEqual(await backHero(id, b), { ok: true });
  assert.equal(hp(await openHero(id, b)), 9);
  // снова убрали, а потом открыли по ссылке: в удалённых его больше нет
  dropHero(id, b);
  assert.equal(isGone(b.kv, id), false, 'ссылка на чужого открывается');
  assert.ok(await openHero(id, b));
  assert.deepEqual(listGone(b), []);
});

test('запись прежней версии (своя или нет, не сказано): по шагам отмены видно, что играли; не видно — не трогаем сервер', async () => {
  const { d, s, id } = await made();
  s.close();
  const rec = /** @type {any} */ (readLocal(d.kv, id)), { own, ...old } = rec;
  d.kv.removeItem('app-play:' + id);
  const as = (/** @type {any} */ more) => { writeLocal(d.kv, id, { ...old, ...more }); return goesFromServer(d.kv, id); };
  assert.equal(as({}), false);
  assert.equal(as({ past: [old.hero] }), true);
  assert.equal(as({ rev: 0 }), true, 'сервер его не видел: значит, создан здесь');
  assert.equal(as({ own: true }), true);
});

test('удалённый на другом устройстве: просто открыли — на сервер не вернулся, сыграли — вернулся', async () => {
  const { cloud, d, s, id } = await made();
  const b = device(cloud);
  const t0 = /** @type {any} */ (await openHero(id, b));
  t0.close();
  s.close();
  dropHero(id, d);
  await sendGone(d);
  const t = /** @type {any} */ (await openHero(id, b));
  await t.ready;
  b.time.tick(PUSH_MS * 2);
  await settle();
  assert.equal(cloud.rows.has(id), false);
  t.choose('view');
  await t.flush();
  assert.equal(cloud.rows.has(id), false);
  t.choose('play');
  await t.flush();
  assert.equal(cloud.rows.has(id), true);
  assert.equal(cloud.history.filter((h) => h.why === 'conflict').length, 0, 'это тот же герой, спора нет');
  // а у первого он по-прежнему в удалённых и возвращается
  assert.deepEqual(await backHero(id, d), { ok: true });
});

test('срок на сервере вышел, сервер прежний, места нет: понятно, что случилось, и строка остаётся', async () => {
  const { cloud, d, s, id } = await made();
  s.close();
  dropHero(id, d);
  await sendGone(d);
  const back = cloud.api.back;
  cloud.api.back = async () => ({ ok: false, why: 'сервер ответил 404', status: 404, firm: true });
  assert.deepEqual(await backHero(id, d), { ok: false, why: 'old' });
  cloud.api.back = back;
  const put = d.kv.setItem;
  d.kv.setItem = () => { throw new Error('QuotaExceededError'); };
  assert.deepEqual(await backHero(id, d), { ok: false, why: 'room' });
  d.kv.setItem = put;
  cloud.rows.delete(id);
  cloud.gone.delete(id);
  assert.deepEqual(await backHero(id, d), { ok: false, why: 'gone' });
  assert.equal(listGone(d).length, 1);
});

test('место кончилось: копии удалённых уступают живым героям, и пропавший без следа в списке не висит', async () => {
  const cloud = memCloud();
  cloud.st.online = false;
  const { d, s, id } = await made(cloud);
  s.close();
  dropHero(id, d);
  const used = [...d.kv.m].reduce((a, [k, v]) => a + k.length + v.length, 0);
  const kv = memKV({ full: used + 600 });
  for (const [k, v] of d.kv.m) kv.setItem(k, v);
  const t = createHero(paperHeroes().A, { ...d, kv });
  assert.ok(t, 'новый герой записан');
  assert.equal(kv.getItem(KEY.goneHero(id)), null);
  assert.deepEqual(listGone({ ...d, kv }), []);
});

test('действие с казной ждёт связи: копия остаётся на телефоне и вернёт его вместе с героем', async () => {
  const { cloud, d, s, id } = await made();
  const box = /** @type {any} */ ({ num: 1, wait: [{ op: 'x' }], led: [] });
  s.commit(s.journal, box);
  s.close();
  dropHero(id, d);
  await sendGone(d);
  assert.equal(cloud.rows.has(id), false);
  assert.deepEqual(await backHero(id, d), { ok: true });
  assert.deepEqual(readLocal(d.kv, id)?.box?.wait, box.wait);
});
