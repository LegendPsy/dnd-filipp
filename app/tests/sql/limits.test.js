// Пределы сервера (tools/sql/app-limits.sql) на настоящем Postgres: вечер партии в них не упирается, лишнее получает
// понятный отказ и ничего не меняет, прежние записи героя не вытеснить, старые листы живут как жили.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { startPg, noPg } from '../helpers/pg.js';
import { serverSql } from '../../tools/sql/all.js';
import { makeCloud } from '../../engine/store/cloud.js';

const HOME = '203.0.113.7', OTHER = '198.51.100.9';
const id = (/** @type {number} */ n) => n.toString(16).padStart(32, '0');
const hero = (/** @type {string} */ name, /** @type {any} */ more = {}) => ({ fmt: 1, who: { name, ...more }, state: { hp: { cur: 5 } } });
const pic = (/** @type {string} */ c, n = 150_000) => 'data:image/webp;base64,' + c.repeat(n);

/** @type {Awaited<ReturnType<typeof startPg>>} */ let pg;
before(async () => { if (!noPg) pg = await startPg(); });
after(async () => { await pg?.stop(); });
const fresh = async () => { const b = await pg.base(); await b.run(serverSql()); return b; };
/** @param {any} b */
const saver = (b, ip = HOME) => (/** @type {number} */ n, /** @type {any} */ h, base = 0) => b.rpc('app_hero_save', { p_id: id(n), p_data: h, p_base: base }, ip);
/** Поставить счётчик у самого предела, не делая тысячи запросов. @param {any} b @param {string} what @param {string} set */
const fill = (b, what, set) => b.run(`update app_limits set ${set} where what = '${what}'`);

test('вечер шести игроков с одного Wi-Fi: по шесть героев с портретами, три часа игры, никому не отказано', { skip: noPg }, async () => {
  const b = await fresh(), save = saver(b);
  for (let n = 1; n <= 36; n++) assert.equal((await save(n, hero('Г' + n, { portrait: pic('A') }))).ok, true, `герой ${n}`);
  const { code } = (await b.rpc('app_party_make', { p_hero: id(1), p_card: { n: 'А' } }, HOME)).data;
  for (let n = 2; n <= 6; n++) {
    assert.equal((await b.rpc('app_party_join', { p_hero: id(n), p_code: 'ZZZZZZ', p_card: {} }, HOME)).data.no, 'code'); // ошибся в коде
    assert.equal((await b.rpc('app_party_join', { p_hero: id(n), p_code: code, p_card: { n: String(n) } }, HOME)).data.code, code);
  }
  // три часа: каждый меняет героя и карточку пять раз в минуту
  await b.run(`update app_limits set n = n + 6 * 2 * 5 * 60, size = size + 6 * 5 * 60 * 16000 where what = 'put' and per = 'hour';
    update app_limits set n = n + 6 * 2 * 5 * 180 where what = 'put' and per = 'day'; update app_limits set size = size + 6 * 36 * 16000 where what = 'grow'`);
  for (let n = 1; n <= 6; n++) assert.equal((await save(n, hero('Г', { portrait: pic('B') }), 1)).ok, true);
  assert.equal((await b.rpc('app_party_change', { p_hero: id(2), p_ch: { money: { gp: 5 } }, p_op: '0'.repeat(20) }, HOME)).data.state.money.gp, 5);
  assert.deepEqual((await b.rows('select app_watch() as w'))[0].w.hit, {}, 'до пределов далеко');
});

test('слишком много новых героев с одного адреса: отказ словом, ничего не записано; свои герои и соседи играют', { skip: noPg }, async () => {
  const b = await fresh(), save = saver(b);
  await save(1, hero('Свой'));
  await fill(b, 'new', 'n = 80');
  const no = await save(2, hero('Лишний'));
  assert.deepEqual([no.ok, no.status, no.limit], [false, 429, 'many']);
  assert.equal((await b.rows('select 1 from app_heroes')).length, 1);
  assert.equal((await save(1, hero('Свой', { a: 1 }), 1)).data.rev, 2, 'свой герой сохраняется');
  assert.equal((await saver(b, OTHER)(2, hero('Сосед'))).ok, true, 'другой адрес считается отдельно');
  assert.equal((await saver(b, '')(3, hero('Без адреса'))).ok, true);
  assert.equal((await b.rpc('app_hero_save', { p_id: id(4), p_data: hero('Из копии') })).ok, true, 'возврат из копии без пределов');
  assert.deepEqual((await b.rows('select app_watch() as w'))[0].w.hit, { new: 1 }, 'ночная проверка это увидит');
  await b.run(`update app_limits set slot = slot - interval '2 hours' where what = 'new' and per = 'hour'; update app_limits set n = 5 where what = 'new' and per = 'day'`);
  assert.equal((await save(2, hero('Лишний'))).ok, true, 'через час снова можно');
});

test('адрес: в базе его нет, у IPv6 считается весь дом, выдуманный заголовок не помогает', { skip: noPg }, async () => {
  const b = await fresh();
  await saver(b, '2001:db8:1:2::1')(1, hero('А'));
  await saver(b, '2001:db8:1:2:aaaa::5')(2, hero('Б'));
  await saver(b, '2001:db8:1:3::1')(3, hero('В'));
  await saver(b, 'не адрес')(4, hero('Г'));
  const r = await b.rows(`select who, n from app_limits where what = 'new' and per = 'day' order by n desc, who`);
  assert.deepEqual(r.map((x) => x.n), [2, 1, 1]);
  for (const x of r) assert.match(x.who, /^([0-9a-f]{24}|\?)$/);
  await b.run(`set request.headers = '{"x-forwarded-for": "9.9.9.9"}'; select app_take('new', app_who())`);
  assert.equal((await b.rows(`select n from app_limits where what = 'new' and per = 'day' and who = '?'`))[0].n, 2);
});

test('размер: портрет до 500 000 знаков и большой герой проходят, больше — «слишком большой»', { skip: noPg }, async () => {
  const b = await fresh(), save = saver(b);
  const notes = 'слово '.repeat(8000); // 48 тысяч знаков записей
  assert.equal((await save(1, { ...hero('Б', { portrait: pic('A', 499_000) }), notes })).ok, true);
  for (const h of [hero('Б', { portrait: pic('A', 500_001) }), { ...hero('Б'), notes: 'x'.repeat(200_001) }]) {
    const r = await save(2, h);
    assert.deepEqual([r.status, r.limit, r.firm], [413, 'big', true]);
  }
  assert.equal((await b.rows('select 1 from app_heroes')).length, 1);
});

test('места на сервере мало: нового не берём, нынешние герои сохраняются, партия играет', { skip: noPg }, async () => {
  const b = await fresh(), save = saver(b);
  await save(1, hero('Свой', { portrait: pic('A') }));
  await b.rpc('app_party_make', { p_hero: id(1), p_card: {} }, HOME);
  await b.run(`create or replace function app_room_mb() returns int language sql immutable as 'select 1'`);
  assert.equal((await save(2, hero('Новый'))).limit, 'room');
  assert.equal((await save(1, hero('Свой', { portrait: pic('B') }), 1)).limit, 'room', 'новая картинка');
  await b.run(`update app_hero_history set saved_at = saved_at - interval '1 hour'`);
  assert.equal((await save(1, { ...hero('Свой', { portrait: pic('A') }), n: 1 }, 1)).data.rev, 2, 'прежний герой с прежним портретом');
  assert.equal((await b.rpc('app_party_make', { p_hero: id(1), p_card: {} }, HOME)).data.no, 'room');
  assert.equal((await b.rpc('app_party_change', { p_hero: id(1), p_ch: { money: { gp: 1 } } }, HOME)).data.state.money.gp, 1);
  await b.run(serverSql());
  assert.equal((await save(2, hero('Новый'))).ok, true, 'место появилось');
});

test('история: сколько бы раз героя ни переписали сегодня, прошлые дни остаются; размер и число портретов ограничены', { skip: noPg }, async () => {
  const b = await fresh(), save = saver(b);
  await save(1, hero('Настоящий', { portrait: pic('A', 100) }));
  await b.run(`update app_hero_history set saved_at = saved_at - interval '3 days'`);
  await b.run(`insert into app_hero_history(hero_id, rev, data, why, saved_at) select '${id(1)}', 1, '{"day": 2}', 'time', now() - interval '2 days' + g * interval '1 second' from generate_series(1, 5) g`);
  await b.run(`insert into app_hero_history(hero_id, rev, data, why) select '${id(1)}', 1, '{"bad": 1}', 'conflict' from generate_series(1, 400)`);
  assert.equal((await save(1, hero('Х'), 7)).data.conflict, true);
  const h = await b.rows(`select data->'who'->>'name' as name, data->>'day' as day, pic from app_hero_history order by n`);
  assert.equal(h.length, 300);
  assert.deepEqual([h[0].name, h[1].day, h[2].day], ['Настоящий', '2', null], 'первая запись каждого прошлого дня');
  assert.ok(h[0].pic, 'и её портрет');
  // большие записи: общий вес ограничен
  await b.run(`insert into app_hero_history(hero_id, rev, data, why) select '${id(1)}', 1, jsonb_build_object('x', (select string_agg(md5(g::text || i), '') from generate_series(1, 3000) i)), 'conflict' from generate_series(1, 60) g`);
  await save(1, hero('Х'), 7);
  assert.ok((await b.rows('select sum(pg_column_size(data)) as s from app_hero_history'))[0].s <= 3_000_000);
  // портреты: не больше восьми, свой цел, история без картинки читается
  for (let i = 0; i < 12; i++) await save(1, hero('Х', { portrait: pic(String.fromCharCode(66 + i), 50) }), 999);
  assert.equal((await b.rows('select 1 from app_hero_pics')).length, 8);
  assert.equal((await b.rpc('app_hero_load', { p_id: id(1) }, HOME)).data.data.who.portrait, pic('M', 50));
  await b.run(serverSql());
});

test('код партии: после многих попыток ответ один и тот же, верный код или нет; свою партию это не трогает', { skip: noPg }, async () => {
  const b = await fresh(), save = saver(b);
  for (const n of [1, 2, 3]) await save(n, hero('Г' + n));
  const { code } = (await b.rpc('app_party_make', { p_hero: id(1), p_card: {} }, OTHER)).data;
  const join = (/** @type {number} */ n, /** @type {string} */ c, ip = HOME) => b.rpc('app_party_join', { p_hero: id(n), p_code: c, p_card: {} }, ip);
  for (let i = 0; i < 20; i++) assert.equal((await join(2, 'ZZZZZZ')).data.no, 'code');
  assert.equal((await join(2, 'ZZZZZZ')).data.no, 'wait');
  assert.equal((await join(2, code)).data.no, 'wait');
  assert.equal((await join(2, code, OTHER)).data.no, 'wait', 'и с другого адреса: у героя свой счёт');
  await fill(b, 'join', 'n = 60');
  assert.equal((await join(3, code)).data.no, 'wait', 'у адреса тоже');
  assert.equal((await join(1, code)).data.code, code, 'свой код вводить можно');
  assert.equal((await b.rows('select 1 from app_party_members')).length, 1);
  for (let i = 0; i < 9; i++) assert.ok((await b.rpc('app_party_make', { p_hero: id(1), p_card: {} }, HOME)).data.code);
  assert.equal((await b.rpc('app_party_make', { p_hero: id(1), p_card: {} }, HOME)).data.no, 'wait');
});

test('слишком частая запись: приложение слышит «пауза», а не «сервер не принял»; номеров действий у героя не больше трёх тысяч', { skip: noPg }, async () => {
  const b = await fresh(), save = saver(b);
  await save(1, hero('Г'));
  await b.rpc('app_party_make', { p_hero: id(1), p_card: {} }, HOME);
  await b.run(`insert into app_party_ops(hero_id, op, at) select '${id(1)}', lpad(g::text, 20, '0'), now() - interval '1 hour' from generate_series(1, 3100) g`);
  await b.rpc('app_party_change', { p_hero: id(1), p_ch: { stock: { k: 'x', id: 'y'.repeat(3000), name: 'z', d: 1 } }, p_op: 'a'.repeat(20) }, HOME);
  assert.equal((await b.rows('select 1 from app_party_ops')).length, 3000);
  assert.equal((await b.rows('select stock->0->>\'id\' as i from app_parties'))[0].i.length, 80);
  await fill(b, 'put', 'n = 40000');
  const cloud = makeCloud({ rpc: /** @type {any} */ ((/** @type {string} */ fn, /** @type {any} */ body) => b.rpc(fn, body, HOME)) });
  const r = await cloud.save(id(1), hero('Г'), 1);
  assert.deepEqual([r.ok, /** @type {any} */ (r).limit, !!(/** @type {any} */ (r).firm)], [false, 'many', false]);
  assert.equal((await b.rpc('app_party_mine', { p_hero: id(1), p_card: { n: 'новая' } }, HOME)).limit, 'many');
  assert.ok((await b.rpc('app_party_mine', { p_hero: id(1) }, HOME)).data.code, 'смотреть можно всегда');
  assert.equal((await b.rows('select rev from app_heroes'))[0].rev, 1);
});

test('много телефонов с одного адреса сразу: никто никого не ждёт по кругу', { skip: noPg }, async () => {
  const b = await fresh(), save = saver(b);
  await Promise.all(Array.from({ length: 12 }, (_, n) => save(n + 1, hero('Г' + n))));
  const { code } = (await b.rpc('app_party_make', { p_hero: id(1), p_card: {} }, HOME)).data;
  const all = await Promise.all(Array.from({ length: 60 }, (_, i) => {
    const h = id(1 + (i % 6));
    if (i % 4 === 0) return b.rpc('app_party_join', { p_hero: h, p_code: code, p_card: { i } }, HOME);
    if (i % 4 === 1) return save(1 + (i % 6), hero('Г', { portrait: pic(String.fromCharCode(65 + (i % 20)), 5000) }), 1);
    if (i % 4 === 2) return b.rpc('app_party_mine', { p_hero: h, p_card: { i } }, HOME);
    return b.rpc('app_party_change', { p_hero: h, p_ch: { money: { gp: 1 } }, p_op: String(i).padStart(20, '0') }, HOME);
  }));
  assert.deepEqual(all.filter((r) => !r.ok).map((r) => r.err), []);
  assert.equal((await b.rows(`select 1 from app_limits where what = 'salt'`)).length, 1);
});

test('старые листы: записи те же до знака, запись и история работают, пределы те же', { skip: noPg }, async () => {
  const b = await pg.base();
  await b.run(readFileSync(new URL('./before/sheets.sql', import.meta.url), 'utf8'));
  const save = (/** @type {number} */ n, /** @type {any} */ d, base = 0, ip = HOME) => b.rpc('hero_save', { p_id: id(n), p_hero: 'filipp', p_data: d, p_base: base }, ip);
  await save(1, { s: { v: 2 } });
  const rows = () => b.rows('select * from heroes h left join hero_history x on x.hero_id = h.id');
  const was = await rows();
  await b.run(serverSql());
  await b.run(serverSql());
  assert.deepEqual(await rows(), was);
  assert.equal((await save(1, { s: { v: 2, a: 1 } }, 1)).data, 2);
  assert.equal((await b.rows('select 1 from hero_history')).length, 1, 'раз в пять минут');
  assert.equal((await save(1, { s: { v: 2, a: 2 } }, 0)).data, 3);
  assert.equal((await b.rows('select 1 from hero_history')).length, 2, '«Сохранить изменения» ложится в историю всегда');
  assert.deepEqual((await b.rpc('hero_load', { p_id: id(1) }, HOME)).data.data, { s: { v: 2, a: 2 } });
  assert.equal((await save(1, { x: 'x'.repeat(200_001) }, 3)).limit, 'big');
  assert.equal((await save(2, { s: {} })).ok, true);
  await fill(b, 'new', 'n = 200');
  assert.equal((await save(3, { s: {} })).limit, 'many');
  assert.equal((await save(1, { s: {} }, 3)).data, 4);
  assert.equal((await b.rows(`select has_function_privilege('anon', 'hero_save(text,text,jsonb,bigint)', 'execute') as y`))[0].y, true);
});
