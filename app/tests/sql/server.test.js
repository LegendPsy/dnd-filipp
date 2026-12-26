// Файлы сервера (tools/sql) на настоящем Postgres: пустая база, база с прежней схемой и героями, запуск дважды подряд,
// права, портреты отдельно, номер действия с общим. Прежняя схема лежит рядом (before/): с неё переходит живой сервер.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { startPg, noPg } from '../helpers/pg.js';
import { serverSql, DONE } from '../../tools/sql/all.js';
import { makeCloud } from '../../engine/store/cloud.js';

const old = ['app-heroes.sql', 'app-party.sql'].map((f) => readFileSync(new URL('./before/' + f, import.meta.url), 'utf8')).join('\n');
const A = 'a'.repeat(32), B = 'b'.repeat(32), C = 'c'.repeat(32), D = 'd'.repeat(32);
const pic = (/** @type {string} */ c, n = 200_000) => 'data:image/webp;base64,' + c.repeat(n);
const mark = (/** @type {string} */ p) => createHash('sha256').update(p).digest('hex');
const hero = (/** @type {string} */ name, /** @type {any} */ more = {}) => ({ fmt: 1, who: { name, ...more }, state: { hp: { cur: 5 } } });
const op = (/** @type {number} */ n) => String(n).padStart(20, '0');

/** @type {Awaited<ReturnType<typeof startPg>>} */ let pg;
before(async () => { if (!noPg) pg = await startPg(); });
after(async () => { await pg?.stop(); });

const fresh = async () => { const b = await pg.base(); await b.run(serverSql()); return b; };
/** База, как на живом сервере сейчас: прежняя схема, герои с портретами и без, история, партия. */
async function lived() {
  const b = await pg.base();
  await b.run(old);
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
  parties: await b.rows('select * from app_parties order by code'),
  members: await b.rows('select * from app_party_members order by hero_id'),
});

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

test('сбой посреди файла: на сервере всё как было', { skip: noPg }, async () => {
  const { b } = await lived();
  const was = await all(b, false);
  assert.match(await b.fails(serverSql().replace(/commit;\s*$/, 'select 1/0; commit;')), /division by zero/);
  assert.deepEqual(await all(b, false), was);
  assert.equal((await b.rpc('app_party_change', { p_hero: A, p_ch: { money: { gp: 1 } } })).data.state.money.gp, 101, 'прежние функции работают');
});

test('права: anon зовёт только восемь функций, таблиц не видит; ночная копия видит все', { skip: noPg }, async () => {
  for (const b of [await fresh(), (await lived()).b]) {
    await b.run(serverSql());
    const f = await b.rows(`select p.oid::regprocedure::text as f from pg_proc p where pronamespace = 'public'::regnamespace and has_function_privilege('anon', p.oid, 'execute') order by 1`);
    assert.deepEqual(f.map((x) => x.f), ['app_hero_delete(text)', 'app_hero_load(text)', 'app_hero_save(text,jsonb,bigint,text)', 'app_party_change(text,jsonb,text)',
      'app_party_join(text,text,jsonb)', 'app_party_leave(text)', 'app_party_make(text,jsonb,text)', 'app_party_mine(text,jsonb)']);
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
  assert.deepEqual((await b.rpc('app_hero_save', { p_id: A, p_data: h, p_base: 0 })).data, { rev: 1, conflict: false });
  assert.deepEqual((await b.rpc('app_hero_load', { p_id: A })).data.data, h);
  // новый: отпечаток вместо картинки
  const light = hero('Филипп');
  assert.deepEqual((await b.rpc('app_hero_save', { p_id: A, p_data: light, p_base: 1, p_pic: mark(pic('A')) })).data, { rev: 2, conflict: false });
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
  assert.deepEqual(await cloud.save(A, h, 0), { ok: true, rev: 1, conflict: false });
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
  assert.deepEqual(await cloud.save(A, h, 2), { ok: true, rev: 3, conflict: false });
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
  assert.deepEqual(await was.save(A, h2, 2), { rev: 3, conflict: false });
  // новое приложение ещё с прежним портретом: телефон главный, спор уходит в историю с картинкой
  assert.deepEqual(await cloud.save(A, h, 2), { ok: true, rev: 4, conflict: true });
  assert.deepEqual(await was.load(A), h);
  assert.equal((await b.rows(`select app_hero_full(hero_id, data, pic)#>>'{who,portrait}' as p from app_hero_history where why = 'conflict'`))[0].p, h2.who.portrait);
});
