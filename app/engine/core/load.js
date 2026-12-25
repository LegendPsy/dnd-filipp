// @ts-check
// Ноша героя и вместилища (идея 8 из сравнения с Foundry, 2026-12-12): сколько весит всё, что он несёт,
// и что лежит в рюкзаке, мешке, сумке хранения.
//
// Вещь в сумке героя может лежать во вместилище: it.in = uid вместилища (рюкзак, сумка хранения). Вместилище — вещь,
// у записи которой есть box (rules/2014/items/boxes.js). Волшебное вместилище (box.fixed) весит одинаково,
// что бы в нём ни лежало: его содержимое не идёт в ношу (Руководство мастера, «Сумка хранения»).
// Монеты: 50 штук весят фунт (Книга игрока, «Монеты»).
//
// Чистые функции: экран зовёт loadOf, команда item.put проверяет вместимость через boxRoom.

/** Запись правил вещи. @param {any} rules собранные правила @param {any} it */
const recOf = (rules, it) => (it.id !== undefined ? rules.items.get(it.id) : undefined);

/** Вес одной записи правил (у набора — по вещам внутри), в фунтах. @param {any} rules @param {any} rec */
function recWeight(rules, rec) {
  if (!rec) return 0;
  if (rec.cat === 'pack') return (rec.contains || []).reduce((/** @type {number} */ s, /** @type {any} */ x) => s + (rules.items.get(x.id)?.lb ?? 0) * (x.n ?? 1), 0);
  return rec.lb ?? 0;
}

/** Скакун или повозка: их не несут. @param {any} rules @param {any} it */
export const isMount = (rules, it) => recOf(rules, it)?.cat === 'mount';

/** Вес вещи самой по себе (без содержимого): связка (стрелы по 20) делится на штуки. @param {any} rules @param {any} it */
export function ownWeight(rules, it) {
  const rec = recOf(rules, it);
  if (!rec || rec.cat === 'mount') return 0;
  return (recWeight(rules, rec) / (rec.qty ?? 1)) * (it.n ?? 1);
}

/** Вместимость вещи (box записи) или undefined. @param {any} rules @param {any} it */
export const boxOf = (rules, it) => recOf(rules, it)?.box;

/**
 * Что лежит во вместилище и сколько это весит (с вложенными вместилищами).
 * Вложенное волшебное вместилище весит только само (его содержимое не тянет).
 * @param {any} rules @param {any[]} items @param {string} uid
 * @returns {{lb: number, n: number, uids: string[]}}
 */
export function boxContents(rules, items, uid) {
  let lb = 0;
  let n = 0;
  /** @type {string[]} */
  const uids = [];
  for (const it of items) {
    if (it.in !== uid || it.uid === uid) continue;
    uids.push(it.uid);
    lb += ownWeight(rules, it);
    n += it.n ?? 1;
    if (boxOf(rules, it) && !boxOf(rules, it).fixed) lb += boxContents(rules, items, it.uid).lb;
  }
  return { lb, n, uids };
}

/**
 * Лежит ли вещь (на любой глубине) внутри вместилища.
 * @param {any[]} items @param {any} it @param {string} box uid вместилища
 */
export function isInside(items, it, box) {
  const seen = new Set();
  let cur = it;
  while (cur?.in !== undefined && !seen.has(cur.uid)) {
    if (cur.in === box) return true;
    seen.add(cur.uid);
    cur = items.find((/** @type {any} */ x) => x.uid === cur.in);
  }
  return false;
}

/** Вещь лежит во вместилище, чьё содержимое не тянет (на любой глубине). @param {any} rules @param {any[]} items @param {any} it */
function inFixed(rules, items, it) {
  const seen = new Set();
  let cur = it;
  while (cur?.in !== undefined && !seen.has(cur.uid)) {
    seen.add(cur.uid);
    const box = items.find((/** @type {any} */ x) => x.uid === cur.in);
    if (!box) return false;
    if (boxOf(rules, box)?.fixed) return true;
    cur = box;
  }
  return false;
}

/**
 * Ноша героя.
 * @param {any} hero @param {any} rules собранные правила (makeRules)
 * @returns {{lb: number, items: number, coins: number, boxes: Record<string, {lb: number, n: number, cap?: number, capN?: number, over: boolean}>}}
 *   lb — всего фунтов (вещи + монеты), items — фунтов в вещах, coins — фунтов в монетах;
 *   boxes — по каждому вместилищу: сколько внутри (фунтов и штук), сколько влезает, переполнено ли
 */
export function loadOf(hero, rules) {
  /** @type {any[]} */
  const items = hero.bag?.items || [];
  let lbItems = 0;
  for (const it of items) if (!inFixed(rules, items, it)) lbItems += ownWeight(rules, it);
  const coinsN = Object.values(hero.bag?.money || {}).reduce((/** @type {number} */ s, /** @type {any} */ v) => s + (Number(v) || 0), 0);
  const coins = coinsN / 50;
  /** @type {Record<string, any>} */
  const boxes = {};
  for (const it of items) {
    const b = boxOf(rules, it);
    if (!b) continue;
    const inside = boxContents(rules, items, it.uid);
    boxes[it.uid] = {
      lb: inside.lb, n: inside.n,
      ...(b.lb !== undefined ? { cap: b.lb } : {}), ...(b.n !== undefined ? { capN: b.n } : {}),
      over: (b.lb !== undefined && inside.lb > b.lb + 1e-9) || (b.n !== undefined && inside.n > b.n),
    };
  }
  return { lb: lbItems + coins, items: lbItems, coins, boxes };
}

/** Межпространственные вместилища: одно в другом рвёт оба (Руководство мастера, «Сумка хранения», «Переносная дыра»). */
export const RIFT = ['bag-of-holding', 'hewards-handy-haversack', 'portable-hole', 'hewards-hireling-armor', 'living-loot-satchel'];
