// Файлы сервера (tools/sql) на настоящем Postgres: пустая база, база с прежней схемой и героями, запуск дважды подряд,
// права, портреты отдельно, номер действия с общим, звонки «есть новое». Прежние схемы лежат рядом: before/1 — до портретов
// отдельно, before/2 — до звонков, before/3 — до мест в партии и маленьких портретов,
// before/4 — до пределов (с неё переходит живой сервер). Сами пределы: limits.test.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { startPg, noPg } from '../helpers/pg.js';
import { serverSql, DONE } from '../../tools/sql/all.js';
import { makeCloud } from '../../engine/store/cloud.js';
import { makeParty } from '../../engine/store/party.js';

const schema = (/** @type {number} */ n) => ['app-heroes.sql', 'app-party.sql'].map((f) => readFileSync(new URL(`./before/${n}/${f}`, import.meta.url), 'utf8')).join('\n');
const old = schema(1), now2 = schema(2), now3 = schema(3), now4 = schema(4);
const A = 'a'.repeat(32), B = 'b'.repeat(32), C = 'c'.repeat(32), D = 'd'.repeat(32);
const pic = (/** @type {string} */ c, n = 200_000) => 'data:image/webp;base64,' + c.repeat(n);
const mark = (/** @type {string} */ p) => createHash('sha256').update(p).digest('hex');
const hero = (/** @type {string} */ name, /** @type {any} */ more = {}) => ({ fmt: 1, who: { name, ...more }, state: { hp: { cur: 5 } } });
const op = (/** @type {number} */ n) => String(n).padStart(20, '0');

/** @type {Awaited<ReturnType<typeof startPg>>} */ let pg;
before(async () => { if (!noPg) pg = await startPg(); });
after(async () => { await pg?.stop(); });

const fresh = async () => { const b = await pg.base(); await b.run(serverSql()); return b; };
/** База, как на живом сервере: прежняя схема, герои с портретами и без, история, партия. @param {string} [was] какая схема */
async function lived(was = old) {
  const b = await pg.base();
  await b.run(was);
  const save = (/** @type {string} */ id, /** @type {any} */ h, base = 0) => b.rpc('app_hero_save', { p_id: id, p_data: h, p_base: base });
  await save(A, hero('Филипп', { portrait: pic('A') }));
  await save(A, hero('Филипп', { portrait: pic('B') }), 1);
  await save(A, hero('Филипп', { portrait: pic('B') }), 7); // спор двух устройств: в истории лежит с портретом
  await save(B, hero('Арадия'));
  await save(C, hero('Макс', { portrait: pic('A') }));
  await b.rpc('app_hero_delete', { p_id: C });
  const p = await b.rpc('app_party_make', { p_hero: A, p_card: { n: 'Филипп' }, p_name: 'Наши' });
  await b.rpc('app_party_change', { p_hero: A, p_ch: { money: { gp: 100 } } });
  return { b, code: p.data.code };
}
const FULL = `select h.id, h.rev, h.fmt, h.deleted_at, h.updated_at, %H as data from app_heroes h order by id`;
const HIST = `select h.n, h.hero_id, h.rev, h.why, h.saved_at, %H as data from app_hero_history h order by n`;
const all = async (/** @type {any} */ b, /** @type {boolean} */ moved) => ({
  heroes: await b.rows(FULL.replace('%H', moved ? 'app_hero_full(h.id, h.data, h.pic)' : 'h.data')),
  hist: await b.rows(HIST.replace('%H', moved ? 'app_hero_full(h.hero_id, h.data, h.pic)' : 'h.data')),
  parties: (await b.rows('select * from app_parties order by code')).map((/** @type {any} */ { ch, ...x }) => x),
  members: (await b.rows('select * from app_party_members order by hero_id')).map((/** @type {any} */ { ver, seat, pic, pic_mark, ...x }) => x),
});
/** Ответ сервера без имени канала: оно каждый раз новое. @param {any} r */
const plain = ({ ch, ...r }) => { assert.match(ch, /^app-[0-9a-f]{64}$/); return r; };

test('пустая база: файл применяется, второй запуск ничего не меняет', { skip: noPg }, async () => {
  const b = await fresh();
  await b.rpc('app_hero_save', { p_id: A, p_data: hero('Филипп', { portrait: pic('A') }), p_base: 0 });
  const was = await all(b, true);
  assert.match(await b.run(serverSql() + DONE), /^Готово\. Героев на сервере: 1, портретов отдельно: 1$/);
  assert.deepEqual(await all(b, true), was);
  assert.equal((await b.rows('select 1 from app_hero_pics')).length, 1);
});

test('живая база: герои, история и партии те же до знака, портреты ушли из них и лежат по одному разу; дважды подряд', { skip: noPg }, async () => {
  const { b } = await lived();
  const was = await all(b, false);
  assert.equal(was.heroes.length, 3);
  await b.run(serverSql());
  for (const again of [false, true]) {
    if (again) await b.run(serverSql());
    assert.deepEqual(await all(b, true), was, again ? 'второй запуск' : 'первый запуск');
    for (const t of ['app_heroes', 'app_hero_history']) assert.equal((await b.rows(`select 1 from ${t} where data::text like '%data:image%'`)).length, 0, t);
    const pics = await b.rows('select hero_id, mark, pic from app_hero_pics order by hero_id, pic');
    assert.deepEqual(pics.map((x) => [x.hero_id, x.pic]), [[A, pic('A')], [A, pic('B')], [C, pic('A')]]);
    for (const x of pics) assert.equal(x.mark, mark(x.pic), 'отпечаток сервера тот же, что посчитает телефон');
  }
});

test('живая база (портреты уже отдельно): герои, история и партии те же до знака, каналы у всех свои; дважды подряд', { skip: noPg }, async () => {
  const { b, code } = await lived(now2);
  const was = await all(b, true);
  await b.run(serverSql());
  const chs = async () => (await b.rows('select ch from app_heroes union all select ch from app_parties order by 1')).map((x) => x.ch);
  const first = await chs();
  assert.deepEqual(await all(b, true), was);
  assert.equal(new Set(first).size, 4, 'три героя и партия');
  for (const ch of first) assert.ok(/^app-[0-9a-f]{64}$/.test(ch) && ![A, B, C, code.toLowerCase()].some((x) => ch.includes(x)));
  await b.run(serverSql());
  assert.deepEqual(await all(b, true), was, 'второй запуск');
  assert.deepEqual(await chs(), first, 'каналы не меняются: телефоны их слушают');
  assert.deepEqual(await b.rows('select 1 from realtime.messages'), [], 'перевод никому не звонит');
});

for (const [was4, from] of [['со звонками', now3], ['сейчас, до пределов', now4]]) test(`живая база ${was4}: всё то же до знака, у каждого своё место, и второй запуск его не меняет`, { skip: noPg }, async () => {
  const { b, code } = await lived(from);
  await b.rpc('app_party_join', { p_hero: B, p_code: code, p_card: { n: 'Арадия' } });
  const was = await all(b, true), chs = await b.rows('select ch from app_parties');
  await b.run('delete from realtime.messages');
  await b.run(serverSql());
  const seats = () => b.rows('select seat from app_party_members order by hero_id');
  const first = await seats();
  assert.deepEqual(await all(b, true), was);
  assert.equal(new Set(first.map((x) => x.seat)).size, 2);
  for (const x of first) assert.match(x.seat, /^[0-9a-f]{12}$/);
  await b.run(serverSql());
  assert.deepEqual([await all(b, true), await seats(), await b.rows('select ch from app_parties')], [was, first, chs], 'второй запуск');
  assert.deepEqual(await b.rows('select 1 from realtime.messages'), [], 'перевод никому не звонит');
});

test('сбой посреди файла: на сервере всё как было', { skip: noPg }, async () => {
  const { b } = await lived(now3);
  const was = await all(b, true);
  assert.match(await b.fails(serverSql().replace(/commit;\s*$/, 'select 1/0; commit;')), /division by zero/);
  assert.deepEqual(await all(b, true), was);
  assert.equal((await b.rpc('app_party_change', { p_hero: A, p_ch: { money: { gp: 1 } } })).data.state.money.gp, 101, 'прежние функции работают');
});

test('права: anon зовёт только одиннадцать функций, таблиц не видит; ночная копия видит все', { skip: noPg }, async () => {
  for (const b of [await fresh(), (await lived()).b, (await lived(now2)).b, (await lived(now3)).b, (await lived(now4)).b]) {
    await b.run(serverSql());
    const f = await b.rows(`select p.oid::regprocedure::text as f from pg_proc p where pronamespace = 'public'::regnamespace and has_function_privilege('anon', p.oid, 'execute') order by 1`);
    assert.deepEqual(f.map((x) => x.f), ['app_hero_delete(text)', 'app_hero_load(text,bigint,text)', 'app_hero_save(text,jsonb,bigint,text)', 'app_party_change(text,jsonb,text)',
      'app_party_drop(text,text)', 'app_party_join(text,text,jsonb)', 'app_party_leave(text)', 'app_party_make(text,jsonb,text)', 'app_party_mine(text,jsonb,text,bigint,bigint)', 'app_party_pic(text,text,text)', 'app_party_pics(text,text[])']);
    const t = await b.rows(`select c.relname, c.relrowsecurity as rls from pg_class c where relnamespace = 'public'::regnamespace and relkind = 'r'
      and (not relrowsecurity or has_table_privilege('anon', c.oid, 'select, insert, update, delete') or has_table_privilege('authenticated', c.oid, 'select, insert, update, delete'))`);
    assert.deepEqual(t, []);
    const hid = await b.rows(`select relname from pg_class c where relnamespace = 'public'::regnamespace and relkind in ('r', 'S') and not has_table_privilege('dnd_backup', c.oid, 'select')`);
    assert.deepEqual(hid, [], 'ночная копия читает и новые таблицы');
  }
});

test('портрет: старый телефон шлёт и получает героя целиком; новый шлёт отпечаток', { skip: noPg }, async () => {
  const b = await fresh();
  const h = hero('Филипп', { portrait: pic('A') });
  // старый телефон: три параметра, портрет внутри
  assert.deepEqual(plain((await b.rpc('app_hero_save', { p_id: A, p_data: h, p_base: 0 })).data), { rev: 1, conflict: false });
  assert.deepEqual((await b.rpc('app_hero_load', { p_id: A })).data.data, h);
  // новый: отпечаток вместо картинки
  const light = hero('Филипп');
  assert.deepEqual(plain((await b.rpc('app_hero_save', { p_id: A, p_data: light, p_base: 1, p_pic: mark(pic('A')) })).data), { rev: 2, conflict: false });
  assert.deepEqual((await b.rpc('app_hero_load', { p_id: A })).data.data, h, 'портрет на месте');
  // картинки у сервера нет: ничего не записано
  assert.deepEqual((await b.rpc('app_hero_save', { p_id: A, p_data: hero('Другой'), p_base: 2, p_pic: mark(pic('Z')) })).data, { no: 'pic' });
  assert.deepEqual((await b.rpc('app_hero_save', { p_id: B, p_data: hero('Новый'), p_base: 0, p_pic: mark(pic('A')) })).data, { no: 'pic' }, 'чужую картинку по отпечатку не взять');
  assert.equal((await b.rpc('app_hero_load', { p_id: A })).data.rev, 2);
  assert.equal((await b.rpc('app_hero_load', { p_id: B })).data, null);
  // портрет убрали
  await b.rpc('app_hero_save', { p_id: A, p_data: light, p_base: 2 });
  assert.deepEqual((await b.rpc('app_hero_load', { p_id: A })).data.data, light);
  // в истории картинка ещё нужна, поэтому лежит; удалённый герой помнит свою
  assert.equal((await b.rows('select 1 from app_hero_pics')).length, 1);
  await b.rpc('app_hero_save', { p_id: A, p_data: h, p_base: 3 });
  assert.equal((await b.rpc('app_hero_delete', { p_id: A })).data, true);
  assert.equal((await b.rpc('app_hero_load', { p_id: A })).data, null);
  assert.equal((await b.rows(`select 1 from app_hero_history where why = 'deleted' and app_hero_full(hero_id, data, pic)#>>'{who,portrait}' = '${h.who.portrait}'`)).length, 1);
});

test('портрет: картинка, которой нет ни у героя, ни в истории, уходит; своя остаётся', { skip: noPg }, async () => {
  const b = await fresh();
  await b.rpc('app_hero_save', { p_id: A, p_data: hero('Ф', { portrait: pic('A', 9) }), p_base: 0 });
  await b.rpc('app_hero_save', { p_id: A, p_data: hero('Ф', { portrait: pic('B', 9) }), p_base: 1 }); // в истории (раз в 5 минут) не осела
  await b.rpc('app_hero_save', { p_id: A, p_data: hero('Ф', { portrait: pic('C', 9) }), p_base: 2 });
  assert.deepEqual((await b.rows('select pic from app_hero_pics order by pic')).map((x) => x.pic), [pic('A', 9), pic('C', 9)]);
});

test('номер действия: повторы и одновременные запросы меняют казну один раз; отказ тоже окончательный', { skip: noPg }, async () => {
  const b = await fresh();
  for (const id of [A, B]) await b.rpc('app_hero_save', { p_id: id, p_data: hero('Г'), p_base: 0 });
  const code = (await b.rpc('app_party_make', { p_hero: A, p_card: { n: 'А' } })).data.code;
  await b.rpc('app_party_join', { p_hero: B, p_code: code, p_card: { n: 'Б' } });
  const ch = (/** @type {string} */ h, /** @type {any} */ c, /** @type {string} */ o) => b.rpc('app_party_change', { p_hero: h, p_ch: c, p_op: o });
  assert.equal((await ch(A, { money: { gp: 100 } }, op(1))).data.state.money.gp, 100);
  // десять одинаковых сразу
  const same = await Promise.all(Array.from({ length: 10 }, () => ch(A, { money: { gp: -40 }, note: 'взял' }, op(2))));
  assert.deepEqual(same.map((r) => r.data.state.money.gp), Array(10).fill(60));
  assert.equal(same.filter((r) => r.data.dup).length, 9);
  assert.equal(same[0].data.state.log.filter((/** @type {any} */ l) => l.what === 'взял').length, 1);
  // номер привязан к герою
  assert.equal((await ch(B, { money: { gp: -10 } }, op(2))).data.state.money.gp, 50);
  // отказ помнится: монеты появились, а заблудившийся запрос уже ничего не возьмёт
  assert.equal((await ch(B, { money: { gp: -70 } }, op(3))).data.no, 'money');
  await ch(A, { money: { gp: 100 } }, op(4));
  const late = (await ch(B, { money: { gp: -70 } }, op(3))).data;
  assert.deepEqual([late.no, late.dup, late.state.money.gp], ['money', true, 150]);
  // старый телефон без номера
  assert.equal((await b.rpc('app_party_change', { p_hero: A, p_ch: { money: { gp: -50 } } })).data.state.money.gp, 100);
  // вышел из партии, а ответ на прошлое действие ещё не слышал: «да», партии нет
  await b.rpc('app_party_leave', { p_hero: A });
  assert.deepEqual((await ch(A, { money: { gp: -40 } }, op(2))).data, { dup: true, state: null });
  assert.equal((await ch(A, { money: { gp: -1 } }, op(5))).data.no, 'party');
  // действие для прежней партии в новую не попадёт
  await b.rpc('app_party_make', { p_hero: A, p_card: {} });
  assert.equal((await ch(A, { party: code, money: { gp: 5 } }, op(6))).data.no, 'party');
  // ошибка внутри: ни номера, ни изменения
  assert.equal((await ch(B, { money: { gp: 5, xx: 1 } }, op(7))).status, 400);
  assert.equal((await b.rows(`select 1 from app_party_ops where op = '${op(7)}'`)).length, 0);
  assert.equal((await ch(B, { money: { gp: 1 } }, "x' --")).status, 400);
  assert.equal((await ch(D, { money: { gp: 1 } }, op(8))).data.no, 'party');
});

test('номера старше 30 дней уходят сами', { skip: noPg }, async () => {
  const b = await fresh();
  await b.rpc('app_hero_save', { p_id: A, p_data: hero('Г'), p_base: 0 });
  await b.rpc('app_party_make', { p_hero: A, p_card: {} });
  for (const n of [1, 2]) await b.rpc('app_party_change', { p_hero: A, p_ch: { money: { gp: 1 } }, p_op: op(n) });
  await b.run(`update app_party_ops set at = now() - interval '31 days' where op = '${op(1)}'`);
  await b.rpc('app_party_change', { p_hero: A, p_ch: { money: { gp: 1 } }, p_op: op(3) });
  assert.deepEqual((await b.rows('select op from app_party_ops order by op')).map((x) => x.op), [op(2), op(3)]);
});

// ── приложение и сервер разных лет ──

/** Приложение поверх пробной базы; sizes — сколько знаков ушло на сервер. */
const app = (/** @type {any} */ b) => {
  /** @type {number[]} */
  const sizes = [];
  const cloud = makeCloud({ rpc: async (fn, body) => { sizes.push(JSON.stringify(body).length); return b.rpc(fn, body); } });
  return { cloud, sizes };
};
/** Старое приложение: как вызывало сервер до этой правки. */
const oldApp = (/** @type {any} */ b) => ({
  save: async (/** @type {string} */ id, /** @type {any} */ h, /** @type {number} */ base) => (await b.rpc('app_hero_save', { p_id: id, p_data: h, p_base: base })).data,
  load: async (/** @type {string} */ id) => (await b.rpc('app_hero_load', { p_id: id })).data.data,
});

test('новое приложение и новый сервер: портрет едет один раз, обычный шаг меньше 10 КБ', { skip: noPg }, async () => {
  const b = await fresh();
  const { cloud, sizes } = app(b);
  const h = hero('Филипп', { portrait: pic('A', 209_000) });
  assert.deepEqual(plain(await cloud.save(A, h, 0)), { ok: true, rev: 1, conflict: false });
  assert.equal(sizes.length, 2, 'отпечаток, потом картинка');
  for (let i = 1; i < 5; i++) assert.equal((/** @type {any} */ (await cloud.save(A, { ...h, state: { hp: { cur: i } } }, i))).rev, i + 1);
  assert.deepEqual(sizes.slice(2).filter((n) => n > 10_000), []);
  // перезапуск: отпечаток считается заново, картинка не едет
  const next = app(b);
  await next.cloud.save(A, h, 5);
  assert.ok(next.sizes.length === 1 && next.sizes[0] < 10_000);
  assert.deepEqual((/** @type {any} */ (await next.cloud.load(A))).hero, h);
  // сменили, вернули прежний, убрали
  const h2 = hero('Филипп', { portrait: pic('B') });
  await next.cloud.save(A, h2, 6);
  assert.deepEqual((/** @type {any} */ (await next.cloud.load(A))).hero, h2);
  await next.cloud.save(A, h, 7);
  assert.deepEqual((/** @type {any} */ (await next.cloud.load(A))).hero, h);
  await next.cloud.save(A, hero('Филипп'), 8);
  assert.deepEqual((/** @type {any} */ (await next.cloud.load(A))).hero, hero('Филипп'));
});

test('новое приложение со старым сервером и обновление сервера посреди игры: портрет цел', { skip: noPg }, async () => {
  const b = await pg.base();
  await b.run(old);
  const { cloud, sizes } = app(b);
  const h = hero('Филипп', { portrait: pic('A') });
  assert.deepEqual(await cloud.save(A, h, 0), { ok: true, rev: 1, conflict: false });
  assert.deepEqual(await cloud.save(A, h, 1), { ok: true, rev: 2, conflict: false });
  assert.equal(sizes.length, 3, 'отпечаток сервер не понял, дальше целиком и без лишних вопросов');
  await b.run(serverSql());
  assert.deepEqual(plain(await cloud.save(A, h, 2)), { ok: true, rev: 3, conflict: false });
  assert.deepEqual((/** @type {any} */ (await cloud.load(A))).hero, h);
  assert.deepEqual((/** @type {any} */ (await app(b).cloud.load(A))).hero, h);
});

test('старое и новое приложение по очереди на новом сервере: портрет не теряет никто', { skip: noPg }, async () => {
  const b = await fresh();
  const was = oldApp(b), { cloud } = app(b);
  const h = hero('Филипп', { portrait: pic('A') });
  await was.save(A, h, 0);
  await cloud.save(A, h, 1);
  assert.deepEqual(await was.load(A), h);
  const h2 = hero('Филипп', { portrait: pic('B') });
  assert.deepEqual(plain(await was.save(A, h2, 2)), { rev: 3, conflict: false });
  // новое приложение ещё с прежним портретом: телефон главный, спор уходит в историю с картинкой
  assert.deepEqual(plain(await cloud.save(A, h, 2)), { ok: true, rev: 4, conflict: true });
  assert.deepEqual(await was.load(A), h);
  assert.equal((await b.rows(`select app_hero_full(hero_id, data, pic)#>>'{who,portrait}' as p from app_hero_history where why = 'conflict'`))[0].p, h2.who.portrait);
});

// ── звонки «есть новое» ──

/** Партия из троих; звонки до неё забыты. */
async function trio() {
  const b = await fresh();
  for (const id of [A, B, C]) await b.rpc('app_hero_save', { p_id: id, p_data: hero('Г' + id[0]), p_base: 0 });
  const { code } = (await b.rpc('app_party_make', { p_hero: A, p_card: { n: 'А', hp: [9, 9, 0] } })).data;
  for (const id of [B, C]) await b.rpc('app_party_join', { p_hero: id, p_code: code, p_card: { n: id[0], hp: [5, 5, 0] } });
  let from = 0;
  /** Новые звонки с прошлого раза. */
  const rings = async () => {
    const r = await b.rows(`select n, topic, event, payload, private, extension from realtime.messages where n > ${from} order by n`);
    from = r.at(-1)?.n ?? from;
    return r.map(({ n, ...x }) => x);
  };
  await rings();
  const mine = async (/** @type {string} */ id, /** @type {any} */ more = {}) => (await b.rpc('app_party_mine', { p_hero: id, ...more })).data;
  const party = async () => (await b.rows(`select rev, ch from app_parties where code = '${code}'`))[0];
  return { b, code, rings, mine, party };
}
const ring = (/** @type {string} */ topic, /** @type {number} */ v) => ({ topic, event: 'new', payload: { v }, private: true, extension: 'broadcast' });

test('звонок: только когда соратникам есть что показать, один на изменение, и в нём одна версия', { skip: noPg }, async () => {
  const { b, code, rings, mine, party } = await trio();
  const { ch, rev } = await party();
  // просто спросили; прислали ту же карточку, поля в другом порядке: тишина
  await mine(B);
  await mine(A, { p_card: { hp: [9, 9, 0], n: 'А' }, p_code: code, p_rev: rev });
  assert.deepEqual(await rings(), []);
  // ранили
  const s = await mine(A, { p_card: { n: 'А', hp: [4, 9, 0] }, p_code: code, p_rev: rev, p_ver: 1_000_001 });
  assert.equal(s.rev, rev + 1);
  assert.deepEqual(s.members.map((/** @type {any} */ m) => m.card.hp?.[0]), [4, 5, 5]);
  assert.deepEqual(await rings(), [ring(ch, rev + 1)]);
  // казна; повтор того же действия и отказ не звонят
  const gold = (/** @type {any} */ c, /** @type {number} */ n) => b.rpc('app_party_change', { p_hero: B, p_ch: c, p_op: op(n) });
  await gold({ money: { gp: 7 } }, 1);
  await gold({ money: { gp: 7 } }, 1);
  await gold({ money: { gp: -70 } }, 2);
  assert.deepEqual(await rings(), [ring(ch, rev + 2)]);
});

test('звонок героя: сохранили — в свой канал; удалили — узнаёт партия', { skip: noPg }, async () => {
  const { b, rings, party } = await trio();
  const own = (await b.rows(`select ch from app_heroes where id = '${B}'`))[0].ch;
  assert.equal((await b.rpc('app_hero_save', { p_id: B, p_data: hero('Б'), p_base: 1 })).data.ch, own);
  assert.deepEqual(await rings(), [ring(own, 2)]);
  const { ch, rev } = await party();
  await b.rpc('app_hero_delete', { p_id: B });
  assert.deepEqual(await rings(), [ring(ch, rev + 1)]);
});

test('вышел из партии: остальные узнают и слушают новый канал, у вышедшего остался прежний, мёртвый', { skip: noPg }, async () => {
  const { b, code, rings, mine, party } = await trio();
  const was = await party();
  await b.rpc('app_party_leave', { p_hero: C });
  assert.deepEqual(await rings(), [ring(was.ch, was.rev + 1)]);
  const s = await mine(A, { p_code: code, p_rev: was.rev });
  assert.equal(s.members.length, 2);
  assert.notEqual(s.ch, was.ch);
  assert.match(s.ch, /^app-[0-9a-f]{64}$/);
  await mine(A, { p_card: { n: 'А', hp: [1, 9, 0] } });
  assert.deepEqual((await rings()).map((r) => r.topic), [s.ch]);
  // вошёл в другую партию: узнают обе
  const other = (await b.rpc('app_party_make', { p_hero: C, p_card: {} })).data;
  await b.rpc('app_party_join', { p_hero: B, p_code: other.code, p_card: { n: 'Б' } });
  assert.deepEqual((await rings()).map((r) => r.topic), [s.ch, other.ch]);
});

test('короткий ответ: версия та же — без карточек, но видно, у кого и с каких пор нет связи', { skip: noPg }, async () => {
  const { b, code, mine, party } = await trio();
  const { rev } = await party();
  const r = await mine(B, { p_code: code, p_rev: rev });
  assert.deepEqual(r, { same: true, code, rev, off: [null, null, null] });
  assert.equal((await mine(B, { p_code: code, p_rev: rev - 1 })).members.length, 3);
  assert.equal((await mine(B, { p_code: 'AAAAAA', p_rev: rev })).members.length, 3);
  // герой: новее нет — без героя; портрет у телефона есть — без картинки
  const h = hero('Ф', { portrait: pic('A', 99) });
  await b.rpc('app_hero_save', { p_id: A, p_data: h, p_base: 1 });
  assert.deepEqual(plain((await b.rpc('app_hero_load', { p_id: A, p_rev: 2 })).data), { rev: 2, same: true });
  const light = (await b.rpc('app_hero_load', { p_id: A, p_rev: 1, p_pic: mark(pic('A', 99)) })).data;
  assert.deepEqual([light.data, light.pic], [hero('Ф'), mark(pic('A', 99))]);
  assert.deepEqual((await b.rpc('app_hero_load', { p_id: A, p_rev: 1, p_pic: mark(pic('B', 99)) })).data.data, h);
});

test('два устройства одного героя: прежняя карточка не ложится поверх новой', { skip: noPg }, async () => {
  const { b, code, rings, mine } = await trio();
  const card = (/** @type {number} */ hp) => ({ n: 'А', hp: [hp, 9, 0] });
  await mine(A, { p_card: card(4), p_ver: 2_000_003 });
  await rings();
  const s = await mine(A, { p_card: card(9), p_ver: 2_000_000 }); // планшет ещё не знает
  assert.deepEqual([s.members[0].card.hp[0], s.members[0].ver], [4, 2_000_003]);
  assert.deepEqual(await rings(), []);
  assert.equal(s.members[1].ver, undefined, 'чужих версий не видно');
  assert.equal((await mine(A, { p_card: card(5), p_ver: 3_000_000 })).members[0].card.hp[0], 5);
  // старый телефон версии не шлёт: его карточка ложится всегда
  assert.equal((await mine(A, { p_card: card(6) })).members[0].card.hp[0], 6);
  // вошёл заново: счёт с начала
  await b.rpc('app_party_leave', { p_hero: A });
  await b.rpc('app_party_join', { p_hero: A, p_code: code, p_card: card(9) });
  assert.equal((await mine(A, { p_card: card(8), p_ver: 1 })).members.find((/** @type {any} */ m) => m.me).card.hp[0], 8);
});

test('чужое время: пока друг на связи, не видно, когда он что-то делал; пропал — видно с какой минуты', { skip: noPg }, async () => {
  const { b, code, mine, party } = await trio();
  const { rev } = await party();
  const ago = (/** @type {string} */ id, /** @type {string} */ t) => b.run(`update app_party_members set seen_at = now() - interval '${t}' where hero_id = '${id}'`);
  await ago(B, '9 minutes');
  const s = await mine(A);
  assert.deepEqual(s.members.map((/** @type {any} */ m) => Object.keys(m).sort()), [['card', 'me', 'seat', 'ver'], ['card', 'me', 'seat'], ['card', 'me', 'seat']]);
  await ago(B, '40 minutes');
  await ago(A, '40 minutes');
  const two = await mine(A), off = two.members[1].off;
  assert.deepEqual(two.members.map((/** @type {any} */ m) => !!m.off), [false, true, false]);
  assert.equal(new Date(off).getSeconds(), 0);
  assert.ok(Math.abs(Date.now() - Date.parse(off) - 40 * 60_000) < 90_000);
  assert.deepEqual((await mine(A, { p_code: code, p_rev: rev })).off, [null, off, null]);
  // дал о себе знать: снова на связи, и никому об этом не звонят
  const v = (await party()).rev;
  await mine(B);
  assert.equal((await mine(A)).members[1].off, undefined);
  assert.equal((await party()).rev, v);
});

test('убрать из партии: по месту, только из своей; герой цел, канал новый, вернуться можно кодом', { skip: noPg }, async () => {
  const { b, code, rings, mine, party } = await trio();
  const drop = async (/** @type {string} */ id, /** @type {any} */ seat) => (await b.rpc('app_party_drop', { p_hero: id, p_seat: seat })).data;
  const was = await party(), seat = (await mine(A)).members[2].seat;
  const s = await drop(A, seat);
  assert.deepEqual(s.members.map((/** @type {any} */ m) => m.card.n), ['А', 'b']);
  assert.deepEqual([s.log[0].who, s.log[0].what], ['А', 'c: больше не в партии']);
  assert.notEqual(s.ch, was.ch);
  assert.deepEqual(await rings(), [ring(was.ch, was.rev + 1)]);
  assert.equal(await mine(C), null, 'у того, кого убрали, партии нет');
  assert.equal((await b.rpc('app_hero_load', { p_id: C })).data.data.who.name, 'Гc', 'герой цел');
  // повтор, чужое место, себя, без партии
  for (const x of [seat, 'нет такого', null, s.members[0].seat]) assert.equal((await drop(A, x)).members.length, 2);
  assert.deepEqual(await rings(), []);
  assert.equal(await drop(C, s.members[0].seat), null);
  await b.rpc('app_party_make', { p_hero: C, p_card: {} });
  assert.equal((await drop(C, s.members[1].seat)).members.length, 1);
  assert.equal((await mine(A)).members.length, 2, 'из чужой партии никого не убрать');
  const back = (await b.rpc('app_party_join', { p_hero: C, p_code: code, p_card: { n: 'c' } })).data;
  assert.equal(back.members.length, 3);
  assert.notEqual(back.members[2].seat, seat, 'место каждый раз новое');
});

test('маленький портрет: отдельно от карточки, один звонок на новый, забрать может только своя партия', { skip: noPg }, async () => {
  const { b, rings, mine } = await trio();
  const put = (/** @type {string} */ id, /** @type {any} */ p, /** @type {any} */ m) => b.rpc('app_party_pic', { p_hero: id, p_pic: p, p_mark: m });
  const get = async (/** @type {string} */ id, /** @type {string[]} */ want) => (await b.rpc('app_party_pics', { p_hero: id, p_want: want })).data;
  assert.equal((await put(A, pic('A', 8000), 'aaaaaaaa')).data, true);
  assert.equal((await rings()).length, 1);
  await put(A, pic('Q', 8000), 'aaaaaaaa'); // второе устройство уменьшило тот же портрет чуть иначе
  assert.deepEqual(await rings(), []);
  assert.equal((await mine(B)).members[0].pic, 'aaaaaaaa');
  assert.deepEqual(await get(B, ['aaaaaaaa', 'zzzzzzzz']), { aaaaaaaa: pic('A', 8000) });
  await b.rpc('app_hero_save', { p_id: D, p_data: hero('Чужой'), p_base: 0 });
  assert.equal((await put(D, pic('D', 80), 'dddddddd')).data, false, 'не в партии');
  assert.deepEqual(await get(D, ['aaaaaaaa']), {});
  for (const [p, m] of [[pic('A', 30_000), 'bbbbbbbb'], ['data:image/svg+xml;base64,AAAA', 'bbbbbbbb'], ['data:image/webp;base64,"><script>', 'bbbbbbbb'], [pic('A', 80), 'b'], [pic('A', 80), null]]) assert.equal((await put(A, p, m)).status, 400);
  await put(A, null, null);
  assert.equal((await mine(B)).members[0].pic, undefined);
  assert.equal((await rings()).length, 1);
});

test('канал: слушать может тот, кто знает имя, и только звонки; позвонить с телефона нельзя', { skip: noPg }, async () => {
  const { b, mine, party } = await trio();
  await mine(A, { p_card: { n: 'А', hp: [1, 9, 0] } });
  const { ch } = await party();
  // так Realtime проверяет вход в закрытый канал: читает сообщения от имени anon, назвав канал
  const hears = async (/** @type {string} */ topic) => Number(await b.run(`set realtime.topic = '${topic}'; set role anon; select count(*) from realtime.messages where topic = '${topic}'`));
  assert.ok(await hears(ch) > 0);
  await b.run(`insert into realtime.messages(topic, extension, payload) values ('чужой', 'broadcast', '{}'), ('${ch}', 'presence', '{}')`);
  assert.equal(await hears('чужой'), 0);
  assert.match(await b.fails(`set role anon; insert into realtime.messages(topic, extension, payload) values ('${ch}', 'broadcast', '{}')`), /row-level security/);
  assert.match(await b.fails(`set role anon; select public.app_ring('${ch}', 1)`), /permission denied/);
});

test('звонок сломался или его нет: сохранения и партия работают', { skip: noPg }, async () => {
  const { b, mine } = await trio();
  await b.run(`create or replace function realtime.send(payload jsonb, event text, topic text, private boolean default true) returns void language plpgsql as 'begin raise exception ''нет связи''; end'`);
  assert.equal((await b.rpc('app_hero_save', { p_id: A, p_data: hero('Ф'), p_base: 1 })).data.rev, 2);
  assert.equal((await mine(A, { p_card: { n: 'А', hp: [2, 9, 0] } })).members[0].card.hp[0], 2);
  const bare = await pg.base({ realtime: false });
  await bare.run(serverSql());
  for (const n of [0, 1]) assert.equal((await bare.rpc('app_hero_save', { p_id: A, p_data: hero('Ф'), p_base: n })).data.rev, n + 1);
});

test('новое приложение со старым сервером (404) и старое с новым: партия и герой работают', { skip: noPg }, async () => {
  const { b, code } = await lived(now2);
  /** @type {any[]} */
  const asked = [];
  /** @type {any} */
  const rpc = async (/** @type {string} */ fn, /** @type {any} */ body) => { asked.push(Object.keys(body)); return b.rpc(fn, body); };
  const api = makeParty({ rpc }), cloud = makeCloud({ rpc });
  const hero1 = (/** @type {any} */ (await cloud.load(A))).hero;
  for (let i = 0; i < 2; i++) {
    const r = await api.mine(A, { n: 'Филипп', hp: [3, 9, 0] }, { code, rev: 1 }, 5);
    assert.ok(r.ok && r.party?.members[0].card.hp[0] === 3);
    assert.deepEqual((/** @type {any} */ (await cloud.load(A, { rev: 1, hero: hero1 }))).hero, hero1);
  }
  assert.equal(asked.length, 1 + 3 + 3, 'спросили по-новому один раз, дальше по-старому');
  await b.run(serverSql());
  const was = await b.rpc('app_party_mine', { p_hero: A, p_card: { n: 'Филипп', hp: [2, 9, 0] } });
  assert.equal(was.data.members[0].card.hp[0], 2);
  assert.deepEqual((await b.rpc('app_hero_load', { p_id: A })).data.data, hero1);
  const next = await makeParty({ rpc: /** @type {any} */ (b.rpc) }).mine(A, null, { code, rev: was.data.rev });
  assert.ok(next.ok && next.same && next.off?.length === 1);
});
