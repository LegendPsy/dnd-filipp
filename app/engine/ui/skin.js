// Облик приложения: обложка на окна. Облик = только имена и значения (skins/<имя>/skin.css), надевает их
// engine/ui/cover.css по классу skin-on, поэтому облик не двигает и не ломает окна.
// Базовый облик один, «Огранка» (Алексей 2026-12-26: «огранка это будет базовый»). На нём стоят скины классов
// (Алексей 2026-12-26: «Сделай такие скины для каждого класса»): в их файлах только то, что отличается от «Огранки».
//
// СКИН РАЗЛОЖЕН НА ЧАСТИ (Алексей 2026-12-27: «игрок сам себе создаст интерфейс из вариантов скинов, то есть сам выберет
// какой будет щит кд… сердечко, цвет, шрифт, плитки, материал»). В файле скина у каждой части свой класс:
// .lk-shield-wizard, .lk-heart-wizard… Надеть щит волшебника и сердце жреца значит поставить листу два этих класса.
// Часть «Огранки» классом не ставится: это то, что лежит под всеми.
// Файл скина грузится, только когда из него что-то взяли. Как сделать ещё один: skins/README.md.
// Окно, где части выбирают, — dress.js («Настройки» → «Оформление»).

import { warmPics } from '../body/gl/pics.js';

/** Облики приложения. Первый — базовый, остальные стоят на нём. */
export const SKINS = /** @type {const} */ (['cut']);

/** Скины классов: имя = имя класса в ядре. */
export const CLASS_SKINS = /** @type {const} */ (['barbarian', 'bard', 'cleric', 'druid', 'fighter', 'monk', 'paladin', 'ranger', 'rogue', 'sorcerer', 'warlock', 'wizard', 'artificer', 'carnival']);

/** Виды, которые надеваются только целым комплектом (Алексей 2026-12-27: «карнавал надевается только комплектом целым сразу»). */
export const WHOLE_SKINS = /** @type {readonly string[]} */ (['carnival']);

/** Из чего складывается вид. Каждое имя облика принадлежит ровно одной части (держит skin-clean.test.js). */
export const LOOK_PARTS = /** @type {const} */ (['shield', 'heart', 'tiles', 'sheet', 'metal', 'grain', 'sign', 'title', 'num', 'slot', 'main']);

/**
 * Собранный вид: у каждой части имя скина, из которого она взята ('cut' — «Огранка»).
 * @typedef {Record<typeof LOOK_PARTS[number], string>} Look
 */

/** Чужое или незнакомое имя скина — это «Огранка». @param {unknown} v */
const clean = (v) => (/** @type {readonly unknown[]} */ (CLASS_SKINS).includes(v) ? String(v) : SKINS[0]);

/** Вид целиком из одного скина. @param {string} [name] @returns {Look} */
export const wholeLook = (name = '') => /** @type {Look} */ (Object.fromEntries(LOOK_PARTS.map((p) => [p, clean(name)])));

/**
 * Вид из чего угодно: чего нет, то от «Огранки». Деталь вида, который надевается только целиком, среди чужих не остаётся.
 * @param {any} v @returns {Look}
 */
export function cleanLook(v) {
  const look = /** @type {Look} */ (Object.fromEntries(LOOK_PARTS.map((p) => [p, clean(v?.[p])])));
  if (!wholeOf(look)) for (const p of LOOK_PARTS) if (WHOLE_SKINS.includes(look[p])) look[p] = SKINS[0];
  return look;
}

/** Из одного ли скина весь вид: его имя, а если собран из разных — пусто. @param {Look} look */
export const wholeOf = (look) => (LOOK_PARTS.every((p) => look[p] === look.shield) ? look.shield : '');

/** Что надето сейчас. @type {Look} */
let worn = wholeLook();

/** Классы частей. @param {Look} look */
const partClasses = (look) => LOOK_PARTS.filter((p) => look[p] !== SKINS[0]).map((p) => `lk-${p}-${look[p]}`);

/**
 * Обложка для одной детали: она рисуется в этом виде, даже если на листе надет другой (образцы в «Оформлении»).
 * @param {Look} look
 */
export const coverClass = (look) => ['skin-cut', ...partClasses(look)].join(' ');

/** Классы облика для корня окна. */
export function skinClass() { return 'skin-on ' + coverClass(worn); }

/** Какой вид надет сейчас. */
export const lookNow = () => ({ ...worn });

/**
 * Подключить файлы скинов, если их ещё нет.
 * @param {Iterable<string>} names
 * @returns {Promise<boolean>} все ли пришли
 */
export async function loadSkins(names) {
  const all = /** @type {HTMLLinkElement[]} */ ([...document.querySelectorAll('link[href*="/cut/skin.css"], link[data-skin]')]);
  const came = await Promise.all([...new Set(names)].filter((n) => n !== SKINS[0]).map((n) => {
    const l = all.find((x) => x.dataset.skin === n) || document.createElement('link');
    if (l.isConnected && l.dataset.ready) return true;
    const done = new Promise((ok) => { l.addEventListener('load', () => ok(true)); l.addEventListener('error', () => ok(false)); });
    if (!l.isConnected) {
      l.rel = 'stylesheet';
      l.href = new URL(`../${n}/skin.css`, all[0]?.href || document.baseURI).href;
      l.dataset.skin = n;
      document.head.append(l);
    }
    // не пришёл (нет интернета): убрать, чтобы в следующий раз попросить снова
    return done.then((ok) => { if (ok) l.dataset.ready = '1'; else l.remove(); return ok; });
  }));
  return came.every(Boolean);
}

/** Какой вид просили последним: пока грузился один, могли нажать другой. */
let asked = 0;

/**
 * Надеть вид. Ждёт, пока придут файлы скинов и их картинки, и меняет обложку сразу на всём: на странице целиком
 * (полоса под часами телефона) и на каждом открытом окне.
 * @param {any} look
 * @param {boolean} [must] только целиком: не хватило файла (нет интернета) — остаётся прежний вид
 * @returns {Promise<boolean>} надет ли
 */
export async function wearLook(look, must = false) {
  const next = cleanLook(look), turn = ++asked, names = Object.values(next);
  if (names.some((n) => n !== SKINS[0])) {
    // картинки заранее, чтобы вид наделся целиком, а не по кускам; дольше трёх секунд не ждём: остальное ляжет само
    const come = loadSkins(names).then(async (ok) => await warmPics(coverClass(next)) && ok);
    const ok = await Promise.race([come, new Promise((r) => { setTimeout(r, 3000, true); })]);
    if (must && !ok && turn === asked) return false;
  }
  if (turn !== asked) return true;
  const off = partClasses(worn), on = partClasses(next);
  worn = next;
  for (const e of [document.documentElement, ...document.querySelectorAll('.skin-on')]) {
    e.classList.remove(...off);
    e.classList.add(...on);
  }
  // полосу под часами Safari и Chrome красят по этой записи страницы, а не по стилям
  const bar = /** @type {HTMLMetaElement | null} */ (document.querySelector('meta[name="theme-color"]'));
  if (bar) {
    bar.dataset.own ??= bar.content; // краска самой страницы: вернётся вместе с «Огранкой»
    bar.content = (next.sheet !== SKINS[0] && getComputedStyle(document.documentElement).getPropertyValue('--c-bg').trim()) || bar.dataset.own;
  }
  return true;
}

/** Надеть скин класса целиком (пусто или незнакомое имя — останется «Огранка»). @param {string} [name] */
export const wearSkin = (name = '') => wearLook(wholeLook(name));

// ── что собрал игрок ──
// Помнит это устройство, у каждого героя своё: волшебник и жрец на одном телефоне выглядят по-разному.

/** @param {string} id */
const key = (id) => `app-dress:${id}`;

/** Вид этого героя; ещё не выбирали — «Огранка». @param {string} [id] @returns {Look} */
export function savedLook(id = '') {
  try { return cleanLook(JSON.parse(globalThis.localStorage?.getItem(key(id)) || 'null')); } catch { return wholeLook(); }
}

/** Запомнить вид героя на устройстве. @param {string} id @param {Look} look */
export function saveLook(id, look) {
  try {
    if (wholeOf(look) === SKINS[0]) globalThis.localStorage?.removeItem(key(id));
    else globalThis.localStorage?.setItem(key(id), JSON.stringify(look));
  } catch { /* хранилище закрыто: вид живёт, пока открыт лист */ }
}
