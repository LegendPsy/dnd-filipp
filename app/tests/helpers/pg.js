// Настоящий Postgres на минуту: пробная база в папке /tmp, без сети. Нужна проверкам tools/sql/*.sql.
// Сервер Алексея проверки не трогают никогда. На GitHub Postgres уже стоит (/usr/lib/postgresql); дома его может
// не быть — тогда проверка пропускается со словами, а на GitHub её отсутствие — ошибка.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync, chownSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';

const ROOT = '/usr/lib/postgresql';
const bin = existsSync(ROOT) ? readdirSync(ROOT).sort((a, b) => Number(b) - Number(a)).map((v) => join(ROOT, v, 'bin')).find((d) => existsSync(join(d, 'initdb'))) : undefined;

/** Причина пропустить проверку или false. */
export const noPg = bin ? false : process.env.CI ? false : 'нет Postgres на этом компьютере';

const wait = (/** @type {number} */ ms) => new Promise((r) => setTimeout(r, ms));

/** То, что Supabase делает в новой базе сам: роли и щедрые права по умолчанию; dnd_backup — читатель ночной копии. */
const SUPABASE = `
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls; create role dnd_backup nologin bypassrls;
  grant usage on schema public to anon, authenticated, service_role, dnd_backup;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
  alter default privileges in schema public grant select on tables to dnd_backup;
  alter default privileges in schema public grant select on sequences to dnd_backup;`;

/** Вход Supabase (схема auth) понарошку: только то, на что смотрит app-account.sql. Кто спрашивает, говорит request.jwt.claims. */
const AUTH = `
  create schema auth; grant usage on schema auth to anon, authenticated, service_role;
  create table auth.users (id uuid primary key, email text);
  create table auth.identities (user_id uuid references auth.users(id) on delete cascade, provider text, provider_id text);
  create table auth.sessions (id uuid primary key, user_id uuid references auth.users(id) on delete cascade, created_at timestamptz default now());
  create function auth.jwt() returns jsonb language sql stable as 'select nullif(current_setting(''request.jwt.claims'', true), '''')::jsonb';
  create function auth.uid() returns uuid language sql stable as 'select (auth.jwt()->>''sub'')::uuid';`;

/** Звонки Supabase (Realtime) понарошку: те же имена, что у настоящих, но никуда не звонят — ложатся в таблицу. */
const REALTIME = `
  create schema realtime; grant usage on schema realtime to anon, authenticated, service_role;
  create table realtime.messages (n bigserial, topic text not null, extension text not null, payload jsonb, event text, private boolean, inserted_at timestamp default now());
  alter table realtime.messages enable row level security; grant select, insert, update on realtime.messages to anon, authenticated, service_role;
  grant usage on sequence realtime.messages_n_seq to anon;
  create function realtime.topic() returns text language sql stable as 'select nullif(current_setting(''realtime.topic'', true), '''')::text';
  create function realtime.send(payload jsonb, event text, topic text, private boolean default true) returns void language sql
    as 'insert into realtime.messages(topic, extension, payload, event, private) values (topic, ''broadcast'', payload, event, private)';`;

/** Поднять пробный сервер. */
export async function startPg() {
  if (!bin) throw new Error('Postgres не найден в ' + ROOT);
  const dir = mkdtempSync(join(tmpdir(), 'dnd-pg-'));
  // Postgres не запускается от root: берём его собственного пользователя
  /** @type {{uid?: number, gid?: number}} */
  let who = {};
  if (process.getuid?.() === 0) {
    const id = (/** @type {string} */ f) => Number(spawnSync('id', [f, 'postgres'], { encoding: 'utf8' }).stdout);
    who = { uid: id('-u'), gid: id('-g') };
    chownSync(dir, /** @type {number} */ (who.uid), /** @type {number} */ (who.gid));
  }
  const data = join(dir, 'data');
  const env = { ...process.env, LC_ALL: 'C.UTF-8', PGTZ: 'UTC' };
  const init = spawnSync(join(bin, 'initdb'), ['-D', data, '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--no-sync'], { ...who, env, encoding: 'utf8', cwd: dir });
  if (init.status !== 0) throw new Error('initdb: ' + init.stderr);
  const proc = spawn(join(bin, 'postgres'), ['-D', data, '-k', dir, '-c', 'listen_addresses=', '-c', 'fsync=off'], { ...who, env, cwd: dir, stdio: 'ignore' });

  /** psql: текст целиком, первая ошибка останавливает. @param {string} db @param {string} text @returns {Promise<{ok: boolean, out: string, err: string}>} */
  const run = (db, text) => new Promise((done) => {
    const p = spawn(join(/** @type {string} */ (bin), 'psql'), ['-h', dir, '-U', 'postgres', '-d', db, '-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1', '-f', '-'], { env });
    let out = '', err = '';
    // русская буква занимает два байта: без этого она рвётся на стыке кусков ответа
    p.stdout.setEncoding('utf8'); p.stderr.setEncoding('utf8');
    p.stdout.on('data', (d) => { out += d; });
    p.stderr.on('data', (d) => { err += d; });
    p.on('close', (c) => done({ ok: c === 0, out: out.trim(), err: err.trim() }));
    p.stdin.on('error', () => {}); // сервер ещё поднимается: psql ушёл, не дочитав
    p.stdin.end(text);
  });
  for (let i = 0; ; i++) {
    if ((await run('postgres', 'select 1')).ok) break;
    if (i > 100) throw new Error('пробный Postgres не поднялся');
    await wait(100);
  }
  await run('postgres', SUPABASE.split(';').slice(0, 4).join(';') + ';'); // роли общие на весь сервер

  let n = 0;
  return {
    /** Новая пустая база, как у свежего проекта Supabase. @param {{realtime?: boolean}} [o] realtime: false — без звонков */
    async base(o = {}) {
      const db = 't' + ++n;
      const made = await run('postgres', `create database ${db}`);
      if (!made.ok) throw new Error(made.err);
      const go = async (/** @type {string} */ text) => {
        const r = await run(db, text);
        if (!r.ok) throw new Error(r.err);
        return r.out;
      };
      await go(SUPABASE.split(';').slice(4).join(';'));
      await go(AUTH);
      if (o.realtime !== false) await go(REALTIME);
      return {
        /** Выполнить; ошибка сервера бросается. */
        run: go,
        /** Выполнить и вернуть ошибку словами ('' — вышло). @param {string} text */
        fails: async (text) => (await run(db, text)).err,
        /** Человек вошёл через Google: новый вход у того же google (номер в Google) — тот же человек. @param {string} google @param {string} id */
        login: async (google, id) => {
          const session = randomUUID();
          await go(`insert into auth.users(id, email) values ('${id}', '${google}@example.test') on conflict do nothing;
            insert into auth.identities(user_id, provider, provider_id) select '${id}', 'google', '${google}' where not exists (select 1 from auth.identities where user_id = '${id}');
            insert into auth.sessions(id, user_id, created_at) values ('${session}', '${id}', clock_timestamp());`);
          return { sub: id, session_id: session };
        },
        /** Строки ответа. @param {string} query @returns {Promise<any[]>} */
        rows: async (query) => JSON.parse((await go(`select coalesce(json_agg(t), '[]') from (${query}) t`)) || '[]'),
        /** Вызов, как его делает приложение: от имени anon, по именам параметров. Ответы — как у makeRpc.
         * ip — с какого адреса ('' — адреса не видно); без ip запрос не из интернета, и пределов нет.
         * me — вошедший человек (login). @param {string} fn @param {any} body @param {string} [ip] @param {{sub: string, session_id: string}} [me] */
        rpc: async (fn, body, ip, me) => {
          const lit = (/** @type {any} */ v) => (v === null || v === undefined ? 'null' : typeof v === 'number' ? String(v)
            : Array.isArray(v) ? `array[${v.map((x) => `'${String(x).replace(/'/g, "''")}'`).join(', ')}]::text[]` // список строк: так же его понимает и PostgREST
            : `'${String(typeof v === 'object' ? JSON.stringify(v) : v).replace(/'/g, "''")}'${typeof v === 'object' ? '::jsonb' : ''}`);
          const r = await run(db, `${ip === undefined ? '' : `set request.headers = '${JSON.stringify(ip ? { 'cf-connecting-ip': ip } : {})}'; `}${me ? `set request.jwt.claims = '${JSON.stringify(me)}'; set role authenticated` : 'set role anon'}; select to_jsonb(public.${fn}(${Object.entries(body).map(([k, v]) => `${k} => ${lit(v)}`).join(', ')}))`);
          if (r.ok) return { ok: true, data: r.out ? JSON.parse(r.out) : null };
          const limit = /ERROR:\s+limit: (many|room|big)/.exec(r.err)?.[1];
          if (limit) return { ok: false, why: 'предел', status: limit === 'big' ? 413 : 429, firm: limit === 'big', limit, err: r.err };
          const own = /ERROR:\s+owner: (sign|other|left)/.exec(r.err)?.[1];
          if (own) return { ok: false, why: 'не хозяин', status: 403, firm: true, own, err: r.err };
          const status = /function .* does not exist/.test(r.err) ? 404 : /permission denied/.test(r.err) ? 401 : 400;
          return { ok: false, why: `сервер ответил ${status}`, status, err: r.err };
        },
      };
    },
    async stop() {
      proc.kill('SIGINT');
      await new Promise((r) => (proc.exitCode !== null ? r(0) : proc.on('exit', r)));
      rmSync(dir, { recursive: true, force: true });
    },
  };
}
