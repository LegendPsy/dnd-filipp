-- Старые листы на живом сервере до 2026-12-27 (снято с него самого): app-limits.sql меняет только hero_save.
create table public.heroes (
  id text primary key check (id ~ '^[0-9a-f]{32}$'), hero text not null check (hero ~ '^[a-z0-9-]{2,30}$'), data jsonb not null,
  rev bigint not null default 1, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.hero_history (
  n bigserial primary key, hero_id text not null references public.heroes(id) on delete cascade, hero text not null, rev bigint not null,
  data jsonb not null, saved_at timestamptz not null default now());
create index hero_history_by_hero on public.hero_history(hero_id, saved_at desc);
alter table public.heroes enable row level security;
alter table public.hero_history enable row level security;
revoke all on public.heroes, public.hero_history from public, anon, authenticated;

create or replace function public.hero_save(p_id text, p_hero text, p_data jsonb, p_base bigint default 0)
returns bigint language plpgsql security definer set search_path to '' as $function$
declare v_rev bigint; v_last timestamptz;
begin
  if p_id !~ '^[0-9a-f]{32}$' or p_hero !~ '^[a-z0-9-]{2,30}$' then raise exception 'bad hero'; end if;
  if p_data is null or pg_column_size(p_data) > 2000000 then raise exception 'bad data'; end if;
  insert into public.heroes as h(id, hero, data) values (p_id, p_hero, p_data)
  on conflict (id) do update set data = excluded.data, rev = h.rev + 1, updated_at = now()
    where h.hero = excluded.hero
  returning rev into v_rev;
  if v_rev is null then raise exception 'hero mismatch'; end if;
  select max(saved_at) into v_last from public.hero_history where hero_id = p_id;
  if v_last is null or v_last < now() - interval '5 minutes' or p_base < v_rev - 1 then
    insert into public.hero_history(hero_id, hero, rev, data) values (p_id, p_hero, v_rev, p_data);
    delete from public.hero_history where hero_id = p_id and n not in
      (select n from public.hero_history where hero_id = p_id order by n desc limit 500);
  end if;
  return v_rev;
end $function$;

create or replace function public.hero_load(p_id text)
returns jsonb language sql stable security definer set search_path to '' as $function$
  select jsonb_build_object('hero', hero, 'rev', rev, 'data', data, 'updated_at', updated_at)
  from public.heroes where id = p_id
$function$;
revoke all on function public.hero_save(text, text, jsonb, bigint) from public, authenticated;
revoke all on function public.hero_load(text) from public, authenticated;
