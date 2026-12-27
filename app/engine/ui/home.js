// Главная: эмблема и две кнопки — «Создать героя» (или «Продолжить создание», если черновик уже есть) и «Готовые герои».
// «Готовые герои» (вариант А, Алексей 2026-12-19) выезжают шторкой снизу: «Мои герои» и «Тестовые» строками
// с медальоном (портрет или знак класса), уровнем и подклассом, крестик спрашивает и удаляет; «Удалённые» 30 дней с кнопкой
// «Вернуть» (store/gone.js); внизу шторки «Открыть героя по ссылке или коду» (перенос с другого телефона).
// Создание открывается адресом ?make=1, герой — ?h=<код> (engine/shell/route.js).

import './skin.js'; // ставит имя облика на страницу: главной нужны его краски
import { listLocal, readLocal } from '../store/local.js';
import { listGone, daysLeft, goesFromServer, dropHero, backHero, sendGone, isGone, GONE_DAYS } from '../store/gone.js';
import { enablePress } from './press.js';
import { SAMPLES, sampleId, sampleGone, hideSample, showSample } from './samples.js';
import { classGlyph } from './class-signs.js';
import { askFresh } from '../shell/fresh.js';
import { goldLink, goldBtn, softBtn, closeBtn } from './buttons.js';
import { partHead } from './heads.js';
import { pickRow, workRow, facePic } from './rows.js';
import { plural } from './words.js';
import { textField } from './fields.js';
import { sureAsk } from './ask-box.js';
import { wideOf } from './wide-mode.js';
import { showCode } from '../store/party-code.js';

/** Ключ черновика создания на телефоне (общий с экраном создания). */
export const DRAFT_KEY = 'app-create-draft';

/** Названия классов для строки героя на главной (сверено с rules/2014/classes, проверка tests/ui/home-parts.test.js). */
export const CLASS_N = {
  artificer: 'Изобретатель', barbarian: 'Варвар', bard: 'Бард', cleric: 'Жрец', druid: 'Друид', fighter: 'Воин',
  monk: 'Монах', paladin: 'Паладин', ranger: 'Следопыт', rogue: 'Плут', sorcerer: 'Чародей', warlock: 'Колдун',
  wizard: 'Волшебник',
};

/**
 * Код героя из того, что вставили или набрали: ссылка целиком (…?h=<код>) или сам код, можно с пробелами и чёрточками.
 * @param {string} text @returns {string | null} 32 знака 0–9 a–f или null
 */
export function codeFrom(text) {
  const t = String(text || '').trim();
  const m = t.match(/[?&#]h=([0-9a-f]{32})(?![0-9a-f])/i);
  if (m) return m[1].toLowerCase();
  const bare = t.replace(/[\s\-–—_.]/g, '');
  return /^[0-9a-f]{32}$/i.test(bare) ? bare.toLowerCase() : null;
}

/** Код героя группами по четыре знака: так его легче прочитать и набрать. @param {string} id */
export const codeGroups = (id) => (id.match(/.{1,4}/g) || []).join(' ');

/**
 * «3 уровень · Варвар», при нескольких классах «5 уровень · Варвар 3, Жрец 2».
 * @param {any} hero @returns {string}
 */
export function heroLine(hero) {
  const lv = Array.isArray(hero?.build?.lv) ? hero.build.lv : [];
  if (!lv.length) return '';
  /** @type {Map<string, number>} */
  const by = new Map();
  for (const l of lv) by.set(l?.cls, (by.get(l?.cls) || 0) + 1);
  const name = (/** @type {string} */ c) => /** @type {Record<string, string>} */ (CLASS_N)[c] || c;
  const cls = by.size === 1 ? name([...by.keys()][0]) : [...by].map(([c, n]) => `${name(c)} ${n}`).join(', ');
  return `${lv.length} уровень · ${cls}`;
}

/** Главный класс героя (больше всего уровней) — для значка в медальоне. @param {any} hero @returns {string} */
export function mainClass(hero) {
  const lv = Array.isArray(hero?.build?.lv) ? hero.build.lv : [];
  /** @type {Map<string, number>} */
  const by = new Map();
  for (const l of lv) by.set(l?.cls, (by.get(l?.cls) || 0) + 1);
  return [...by].sort((x, y) => y[1] - x[1])[0]?.[0] || '';
}

/**
 * @param {HTMLElement} root <main id="app">
 * @param {{ version: string, route: import('../shell/route.js').Route, kv?: Storage, note?: string, code?: string, shelf?: boolean }} ctx
 *   note — что сказать над кнопками; code — код героя, которого не нашли: шторка «Готовые герои» сразу открыта, поле кода
 *   с ним; shelf — шторка открыта сразу (после удаления героя)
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
  if (ctx.route.party) col.append(inviteCard(ctx.route.party));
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
  col.append(make);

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
  col.append(ready);
  col.append(freshRow());

  const version = document.createElement('div');
  version.className = 'version';
  version.textContent = 'сборка ' + ctx.version;

  panel.append(col, version, shelf.el);
  root.append(panel);
  if (ctx.code || ctx.shelf) shelf.open(false);
}

/** Приглашение едет вместе с героем, которого откроют или создадут. @param {Parameters<typeof mountHome>[1]} ctx */
const partyOf = (ctx) => (ctx.route.party ? '&party=' + ctx.route.party : '');

/** Айфон или айпад, а страница открыта в браузере, не с экрана «Домой»: герои там и тут разные. */
const inBrowser = () => /iPhone|iPad|iPod/.test(navigator.userAgent) && !(/** @type {any} */ (navigator).standalone);

/** Открыли ссылку-приглашение: куда зовут и что сделать. @param {string} code */
function inviteCard(code) {
  const box = document.createElement('div');
  box.className = 'home-invite';
  const line = (/** @type {string} */ t) => { const p = document.createElement('p'); p.className = 'home-note'; p.textContent = t; box.append(p); };
  line(`Вас зовут в партию ${showCode(code)}. Откройте своего героя или создайте нового.`);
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
  return `Он пропадёт только с этого устройства, на сервере останется. Вернуть его можно внизу списка, а через ${GONE_DAYS} дней только по коду:\n${codeGroups(id)}`;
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
 * Шторка «Готовые герои»: герои телефона, тестовые герои (сохранённая копия или кнопка «создать копию»), поле кода.
 * @param {HTMLElement} root @param {Parameters<typeof mountHome>[1]} ctx @param {Storage | undefined} kv
 * @returns {{el: HTMLElement, count: number, open: (slide: boolean) => void}}
 */
function readyShelf(root, ctx, kv) {
  // на планшете и компьютере список героев не выезжает, а сразу лежит второй страницей (windows.css, тот же порог в wide-mode.js)
  const page = !!wideOf(innerWidth, innerHeight);
  const wrap = document.createElement('div');
  wrap.className = 'home-shelf';
  wrap.hidden = true;
  const dim = document.createElement('div');
  dim.className = 'home-shelf-dim';
  const box = document.createElement('div');
  box.className = 'home-shelf-box';
  box.setAttribute('role', page ? 'region' : 'dialog');
  if (!page) box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Готовые герои');

  const head = document.createElement('div');
  head.className = 'home-shelf-head';
  const grab = document.createElement('span');
  grab.className = 'home-shelf-grab';
  grab.setAttribute('aria-hidden', 'true');
  const t = document.createElement('h2');
  t.className = 'home-shelf-t';
  t.textContent = 'Готовые герои';
  const x = closeBtn(() => {}, 'home-shelf-x');
  x.dataset.press = '';
  head.append(grab, t, x);

  const body = document.createElement('div');
  body.className = 'home-shelf-body';

  const again = () => mountHome(root, { ...ctx, code: undefined, note: undefined, shelf: true });
  /** Сервер нужен только тем, у кого есть удалённые. */
  const goneEnv = async () => ({ kv: /** @type {Storage} */ (kv), cloud: (await import('../store/cloud.js')).makeCloud() });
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

  const heroes = kv ? listLocal(/** @type {any} */ (kv)) : [];
  // копии тестовых героев живут среди героев телефона, но показываются в «Тестовых»
  const copies = new Set(kv ? Object.keys(SAMPLES).map((k) => sampleId(k, kv)).filter(Boolean) : []);
  const mine = heroes.filter((h) => !copies.has(h.id));
  const tests = Object.entries(SAMPLES).filter(([k]) => !kv || !sampleGone(k, kv) || sampleId(k, kv));
  if (mine.length) {
    body.append(part('Мои герои'));
    for (const h of mine) body.append(saved(h));
  } else {
    const p = document.createElement('p');
    p.className = 'home-shelf-empty';
    p.textContent = 'Своих героев на этом устройстве пока нет: создайте героя или откройте его по коду.';
    body.append(part('Мои герои'), p);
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
        const r = await backHero(x.id, await goneEnv());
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
    await sendGone(await goneEnv());
    if (gone.isConnected && !gone.querySelector('.home-back:disabled')) drawGone(true);
  };
  drawGone();
  void tellGone();
  window.addEventListener('online', () => { if (gone.isConnected) void tellGone(); });
  body.append(gone, openBox(ctx.code, partyOf(ctx)));
  box.append(head, body);
  wrap.append(dim, box);

  const close = () => {
    wrap.classList.remove('is-open');
    const done = () => {
      if (!wrap.classList.contains('is-open')) wrap.hidden = true;
    };
    box.addEventListener('transitionend', done, { once: true });
    setTimeout(done, 400); // если перехода нет (уменьшенное движение)
  };
  x.addEventListener('click', close);
  dim.addEventListener('click', close);
  wrap.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });
  // шторка уходит вниз жестом за шапку
  let y0 = -1;
  head.addEventListener('touchstart', (e) => {
    y0 = e.touches[0].clientY;
  }, { passive: true });
  head.addEventListener('touchmove', (e) => {
    if (y0 < 0) return;
    const dy = Math.max(0, e.touches[0].clientY - y0);
    box.style.transition = 'none';
    box.style.transform = `translateY(${dy}px)`;
  }, { passive: true });
  head.addEventListener('touchend', (e) => {
    if (y0 < 0) return;
    const dy = e.changedTouches[0].clientY - y0;
    y0 = -1;
    box.style.transition = '';
    box.style.transform = '';
    if (dy > 70) close();
  });

  return {
    el: wrap,
    count: mine.length + (kv ? tests.length : 0),
    open: (slide) => {
      wrap.hidden = false;
      if (!slide) {
        wrap.classList.add('is-open', 'no-slide');
        requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.remove('no-slide')));
        return;
      }
      void box.offsetHeight; // начальное положение внизу, потом выезд
      wrap.classList.add('is-open');
    },
  };
}

/**
 * «Открыть героя по ссылке или коду»: кнопка, по нажатию поле и «Открыть». Ссылку или код дают «Настройки» героя
 * на другом телефоне.
 * @param {string} [code] код, который не нашли: поле сразу открыто с ним @param {string} [party] приглашение, которое едет с героем
 */
function openBox(code, party = '') {
  const box = document.createElement('div');
  box.className = 'home-open';
  const go = softBtn('Открыть героя по ссылке или коду', () => {
    unfold();
    input.focus();
  }, 'home-open-go');
  go.dataset.press = '';

  const form = document.createElement('form');
  form.className = 'home-open-form';
  const label = document.createElement('label');
  label.className = 'home-open-l';
  label.textContent = 'Ссылка или код героя из «Настроек» на другом телефоне';
  // длинная подсказка обрезалась на телефоне 360 точек; что вставлять, сказано строкой выше
  const input = textField({ hint: 'Вставьте сюда', cls: 'home-open-in' });
  input.spellcheck = false;
  input.setAttribute('autocapitalize', 'off');
  label.append(input);
  const hint = document.createElement('p');
  hint.className = 'home-open-hint';
  const ok = goldBtn('Открыть героя', () => {}, 'home-open-ok');
  ok.type = 'submit';
  ok.dataset.press = '';
  form.append(label, hint, ok);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = codeFrom(input.value);
    if (!id) {
      hint.textContent = input.value.trim()
        ? 'Код героя — 32 знака: цифры и буквы от a до f. Сверьте с кодом на другом телефоне или вставьте ссылку целиком.'
        : 'Вставьте ссылку на героя или наберите его код.';
      input.focus();
      return;
    }
    location.assign('?h=' + id + party);
  });

  const unfold = () => {
    go.hidden = true;
    form.hidden = false;
  };
  if (code) {
    input.value = code;
    unfold();
  } else form.hidden = true;
  box.append(go, form);
  return box;
}
