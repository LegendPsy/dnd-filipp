-- Пределы сервера: сколько можно записать за час и за день с одного адреса, каким большим бывает герой и когда новое
-- больше не берём, чтобы у нынешних героев всегда было место. Проект Supabase «dnd-heroes». Применяется ПЕРВЫМ из четырёх:
-- app-limits, app-account, app-heroes, app-party (node tools/sql/all.js).
--
-- Живой вечер шести игроков за одним Wi-Fi (для сервера это один адрес) в пределы не упирается, запас в разы.
-- Все числа — в app_limit_of и app_room_mb, больше нигде.
--
-- Отказ приходит телефону словом: 'limit: many' (слишком часто, позже пройдёт само), 'limit: room' (на сервере мало места),
-- 'limit: big' (герой слишком большой). Первые два с кодом 429: и прежние приложения попробуют ещё раз сами.
-- Герой в это время цел на телефоне.
--
-- История: 2026-12-27 пределы, новый код партии.
begin;

-- Счётчики. who — отпечаток адреса (сам адрес не хранится; соль каждый день новая) или код героя. Живут два дня.
-- unlogged: после сбоя сервера счёт начнётся сначала, зато запись ничего не стоит.
create unlogged table if not exists public.app_limits (
  what text not null,
  who  text not null,
  per  text not null check (per in ('hour', 'day')),
  slot timestamptz not null,
  n    bigint not null default 0,   -- сколько раз
  size bigint not null default 0,   -- сколько байт
  primary key (what, who, per, slot)
);
alter table public.app_limits enable row level security;
revoke all on public.app_limits from public, anon, authenticated;

-- Сами пределы. n — раз, size — байт; null — не считаем.
--   put  — любая запись;  grow — то, что остаётся лежать (новый герой, новый портрет, строка истории);
--   new  — новые герои;   join — попытки войти в партию;   make — новые партии;   door — вход в браузере для значка;   hero-code — новый код своей партии.
create or replace function public.app_limit_of(p_what text)
returns table (per text, n bigint, size bigint) language sql immutable set search_path = '' as $$
  select v.per, v.n, v.size from (values
    ('put',  'hour', 12000::bigint, 200000000::bigint),
    ('put',  'day',  40000,         null),
    ('grow', 'day',  null,          40000000),
    ('new',  'hour', 80,            null),
    ('new',  'day',  200,           null),
    ('join', 'hour', 60,            null),
    ('join', 'day',  200,           null),
    ('make', 'hour', 30,            null),
    ('door', 'hour', 120,           null),
    ('hero-join', 'hour', 20,       null),
    ('hero-make', 'hour', 10,       null),
    ('hero-code', 'hour', 10,       null)) as v(what, per, n, size)
  where v.what = p_what
$$;

-- База больше этого (в мегабайтах) — нового не берём. Бесплатный сервер закрывает запись всем на 500.
create or replace function public.app_room_mb()
returns int language sql immutable set search_path = '' as $$ select 300 $$;

create or replace function public.app_room()
returns boolean language sql volatile set search_path = '' as $$
  select pg_database_size(current_database()) < public.app_room_mb() * 1048576::bigint
$$;

-- Отпечаток адреса, с которого пришёл запрос. null — запрос не из интернета (редактор SQL, возврат из копии): без пределов.
-- Адрес берём из заголовка, который ставит сама сеть перед сервером: подделать его, прислав свой, нельзя.
-- У IPv6 один дом — это вся сеть /64. Адреса не видно — все такие запросы считаются вместе ('?').
create or replace function public.app_who()
returns text language plpgsql volatile security definer set search_path = '' as $$
declare v_h text := nullif(current_setting('request.headers', true), ''); v_ip inet; v_day timestamptz := date_trunc('day', now()); v_salt text;
begin
  if v_h is null then return null; end if;
  begin
    v_ip := btrim(v_h::jsonb->>'cf-connecting-ip')::inet;
  exception when others then v_ip := null;
  end;
  if v_ip is null then return '?'; end if;
  v_ip := case when family(v_ip) = 6 then network(set_masklen(v_ip, 64))::inet else set_masklen(v_ip, 32) end;
  select who into v_salt from public.app_limits where what = 'salt' and slot = v_day limit 1;
  if v_salt is null then
    perform pg_advisory_xact_lock(hashtext('app_limits salt')); -- двое первых за день не заведут две соли
    select who into v_salt from public.app_limits where what = 'salt' and slot = v_day limit 1;
    if v_salt is null then
      v_salt := gen_random_uuid()::text;
      insert into public.app_limits(what, who, per, slot) values ('salt', v_salt, 'day', v_day);
      delete from public.app_limits where slot < v_day - interval '1 day';
    end if;
  end if;
  return left(encode(sha256(convert_to(v_salt || v_ip::text, 'UTF8')), 'hex'), 24);
end $$;

-- Посчитать и сказать, помещается ли в предел. p_who — отпечаток адреса или код героя; null — без пределов.
-- Счётчик 'put' каждая функция берёт раньше героя и партии: тогда два запроса не ждут друг друга по кругу.
create or replace function public.app_take(p_what text, p_who text, p_size bigint default 0)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_l record; v_n bigint; v_size bigint; v_ok boolean := true;
begin
  if p_who is null then return true; end if;
  for v_l in select * from public.app_limit_of(p_what) order by per loop
    insert into public.app_limits as l(what, who, per, slot, n, size) values (p_what, p_who, v_l.per, date_trunc(v_l.per, now()), 1, p_size)
    on conflict (what, who, per, slot) do update set n = l.n + 1, size = l.size + excluded.size
    returning l.n, l.size into v_n, v_size;
    if v_n > v_l.n or v_size > v_l.size then v_ok := false; end if;
  end loop;
  return v_ok;
end $$;

-- Отказать: ничего не записано, телефон услышит слово.
create or replace function public.app_refuse(p_why text)
returns void language plpgsql set search_path = '' as $$
begin
  if p_why = 'big' then raise sqlstate 'PT413' using message = 'limit: big'; end if;
  raise sqlstate 'PT429' using message = 'limit: ' || p_why;
end $$;

-- Для ночной проверки: сколько занято и кто сегодня или вчера дошёл до предела. Адресов здесь нет.
create or replace function public.app_watch()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'mb', pg_database_size(current_database()) / 1048576, 'max_mb', public.app_room_mb(),
    'hit', coalesce((select jsonb_object_agg(what, k) from (
      select l.what, count(*) k from public.app_limits l join lateral public.app_limit_of(l.what) m on m.per = l.per
      where l.n >= m.n or l.size >= m.size * 0.9 group by 1) x), '{}'::jsonb))
$$;

revoke all on function public.app_limit_of(text) from public, anon, authenticated;
revoke all on function public.app_room_mb() from public, anon, authenticated;
revoke all on function public.app_room() from public, anon, authenticated;
revoke all on function public.app_who() from public, anon, authenticated;
revoke all on function public.app_take(text, text, bigint) from public, anon, authenticated;
revoke all on function public.app_refuse(text) from public, anon, authenticated;
revoke all on function public.app_watch() from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'dnd_backup') then grant execute on function public.app_watch() to dnd_backup; end if;
end $$;

-- ── старые листы (sheet/, aradia/, maks/) ──
-- Их таблицы не трогаем, у функции записи появляются те же пределы. На сервере без старых листов её не заводим.
do $do$ begin
  if to_regclass('public.heroes') is null then return; end if;
  execute $f$
create or replace function public.hero_save(p_id text, p_hero text, p_data jsonb, p_base bigint default 0)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_rev bigint; v_last timestamptz; v_who text := public.app_who(); v_size bigint := pg_column_size(p_data); v_new boolean;
begin
  if p_id !~ '^[0-9a-f]{32}$' or p_hero !~ '^[a-z0-9-]{2,30}$' then raise exception 'bad hero'; end if;
  if p_data is null then raise exception 'bad data'; end if;
  if v_size > 200000 then perform public.app_refuse('big'); end if;
  if not public.app_take('put', v_who, v_size) then perform public.app_refuse('many'); end if;
  v_new := not exists (select 1 from public.heroes where id = p_id);
  if v_new and v_who is not null then
    if not public.app_room() then perform public.app_refuse('room'); end if;
    if not public.app_take('new', v_who) then perform public.app_refuse('many'); end if;
  end if;
  insert into public.heroes as h(id, hero, data) values (p_id, p_hero, p_data)
  on conflict (id) do update set data = excluded.data, rev = h.rev + 1, updated_at = now()
    where h.hero = excluded.hero
  returning rev into v_rev;
  if v_rev is null then raise exception 'hero mismatch'; end if;
  select max(saved_at) into v_last from public.hero_history where hero_id = p_id;
  if v_last is null or v_last < now() - interval '5 minutes' or p_base < v_rev - 1 then
    if not public.app_take('grow', v_who, v_size) then perform public.app_refuse('many'); end if;
    insert into public.hero_history(hero_id, hero, rev, data) values (p_id, p_hero, v_rev, p_data);
    delete from public.hero_history where hero_id = p_id and n in (
      select n from (
        select n, row_number() over w as r, sum(size) over w as s from (
          select n, pg_column_size(data) as size, saved_at > now() - interval '60 days' and n = min(n) over (partition by date_trunc('day', saved_at)) as first
          from public.hero_history where hero_id = p_id) a
        window w as (order by first desc, n desc)) b
      where r > 500 or s > 3000000);
  end if;
  return v_rev;
end $$
  $f$;
end $do$;

commit;
