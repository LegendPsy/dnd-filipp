-- Аккаунты: чей герой. Вход через Google, почту и пароль хранит вход Supabase (схема auth), здесь только номера.
-- Проект Supabase «dnd-heroes». Применяется ВТОРЫМ: app-limits, app-account, app-heroes, app-party (node tools/sql/all.js).
--
-- Правила:
--   у героя один хозяин (app_heroes.owner) или пока никакого: хозяином становится тот, кто первым вошёл с этим героем на телефоне;
--   героя с хозяином читает, пишет, удаляет и возвращает только хозяин; остальным отказ 'owner: sign' (вы не вошли) или
--     'owner: other' (это герой другого человека), код 403. Героем без хозяина, как и раньше, владеет тот, кто знает его код;
--   хозяину сервер отвечает «удалён» отдельно от «не знаю такого»: по первому ответу телефон стирает свою копию, по второму никогда;
--   удалённый герой хозяина сам не оживает: шаги, пришедшие позже с другого устройства, записываются в него, но вернуть его
--     может только app_hero_back.
--
-- История: 2026-12-27 аккаунты, вход со значка на айфоне через браузер, удаление аккаунта.
begin;

-- Люди. sub — номер человека у Google, он не меняется никогда. По нему герои найдут хозяина и на новом сервере, где у входа
-- будут другие id. Ночная копия берёт эту таблицу, а почты в ней нет.
create table if not exists public.app_people (
  id         uuid primary key,
  sub        text not null unique,
  created_at timestamptz not null default now(),
  left_at    timestamptz              -- попросил удалить аккаунт: 30 дней можно передумать, войдя снова
);

-- Стёртые насовсем герои хозяев: только номер. Телефон, который месяц пролежал без сети, узнаёт, что героя удалили,
-- а не решает, что сервер его потерял.
create table if not exists public.app_gone_ids (
  id    text primary key,
  owner uuid not null,
  at    timestamptz not null default now()
);

alter table public.app_people enable row level security;
alter table public.app_gone_ids enable row level security;
revoke all on public.app_people, public.app_gone_ids from public, anon, authenticated;

-- Отказать чужому: ничего не сделано, телефон услышит слово. sign — войдите, other — герой другого человека, left — аккаунт удалён.
create or replace function public.app_owner_refuse(p_why text)
returns void language plpgsql set search_path = '' as $$
begin
  raise sqlstate 'PT403' using message = 'owner: ' || p_why;
end $$;

-- Кто спрашивает: хозяин или null (не вошёл). При первом запросе человек записывается в app_people.
-- Аккаунт просили удалить: прежние входы больше не действуют, а новый вход значит «передумал», и герои возвращаются.
create or replace function public.app_me()
returns uuid language plpgsql volatile security definer set search_path = '' as $$
declare v_id uuid := auth.uid(); v_sub text; v_left timestamptz; v_old uuid;
begin
  if v_id is null then return null; end if;
  select left_at into v_left from public.app_people where id = v_id;
  if not found then
    select provider_id into v_sub from auth.identities where user_id = v_id and provider = 'google' limit 1;
    if v_sub is null then return null; end if; -- вошёл не через Google: приложение так не умеет
    select id into v_old from public.app_people where sub = v_sub for update;
    if v_old is null then
      insert into public.app_people(id, sub) values (v_id, v_sub) on conflict do nothing;
    else -- тот же человек, а номер входа новый: сервер переехал
      update public.app_people set id = v_id where id = v_old;
      update public.app_heroes set owner = v_id where owner = v_old;
      update public.app_gone_ids set owner = v_id where owner = v_old;
    end if;
    select left_at into v_left from public.app_people where id = v_id;
  end if;
  if v_left is not null then
    if not exists (select 1 from auth.sessions where user_id = v_id and id::text = auth.jwt()->>'session_id' and created_at > v_left) then
      perform public.app_owner_refuse('left');
    end if;
    update public.app_heroes set deleted_at = null where owner = v_id and deleted_at = v_left;
    update public.app_people set left_at = null where id = v_id;
  end if;
  return v_id;
end $$;

-- Можно ли этому человеку трогать героя с таким хозяином; нельзя — отказ.
create or replace function public.app_owner_check(p_owner uuid, p_me uuid)
returns void language plpgsql set search_path = '' as $$
begin
  if p_owner is null or p_owner is not distinct from p_me then return; end if;
  perform public.app_owner_refuse(case when p_me is null then 'sign' else 'other' end);
end $$;

-- ── функции для приложения ──

-- Мои герои. Сначала забирает в аккаунт тех, кого телефон считает своими (p_claim) и у кого ещё нет хозяина.
-- p_have — все герои, которые лежат на телефоне. Ответ:
--   heroes: [{id, rev, at, n, cls, gone}] — имя, классы по уровням; gone — когда удалён (30 дней можно вернуть) или null
--   over:   какие из p_have хозяин удалил, и срок уже вышел
--   other:  какие из p_have принадлежат другому человеку
create or replace function public.app_mine(p_claim text[] default '{}', p_have text[] default '{}')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_me uuid;
begin
  if coalesce(array_length(p_claim, 1), 0) > 1000 or coalesce(array_length(p_have, 1), 0) > 1000 then raise exception 'too many'; end if;
  if not public.app_take('put', public.app_who()) then perform public.app_refuse('many'); end if;
  v_me := public.app_me();
  if v_me is null then perform public.app_owner_refuse('sign'); end if;
  update public.app_heroes set owner = v_me where id = any (p_claim) and owner is null;
  return jsonb_build_object(
    'heroes', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'rev', rev, 'at', updated_at, 'n', data#>>'{who,name}',
        'cls', jsonb_path_query_array(data, '$.build.lv[*].cls'), 'gone', deleted_at) order by updated_at desc)
      from public.app_heroes where owner = v_me and not (deleted_at is not null and public.app_gone_over(deleted_at))), '[]'::jsonb),
    'over', coalesce((select jsonb_agg(id) from (
        select id from public.app_gone_ids where owner = v_me and id = any (p_have)
        union all select id from public.app_heroes where owner = v_me and id = any (p_have) and deleted_at is not null and public.app_gone_over(deleted_at)) x), '[]'::jsonb),
    'other', coalesce((select jsonb_agg(id) from (
        select id from public.app_gone_ids where owner <> v_me and id = any (p_have)
        union all select id from public.app_heroes where owner <> v_me and id = any (p_have)) x), '[]'::jsonb));
end $$;

-- Удалить аккаунт со всеми героями. 30 дней можно передумать (войти снова), потом стирается всё, и вход тоже (app_people_sweep).
create or replace function public.app_account_delete()
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_me uuid; v_at timestamptz := now();
begin
  if not public.app_take('put', public.app_who()) then perform public.app_refuse('many'); end if;
  v_me := public.app_me();
  if v_me is null then perform public.app_owner_refuse('sign'); end if;
  update public.app_heroes set deleted_at = v_at where owner = v_me and deleted_at is null;
  update public.app_people set left_at = v_at where id = v_me;
  return true;
end $$;

-- Стереть аккаунты, чей срок вышел: героев, номера и сам вход (почта, имя, картинка). Зовёт app_hero_sweep.
create or replace function public.app_people_sweep()
returns void language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  for v_id in select id from public.app_people where left_at < now() - interval '30 days' limit 5 for update skip locked loop
    delete from public.app_heroes where owner = v_id;
    delete from public.app_gone_ids where owner = v_id;
    delete from public.app_people where id = v_id;
    delete from auth.users where id = v_id;
  end loop;
end $$;

-- ── вход со значка на айфоне ──
-- Страница Google, открытая со значка, живёт в маленьком окошке и зависает на пароле, а у браузера и у значка память разная.
-- Поэтому человек входит в браузере, а ответ Google браузер оставляет здесь, «у двери». Приложение на значке забирает его своим
-- ключом и входит само. Ключ (64 знака) знает только значок; в адрес для браузера уходит лишь его отпечаток (sha256).
-- Ответ лежит до 10 минут и забирается один раз. Своя схема, а не public: в ночную копию эта таблица не попадает.
create schema if not exists app_in;
revoke all on schema app_in from public, anon, authenticated;
create table if not exists app_in.doors (
  id    text primary key check (id ~ '^[0-9a-f]{64}$'),
  token text not null check (length(token) <= 6000),
  nonce text not null check (length(nonce) <= 200),
  at    timestamptz not null default now()
);
alter table app_in.doors enable row level security;

create or replace function public.app_door_put(p_door text, p_token text, p_nonce text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_who text := public.app_who();
begin
  if not public.app_take('put', v_who, length(p_token)) or not public.app_take('door', v_who) then perform public.app_refuse('many'); end if;
  delete from app_in.doors where at < now() - interval '10 minutes';
  insert into app_in.doors(id, token, nonce) values (p_door, p_token, p_nonce)
  on conflict (id) do update set token = excluded.token, nonce = excluded.nonce, at = now();
  return true;
end $$;

-- Забрать: {token, nonce} или null — пока никто не вошёл (или прошло больше 10 минут).
create or replace function public.app_door_take(p_key text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_r jsonb;
begin
  if p_key is null or p_key !~ '^[0-9a-f]{64}$' then raise exception 'bad key'; end if;
  if not public.app_take('put', public.app_who()) then perform public.app_refuse('many'); end if;
  delete from app_in.doors where at < now() - interval '10 minutes';
  delete from app_in.doors where id = encode(sha256(convert_to(p_key, 'UTF8')), 'hex')
    returning jsonb_build_object('token', token, 'nonce', nonce) into v_r;
  return v_r;
end $$;

revoke all on function public.app_owner_refuse(text) from public, anon, authenticated;
revoke all on function public.app_me() from public, anon, authenticated;
revoke all on function public.app_owner_check(uuid, uuid) from public, anon, authenticated;
revoke all on function public.app_people_sweep() from public, anon, authenticated;
revoke all on function public.app_mine(text[], text[]) from public, anon;
revoke all on function public.app_account_delete() from public, anon;
revoke all on function public.app_door_put(text, text, text) from public;
revoke all on function public.app_door_take(text) from public;
grant execute on function public.app_mine(text[], text[]) to authenticated;
grant execute on function public.app_account_delete() to authenticated;
grant execute on function public.app_door_put(text, text, text) to anon, authenticated;
grant execute on function public.app_door_take(text) to anon, authenticated;
commit;
