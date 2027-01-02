-- Сохранения героев приложения. Проект Supabase «dnd-heroes».
-- Только свои таблицы app_*: таблицы старых листов (heroes, hero_history) и их функции не трогаем.
--
-- Файл целиком описывает то, что должно быть на сервере, и переживает повторный запуск: лишнего не создаёт,
-- уже переведённых героев второй раз не трогает. Применяется целиком или никак (begin … commit).
-- Сначала app-limits.sql и app-account.sql. Владельцу отдаётся один файл из четырёх (они + app-heroes + app-party): node tools/sql/all.js.
--
-- История: D4 (2026-12-05), мягкое удаление (2026-12-05), портреты отдельно (2026-12-26), звонок «есть новое» (2026-12-26),
--          пределы (2026-12-27), удалённый герой: 30 дней можно вернуть, потом стирается (2026-12-27),
--          хозяин героя (2026-12-27), запись, поверх которой легла новая, в ответе (2027-01-02).
begin;

-- ── звонок «есть новое» ──
-- Телефоны слушают канал (Supabase Realtime, Broadcast из базы). В звонке только номер версии: ни хитов, ни имён,
-- ни кода героя. Новое телефон забирает сам, своим ключом. Канал закрытый: слушать может тот, кто знает имя,
-- звонить — только сервер (правила на запись нет). Имя длинное и случайное, отдаётся только хозяину героя и участнику партии.
create or replace function public.app_new_ch()
returns text language sql volatile set search_path = '' as $$
  select 'app-' || replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
$$;

-- app.to — место того, кому прислали вещь (app_party_apply): только его телефон спросит новое, не дожидаясь открытой «Партии».
-- Позвонить. Звонок не обязателен: сломается он — сохранение всё равно проходит (телефоны спросят сами).
create or replace function public.app_ring(p_ch text, p_v bigint)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform realtime.send(jsonb_strip_nulls(jsonb_build_object('v', p_v, 'to', nullif(current_setting('app.to', true), ''))), 'new', p_ch, true);
exception when others then null;
end $$;

do $$
begin
  if to_regclass('realtime.messages') is not null then
    execute 'drop policy if exists "app: listen" on realtime.messages';
    execute $p$create policy "app: listen" on realtime.messages for select to anon
      using (extension = 'broadcast' and (select realtime.topic()) ~ '^app-[0-9a-f]{64}$')$p$;
  end if;
end $$;

create table if not exists public.app_heroes (
  id         text primary key check (id ~ '^[0-9a-f]{32}$'),
  data       jsonb not null,             -- герой БЕЗ портрета (портрет в app_hero_pics)
  fmt        int not null default 1,
  rev        bigint not null default 1,
  owner      uuid,                       -- хозяин (app_people), null — ещё никто не вошёл с этим героем
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.app_heroes add column if not exists deleted_at timestamptz;
alter table public.app_heroes add column if not exists pic text;          -- отпечаток портрета, null — портрета нет
alter table public.app_heroes add column if not exists ch text not null default public.app_new_ch();  -- канал героя: его слушают устройства хозяина

create index if not exists app_heroes_owner on public.app_heroes(owner) where owner is not null;
create index if not exists app_heroes_gone on public.app_heroes(deleted_at) where deleted_at is not null;

create table if not exists public.app_hero_history (
  n        bigserial primary key,
  hero_id  text not null references public.app_heroes(id) on delete cascade,
  rev      bigint not null,
  data     jsonb not null,
  why      text not null,                -- new | time | conflict | deleted
  saved_at timestamptz not null default now()
);
alter table public.app_hero_history add column if not exists pic text;
create index if not exists app_hero_history_hero on public.app_hero_history(hero_id, n desc);

-- Портреты: картинка лежит один раз, сколько бы раз героя ни сохраняли. mark — отпечаток картинки (sha256 от её текста).
-- Ключ вместе с кодом героя: чужой портрет по одному отпечатку не получить.
create table if not exists public.app_hero_pics (
  hero_id  text not null references public.app_heroes(id) on delete cascade,
  mark     text not null check (mark ~ '^[0-9a-f]{64}$'),
  pic      text not null check (length(pic) <= 500000),
  saved_at timestamptz not null default now(),
  primary key (hero_id, mark)
);

alter table public.app_heroes enable row level security;
alter table public.app_hero_history enable row level security;
alter table public.app_hero_pics enable row level security;
revoke all on public.app_heroes, public.app_hero_history, public.app_hero_pics from public, anon, authenticated;

-- ── внутренние помощники (снаружи не вызываются) ──

create or replace function public.app_pic_mark(p_pic text)
returns text language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to(p_pic, 'UTF8')), 'hex')
$$;

-- Портрет внутри записи героя (так шлют старые телефоны и так портрет приходит впервые), иначе null.
create or replace function public.app_pic_in(p_data jsonb)
returns text language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(p_data#>'{who,portrait}') = 'string' and p_data#>>'{who,portrait}' <> '' then p_data#>>'{who,portrait}' end
$$;

-- Герой с портретом на месте. Портрет уже внутри или его нет — запись как есть.
create or replace function public.app_hero_full(p_id text, p_data jsonb, p_pic text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select jsonb_set(p_data, '{who,portrait}', to_jsonb(p.pic)) from public.app_hero_pics p
      where p.hero_id = p_id and p.mark = p_pic and public.app_pic_in(p_data) is null and jsonb_typeof(p_data->'who') = 'object'),
    p_data)
$$;

-- История героя: не больше 300 записей, 3 МБ и 8 портретов. Первая запись каждого дня (60 дней) уходит последней: сколько бы
-- раз героя ни переписали сегодня, вчерашний и прошлые дни остаются. p_mark — портрет, который у героя сейчас.
create or replace function public.app_history_trim(p_id text, p_mark text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_old text[];
begin
  delete from public.app_hero_history where hero_id = p_id and n in (
    select n from (
      select n, row_number() over w as r, sum(size) over w as s from (
        select n, pg_column_size(data) as size, saved_at > now() - interval '60 days' and n = min(n) over (partition by date_trunc('day', saved_at)) as first
        from public.app_hero_history where hero_id = p_id) a
      window w as (order by first desc, n desc)) b
    where r > 300 or s > 3000000);
  select array_agg(mark) into v_old from (
    select mark from public.app_hero_pics where hero_id = p_id order by (mark is not distinct from p_mark) desc, saved_at desc offset 8) x;
  if v_old is not null then
    update public.app_hero_history set pic = null where hero_id = p_id and pic = any (v_old);
    delete from public.app_hero_pics where hero_id = p_id and mark = any (v_old);
  end if;
end $$;

-- Удалённый герой лежит 30 дней (его можно вернуть, app_hero_back), потом стирается насовсем: с историей, портретами и местом
-- в партии. Кто удалён до этой правки, тому 30 дней идут с неё: раньше вернуть было нечем.
create or replace function public.app_gone_over(p_at timestamptz)
returns boolean language sql stable set search_path = '' as $$
  select greatest(p_at, timestamptz '2026-12-28 00:00:00+00') < now() - interval '30 days'
$$;

-- Стереть тех, чей срок вышел. Своих часов у бесплатного сервера нет: зовут app_hero_save (не чаще раза в 5 минут на героя) и
-- app_hero_delete. Занятого другим запросом пропускаем, сотрётся в следующий раз; сломалось — сохранение всё равно проходит.
-- От героя хозяина остаётся номер (app_gone_ids): другим его устройствам надо ответить «удалён», а не «не знаю».
create or replace function public.app_hero_sweep()
returns void language plpgsql security definer set search_path = '' as $$
begin
  with x as (
    delete from public.app_heroes where id in (
      select id from public.app_heroes where deleted_at is not null and public.app_gone_over(deleted_at) order by deleted_at limit 20 for update skip locked)
    returning id, owner)
  insert into public.app_gone_ids(id, owner) select id, owner from x where owner is not null on conflict do nothing;
  perform public.app_people_sweep();
exception when others then null;
end $$;

-- ── перевод того, что уже лежит: портреты героев и истории уходят в app_hero_pics ──
-- На время перевода запись закрыта (доли секунды): сохранение, пришедшее в этот миг, подождёт и ляжет следом.
lock table public.app_heroes, public.app_hero_history in share row exclusive mode;

insert into public.app_hero_pics(hero_id, mark, pic)
select distinct on (x.id, public.app_pic_mark(x.pic)) x.id, public.app_pic_mark(x.pic), x.pic
from (select id, public.app_pic_in(data) as pic from public.app_heroes
      union all
      select hero_id, public.app_pic_in(data) from public.app_hero_history) x
where x.pic is not null
on conflict do nothing;

update public.app_heroes set pic = public.app_pic_mark(public.app_pic_in(data)), data = data #- '{who,portrait}'
 where public.app_pic_in(data) is not null;
update public.app_hero_history set pic = public.app_pic_mark(public.app_pic_in(data)), data = data #- '{who,portrait}'
 where public.app_pic_in(data) is not null;

-- Перевод сверяет сам себя: у каждой записи с отпечатком картинка на месте и отпечаток её. Нет — весь файл откатывается.
do $$
begin
  if exists (select 1 from (select id, pic from public.app_heroes union all select hero_id, pic from public.app_hero_history) x
             where x.pic is not null and not exists (
               select 1 from public.app_hero_pics p where p.hero_id = x.id and p.mark = x.pic and public.app_pic_mark(p.pic) = p.mark))
  then raise exception 'портреты переведены не полностью, ничего не изменено'; end if;
end $$;

-- Героя сохранили — звонок его устройствам (второй телефон, планшет). Удаление версии не меняет и не звонит.
create or replace function public.app_hero_rang()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform public.app_ring(new.ch, new.rev);
  return null;
end $$;
drop trigger if exists app_hero_ring on public.app_heroes;
create trigger app_hero_ring after update of rev on public.app_heroes
  for each row when (old.rev is distinct from new.rev) execute function public.app_hero_rang();

-- ── функции для приложения ──

-- Записать героя. p_base — ревизия, от которой телефон считал свою запись.
-- Если на сервере уже другая ревизия (писало другое устройство), прежняя запись сервера уходит в историю
-- (why = conflict), новая встаёт сверху: ничего не теряется. Ответ {rev, conflict, ch}; ch — канал героя.
-- При споре в ответе ещё was — та самая прежняя запись без портрета: телефон прибавит к своей перекладывания с партией, которых не видел (engine/store/session.js, settleForks).
-- Портрет: лежит в p_data (старые телефоны, новая картинка) — сервер сам вынимает его в app_hero_pics;
-- p_pic — отпечаток вместо картинки: «портрет прежний». Такого у сервера нет → {no: 'pic'}, НИЧЕГО не записано,
-- телефон шлёт героя ещё раз, с картинкой.
-- Хозяин (app-account.sql): вошедший, который пишет героя без хозяина, им становится; чужому отказ. Герой хозяина удалён —
-- запись ложится в него, но он остаётся удалённым, в ответе gone: true. Стёрт насовсем — {gone: true, over: true}, не записано.
-- Пределы (app-limits.sql): портрет до 500 000 знаков, остальной герой до 200 000 байт, новые герои и новое место на сервере —
-- по счёту с одного адреса. Отказ ничего не меняет; код ошибки и слово — app_refuse.
-- Прежнюю функцию без p_pic убираем: две функции с одним именем сервер не смог бы различить. Старые телефоны
-- вызывают новую так же, как прежнюю.
drop function if exists public.app_hero_save(text, jsonb, bigint);
create or replace function public.app_hero_save(p_id text, p_data jsonb, p_base bigint default 0, p_pic text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_cur bigint; v_old jsonb; v_oldpic text; v_last timestamptz; v_rev bigint; v_fmt int; v_conf boolean := false;
  v_face text; v_mark text; v_data jsonb; v_ch text; v_who text := public.app_who(); v_grow bigint := 0; v_time boolean := false; v_room boolean;
  v_me uuid; v_owner uuid; v_gone timestamptz;
begin
  if p_id is null or p_id !~ '^[0-9a-f]{32}$' then raise exception 'bad id'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' then raise exception 'bad data'; end if;
  if coalesce(p_data->>'fmt', '') !~ '^[0-9]{1,4}$' then raise exception 'bad fmt'; end if;
  v_fmt := (p_data->>'fmt')::int;
  v_face := public.app_pic_in(p_data);
  v_data := case when v_face is null then p_data else p_data #- '{who,portrait}' end;
  if length(v_face) > 500000 or pg_column_size(v_data) > 200000 then perform public.app_refuse('big'); end if;
  if not public.app_take('put', v_who, pg_column_size(p_data)) then perform public.app_refuse('many'); end if;
  v_mark := case when v_face is null then p_pic else public.app_pic_mark(v_face) end;

  v_me := public.app_me();
  select rev, data, pic, owner, deleted_at into v_cur, v_old, v_oldpic, v_owner, v_gone from public.app_heroes where id = p_id for update;
  if v_cur is null then select owner into v_owner from public.app_gone_ids where id = p_id; end if;
  perform public.app_owner_check(v_owner, v_me);
  if v_cur is null and v_owner is not null then return jsonb_build_object('gone', true, 'over', true); end if;
  if v_owner is null then v_gone := null; end if; -- герой без хозяина оживает, как и раньше, когда им сыграли
  if v_face is null and v_mark is not null
     and not exists (select 1 from public.app_hero_pics where hero_id = p_id and mark = v_mark) then
    return jsonb_build_object('no', 'pic');
  end if;

  -- что останется лежать: новый герой, новая картинка, строка истории. Места мало — старое бережём, нового не берём
  v_room := v_who is null or public.app_room();
  if v_cur is null then
    if not public.app_take('new', v_who) then perform public.app_refuse('many'); end if;
    v_grow := pg_column_size(v_data);
  else
    if coalesce(p_base, 0) <> v_cur then v_grow := pg_column_size(v_old); end if;
    select max(saved_at) into v_last from public.app_hero_history where hero_id = p_id and why not in ('conflict', 'deleted');
    v_time := v_room and (v_last is null or v_last < now() - interval '5 minutes');
  end if;
  if v_face is not null and not exists (select 1 from public.app_hero_pics where hero_id = p_id and mark = v_mark) then
    v_grow := v_grow + length(v_face);
    if not v_room then perform public.app_refuse('room'); end if;
  end if;
  if not v_room and (v_cur is null or pg_column_size(v_data) > 60000) then perform public.app_refuse('room'); end if;
  if v_grow > 0 and not public.app_take('grow', v_who, v_grow) then perform public.app_refuse('many'); end if;
  if v_time then v_time := public.app_take('grow', v_who, pg_column_size(v_data)); end if;

  if v_cur is null then
    insert into public.app_heroes(id, data, fmt, pic, owner) values (p_id, v_data, v_fmt, v_mark, v_me) returning ch into v_ch;
    v_rev := 1;
  else
    if coalesce(p_base, 0) <> v_cur then
      v_conf := true;
      insert into public.app_hero_history(hero_id, rev, data, why, pic) values (p_id, v_cur, v_old, 'conflict', v_oldpic);
    end if;
    v_rev := v_cur + 1;
    update public.app_heroes set data = v_data, fmt = v_fmt, pic = v_mark, rev = v_rev, updated_at = now(), deleted_at = v_gone, owner = coalesce(owner, v_me)
      where id = p_id returning ch into v_ch;
  end if;
  if v_face is not null then
    insert into public.app_hero_pics(hero_id, mark, pic) values (p_id, v_mark, v_face) on conflict do nothing;
  end if;

  if v_cur is null then
    insert into public.app_hero_history(hero_id, rev, data, why, pic) values (p_id, 1, v_data, 'new', v_mark);
  else
    if v_time then
      insert into public.app_hero_history(hero_id, rev, data, why, pic) values (p_id, v_rev, v_data, 'time', v_mark);
    end if;
    if v_time or v_conf then perform public.app_history_trim(p_id, v_mark); end if;
    if v_time then perform public.app_hero_sweep(); end if;
    -- картинка, которой нет ни у героя, ни в его истории, больше не нужна
    delete from public.app_hero_pics p where p.hero_id = p_id and p.mark is distinct from v_mark
      and not exists (select 1 from public.app_hero_history h where h.hero_id = p_id and h.pic = p.mark);
  end if;
  return jsonb_build_object('rev', v_rev, 'conflict', v_conf, 'ch', v_ch) || case when v_conf then jsonb_build_object('was', v_old) else '{}'::jsonb end || case when v_gone is null then '{}'::jsonb else '{"gone": true}'::jsonb end;
end $$;

-- Прочитать героя: {rev, data, updated_at, ch} или null, если такого нет. Портрет на месте.
-- Хозяину удалённого: {gone: true, rev}, стёртого насовсем: {gone: true, over: true}. Чужому отказ (app-account.sql).
-- p_rev — версия, которая уже есть у телефона: новее нет → {same: true, rev, ch} без героя.
-- p_pic — отпечаток портрета, который у телефона уже есть: портрет тот же → герой без картинки и pic вместо неё.
-- Прежнюю функцию с одним параметром убираем (две с одним именем сервер не различит); старые телефоны зовут новую так же.
drop function if exists public.app_hero_load(text);
create or replace function public.app_hero_load(p_id text, p_rev bigint default null, p_pic text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_me uuid := public.app_me(); v_h public.app_heroes; v_owner uuid;
begin
  select * into v_h from public.app_heroes where id = p_id;
  if v_h.id is null then select owner into v_owner from public.app_gone_ids where id = p_id; else v_owner := v_h.owner; end if;
  perform public.app_owner_check(v_owner, v_me);
  if v_h.id is null then return case when v_owner is not null then '{"gone": true, "over": true}'::jsonb end; end if;
  if v_h.deleted_at is not null then return case when v_owner is not null then jsonb_build_object('gone', true, 'rev', v_h.rev) end; end if;
  return jsonb_build_object('rev', v_h.rev, 'ch', v_h.ch) || case
    when v_h.rev = p_rev then jsonb_build_object('same', true)
    when v_h.pic = p_pic then jsonb_build_object('data', v_h.data, 'pic', v_h.pic, 'updated_at', v_h.updated_at)
    else jsonb_build_object('data', public.app_hero_full(v_h.id, v_h.data, v_h.pic), 'updated_at', v_h.updated_at) end;
end $$;

-- Удалить героя: запись помечается deleted_at и больше не отдаётся, копия уходит в историю (why = deleted). 30 дней его можно
-- вернуть, потом он стирается насовсем (app_hero_sweep).
-- Другие устройства хозяина услышат звонок, спросят и узнают, что героя нет. Герой без хозяина возвращается сам, если другое
-- устройство ещё играет им и сохраняет его (deleted_at снимается).
-- true — был и помечен удалённым, false — такого нет (или уже удалён).
create or replace function public.app_hero_delete(p_id text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_rev bigint; v_data jsonb; v_pic text; v_ch text; v_me uuid;
begin
  if p_id is null or p_id !~ '^[0-9a-f]{32}$' then raise exception 'bad id'; end if;
  if not public.app_take('put', public.app_who()) then perform public.app_refuse('many'); end if;
  v_me := public.app_me();
  perform public.app_owner_check(owner, v_me) from public.app_heroes where id = p_id;
  update public.app_heroes set deleted_at = now() where id = p_id and deleted_at is null returning rev, data, pic, ch into v_rev, v_data, v_pic, v_ch;
  if v_rev is null then return false; end if;
  insert into public.app_hero_history(hero_id, rev, data, why, pic) values (p_id, v_rev, v_data, 'deleted', v_pic);
  perform public.app_history_trim(p_id, v_pic);
  perform public.app_hero_sweep();
  perform public.app_ring(v_ch, v_rev + 1);
  return true;
end $$;

-- Вернуть удалённого: снова живой, в той же партии (если там есть место). Ответ как у app_hero_load; null — срок вышел или
-- такого героя нет. Его уже вернули (другое устройство сыграло) — просто отдаём.
create or replace function public.app_hero_back(p_id text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_me uuid;
begin
  if p_id is null or p_id !~ '^[0-9a-f]{32}$' then raise exception 'bad id'; end if;
  if not public.app_take('put', public.app_who()) then perform public.app_refuse('many'); end if;
  v_me := public.app_me();
  perform public.app_owner_check(owner, v_me) from (
    select owner from public.app_heroes where id = p_id union all select owner from public.app_gone_ids where id = p_id) x;
  delete from public.app_gone_ids where id = p_id; -- стёрт насовсем, а на телефоне осталась копия: она вернётся как новый герой
  update public.app_heroes set deleted_at = null where id = p_id and deleted_at is not null and not public.app_gone_over(deleted_at);
  return public.app_hero_load(p_id);
end $$;

-- снаружи видны только четыре функции для приложения
revoke all on function public.app_new_ch() from public, anon, authenticated;
revoke all on function public.app_ring(text, bigint) from public, anon, authenticated;
revoke all on function public.app_hero_rang() from public, anon, authenticated;
revoke all on function public.app_history_trim(text, text) from public, anon, authenticated;
revoke all on function public.app_gone_over(timestamptz) from public, anon, authenticated;
revoke all on function public.app_hero_sweep() from public, anon, authenticated;
revoke all on function public.app_pic_mark(text) from public, anon, authenticated;
revoke all on function public.app_pic_in(jsonb) from public, anon, authenticated;
revoke all on function public.app_hero_full(text, jsonb, text) from public, anon, authenticated;
revoke all on function public.app_hero_save(text, jsonb, bigint, text) from public;
revoke all on function public.app_hero_load(text, bigint, text) from public;
revoke all on function public.app_hero_delete(text) from public;
revoke all on function public.app_hero_back(text) from public;
grant execute on function public.app_hero_save(text, jsonb, bigint, text) to anon, authenticated;
grant execute on function public.app_hero_load(text, bigint, text) to anon, authenticated;
grant execute on function public.app_hero_delete(text) to anon, authenticated;
grant execute on function public.app_hero_back(text) to anon, authenticated;

-- сервер сразу узнаёт новый вид функций
notify pgrst, 'reload schema';
commit;
