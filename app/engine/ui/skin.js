// Облик приложения: обложка на окна. Облик = только имена и значения (skins/<имя>/skin.css), надевает их
// engine/ui/cover.css по классу skin-on, поэтому облик не двигает и не ломает окна.
// Базовый облик один, «Огранка» (Алексей 2026-12-26: «огранка это будет базовый»). На нём стоят скины классов
// (Алексей 2026-12-26: «Сделай такие скины для каждого класса»): в их файлах только то, что отличается от «Огранки».
//
// СКИН ЦЕЛЬНЫЙ (Алексей 2027-01-01: «скин цельный меняет все элементы»): надевается весь сразу одним классом .lk-<имя>,
// сборки вида из частей разных скинов больше нет.
// Файл скина грузится, только когда его надели или рассматривают. Как сделать ещё один: skins/README.md.
// Окно, где вид выбирают, — dress.js («Настройки» → «Оформление»).

import { warmPics } from '../body/gl/pics.js';

/** Облики приложения. Первый — базовый, остальные стоят на нём. */
export const SKINS = /** @type {const} */ (['cut']);

/** Скины классов: имя = имя класса в ядре. */
export const CLASS_SKINS = /** @type {const} */ (['barbarian', 'bard', 'cleric', 'druid', 'fighter', 'monk', 'paladin', 'ranger', 'rogue', 'sorcerer', 'warlock', 'wizard', 'artificer', 'carnival']);

/** Чужое или незнакомое имя скина — это «Огранка». @param {unknown} [v] */
export const cleanLook = (v) => (/** @type {readonly unknown[]} */ (CLASS_SKINS).includes(v) ? String(v) : SKINS[0]);

/** Что надето сейчас. @type {string} */
let worn = SKINS[0];

/** Класс скина. @param {string} v */
const own = (v) => (v === SKINS[0] ? [] : [`lk-${v}`]);

/**
 * Обложка для одной детали: она рисуется в этом виде, даже если на листе надет другой (образцы в «Оформлении»).
 * @param {string} v
 */
export const coverClass = (v) => ['skin-cut', ...own(v)].join(' ');

/** Классы облика для корня окна. */
export function skinClass() { return 'skin-on ' + coverClass(worn); }

/** Какой вид надет сейчас. */
export const lookNow = () => worn;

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
 * @param {unknown} [look] имя скина; пусто или незнакомое — «Огранка»
 * @param {boolean} [must] только целиком: не хватило файла (нет интернета) — остаётся прежний вид
 * @returns {Promise<boolean>} надет ли
 */
export async function wearLook(look = '', must = false) {
  const next = cleanLook(look), turn = ++asked;
  if (next !== SKINS[0]) {
    // картинки заранее, чтобы вид наделся целиком, а не по кускам; дольше трёх секунд не ждём: остальное ляжет само
    const come = loadSkins([next]).then(async (ok) => await warmPics(coverClass(next)) && ok);
    const ok = await Promise.race([come, new Promise((r) => { setTimeout(r, 3000, true); })]);
    if (must && !ok && turn === asked) return false;
  }
  if (turn !== asked) return true;
  const off = own(worn), on = own(next);
  worn = next;
  for (const e of [document.documentElement, ...document.querySelectorAll('.skin-on')]) {
    e.classList.remove(...off);
    e.classList.add(...on);
  }
  // полосу под часами Safari и Chrome красят по этой записи страницы, а не по стилям
  const bar = /** @type {HTMLMetaElement | null} */ (document.querySelector('meta[name="theme-color"]'));
  if (bar) {
    bar.dataset.own ??= bar.content; // краска самой страницы: вернётся вместе с «Огранкой»
    bar.content = (next !== SKINS[0] && getComputedStyle(document.documentElement).getPropertyValue('--c-bg').trim()) || bar.dataset.own;
  }
  return true;
}

// ── что выбрал игрок ──
// Помнит это устройство, у каждого героя своё: волшебник и жрец на одном телефоне выглядят по-разному.

/** @param {string} id */
const key = (id) => `app-dress:${id}`;

/**
 * Вид этого героя; ещё не выбирали — «Огранка». До 2027-01-01 вид хранился по частям ({shield, heart…}): все части
 * из одного скина — это он и есть, собранный из разных скинов стал «Огранкой».
 * @param {string} [id]
 */
export function savedLook(id = '') {
  try {
    const v = JSON.parse(globalThis.localStorage?.getItem(key(id)) || 'null'), all = v && typeof v === 'object' ? [...new Set(Object.values(v))] : [v];
    return cleanLook(all.length === 1 ? all[0] : '');
  } catch { return SKINS[0]; }
}

/** Запомнить вид героя на устройстве. @param {string} id @param {string} look */
export function saveLook(id, look) {
  try {
    if (cleanLook(look) === SKINS[0]) globalThis.localStorage?.removeItem(key(id));
    else globalThis.localStorage?.setItem(key(id), JSON.stringify(look));
  } catch { /* хранилище закрыто: вид живёт, пока открыт лист */ }
}
