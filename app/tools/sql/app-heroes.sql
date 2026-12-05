-- Сохранения героев приложения (тред D4). Проект Supabase «dnd-heroes».
-- Только свои таблицы app_*: таблицы старых листов (heroes, hero_history) и их функции не трогаем.
-- Применено миграцией app_heroes_d4 (2026-12-05). Правка: новой миграцией, этот файл обновить.

create table if not exists public.app_heroes (
  id         text primary key check (id ~ '^[0-9a-f]{32}$'),
  data       jsonb not null,
  fmt        int not null default 1,
  rev        bigint not null default 1,
  owner      uuid,                       -- место под владельца (вход во второй волне), пока пусто
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.app_hero_history (
  n        bigserial primary key,
  hero_id  text not null references public.app_heroes(id) on delete cascade,
  rev      bigint not null,
  data     jsonb not null,
  why      text not null,                -- new | time | conflict
  saved_at timestamptz not null default now()
);
create index if not exists app_hero_history_hero on public.app_hero_history(hero_id, n desc);

alter table public.app_heroes enable row level security;
alter table public.app_hero_history enable row level security;
revoke all on public.app_heroes, public.app_hero_history from anon, authenticated;

-- Записать героя. p_base — ревизия, от которой телефон считал свою запись.
-- Если на сервере уже другая ревизия (писало другое устройство), прежняя запись сервера уходит в историю
-- (why = conflict), новая встаёт сверху: ничего не теряется. Ответ {rev, conflict}.
create or replace function public.app_hero_save(p_id text, p_data jsonb, p_base bigint default 0)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_cur bigint; v_old jsonb; v_last timestamptz; v_rev bigint; v_fmt int; v_conf boolean := false;
begin
  if p_id is null or p_id !~ '^[0-9a-f]{32}$' then raise exception 'bad id'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' or pg_column_size(p_data) > 500000 then raise exception 'bad data'; end if;
  if coalesce(p_data->>'fmt', '') !~ '^[0-9]{1,4}$' then raise exception 'bad fmt'; end if;
  v_fmt := (p_data->>'fmt')::int;
  select rev, data into v_cur, v_old from public.app_heroes where id = p_id for update;
  if v_cur is null then
    insert into public.app_heroes(id, data, fmt) values (p_id, p_data, v_fmt);
    v_rev := 1;
    insert into public.app_hero_history(hero_id, rev, data, why) values (p_id, 1, p_data, 'new');
  else
    if coalesce(p_base, 0) <> v_cur then
      v_conf := true;
      insert into public.app_hero_history(hero_id, rev, data, why) values (p_id, v_cur, v_old, 'conflict');
    end if;
    v_rev := v_cur + 1;
    update public.app_heroes set data = p_data, fmt = v_fmt, rev = v_rev, updated_at = now() where id = p_id;
    select max(saved_at) into v_last from public.app_hero_history where hero_id = p_id and why <> 'conflict';
    if v_last is null or v_last < now() - interval '5 minutes' then
      insert into public.app_hero_history(hero_id, rev, data, why) values (p_id, v_rev, p_data, 'time');
    end if;
    delete from public.app_hero_history where hero_id = p_id and n not in
      (select n from public.app_hero_history where hero_id = p_id order by n desc limit 300);
  end if;
  return jsonb_build_object('rev', v_rev, 'conflict', v_conf);
end $$;

-- Прочитать героя: {rev, data, updated_at} или null, если такого нет.
create or replace function public.app_hero_load(p_id text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('rev', rev, 'data', data, 'updated_at', updated_at)
  from public.app_heroes where id = p_id
$$;

revoke all on function public.app_hero_save(text, jsonb, bigint) from public;
revoke all on function public.app_hero_load(text) from public;
grant execute on function public.app_hero_save(text, jsonb, bigint) to anon, authenticated;
grant execute on function public.app_hero_load(text) to anon, authenticated;
