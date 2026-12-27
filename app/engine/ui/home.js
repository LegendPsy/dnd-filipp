// Главная: эмблема и две кнопки — «Создать героя» (или «Продолжить создание», если черновик уже есть) и «Готовые герои».
// «Готовые герои» (вариант А, Алексей 2026-12-19) выезжают шторкой снизу: «Мои герои» и «Тестовые» строками
// с медальоном (портрет или знак класса), уровнем и подклассом, крестик спрашивает и удаляет; «Удалённые» 30 дней с кнопкой
// «Вернуть» (store/gone.js). Под кнопками вход через Google и аккаунт (account.js): с ним герои одни и те же на всех устройствах.
// Ссылки и кода героя для людей больше нет (Алексей 2026-12-27: «эту функцию убираем»).
// Создание открывается адресом ?make=1, герой — ?h=<код> (engine/shell/route.js).

import './skin.js'; // ставит имя облика на страницу: главной нужны его краски
import { listLocal, mineList, readLocal } from '../store/local.js';
import { listGone, daysLeft, goesFromServer, dropHero, backHero, sendGone, isGone, GONE_DAYS } from '../store/gone.js';
import { enablePress } from './press.js';
import { SAMPLES, sampleId, sampleGone, hideSample, showSample, heroCloud } from './samples.js';
import { notHere } from '../store/mine.js';
import { me } from '../store/account.js';
import { mayPlay } from '../store/gate.js';
import { classGlyph } from './class-signs.js';
import { askFresh } from '../shell/fresh.js';
import { goldLink, softBtn } from './buttons.js';
import { partHead } from './heads.js';
import { pickRow, workRow, facePic } from './rows.js';
import { plural } from './words.js';
import { homeSheet } from './home-sheet.js';
import { accountPart } from './account.js';
import { heroLine, mainClass } from './hero-words.js';
import { sureAsk } from './ask-box.js';
import { wideOf } from './wide-mode.js';
import { showCode } from '../store/party-code.js';

/** Ключ черновика создания на телефоне (общий с экраном создания). */
export const DRAFT_KEY = 'app-create-draft';

/**
 * @param {HTMLElement} root <main id="app">
 * @param {{ version: string, route: import('../shell/route.js').Route, kv?: Storage, note?: string, code?: string, shelf?: boolean, held?: boolean }} ctx
 *   note — что сказать над кнопками; code — код героя, который не открылся; shelf — шторка открыта сразу (после удаления героя);
 *   held — шли к герою или к созданию, а вход обязателен (store/gate.js): войдут — страница откроет, куда шли
 */
export function mountHome(root, ctx) {
  root.replaceChildren();
  root.classList.remove('is-sheet');
  enablePress(document);
  const kv = ctx.kv || globalThis.localStorage;

  const panel = document.createElement('section');
  // облик «Дневник странника»: страница дневника на столе, герои — записи с медальоном
  panel.className = 'panel';
  panel.dataset.body = 'panel';

  const col = document.createElement('div');
  col.className = 'home';

  const emblem = document.createElement('button');
  emblem.type = 'button';
  emblem.className = 'emblem';
  emblem.setAttribute('aria-label', 'Лист героя');

  let draft = false;
  try {
    draft = !!kv?.getItem(DRAFT_KEY);
  } catch {}
  const title = document.createElement('h1');
  title.className = 'home-title';
  title.textContent = 'Дневник героев';
  col.append(title, emblem);
  const may = mayPlay(kv);
  if (ctx.route.party) col.append(inviteCard(ctx.route.party, may));
  // открыли по ссылке героя, которого сами удалили: код верный, искать его не надо
  const gone = !!ctx.code && !!kv && isGone(kv, ctx.code);
  if (gone) ctx = { ...ctx, code: undefined, shelf: true, note: 'Этого героя вы удалили. Вернуть его можно в «Готовых героях», внизу, в «Удалённых».' };
  if (ctx.note) {
    const n = document.createElement('p');
    n.className = 'home-note';
    n.textContent = ctx.note;
    col.append(n);
  }
  // «+» рисуется в CSS (.is-new::before), в тексте кнопки только слова
  const make = goldLink(draft ? 'Продолжить создание героя' : 'Создать героя', '?make=1' + partyOf(ctx), 'home-go' + (draft ? '' : ' is-new'));
  make.dataset.press = '';
  if (may) col.append(make);

  const shelf = readyShelf(root, ctx, kv);
  const ready = softBtn('', () => shelf.open(true), 'home-ready');
  ready.dataset.press = '';
  ready.setAttribute('aria-haspopup', 'dialog');
  const rt = document.createElement('span');
  rt.textContent = 'Готовые герои';
  const cnt = document.createElement('span');
  cnt.className = 'home-ready-n';
  cnt.textContent = String(shelf.count);
  ready.append(rt, cnt);
  ready.setAttribute('aria-label', `Готовые герои: ${shelf.count}`);
  if (may) col.append(ready);
  // вошли, пришли или пропали герои: главная рисуется заново, шторка остаётся, как была
  if (kv) col.append(accountPart({ kv, again: () => (ctx.held && mayPlay(kv) ? location.reload() : mountHome(root, { ...ctx, code: undefined, note: undefined, shelf: shelf.el.classList.contains('is-open') })) }));
  col.append(freshRow());

  const version = document.createElement('div');
  version.className = 'version';
  version.textContent = 'сборка ' + ctx.version;

  panel.append(col, version, ...(may ? [shelf.el] : []));
  root.append(panel);
  if (may && ctx.shelf) shelf.open(false);
}

/** Приглашение едет вместе с героем, которого откроют или создадут. @param {Parameters<typeof mountHome>[1]} ctx */
const partyOf = (ctx) => (ctx.route.party ? '&party=' + ctx.route.party : '');

/** Айфон или айпад, а страница открыта в браузере, не с экрана «Домой»: герои там и тут разные. */
const inBrowser = () => /iPhone|iPad|iPod/.test(navigator.userAgent) && !(/** @type {any} */ (navigator).standalone);

/** Открыли ссылку-приглашение: куда зовут и что сделать. @param {string} code @param {boolean} may герои уже видны */
function inviteCard(code, may) {
  const box = document.createElement('div');
  box.className = 'home-invite';
  const line = (/** @type {string} */ t) => { const p = document.createElement('p'); p.className = 'home-note'; p.textContent = t; box.append(p); };
  line(`Вас зовут в партию ${showCode(code)}. ${may ? 'Откройте своего героя или создайте нового.' : 'Войдите, а потом выберите героя или создайте нового.'}`);
  if (inBrowser()) line('Пользуетесь приложением с экрана «Домой»? Откройте его там и впишите этот код на вкладке «Партия».');
  return box;
}

/**
 * Строка «какая версия» с кнопкой «Обновить» (Алексей 2026-12-19: часто открывалась старая).
 * Сама проверяет при показе главной; кнопка проверяет ещё раз и включает новую.
 */
function freshRow() {
  const row = document.createElement('div');
  row.className = 'home-fresh';
  const text = document.createElement('p');
  text.className = 'home-fresh-t';
  text.setAttribute('aria-live', 'polite');
  const btn = softBtn('Обновить', () => run(), 'home-fresh-b');
  btn.dataset.press = '';
  row.append(text, btn);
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
 * Шторка «Готовые герои»: герои устройства и аккаунта, тестовые герои (сохранённая копия или кнопка «создать копию»), удалённые.
 * @param {HTMLElement} root @param {Parameters<typeof mountHome>[1]} ctx @param {Storage | undefined} kv
 * @returns {{el: HTMLElement, count: number, open: (slide: boolean) => void}}
 */
function readyShelf(root, ctx, kv) {
  // на планшете и компьютере список героев не выезжает, а сразу лежит второй страницей (windows.css, тот же порог в wide-mode.js)
  const sheet = homeSheet('Готовые герои', { page: !!wideOf(innerWidth, innerHeight) }), body = sheet.body;

  const again = () => mountHome(root, { ...ctx, code: undefined, note: undefined, shelf: true });
  const goneEnv = () => ({ kv: /** @type {Storage} */ (kv), cloud: heroCloud(/** @type {Storage} */ (kv)) });
  const erase = (/** @type {string} */ id, /** @type {string | undefined} */ test = undefined) => {
    const hero = readLocal(/** @type {Storage} */ (kv), id)?.hero;
    dropHero(id, { kv: /** @type {Storage} */ (kv), tab: sessionStorage }, { line: heroLine(hero), cls: mainClass(hero), ...(test ? { test } : {}) });
  };
  const del = (/** @type {string} */ id) => async () => { erase(id); again(); };
  /** Крестик тестового героя: стереть копию, если она есть, и больше его не предлагать. */
  const drop = (/** @type {string} */ k, /** @type {string | undefined} */ id = undefined) => async () => {
    hideSample(k, /** @type {Storage} */ (kv));
    if (id) erase(id, k);
    again();
  };
  /**
   * Строка героя телефона по его коду. test — имя тестового героя: удалённый уходит и из «Тестовых».
   * @param {{id: string, name?: string}} h @param {string} [test]
   */
  const saved = (h, test) => {
    const rec = readLocal(/** @type {any} */ (kv), h.id), hero = rec?.hero;
    return heroRow({
      href: '?h=' + encodeURIComponent(h.id) + partyOf(ctx), name: h.name || hero?.who?.name || 'Герой без имени', line: heroLine(hero),
      face: hero?.who?.portrait, cls: mainClass(hero), test: !!test, del: test ? drop(test, h.id) : del(h.id), text: goneWords(h.id, /** @type {Storage} */ (kv)),
    });
  };

  /** Герой аккаунта без копии на устройстве. @param {import('../store/local.js').Row} h */
  const farRow = (h) => {
    const words = { build: { lv: h.cls.map((c) => ({ cls: c })) } };
    return heroRow({ href: '?h=' + encodeURIComponent(h.id) + partyOf(ctx), name: h.n || 'Герой без имени', line: heroLine(words), cls: mainClass(words) });
  };

  const heroes = kv ? listLocal(/** @type {any} */ (kv)) : [];
  // копии тестовых героев живут среди героев телефона, но показываются в «Тестовых»
  const copies = new Set(kv ? Object.keys(SAMPLES).map((k) => sampleId(k, kv)).filter(Boolean) : []);
  const other = new Set(kv ? mineList(kv).other : []);
  /** Герои аккаунта, которые сюда ещё не скачались: откроются с сервера. */
  const far = kv && me(kv) ? notHere(kv) : [];
  const mine = heroes.filter((h) => !copies.has(h.id) && !other.has(h.id)), strange = heroes.filter((h) => other.has(h.id));
  const tests = Object.entries(SAMPLES).filter(([k]) => !kv || !sampleGone(k, kv) || sampleId(k, kv));
  if (mine.length + far.length) {
    const rows = [...mine.map((h) => ({ at: h.at, row: () => saved(h) })), ...far.map((h) => ({ at: h.at, row: () => farRow(h) }))];
    if (kv && me(kv)) rows.sort((a, b) => b.at - a.at); // на всех устройствах один порядок: кто изменился последним, тот первый
    body.append(part('Мои герои'), ...rows.map((x) => x.row()));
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
  if (tests.length && kv) {
    body.append(part('Тестовые'));
    for (const [k, s] of tests) {
      const id = sampleId(k, kv);
      const h = id && heroes.find((x) => x.id === id);
      body.append(h ? saved(h, k) : heroRow({ href: '?sample=' + k + partyOf(ctx), name: s.name, line: s.line, cls: s.cls, test: true, del: drop(k), text: 'Он пропадёт из списка на этом устройстве.' }));
    }
  }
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
          if (x.test) showSample(x.test, /** @type {Storage} */ (kv));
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
      return workRow(x.name || 'Герой без имени', [...(x.line ? [x.line] : []), when], [b]);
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
  return { el: sheet.el, count: mine.length + far.length + (kv ? tests.length : 0), open: sheet.open };
}
