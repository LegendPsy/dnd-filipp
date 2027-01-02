// @ts-check
// Можно ли это взять и действует ли это у героя: ОДИН ответ на всё приложение. Раньше его считали порознь создание, новый уровень,
// подготовка, книга заклинаний, свитки и проверка записи, и каждое место знало свою часть (книги, необязательное правило, мир).
//
//   stops(hero, rec)          что мешает записи действовать: книга выключена, необязательное правило не включено, стол её убрал
//   stopsTaken(hero, rules, rec)  то же об уже взятом вариантом: оно остаётся и без согласия стола
//   works(hero, rec)          действует (книга и правила стола позволяют)
//   shown(hero, rules, rec)   есть ли она в выборах вообще: мир героя, архив, «Не берём» на столе
//   mayTake(hero, rules, rec) можно выбрать: есть в выборах и действует
//   enough(list, n, judge)    из чего выбирать: «не берём» убирает ответ, пока без него есть из чего выбрать
//   onList(hero, sp, lists)   заклинание в списке класса: само, расширенным списком или добавлено умением
//
// Решения стола («Правила стола», hero.house.mix) сюда приходят уже готовыми, в самой записи: их проставил сборщик набора
// (rules/table.js). Base.off: 'new' — новым не предлагаем, взятое раньше остаётся; 'all' — умения у героя нет.
// Какого запись года и из какой она книги, здесь никто не спрашивает.

import { optOn } from './dict.js';

/**
 * Справочник столов (rules/table.js). Он лежит в каждом собранном наборе полем table: так ядро и экраны берут правила ТОГО
 * героя, о котором речь. У друга по партии стол может быть другим.
 * @typedef {object} Tables
 * @property {(hero: {edition?: string, house?: any}) => any} of  собранные правила его стола
 * @property {(k: string, v: string) => boolean} can  есть ли такое решение: вещь или книга известна, год у неё есть
 * @property {(hero: any, cmd: {k?: any, v?: any, list?: Array<{k: string, v?: string}>}) => any} set  house после решения; сам герой не меняется
 * @property {(hero: any, cmd: {k?: any, v?: any, list?: Array<{k: string, v?: string}>}) => {edition: string, house: any}} turn  то же, но среди решений может быть и смена основы {k: 'base', v: год}: взятое героем остаётся прежним
 * @property {(hero: any) => Record<string, string>} kept  что у героя осталось от прежней основы: ключ → год
 * @property {(k: string, v: string) => boolean} keeps  может ли вещь помнить этот год: у неё две версии или заклинание ушло из списка класса
 * @property {(hero: any, k: string) => string} now  что действует: год, 'yes', 'no', у книги ещё 'part'
 * @property {() => {years: string[], fresh: string[], next: {n: string, books: string[]}, books: Record<string, Record<string, number>>}} list  у чего две версии; что появилось только во второй; вторая: её год и новые книги; все книги и сколько в них чего
 * @property {(hero: any) => string} base  основа стола: её год
 * @property {string[]} ready  годы, внесённые целиком: по ним создают героя
 * @property {(k: string) => string[]} years  годы, между которыми выбирают; версия одна — пусто
 * @property {(hero: any) => Record<string, string>} said  все решения стола, и те, что записаны по-старому (house.opt.tce, house.rules.insp_any)
 * @property {(o?: {book?: string, kind?: string}) => TableItem[]} items  вещи, о которых решают: для списков экрана
 * @property {(k: string) => TableItem | undefined} item  одна вещь по ключу
 * @property {(k: string) => string[]} refs  где о вещи читают: ссылки справки (engine/ui/desc.js), у общего правила свои
 * @property {(id: string) => boolean} asked  есть ли такой вопрос (выбор) хоть в одной версии правил; `plus:<черта>` — «+1 к чему»
 * @property {(id: string) => any[]} pres  требования черты (Pre) во всех её версиях; версия одна — пусто
 */

/**
 * Вещь глазами стола: k — ключ решения, book — книга, решение о которой касается и её (у вливаний и рун своей нет: они вместе с классом), by — к чему относится (класс, раса), of — вид хозяина умения, from и ch — в каком выборе она вариант: имя и id.
 * @typedef {{k: string, kind: string, id: string, n: string, book?: string, cls?: string, lvl?: number, grp?: string, by?: string, of?: string, from?: string, ch?: string}} TableItem
 */

/** Собранные правила этого героя. У набора без справочника (проверки) правила у всех одни. @param {any} rules @param {any} hero @returns {any} */
export const tableOf = (rules, hero) => (rules?.table ? rules.table.of(hero) : rules);

/** Берут ли черты вместо увеличения характеристик: таково общее правило или согласен мастер (house.opt.feats). @param {any} hero @param {any} rules */
export const featsOn = (hero, rules) => rules?.play?.feats === 'always' || optOn(hero?.house, 'feats');

/** Герой или черновик создания: ответу нужны только его книги, правила стола и мир. @typedef {{books?: any, house?: any, camp?: string|null}} Who */
/**
 * @typedef {object} Where
 * @property {string} [inherit]  книга родителя (разновидность расы, вариант умения без своей книги)
 * @property {string} [race]     id расы, если запись — раса или её разновидность
 * @property {string[]} [kin]    кем ещё считается эта раса (Race.kin); без него берётся из самой расы
 * @property {boolean} [even]    и то, что стол не берёт: без него обязательный вопрос остался бы без ответов (enough)
 */

/**
 * Что мешает записи действовать у героя. null — ничего.
 * @param {Who} hero @param {any} rec @param {string} [inherit] @returns {{book: string} | {opt: string} | {off: string} | null}
 */
export function stops(hero, rec, inherit) {
  const book = rec?.book || inherit;
  if (Array.isArray(hero.books) && book && !hero.books.includes(book)) return { book };
  if (rec?.opt && !optOn(hero.house, rec.opt)) return { opt: rec.opt };
  if (rec?.off === 'all') return { off: rec.id };
  return null;
}

/**
 * Что мешает уже взятому варианту (приём, воззвание, вид метамагии). Закон «взятое раньше остаётся»: необязательное, на которое
 * стол больше не согласен, новым не предлагают, но у героя оно действует. «Как в основе» и «не берём» здесь значат одно и то же.
 * Умение, которое класс выдаёт сам, сюда не относится: его без согласия стола нет. Без справочника столов (проверки) — строго.
 * @param {Who} hero @param {any} rules @param {any} rec @param {string} [inherit] @returns {ReturnType<typeof stops>}
 */
export function stopsTaken(hero, rules, rec, inherit) {
  const no = stops(hero, rec, inherit);
  return no && 'opt' in no && rules?.table ? null : no;
}

/** Действует ли запись у героя. @param {Who} hero @param {any} rec @param {string} [inherit] */
export const works = (hero, rec, inherit) => !!rec && !stops(hero, rec, inherit);

/**
 * Правило мира по id. 'any', пусто или неизвестный id — null (видно всё).
 * Приключение берёт правило своего мира и добавляет свои книги.
 * @param {any} rules собранные правила (makeRules) @param {string|null|undefined} id
 * @returns {{id: string, books: 'all'|string[], races?: string[], raceBooks?: 'any'}|null}
 */
export function campaignOf(rules, id) {
  if (!id || id === 'any') return null;
  const c = rules?.campaigns?.get(id);
  if (!c) return null;
  const w = c.world ? rules.campaigns.get(c.world) : null;
  if (!w) return { id: c.id, books: c.books || 'all', races: c.races, raceBooks: c.raceBooks };
  const books = w.books === 'all' || c.books === 'all' ? 'all' : [...(w.books || []), ...(c.books || [])];
  return { id: c.id, books, races: c.races || w.races, raceBooks: c.raceBooks || w.raceBooks };
}

/**
 * Можно ли выбирать запись в этом мире.
 * @param {ReturnType<typeof campaignOf>} camp
 * @param {any} rec запись правил (класс, подкласс, раса, разновидность, предыстория, черта, заклинание, вариант)
 * @param {Where} [o]
 */
export function campAllows(camp, rec, o = {}) {
  // архив (Алексей 2026-12-25: неофициальное убрать, но не стирать): новым не предлагается нигде, собранный герой живёт как жил
  if (rec?.archive) return false;
  if (!camp || !rec) return true;
  if (o.race !== undefined) {
    const named = !camp.races || camp.races.includes(o.race);
    // мир назвал не саму расу, а ту, кем она считается (эльф → астральный эльф): тогда её книга должна быть книгой мира
    if (!named && !(o.kin || []).some((r) => /** @type {string[]} */ (camp.races).includes(r))) return false;
    if (named && camp.races && rec.id === o.race) return true; // раса названа миром по имени: книга не важна (кентавр Тероса описан в книге Равники)
    if (named && camp.raceBooks === 'any') return true;
  }
  if (camp.books === 'all') return true;
  const bk = rec.book || o.inherit;
  return !bk || camp.books.includes(bk);
}

/** Есть ли запись в выборах этого героя: мир, архив, «Не берём» на столе. @param {Who} hero @param {any} rules @param {any} rec @param {Where} [o] */
export const shown = (hero, rules, rec, o = {}) => (!rec?.off || (!!o.even && rec.off === 'new')) && campAllows(campaignOf(rules, hero.camp), rec,
  o.race !== undefined && !o.kin ? { ...o, kin: rules.races.get(o.race)?.kin } : o);

/** Можно ли герою это взять: есть в выборах, книга и необязательное правило включены. @param {Who} hero @param {any} rules @param {any} rec @param {Where} [o] */
export const mayTake = (hero, rules, rec, o = {}) => shown(hero, rules, rec, o) && !stops(hero, rec, o.inherit);

/**
 * Из чего выбирать, когда ответить обязательно: «не берём» убирает ответ, пока без него есть из чего выбрать. Книгу не берут, а
 * предыстория обещает черту именно из неё; подклассы книги не берут, а у класса других нет: решение стола не заводит в тупик.
 * @param {(even: boolean) => any[]} list из чего выбирать; even — вместе с тем, что стол не берёт @param {number} [n] сколько нужно
 * @param {(list: any[]) => {free: number, out: any[]}} [judge] что из этого годится: free — сколько ответов можно дать @returns {any[]}
 */
export function enough(list, n = 1, judge = (l) => ({ free: l.filter((x) => x.ok !== false).length, out: l })) {
  const some = list(false), a = judge(some);
  if (a.free >= n) return a.out;
  const all = list(true);
  if (all.length === some.length) return a.out;
  const b = judge(all);
  return b.free > a.free ? b.out : a.out;
}
/** Слова к вопросу, где предложено и то, чего стол не берёт. */
export const EVEN = 'Ваш стол такого не берёт, но выбрать здесь больше не из чего.';

/**
 * Что предлагать на выбор: все записи раздела, кроме архивных (Base.archive — неофициальное, убранное из выбора) и тех, что
 * стол не берёт (Base.off). Списки «выберите из всех» брать только так; уже выбранное ищут по id прямо в разделе.
 * @template T @param {Map<string, T>} map @param {boolean} [even] и то, чего стол не берёт (enough) @returns {T[]}
 */
export const offered = (map, even) => [...map.values()].filter((x) => !(/** @type {any} */ (x)).archive && (even || !(/** @type {any} */ (x)).off));

/**
 * Верно ли взятое раньше: заклинание было в списке класса, пока стол брал расширенные списки (Spell.listsWas или listsOpt).
 * Для проверки записи и подготовленного; новым предлагает onList.
 * @param {Who} hero @param {any} rules @param {any} sp @param {string | string[] | Set<string> | undefined} lists @param {Set<string>} [adds] @returns {boolean}
 */
export const wasOnList = (hero, rules, sp, lists, adds) => onList(hero, sp, lists, adds)
  || (!!rules?.table && onList(hero, { lists: [...(sp.listsWas || []), ...(sp.listsOpt || [])] }, lists));

/**
 * Есть ли заклинание в списках: само, расширенным списком (необязательное правило tce) или добавлено умением.
 * @param {Who} hero @param {any} sp запись заклинания @param {string | string[] | Set<string> | undefined} lists
 * @param {Set<string>} [adds] добавленное умениями (classAdds) @returns {boolean}
 */
export function onList(hero, sp, lists, adds) {
  const has = typeof lists === 'string' ? (/** @type {string} */ l) => l === lists : lists instanceof Set ? (/** @type {string} */ l) => lists.has(l) : (/** @type {string} */ l) => !!lists?.includes(l);
  return !!(sp.lists?.some(has) || (sp.listsOpt && optOn(hero.house, 'tce') && sp.listsOpt.some(has)) || adds?.has(sp.id));
}
