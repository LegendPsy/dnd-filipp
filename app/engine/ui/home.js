// Главная: эмблема, «Создать героя» (или «Продолжить создание», если черновик уже есть), «Открыть героя по ссылке
// или коду» (перенос с другого телефона) и герои этого телефона с портретом, уровнем и классом.
// Тестовые герои свёрнуты в одну строку внизу (решение 2026-12-18: друзьям не мешают, для проверки в одно нажатие).
// Создание открывается адресом ?make=1, герой — ?h=<код> (engine/shell/route.js).

import { currentSkin } from './skin.js';
import { listLocal, readLocal } from '../store/local.js';
import { enablePress } from './press.js';
import { SAMPLES, sampleId } from './samples.js';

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

/**
 * @param {HTMLElement} root <main id="app">
 * @param {{ version: string, route: import('../shell/route.js').Route, kv?: Storage, note?: string, code?: string }} ctx
 *   note — что сказать над кнопками; code — код героя, которого не нашли: поле «Открыть по коду» сразу открыто с ним
 */
export function mountHome(root, ctx) {
  root.replaceChildren();
  root.classList.remove('is-sheet');
  enablePress(document);
  const kv = ctx.kv || globalThis.localStorage;

  const panel = document.createElement('section');
  // облик «Дневник странника»: страница дневника на столе, герои — записи с медальоном
  panel.className = 'panel ' + (currentSkin() === 'diary' ? 'home-diary' : 'home-glass');
  panel.dataset.body = 'panel';

  const col = document.createElement('div');
  col.className = 'home';

  const emblem = document.createElement('button');
  emblem.type = 'button';
  emblem.className = 'emblem';
  emblem.setAttribute('aria-label', 'Лист героя');

  /** @param {string} cls @param {string} text @param {string} href */
  const link = (cls, text, href) => {
    const a = document.createElement('a');
    a.className = cls;
    a.textContent = text;
    a.href = href;
    a.dataset.press = '';
    return a;
  };

  let draft = false;
  try {
    draft = !!kv?.getItem(DRAFT_KEY);
  } catch {}
  const title = document.createElement('h1');
  title.className = 'home-title';
  title.textContent = 'Дневник героев';
  col.append(title, emblem);
  if (ctx.note) {
    const n = document.createElement('p');
    n.className = 'home-note';
    n.textContent = ctx.note;
    col.append(n);
  }
  col.append(link('home-go', draft ? 'Продолжить создание героя' : 'Создать героя', '?make=1'));
  col.append(openBox(ctx.code));

  const heroes = kv ? listLocal(/** @type {any} */ (kv)) : [];
  if (heroes.length) {
    const list = document.createElement('nav');
    list.className = 'home-heroes';
    list.setAttribute('aria-label', 'Герои на этом телефоне');
    for (const h of heroes.slice(0, 6)) {
      const row = document.createElement('div');
      row.className = 'home-row';
      const a = link('home-hero', '', '?h=' + encodeURIComponent(h.id));
      const hero = readLocal(/** @type {any} */ (kv), h.id)?.hero;
      const nm = h.name || hero?.who?.name || 'Герой без имени';
      a.setAttribute('aria-label', [nm, heroLine(hero)].filter(Boolean).join(', '));
      // портрет медальоном (нет портрета — первая буква имени), имя, строка «уровень · класс»
      const pic = document.createElement('span');
      pic.className = 'home-pic';
      const face = hero?.who?.portrait;
      if (typeof face === 'string' && face) {
        const img = document.createElement('img');
        img.src = face;
        img.alt = '';
        pic.append(img);
      } else pic.textContent = nm.trim().charAt(0).toUpperCase();
      const txt = document.createElement('span');
      txt.className = 'home-txt';
      const n = document.createElement('span');
      n.className = 'home-name';
      n.textContent = nm;
      txt.append(n);
      const line = heroLine(hero);
      if (line) {
        const sub = document.createElement('span');
        sub.className = 'home-sub';
        sub.textContent = line;
        txt.append(sub);
      }
      a.append(pic, txt);
      // удалить прямо с главной: первое нажатие спрашивает, второе удаляет с телефона и с сервера
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'home-del';
      del.setAttribute('aria-label', `Удалить героя ${h.name || ''}`.trim());
      del.dataset.press = '';
      let armed = false;
      del.addEventListener('click', async () => {
        if (!armed) {
          armed = true;
          row.classList.add('is-armed');
          del.textContent = 'Удалить?';
          return;
        }
        del.disabled = true;
        const [{ deleteHero }, { makeCloud }] = await Promise.all([import('../store/session.js'), import('../store/cloud.js')]);
        await deleteHero(h.id, { kv, tab: sessionStorage, cloud: makeCloud() });
        mountHome(root, ctx);
      });
      row.append(a, del);
      list.append(row);
    }
    col.append(list);
  }

  // тестовые герои для проверки окон (engine/ui/samples.js): кнопка, пока копии нет среди героев телефона.
  // Свёрнуты в одну тихую строку внизу (решение 2026-12-18): друзьям не мешают, раскрываются одним нажатием.
  const tests = kv ? Object.entries(SAMPLES).filter(([k]) => !sampleId(k, kv)) : [];
  if (tests.length) {
    const fold = document.createElement('details');
    fold.className = 'home-tests';
    const t = document.createElement('summary');
    t.className = 'home-tests-t';
    t.textContent = 'Тестовые герои';
    const box = document.createElement('nav');
    box.className = 'home-samples';
    box.setAttribute('aria-label', 'Тестовые герои');
    for (const [k, s] of tests) box.append(link('home-sample', s.n, '?sample=' + k));
    fold.append(t, box);
    col.append(fold);
  }

  const version = document.createElement('div');
  version.className = 'version';
  version.textContent = 'сборка ' + ctx.version;

  panel.append(col, version);
  root.append(panel);
}

/**
 * «Открыть героя по ссылке или коду»: кнопка, по нажатию поле и «Открыть». Ссылку или код дают «Настройки» героя
 * на другом телефоне.
 * @param {string} [code] код, который не нашли: поле сразу открыто с ним
 */
function openBox(code) {
  const box = document.createElement('div');
  box.className = 'home-open';
  const go = document.createElement('button');
  go.type = 'button';
  go.className = 'home-open-go';
  go.dataset.press = '';
  go.textContent = 'Открыть героя по ссылке или коду';

  const form = document.createElement('form');
  form.className = 'home-open-form';
  const label = document.createElement('label');
  label.className = 'home-open-l';
  label.textContent = 'Ссылка или код героя из «Настроек» на другом телефоне';
  const input = document.createElement('input');
  input.className = 'home-open-in';
  input.type = 'text';
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.setAttribute('autocapitalize', 'off');
  input.placeholder = 'Вставьте сюда'; // длинная подсказка обрезалась на телефоне 360 точек; что вставлять, сказано строкой выше
  label.append(input);
  const hint = document.createElement('p');
  hint.className = 'home-open-hint';
  const ok = document.createElement('button');
  ok.type = 'submit';
  ok.className = 'home-open-ok';
  ok.dataset.press = '';
  ok.textContent = 'Открыть героя';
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
    location.assign('?h=' + id);
  });

  const unfold = () => {
    go.hidden = true;
    form.hidden = false;
  };
  go.addEventListener('click', () => {
    unfold();
    input.focus();
  });
  if (code) {
    input.value = code;
    unfold();
  } else form.hidden = true;
  box.append(go, form);
  return box;
}
