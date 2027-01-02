-- Партия героев (правая шторка «Партия», 2026-12-12). Проект Supabase «dnd-heroes».
-- Партия = несколько героев разных игроков на их телефонах. Её находят по коду из 6 знаков (K7M4PX),
-- код говорят друзьям вслух или пересылают. У партии общая казна (5 монет), общие запасы (вещь + сколько)
-- и короткий журнал «кто что взял». Каждый герой кладёт сюда свою карточку (имя, класс, хиты, КД, состояния),
-- чтобы соратники видели его на своих телефонах. Что закрыто игроком, на сервер не приходит вовсе: режет телефон хозяина.
--
-- Только свои таблицы app_party*: таблицы героев (app_heroes) не меняем, только читаем.
-- Вход только через функции app_party_* (security definer). Код героя (32 знака) соратникам не отдаётся никогда:
-- им можно было бы переписать чужого героя. Соратник виден только своей карточкой.
-- Файл переживает повторный запуск и применяется целиком или никак (begin … commit). Сначала app-limits.sql и app-heroes.sql.
-- Владельцу отдаётся один файл из трёх: node tools/sql/all.js.
--
-- История: 2026-12-12 партия, казна, запасы; 2026-12-26 номер действия (одно действие выполняется один раз),
--          2026-12-26 звонок «в партии новое» (app_ring в app-heroes.sql); 2026-12-26 место в партии (seat), маленькие портреты,
--          «убрать из партии»; время, когда соратник что-то делал, больше не отдаётся; 2026-12-27 пределы; 2026-12-27 новый код партии,
--          удалённый герой не занимает места; 2027-01-02 вещь в запасах лежит целиком (stock[].it); 2027-01-02 вещь от друга другу (app_party_mail).
begin;

create table if not exists public.app_parties (
  code       text primary key check (code ~ '^[2-9A-HJKMNP-Z]{6}$'),
  name       text not null default '' check (length(name) <= 40),
  money      jsonb not null default '{}'::jsonb,   -- {pp, gp, ep, sp, cp}
  stock      jsonb not null default '[]'::jsonb,   -- [{k, id?, name, n, it?}]
  log        jsonb not null default '[]'::jsonb,   -- [{who, what, at}], новые сверху, не больше 20
  rev        bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- rev — версия всего, что видят в партии: карточки, состав, казна, запасы, имя. Изменилось видимое — rev растёт, и сервер
-- сам звонит в канал партии (ch). Простой вопрос «есть ли новое» версию не меняет и не звонит, иначе телефоны будили бы
-- друг друга по кругу. НОВОЙ ФУНКЦИИ: поменяла видимое — вызвать app_party_bump.
alter table public.app_parties add column if not exists ch text not null default public.app_new_ch();
-- Прежние коды партии: войти по ним нельзя, но действие, которое ждало связи у участника с прежним кодом, доходит, и другой
-- партии такой код не достанется. Соратникам не отдаются.
alter table public.app_parties add column if not exists was text[] not null default '{}';

-- Герой состоит не больше чем в одной партии.
create table if not exists public.app_party_members (
  hero_id   text primary key references public.app_heroes(id) on delete cascade,
  code      text not null references public.app_parties(code) on delete cascade on update cascade,
  card      jsonb not null default '{}'::jsonb,
  joined_at timestamptz not null default now(),
  seen_at   timestamptz not null default now()
);
-- Код партии меняется вместе со всеми её участниками (таблица на сервере заведена раньше, без on update).
do $$ begin
  if exists (select 1 from pg_constraint where conname = 'app_party_members_code_fkey' and conrelid = 'public.app_party_members'::regclass and confupdtype <> 'c') then
    alter table public.app_party_members drop constraint app_party_members_code_fkey,
      add constraint app_party_members_code_fkey foreign key (code) references public.app_parties(code) on delete cascade on update cascade;
  end if;
end $$;
-- Какому герою карточка: версия сохранения и шаги после него (телефон: rev * 1000000 + шаги). У игрока два устройства, и второе
-- отстаёт на пару секунд: его прежняя карточка не ложится поверх новой. Старые телефоны версии не шлют (0).
alter table public.app_party_members add column if not exists ver bigint not null default 0;
-- Место в партии: случайное имя, по которому соратники называют участника. Код героя им не отдаётся, а место ничего не открывает.
alter table public.app_party_members add column if not exists seat text not null default substr(replace(gen_random_uuid()::text, '-', ''), 1, 12);
-- Маленький портрет для соратников отдельно от карточки (она до 4 КБ и ездит при каждом ранении) и его отпечаток: телефон
-- забирает картинку один раз и держит у себя.
alter table public.app_party_members add column if not exists pic text;
alter table public.app_party_members add column if not exists pic_mark text;
create index if not exists app_party_members_code on public.app_party_members(code, joined_at);

-- Номера действий с общим (2026-12-26). Телефон придумывает номер один раз и шлёт с ним действие, пока не услышит ответ.
-- Номер уже здесь — действие сделано (или отказано), второй раз ничего не меняется. Номер привязан к герою:
-- чужим номером чужое действие не закрыть. refused — чем сервер отказал: отказ такой же окончательный, как «да»,
-- иначе заблудившийся в сети первый запрос мог бы сработать после того, как телефон уже вернул вещь игроку.
create table if not exists public.app_party_ops (
  hero_id text not null references public.app_heroes(id) on delete cascade,
  op      text not null check (op ~ '^[0-9a-z]{16,40}$'),
  refused text,
  at      timestamptz not null default now(),
  primary key (hero_id, op)
);
create index if not exists app_party_ops_at on public.app_party_ops(at);
create index if not exists app_party_ops_hero on public.app_party_ops(hero_id, at);

-- Вещь от друга другу (2027-01-02). Ушла из сумки одного и лежит здесь, пока её не заберёт другой или не вернёт себе хозяин: вещь
-- всегда ровно в одном месте. id — номер действия, которым её отдали. Держится за героев, а не за места и не за партию: вышли,
-- вернулись, сменили код — вещь цела. Видят её только эти двое, в «Что менялось» её нет.
create table if not exists public.app_party_mail (
  id      text primary key check (id ~ '^[0-9a-z]{16,40}$'),
  code    text references public.app_parties(code) on delete set null on update cascade,
  by_hero text references public.app_heroes(id) on delete set null,
  to_hero text references public.app_heroes(id) on delete set null,
  by_n    text not null,
  to_n    text not null,
  it      jsonb not null,
  n       int not null check (n between 1 and 1000000),
  at      timestamptz not null default now(),
  got_at  timestamptz
);
create index if not exists app_party_mail_by on public.app_party_mail(by_hero);
create index if not exists app_party_mail_to on public.app_party_mail(to_hero);
create index if not exists app_party_mail_code on public.app_party_mail(code);

alter table public.app_party_mail enable row level security;
alter table public.app_parties enable row level security;
alter table public.app_party_members enable row level security;
alter table public.app_party_ops enable row level security;
revoke all on public.app_parties, public.app_party_members, public.app_party_ops, public.app_party_mail from public, anon, authenticated;

-- ── внутренние помощники (снаружи не вызываются) ──

-- Проверить героя: код верный и герой есть на сервере (не удалён).
create or replace function public.app_party_hero_ok(p_hero text)
returns boolean language sql stable security definer set search_path = '' as $$
  select p_hero ~ '^[0-9a-f]{32}$' and exists (select 1 from public.app_heroes where id = p_hero and deleted_at is null)
$$;

-- Партия героя под замком до конца запроса: её код или null. Код за это время могли сменить, а герой мог перейти в другую
-- партию, поэтому после замка смотрим ещё раз. КАЖДАЯ ФУНКЦИЯ, которая меняет общее, берёт партию так, а не по коду,
-- прочитанному раньше: иначе она промахнётся мимо партии с новым кодом.
create or replace function public.app_party_lock(p_hero text)
returns text language plpgsql security definer set search_path = '' as $$
declare v_code text; v_now text;
begin
  loop
    select code into v_code from public.app_party_members where hero_id = p_hero;
    if v_code is null then return null; end if;
    perform 1 from public.app_parties where code = v_code for update;
    select code into v_now from public.app_party_members where hero_id = p_hero;
    if v_now is null or v_now = v_code then return v_now; end if;
  end loop;
end $$;

-- Новый код: ни одной партии он не принадлежит и не принадлежал.
create or replace function public.app_party_code()
returns text language plpgsql volatile security definer set search_path = '' as $$
declare v_code text; v_abc text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; i int;
begin
  loop
    v_code := '';
    for i in 1..6 loop v_code := v_code || substr(v_abc, 1 + floor(random() * 31)::int, 1); end loop;
    if not exists (select 1 from public.app_parties where code = v_code or v_code = any (was)) then return v_code; end if;
  end loop;
end $$;

-- Сколько героев в партии. Удалённый места не занимает: его никто не видит, а вернётся он, только если место есть.
create or replace function public.app_party_size(p_code text)
returns int language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.app_party_members m join public.app_heroes h on h.id = m.hero_id where m.code = p_code and h.deleted_at is null
$$;

-- Карточка героя: объект не больше 4 КБ, иначе пустая.
create or replace function public.app_party_card_ok(p_card jsonb)
returns jsonb language sql immutable set search_path = '' as $$
  select case when p_card is not null and jsonb_typeof(p_card) = 'object' and pg_column_size(p_card) <= 4000
              then p_card else '{}'::jsonb end
$$;

-- Когда соратник пропал со связи: null, пока он на связи. Открытое приложение даёт о себе знать раз в четыре минуты, что бы игрок
-- ни делал, поэтому молчание дольше десяти минут значит «телефон закрыт или без сети». Точного времени последнего шага соратники
-- не видят: по нему было бы заметно, что человек что-то сделал скрытно.
create or replace function public.app_party_off(p_seen timestamptz)
returns timestamptz language sql stable set search_path = '' as $$
  select case when p_seen < now() - interval '10 minutes' then date_trunc('minute', p_seen) end
$$;

-- В партии ли ещё этот герой (удалённый — нет).
create or replace function public.app_party_has(p_code text, p_hero text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.app_party_members m join public.app_heroes h on h.id = m.hero_id where m.code = p_code and m.hero_id = p_hero and h.deleted_at is null)
$$;

-- Вещи от друга другу глазами героя p_hero: что едет к нему (пока он в той же партии) и что отдал он сам. to, by — места в партии p_code.
-- got — уже у друга; lost — друг из той партии вышел, сам он вещь не заберёт: хозяин может вернуть.
create or replace function public.app_party_mails(p_code text, p_hero text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', x.id,
      'to', coalesce((select seat from public.app_party_members where hero_id = x.to_hero and code = p_code), ''), 'toN', x.to_n,
      'by', coalesce((select seat from public.app_party_members where hero_id = x.by_hero and code = p_code), ''), 'byN', x.by_n,
      'n', x.n, 'at', x.at, 'got', case when x.got_at is not null then true end,
      'lost', case when x.got_at is null and not (x.code is not null and x.to_hero is not null and public.app_party_has(x.code, x.to_hero)) then true end))
      || jsonb_build_object('it', x.it) order by x.at, x.id), '[]'::jsonb)
  from public.app_party_mail x
  where (x.by_hero = p_hero and (x.got_at is null or x.got_at > now() - interval '1 day'))
     or (x.to_hero = p_hero and x.code = p_code and x.got_at is null)
$$;

-- Состояние партии глазами героя p_hero: соратники без кодов героев, свой отмечен me (и только у него ver).
-- mail — вещи от друга другу, которые касаются его самого; есть это поле — сервер умеет их передавать.
-- whole — сервер умеет хранить вещь целиком (телефон до этого свиток и начатую палочку в запасы не отдаёт).
-- seat — место в партии, off — с каких пор нет связи (только если нет), pic — отпечаток маленького портрета.
create or replace function public.app_party_state(p_code text, p_hero text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'code', p.code, 'name', p.name, 'money', p.money, 'stock', p.stock, 'log', p.log, 'rev', p.rev, 'ch', p.ch, 'whole', true, 'mail', public.app_party_mails(p.code, p_hero),
    'members', coalesce((
      select jsonb_agg(jsonb_build_object('me', m.hero_id = p_hero, 'seat', m.seat, 'card', m.card)
          || jsonb_strip_nulls(jsonb_build_object('off', case when m.hero_id <> p_hero then public.app_party_off(m.seen_at) end, 'pic', m.pic_mark))
          || case when m.hero_id = p_hero then jsonb_build_object('ver', m.ver) else '{}'::jsonb end order by m.joined_at, m.hero_id)
      from public.app_party_members m join public.app_heroes h on h.id = m.hero_id
      where m.code = p.code and h.deleted_at is null), '[]'::jsonb))
  from public.app_parties p where p.code = p_code
$$;

-- Строка журнала: кто (имя с карточки героя) и что.
create or replace function public.app_party_note(p_code text, p_hero text, p_what text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_who text;
begin
  if coalesce(p_what, '') = '' then return; end if;
  select coalesce(nullif(card->>'n', ''), 'Герой') into v_who from public.app_party_members where hero_id = p_hero;
  update public.app_parties
     set log = (select coalesce(jsonb_agg(x order by ord), '[]'::jsonb) from (
                  select x, ord from jsonb_array_elements(
                    jsonb_build_array(jsonb_build_object('who', left(coalesce(v_who, 'Герой'), 40), 'what', left(p_what, 140), 'at', now()))
                    || log) with ordinality as t(x, ord) order by ord limit 20) s)
   where code = p_code;
end $$;

-- В партии изменилось видимое: новая версия (звонит триггер). p_out — кто-то ушёл: канал меняется, ушедший его больше
-- не слышит, а оставшиеся узнают новое имя вместе с новым состоянием (звонок об этом идёт в прежний канал).
create or replace function public.app_party_bump(p_code text, p_out boolean default false)
returns void language sql security definer set search_path = '' as $$
  update public.app_parties set rev = rev + 1, updated_at = now(), ch = case when p_out then public.app_new_ch() else ch end where code = p_code
$$;

create or replace function public.app_party_rang()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform public.app_ring(old.ch, new.rev);
  return null;
end $$;
drop trigger if exists app_party_ring on public.app_parties;
create trigger app_party_ring after update of rev on public.app_parties
  for each row when (old.rev is distinct from new.rev) execute function public.app_party_rang();

-- Героя удалили или он вернулся: у соратников он пропадает из списка или появляется снова. Пока его не было, партию набрали
-- полную — он вернулся без партии.
create or replace function public.app_party_hero_gone()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_code text := public.app_party_lock(new.id);
begin
  if v_code is null then return null; end if;
  if new.deleted_at is null and public.app_party_size(v_code) > 8 then
    delete from public.app_party_members where hero_id = new.id;
  else
    perform public.app_party_bump(v_code, new.deleted_at is not null);
  end if;
  return null;
end $$;
drop trigger if exists app_party_hero_gone on public.app_heroes;
create trigger app_party_hero_gone after update of deleted_at on public.app_heroes
  for each row when ((old.deleted_at is null) <> (new.deleted_at is null)) execute function public.app_party_hero_gone();

-- ── функции для приложения ──

-- Моя партия: состояние или null. p_card (необязательно) — свежая карточка героя, p_ver — её версия: старше той, что лежит, —
-- не берём. Карточка та же, что лежит, — это не новое.
-- p_code и p_rev — партия и версия, которые телефон уже показывает: нового нет → {same: true, code, rev, off},
-- off — с каких пор каждый без связи (null — на связи), в том же порядке.
-- Прежнюю функцию с двумя параметрами убираем (две с одним именем сервер не различит); старые телефоны зовут новую так же.
drop function if exists public.app_party_mine(text, jsonb);
create or replace function public.app_party_mine(p_hero text, p_card jsonb default null, p_code text default null, p_rev bigint default null, p_ver bigint default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_code text; v_was jsonb; v_card jsonb; v_rev bigint; v_r jsonb;
begin
  if not public.app_party_hero_ok(p_hero) then return null; end if;
  select code, card into v_code, v_was from public.app_party_members where hero_id = p_hero;
  if v_code is null then return null; end if;
  v_card := case when p_card is null then v_was else public.app_party_card_ok(p_card) end;
  if v_card is distinct from v_was then
    if not public.app_take('put', public.app_who(), pg_column_size(v_card)) then perform public.app_refuse('many'); end if;
    -- сначала партия, потом участник (так же, как в app_party_apply), и смотрим ещё раз: пока ждали, могла лечь другая
    v_code := public.app_party_lock(p_hero);
    if v_code is null then return null; end if;
    update public.app_party_members set card = v_card, ver = coalesce(p_ver, 0), seen_at = now()
     where hero_id = p_hero and code = v_code and card is distinct from v_card and (p_ver is null or p_ver >= ver);
    if found then perform public.app_party_bump(v_code); end if;
  else
    update public.app_party_members set seen_at = now() where hero_id = p_hero and seen_at < now() - interval '1 minute';
  end if;
  if p_code = v_code then
    select rev into v_rev from public.app_parties where code = v_code;
    if v_rev = p_rev then
      return jsonb_build_object('same', true, 'code', v_code, 'rev', v_rev, 'off', coalesce((
        select jsonb_agg(case when m.hero_id <> p_hero then public.app_party_off(m.seen_at) end order by m.joined_at, m.hero_id) from public.app_party_members m join public.app_heroes h on h.id = m.hero_id
        where m.code = v_code and h.deleted_at is null), '[]'::jsonb));
    end if;
  end if;
  v_r := public.app_party_state(v_code, p_hero);
  if v_r is null then -- код сменили между двумя вопросами: партия та же, под новым
    select code into v_code from public.app_party_members where hero_id = p_hero;
    v_r := public.app_party_state(v_code, p_hero);
  end if;
  return v_r;
end $$;

-- Собрать новую партию. Если герой уже в другой, он из неё выходит. Ответ: состояние, {no:'hero'}, {no:'wait'} (слишком
-- много партий подряд) или {no:'room'} (на сервере мало места).
create or replace function public.app_party_make(p_hero text, p_card jsonb, p_name text default '')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_code text; v_old text; v_who text := public.app_who();
begin
  if not public.app_party_hero_ok(p_hero) then return jsonb_build_object('no', 'hero'); end if;
  if v_who is not null then
    if not public.app_take('put', v_who) then perform public.app_refuse('many'); end if;
    if not public.app_room() then return jsonb_build_object('no', 'room'); end if;
    if not public.app_take('make', v_who) or not public.app_take('hero-make', p_hero) then return jsonb_build_object('no', 'wait'); end if;
  end if;
  v_code := public.app_party_code();
  insert into public.app_parties(code, name) values (v_code, left(btrim(coalesce(p_name, '')), 40));
  v_old := public.app_party_lock(p_hero);
  if v_old is not null then
    perform public.app_party_note(v_old, p_hero, 'больше не в партии');
    perform public.app_party_bump(v_old, true);
  end if;
  insert into public.app_party_members(hero_id, code, card) values (p_hero, v_code, public.app_party_card_ok(p_card))
  on conflict (hero_id) do update set code = excluded.code, card = excluded.card, ver = 0, joined_at = now(), seen_at = now(),
    seat = excluded.seat, pic = null, pic_mark = null;
  perform public.app_party_note(v_code, p_hero, 'партия собрана');
  return public.app_party_state(v_code, p_hero);
end $$;

-- Войти в партию по коду. Ответ: состояние, {no:'code'} (нет такой), {no:'full'} (уже 8 героев), {no:'hero'},
-- {no:'wait'} — слишком много попыток за час: ответ один и тот же, верный код или нет.
create or replace function public.app_party_join(p_hero text, p_code text, p_card jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_code text := upper(coalesce(p_code, '')); v_old text; v_who text := public.app_who();
begin
  if not public.app_party_hero_ok(p_hero) then return jsonb_build_object('no', 'hero'); end if;
  if not public.app_take('put', v_who) then perform public.app_refuse('many'); end if;
  select code into v_old from public.app_party_members where hero_id = p_hero;
  if v_who is not null and v_code ~ '^[2-9A-HJKMNP-Z]{6}$' and v_old is distinct from v_code
     and (not public.app_take('join', v_who) or not public.app_take('hero-join', p_hero)) then
    return jsonb_build_object('no', 'wait');
  end if;
  if v_code !~ '^[2-9A-HJKMNP-Z]{6}$' or not exists (select 1 from public.app_parties where code = v_code for update) then
    return jsonb_build_object('no', 'code');
  end if;
  v_old := public.app_party_lock(p_hero);
  if v_old = v_code then return public.app_party_mine(p_hero, p_card); end if;
  if public.app_party_size(v_code) >= 8 then return jsonb_build_object('no', 'full'); end if;
  if v_old is not null then
    perform public.app_party_note(v_old, p_hero, 'больше не в партии');
    perform public.app_party_bump(v_old, true);
  end if;
  insert into public.app_party_members(hero_id, code, card) values (p_hero, v_code, public.app_party_card_ok(p_card))
  on conflict (hero_id) do update set code = excluded.code, card = excluded.card, ver = 0, joined_at = now(), seen_at = now(),
    seat = excluded.seat, pic = null, pic_mark = null;
  perform public.app_party_note(v_code, p_hero, 'теперь в партии');
  perform public.app_party_bump(v_code);
  return public.app_party_state(v_code, p_hero);
end $$;

-- Выйти из партии. Партия с казной остаётся: вернуться можно тем же кодом.
create or replace function public.app_party_leave(p_hero text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_code text;
begin
  if p_hero is null or p_hero !~ '^[0-9a-f]{32}$' then return false; end if;
  v_code := public.app_party_lock(p_hero);
  if v_code is null then return false; end if;
  perform public.app_party_note(v_code, p_hero, 'больше не в партии');
  delete from public.app_party_members where hero_id = p_hero;
  perform public.app_party_bump(v_code, true);
  return true;
end $$;

-- Убрать из партии того, кто больше не играет: может любой соратник. p_seat — его место. Герой цел, вернуться можно кодом,
-- пока его не сменили (app_party_recode).
-- Места уже нет (убрал кто-то другой, вышел сам) — не ошибка. Ответ: состояние или null, если сам герой не в партии.
create or replace function public.app_party_drop(p_hero text, p_seat text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_code text; v_who text;
begin
  if not public.app_party_hero_ok(p_hero) then return null; end if;
  v_code := public.app_party_lock(p_hero);
  if v_code is null then return null; end if;
  delete from public.app_party_members where code = v_code and seat = p_seat and hero_id <> p_hero returning coalesce(nullif(card->>'n', ''), 'Герой') into v_who;
  if found then
    perform public.app_party_note(v_code, p_hero, left(v_who, 40) || ' больше не в партии');
    perform public.app_party_bump(v_code, true);
  end if;
  return public.app_party_state(v_code, p_hero);
end $$;

-- Новый код партии: прежний больше не пускает (убрали игрока, а код он помнит). Может любой соратник. Кто в партии, остаётся в ней,
-- казна и запасы те же. p_code — код, который игрок видел, когда решил его сменить: он уже другой (нажали двое, ответ потерялся
-- в сети) — ничего не меняем. Ответ: состояние, {no:'wait', state} — слишком часто, null — герой не в партии.
create or replace function public.app_party_recode(p_hero text, p_code text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_code text; v_new text; v_who text := public.app_who();
begin
  if not public.app_party_hero_ok(p_hero) then return null; end if;
  if not public.app_take('put', v_who) then perform public.app_refuse('many'); end if;
  v_code := public.app_party_lock(p_hero);
  if v_code is null then return null; end if;
  if p_code is distinct from v_code then return public.app_party_state(v_code, p_hero); end if;
  if v_who is not null and not public.app_take('hero-code', p_hero) then
    return jsonb_build_object('no', 'wait', 'state', public.app_party_state(v_code, p_hero));
  end if;
  v_new := public.app_party_code();
  update public.app_parties set code = v_new, was = (v_code || was)[1:20], rev = rev + 1, updated_at = now() where code = v_code;
  perform public.app_party_note(v_new, p_hero, 'новый код партии, прежний больше не пускает');
  return public.app_party_state(v_new, p_hero);
end $$;

-- Свой маленький портрет для соратников. p_mark — отпечаток, его даёт телефон; p_pic пуст — портрета нет.
-- Тот же отпечаток — ничего не меняется и никто не узнаёт. Ответ: лёг ли портрет.
create or replace function public.app_party_pic(p_hero text, p_pic text, p_mark text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_code text;
begin
  if not public.app_party_hero_ok(p_hero) then return false; end if;
  if p_pic is not null and (length(p_pic) > 24000 or p_pic !~ '^data:image/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$' or coalesce(p_mark, '') !~ '^[0-9a-z]{8,40}$') then
    raise exception 'bad pic';
  end if;
  select code into v_code from public.app_party_members where hero_id = p_hero;
  if v_code is null then return false; end if;
  if not public.app_take('put', public.app_who(), coalesce(length(p_pic), 0)) then perform public.app_refuse('many'); end if;
  v_code := public.app_party_lock(p_hero);
  update public.app_party_members set pic = p_pic, pic_mark = case when p_pic is not null then p_mark end
   where hero_id = p_hero and code = v_code and pic_mark is distinct from (case when p_pic is not null then p_mark end);
  if found then perform public.app_party_bump(v_code); end if;
  return true;
end $$;

-- Маленькие портреты соратников по отпечаткам: {отпечаток: картинка}. Только из своей партии.
create or replace function public.app_party_pics(p_hero text, p_want text[])
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(m.pic_mark, m.pic), '{}'::jsonb)
  from public.app_party_members me join public.app_party_members m on m.code = me.code
  where me.hero_id = p_hero and public.app_party_hero_ok(p_hero) and m.pic is not null and m.pic_mark = any (p_want)
$$;

-- Само изменение общего (снаружи не вызывается): p_ch = {money?: {gp: -3, ...}, stock?: {k, id?, name, d, it?},
-- hand?: {to: место друга, it: вещь целиком, n} — отдать другу; fetch?: номер вещи — забрать её (тот, кому отдали, или передумавший хозяин),
-- name?: 'Новое имя', note?: 'взял 1 зелье', party?: 'K7M4PX' — в какой партии это сделано (годится и её прежний код)}.
-- Всё изменение целиком или ничего. Монет и вещей не бывает меньше нуля: тогда ответ {no:'money'|'stock', state}.
-- {no:'many', state} — больше не помещается. {no:'mate'} — друга в партии уже нет, {no:'mail'} — вещь уже забрали,
-- {no:'way'} — в пути слишком много вещей, {no:'big'} — вещь слишком большая. {no:'party'} — герой не в партии (или уже в другой).
drop function if exists public.app_party_apply(text, jsonb);
create or replace function public.app_party_apply(p_hero text, p_ch jsonb, p_op text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_code text; v_was text[]; v_money jsonb; v_stock jsonb; v_k text; v_d bigint; v_have bigint; v_s jsonb; v_name text; v_found boolean := false; v_to text; v_seat text;
begin
  if not public.app_party_hero_ok(p_hero) then return jsonb_build_object('no', 'party'); end if;
  v_code := public.app_party_lock(p_hero);
  if v_code is null then return jsonb_build_object('no', 'party'); end if;
  select money, stock, v_code || was into v_money, v_stock, v_was from public.app_parties where code = v_code;
  if p_ch ? 'party' and not coalesce(p_ch->>'party' = any (v_was), false) then return jsonb_build_object('no', 'party'); end if;

  -- монеты: каждое изменение прибавляется к тому, что есть
  if jsonb_typeof(p_ch->'money') = 'object' then
    for v_k in select jsonb_object_keys(p_ch->'money') loop
      if v_k not in ('pp', 'gp', 'ep', 'sp', 'cp') then raise exception 'bad coin'; end if;
      v_d := (p_ch->'money'->>v_k)::bigint;
      v_have := coalesce((v_money->>v_k)::bigint, 0) + v_d;
      if v_have < 0 then
        return jsonb_build_object('no', 'money', 'state', public.app_party_state(v_code, p_hero));
      end if;
      if v_have > 1000000000 then return jsonb_build_object('no', 'many', 'state', public.app_party_state(v_code, p_hero)); end if;
      v_money := case when v_have = 0 then v_money - v_k else jsonb_set(v_money, array[v_k], to_jsonb(v_have)) end;
    end loop;
  end if;

  -- запасы: вещь по ключу k (id вещи из правил или «n:название»), d — сколько прибавить или убрать,
  -- it — вещь целиком, если она не такая, как новая (заклинание свитка, остаток зарядов, описание): ключ тогда свой у каждого вида
  if jsonb_typeof(p_ch->'stock') = 'object' then
    v_k := left(coalesce(p_ch->'stock'->>'k', ''), 80);
    v_d := coalesce((p_ch->'stock'->>'d')::bigint, 0);
    if v_k = '' then raise exception 'bad stock'; end if;
    select coalesce(jsonb_agg(s order by ord), '[]'::jsonb) into v_stock from (
      select case when x->>'k' = v_k then jsonb_set(x, '{n}', to_jsonb((x->>'n')::bigint + v_d)) else x end as s, ord
      from jsonb_array_elements(v_stock) with ordinality as t(x, ord)) q;
    select exists (select 1 from jsonb_array_elements(v_stock) x where x->>'k' = v_k) into v_found;
    if not v_found then
      v_s := jsonb_build_object('k', v_k, 'name', left(coalesce(p_ch->'stock'->>'name', v_k), 60), 'n', v_d);
      if p_ch->'stock' ? 'id' then v_s := v_s || jsonb_build_object('id', left(p_ch->'stock'->>'id', 80)); end if;
      if jsonb_typeof(p_ch->'stock'->'it') = 'object' then
        if pg_column_size(p_ch->'stock'->'it') > 8000 then raise exception 'bad stock'; end if;
        v_s := v_s || jsonb_build_object('it', p_ch->'stock'->'it');
      end if;
      v_stock := v_stock || jsonb_build_array(v_s);
    end if;
    if exists (select 1 from jsonb_array_elements(v_stock) x where (x->>'n')::bigint < 0) then
      return jsonb_build_object('no', 'stock', 'state', public.app_party_state(v_code, p_hero));
    end if;
    select coalesce(jsonb_agg(x), '[]'::jsonb) into v_stock from jsonb_array_elements(v_stock) x where (x->>'n')::bigint > 0;
    if jsonb_array_length(v_stock) > 80 or (v_d > 0 and pg_column_size(v_stock) > 64000) then return jsonb_build_object('no', 'many', 'state', public.app_party_state(v_code, p_hero)); end if;
  end if;

  -- вещь другу: ложится в пути под номером действия
  if jsonb_typeof(p_ch->'hand') = 'object' then
    if p_op is null or jsonb_typeof(p_ch->'hand'->'it') is distinct from 'object' then raise exception 'bad hand'; end if;
    v_seat := p_ch->'hand'->>'to';
    select hero_id into v_to from public.app_party_members where code = v_code and seat = v_seat and hero_id <> p_hero;
    if v_to is null or not public.app_party_has(v_code, v_to) then return jsonb_build_object('no', 'mate', 'state', public.app_party_state(v_code, p_hero)); end if;
    if pg_column_size(p_ch->'hand'->'it') > 8000 then return jsonb_build_object('no', 'big', 'state', public.app_party_state(v_code, p_hero)); end if;
    if (select count(*) from public.app_party_mail where by_hero = p_hero and got_at is null) >= 40
       or (select count(*) from public.app_party_mail where to_hero = v_to and got_at is null) >= 80 then
      return jsonb_build_object('no', 'way', 'state', public.app_party_state(v_code, p_hero));
    end if;
    insert into public.app_party_mail(id, code, by_hero, to_hero, by_n, to_n, it, n)
      select p_op, v_code, p_hero, v_to, (select left(coalesce(nullif(card->>'n', ''), 'Герой'), 40) from public.app_party_members where hero_id = p_hero),
        (select left(coalesce(nullif(card->>'n', ''), 'Герой'), 40) from public.app_party_members where hero_id = v_to), p_ch->'hand'->'it', coalesce((p_ch->'hand'->>'n')::int, 1);
    delete from public.app_party_mail where got_at < now() - interval '1 day' or (by_hero is null and to_hero is null);
  end if;

  -- забрать: друг — себе (хозяин сутки видит «получено»), хозяин — назад. Кто первый, у того вещь: второй строки уже не найдёт
  if p_ch ? 'fetch' then
    update public.app_party_mail set got_at = now() where id = p_ch->>'fetch' and to_hero = p_hero and code = v_code and got_at is null;
    if not found then delete from public.app_party_mail where id = p_ch->>'fetch' and by_hero = p_hero and got_at is null; end if;
    if not found then return jsonb_build_object('no', 'mail', 'state', public.app_party_state(v_code, p_hero)); end if;
  end if;

  v_name := case when p_ch ? 'name' then left(btrim(coalesce(p_ch->>'name', '')), 40) end;
  perform set_config('app.to', coalesce(v_seat, ''), true);
  update public.app_parties
     set money = v_money, stock = v_stock, name = coalesce(v_name, name), rev = rev + 1, updated_at = now()
   where code = v_code;
  perform set_config('app.to', '', true);
  update public.app_party_members set seen_at = now() where hero_id = p_hero;
  perform public.app_party_note(v_code, p_hero, p_ch->>'note');
  return jsonb_build_object('state', public.app_party_state(v_code, p_hero));
end $$;

-- Изменить общее один раз. p_op — номер действия (необязательно: старые телефоны его не шлют).
-- Номер уже был → ничего не меняется, ответ {state, dup: true} (state = null, если герой уже не в партии)
-- или прежний отказ {no, state, dup: true}. Номер и изменение пишутся вместе: или оба, или ни одного.
-- Два одинаковых запроса сразу: второй ждёт первого на записи номера и получает dup.
-- Прежнюю функцию без p_op убираем: две функции с одним именем сервер не смог бы различить.
drop function if exists public.app_party_change(text, jsonb);
create or replace function public.app_party_change(p_hero text, p_ch jsonb, p_op text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_r jsonb; v_no text; v_code text;
begin
  if p_ch is null or jsonb_typeof(p_ch) <> 'object' or pg_column_size(p_ch) > 12000 then raise exception 'bad change'; end if;
  if not public.app_take('put', public.app_who(), pg_column_size(p_ch)) then perform public.app_refuse('many'); end if;
  if p_op is null then return public.app_party_apply(p_hero, p_ch, null); end if;
  if p_op !~ '^[0-9a-z]{16,40}$' then raise exception 'bad op'; end if;
  if not exists (select 1 from public.app_heroes where id = p_hero) then return jsonb_build_object('no', 'party'); end if;

  insert into public.app_party_ops(hero_id, op) values (p_hero, p_op) on conflict do nothing;
  if not found then
    select refused into v_no from public.app_party_ops where hero_id = p_hero and op = p_op;
    v_code := public.app_party_lock(p_hero);
    return jsonb_build_object('dup', true, 'state', public.app_party_state(v_code, p_hero))
      || case when v_no is null then '{}'::jsonb else jsonb_build_object('no', v_no) end;
  end if;

  v_r := public.app_party_apply(p_hero, p_ch, p_op);
  if v_r ? 'no' then update public.app_party_ops set refused = v_r->>'no' where hero_id = p_hero and op = p_op; end if;
  delete from public.app_party_ops where at < now() - interval '30 days';
  delete from public.app_party_ops where hero_id = p_hero and op in (select op from public.app_party_ops where hero_id = p_hero order by at desc offset 3000);
  return v_r;
end $$;

-- снаружи видны только девять функций для приложения
revoke all on function public.app_party_hero_ok(text) from public, anon, authenticated;
revoke all on function public.app_party_lock(text) from public, anon, authenticated;
revoke all on function public.app_party_code() from public, anon, authenticated;
revoke all on function public.app_party_size(text) from public, anon, authenticated;
revoke all on function public.app_party_card_ok(jsonb) from public, anon, authenticated;
revoke all on function public.app_party_off(timestamptz) from public, anon, authenticated;
revoke all on function public.app_party_state(text, text) from public, anon, authenticated;
revoke all on function public.app_party_note(text, text, text) from public, anon, authenticated;
revoke all on function public.app_party_bump(text, boolean) from public, anon, authenticated;
revoke all on function public.app_party_rang() from public, anon, authenticated;
revoke all on function public.app_party_hero_gone() from public, anon, authenticated;
revoke all on function public.app_party_mine(text, jsonb, text, bigint, bigint) from public;
revoke all on function public.app_party_make(text, jsonb, text) from public;
revoke all on function public.app_party_join(text, text, jsonb) from public;
revoke all on function public.app_party_leave(text) from public;
revoke all on function public.app_party_drop(text, text) from public;
revoke all on function public.app_party_recode(text, text) from public;
revoke all on function public.app_party_pic(text, text, text) from public;
revoke all on function public.app_party_pics(text, text[]) from public;
revoke all on function public.app_party_has(text, text) from public, anon, authenticated;
revoke all on function public.app_party_mails(text, text) from public, anon, authenticated;
revoke all on function public.app_party_apply(text, jsonb, text) from public, anon, authenticated;
revoke all on function public.app_party_change(text, jsonb, text) from public;
grant execute on function public.app_party_mine(text, jsonb, text, bigint, bigint) to anon, authenticated;
grant execute on function public.app_party_make(text, jsonb, text) to anon, authenticated;
grant execute on function public.app_party_join(text, text, jsonb) to anon, authenticated;
grant execute on function public.app_party_leave(text) to anon, authenticated;
grant execute on function public.app_party_drop(text, text) to anon, authenticated;
grant execute on function public.app_party_recode(text, text) to anon, authenticated;
grant execute on function public.app_party_pic(text, text, text) to anon, authenticated;
grant execute on function public.app_party_pics(text, text[]) to anon, authenticated;
grant execute on function public.app_party_change(text, jsonb, text) to anon, authenticated;

-- сервер сразу узнаёт новый вид функций
notify pgrst, 'reload schema';
commit;
