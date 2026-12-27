// Аккаунты на настоящем Postgres (tools/sql/app-account.sql): чей герой, кому отказ, «удалён» отдельно от «не знаю», вход со
// значка айфона через браузер, удаление аккаунта, переезд на новый сервер.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { startPg, noPg } from '../helpers/pg.js';
import { serverSql } from '../../tools/sql/all.js';

const A = 'a'.repeat(32), B = 'b'.repeat(32), C = 'c'.repeat(32), D = 'd'.repeat(32);
const ANN = '00000000-0000-4000-8000-000000000001', BOB = '00000000-0000-4000-8000-000000000002', NEW = '00000000-0000-4000-8000-000000000003';
const pic = (/** @type {string} */ c) => 'data:image/webp;base64,' + c.repeat(99);
const hero = (/** @type {string} */ name, /** @type {any} */ more = {}) => ({ fmt: 1, who: { name, ...more }, build: { lv: [{ cls: 'bard' }, { cls: 'bard' }] } });

/** @type {Awaited<ReturnType<typeof startPg>>} */ let pg;
before(async () => { if (!noPg) pg = await startPg(); });
after(async () => { await pg?.stop(); });

/** Сервер, где вошли двое: Анна и Борис. */
async function two() {
  const b = await pg.base();
  await b.run(serverSql());
  const ann = await b.login('g-ann', ANN), bob = await b.login('g-bob', BOB);
  const as = (/** @type {any} */ who) => (/** @type {string} */ fn, /** @type {any} */ body = {}) => b.rpc(fn, body, undefined, who);
  const save = (/** @type {any} */ call, /** @type {string} */ id, /** @type {any} */ h, base = 0) => call('app_hero_save', { p_id: id, p_data: h, p_base: base });
  return { b, ann, bob, a: as(ann), o: as(bob), no: as(undefined), as, save };
}
const ids = (/** @type {any} */ r) => r.data.heroes.map((/** @type {any} */ x) => x.id).sort();
/** Удалён столько-то дней назад. @param {any} b @param {string} id @param {number} n */
const days = (b, id, n) => b.run(`update app_heroes set deleted_at = now() - interval '${n} days' where id = '${id}'`);
/** Как будто обновление сервера было давно. @param {any} b */
const longAgo = (b) => b.run(`create or replace function public.app_gone_over(p_at timestamptz) returns boolean language sql stable set search_path = '' as $$ select p_at < now() - interval '30 days' $$`);

test('герой вошедшего: пишет, читает, удаляет и возвращает только он; код чужому не помогает', { skip: noPg }, async () => {
  const { a, o, no, save } = await two();
  assert.equal((await save(a, A, hero('Филипп', { portrait: pic('A') }))).data.rev, 1);
  for (const [who, own] of /** @type {const} */ ([[o, 'other'], [no, 'sign']])) {
    for (const r of [await save(who, A, hero('Вор'), 1), await who('app_hero_load', { p_id: A }), await who('app_hero_delete', { p_id: A }), await who('app_hero_back', { p_id: A })]) assert.equal(r.own, own);
  }
  const r = (await a('app_hero_load', { p_id: A })).data;
  assert.deepEqual([r.rev, r.data], [1, hero('Филипп', { portrait: pic('A') })]);
  assert.equal((await a('app_hero_load', { p_id: A, p_rev: 1 })).data.same, true);
});

test('герои телефона переходят к тому, кто вошёл первым; чужой ответ «другой человек», герой цел', { skip: noPg }, async () => {
  const { a, o, no, save } = await two();
  await save(no, A, hero('Филипп'));
  await save(no, B, hero('Мирра'));
  assert.deepEqual((await no('app_hero_load', { p_id: A })).data.data, hero('Филипп'), 'без входа всё как раньше');
  const first = await a('app_mine', { p_claim: [A], p_have: [A, D] });
  assert.deepEqual(first.data.heroes.map(({ at, ...x }) => x), [{ id: A, rev: 1, n: 'Филипп', cls: ['bard', 'bard'], gone: null }]);
  assert.deepEqual([first.data.over, first.data.other], [[], []], 'о незнакомом герое сервер молчит');
  const second = await o('app_mine', { p_claim: [A, B], p_have: [A, B] });
  assert.deepEqual([ids(second), second.data.other], [[B], [A]]);
  assert.deepEqual(ids(await a('app_mine')), [A]);
  assert.equal((await no('app_mine')).status, 401);
  // сыграл вошедший героем без хозяина — герой его
  await save(no, C, hero('Тим'));
  await save(o, C, hero('Тим'), 1);
  assert.deepEqual(ids(await o('app_mine')), [B, C]);
});

test('удалил на одном устройстве: другому «удалён», последние шаги ложатся в удалённого, сам он не оживает', { skip: noPg }, async () => {
  const { b, a, save } = await two();
  await save(a, A, hero('Филипп'));
  assert.equal((await a('app_hero_delete', { p_id: A })).data, true);
  assert.deepEqual((await a('app_hero_load', { p_id: A, p_rev: 1 })).data, { gone: true, rev: 1 });
  const { ch, ...late } = (await save(a, A, { ...hero('Филипп'), note: 'шаг без связи' }, 1)).data;
  assert.deepEqual(late, { rev: 2, conflict: false, gone: true });
  const list = (await a('app_mine')).data.heroes;
  assert.ok(list.length === 1 && list[0].gone);
  const back = (await a('app_hero_back', { p_id: A })).data;
  assert.equal(back.data.note, 'шаг без связи');
  assert.equal((await a('app_mine')).data.heroes[0].gone, null);
  assert.equal((await save(a, A, hero('Филипп'), 2)).data.gone, undefined);
  assert.equal((await b.rows('select 1 from app_gone_ids')).length, 0);
});

test('через 30 дней: стёрт, но телефону, который молчал месяц, сервер отвечает «удалён»; с копии его можно вернуть', { skip: noPg }, async () => {
  const { b, a, o, no, save } = await two();
  await longAgo(b);
  for (const id of [A, B]) await save(a, id, hero(id[0]));
  await save(no, C, hero('Ничей'));
  await a('app_hero_delete', { p_id: A });
  await no('app_hero_delete', { p_id: C });
  await days(b, A, 31);
  await days(b, C, 31);
  assert.deepEqual((await a('app_mine', { p_have: [A, B, D] })).data.over, [A], 'срок вышел, хотя ещё не стёрт');
  await a('app_hero_delete', { p_id: B }); // заодно уборка
  assert.deepEqual((await b.rows('select id from app_heroes')).map((x) => x.id), [B]);
  assert.deepEqual((await b.rows('select id from app_gone_ids')).map((x) => x.id), [A], 'от героя без хозяина следа нет');
  assert.deepEqual((await a('app_mine', { p_have: [A, B, D] })).data.over, [A]);
  assert.deepEqual((await a('app_hero_load', { p_id: A })).data, { gone: true, over: true });
  assert.deepEqual((await save(a, A, hero('поздно'), 1)).data, { gone: true, over: true });
  assert.equal((await save(o, A, hero('чужой'), 0)).own, 'other');
  assert.equal((await no('app_hero_load', { p_id: C })).data, null);
  assert.equal((await a('app_hero_back', { p_id: A })).data, null);
  assert.equal((await save(a, A, hero('с копии'), 1)).data.gone, undefined);
  assert.equal((await a('app_hero_load', { p_id: A })).data.data.who.name, 'с копии');
});

test('вход в браузере для значка: ответ забирает только ключ, один раз и не позже 10 минут; в ночную копию не попадает', { skip: noPg }, async () => {
  const { b, no } = await two();
  const key = '1'.repeat(64), door = createHash('sha256').update(key).digest('hex');
  assert.equal((await no('app_door_take', { p_key: key })).data, null);
  assert.equal((await no('app_door_put', { p_door: door, p_token: 'т', p_nonce: 'н' })).data, true);
  assert.equal((await no('app_door_take', { p_key: door })).data, null, 'отпечаток из адреса ключом не служит');
  assert.deepEqual((await no('app_door_take', { p_key: key })).data, { token: 'т', nonce: 'н' });
  assert.equal((await no('app_door_take', { p_key: key })).data, null);
  await no('app_door_put', { p_door: door, p_token: 'т', p_nonce: 'н' });
  await b.run(`update app_in.doors set at = now() - interval '11 minutes'`);
  assert.equal((await no('app_door_take', { p_key: key })).data, null);
  assert.equal((await b.rows('select 1 from app_in.doors')).length, 0);
  assert.equal((await no('app_door_put', { p_door: 'x', p_token: 'т', p_nonce: 'н' })).ok, false);
  assert.equal((await no('app_door_put', { p_door: door, p_token: 'т'.repeat(6001), p_nonce: 'н' })).ok, false);
});

test('аккаунт удалён: прежний вход не действует, новый возвращает героев (кроме удалённых раньше), через 30 дней не остаётся ничего', { skip: noPg }, async () => {
  const { b, a, o, as, save } = await two();
  await longAgo(b);
  for (const id of [A, B]) await save(a, id, hero(id[0]));
  await save(o, C, hero('Чужой'));
  await a('app_hero_delete', { p_id: B });
  await days(b, B, 2);
  assert.equal((await a('app_account_delete')).data, true);
  assert.equal((await a('app_mine')).own, 'left');
  assert.equal((await save(a, A, hero('поздно'), 1)).own, 'left');
  const again = as(await b.login('g-ann', ANN));
  const list = (await again('app_mine')).data.heroes;
  assert.deepEqual(list.filter((/** @type {any} */ x) => !x.gone).map((/** @type {any} */ x) => x.id), [A]);
  assert.equal(list.length, 2);
  await again('app_account_delete');
  await b.run(`update app_people set left_at = left_at - interval '31 days' where left_at is not null; update app_heroes set deleted_at = deleted_at - interval '31 days' where owner = '${ANN}'`);
  await o('app_hero_delete', { p_id: C }); // уборка идёт с чужими действиями
  assert.deepEqual((await b.rows('select id from app_people')).map((x) => x.id), [BOB]);
  assert.deepEqual((await b.rows('select id from auth.users')).map((x) => x.id), [BOB]);
  assert.deepEqual((await b.rows('select id from app_heroes')).map((x) => x.id), [C]);
  assert.equal((await b.rows(`select 1 from app_gone_ids where owner = '${ANN}'`)).length, 0);
});

test('сервер переехал: у входа новый id, по номеру Google герои находят хозяина; не Google не хозяин никому', { skip: noPg }, async () => {
  const { b, a, as, save } = await two();
  await save(a, A, hero('Филипп'));
  await b.run(`delete from auth.users where id = '${ANN}'`);
  const moved = as(await b.login('g-ann', NEW));
  assert.deepEqual(ids(await moved('app_mine')), [A]);
  assert.equal((await b.rows('select 1 from app_people')).length, 1);
  await b.run(`insert into auth.users(id) values ('${ANN}'); insert into auth.identities values ('${ANN}', 'email', 'x')`);
  assert.equal((await as({ sub: ANN, session_id: ANN })('app_mine')).own, 'sign');
});
