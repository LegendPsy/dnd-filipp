// ОКОШКИ-ВОПРОСЫ, где вариантов слишком много для ряда кнопок: компонент из сумки и «Сколько потратить?».
// «НУЖЕН КОМПОНЕНТ» (Алексей 2026-12-23: «неудобное громоздкое окно»: на вопрос о компоненте за 10 золотых
// вываливалась вся сумка, посохи и кольца вместе с зельями).
// Окошко называет сам компонент и говорит, пропадёт ли он. Подходящая вещь есть — она уже отмечена, остаётся одна кнопка.
// Нет — сказано, что сделать: купить, положить в сумку, если он уже есть, или обойтись, если разрешил мастер.
// Другая вещь — за свёрнутой строкой: взять посох вместо алмаза можно, только раскрыв её и нажав кнопку с его именем.
// Что подходит, решает ядро (core/comp.js). Проверка tests/ui/asks.test.js.

import { el, say } from './tabs/parts.js';
import { stepBtn, deedBtn, softBtn } from './kit.js';
import { notice } from './ask-box.js';
import { compWords, compPlan, buyComp, putComp, rowName } from './tabs/bag.js';
import { tileEl, tileOf, wayTile, dmgTile, allDmg } from './tile.js';
import { pickList, optionPicker, setPicked, tray, settle } from './picks.js';
import { num, roman } from './words.js';
import { stepRow } from './fields.js';
import { slotRow } from './res.js';
import { textsOf } from './texts.js';

/** Компонент лёг в сумку по дороге к заклинанию. */
const FOUND = 'компонент нашёлся, заклинание ещё впереди';

/**
 * @param {any} ctx @param {HTMLElement} out строка ответа в карточке
 * @param {{spell: string, from: string[], rest: string[]}} need вопрос ядра
 * @param {(comp?: string) => void} go продолжить с этой вещью; без неё — вещь уже лежит в сумке, ядро возьмёт её само
 */
export function compAsk(ctx, out, need, go) {
  const rec = ctx.rules.spells.get(need.spell);
  const items = ctx.hero.bag?.items || [];
  const fit = need.from.filter((v) => v !== 'gm');
  const body = el('div', 'cq');
  out.replaceChildren();
  /** @type {string | undefined} */
  let sel = fit[0];
  /** @type {Map<string, HTMLElement>} */
  const tiles = new Map();
  /** @type {any} */
  let card = null;
  const run = (/** @type {() => void} */ fn) => { if (card) card.run(fn); else fn(); };
  /** @param {string} uid */
  const tile = (uid) => {
    const it = items.find((/** @type {any} */ x) => x.uid === uid);
    const t = tileEl(tileOf(ctx, { kind: 'item', it }), () => { sel = uid; draw(); main.scrollIntoView({ block: 'nearest' }); });
    t.dataset.uid = uid;
    tiles.set(uid, t);
    return { el: t, n: rowName(ctx, it) };
  };

  say(body, `${fit.length ? '' : 'В сумке его нет. '}${rec.mat.eat ? 'Заклинание его расходует: после наложения нужен новый.' : 'Заклинание его не тратит: он остаётся у вас.'}`);
  if (fit.length) body.append(pickList('comp.fit', fit.map(tile)));

  const main = deedBtn('', () => { const v = sel; if (v !== undefined) run(() => go(v)); }, 'cq-main');
  const acts = tray('comp.way');
  acts.classList.add('cq-acts');
  /** @param {string} n @param {string} s @param {() => void} fn @param {string} act */
  const way = (n, s, fn, act) => {
    const b = wayTile(n, s, fn, 'cq-way');
    b.dataset.way = act;
    acts.append(b);
    return b;
  };
  if (!fit.length) {
    const plan = compPlan(ctx, rec);
    way(`Купить за ${num(rec.mat.gp)} зм`, plan ? 'золото спишется, вещь ляжет в сумку' : 'денег не хватает', () => run(() => { if (ctx.stay(FOUND, () => buyComp(ctx, rec))) { ctx.redraw(); go(); } }), 'buy').disabled = !plan;
    way('Уже есть', 'положить в сумку', () => run(() => { if (ctx.stay(FOUND, () => putComp(ctx, rec))) { ctx.redraw(); go(); } }), 'put');
    way('Мастер разрешил без него', 'только на этот раз', () => run(() => go('gm')), 'gm');
  }
  body.append(main);
  if (acts.children.length) body.append(settle(acts));
  if (need.rest.length) {
    body.append(pickList('comp.rest', need.rest.map((uid) => ({ ...tile(uid), g: 'rest' })), {
      groups: [{ key: 'rest', title: 'Другая вещь, если разрешил мастер', fold: true }],
    }));
  }

  /** Отметка и слова главной кнопки: чужая вещь названа по имени. */
  function draw() {
    for (const [uid, t] of tiles) setPicked(t, uid === sel);
    main.hidden = sel === undefined;
    const it = items.find((/** @type {any} */ x) => x.uid === sel);
    const own = sel !== undefined && fit.includes(sel);
    main.textContent = !it ? '' : own ? (rec.mat.eat ? 'Потратить и наложить' : 'Наложить')
      : `${rec.mat.eat ? 'Потратить' : 'Наложить, показав'} «${rowName(ctx, it)}»`;
  }
  draw();
  const w = compWords(rec);
  const title = `Нужен компонент: ${w[0].toLowerCase()}${w.slice(1)}`;
  if (out.isConnected && out.closest('.drawer-layer, .side-layer, .r2-layer, .app-notice')) card = notice(out, { title, body });
  else out.append(el('b', '', title), body);
}

/** Больше стольких чисел кнопками не показываем. */
const NUMS = 12;

/** Длинный ряд чисел подряд (запас «Наложения рук» 1–100): число набирают шагами, а не ищут среди ста кнопок. @param {any} need */
export const isLongNum = (need) => (need.from || []).length > NUMS && need.from.every((/** @type {any} */ v, /** @type {number} */ i) => v === need.from[0] + i);

/** Больше двенадцати слов на выбор (Знание веков: все навыки): общий список с поиском, а не стена кнопок. @param {any} need */
export const isLongWords = (need) => (need?.from || []).length > NUMS && !!need.words && !isLongNum(need);

/**
 * Что даёт вариант, коротко: те же слова, что при выборе на новом уровне («Отвлекающее: следующий удар по этой цели с
 * преимуществом»). Без них смена после отдыха спрашивала бы одни названия. @param {any} ctx @param {any} need @param {string} id
 * @returns {string | undefined}
 */
export const pickSay = (ctx, need, id) => (need?.pick && !need.spells ? textsOf(ctx.rules).pick(need.pick, { id })?.s : undefined);

/**
 * Выбор общими плитками: длинный список слов (с поиском), заклинания (круг и смысл), виды урона (знак и цвет).
 * @param {any} ctx @param {HTMLElement} out @param {{n: string, need: any}} no @param {(v: string) => void} go
 */
export function wordsAsk(ctx, out, no, go) {
  /** @type {any} */
  let card = null;
  const take = (/** @type {string} */ v) => { if (card) card.run(() => go(v)); else go(v); };
  // вид урона — плитками со знаком и цветом вида, словами их не различить на глаз
  const body = no.need.dmg || allDmg(no.need.from) ? settle(tray('ask.words', no.need.from.map((/** @type {string} */ v) => { const t = dmgTile(v, () => take(v)); t.dataset.id = v; return t; }))) : optionPicker(ctx, 'ask.words', no.need.from.map((/** @type {string} */ v) => ({ id: v, n: no.need.words[v] ?? v, s: pickSay(ctx, no.need, v), ...(no.need.spells ? { lvl: ctx.rules.spells.get(v)?.lvl ?? 0 } : {}) })), [], take);
  out.replaceChildren();
  if (out.isConnected && out.closest('.drawer-layer, .side-layer, .r2-layer, .app-notice')) card = notice(out, { title: no.n, body });
  else out.append(el('b', '', no.n), body);
}

/**
 * Число шагами −10, −1, +1, +10. «Сколько потратить?» (need.pay, тратится запас героя): ещё быстрые «сколько не хватает» и
 * «всё», и кнопка «Потратить 20». Остальные числа просто спрашивают («Сколько костей хитов у существа?»): тратить нечего,
 * хиты героя ни при чём, поэтому счёт с наименьшего, а кнопка ведёт дальше (НС-1).
 * @param {any} ctx @param {HTMLElement} out @param {{n: string, need: any}} no @param {(n: number) => void} go
 */
export function numAsk(ctx, out, no, go) {
  const lo = no.need.from[0], hi = no.need.from[no.need.from.length - 1];
  const hp = ctx.hero.state?.hp?.cur ?? ctx.sheet.hp?.max ?? 0;
  const pay = !!no.need.pay;
  // себе из общего запаса (need.take, Сохранение жизни): верхний предел уже посчитан ядром, быстрая кнопка ставит его
  const take = !!no.need.take;
  const lack = pay ? Math.min(hi, (ctx.sheet.hp?.max ?? 0) - hp) : lo - 1;
  let v = take ? hi : lack >= lo ? lack : lo;
  const body = el('div', 'cq');
  const val = el('b', 'step-v nq-n');
  val.setAttribute('aria-live', 'polite');
  const main = deedBtn('', () => { if (card) card.run(() => go(v)); else go(v); }, 'cq-main');
  /** @type {Array<[HTMLButtonElement, number]>} */
  const steps = [];
  const draw = () => {
    val.textContent = num(v);
    main.textContent = pay ? `Потратить ${num(v)}` : take ? `Взять себе ${num(v)}` : 'Дальше';
    for (const [b, d] of steps) b.disabled = d < 0 ? v <= lo : v >= hi;
  };
  for (const d of [-10, -1, 1, 10]) steps.push([stepBtn(d, () => { v = Math.max(lo, Math.min(hi, v + d)); draw(); }, { num: true, say: d > 0 ? `Больше на ${d}` : `Меньше на ${-d}` }), d]);
  const row = stepRow(steps.map(([b]) => b), val, { cls: 'nq-row' });
  const fast = el('div', 'cq-acts');
  /** @param {string} n @param {number} to */
  const jump = (n, to) => { const b = softBtn(n, () => { v = to; draw(); }); fast.append(b); };
  if (lack >= lo) jump(`Мне не хватает: ${num(lack)}`, lack);
  if (pay) jump(`Всё: ${num(hi)}`, hi);
  body.append(row, ...(pay ? [fast] : []), main);
  draw();
  out.replaceChildren();
  /** @type {any} */
  let card = null;
  if (out.isConnected && out.closest('.drawer-layer, .side-layer, .r2-layer, .app-notice')) card = notice(out, { title: no.n, body });
  else out.append(el('b', '', no.n), body);
}

/**
 * Какие ячейки вернуть (магическое и естественное восстановление): та же строка, что в окне «Ячейки заклинаний»: минус, круг
 * со всеми его ячейками, плюс. Возвращённая загорается сразу. Сумма кругов ограничена,
 * лишнего набрать нельзя. Бывает ограничено и число ячеек (need.max: Ночные раздумья возвращают до двух). Одна кнопка внизу возвращает
 * всё выбранное сразу.
 * @param {any} ctx @param {HTMLElement} out @param {any} no @param {(list: number[]) => void} go
 */
export function slotsAsk(ctx, out, no, go) {
  const used = ctx.hero.state?.slots?.used || {}, few = no.need.max !== undefined, cap = no.need.sum ?? no.need.max;
  /** @type {number[]} */
  const from = no.need.from;
  /** @type {Record<number, number>} */
  const pick = {};
  const body = el('div', 'cq');
  const sum = () => from.reduce((x, l) => x + (few ? 1 : l) * (pick[l] || 0), 0);
  const main = deedBtn('', () => { const list = from.flatMap((l) => Array(pick[l] || 0).fill(l)); if (card) card.run(() => go(list)); else go(list); }, 'cq-main');
  const rows = from.map((l) => {
    const less = stepBtn(-1, () => { pick[l]--; draw(); }, { say: `${roman(l)} круг: на одну меньше` }), more = stepBtn(1, () => { pick[l] = (pick[l] || 0) + 1; draw(); }, { say: `${roman(l)} круг: на одну больше` });
    const mid = el('span', 'fx-mid');
    body.append(stepRow([less, more], mid, { cls: 'fx-row' }));
    const sl = (ctx.sheet.slots || []).find((/** @type {any} */ x) => x.lvl === l), max = Math.max(used[l], sl ? sl.max + (sl.extra || 0) : 0);
    return { l, less, more, mid, left: max - used[l], max };
  });
  const draw = () => {
    const s = sum();
    for (const x of rows) { const n = pick[x.l] || 0; x.mid.replaceChildren(slotRow(x.l, x, n)); x.less.disabled = !n; x.more.disabled = n >= used[x.l] || s + (few ? 1 : x.l) > cap; }
    main.disabled = !s;
    main.textContent = s && few ? `Вернуть ${s} из ${cap}` : s ? `Вернуть, сумма ${s} из ${cap}` : 'Сначала выберите ячейки';
  };
  /** @type {any} */
  let card = null;
  body.append(main);
  draw();
  out.replaceChildren();
  if (out.isConnected && out.closest('.drawer-layer, .side-layer, .r2-layer, .app-notice')) card = notice(out, { title: no.n, body });
  else out.append(el('b', '', no.n), body);
}
