// НОВИЧОК: робот, который проходит дорогу ДО КОНЦА, как человек, впервые открывший приложение, и сверяет, случилось ли то,
// что он выбрал. Прежний робот («непоседа») жмёт что попало и следит, чтобы ничего не сломалось; он не знает, чего хотел,
// поэтому «выбрал барда, а записался следопыт» для него порядок: ошибок нет, экран ответил. Так ошибку и нашла подруга
// Алексея 2027-01-02, а не мы.
//
//   node tools/robots/novice.js level ranger@1,wizard@4 seed=1 times=3      взять уровень
//   node tools/robots/novice.js make seed=1 times=3                         создать героя с нуля
//   node tools/robots/novice.js gm ranger@2 seed=1                          «Мастер разрешил»: всё подряд
//   node tools/robots/novice.js find                                        найти каждую расу, предысторию, черту, как ищут люди
//   node tools/robots/novice.js night 1                                     ночной обход, часть 1, 2 или 3 (.github/workflows/robots.yml)
//   APP=/другая/папка/app node tools/robots/novice.js …                     играть в другую версию приложения
//
// Законы (нарушен хоть один — ответ 1 и путь словами, с зерном, по которому его повторить):
//  1. нажал — значит выбрал: нажатое не подменяется молча прежним, пока «Дальше» готова вести дальше;
//  2. выбрал — значит записано: всё, что стояло выбранным, когда ушли с листа, и последнее нажатое есть в записи героя;
//  3. дорога кончается: из любого листа есть куда идти, и до конца можно дойти;
//  4. разрешил — значит что-то появилось: разрешение мастера меняет самого героя, а не только галочку;
//  5. что есть в правилах, то находится: по имени, с опиской, и в любом мире (или сказано, где оно);
//  6. ни одной ошибки страницы;
//  7. ожидание кончается: «Загружаю…» и подобное не стоит дольше 20 секунд;
//  8. слова не заезжают на раму, какой бы вид (скин) ни надели: робот каждый раз берёт другой.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual as same } from 'node:util';
import { crooked, scanFrames, scanSeats } from '../../tests/helpers/frame-safe.js';
import { slips, unwritten } from './laws.js';
import { dice, from, heroOf, looks, openHall, openTable } from './table.js';

/** @typedef {import('./table.js').Table} Table */
/** @typedef {import('./laws.js').Pick} Pick */
/** @typedef {{what: string, path: string[]}} Bad */
/** @typedef {import('./laws.js').Chosen} Chosen */

const OUT = '/tmp/novice';
mkdirSync(OUT, { recursive: true });
const SCREENS = ['iphone', 'iphone-small', 'android', 'tablet-port', 'laptop'];

/** Имена всех записей правил: по ним видно, что выбранное — умение, класс или вещь, а не настройка листа. */
async function ruleIds() {
  const { C } = await from('tests/helpers/new-hero.js');
  const ids = new Set();
  for (const v of Object.values(C.rules)) if (v instanceof Map) for (const k of v.keys()) ids.add(String(k));
  ids.delete('gold'); // «золото вместо набора» ложится монетами, а не записью правил
  return ids;
}

/** Прокрутить к плитке с этим номером и сказать, куда ткнуть. @param {Table} T @param {Pick} p */
const spot = (T, p) => T.page.evaluate(async ([id, text]) => {
  const all = /** @type {HTMLElement[]} */ ([...document.querySelectorAll('[aria-pressed],[aria-checked],[role=radio][aria-selected]')]).filter((e) => e.getBoundingClientRect().width > 2);
  const e = all.find((x) => (id ? x.dataset.id === id : (x.innerText || x.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().startsWith(text.slice(0, 40))));
  if (!e) return null;
  e.scrollIntoView({ block: 'center' });
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const r = e.getBoundingClientRect();
  for (const [a, b] of [[.5, .5], [.3, .3], [.7, .3], [.3, .7], [.7, .7]]) {
    const x = r.left + r.width * a, y = r.top + r.height * b, top = document.elementFromPoint(x, y);
    if (top && e.contains(top)) return { x, y };
  }
  return null;
}, /** @type {[string, string]} */ ([p.id, p.text]));

/** Кнопки листа, которые не выбор и не дорога назад: «бросить кубики», плюс и минус. @param {Table} T @returns {Promise<{text: string, x: number, y: number}[]>} */
const pokes = async (T) => (await T.eye('look')).filter((/** @type {any} */ b) => !b.off && !/^(закрыть|назад|в меню|начать заново|отмен|понятно|дальше|\d+$|x$|button)|впишите|найти|подробн|описание/i.test(b.text));

/**
 * Пройти окно до конца: на каждом листе что-нибудь выбрать (и то, что просто просится, и тусклое) и нажать «Дальше».
 * @param {Table} T @param {() => number} rnd
 * @param {{title: () => Promise<string>, over: () => Promise<boolean>, want?: string, max?: number}} o
 *   title — на каком мы листе; over — дорога кончилась; want — чего человек хочет (номер плитки): увидел — нажал
 */
async function walk(T, rnd, o) {
  /** @type {string[]} */ const path = [];
  /** @type {Bad[]} */ const bad = [];
  /** @type {Chosen[]} */ const chosen = [];
  const put = async (/** @type {string} */ what) => {
    if (bad.some((b) => b.what === what)) return;
    bad.push({ what, path: path.slice() });
    if (bad.length < 4) await T.snap(bad.length); // в тот самый миг, а не в конце дороги
  };
  /** @type {Pick | null} */ let last = null;
  let lvl = 0; // какой уровень берём: вернуться на шаг назад не значит взять следующий
  let told = false; // приложение ответило словами
  let sheet = await o.title(), here = 0, got = false;
  const touch = async (/** @type {Pick} */ p) => {
    const at = await spot(T, p);
    if (!at) return false;
    path.push(`«${p.text.slice(0, 50)}»${p.off ? ' (тусклое)' : ''}`);
    const words = () => T.page.evaluate(() => document.body.innerText.split('\n').map((x) => x.trim()).filter((x) => x.length > 20)), old = new Set(await words());
    const r = await T.tap(at.x, at.y);
    last = p;
    told = (await words()).some((x) => !old.has(x));
    for (const e of r.errors) await put('ошибка страницы: ' + e.slice(0, 200));
    if (r.swapped) await put(r.swapped);
    return true;
  };
  for (let i = 0; i < (o.max || 400); i++) {
    if (await o.over()) return { path, bad, chosen, done: true };
    const now = await o.title();
    if (now !== sheet || i === 0) { // новый лист: глядим на него и глазами
      for (const x of (await T.page.evaluate(scanFrames, 1)).near) await put('слова заехали на раму: ' + x);
      for (const x of crooked((await T.page.evaluate(scanSeats)).seats)) await put('слова или цифры стоят мимо середины: ' + x);
      for (const x of await T.eye('stuck', 20)) await put(x);
    }
    if (now !== sheet) { sheet = now; here = 0; last = null; path.push(`[${now}]`); lvl = Number(/Что даёт (\d+)/.exec(now)?.[1] || lvl); }
    if (++here > 60) { await put(`с листа «${sheet}» не уйти: 60 нажатий, а «Дальше» не готова`); break; }
    /** @type {Pick[]} */ const picks = await T.eye('picks');
    // передумал на том же уровне: плитка снова на виду и снята, значит, выбора больше нет
    for (const c of chosen) if (c.lvl === lvl) c.on = c.on.filter((a) => !picks.some((p) => p.id === a.id && !p.on));
    const wish = !got && o.want ? picks.find((p) => p.id === o.want && !p.on) : undefined;
    if (wish) { got = true; if (await touch(wish)) continue; }
    const go = await T.eye('forward'), free = picks.filter((p) => !p.on);
    // человек часто пробует что-то ещё, хотя лист уже отвечен
    if (free.length && (!go || (here === 1 && !got && rnd() < 0.5))) {
      const p = free[Math.floor(rnd() * free.length)];
      if (await touch(p)) continue;
    }
    if (go) {
      // у одного вопроса бывает несколько листов подряд (заговоры, потом заклинания): каждый запоминаем отдельно
      const on = picks.filter((p) => p.on);
      // «Уже выбрано 2, сначала снимите одно» — честный отказ, сказанный словами; когда выбирают одно, слов мало: смотри закон 1
      chosen.push({ sheet, lvl, on, last: told && on.length > 1 ? null : last });
      last = null;
      path.push(`→ ${go.text}`);
      const r = await T.tap(go.x, go.y);
      for (const e of r.errors) await put('ошибка страницы: ' + e.slice(0, 200));
      if (!r.changes) await put(`«${go.text}» нажимается, а экран молчит`);
      await T.page.waitForTimeout(150);
      continue;
    }
    // пустое поле: человек пишет имя
    const field = T.page.locator('.mk-input:visible, input:visible:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=search]):not(.fld-find *)').first();
    if (here < 4 && await field.count() && !(await field.inputValue())) { await field.fill('Проба'); path.push('написал «Проба»'); await T.calm(); continue; }
    // поверх листа открылось чужое окно (история бросков, описание): человек его закрывает
    const shut = T.page.locator('.drawer.is-in:not(.is-behind) button[aria-label*="акрыть"]:visible, .drawer.is-in:not(.is-behind) .d-x:visible').last();
    if (await shut.count()) { path.push('✕'); await shut.click().catch(() => {}); await T.calm(); continue; }
    const l = await pokes(T);
    if (!l.length) { if (here > 8) { await put(`на листе «${sheet}» нечего нажать, а «Дальше» не готова`); break; } await T.page.waitForTimeout(200); continue; }
    const b = l[Math.floor(rnd() * l.length)];
    path.push(b.text.slice(0, 40));
    await T.tap(b.x, b.y);
  }
  await put(`до конца не дошёл, остановился на «${sheet}»`);
  return { path, bad, chosen, done: false };
}

const levelTitle = (/** @type {Table} */ T) => () => T.page.evaluate(() => (/** @type {HTMLElement | null} */ (document.querySelector('.lv-title'))?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80));
const levelOver = (/** @type {Table} */ T) => () => T.page.evaluate(() => !document.querySelector('.lv-layer.is-open'));

/**
 * Взять уровень. Половина новичков хочет второй класс: идёт по той дороге, что показана, и жмёт нужный класс.
 * @param {Table} T @param {string} spec @param {() => number} rnd @param {Set<string>} ids @returns {Promise<{path: string[], bad: Bad[], note: string}>}
 */
async function level(T, spec, rnd, ids) {
  const id = await T.hero(await heroOf(spec)), was = await T.record(id);
  await T.page.locator('.lv-plus').first().click(); await T.calm(); await T.page.waitForTimeout(300);
  const own = was.build.lv[0].cls;
  const all = ['barbarian', 'bard', 'cleric', 'druid', 'fighter', 'monk', 'paladin', 'ranger', 'rogue', 'sorcerer', 'warlock', 'wizard'].filter((c) => c !== own);
  const want = rnd() < 0.6 ? all[Math.floor(rnd() * all.length)] : '';
  /** @type {string[]} */ const road = [];
  let nowhere = false;
  if (want && !(await T.eye('picks')).some((/** @type {Pick} */ p) => p.id === want)) {
    const l = T.page.locator('.lv-layer button:visible').filter({ hasText: /втор(ой|ого) класс|друг(ой|ом) класс|чей (это )?\d* ?уровень/i }).first();
    if (await l.count()) { road.push((await l.innerText()).replace(/\s+/g, ' ')); await l.click(); await T.calm(); } else nowhere = true;
  }
  const w = await walk(T, rnd, { title: levelTitle(T), over: levelOver(T), want });
  const now = await T.record(id);
  for (const b of w.bad) b.path.unshift(...road);
  if (nowhere) w.bad.push({ what: 'человек хочет второй класс, а на первом листе уровня к нему нет дороги', path: road });
  const path = [...road, ...w.path];
  if (w.done) {
    if (now.build.lv.length !== was.build.lv.length + 1) w.bad.push({ what: `окно закрылось, а уровней ${now.build.lv.length}, было ${was.build.lv.length}`, path });
    for (const what of unwritten(w.chosen, was.build.lv.length, now.build, ids)) w.bad.push({ what, path });
  }
  return { path, bad: w.bad, note: `${want ? 'хотел ' + want : 'свой класс'}, взял ${now.build.lv.at(-1).cls}` };
}

/** Создать героя с нуля. @param {Table} T @param {() => number} rnd @param {Set<string>} ids @returns {Promise<{path: string[], bad: Bad[], note: string}>} */
async function make(T, rnd, ids) {
  await T.open('?make=1'); await T.calm();
  const title = () => T.page.evaluate(() => ((/** @type {HTMLElement | null} */ (document.querySelector('.mk-head h1, .mk-head h2, .mk h1, .mk h2, [class^=mk-] h2, [class^=mk-] h1'))?.innerText || '') + ' ' + (/** @type {HTMLElement | null} */ (document.querySelector('.lv-title'))?.innerText || '')).replace(/\s+/g, ' ').trim().slice(0, 80));
  const over = async () => /[?&]h=/.test(T.page.url());
  const w = await walk(T, rnd, { title, over });
  let note = '';
  if (w.done) {
    await T.ready();
    const now = await T.record(new URL(T.page.url()).searchParams.get('h') || '');
    for (const what of unwritten(w.chosen, null, now, ids)) w.bad.push({ what, path: w.path });
    note = `${now.build.race} ${now.build.lv.map((/** @type {any} */ e) => e.cls).join('+')}`;
  }
  return { path: w.path, bad: w.bad, note };
}

/** Верхнее окно. */
const TOP = '.drawer.is-in:not(.is-behind)';

/**
 * «Мастер разрешил»: открыть раздел, отметить что-то одно, закрыть всё. У героя должно прибавиться, или окно само повело дальше.
 * @param {Table} T @param {string} spec @param {number} part который раздел @param {() => number} rnd @returns {Promise<{path: string[], bad: Bad[], note: string}>}
 */
async function gm(T, spec, part, rnd) {
  const { derive } = await from('engine/core/derive.js'), { C } = await from('tests/helpers/new-hero.js');
  const id = await T.hero(await heroOf(spec)), was = await T.record(id);
  /** @type {string[]} */ const path = [];
  /** @type {Bad[]} */ const bad = [];
  const click = async (/** @type {string} */ css, n = 0) => { const l = T.page.locator(css).nth(n); path.push((await l.innerText()).replace(/\s+/g, ' ').trim().slice(0, 40) || css); await l.click(); await T.calm(); await T.page.waitForTimeout(200); };
  await click('.hero-top .ft-gear'); await click('.lr-door[data-door="gm"]');
  const rows = T.page.locator(`${TOP} .pk-row[data-gm]`);
  if (part >= await rows.count()) return { path, bad, note: 'такого раздела нет' };
  const name = (await rows.nth(part).innerText()).split('\n')[0].trim();
  await click(`${TOP} .pk-row[data-gm]`, part);
  /** @type {Pick[]} */ let picks = (await T.eye('picks')).filter((/** @type {Pick} */ p) => !p.on && p.id);
  // дальше не плитки, а строки («Второй класс» → «Бард» → «Взять новый»): идём по ним, пока не кончатся
  for (let i = 0; i < 8 && !picks.length; i++) {
    const go = await T.eye('forward'), rows = T.page.locator(`${TOP} :is(.pk-row, .ft-card:not(.is-on), .k-step[aria-label*="ольше"]):visible`), n = await rows.count();
    if (n) { const k = Math.floor(rnd() * n); const b = rows.nth(k), text = ((await b.getAttribute('aria-label')) || (await b.innerText())).replace(/\s+/g, ' ').trim().slice(0, 40); path.push(text); await b.click(); await T.calm(); if (/ольше$/.test(text)) { picks = [{ id: '', text, on: true, off: false }]; break; } } else if (go) { path.push('→ ' + go.text); await T.tap(go.x, go.y); } else break;
    await T.page.waitForTimeout(250);
    picks = (await T.eye('picks')).filter((/** @type {Pick} */ p) => !p.on && p.id);
    if (await T.page.locator('.lv-layer.is-open').count()) { // разрешение само повело брать уровень: это и есть результат, если дойти до конца
      const w = await walk(T, rnd, { title: levelTitle(T), over: levelOver(T) }), now = await T.record(id);
      if (w.done && now.build.lv.length === was.build.lv.length && same(now.build, was.build)) w.bad.push({ what: `«${name}»: уровень прошли до конца, а у героя ничего не изменилось`, path: w.path });
      return { path: [...path, ...w.path], bad: w.bad.map((b) => ({ ...b, path: [...path, ...b.path] })), note: `${name}: повело брать уровень, теперь ${now.build.lv.map((/** @type {any} */ e) => e.cls).join('+')}` };
    }
  }
  if (!picks.length) return { path, bad, note: `${name}: выбирать плитками нечего` };
  const p = picks[Math.floor(rnd() * picks.length)];
  if (!p.on) { // прибавка к числу уже нажата
    const at = await spot(T, p);
    if (!at) return { path, bad, note: `${name}: до «${p.text}» не дотянуться` };
    path.push(`«${p.text}»`);
    const r = await T.tap(at.x, at.y);
    for (const e of r.errors) bad.push({ what: 'ошибка страницы: ' + e.slice(0, 200), path });
    if (r.swapped) bad.push({ what: r.swapped, path });
  }
  const now = await T.record(id);
  if (!same(was.build, now.build)) {
    // сам перечень решений не в счёт: спрашиваем, стал ли другим герой
    const sheet = (/** @type {any} */ h) => { const s = JSON.parse(JSON.stringify(derive(h, C.rules), (k, v) => (k === 'gm' || k === 'build' ? undefined : v))); return s; };
    if (same(sheet(was), sheet(now))) bad.push({ what: `разрешили «${p.text}» (раздел «${name}»), галочка стоит, а у героя ничего не прибавилось`, path });
  }
  return { path, bad, note: `${name}: ${p.text}` };
}

/**
 * Как ищут люди. На листе выбора пишем в «Найти» каждое имя и его описку: плитка обязана остаться на виду.
 * @param {Table} T @param {string} world мир первого шага @param {string} step номер вопроса: race, bg…
 */
async function find(T, world, step) {
  const { C } = await from('tests/helpers/new-hero.js');
  /** @type {Bad[]} */ const bad = [];
  await T.open('?make=1'); await T.calm();
  const d0 = JSON.parse(await T.page.evaluate(() => localStorage.getItem('app-create-draft')) || 'null');
  if (!d0) return { path: [], bad: [{ what: 'черновика создания нет', path: [] }], note: '' };
  const wq = C.questions(d0.d)[0];
  d0.d = C.answer(d0.d, C.questions(d0.d).find((/** @type {any} */ q) => q.options?.some((/** @type {any} */ x) => x.id === world))?.id || wq.id, world);
  // до нужного вопроса доходим готовыми ответами: здесь проверяется только поиск
  for (let i = 0; i < 60; i++) {
    const q = C.questions(d0.d).find((/** @type {any} */ x) => x.id === step || (x.need && !x.done));
    if (!q || q.id === step) break;
    const ok = q.options.filter((/** @type {any} */ x) => x.ok), v = q.kind === 'scores' ? q.rec : q.kind === 'plus' ? Object.fromEntries(ok.slice(0, q.n).map((/** @type {any} */ x) => [x.id, 1])) : q.kind === 'yesno' ? 'yes' : q.rec ?? (q.n > 1 ? ok.slice(0, q.n).map((/** @type {any} */ x) => x.id) : ok[0]?.id);
    d0.d = C.answer(d0.d, q.id, v);
  }
  d0.cur = step;
  await T.page.evaluate((s) => localStorage.setItem('app-create-draft', s), JSON.stringify(d0));
  await T.page.goto('about:blank'); await T.open('?make=1'); await T.calm();
  const all = C.questions(C.start({})).find((/** @type {any} */ q) => q.id === step)?.options || C.questions(d0.d).find((/** @type {any} */ q) => q.id === step)?.options || [];
  const asks = all.flatMap((/** @type {any} */ x) => slips(x.n).map((w, k) => ({ id: x.id, n: x.n, w, plain: k ? '' : w })));
  const lost = await T.page.evaluate(async (asks) => {
    const inp = /** @type {HTMLInputElement | null} */ (document.querySelector('.fld-find input'));
    if (!inp) return null;
    const vis = (/** @type {Element} */ e) => e.getBoundingClientRect().height > 2;
    const out = [];
    for (const a of asks) {
      inp.value = a.w; inp.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise((r) => setTimeout(r, 0));
      const seen = [...document.querySelectorAll('.mk-opt')].filter(vis), i = seen.findIndex((e) => /** @type {HTMLElement} */ (e).dataset.id === a.id);
      if (i < 0 && (!seen.length || a.w === a.plain)) out.push(a);
    }
    return out;
  }, asks);
  if (!lost) return { path: [], bad: [{ what: `на листе «${step}» нет поиска, а вариантов ${all.length}`, path: [] }], note: '' };
  for (const l of lost) bad.push({ what: `пишем «${l.w}», ищем «${l.n}»: приложение говорит, что такого нет`, path: [`мир ${world}`, `лист ${step}`] });
  return { path: [], bad, note: `мир ${world}, лист ${step}: искал ${asks.length} раз, не нашёл ${lost.length}` };
}

const o = Object.fromEntries(process.argv.slice(2).filter((x) => x.includes('=')).map((x) => x.split('=')));
const [cmd, ...what] = process.argv.slice(2).filter((x) => !x.includes('='));
const hall = await openHall(), ids = await ruleIds(), skins = await looks();
let red = 0;
// ночью зерно — номер дня: каждую ночь другие дороги, а найденную всегда можно повторить
const today = Math.floor(Date.now() / 864e5), seed0 = Number(o.seed || (cmd === 'night' ? today : 1)), times = Number(o.times || 1);
/** @type {{name: string, seed: number, play: (T: Table, rnd: () => number) => Promise<{path: string[], bad: Bad[], note: string}>}[]} */
const jobs = [];
/** @param {string} h @param {number} s */
const addLevel = (h, s) => { jobs.push({ name: 'уровень ' + h, seed: s, play: (T, rnd) => level(T, h, rnd, ids) }); };
/** @param {string} h @param {number} s */
const addGm = (h, s) => { for (let p = 0; p < 9; p++) if (!o.part || Number(o.part) === p + 1) jobs.push({ name: `мастер ${h} раздел ${p + 1}`, seed: s, play: (T, rnd) => gm(T, h, p, rnd) }); };
const addMake = (/** @type {number} */ s) => { jobs.push({ name: 'создание', seed: s, play: (T, rnd) => make(T, rnd, ids) }); };
/** @param {string} steps @param {string} worlds */
const addFind = (steps, worlds) => { for (const step of steps.split(',')) for (const w of worlds.split(',')) jobs.push({ name: `поиск ${step} ${w}`, seed: seed0, play: (T) => find(T, w, step) }); };
if (cmd === 'night') {
  const CLS = ['barbarian', 'bard', 'cleric', 'druid', 'fighter', 'monk', 'paladin', 'ranger', 'rogue', 'sorcerer', 'warlock', 'wizard', 'artificer'];
  // у каждого класса своя ступень, и каждую ночь следующая; на 1 уровне новичков больше всего
  const at = (/** @type {number} */ k) => 1 + ((today * 5 + k * 7) % 19);
  if (what[0] === '1') CLS.forEach((c, k) => { addLevel(`${c}@${at(k)}`, today + k); addLevel(`${c}@1${(today + k) % 2 ? '+24' : ''}`, today + k + 1); }); // стол по правилам 2014 и 2024 по очереди
  else if (what[0] === '2') for (let k = 0; k < 16; k++) addMake(today * 16 + k);
  else if (what[0] === '3') { addFind('race,bg', 'any,greyhawk'); for (const k of [0, 4, 8]) addGm(`${CLS[(today + k) % CLS.length]}@${1 + (today + k) % 8}+multi`, today + k); }
  else throw new Error('часть ночи: 1, 2 или 3');
} else for (let s = seed0; s < seed0 + times; s++) {
  if (cmd === 'level') for (const h of (what[0] || 'ranger@1').split(',')) addLevel(h, s);
  else if (cmd === 'gm') addGm(what[0] || 'ranger@2', s);
  else if (cmd === 'make') addMake(s);
}
if (cmd === 'find') addFind(what[0] || 'race,bg', o.world || 'any,greyhawk');
if (!jobs.length) { console.error('Что делать: level, make, gm, find или night (как звать, сказано в начале файла)'); await hall.close(); process.exit(2); }
const worker = async () => {
  for (let j = jobs.shift(); j; j = jobs.shift()) {
    const rnd = dice(j.seed * 7919 + j.name.length), any = SCREENS[Math.floor(rnd() * SCREENS.length)], size = o.size || any, t = Date.now();
    const skin = o.skin ?? skins[j.seed % skins.length]; // виды по кругу
    const T = await openTable(hall, { size, skin, seed: j.seed, shots: join(OUT, `${j.name}-${j.seed}`.replace(/[ /]/g, '_')) });
    /** @type {{path: string[], bad: Bad[], note: string}} */ let r;
    try { r = await j.play(T, rnd); } catch (e) { r = { path: [], bad: [{ what: 'робот споткнулся: ' + String(/** @type {any} */ (e).message).split('\n')[0], path: [] }], note: '' }; }
    if (r.bad.length) await T.snap('end');
    writeFileSync(join(OUT, `${j.name}-${j.seed}.json`.replace(/[ /]/g, '_')), JSON.stringify(r, null, 1));
    await T.close();
    red += r.bad.length;
    console.log(`${r.bad.length ? 'НАЙДЕНО' : 'чисто'} · ${j.name} · зерно ${j.seed} · ${size}${skin ? ' · вид ' + skin : ''} · ${r.note} · ${Math.round((Date.now() - t) / 1000)} с`);
    // на GitHub находка видна и в ответе night.js --status: снимки оттуда из облака не скачать
    if (process.env.GITHUB_ACTIONS) for (const b of r.bad.slice(0, 2)) console.log(`::error title=Робот «Новичок»::${j.name}, зерно ${j.seed}, ${size}${skin ? ', вид ' + skin : ''}: ${b.what.replace(/%/g, '%25')} · путь: ${b.path.slice(-6).join(' ').replace(/%/g, '%25')}`);
    for (const b of r.bad) console.log(`   ${b.what}\n      путь: ${b.path.slice(-8).join(' ')}`);
  }
};
await Promise.all(Array.from({ length: Number(o.hands || 3) }, worker));
await hall.close();
process.exit(red ? 1 : 0);
