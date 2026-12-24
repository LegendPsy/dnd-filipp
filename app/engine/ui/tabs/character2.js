// Вкладка «Персонаж» (Алексей 2026-12-23: «нужно усовершенствовать… раздел персонаж»). Окна отдыха, владений, защит — tabs/character.js.
//
// ЗАМЫСЕЛ. Вкладка отвечает на два вопроса, и они разнесены по экрану:
//   сверху «кто я»: числа героя, которые спрашивает мастер. Только почитать, нажатие объясняет, что это и откуда;
//   снизу «что со мной сейчас»: запасы, отдых и состояния. Под большим пальцем, на одном месте у любого героя.
// Четыре вида деталей различаются на глаз (решение Алексея 2026-12-22: справка, запас и переход не должны быть похожи):
//   ЯЧЕЙКА ЧИСЛА  — одного размера на всей вкладке, три в ряд, подпись над числом. Характеристики тёплые, как в левой шторке;
//     Владения, особые чувства и другие скорости — такие же ячейки: слово или число, список целиком в окне;
//   ПЛАШКА ЗАЩИТ  — сопротивление, иммунитет, уязвимость. Метки одной строкой, остальные за «ещё N»;
//   МЕСТО ЗАПАСА — той же меры, что ячейка числа, но утоплено (тёмное, как ряд ячеек на «Бое»): кости хитов, вдохновение
//     и всё, что возвращает отдых; название над значками. Полка в два ряда, остальное за «ещё N ›»;
//   ПЕРЕХОД — «Отдых» и «Состояния» без рамки и со «›», как нижняя строка «Боя»; «Состояния» на том же месте, что там.
// Места постоянные (закон «место от героя к герою не переезжает»): двенадцать чисел есть у каждого героя и стоят всегда
// там же; ряд заклинаний добавляется под ними; остальное идёт в одном порядке; низ экрана всегда один и тот же.
// ВСЁ НА ОДНОМ ЭКРАНЕ (Алексей 2026-12-24: «какой-то скролл появился непонятный»): длина списков высоту не меняет.
// «Видишь, что изменилось»: число, которое прямо сейчас сдвинуто состоянием, истощением, действующим эффектом или обликом,
// окрашено и помечено стрелкой (▲ выше обычного, ▼ ниже), а в его окне сказано, сколько обычно и что его меняет.
// Содержание (слова, окна, числа) общее с нынешней вкладкой: списки vitList, abilityList, quietList, defGroups, profList
// и окна magSheet, defSheet, profsSheet, restSheet, condSheet из character.js. Здесь только раскладка и отметки.
// Стили: engine/ui/char2.css. Проверка: tests/ui/char2.test.js.

import { CONDITIONS } from '../../format/dict.js';
import { signed, ABILITY_OF } from '../words.js';
import { lineIcon } from '../icons.js';
import { footRow, footBtn, condBtn } from '../foot.js';
import { foeStock } from './foes.js';
import { el, btn, say } from './parts.js';
import { shortStock } from '../../../texts/ru/short-names.js';
import { resLook, resPipsEl, leftOf } from '../res.js';
import { nameNode, fromLine } from '../desc.js';
import { formNow } from '../form.js';
import { stockWindow, resFixes } from '../fix.js';
import { inspSheet } from '../insp.js';
import { surgeSheet, hasSurge } from '../surge.js';
import { derive, PACT_RES } from '../../core/derive.js';
import { actName, backWords } from './fight.js';
import {
  numSheet, vitList, abilityList, quietList, defGroups, defTag, defName, profList,
  magSheet, defSheet, profsSheet, resSheet, resList,
} from './character.js';
import { restSheet } from '../rest.js';
import { numTile, tagPlate, fitTags } from '../nums.js';
import { partHead } from '../heads.js';

/**
 * @param {HTMLElement} pane
 * @param {import('../sheet.js').SheetCtx} ctx
 */
export function mountCharacter2(pane, ctx) {
  const s = ctx.sheet;
  const calm = calmSheet(ctx);
  const root = el('div', 'p2');
  const top = el('div', 'p2-top');
  const now = el('div', 'p2-now');
  root.append(top, now);
  pane.append(root);

  // ——— кто я: двенадцать чисел на постоянных местах ———
  const abs = el('div', 'p2-grid p2-abs');
  for (const x of abilityList(ctx)) {
    abs.append(cell(ctx, calm, { k: 'ab.' + x.a, n: x.n, v: `${x.v}`, mod: signed(x.m), open: x.open, ab: true }));
  }
  const vit = el('div', 'p2-grid p2-vit');
  for (const x of vitList(ctx)) vit.append(cell(ctx, calm, { k: x.id, n: x.n, v: x.v, unit: x.unit, open: x.open }));
  const quiet = quietList(ctx);
  const pas = el('div', 'p2-grid p2-pas');
  for (const q of quiet.filter((x) => x.kind === 'pas')) {
    pas.append(cell(ctx, calm, { k: q.id, n: q.n, v: q.v, open: (more) => numSheet(ctx, { title: q.title, tile: { n: q.n, v: q.v }, from: q.from || '', text: q.text, more }) }));
  }
  const cap = partHead('Без броска', { s: true });
  top.append(abs, vit, cap, pas);

  // ряд заклинаний: у кого они есть; у двух классов заклинателей — два ряда, каждый подписан своим классом
  // в облике, где колдовать нельзя, их нет; держится своё заклинание — сложность ещё нужна
  const casts = /** @type {any[]} */ (s.shows.spells ? s.spellcasting || [] : []);
  for (const sc of casts) top.append(spellRow(ctx, calm, sc, casts.length > 1));

  const kit = kitGrid(ctx, calm, quiet.filter((x) => x.kind !== 'pas'));
  if (kit.childElementCount) top.append(kit);
  // защиты последними: ярость и заклинания добавляют их посреди боя, и ничего выше от этого не сдвигается
  const defs = defRow(ctx, calm);
  if (defs) top.append(defs);

  // ——— что со мной сейчас: запасы, отдых, состояния ———
  now.append(stocks(ctx), navRow(ctx));

  edgeMelt(top);
}

/**
 * Верх не вошёл в экран (низкий телефон): он листается, низ стоит на месте; край листа тает, пока есть
 * что ниже. Общее с «Отыгрышем» 2.0 (tabs/talk2.js). @param {HTMLElement} top @returns {() => void} проверить заново
 */
export function edgeMelt(top) {
  const more = () => { top.classList.toggle('has-more', top.scrollHeight - top.scrollTop - top.clientHeight > 2); };
  top.addEventListener('scroll', more, { passive: true });
  requestAnimationFrame(more);
  document.fonts?.ready.then(() => requestAnimationFrame(more));
  return more;
}

// ——— «сейчас изменено» ———

/**
 * Лист того же героя «в покое»: без состояний, истощения и действующих эффектов. Облик остаётся: его числа — это числа
 * листа, а не отклонение от своих. С ним сравниваются числа,
 * чтобы показать, что сдвинуто прямо сейчас. Временного нет — null (сравнивать не с чем, второй счёт листа не нужен).
 * @param {any} ctx @returns {any | null}
 */
function calmSheet(ctx) {
  const st = ctx.hero.state || {};
  if (!(st.cond?.length || st.exh || st.act?.length)) return null;
  try { return derive({ ...ctx.hero, state: { ...st, cond: [], exh: 0, act: [], conc: null } }, ctx.rules); } catch { return null; }
}

/**
 * Значение показателя на листе по ключу ячейки: число; у защиты 1 — есть, 0 — нет.
 * @param {any} s лист @param {string} key @param {any} [form] облик зверя (его характеристики вместо своих)
 * @returns {number}
 */
function valOf(s, key, form) {
  const [a, b] = key.split('.');
  if (a === 'ab') return (form || s).scores?.[b] ?? 10;
  if (a === 'init') return s.init;
  if (a === 'speed') return s.speed?.[b || 'walk'] || 0;
  if (a === 'pb') return s.pb;
  if (a === 'pas') return s.passive?.[b] ?? 0;
  if (a === 'dc' || a === 'atk') return (s.spellcasting || []).find((/** @type {any} */ x) => x.cls === b)?.[a] ?? 0;
  if (a === 'sense') return s.senses?.[b] || 0;
  if (a === 'res' || a === 'imm' || a === 'vuln' || a === 'cimm') return (s.defense?.[a] || []).includes(b) ? 1 : 0;
  return 0;
}

/**
 * Сдвинут ли показатель сейчас: {was, now}; не сдвинут или сравнивать не с чем — null.
 * @param {any} ctx @param {any} calm @param {string} key
 */
function changeOf(ctx, calm, key) {
  if (!calm) return null;
  const now = valOf(ctx.sheet, key, formNow(ctx));
  const was = valOf(calm, key);
  return now === was ? null : { was, now };
}

/**
 * Что именно сдвигает показатель: убираем временное по одному и смотрим, вернулось ли число. Считается только когда
 * открыли окно (несколько лишних счётов листа, каждый около миллисекунды).
 * @param {any} ctx @param {string} key @returns {string[]} названия
 */
function whoChanges(ctx, key) {
  const st = ctx.hero.state || {};
  const now = valOf(ctx.sheet, key, formNow(ctx));
  /** @type {string[]} */
  const out = [];
  /** @param {any} state @param {string} name */
  const without = (state, name) => {
    try {
      const hero = { ...ctx.hero, state };
      const s2 = derive(hero, ctx.rules);
      const f2 = state.form && s2.form && !s2.form.missing ? s2.form : null;
      if (valOf(s2, key, f2) !== now && !out.includes(name)) out.push(name);
    } catch { /* без этого эффекта лист не сложился: в виновники не пишем */ }
  };
  (st.cond || []).forEach((/** @type {any} */ c, /** @type {number} */ i) => without({ ...st, cond: st.cond.filter((/** @type {any} */ _x, /** @type {number} */ j) => j !== i) }, CONDITIONS[c.id] || c.id));
  if (st.exh) without({ ...st, exh: 0 }, CONDITIONS.exhaustion);
  (st.act || []).forEach((/** @type {any} */ a, /** @type {number} */ i) => without({ ...st, act: st.act.filter((/** @type {any} */ _x, /** @type {number} */ j) => j !== i) }, actName(ctx, a)));
  return out;
}

/**
 * Строка в окне числа: «Сейчас 0, обычно 30. Меняет: Парализованный.» Названия с описанием нажимаются.
 * @param {any} ctx @param {HTMLElement} box @param {string} key @param {{was: number, now: number}} chg
 * @param {(n: number) => string} [show] как писать число (со знаком, с единицей)
 */
function changedNote(ctx, box, key, chg, show = String) {
  const p = el('p', 'drawer-text p2-chg-note');
  p.dataset.chg = key;
  p.append(el('b', chg.now > chg.was ? 'p2-up' : 'p2-down', `Сейчас ${show(chg.now)}`), `, обычно ${show(chg.was)}.`);
  const who = whoChanges(ctx, key);
  if (who.length) {
    p.append(' Меняет: ');
    who.forEach((n, i) => { p.append(nameNode(n, 'p2-who'), i < who.length - 1 ? ', ' : '.'); });
  }
  box.append(p);
}

// ——— ячейка числа ———

/**
 * Ячейка числа: подпись над числом, один размер на всей вкладке. Нажатие — окно «что это и откуда» (open), в него же
 * дописывается, что число сейчас сдвинуто.
 * @param {any} ctx @param {any} calm
 * @param {{k: string, n: string, v: string, unit?: string, mod?: string, ab?: boolean, open: (more?: (box: HTMLElement) => void) => void}} o
 */
function cell(ctx, calm, o) {
  const chg = changeOf(ctx, calm, o.k);
  // число пишется так же, как в ячейке: со знаком у прибавок
  const show = (/** @type {number} */ n) => (/^[+−-]/.test(o.v) ? signed(n) : `${n}`) + (o.unit ? ` ${o.unit}` : '');
  const b = numTile({ n: o.n, v: o.v, unit: o.unit, mod: o.mod, ab: o.ab }, () => o.open(chg ? (box) => changedNote(ctx, box, o.k, chg, show) : undefined), 'p2-cell');
  b.dataset.k = o.k;
  if (chg) markChanged(b, chg, show);
  return b;
}

/**
 * Пометить деталь «сейчас сдвинуто»: цвет и стрелка, для чтения с экрана — словами.
 * @param {HTMLElement} node @param {{was: number, now: number}} chg @param {(n: number) => string} show
 */
function markChanged(node, chg, show) {
  node.classList.add(chg.now > chg.was ? 'is-over' : 'is-under'); // не is-down: так зовётся нажатая кнопка (press.js)
  node.dataset.was = String(chg.was);
  node.setAttribute('aria-description', `сейчас ${chg.now > chg.was ? 'выше' : 'ниже'} обычного, обычно ${show(chg.was)}`);
}

/**
 * Ряд заклинаний: на первом месте подпись (чьи заклинания и от какой характеристики), дальше два числа теми же ячейками.
 * @param {any} ctx @param {any} calm @param {any} sc запись sheet.spellcasting @param {boolean} many у героя два класса заклинателей
 */
function spellRow(ctx, calm, sc, many) {
  const row = el('div', 'p2-grid p2-mag');
  row.dataset.cls = sc.cls;
  const cls = ctx.rules.classes?.get?.(sc.cls)?.n || '';
  row.append(rowHead('Заклинания', many && cls ? `${cls} · от ${ABILITY_OF[sc.ab]}` : `от ${ABILITY_OF[sc.ab]}`),
    cell(ctx, calm, { k: 'dc.' + sc.cls, n: 'Сложность', v: `${sc.dc}`, open: (more) => magSheet(ctx, sc, more, 'dc') }),
    cell(ctx, calm, { k: 'atk.' + sc.cls, n: 'Атака', v: signed(sc.atk), open: (more) => magSheet(ctx, sc, more, 'atk') }));
  return row;
}

/** Подпись ряда на первом месте, не кнопка: у каждого числа своё окно, третьей кнопки с тем же ответом нет. @param {string} n @param {string} hint */
function rowHead(n, hint) {
  const head = el('div', 'p2-cell p2-head');
  head.append(el('span', 'p2-head-n', n), el('span', 'p2-head-h', hint));
  return head;
}

// ——— владения, тело, защиты: что есть не у каждого ———

/**
 * Защиты: плашка на каждый род (сопротивление, иммунитет, уязвимость). Две стоят рядом, так что высота одна у любого героя;
 * метки одной строкой, что не вошло — «ещё N», весь список в окне плашки.
 * @param {any} ctx @param {any} calm @returns {HTMLElement | null} защит нет — null
 */
function defRow(ctx, calm) {
  const list = defGroups(ctx).map((g) => defPlate(ctx, calm, g));
  if (!list.length) return null;
  const row = el('div', 'p2-defs');
  row.append(...list);
  fitTags(row);
  return row;
}

/**
 * Защита одного рода: метки видов урона и состояний тем же цветом и значком, что везде. Нажатие — что это и откуда каждое.
 * Вид, которого в покое нет (ярость, заклинание), помечен точкой «сейчас».
 * @param {any} ctx @param {any} calm @param {{n: string, what: string, text: string, xs: Array<{d?: string, c?: string, key: string}>}} g
 */
function defPlate(ctx, calm, g) {
  const fresh = g.xs.filter((x) => changeOf(ctx, calm, x.key));
  const { b, tags } = tagPlate(g.n, () => defSheet(ctx, g, fresh.length ? (box) => {
    const p = el('p', 'drawer-text p2-chg-note');
    p.dataset.chg = g.n;
    p.append(el('b', 'p2-up', 'Сейчас, пока действует эффект: '), fresh.map(defName).join(', '), '.');
    box.append(p);
  } : undefined), { cls: 'p2-def' });
  b.dataset.def = g.n;
  for (const x of g.xs) {
    const t = defTag(x);
    if (fresh.includes(x)) { t.classList.add('is-now'); t.setAttribute('aria-description', 'действует сейчас, от эффекта'); }
    tags.append(t);
  }
  return b;
}

/**
 * Чем владеете и что ещё о теле: такие же плитки числа. Оружие и доспехи есть у каждого и стоят первыми, следом
 * инструменты, особые чувства и другие скорости: чего у героя нет, того плитки нет, дырка бывает только в конце.
 * Ноша живёт на «Предметах» полоской груза, второй раз её здесь нет.
 * @param {any} ctx @param {any} calm @param {ReturnType<typeof quietList>} body
 */
function kitGrid(ctx, calm, body) {
  const grid = el('div', 'p2-grid p2-kit');
  // чем владеете: в облике без рук ни оружия, ни инструментов не взять
  if (ctx.sheet.shows.gear) {
    grid.append(rowHead('Владения', 'чему обучены'));
    for (const p of profList(ctx)) grid.append(cell(ctx, calm, { k: 'prof.' + p.id, n: p.n, v: p.v, unit: p.unit, open: () => profsSheet(ctx, p.n) }));
  }
  for (const q of body) {
    grid.append(cell(ctx, calm, { k: q.id, n: q.n, v: q.v, unit: q.unit, open: (more) => numSheet(ctx, { title: q.title, tile: { n: q.n, v: q.v, unit: q.unit }, from: q.from || '', text: q.text, more }) }));
  }
  return grid;
}

// ——— полка запасов ———

/** Мест на полке запасов: два ряда по три. Запасов больше — на последнем месте «ещё N ›» с окном остальных. */
const STOCK_PLACES = 6;

/**
 * Запасы героя, которые возвращает отдых: кости хитов, вдохновение и свои запасы умений (ци, ярость, единицы чародейства…).
 * Счётчики «раз в ход», вещей, бесплатных заклинаний и ячейки договора живут на своих плитках и кнопках (как в правой шторке).
 * Порядок постоянный: кости хитов, вдохновение, дальше запасы умений в порядке листа.
 * @param {any} ctx @returns {Stock[]}
 * @typedef {{id: string, n: string, left: number, max: number, src?: any, open: (c?: any) => void, signs?: Node[], say?: string}} Stock
 * signs — не запас, а вход в своё окно: вместо остатка знаки того, что внутри, say — вся плитка словами
 */
export function stockList(ctx) {
  const s = ctx.sheet;
  /** @type {Stock[]} */
  const out = [];
  const base = resList(ctx);
  for (const r of base.filter((x) => x.id.startsWith('hd'))) out.push({ id: r.id, n: `Кости хитов к${r.id.slice(2)}`, left: r.left, max: r.max, open: (c = ctx) => resSheet(c, r.id) });
  const insp = base.find((x) => x.id === 'insp');
  if (insp) out.push({ id: 'insp', n: insp.n, left: insp.left, max: 1, open: (c = ctx) => inspSheet(c) });
  for (const [id, r] of Object.entries(/** @type {Record<string, any>} */ (s.res || {}))) {
    const on = /** @type {string[]} */ ([]).concat(r.on || []);
    if (!on.some((x) => x === 'short' || x === 'long' || x === 'dawn')) continue;
    // в облике — только то, что это тело может потратить
    if (s.body && !(s.acts || []).some((/** @type {any} */ a) => (a.res || a.id) === id || (a.pay || []).some((/** @type {any} */ p) => /** @type {string[]} */ ([]).concat(p.res || []).includes(id)))) continue;
    if (r.src?.kind === 'item' || id === PACT_RES || ctx.rules.spells?.has?.(id.split('@')[0])) continue;
    const known = base.some((x) => x.id === id);
    out.push({ id, n: r.n || r.src?.n || 'Запас', left: r.left, max: r.max, src: r.src,
      open: (c = ctx) => (id === 'tides-of-chaos' && hasSurge(c) ? surgeSheet(c) : known ? resSheet(c, id) : stockSheet(c, id)) });
  }
  return out;
}

/** Открыть окно запаса по id — то же, что по нажатию на его место на «Персонаже». @param {any} ctx @param {string} id */
export function openStock(ctx, id) {
  const r = stockList(ctx).find((x) => x.id === id);
  if (r) r.open(ctx); else stockSheet(ctx, id);
}

/** Окно запаса: сколько осталось, когда вернётся, какое умение его даёт, правка вручную. @param {any} ctx @param {string} id */
function stockSheet(ctx, id) {
  const r = ctx.sheet.res?.[id];
  if (!r) return;
  stockWindow(ctx, {
    title: r.n || r.src?.n || 'Запас', sub: leftOf(r.left, r.max),
    body: (box) => {
      say(box, `${backWords(r)} Тратится умениями: они на вкладке «Бой» и в правой шторке (проведите пальцем влево).`.trim());
      const f = fromLine(ctx, r.src ? [r.src] : []);
      if (f) box.append(f);
    },
    fix: resFixes(ctx, id), again: () => stockSheet(ctx, id),
  });
}

/**
 * Место запаса: та же мера, что у ячейки числа (подпись над значением), но утоплено — это не число, а то, что тратится.
 * Значение — значки запаса («значок = какой запас»): горят оставшиеся, потраченные тускнеют; больше шести — значок и «осталось/всего».
 * @param {Stock} r @param {() => void} onTap
 */
function stockCell(r, onTap) {
  const b = btn('p2-st', onTap);
  b.dataset.res = r.id;
  b.setAttribute('aria-label', r.say || `${r.n}: ${leftOf(r.left, r.max)}`);
  const l = el('span', 'p2-l', r.n);
  l.dataset.full = r.n;
  b.append(l);
  if (r.signs) {
    const box = el('span', 'p2-st-s' + (r.signs.length > 6 ? ' is-many' : ''));
    box.append(...r.signs);
    b.append(box);
  } else if (r.id === 'insp') {
    // вдохновение — одна звезда: есть или нет, видно по яркости (Алексей 2026-12-19)
    const box = el('span', 'rs-left');
    const star = el('i', 'pip pip-gem ' + resLook('insp') + ' p2-star');
    if (!r.left) star.classList.add('is-spent');
    box.append(star);
    b.classList.add('p2-insp');
    b.append(box);
  } else b.append(resPipsEl(r.id, { left: r.left, max: r.max, src: r.src }, 6));
  if (!r.left) b.classList.add('is-out');
  return b;
}

/**
 * Длинное название запаса, которое не входит в место в две строки, заменяется коротким (texts/ru/short-names.js, shortStock)
 * (полное остаётся в окне и в подписи для чтения с экрана). Размер места и шрифт не меняются.
 * @param {HTMLElement} box
 */
function fitStockNames(box) {
  const fit = () => {
    for (const l of /** @type {NodeListOf<HTMLElement>} */ (box.querySelectorAll('.p2-st > .p2-l'))) {
      const full = l.dataset.full;
      if (!full) continue;
      if (l.textContent !== full) l.textContent = full;
      const lh = parseFloat(getComputedStyle(l).lineHeight) || 12;
      if (l.scrollWidth <= l.clientWidth + 1 && l.offsetHeight <= lh * 2 + 2) continue;
      const short = shortStock(full);
      if (short) l.textContent = short;
    }
  };
  requestAnimationFrame(fit);
  document.fonts?.ready.then(() => requestAnimationFrame(fit));
}

/** Запасы, которые стоят на полке, и те, что не вошли; за запасами — входы в свои окна («Враги и земли»). @param {any} ctx @returns {{shown: Stock[], rest: Stock[]}} */
function shelf(ctx) {
  const foes = foeStock(ctx), list = [...stockList(ctx), ...(foes ? [foes] : [])];
  const n = list.length > STOCK_PLACES ? STOCK_PLACES - 1 : list.length;
  return { shown: list.slice(0, n), rest: list.slice(n) };
}

/** Полка запасов: до шести мест на той же сетке, что числа. @param {any} ctx */
function stocks(ctx) {
  const box = el('div', 'p2-grid p2-stocks');
  const { shown, rest } = shelf(ctx);
  for (const r of shown) box.append(stockCell(r, () => r.open()));
  if (rest.length) {
    const m = btn('p2-st p2-st-more', () => moreStocksSheet(ctx));
    m.append(el('span', 'p2-l', 'Запасы'), el('span', 'p2-st-n', `ещё ${rest.length} ›`));
    m.setAttribute('aria-label', `Остальные запасы: ещё ${rest.length}`);
    box.append(m);
  }
  fitStockNames(box);
  return box;
}

/**
 * Окно «Ещё запасы»: те, что не вошли на полку (те, что на ней, здесь не повторяются), теми же местами.
 * Запас открывается следующей страницей, шаг назад возвращает к списку.
 * @param {any} ctx
 */
function moreStocksSheet(ctx) {
  // окна запасов открываются через show; отсюда им нужна следующая страница, а не замена списка
  const deep = Object.create(ctx, { drawer: { value: Object.assign(Object.create(ctx.drawer), { show: ctx.drawer.push }) } });
  ctx.drawer.show({
    title: 'Ещё запасы', sub: shelf(ctx).rest.some((r) => r.signs) ? '' : 'возвращаются после отдыха',
    body: (box) => {
      const grid = el('div', 'p2-grid p2-stocks p2-stocks-all');
      for (const r of shelf(ctx).rest) grid.append(stockCell(r, () => r.open(deep)));
      box.append(grid);
      fitStockNames(grid);
    },
  });
}

// ——— переходы ———

/** После отдыха ничего не спрашиваем, а тихо пишем на кнопке «Отдых»: выбор ещё открыт. @param {any} ctx */
const restOpen = (ctx) => !!(ctx.hero.state?.prepOpen || ctx.hero.state?.modesOpen?.length);

/** Нижний ряд: переходы общей деталью (foot.js), «Состояния» и «Все умения» те же и на тех же местах, что на «Бое». @param {any} ctx */
function navRow(ctx) {
  const rest = footBtn('foot-rest', lineIcon('rest-long'), 'Отдых', () => restSheet(ctx), restOpen(ctx) ? 'есть выбор' : '');
  if (restOpen(ctx)) rest.setAttribute('aria-label', ctx.hero.state.prepOpen ? 'Отдых: можно сменить заклинания на день' : 'Отдых: можно сменить выбор');
  return footRow(rest, condBtn(ctx));
}
