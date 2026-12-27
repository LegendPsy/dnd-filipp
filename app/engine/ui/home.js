// Главная: живая долина с созвездием героя (home/menu.js, Алексей 2026-12-27), здесь то, что в неё кладётся: чьи герои, черновик
// создания, приглашение в партию, вход и строка версии.
// Шестерёнка открывает «Настройки» шторкой снизу (кнопки «Все герои» нет: героев и так листают, Алексей 2026-12-27): «Мои герои» и копии тестовых, если они есть, строками с медальоном (портрет или знак класса), уровнем и
// подклассом, крестик спрашивает и удаляет; «Удалённые» 30 дней с кнопкой «Вернуть» (store/gone.js). Вход через Google и аккаунт (account.js): с ним герои одни и те же на всех устройствах.
// Ссылки и кода героя для людей больше нет (Алексей 2026-12-27: «эту функцию убираем»).
// Создание открывается адресом ?make=1, герой — ?h=<код> (engine/shell/route.js).

import './skin.js'; // ставит имя облика на страницу: главной нужны его краски
import { listLocal, mineList, readLocal } from '../store/local.js';
import { listGone, daysLeft, goesFromServer, dropHero, backHero, sendGone, isGone, GONE_DAYS } from '../store/gone.js';
import { enablePress } from './press.js';
import { SAMPLES, sampleId, heroCloud } from './samples.js';
import { notHere } from '../store/mine.js';
import { me } from '../store/account.js';
import { mayPlay } from '../store/gate.js';
import { classGlyph } from './class-signs.js';
import { askFresh } from '../shell/fresh.js';
import { softBtn } from './buttons.js';
import { partHead } from './heads.js';
import { pickRow, workRow, facePic } from './rows.js';
import { plural } from './words.js';
import { homeSheet } from './home-sheet.js';
import { homeMenu } from './home/menu.js';
import { accountPart } from './account.js';
import { heroLine, mainClass } from './hero-words.js';
import { sureAsk } from './ask-box.js';
import { showCode } from '../store/party-code.js';

/** Ключ черновика создания на телефоне (общий с экраном создания). */
export const DRAFT_KEY = 'app-create-draft';

/** @typedef {{ version: string, route: import('../shell/route.js').Route, kv?: Storage, note?: string, code?: string, held?: boolean }} Ctx
 *   note — что сказать над героями; code — код героя, который не открылся; held — шли к герою или к созданию, а вход обязателен
 *   (store/gate.js): войдут — страница откроет, куда шли */

/**
 * @param {HTMLElement} root <main id="app">
 * @param {Ctx} ctx
 * @returns {Promise<void>} меню готово, экран загрузки можно убирать
 */
export function mountHome(root, ctx) {
  root.replaceChildren();
  root.classList.remove('is-sheet');
  enablePress(document);
  const kv = ctx.kv || globalThis.localStorage;
  let draft = false;
  try {
    draft = !!kv?.getItem(DRAFT_KEY);
  } catch {}
  // открыли по ссылке героя, которого сами удалили: код верный, искать его не надо
  const gone = !!ctx.code && !!kv && isGone(kv, ctx.code);
  if (gone) ctx = { ...ctx, note: 'Этого героя вы удалили. Вернуть его можно в «Настройках» (шестерёнка сверху), внизу, в «Удалённых».' };
  let may = mayPlay(kv), list = may ? menuHeroes(kv, ctx) : [], here = list[0]?.id || '';
  const foot = freshPart(ctx.version);
  /** @type {ReturnType<typeof setShelf>} */ let shelf;

  return new Promise((onReady) => {
    const menu = homeMenu(root, {
      heroes: list, locked: !may, draft, onReady,
      onMake: () => location.assign('?make=1' + partyOf(ctx)),
      onSettings: () => { menu.sky?.pause(true); shelf.open(true); },
      onTurn: (i) => { here = list[i]?.id || ''; },
    });
    const says = document.createElement('div');
    says.className = 'hm-says';
    menu.low.prepend(says);

    /** Собрать всё, что вокруг долины. @param {{note?: string, open?: boolean}} o open — «Настройки» сразу открыты */
    const dress = (o) => {
      says.replaceChildren(...(ctx.route.party ? inviteWords(ctx.route.party, may) : []), ...(o.note ? [sayLine(o.note)] : []));
      shelf?.el.remove();
      shelf = setShelf(ctx, kv, { again: () => redo(true), onClosed: () => menu.sky?.pause(false) });
      if (may) { shelf.body.append(foot); root.append(shelf.el); if (o.open) { menu.sky?.pause(true); shelf.open(false); } } else menu.low.append(foot);
      if (kv) menu.acc.replaceChildren(accountPart({ kv, again: () => (ctx.held && mayPlay(kv) ? location.reload() : redo(shelf.el.classList.contains('is-open'))) }));
    };
    /** Вошли, пришли, пропали или вернулись герои: долина остаётся, меняется то, что вокруг. @param {boolean} open */
    const redo = (open) => {
      const was = may, had = list.length;
      may = mayPlay(kv); list = may ? menuHeroes(kv, ctx) : [];
      menu.set(list, Math.max(0, list.findIndex((h) => h.id === here)), was && !had);
      menu.lock(!may, true);
      if (!open) menu.sky?.pause(false);
      dress({ open: open && may });
    };
    dress({ note: ctx.note, open: gone && may });
    // вернулись «назад» жестом: браузер достал эту же страницу из памяти, звезда героя снова на месте
    window.addEventListener('pageshow', (e) => { if (e.persisted) menu.sky?.back(); });
  });
}

/** Герои меню: свои с этого устройства и те, что пока только в аккаунте. Кто изменился последним, тот первый.
 * @param {Storage | undefined} kv @param {Ctx} ctx @returns {(import('./home/menu.js').Hero & {at: number, far: boolean})[]} */
function menuHeroes(kv, ctx) {
  if (!kv) return [];
  const { mine, far } = whose(kv), href = (/** @type {string} */ id) => '?h=' + encodeURIComponent(id) + partyOf(ctx);
  return [
    ...mine.map((h) => { const hero = readLocal(kv, h.id)?.hero; return { id: h.id, name: h.name || hero?.who?.name || NO_NAME, line: heroLine(hero), cls: mainClass(hero), face: hero?.who?.portrait, href: href(h.id), at: h.at, far: false }; }),
    ...far.map((h) => { const words = { build: { lv: h.cls.map((c) => ({ cls: c })) } }; return { id: h.id, name: h.n || NO_NAME, line: heroLine(words), cls: mainClass(words), href: href(h.id), at: h.at, far: true }; }),
  ].sort((a, b) => b.at - a.at);
}
const NO_NAME = 'Герой без имени';

/** Чьи герои на устройстве: свои, из другого аккаунта, копии тестовых; far — свои, но сюда ещё не скачались. @param {Storage} kv */
function whose(kv) {
  const heroes = listLocal(kv), copies = new Set(Object.keys(SAMPLES).map((k) => sampleId(k, kv)).filter(Boolean)), other = new Set(mineList(kv).other);
  return { heroes, mine: heroes.filter((h) => !copies.has(h.id) && !other.has(h.id)), strange: heroes.filter((h) => other.has(h.id)), far: me(kv) ? notHere(kv) : [] };
}

/** Слова над героями. @param {string} t */
const sayLine = (t) => { const p = document.createElement('p'); p.className = 'hm-say'; p.textContent = t; return p; };

/** Приглашение едет вместе с героем, которого откроют или создадут. @param {Ctx} ctx */
const partyOf = (ctx) => (ctx.route.party ? '&party=' + ctx.route.party : '');

/** Айфон или айпад, а страница открыта в браузере, не с экрана «Домой»: герои там и тут разные. */
const inBrowser = () => /iPhone|iPad|iPod/.test(navigator.userAgent) && !(/** @type {any} */ (navigator).standalone);

/** Открыли ссылку-приглашение: куда зовут и что сделать. @param {string} code @param {boolean} may герои уже видны */
const inviteWords = (code, may) => [
  sayLine(`Вас зовут в партию ${showCode(code)}. ${may ? 'Откройте своего героя или создайте нового.' : 'Войдите, а потом выберите героя или создайте нового.'}`),
  ...(inBrowser() ? [sayLine('Пользуетесь приложением с экрана «Домой»? Откройте его там и впишите этот код на вкладке «Партия».')] : []),
];

/**
 * Строка «какая версия» с кнопкой «Обновить» (Алексей 2026-12-19: часто открывалась старая).
 * Сама проверяет при показе главной; кнопка проверяет ещё раз и включает новую. Стоит внизу «Настроек», а пока не вошли, внизу меню.
 * @param {string} v какая сборка открыта
 */
function freshPart(v) {
  const row = document.createElement('div');
  row.className = 'home-fresh';
  const text = document.createElement('p');
  text.className = 'home-fresh-t';
  text.setAttribute('aria-live', 'polite');
  const btn = softBtn('Обновить', () => run(), 'home-fresh-b');
  btn.dataset.press = '';
  const build = document.createElement('div');
  build.className = 'version';
  build.textContent = 'сборка ' + v;
  row.append(text, btn, build);
  /** @param {{ state: string, text: string }} s */
  const show = (s) => {
    row.dataset.state = s.state;
    text.textContent = s.text;
    btn.disabled = s.state === 'checking' || s.state === 'old';
    btn.textContent = s.state === 'fresh' ? 'Проверить ещё раз' : 'Обновить';
  };
  const run = () => { askFresh(show).catch(() => show({ state: 'offline', text: 'Не вышло проверить. Нажмите «Обновить» ещё раз.' })); };
  run();
  return row;
}

/**
 * Строка героя: медальон, имя, «уровень · класс»; del — убрать с этого устройства (крестик, потом вопрос), text — что при этом будет.
 * @param {{href: string, name: string, line: string, face?: string, cls: string, test?: boolean, del?: () => Promise<void>, text?: string}} o
 */
function heroRow(o) {
  const row = document.createElement('div');
  row.className = 'home-row' + (o.test ? ' is-test' : '');
  const a = pickRow(o.name, o.line, null, { href: o.href, pic: facePic(o.face, o.name, classGlyph(o.cls)), cls: 'home-hero' });
  a.setAttribute('aria-label', [o.name, o.line].filter(Boolean).join(', '));
  row.append(a);
  if (o.del) {
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'home-del';
    del.setAttribute('aria-label', `Удалить героя ${o.name}`.trim());
    del.dataset.press = '';
    const go = o.del;
    del.addEventListener('click', () => sureAsk(del, {
      title: 'Удалить героя?', sub: o.name, text: o.text, yes: 'Удалить',
      run: () => { del.disabled = true; go(); },
    }));
    row.append(del);
  }
  return row;
}

/**
 * Что будет, если удалить героя. Свой уходит и с сервера; чужой, которого только смотрели, — лишь с этого устройства (store/gone.js).
 * @param {string} id @param {Storage} kv
 */
function goneWords(id, kv) {
  if (goesFromServer(kv, id)) return `${readLocal(kv, id)?.rev ? 'Он удалится и с сервера. ' : ''}${GONE_DAYS} дней его можно вернуть здесь же, внизу списка, потом он сотрётся насовсем.`;
  return `Он пропадёт только с этого устройства, на сервере останется. ${GONE_DAYS} дней его можно вернуть внизу списка.`;
}

/** Почему не вернулся, и что сделать. */
const NOT_BACK = {
  net: 'Нет связи с сервером. Попробуйте, когда появится интернет.',
  gone: 'На сервере его уже нет.',
  room: 'На устройстве кончилось место. Уберите ненужных героев и попробуйте ещё раз.',
  old: 'Сервер ещё не обновлён. Попробуйте позже.',
};

/** Заголовок части шторки с тонкой золотой чертой. @param {string} text */
const part = (text) => partHead(text);

/**
 * Шторка «Настройки»: свои герои устройства и аккаунта, из другого аккаунта, копии тестовых (без копии тестовых не предлагаем), удалённые.
 * @param {Ctx} ctx @param {Storage | undefined} kv @param {{again: () => void, onClosed: () => void}} o again — герои поменялись
 */
function setShelf(ctx, kv, { again, onClosed }) {
  const sheet = homeSheet('Настройки', { onClosed }), body = sheet.body;

  const goneEnv = () => ({ kv: /** @type {Storage} */ (kv), cloud: heroCloud(/** @type {Storage} */ (kv)) });
  const erase = (/** @type {string} */ id, /** @type {string | undefined} */ test = undefined) => {
    const hero = readLocal(/** @type {Storage} */ (kv), id)?.hero;
    dropHero(id, { kv: /** @type {Storage} */ (kv), tab: sessionStorage }, { line: heroLine(hero), cls: mainClass(hero), ...(test ? { test } : {}) });
  };
  const del = (/** @type {string} */ id, /** @type {string | undefined} */ test = undefined) => async () => { erase(id, test); again(); };
  /**
   * Строка героя телефона по его коду. test — имя тестового героя, если это его копия.
   * @param {{id: string, name?: string}} h @param {string} [test]
   */
  const saved = (h, test) => {
    const rec = readLocal(/** @type {any} */ (kv), h.id), hero = rec?.hero;
    return heroRow({
      href: '?h=' + encodeURIComponent(h.id) + partyOf(ctx), name: h.name || hero?.who?.name || NO_NAME, line: heroLine(hero),
      face: hero?.who?.portrait, cls: mainClass(hero), test: !!test, del: del(h.id, test), text: goneWords(h.id, /** @type {Storage} */ (kv)),
    });
  };

  const { heroes, strange } = kv ? whose(kv) : { heroes: [], strange: [] };
  // копии тестовых героев живут среди героев телефона, но показываются в «Тестовых»
  const tests = kv ? Object.keys(SAMPLES).flatMap((k) => heroes.filter((h) => h.id === sampleId(k, kv)).map((h) => saved(h, k))) : [];
  const mine = menuHeroes(kv, ctx);
  if (mine.length) {
    // героя, которого на устройстве ещё нет, удалить отсюда нельзя: сначала он должен открыться
    body.append(part('Мои герои'), ...mine.map((h) => heroRow({ ...h, ...(h.far ? {} : { del: del(h.id), text: goneWords(h.id, /** @type {Storage} */ (kv)) }) })));
  } else {
    const p = document.createElement('p');
    p.className = 'home-shelf-empty';
    p.textContent = kv && me(kv) ? 'Героев в вашем аккаунте пока нет: создайте первого.' : 'Своих героев на этом устройстве пока нет: создайте героя или войдите через Google, если уже играли на другом.';
    body.append(part('Мои герои'), p);
  }
  if (strange.length) {
    const p = document.createElement('p');
    p.className = 'home-shelf-empty';
    p.textContent = 'Эти герои открывались здесь, но они в другом аккаунте Google. Чтобы играть ими, войдите в него.';
    body.append(part('Из другого аккаунта'), p, ...strange.map((h) => saved(h)));
  }
  if (tests.length) body.append(part('Тестовые'), ...tests);
  const gone = document.createElement('div');
  gone.className = 'home-gone';
  /** «Удалённые»: кого ещё можно вернуть. @param {boolean} [tried] сервер уже спрашивали: кто не ушёл, тот ждёт связи */
  const drawGone = (tried = false) => {
    const env = { kv: /** @type {Storage} */ (kv) }, list = kv ? listGone(env) : [];
    gone.hidden = !list.length;
    gone.replaceChildren(...(list.length ? [part('Удалённые')] : []), ...list.map((x) => {
      const n = daysLeft(x, Date.now());
      const b = softBtn('Вернуть', async () => {
        b.disabled = true;
        const r = await backHero(x.id, goneEnv());
        if (r.ok) {
          again();
          return;
        }
        b.disabled = false;
        when.textContent = NOT_BACK[r.why];
      }, 'home-back');
      b.dataset.press = '';
      b.setAttribute('aria-label', `Вернуть героя ${x.name}`.trim());
      const when = document.createElement('span');
      when.textContent = `Можно вернуть ещё ${n} ${plural(n, 'день', 'дня', 'дней')}.${tried && x.own && !x.sent ? ' С сервера удалится, когда появится интернет.' : ''}`;
      return workRow(x.name || NO_NAME, [...(x.line ? [x.line] : []), when], [b]);
    }));
  };
  /** Сервер узнаёт об удалённых: сейчас и когда появится сеть. */
  const tellGone = async () => {
    if (!kv || !listGone({ kv }).some((x) => x.own && !x.sent)) return;
    await sendGone(goneEnv());
    if (gone.isConnected && !gone.querySelector('.home-back:disabled')) drawGone(true);
  };
  drawGone();
  void tellGone();
  window.addEventListener('online', () => { if (gone.isConnected) void tellGone(); });
  body.append(gone);
  return sheet;
}
