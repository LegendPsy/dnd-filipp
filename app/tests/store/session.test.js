// Сохранение героев приложения (D4): телефон главный, копия на сервере, режим «Играю / Смотрю»,
// отмена переживает перезагрузку, перенос ссылкой, без сети ничего не ломается.
// Сервер и хранилища подделаны (tests/store/fakes.js): проверки никогда не пишут в настоящую базу.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { play } from '../../engine/core/journal.js';
import { paperRules } from '../format/paper/rules.js';
import { paperHeroes } from '../format/paper/heroes.js';
import { createHero as newHero, openHero, deleteHero, bindPage, PUSH_MS, PLAY_MS, MODE_KEY } from '../../engine/store/session.js';
import { readLocal, writeLocal, listLocal, putRoom, setKept, KEY } from '../../engine/store/local.js';
import { upgrade, FMT } from '../../engine/store/migrate.js';
import { makeLive } from '../../engine/store/live.js';
import { fakeSockets } from '../../stand/sheet/fake-socket.js';
import { memKV, memCloud, manualTime, settle } from './fakes.js';

const rules = makeRules(paperRules());
/** Создать героя там, где место есть. @type {(h: any, d: any) => import('../../engine/store/session.js').Session} */
const createHero = (h, d) => {
  const s = newHero(h, d);
  assert.ok(s, 'герой записан');
  return s;
};
const heroA = () => paperHeroes().A;

/** Устройство: свой телефон и вкладка, общий сервер. */
function device(cloud, time = manualTime(), kv = memKV()) {
  return { kv, tab: memKV(), cloud: cloud?.api ?? null, now: time.now, setTimer: time.setTimer, clearTimer: time.clearTimer, time };
}
/** Шаг игры: ранили на n. */
const hit = (s, n) => {
  const r = play(s.journal, { t: 'hp.damage', n }, rules);
  assert.equal(r.no, undefined, JSON.stringify(r.no));
  s.commit(r.journal);
};
const hp = (s) => s.journal.hero.state.hp.cur;

test('новый герой: код из 32 знаков, сразу на телефоне и копией на сервере, режим «Играю»', async () => {
  const cloud = memCloud();
  const d = device(cloud);
  const s = createHero(heroA(), d);
  assert.match(s.id, /^[0-9a-f]{32}$/);
  assert.equal(s.journal.hero.id, s.id);
  assert.equal(s.mode, 'play');
  assert.ok(readLocal(d.kv, s.id));
  await s.ready;
  assert.equal(cloud.rows.get(s.id)?.rev, 1);
  assert.deepEqual(s.status(), { phone: true, server: 'same' });
  assert.deepEqual(listLocal(d.kv).map((x) => x.name), ['Искра']);
});

test('шаг игры сразу на телефоне, на сервер через 2,5 с одним запросом', async () => {
  const cloud = memCloud();
  const d = device(cloud);
  const s = createHero(heroA(), d);
  await s.ready;
  hit(s, 2);
  hit(s, 3);
  assert.equal(readLocal(d.kv, s.id)?.hero.state.hp.cur, 6);
  assert.equal(s.status().server, 'waiting');
  const before = cloud.st.saves;
  d.time.tick(PUSH_MS - 1);
  await settle();
  assert.equal(cloud.st.saves, before);
  d.time.tick(1);
  await settle();
  assert.equal(cloud.st.saves, before + 1);
  assert.equal(cloud.rows.get(s.id)?.data.state.hp.cur, 6);
  assert.equal(s.status().server, 'same');
});

test('без сети: игра идёт, всё на телефоне; сеть появилась → копия ушла', async () => {
  const cloud = memCloud();
  const d = device(cloud);
  const s = createHero(heroA(), d);
  await s.ready;
  cloud.st.online = false;
  hit(s, 4);
  d.time.tick(PUSH_MS);
  await settle();
  assert.equal(hp(s), 7);
  assert.equal(readLocal(d.kv, s.id)?.dirty, true);
  assert.equal(s.status().server, 'waiting');
  cloud.st.online = true;
  await s.flush(); // так делает bindPage по событию online
  assert.equal(cloud.rows.get(s.id)?.data.state.hp.cur, 7);
  assert.equal(readLocal(d.kv, s.id)?.dirty, false);
});

test('совсем без сервера (null): всё работает только на телефоне', async () => {
  const d = device(null);
  const s = createHero(heroA(), d);
  hit(s, 1);
  await s.flush();
  assert.equal(readLocal(d.kv, s.id)?.hero.state.hp.cur, 10);
  assert.equal(s.status().server, 'none');
});

test('отмена переживает перезагрузку: прошлые шаги лежат на телефоне', async () => {
  const d = device(null);
  const s = createHero(heroA(), d);
  hit(s, 2);
  hit(s, 3);
  s.close();
  const again = await openHero(s.id, d);
  assert.ok(again);
  assert.equal(hp(again), 6);
  assert.equal(again.journal.past.length, 2);
  const u = play(again.journal, { t: 'undo' }, rules);
  again.commit(u.journal);
  assert.equal(hp(again), 9);
  const third = await openHero(s.id, d);
  assert.equal(third && hp(third), 9);
});

test('режим: без выбора нажатия живут только в памяти; «Играю» помнится 3 часа', async () => {
  const cloud = memCloud();
  const d = device(cloud);
  const s0 = createHero(heroA(), d);
  await s0.ready;
  s0.close();
  // через 3 часа после последнего шага игры: снова спрашиваем
  d.time.tick(PLAY_MS + 1);
  const s = await openHero(s0.id, { ...d, tab: memKV() });
  assert.ok(s);
  await s.ready;
  assert.equal(s.mode, null);
  hit(s, 5);
  assert.equal(hp(s), 6, 'на экране видно');
  assert.equal(readLocal(d.kv, s.id)?.hero.state.hp.cur, 11, 'телефон не тронут');
  d.time.tick(PUSH_MS);
  await settle();
  assert.equal(cloud.rows.get(s.id)?.data.state.hp.cur, 11, 'сервер не тронут');
  assert.equal(s.viewChanged, true);
  // «Играю на сессии»: лист игры возвращается на место
  s.choose('play');
  assert.equal(hp(s), 11);
  hit(s, 1);
  assert.equal(readLocal(d.kv, s.id)?.hero.state.hp.cur, 10);
  // в течение 3 часов в новой вкладке спрашивать не надо
  d.time.tick(PLAY_MS - 1000);
  const s2 = await openHero(s0.id, { ...d, tab: memKV() });
  assert.equal(s2?.mode, 'play');
});

test('режим: «Играю и оставляю то, что на экране» сохраняет изменения просмотра', async () => {
  const d = device(null);
  const s0 = createHero(heroA(), d);
  s0.choose('view');
  hit(s0, 3);
  assert.equal(readLocal(d.kv, s0.id)?.hero.state.hp.cur, 11);
  s0.choose('play', { keep: true });
  assert.equal(hp(s0), 8);
  assert.equal(readLocal(d.kv, s0.id)?.hero.state.hp.cur, 8);
  // выбор «Смотрю» стирает память об игре: новая вкладка снова спросит
  s0.choose('view');
  assert.equal(d.kv.getItem(MODE_KEY.play(s0.id)), null);
  const s1 = await openHero(s0.id, { ...d, tab: memKV() });
  assert.equal(s1?.mode, null);
});

test('перенос ссылкой: на новом телефоне героя нет → берём с сервера', async () => {
  const cloud = memCloud();
  const a = device(cloud);
  const s = createHero(heroA(), a);
  await s.ready;
  hit(s, 2);
  await s.flush();
  assert.equal(s.link('https://x/app/'), `https://x/app/?h=${s.id}`);
  const b = device(cloud);
  const t = await openHero(s.id, b);
  assert.ok(t);
  assert.equal(t.from, 'server');
  assert.equal(hp(t), 9);
  assert.equal(t.mode, null, 'на чужом устройстве сначала спрашиваем режим');
  assert.equal(readLocal(b.kv, s.id)?.hero.state.hp.cur, 9);
  // нет сети и нет героя на телефоне → null, экран скажет, что сделать
  cloud.st.online = false;
  assert.equal(await openHero(s.id, device(cloud)), null);
});

test('играли на другом устройстве: при открытии берём новее с сервера и сообщаем экрану', async () => {
  const cloud = memCloud();
  const a = device(cloud);
  const s = createHero(heroA(), a);
  await s.ready;
  s.close();
  const b = device(cloud);
  const t = await openHero(s.id, b);
  assert.ok(t);
  t.choose('play');
  hit(t, 5);
  await t.flush();
  let told = 0;
  const back = await openHero(s.id, { ...a, onChange: () => told++ });
  assert.ok(back);
  await back.ready;
  assert.equal(hp(back), 6);
  assert.equal(told, 1);
  assert.equal(readLocal(a.kv, s.id)?.rev, 2);
});

test('оба устройства играли без сети: телефон главный, запись сервера уходит в историю', async () => {
  const cloud = memCloud();
  const a = device(cloud);
  const s = createHero(heroA(), a);
  await s.ready;
  const b = device(cloud);
  const t = await openHero(s.id, b);
  assert.ok(t);
  t.choose('play');
  hit(t, 5);
  await t.flush(); // сервер: 6 хитов, rev 2
  cloud.st.online = false;
  hit(s, 1); // телефон A: 10 хитов, видел rev 1
  cloud.st.online = true;
  await s.flush();
  assert.equal(cloud.rows.get(s.id)?.data.state.hp.cur, 10);
  const lost = cloud.history.find((x) => x.why === 'conflict');
  assert.equal(lost?.data.state.hp.cur, 6, 'запись другого устройства не потерялась');
});

test('шаг во время ответа сервера тоже уходит, «ждёт сервера» не снимается раньше времени', async () => {
  const cloud = memCloud();
  const d = device(cloud);
  const s = createHero(heroA(), d);
  await s.ready;
  hit(s, 1);
  cloud.hold();
  const p = s.flush();
  await settle();
  hit(s, 1);
  cloud.release();
  await p;
  await settle();
  assert.equal(cloud.rows.get(s.id)?.data.state.hp.cur, 9);
  assert.equal(s.status().server, 'same');
});

test('телефон: испорченная запись → берём прошлую удачную; место кончилось → без шагов отмены', () => {
  const kv = memKV();
  const hero = heroA();
  writeLocal(kv, 'h1', { hero, past: [], rev: 0, dirty: false, at: 1 });
  writeLocal(kv, 'h1', { hero: { ...hero, state: { ...hero.state, hp: { cur: 5, temp: 0 } } }, past: [], rev: 0, dirty: false, at: 2 });
  kv.setItem(KEY.hero('h1'), '{сломано');
  const r = readLocal(kv, 'h1');
  assert.equal(r?.hero.state.hp.cur, 11);
  assert.equal(r?.dirty, true);

  const small = memKV({ full: 9000 });
  const big = Array.from({ length: 10 }, () => hero);
  const w = writeLocal(small, 'h2', { hero, past: big, rev: 0, dirty: true, at: 1 });
  assert.deepEqual(w, { ok: true, trimmed: true });
  assert.equal(readLocal(small, 'h2')?.past.length, 0);
  assert.equal(readLocal(small, 'h2')?.hero.who.name, 'Искра');
});

test('все ключи хранилища с приставкой app- (старые листы на том же адресе не задеты)', async () => {
  const cloud = memCloud();
  const d = device(cloud);
  const s = createHero(heroA(), d);
  await s.ready;
  s.choose('view');
  s.choose('play');
  hit(s, 1);
  for (const k of [...d.kv.m.keys(), ...d.tab.m.keys()]) assert.match(k, /^app-/);
});

test('формат: нынешний не трогаем, новее приложения — только смотреть', async () => {
  assert.deepEqual(upgrade(heroA()).changed, false);
  assert.equal(upgrade({ fmt: FMT + 1 }).newer, true);
  assert.ok(upgrade({}).bad);
  const d = device(null);
  const newer = { ...heroA(), fmt: FMT + 1 };
  writeLocal(d.kv, 'n1', { hero: newer, past: [], rev: 0, dirty: false, at: 1 });
  const s = await openHero('n1', d);
  assert.ok(s);
  assert.equal(s.readonly, true);
  s.choose('play');
  assert.equal(s.mode, 'view');
  hit(s, 1);
  assert.equal(readLocal(d.kv, 'n1')?.hero.fmt, FMT + 1, 'запись новее не перезаписана');
});

test('СД-2: крестик убирает героя только с этого устройства, на сервере и у хозяина он цел, вернуть можно по коду', async () => {
  const cloud = memCloud();
  const a = device(cloud), b = device(cloud);
  const s = createHero(heroA(), a);
  await s.ready;
  // друг открыл по ссылке, посмотрел и убрал у себя
  const t = await openHero(s.id, b);
  assert.ok(t);
  t.close();
  b.kv.setItem(KEY.grow(s.id), '{}'); // начатый новый уровень
  setKept(b.kv, s.id);
  const calls = cloud.st.calls;
  deleteHero(s.id, b);
  for (const k of [...b.kv.m.keys(), ...b.tab.m.keys()]) assert.ok(!k.includes(s.id), `остался ключ ${k}`);
  assert.deepEqual(listLocal(b.kv), []);
  b.time.tick(PUSH_MS * 2);
  await settle();
  assert.equal(cloud.st.calls, calls, 'сервер об этом не узнаёт');
  assert.equal(cloud.rows.get(s.id)?.rev, 1);
  hit(s, 2);
  await s.flush();
  assert.equal(s.status().server, 'same');
  const again = await openHero(s.id, b);
  assert.equal(again && hp(again), 9, 'по коду герой вернулся');
});

test('СД-1: портрет лежит в записи один раз, сколько бы шагов ни сыграли; отмена возвращает прежний портрет', async () => {
  const d = device(null);
  const hero = heroA(), face = 'data:image/png;base64,' + 'A'.repeat(370_000), old = 'data:image/png;base64,' + 'B'.repeat(50_000);
  const s = createHero({ ...hero, who: { ...hero.who, portrait: old } }, d);
  hit(s, 1);
  const r = play(s.journal, { t: 'who.set', portrait: face }, rules);
  assert.equal(r.no, undefined);
  s.commit(r.journal);
  for (let i = 0; i < 30; i++) {
    const h = play(s.journal, { t: i % 2 ? 'hp.damage' : 'hp.heal', n: 1 }, rules);
    if (!h.no) s.commit(h.journal);
  }
  const size = [...d.kv.m].reduce((n, [k, v]) => n + k.length + v.length, 0);
  assert.ok(size < 2 * face.length + 2 * old.length + 300_000, `занято ${size}`);
  const rec = readLocal(d.kv, s.id);
  assert.deepEqual(rec?.past, JSON.parse(JSON.stringify(s.journal.past)), 'прошлые шаги читаются как были');
  assert.equal(rec?.past.at(-1).who.portrait, face);
  assert.equal(rec?.past[0].who.portrait, old);
});

test('СД-1: место кончилось — его отдают другие герои (шаги отмены, запасные записи), сами герои целы', async () => {
  const kv = memKV({ full: 60_000 }), d = device(null, manualTime(), kv);
  const a = createHero(heroA(), d);
  for (let i = 0; i < 40; i++) {
    const r = play(a.journal, { t: i % 2 ? 'hp.heal' : 'hp.damage', n: 1 }, rules);
    if (!r.no) a.commit(r.journal);
  }
  const was = readLocal(kv, a.id);
  assert.ok(was && was.past.length > 10);
  a.close();
  const ids = [a.id];
  for (let i = 0; i < 30; i++) {
    const s = newHero(heroA(), d);
    if (!s) break;
    ids.push(s.id);
    s.close();
  }
  assert.ok(ids.length > 5, `уместилось ${ids.length}`);
  assert.deepEqual(new Set(listLocal(kv).map((x) => x.id)), new Set(ids), 'все записанные в списке');
  for (const id of ids) assert.equal(readLocal(kv, id)?.hero.who.name, 'Искра');
  assert.deepEqual(readLocal(kv, a.id)?.hero, was.hero);
  assert.equal(readLocal(kv, a.id)?.past.length, 0);
});

test('СД-1: новому герою места нет совсем — createHero отвечает null, следов нет ни на телефоне, ни на сервере', async () => {
  const cloud = memCloud(), kv = memKV({ full: 500 });
  assert.equal(newHero(heroA(), device(cloud, manualTime(), kv)), null);
  await settle();
  assert.deepEqual([...kv.m.keys()], []);
  assert.equal(cloud.st.calls, 0);
});

test('основная запись другого героя не читается: его запасную ради места не стираем', () => {
  const kv = memKV({ full: 20_000 });
  writeLocal(kv, 'h1', { hero: heroA(), past: [], rev: 0, dirty: false, at: 1 });
  writeLocal(kv, 'h1', { hero: heroA(), past: [], rev: 0, dirty: false, at: 2 });
  kv.setItem(KEY.hero('h1'), '{сломано');
  assert.equal(putRoom(kv, 'app-x', 'x'.repeat(30_000)), false);
  assert.equal(readLocal(kv, 'h1')?.hero.who.name, 'Искра');
});

test('СД-5: портрет, который сервер не взял, заменён лёгким: герой уходит сам, шагов отмены не прибавилось', async () => {
  const cloud = memCloud(), d = device(cloud);
  const save = cloud.api.save;
  cloud.api.save = async (id, h, base) => (h.who.portrait?.length > 500_000 ? { ok: false, why: 'сервер ответил 400', status: 400, firm: true } : save(id, h, base));
  const s = createHero({ ...heroA(), who: { ...heroA().who, portrait: 'x'.repeat(558_000) } }, d);
  await s.ready;
  assert.equal(s.status().server, 'refused');
  hit(s, 1);
  s.face('y'.repeat(100_000));
  assert.equal(s.journal.past.length, 1);
  assert.equal(s.journal.past[0].who.portrait.length, 100_000);
  assert.equal(readLocal(d.kv, s.id)?.hero.who.portrait.length, 100_000);
  d.time.tick(PUSH_MS);
  await settle();
  assert.equal(s.status().server, 'same');
  assert.equal(cloud.rows.get(s.id)?.data.who.portrait.length, 100_000);
});

test('сервер молчит 40 минут при живой сети, потом оживает: сохранение уходит само, без шага игрока', async () => {
  const cloud = memCloud();
  const d = device(cloud);
  const s = createHero(heroA(), d);
  await s.ready;
  cloud.st.online = false;
  hit(s, 4);
  const from = cloud.st.calls;
  /** @type {number[]} минуты, когда пробовали */
  const tries = [];
  for (let sec = 1; sec <= 40 * 60; sec++) {
    const n = cloud.st.calls;
    d.time.tick(1000);
    await settle();
    if (cloud.st.calls > n) tries.push(sec);
  }
  // 2,5 с после шага, потом через 5, 10, 20, 40 с и дальше раз в 5 минут
  assert.deepEqual(tries.slice(0, 7), [3, 8, 18, 38, 78, 378, 678]);
  assert.equal(cloud.st.calls - from, tries.length);
  assert.ok(tries.length < 14, `попыток ${tries.length}`);
  assert.equal(s.status().server, 'waiting');
  cloud.st.online = true;
  d.time.tick(5 * 60_000);
  await settle();
  assert.equal(cloud.rows.get(s.id)?.data.state.hp.cur, 7);
  assert.equal(s.status().server, 'same');
  assert.equal(d.time.pending(), 0, 'удача: больше не пробуем');
});

test('приложение свёрнуто: сервер не дёргаем; вернулись — сразу одна попытка; закрыли героя — тишина', async () => {
  const cloud = memCloud();
  const d = device(cloud);
  const s = createHero(heroA(), d);
  await s.ready;
  /** @type {Record<string, () => void>} */
  const on = {};
  const doc = { visibilityState: 'visible', addEventListener: (/** @type {string} */ k, /** @type {() => void} */ f) => { on[k] = f; }, removeEventListener: () => {} };
  const off = bindPage(s, /** @type {any} */ ({ document: doc, addEventListener: (/** @type {string} */ k, /** @type {() => void} */ f) => { on[k] = f; }, removeEventListener: () => {} }));
  cloud.st.online = false;
  hit(s, 4);
  d.time.tick(PUSH_MS);
  await settle();
  doc.visibilityState = 'hidden';
  on.visibilitychange();
  await settle();
  const n = cloud.st.calls;
  for (let i = 0; i < 60; i++) { d.time.tick(60_000); await settle(); }
  on.online(); // сеть мигнула, пока свёрнуто
  await settle();
  assert.equal(cloud.st.calls, n, 'час в кармане — ни одной попытки');
  cloud.st.online = true;
  doc.visibilityState = 'visible';
  on.visibilitychange();
  await settle();
  assert.equal(cloud.st.calls, n + 1);
  assert.equal(s.status().server, 'same');
  cloud.st.online = false;
  hit(s, 1);
  d.time.tick(PUSH_MS);
  await settle();
  s.close();
  off();
  assert.equal(d.time.pending(), 0);
});

test('сервер отказал насовсем (4xx): не долбим, статус «refused»; следующий шаг пробует снова', async () => {
  const cloud = memCloud();
  const d = device(cloud);
  const s = createHero(heroA(), d);
  await s.ready;
  const save = cloud.api.save;
  let asked = 0;
  cloud.api.save = async () => { asked++; return { ok: false, why: 'сервер ответил 400', status: 400, firm: true }; };
  hit(s, 1);
  for (let i = 0; i < 30; i++) { d.time.tick(60_000); await settle(); }
  assert.equal(asked, 1);
  assert.equal(s.status().server, 'refused');
  cloud.api.save = save;
  hit(s, 1);
  assert.equal(s.status().phone, true);
  d.time.tick(PUSH_MS);
  await settle();
  assert.equal(s.status().server, 'same');
});

test('предел сервера: слово в статусе, повтор сам; герой на телефоне цел, после записи слово уходит', async () => {
  const cloud = memCloud();
  const d = device(cloud);
  const s = createHero(heroA(), d);
  await s.ready;
  const save = cloud.api.save;
  let asked = 0;
  cloud.api.save = async () => { asked++; return { ok: false, why: 'сервер ответил 429', status: 429, firm: false, limit: 'many' }; };
  hit(s, 1);
  for (let i = 0; i < 3; i++) { d.time.tick(60_000); await settle(); }
  assert.ok(asked > 1);
  assert.deepEqual(s.status(), { phone: true, server: 'waiting', limit: 'many' });
  cloud.api.save = save;
  d.time.tick(5 * 60_000);
  await settle();
  assert.deepEqual(s.status(), { phone: true, server: 'same' });
});

test('открыли без сервера, а на телефоне ждёт несохранённое: пробуем сами', async () => {
  const cloud = memCloud();
  const d = device(cloud);
  const s0 = createHero(heroA(), d);
  await s0.ready;
  cloud.st.online = false;
  hit(s0, 2);
  s0.close();
  const s = await openHero(s0.id, d);
  assert.ok(s);
  await s.ready;
  cloud.st.online = true;
  d.time.tick(5000);
  await settle();
  assert.equal(cloud.rows.get(s.id)?.data.state.hp.cur, 9);
});

test('место на телефоне кончилось: status говорит, что последний шаг только в памяти', async () => {
  const d = device(null);
  const s = createHero(heroA(), d);
  const set = d.kv.setItem;
  d.kv.setItem = () => { throw new Error('QuotaExceededError'); };
  hit(s, 1);
  assert.equal(s.status().phone, false);
  d.kv.setItem = set;
  hit(s, 1);
  assert.equal(s.status().phone, true);
});

// ── второе устройство того же героя ──

const calmly = async () => { for (let i = 0; i < 12; i++) await settle(); };
/** Телефон и планшет с одним героем, оба открыты и слушают звонки. */
async function pair() {
  const cloud = memCloud(), time = manualTime(), net = fakeSockets({ rings: cloud.rings });
  const live4 = async (/** @type {number} */ ms) => { for (let t = 0; t < ms; t += 100) { time.tick(100); await calmly(); } };
  const make = () => {
    const st = { calm: true, shown: 0 };
    const live = makeLive({ Socket: net.Socket, setTimer: time.setTimer, clearTimer: time.clearTimer, now: time.now });
    const env = { ...device(cloud, time), live, calm: () => st.calm, onChange: () => { st.shown++; } };
    return { st, live, env };
  };
  const a = make(), b = make();
  const s = createHero(heroA(), a.env);
  await s.ready;
  const t = await openHero(s.id, b.env);
  assert.ok(t);
  t.choose('play');
  await live4(1000);
  cloud.st.calls = 0;
  return { cloud, time, net, live4, a: { ...a, s }, b: { ...b, s: t }, make };
}

test('второе устройство: сохранили на телефоне — планшет берёт новое сам; свой же звонок лишних вопросов не вызывает', async () => {
  const { cloud, live4, a, b } = await pair();
  hit(a.s, 4);
  await live4(PUSH_MS + 500);
  assert.deepEqual([hp(a.s), hp(b.s), b.st.shown, a.st.shown], [7, 7, 1, 0]);
  assert.equal(cloud.st.calls, 2, 'сохранить и забрать');
  assert.deepEqual([b.s.status().server, readLocal(b.env.kv, b.s.id)?.hero.state.hp.cur, b.s.ver() === a.s.ver()], ['same', 7, true]);
  // пересел на планшет
  hit(b.s, 1);
  await live4(PUSH_MS + 500);
  assert.deepEqual([hp(a.s), a.st.shown], [6, 1]);
  assert.equal(cloud.history.filter((h) => h.why === 'conflict').length, 0);
});

test('второе устройство: под броском, пальцем или вопросом герой не меняется — ждёт, пока лист спокоен', async () => {
  const { live4, a, b } = await pair();
  b.st.calm = false;
  hit(a.s, 4);
  await live4(PUSH_MS + 20_000);
  assert.deepEqual([hp(b.s), b.st.shown], [11, 0]);
  hit(a.s, 1);
  await live4(PUSH_MS + 500);
  b.st.calm = true;
  await live4(1000);
  assert.deepEqual([hp(b.s), b.st.shown], [6, 1], 'сразу самое новое');
});

test('второе устройство: пока ждали, на нём сыграли — остаётся то, где играют, прежнее уходит в историю', async () => {
  const { cloud, live4, a, b } = await pair();
  b.st.calm = false;
  hit(a.s, 4);
  await live4(PUSH_MS + 500);
  hit(b.s, 9);
  b.st.calm = true;
  await live4(PUSH_MS + 1000);
  assert.deepEqual([hp(a.s), hp(b.s), cloud.rows.get(a.s.id)?.data.state.hp.cur], [2, 2, 2]);
  assert.deepEqual(cloud.history.filter((h) => h.why === 'conflict').map((h) => h.data.state.hp.cur), [7]);
});

test('второе устройство: в просмотре — видит новое, если сам ничего не нажимал; своё в просмотре не затирается', async () => {
  const { live4, a, b } = await pair();
  b.s.choose('view');
  hit(a.s, 1);
  await live4(PUSH_MS + 500);
  assert.equal(hp(b.s), 10);
  hit(b.s, 5);
  hit(a.s, 1);
  await live4(PUSH_MS + 500);
  assert.equal(hp(b.s), 5, 'на экране то, что пробует');
  b.s.choose('play');
  assert.equal(hp(b.s), 9, 'а играет с настоящим');
});

test('второе устройство: свёрнуто — молчит, вернулись — берёт новое; удалённый герой отсюда не воскресает', async () => {
  const { cloud, live4, a, b } = await pair();
  b.live.rest();
  b.s.rest();
  hit(a.s, 4);
  await live4(PUSH_MS + 500);
  assert.equal(cloud.st.calls, 1);
  await b.s.wake();
  b.live.wake();
  await live4(500);
  assert.equal(hp(b.s), 7);
  a.s.close();
  await cloud.api.remove?.(a.s.id);
  b.live.wake();
  await live4(PUSH_MS * 2);
  assert.equal(cloud.rows.has(b.s.id), false);
  assert.equal(hp(b.s), 7);
});

test('канала нет: сверяет героя раз в минуту; сервер прежнего вида (без канала) — только при открытии', async () => {
  const { cloud, net, live4, a, b } = await pair();
  net.down = true;
  net.cut();
  hit(a.s, 4);
  await live4(PUSH_MS + 60_000);
  assert.equal(hp(b.s), 7);
  // прежний сервер
  const old = memCloud();
  const { save, load } = old.api;
  old.api.save = async (...x) => { const r = await save(...x); if (r.ok) delete r.ch; return r; };
  old.api.load = async (id) => { const r = await load(id); if (r.ok && r.found) delete r.ch; return r; };
  const time = manualTime();
  const live = makeLive({ Socket: fakeSockets().Socket, setTimer: time.setTimer, clearTimer: time.clearTimer, now: time.now });
  const s = createHero(heroA(), { ...device(old, time), live });
  await s.ready;
  const n = old.st.calls;
  for (let i = 0; i < 300; i++) time.tick(1000);
  live.wake();
  await calmly();
  assert.equal(old.st.calls, n);
  assert.ok(cloud.st.calls < 12);
});

test('при открытии сети не было: спрашивает сервер сам, как появится, и берёт новее', async () => {
  const { cloud, live4, a, b, time } = await pair();
  b.s.close();
  b.live.stop();
  hit(a.s, 4);
  await live4(PUSH_MS + 100);
  cloud.st.online = false;
  let shown = 0;
  const s = await openHero(b.s.id, { ...b.env, live: undefined, onChange: () => { shown++; } });
  assert.ok(s);
  await s.ready;
  assert.equal(hp(s), 11);
  cloud.st.online = true;
  time.tick(5000);
  await calmly();
  assert.deepEqual([hp(s), shown], [7, 1]);
});

test('версия карточки: растёт с каждым шагом, переживает закрытие, после сохранения больше прежней', async () => {
  const cloud = memCloud(), d = device(cloud);
  const s = createHero(heroA(), d);
  await s.ready;
  const seen = [s.ver()];
  cloud.st.online = false;
  for (let i = 0; i < 3; i++) { hit(s, 1); seen.push(s.ver()); }
  s.close();
  const again = await openHero(s.id, d);
  assert.ok(again);
  assert.equal(again.ver(), seen.at(-1));
  again.choose('play');
  hit(again, 1);
  seen.push(again.ver());
  cloud.st.online = true;
  await again.flush();
  seen.push(again.ver());
  assert.deepEqual(seen, [...seen].sort((x, y) => x - y));
  assert.equal(new Set(seen).size, seen.length);
});
