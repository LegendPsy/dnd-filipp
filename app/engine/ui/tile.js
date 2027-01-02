// Одна плитка заклинания или умения на всё приложение (Алексей 2026-12-20: «плитка создана один раз и так
// отображается везде: на „Бое“, в левой шторке, в правой, в лотке»).
// Что на плитке (имя, круг, короткая подпись, запас знаками, цена хода рамкой, погасла или нет), решает ОДНО место:
// tileOf(). Как она выглядит, решает ОДНО место: tileEl(). Окно только говорит, что показать и что делать по нажатию.
// Окну разрешено добавить своё СОСТОЯНИЕ («включено · отменить», «применено») — но не менять содержание.
// Проверка tests/ui/one-tile.test.js падает, если окно собирает плитку само.
// Здесь же общие слова и признаки плитки, которые раньше жили внутри «Боя» (fight.js): цена хода, короткая подпись,
// «есть ли чем наложить».

import { DAMAGE, CONDITIONS, CREATURE_TYPES } from '../format/dict.js';
import { textsOf } from './texts.js';
import { surgeWay } from './surge-way.js';
import { surgeTable } from './surge-result.js';
import { kinOf } from './live/kin-way.js';
import { evaluate, toDice } from '../format/formula.js';
import { diceText, tierOf } from '../core/derive.js';
import { castWays, spendsOf } from '../core/gather.js';
import { slotOwn } from '../core/ritual.js';
import { cellKind } from '../core/slots.js';
import { altOpen } from '../core/spend.js';
import { poolUsers } from '../core/places.js';
import { costNow, itemCast } from '../core/ready.js';
import { sumFree } from '../core/summons.js';
import { roman, signed, spellFacts, spellTime, plural, costWords, num, leftSay, MOVE_WORDS } from './words.js';
import { pane } from './live/glass.js';
import { el, btn } from './tabs/parts.js';
import { dice, nameOf, recOf, iconOf } from './tabs/bag.js';
import { itemGist, itemTitle, itemBad, recGist } from './item-gist.js';
import { beingGlyph } from './being-signs.js';
import { spellCost, spellReady } from './tabs/charges.js';
import { resKind, costPips, resPipsEl, leftOf, spentWords, backWords, timesWords } from './res.js';
import { srcRef, hasDesc } from './desc.js';
import { markHead, concSign, dmgSign } from './marks.js';
import { raceGlyph } from './race-signs.js';
import { effWords } from './eff-words.js';
import { lineIcon } from './icons.js';
import { flagSign, flagMark, markOf, markWho } from './foe-mark.js';
import { VESSEL } from '../core/vessel.js';
import { powerTile } from './power.js';
import { soulTile } from './souls.js';
import { astralTile } from './astral.js';
import { insideNow, isStoreRes, ownTile, storeFrom, storeOnly } from './own.js';
import { DRAKE, isDrake } from '../core/drake.js';
import { withArt } from './sign-art.js';

/** Цена хода словами (знак рядом с названием). @type {Record<string,string>} */
export const COST_WORDS = { action: 'действие', bonus: 'бонусное действие', reaction: 'реакция', free: 'без траты действия' };

/** Вид урона словами, со строчной буквы: «колющий», «огонь». @param {string} t */
export const dmgWord = (t) => (DAMAGE[/** @type {keyof typeof DAMAGE} */ (t)] || '').toLowerCase();

/** Что потрачено в ходу и что ещё можно. @param {any} ctx */
export function turnState(ctx) {
  const t = ctx.hero.state?.turn;
  if (!t) return null;
  const u = t.used || {};
  return {
    round: t.round || 0, me: !!t.me, init: t.init,
    action: t.me && (u.action || 0) < 1 + (u.extra || 0),
    bonus: t.me && !u.bonus,
    reaction: !u.reaction,
    extra: u.extra || 0,
  };
}

/** Можно ли сейчас заплатить такую цену (только для вида карточки; решает всё равно ядро). @param {any} ctx @param {string} cost */
export function costOpen(ctx, cost) {
  const ts = turnState(ctx);
  if (!ts) return true;
  if (cost === 'action') return ts.action;
  if (cost === 'bonus') return ts.bonus;
  if (cost === 'reaction') return ts.reaction;
  // минуты и часы в бою не проведёшь: плитка тусклая, как всё, на что сейчас нет времени (ПМ-7)
  return !/^\d+ (min|h)$/.test(cost);
}

/** Действие ушло на «Атаку», но её удары ещё есть: умение «вместо одной атаки» открыто. @param {any} ctx @param {any} a @param {string} cost */
const swapOpen = (ctx, a, cost) => cost === 'action' && !!ctx.hero.state?.turn?.me && ctx.hero.state.turn.used?.atk > 0 && !!ctx.rules.acts.get(a.id)?.a?.instead;

/** Умение идёт тем же действием, которое в этот ход уже потрачено на парное («Аура бури» вместе с Яростью). @param {any} ctx @param {any} a @param {string} cost */
const joinOpen = (ctx, a, cost) => (cost === 'bonus' || cost === 'action') && !!ctx.hero.state?.turn?.me && !!ctx.rules.acts.get(a.id)?.a?.joins?.includes(ctx.hero.state.turn.used?.[cost + 'By']);

/** Знак цены: ромб — действие, треугольник — бонусное, молния — реакция. @param {string} cost */
export function costSign(cost) {
  const k = { action: 'action', bonus: 'bonus', reaction: 'reaction' }[cost];
  if (!k) return null;
  const s = el('i', 'cost cost-' + k);
  s.setAttribute('aria-label', COST_WORDS[cost]);
  s.title = COST_WORDS[cost];
  return s;
}

/** Цена ячейки из единиц чародейства (Гибкое колдовство, 2014). */
export const POINTS_FOR_SLOT = /** @type {Record<number, number>} */ ({ 1: 2, 2: 3, 3: 5, 4: 6, 5: 7 });

/** Ритуал во время боя: что сделать. */
export const RITUAL_WAIT = { n: 'Ритуал идёт на 10 минут дольше обычного: в бою не успеть. Проведите его, когда бой закончится.', go: 'fight.end' };

/**
 * Есть ли чем наложить заклинание прямо сейчас (Алексей 2026-12-13: «ячеек 3 круга не осталось, а заклинание ещё светится»).
 * null — есть чем (любой способ из castWays: ячейка, договор, бесплатный раз, единицы, вещь); иначе {n, go}: что сделать, чтобы стало можно.
 * @param {any} ctx @param {any} rec @param {any} [sp] */
export function spellLack(ctx, rec, sp) {
  if (!rec?.lvl) return null;
  const s = ctx.sheet;
  const all = (s.spells || []).filter((/** @type {any} */ x) => x.id === rec.id);
  const mine = all.length ? all : sp ? [sp] : [];
  if (!mine.length) return null;
  // есть чем по общему списку способов (бесплатный раз, ячейка, договор, единицы чародейства, вещь) — заклинание живое;
  // ритуал в бою не в счёт
  const inFight = !!ctx.hero?.state?.turn;
  const ways = castWays(s, ctx.rules, rec.id);
  if (ways.some((w) => w.ok && !(w.via === 'ritual' && !w.quick && inFight))) return null;
  // только ритуалом (черта, тотемный воин), а идёт бой
  if (ways.length && ways.every((w) => w.via === 'ritual')) return RITUAL_WAIT;
  const bySlot = mine.some(slotOwn);
  if (!bySlot) return { n: 'Бесплатный раз уже потрачен. Он вернётся после долгого отдыха на «Персонаже».', go: 'rest.long' };
  const top = Math.max(0, ...(s.slots || []).filter((/** @type {any} */ y) => y.max > 0).map((/** @type {any} */ y) => y.lvl), s.pact?.lvl || 0);
  const pts = s.res?.['sorcery-points'];
  const need = POINTS_FOR_SLOT[rec.lvl];
  const make = need && pts && pts.left >= need && (s.acts || []).some((/** @type {any} */ a) => a.id === 'points-to-slot');
  // ячейки договора возвращает и короткий отдых; у героя с обоими видами — каждому своё
  const pact = s.pact?.n > 0 && s.pact.lvl >= rec.lvl, cells = (s.slots || []).some((/** @type {any} */ y) => y.max > 0 && y.lvl >= rec.lvl);
  const two = pact && cells;
  const back = pact && !cells ? 'после короткого или долгого отдыха' : 'после долгого отдыха';
  return {
    n: `Ячеек ${roman(rec.lvl)} круга${rec.lvl < top ? ' и выше' : ''} не осталось. `
      + (make ? `Сделайте ячейку из ${need} единиц чародейства бонусным действием или дождитесь отдыха: ` + (two ? 'ячейки договора вернёт и короткий, остальные только долгий.' : `ячейки вернутся ${back}.`)
        : two ? 'Ячейки договора вернёт и короткий отдых на «Персонаже», остальные только долгий.' : `Ячейки вернутся ${back} на «Персонаже».`),
    go: make ? 'slot.make' : 'rest.long',
  };
}

/** Кости формулы заклинания на его круге, без прибавок: '(slot+5)d6' на 3 круге → «8к6». @param {any} f @param {number} slot @param {number} lvl */
export function gistDice(f, slot, lvl) {
  const out = [];
  for (const m of String(f).matchAll(/(\(([^()]*)\)|\d+)d(\d+)/g)) {
    let n = 0;
    try { n = evaluate(m[2] ?? m[1], { slot, lvl, clvl: lvl, tier: tierOf(lvl) }); } catch { continue; }
    if (n > 0) out.push(`${n}к${m[3]}`);
  }
  return out.join(' + ');
}

/**
 * Каким кругом герой наложит заклинание, если ничего не выбирать. Обычно это его собственный круг, но у колдуна
 * ячейка одна, договора, и она старше: «Дребезги» у него всегда 5к8, и обещать 3к8 неверно (ПМ-8).
 * @param {any} ctx @param {any} rec @returns {number}
 */
export function castLvl(ctx, rec) {
  const own = rec.lvl || 0;
  if (!own || !ctx.sheet.pact || !ctx.hero) return own;
  const ways = castWays(ctx.sheet, ctx.rules, rec.id).filter((w) => w.via !== 'ritual').map((w) => Number(w.lvl) || own);
  return ways.length ? Math.max(own, Math.min(...ways)) : own;
}

/** «3 × »: сколько лучей или снарядов; один не называем (ВП-46). @param {any} n */
export const times = (n) => (n > 1 ? `${n} × ` : '');

/** Урон строкой: «3 × 1к4 + 1 силовое поле + 1к6 огонь». Вид не известен заранее — «3к8 урона». @param {{rep?: number, parts: {d: string, t?: any}[], extra?: any[]}} o */
function hurtWords(o) {
  const w = (/** @type {any} */ x) => { const t = x.t && x.t !== 'roll' ? dmgWord(x.t) : ''; return `${dice(x.d)} ${t || 'урона'}`; };
  return times(o.rep) + [...o.parts, ...(o.extra || [])].map(w).join(' + ').replace(/\+ -/g, '− ');
}

/** Число без костей в записи урона: '1d4 + 1' → 1, '8d6' → 0. @param {string} d */
const flatOf = (d) => [...String(d).replace(/\d*d\d+/g, '').matchAll(/([+-]?)\s*(\d+)/g)].reduce((s, m) => s + (m[1] === '-' ? -1 : 1) * Number(m[2]), 0);

/**
 * Урон заклинания: сколько лучей, кости, прибавки героя и вид. ОДИН расчёт на все плитки («Бой», правая шторка, окно применения):
 * раньше шторка брала голые кости из книги и обещала «1к4» там, где летит «3 × 1к4 + 1» (ВП-38).
 * Строку считает ядро (sheet.attacks); другим кругом меняются кости и число лучей, прибавки героя остаются.
 * @param {any} ctx @param {any} rec @param {number | undefined} at круг, если назван @param {any} row строка атаки этого героя (нет — заклинания у него сейчас нет)
 */
function spellHurt(ctx, rec, at, row) {
  const parts = row && (row.parts || (row.dmg ? [{ d: row.dmg, t: row.t }] : []));
  if (row && at === undefined) return parts.length ? hurtWords({ rep: row.rep, parts, extra: row.extra }) : '';
  const own = castLvl(ctx, rec), slot = at ?? own, lvl = ctx.sheet.lvl || 1;
  /** Формула книги на этом круге; что знает только лист (spell.mod), здесь ноль: это приносит строка атаки. */
  const at1 = (/** @type {number} */ n) => (/** @type {string} */ k) => (/** @type {Record<string, number>} */ ({ slot: n, lvl, clvl: lvl, tier: tierOf(lvl) })[k] ?? 0);
  const list = (Array.isArray(rec.dmg) ? rec.dmg : [{ d: rec.dmg, t: rec.t }]).filter((/** @type {any} */ x) => !(x.up && slot <= (rec.lvl || 0)));
  const now = list.map((/** @type {any} */ x, /** @type {number} */ i) => {
    const r = toDice(String(x.d), at1(slot)), mine = parts?.[i];
    if (mine) r.k += flatOf(mine.d) - toDice(String(x.d), at1(own)).k;
    return { d: diceText(r), t: mine?.t ?? x.t };
  }).filter((/** @type {any} */ x) => x.d !== '0');
  return now.length ? hurtWords({ rep: rec.rep === undefined ? 1 : evaluate(String(rec.rep), at1(slot)), parts: now, extra: row?.extra }) : '';
}

/**
 * Смысл заклинания одной строкой для плитки «Боя» (Алексей 2026-12-14): урон — кости и вид; лечение; состояние;
 * призыв; перемещение; защита; иначе первая часть заметки. Длинное обрезает плитка многоточием.
 * @param {any} ctx @param {any} rec @param {number} [at] круг ячейки; не назван — тот, которым этот герой её и наложит
 * @param {any} [row] строка атаки, если она уже в руках; null — накладывает вещь, прибавки героя не её
 */
export function spellGist(ctx, rec, at, row = (ctx.sheet.attacks || []).find((/** @type {any} */ a) => a.kind === 'spell' && a.with === rec.id)) {
  const slot = at ?? castLvl(ctx, rec), lvl = ctx.sheet.lvl || 1;
  if (rec.dmg) {
    const d = spellHurt(ctx, rec, at, row);
    if (d) return d;
  }
  if (rec.heal) { const d = gistDice(rec.heal, slot, lvl); return d ? `лечение ${d}` : 'лечение'; }
  const cond = [].concat(rec.cond || [])[0];
  if (cond) { const c = CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (cond.id || cond)]; if (c) return c.toLowerCase(); }
  if (rec.summon) {
    // кто придёт; если это само имя заклинания («Волшебная рука» → «волшебная рука») — просто «призыв»
    const who = whoComes(ctx, rec.summon);
    return [who && who !== String(rec.n || '').toLowerCase() ? who : 'призыв', rec.conc ? 'концентрация' : ''].filter(Boolean).join(' · ');
  }
  const tags = rec.tags || [];
  if (tags.includes('teleport')) return 'перемещение';
  const mods = rec.eff?.mods || [];
  const ac = mods.find((/** @type {any} */ m) => m.k === 'ac');
  if (ac) return `защита: КД +${ac.v}`;
  if (mods.some((/** @type {any} */ m) => /^(atk|save)/.test(m.k))) return 'усиление бросков';
  // смысл из заметки — короткой подписью (Алексей 2026-12-19: «Короткая подпись»), полная заметка в шторке
  const own = textsOf(ctx.rules).spellGist(rec);
  if (own) return own;
  // бьёт или лечит не сразу, а потом (Клинок пламени, Дыхание дракона): кости оттуда
  const later = rec.later?.dmg?.[0] || rec.eff?.acts?.find((/** @type {any} */ a) => a.dmg)?.dmg?.[0] || rec.hurts;
  if (later) { const d = gistDice(later.d, slot, lvl); if (d) return typeof later.t === 'string' && !rec.hurts ? `${d} ${dmgWord(later.t)}` : `${d} урона`; }
  const heal = rec.later?.heal || rec.eff?.acts?.find((/** @type {any} */ a) => a.heal)?.heal;
  if (heal) { const d = gistDice(heal, slot, lvl); if (d) return `лечение ${d}`; }
  if (rec.note) return String(rec.note).split(/[;.]/)[0];
  return '';
}

/** Строка атаки этого заклинания: его знают два класса — того, чьим накладывают. @param {any} ctx @param {any} rec @param {any} [sp] */
function rowOf(ctx, rec, sp) {
  const all = (ctx.sheet.attacks || []).filter((/** @type {any} */ a) => a.kind === 'spell' && a.with === rec.id);
  return all.find((/** @type {any} */ a) => a.cls === sp?.cls) || all[0];
}

/** Имя умения. @param {any} a */
export const actN = (a) => (itemVerb(a) ? a.src.n : a.n || a.src?.n || a.id);

/** Подпись умения; два класса дали умения с одним именем (derive.js nameTwins) — первым стоит, чьё оно. @param {any} a @param {string} [gist] */
export const ofCls = (a, gist) => [a.of, gist].filter(Boolean).join(' · ');

/**
 * Кнопка вещи, названная глаголом («Выпить», «Прочесть», «Использовать»): на плитке имя вещи, глагол в подписи
 * (Алексей 2026-12-18, шаг 2 доделки: «Выпить · действие» не говорит, что за зелье). Иначе ''.
 * @param {any} a
 */
export function itemVerb(a) {
  return a?.item && !a.spell && a.src?.kind === 'item' && a.src.n && /^(Выпить|Прочесть|Использовать|Применить|Съесть|Нанести)$/.test(a.n || '') ? a.n : '';
}

/** Подпись умения: ресурс и сколько осталось. @param {any} ctx @param {any} a */
export function actHint(ctx, a) {
  // заклинание из вещи: чем платит и сколько осталось; имя вещи — первым
  if (itemCast(a)) {
    const ch = ctx.sheet.charges?.[a.item];
    return [a.src?.n, spellCost(ctx, a).replace(/ · осталось .*/, ''), ch ? leftOf(ch.left) : ''].filter(Boolean).join(' · ');
  }
  const r = a.res ? ctx.sheet.res?.[a.res] : null;
  if (r) return r.left ? '' : spentWords(r); // сколько осталось — значками (resPipsEl)
  const pay = (a.pay || [])[0];
  if (pay?.res === 'sorcery-points' || pay?.also) return 'за единицы чародейства';
  if (pay?.slot !== undefined) return 'за ячейку';
  // слово цены хода подписью не ставим (Алексей 2026-12-20, вариант Б): цену показывает рамка
  return '';
}

/** Кто придёт, коротко: «дух зверя», «звери». @param {any} ctx @param {any} sum */
export function whoComes(ctx, sum) {
  const list = sum?.creature ? [].concat(sum.creature) : sum?.by ? sum.by.flatMap((/** @type {any} */ r) => [].concat(r.creature)) : [];
  // вид дрейка решает уровень, игрок выбирает только сущность
  if (list.length && list.every((/** @type {string} */ c) => isDrake({ via: DRAKE, id: c }))) return `на выбор из ${ctx.rules?.creatures?.get?.(list[0])?.choose?.[0]?.from?.opts?.length || 5}`;
  if (list.length === 1) return (ctx.rules?.creatures?.get?.(list[0])?.n || '').toLowerCase();
  if (list.length > 1) return `на выбор из ${list.length}`;
  const types = sum?.from?.type ? [].concat(sum.from.type) : [];
  // длинный перечень не помещается в подпись («Планарные узы»: четыре вида), кто именно — в описании
  if (types.length > 2) return 'существо на выбор';
  if (types.length) return types.map((t) => (CREATURE_TYPES[/** @type {keyof typeof CREATURE_TYPES} */ (t)] || '').toLowerCase()).join(', ') + ' на выбор';
  return '';
}

/** Одноимённые кнопки одного умения: когда какая. @type {Record<string, string>} */
export const ACT_WHEN = {
  'lucky-pre': 'заранее', 'lucky-roll': 'после броска', 'lucky-foe': 'по вам атакуют',
};

/** Умение срабатывает само (cost 'auto'): нажимать нечего, ядро откажет «нажимать не нужно». @param {any} ctx @param {any} a */
export const isAuto = (ctx, a) => (ctx.rules.acts?.get?.(a.id)?.a || a).cost === 'auto';

/** Откуда умение, которое срабатывает само (Алексей 2026-12-22: «лучше отдать источнику»). @type {Record<string, string>} */
const SRC_WORDS = { race: 'раса', bg: 'предыстория', feat: 'черта', option: 'умение класса', class: 'умение класса', subclass: 'умение подкласса', item: 'предмет' };

/** Пометка «само» в описании умения (на плитке вместо неё пунктир и источник, SRC_WORDS). */
export function autoMark() {
  const m = el('em', 'auto-mark', 'само');
  m.title = 'Срабатывает само, нажимать не нужно';
  return m;
}


/**
 * Запас на плитке умения — одно правило на все окна, из общего списка трат ядра (spendsOf):
 *  — свой счётчик (a.res: «Ярость», «Знамение») — сколько осталось;
 *  — запас, за который платит только это умение (Вдохновение барда), — тоже сколько осталось: он живёт в плитке;
 *  — общий запас нескольких умений (ци, единицы чародейства, очки удачи) — на плитке ЦЕНА знаками запаса, а сколько
 *    осталось, показывает заголовок запаса над плитками; цена «сколько решите» (Наложение рук) — сколько осталось.
 * Кто чей запас тратит, считает ядро (core/places.js poolUsers).
 * @param {any} ctx @param {any} a
 * @returns {{id: string, r: any, price?: number, per?: string, from?: boolean} | null} from — цена «не меньше стольких»
 */
export function tileRes(ctx, a) {
  const def = ctx.rules.acts?.get?.(a.id)?.a;
  /** @type {any[]} */
  const raw = a.pay || def?.pay || [];
  const users = poolUsers(ctx.sheet, ctx.rules);
  for (const s of spendsOf(ctx.sheet, ctx.rules, a)) {
    if (s.k === 'use') return { id: s.id, r: s.r };
    if (s.k !== 'res' || !s.r) continue;
    // платит только это умение — запас целиком на его плитке
    const u = users.get(s.id) || [];
    // (способ внутри общей плитки запаса — «Божественный канал» — говорит свою цену: остаток сказан на общей плитке)
    if (u.length <= 1 && (!u.length || (u[0].id === a.id && !u[0].one))) return { id: s.id, r: s.r };
    // общий запас: число в цене написано явно — цена знаками; «сколько решите» — сколько осталось (трата видна всегда)
    const explicit = raw.some((p) => /** @type {string[]} */ ([]).concat(p?.res ?? []).includes(s.id) && typeof p.n === 'number');
    if (explicit && s.n !== null) return { id: s.id, r: s.r, price: s.n };
    // «от 2 до 5 очков»: на плитке самая малая цена, больше вложить предложит карточка
    const least = raw.find((p) => /** @type {string[]} */ ([]).concat(p?.res ?? []).includes(s.id) && p.n === 'n' && typeof p.min === 'number');
    if (least) return { id: s.id, r: s.r, price: least.min, from: true };
    // «столько, какой круг» (Удвоенное заклинание): одна единица «за круг»
    const perSlot = raw.some((p) => /** @type {string[]} */ ([]).concat(p?.res ?? []).includes(s.id) && typeof p.n === 'string' && /^max\(1,\s*slot\)$/.test(p.n));
    return perSlot ? { id: s.id, r: s.r, price: 1, per: 'за круг' } : { id: s.id, r: s.r };
  }
  return null;
}

/** Слова цены (хода или запаса): подписью на плитке их не пишут — цену хода показывает цвет рамки, цену запаса — его знаки. */
const COST_ONLY = new Set([...Object.values(COST_WORDS), 'за единицы чародейства', 'за ячейку']);

/**
 * Запас бесплатного раза заклинания (из общего списка способов наложить castWays): тот, что ещё остался, иначе первый.
 * @param {any} ctx @param {string} id
 * @returns {{id: string, r: any} | null}
 */
export function spellFreeRes(ctx, id) {
  const ways = castWays(ctx.sheet, ctx.rules, id).filter((w) => w.via === 'res' && w.res && ctx.sheet.res?.[w.res]);
  const w = ways.find((x) => x.ok) || ways[0];
  return w?.res ? { id: w.res, r: ctx.sheet.res[w.res] } : null;
}

/**
 * Траты умения, которые не запас: ячейка заклинаний, заряды вещи, кости хитов. Знаками, как они выглядят у героя.
 * Раньше плитка смотрела только на запас, и «Ячейка в единицы чародейства» (платит ячейкой) была без знака.
 * @param {any} ctx @param {any} a
 * @returns {Array<{kind: 'slot'|'pact'|'charge'|'hd', n: number, off: boolean}>}
 */
export function tilePay(ctx, a) {
  /** @type {Array<{kind: 'slot'|'pact'|'charge'|'hd', n: number, off: boolean}>} */
  const out = [];
  for (const s of spendsOf(ctx.sheet, ctx.rules, a)) {
    if (s.k === 'slot') out.push({ kind: 'slot', n: 1, off: !s.ok });
    else if (s.k === 'charges') out.push({ kind: 'charge', n: s.n ?? 1, off: s.left !== null && s.left < (s.n ?? 1) });
    else if (s.k === 'hd') out.push({ kind: 'hd', n: s.n, off: false });
  }
  return out;
}

/**
 * Трата ячейки заклинанием (Алексей 2026-12-20: «на плитке не видно ячейки, которую она тратит»): по общему списку
 * способов ядра (castWays); ячейка или ячейка договора — та, которой оно заплатит (core/slots.js); заговор ячейку не тратит.
 * @param {any} ctx @param {any} rec @param {string} [cls] чьим накладывают, если заклинание знают два класса @returns {ReturnType<typeof tilePay>}
 */
export function spellPay(ctx, rec, cls) {
  if (!rec?.lvl) return [];
  const cell = castWays(ctx.sheet, ctx.rules, rec.id).filter((w) => w.via === 'slot' || w.via === 'pact');
  return cell.length ? [{ kind: cellKind(ctx.sheet, ctx.rules, rec, cls), n: 1, off: !cell.some((w) => w.ok) }] : [];
}

/** Знаки трат «не запас» для плитки. @param {ReturnType<typeof tilePay>} pay @returns {HTMLElement[]} */
export function payMarks(pay) {
  /** @type {HTMLElement[]} */
  const out = [];
  for (const p of pay) {
    const m = costPips(p.kind, Math.min(p.n, 6));
    if (!m) continue;
    m.dataset.pay = p.kind;
    if (p.off) for (const i of m.children) i.classList.add('is-spent');
    out.push(m);
  }
  return out;
}

/**
 * Короткая подпись умения — одна на все окна: что делает; если запас кончился — об этом.
 * Подпись стоит, только когда говорит новое (выбор Алексея 2026-12-20, вариант Б): урон, лечение, эффект, «потрачено».
 * Слова, которые лишь повторяют цену хода («действие», «без траты действия»), не пишутся — цену показывает рамка.
 * @param {any} ctx @param {any} a
 */
export function actGist(ctx, a) {
  const def = ctx.rules.acts?.get?.(a.id)?.a;
  // одноимённые умения одного источника (три кнопки «Везунчика»): чем они различаются
  if (ACT_WHEN[a.id]) return ACT_WHEN[a.id];
  // волну просит мастер; случилась и не доиграна — плитка помнит, что осталось
  if (a.id === 'wild-magic-surge') { const w = ctx.hero.state?.surge; return w ? (w.due ? 'ждёт броска к100' : 'ждёт выбора') : { self: surgeTable(ctx)?.slot ? 'после заклинания' : 'когда просит мастер', ask: 'спросит сама', auto: 'к20 летит сам' }[surgeWay()]; }
  const verb = itemVerb(a);
  // вещь с кнопкой-глаголом: «выпить · лечение 2к4 + 2», «выпить · +к4 к спасброскам»
  if (verb) {
    const what = a.heal ? `лечение ${dice(a.heal)}` : effWords(def?.eff ?? a.eff)[0] || '';
    // «использовать», «применить» одни нового не говорят (вариант Б); «выпить», «прочесть» говорят, что это за вещь
    return [/^(Использовать|Применить)$/.test(verb) && !what ? '' : verb.toLowerCase(), what].filter(Boolean).join(' · ');
  }
  // призыв: кто придёт (если это не само имя умения)
  if (def?.summon) { const who = whoComes(ctx, def.summon); if (who && who !== String(a.n || '').toLowerCase()) return who; }
  const sp = a.spell ? ctx.rules.spells.get(a.spell) : null;
  const g = sp ? spellGist(ctx, sp, Number(def?.slot) || sp.lvl || 0, a.item ? null : undefined) : ''; // вещь накладывает своим кругом
  if (g) return g;
  if (itemCast(a)) return actHint(ctx, a);
  const own = tileRes(ctx, a);
  if (own && own.price === undefined && !own.r.left) return spentWords(own.r);
  const w = effWords(def?.eff ?? a.eff)[0];
  if (w) return w;
  if (own && own.price === undefined) return '';
  // подпись, повторяющая цену («за единицы чародейства», «за ячейку», цена хода), не ставится: цену показывают рамка и знаки запаса (вариант Б)
  const h = actHint(ctx, a);
  return COST_ONLY.has(h) || /^за /.test(h) ? '' : h;
}

/** Кнопка тратит штуку самой вещи (зелье, свиток, болт). @param {any} a */
export const spendsSelf = (a) => (a.pay || []).some((/** @type {any} */ p) => p.item !== undefined);

/**
 * @typedef {{kind: 'spell'|'act'|'atk'|'basic'|'feat'|'sum'|'item'|'ware'|'being'|'opt'|'sign'|'free', id: string, n: string, lvl: number, cost: string, gist: string,
 *   res: {id: string, r: any, price?: number, per?: string, from?: boolean} | null, pay?: ReturnType<typeof tilePay>, spent: boolean,
 *   flag?: string, auto?: boolean, q?: number, race?: string, more?: string[], conc?: boolean, also?: ReturnType<typeof tilePay>,
 *   ic?: string, glyph?: string, sign?: string, dmg?: string, att?: boolean, worn?: boolean, hid?: boolean, bad?: boolean, live?: 'hold'|'wait'|'act'|'', left?: string, mat?: string, way?: string, says?: boolean, from?: Tile['res']}} Tile
 *   live, left, mat, way — действует прямо сейчас: как, сколько ещё (слова вместо смысла), чей материал под стеклом и какой его вариант выбран;
 *   flag — метка на враге (foe-mark.js): слова, что она даёт; на плитке флажок
 *   also — траты, которых на этой плитке не видно (их место занял остаток зарядов вещи), но описание о них говорит;
 *   у плитки вещи (kind 'item'): ic — общий значок её вида (один на все мечи, один на все зелья), att — на вещь настроились,
 *   worn — надета или в руке, hid — находка ещё не изучена, bad — мешает герою (нет владения, проклята);
 *   glyph — знак существа (svg) на месте значка вида; sign — значок общего действия (lineIcon) там же
 */

/**
 * Что написано на плитке. Единственное место, где это решается.
 * head — плитка стоит под шапкой своего хозяина (карточка запаса, карточка вещи): то, что шапка уже показывает
 * (имя вещи, остаток запаса), на плитке не повторяется.
 * @param {any} ctx
 * @param {{kind: 'spell', rec: any, sp?: any, srcs?: any[], cost?: string} | {kind: 'act', act: any, cost?: string, head?: string} | {kind: 'feat', f: any} | {kind: 'book', rec: any} | {kind: 'item', it: any} | {kind: 'sum', s: any, a: any, basic?: boolean, gist?: string} | {kind: 'ware', rec: any} | {kind: 'being', c: any, own?: {ac?: number, hp?: number}} | {kind: 'opt', id: string, n: string, gist?: string}} x
 *   sum — атака, действие или общее действие призванного (раздел «Призванные»);
 *   в списках выбора (picks.js): ware — вещь из правил, being — существо, opt — вариант, у которого есть только имя и пара слов
 * @returns {Tile}
 */
export function tileOf(ctx, x) {
  const t = tileSay(ctx, x), live = x.kind === 'spell' ? liveNow(ctx, t.id) : x.kind === 'act' ? liveNow(ctx, t.id) || (x.act?.spell ? liveNow(ctx, x.act.spell) : '') || (insideNow(ctx, t.id) ? 'act' : '') : '';
  // вещь держит заклинание концентрацией: знак концентрации встаёт и на её плитку. from — чей знак ждёт слева: правая
  // шторка убирает запас с плитки в заголовок (t.res), а ждущий знак остаётся
  return live ? Object.assign(t, { live, mat: matId(ctx, x, t), way: wayNow(ctx, matId(ctx, x, t)), left: t.flag || t.says || t.id === VESSEL ? undefined : leftNow(ctx, matId(ctx, x, t)), from: t.res || (x.kind === 'act' && x.head ? tileSay(ctx, { ...x, head: undefined }).res : null) }, live === 'hold' ? { conc: true } : {}) : t;
}

/**
 * Действует ли это прямо сейчас: держится концентрацией, ждёт следующего броска, просто действует.
 * @param {any} ctx @param {string} id @returns {'' | 'hold' | 'wait' | 'act'}
 */
export function liveNow(ctx, id) {
  const st = ctx.hero?.state || {};
  if (st.conc?.id === id && st.conc.src !== 'other') return 'hold';
  const a = (st.act || []).find((/** @type {any} */ y) => y.id === id && y.src !== 'other');
  return !a ? '' : a.left === 'roll' ? 'wait' : 'act';
}

/** Чьё действие живёт на плитке: само умение, то, что оно дало и чему своей плитки нет (рассказанная история), или заклинание, которое оно накладывает.
 * @param {any} ctx @param {any} x @param {Tile} t */
const matId = (ctx, x, t) => insideNow(ctx, t.id) || (x.act?.spell && !liveNow(ctx, t.id) && liveNow(ctx, x.act.spell) ? x.act.spell
  : (ctx.rules?.acts?.get?.(t.id)?.a.eff?.acts || []).find((/** @type {any} */ y) => y.eff?.with === t.id && liveNow(ctx, y.id))?.id || t.id);
/** Какой вариант выбран у того, что действует (стихия тесака). @param {any} ctx @param {string} id @returns {string | undefined} */
const wayNow = (ctx, id) => { const o = (ctx.hero.state?.act || []).find((/** @type {any} */ y) => y.id === id && y.src !== 'other')?.opts; return o?.way ?? o?.type ?? kinOf(ctx.hero, id); };
/** Сколько ещё действует, словами плитки; у метки, сосуда гения и своих окон (own.js) своё слово важнее. @param {any} ctx @param {string} id */
const leftNow = (ctx, id) => leftSay((ctx.hero.state?.act || []).find((/** @type {any} */ y) => y.id === id && y.src !== 'other')?.left, !!ctx.hero.state?.turn);

/** @param {any} ctx @param {Parameters<typeof tileOf>[1]} x @returns {Tile} */
function tileSay(ctx, x) {
  const t = tileWhat(ctx, x);
  // силы псионики и приёмы стихий (power.js), безделушки души (souls.js), астральное тело (astral.js): своя подпись и цена
  const own = x.kind === 'act' ? powerTile(ctx, x.act) || soulTile(ctx, x.act) || astralTile(ctx, x.act) : null;
  if (own) Object.assign(t, own, { spent: own.spent || !costOpen(ctx, t.cost) });
  // вход в своё окно (own.js): окно читают и в чужой ход, поэтому плитка горит всегда
  const door = x.kind === 'act' ? ownTile(ctx, x.act) : null;
  if (door) return Object.assign(t, door, { says: !!door.gist });
  // заклинание есть только в хранящем предмете: подпись говорит, в какой вещи
  if (t.kind === 'spell' && x.kind === 'spell' && storeOnly(ctx, t.id)) Object.assign(t, { gist: [x.rec.dmg && t.gist, storeFrom(ctx)].filter(Boolean).join(' · '), more: [] });
  // подпись, которая повторяет имя («Волшебная рука» · «волшебная рука»), нового не говорит (вариант Б)
  if (t.gist && plain(t.gist) === plain(t.n)) t.gist = '';
  // метка уже стоит: плитка говорит, на ком она, а не сколько стоит наложить заново
  const m = t.kind === 'spell' || t.kind === 'act' ? markOf(ctx, t.id) : null;
  if (m) Object.assign(t, { gist: markWho(ctx, m), spent: false, res: null, race: undefined, pay: [], flag: 'метка стоит' });
  return t;
}

/** Слово для сравнения: без регистра, ё = е. @param {string} w */
const plain = (w) => String(w || '').toLowerCase().replace(/ё/g, 'е').trim();

/**
 * Подпись дела призванного: у атаки попадание и урон (их бросают сразу), у действия — урон со сложностью, лечение,
 * временные хиты; ждёт перезарядки или кончилось — сказано это. @param {any} a строка sheet.sum[].attacks или .acts
 */
export function sumGist(a) {
  const k = (/** @type {any} */ d) => String(d).replace(/d/g, 'к').replace(/\s*\+\s*/g, ' + ');
  if (a.recharge && !a.recharge.ready) return `ждёт ${a.recharge.at}–6 на к6`;
  if (a.left !== undefined && a.left <= 0) return a.legend ? 'вернётся в его ход' : 'кончилось до отдыха';
  const dmg = (a.dmg || []).map((/** @type {any} */ d) => `${k(d.d)}${dmgWord(d.t) ? ` ${dmgWord(d.t)}` : ''}`).join(' + ');
  if (a.with !== undefined) return [a.hit === null || a.hit === undefined ? '' : signed(a.hit), dmg].filter(Boolean).join(' · ');
  return [dmg, a.heal ? `лечит ${k(a.heal)}` : '', a.thp ? `${k(a.thp)} врем. хитов` : '', a.save ? `Сл ${a.save.dc}` : '',
    a.left !== undefined ? `осталось ${a.left}` : ''].filter(Boolean).join(' · ') || (a.cost === 'auto' ? 'срабатывает само' : '');
}

/** @param {any} ctx @param {Parameters<typeof tileOf>[1]} x @returns {Tile} */
function tileWhat(ctx, x) {
  if (x.kind === 'item') {
    // сама вещь («Предметы» и «Экипировка»): значок её вида, имя и сколько штук, под именем — что она даёт
    // или где она сейчас (itemGist), справа заряды и знак настройки. Одна вещь — одна плитка в сумке и на герое
    const it = x.it;
    const ch = !it.hid ? ctx.sheet.charges?.[it.uid] : undefined;
    return {
      kind: 'item', id: it.uid, n: itemTitle(ctx, it), lvl: 0, cost: '', gist: itemGist(ctx, it),
      res: ch?.max ? { id: 'item-charges', r: ch } : null, pay: [], spent: false,
      q: (it.n ?? 1) > 1 ? it.n : undefined, ic: iconOf(it, recOf(ctx, it)), att: !!it.att, worn: it.eq !== undefined, hid: !!it.hid, bad: !!itemBad(ctx, it),
    };
  }
  if (x.kind === 'ware') {
    // вещь из правил, ещё не героя («Добавить вещь»): тот же значок вида, под именем что она даёт, цена последней
    const r = x.rec;
    return { kind: 'ware', id: r.id, n: r.n, lvl: 0, cost: '', gist: [recGist(r), costWords(r.cost)].filter(Boolean).join(' · '), res: null, pay: [], spent: false, ic: iconOf({}, r) };
  }
  if (x.kind === 'being') {
    const c = x.c;
    // хиты, КД и чем двигается: по этому облик и спутника выбирают (полёт и плавание впереди: они решают)
    const move = Object.keys(MOVE_WORDS).filter((k) => c.speed?.[k] > 0).map((k) => `${MOVE_WORDS[k]} ${c.speed[k]}`);
    // числа для этого героя, если их посчитали; формулу из книги («13 + pb») на плитку не пишем
    const hp = x.own?.hp || c.hpAvg, ac = x.own?.ac || (typeof c.ac === 'number' ? c.ac : 0);
    return { kind: 'being', id: c.id, n: c.n, lvl: 0, cost: '',
      gist: [hp ? num(hp) + ' ' + plural(hp, 'хит', 'хита', 'хитов') : '', ac ? `КД ${ac}` : '', ...move].filter(Boolean).join(' · '),
      res: null, pay: [], spent: false, glyph: beingGlyph(c.id, c.type) };
  }
  if (x.kind === 'opt') return { kind: 'opt', id: x.id, n: x.n, lvl: 0, cost: '', gist: x.gist || '', res: null, spent: false };
  if (x.kind === 'feat') return { kind: 'feat', id: x.f.id, n: x.f.n, lvl: 0, cost: '', gist: '', res: null, spent: false };
  if (x.kind === 'sum') {
    const cost = x.a.cost ?? 'action';
    return { kind: 'sum', id: x.a.with ?? x.a.id, n: x.a.n, lvl: 0, cost: cost === 'auto' ? '' : cost, gist: x.gist ?? (x.basic ? '' : sumGist(x.a)), res: null,
      spent: !sumFree(x.s, x.a, { fight: !!ctx.hero.state?.turn, basic: x.basic }) };
  }
  if (x.kind === 'book') {
    // заклинание из книги, сейчас не подготовлено (правая шторка): та же плитка заклинания — круг, имя, смысл, —
    // но наложить его нельзя, поэтому ни цены хода, ни ячейки на ней нет и она погашена; ритуал проводится прямо из книги — горит,
    // пока не идёт бой
    const rec = x.rec;
    const f = spellFacts(rec, undefined, ctx.sheet);
    return { kind: 'spell', id: rec.id, n: rec.n, lvl: rec.lvl || 0, cost: '', gist: spellGist(ctx, rec) || (rec.dur === 'inst' ? f.range : f.dur) || '',
      res: null, pay: [], spent: !castWays(ctx.sheet, ctx.rules, rec.id).some((w) => w.ok && (w.quick || !ctx.hero?.state?.turn)), conc: !!rec.conc, more: [rec.conc ? 'концентрация' : '', rec.ritual ? 'ритуал' : ''].filter(Boolean) };
  }
  if (x.kind === 'spell') {
    const rec = x.rec;
    // только ритуалом (черта «Ритуальный заклинатель», тотемный воин): действие хода не тратится, монеты цены нет
    const ways = rec.ritual ? castWays(ctx.sheet, ctx.rules, rec.id) : [];
    const cost = ways.length && ways.every((w) => w.via === 'ritual') ? '' : costNow(ctx.sheet, x.cost ?? spellTime(ctx.sheet, rec) ?? '');
    const far = ctx.sheet.attacks?.find((/** @type {any} */ a) => a.with === rec.id)?.far;
    const f = spellFacts(rec, far, ctx.sheet);
    const srcs = x.srcs?.length ? x.srcs : (ctx.sheet.spells || []).filter((/** @type {any} */ y) => y.id === rec.id);
    const free = spellFreeRes(ctx, rec.id);
    // бесплатный раз от расы — знаком расы (Алексей 2026-12-13, вариант А): горит — можно, выгравирован — потрачен
    const race = free && srcs.some((/** @type {any} */ y) => y.res === free.id && y.from === 'race') ? ctx.hero.build?.race || 'human' : '';
    return {
      kind: 'spell', id: rec.id, n: rec.n, lvl: rec.lvl || 0, cost,
      // смысл одной строкой (урон, лечение, перемещение…); остальное — в описании
      gist: spellGist(ctx, rec, undefined, rowOf(ctx, rec, x.sp)) || (rec.dur === 'inst' ? f.range : f.dur) || '',
      // бесплатный раз до отдыха (раса, черта) — запасом у имени; ячейку показывает круг (римская цифра)
      res: free, race,
      // ячейкой — тот же знак ячейки, что у умений (payMarks): горит — есть ячейка этого круга, тускло — нет
      pay: spellPay(ctx, rec, x.sp?.cls),
      spent: !costOpen(ctx, cost) || !!spellLack(ctx, rec, x.sp),
      // концентрация и ритуал — новое знание о заклинании, ставятся после смысла
      conc: !!rec.conc,
      more: [rec.conc ? 'концентрация' : '', rec.ritual ? 'ритуал' : ''].filter(Boolean),
    };
  }
  const a = x.act;
  // одна плитка общего запаса (core/places.js actGroup): имя, сколько способов, сколько осталось
  if (a.one) {
    const g = a.one, r = ctx.sheet.res[g.id];
    const what = g.id === 'lay-on-hands' ? 'лечение или яд' : `на выбор из ${g.ways.length}`;
    return { kind: 'act', id: g.id, n: g.n, lvl: 0, cost: a.cost || '', gist: r.left ? what : spentWords(r), res: { id: g.id, r }, pay: [],
      spent: !r.left || !g.ways.some((/** @type {any} */ y) => costOpen(ctx, y.cost)) };
  }
  const cost = x.cost ?? a.cost ?? '';
  const head = x.head || '';
  let res = tileRes(ctx, a);
  // запас без ограничения (Ярость на 20 уровне): считать нечего, и «вернётся после отдыха» было бы неправдой (ПВ-7)
  if (res?.r.free) res = null;
  // бесплатный раз потрачен, но можно заплатить другим (кость псионики, ци): умение не кончилось
  const alt = !a.item && altOpen(ctx.sheet, ctx.rules.acts.get(a.id)?.a, a.src?.cls);
  const out = (!alt && !!res && res.price === undefined && !res.r.left) || (!!res && res.price !== undefined && res.r.left < res.price)
    || (itemCast(a) && !spellReady(ctx, a));
  // остаток запаса уже в шапке карточки запаса — на плитке только цена
  if (res && res.price === undefined && res.id === head) res = null;
  const auto = isAuto(ctx, a);
  let pay = tilePay(ctx, a);
  /** @type {Tile} */
  const t = { kind: /** @type {const} */ ('act'), id: a.id, n: actN(a), lvl: 0, cost: auto ? '' : cost, gist: auto ? SRC_WORDS[a.src?.kind] || '' : ofCls(a, actGist(ctx, a)), res, pay,
    spent: out || pay.some((p) => p.off) || (!auto && !costOpen(ctx, cost) && !swapOpen(ctx, a, cost) && !joinOpen(ctx, a, cost)), auto };
  // сосуд гения: внутри он говорит об этом, и нажатие ведёт к выходу, а не к потраченному входу
  if (a.id === VESSEL) {
    const inside = (ctx.hero.state?.act || []).some((/** @type {any} */ y) => y.id === VESSEL);
    if (inside) Object.assign(t, { gist: 'вы внутри', spent: false });
    else if (!out) t.gist = 'укрыться внутри';
  }
  // кнопка вещи: на плитке имя вещи (сколько штук — рядом), что делает кнопка — подписью
  // (Алексей 2026-12-19: «Сапоги скорости» → «щёлкнуть каблуками»); под шапкой самой вещи — имя кнопки
  const uid = a.src?.kind === 'item' && !a.spell ? a.item || a.src.uid : '';
  if (uid) {
    const it = (ctx.hero.bag?.items || []).find((/** @type {any} */ y) => y.uid === uid);
    const itemN = it ? nameOf(ctx, it) : a.src.n || '';
    if (it && spendsSelf(a)) t.q = it.n ?? 1;
    const ch = ctx.sheet.charges?.[uid];
    // заряды вещи: сколько осталось (как в шапке вещи); цену зарядами тогда не дублируем
    // (цена зарядами остаётся в also: плитка её не рисует, а описание говорит и остаток, и цену — tileMarks)
    if (!t.res && ch?.max && head !== uid) { t.res = { id: 'item-charges', r: ch }; t.pay = pay.filter((p) => p.kind !== 'charge'); t.also = pay.filter((p) => p.kind === 'charge'); }
    if (head === uid) { t.n = a.n || itemN; t.q = undefined; }
    else if (itemN && !itemVerb(a)) {
      const verb = plain(a.n) === plain(itemN) ? '' : (a.n || '').toLowerCase();
      t.n = itemN;
      t.gist = [verb, t.gist && plain(t.gist) !== plain(a.n) ? t.gist : ''].filter(Boolean).join(' · ');
    }
  }
  return t;
}

/**
 * Знак бесплатного раза от расы: горит — раз ещё есть, выгравирован — потрачен. Один на плитку, строку знаков
 * в описании и кнопку «Использовать».
 * @param {string} race @param {boolean} on
 */
export function raceSign(race, on) {
  const m = el('i', 'tk-mk tk-mk-race' + (on ? ' is-on' : ''));
  m.innerHTML = raceGlyph(race || '');
  m.title = on ? 'Бесплатный раз от расы' : 'Бесплатный раз потрачен';
  return m;
}
/** @param {Tile} t */
const raceMark = (t) => raceSign(t.race || '', !!t.res && t.res.r.left > 0);

/**
 * Раз в день, но ЯЧЕЙКОЙ договора («Вор пяти судеб»: «один раз, используя ячейку колдуна»): запас считает разы, а
 * ячейка уходит тоже (ОЩ-117). @param {any} sheet @param {string} id заклинание @param {string|undefined} res ключ запаса
 */
export const usesPact = (sheet, id, res) => !!res && (sheet.spells || []).some((/** @type {any} */ s) => s.id === id && s.res === res && s.pact);

/** Чем платится заклинание, у которого свой запас раз. @param {any} r @param {string} times «раз в день от расы» @param {boolean} pact */
export function resWords(r, times, pact) {
  if (r.left <= 0) return pact ? `${times[0].toUpperCase()}${times.slice(1)} уже потрачен.` : `Ячейка заклинаний не тратится, но ${times} уже потрачен.`;
  return pact ? `Тратится ячейка договора, и это можно только ${times}: ${leftOf(r.left, r.max)}.` : `Ячейка заклинаний не тратится, тратится ${times}: ${leftOf(r.left, r.max)}.`;
}

/** Правило, которое объясняет запас целиком («Читать целиком» в подсказке знака). @type {Record<string, string>} */
const RES_RULE = { sorc: 'rule:sorc', hd: 'rule:hd', charge: 'rule:charges', insp: 'rule:insp' };

/**
 * @typedef {{k: 'mark'|'race'|'left'|'price'|'slot'|'pact'|'charge'|'hd', mark: () => HTMLElement|null, say: string, title: string, text: string, more?: string}} TileMark
 * k — какой знак; mark — собрать его самого, как на плитке; say — что он значит, коротко; title и text — подсказка
 * по нажатию; more — что открыть по «Читать целиком» (ссылка справки: правило или источник запаса).
 */

/**
 * ЗНАКИ ПЛИТКИ СЛОВАМИ (Алексей 2026-12-23: «если на плитке есть какой-нибудь значок… то в описании должно быть
 * тоже упоминание этого значка с разъяснением, что этот значок означает, как… с той же концентрацией. И так везде»).
 * Единственное место, где сказано, что значит каждый знак запаса и траты: описание ставит их строкой под названием
 * (engine/ui/cards.js dressMarks) — тот же знак, рядом слова, по нажатию подсказка.
 * Круг, цена хода и концентрация стоят строкой выше (шапка описания, marks.js).
 * Новый знак на плитке (tileEl) обязан появиться и здесь: проверка tests/ui/tile-marks.test.js сверяет плитку с описанием.
 * @param {any} ctx @param {Tile} t
 * @returns {TileMark[]}
 */
export function tileMarks(ctx, t) {
  /** @type {TileMark[]} */
  const out = t.flag ? [flagMark(t.flag)] : [];
  const r = t.res?.r;
  let free = false;
  if (t.res && r) {
    const back = backWords(r);
    const ref = r.src ? srcRef(ctx, r.src) : undefined;
    const src = ref && hasDesc(ctx, ref) ? ref : undefined;
    const kind = resKind(t.res.id);
    const rule = RES_RULE[kind] || (t.res.id === 'ki' ? 'rule:ki' : undefined);
    const name = r.n || r.src?.n || '';
    /** Остаток знаками, как на плитке; число при знаке («5/5») здесь не нужно: его говорят слова рядом. */
    const left = () => { const m = resPipsEl(/** @type {any} */ (t.res).id, r, 4); m.querySelector('b')?.remove(); return m; };
    const price = /** @type {number} */ (t.res.price);
    const lead = name && plain(name) !== plain(t.n) ? `${name}: ` : '';
    if (t.kind === 'spell') {
      // бесплатный раз заклинания (раса, черта, умение): ячейка не тратится; от расы — знаком расы
      free = true;
      const own = isStoreRes(r), times = own ? 'раз из вещи' : timesWords(r);
      out.push({
        k: t.race ? 'race' : 'left', mark: t.race ? () => raceMark(t) : left,
        say: own ? `из вещи: ${storeFrom(ctx)}, ${r.left} из ${r.max}` : r.left > 0 ? usesPact(ctx.sheet, t.id, t.res.id) ? `ячейкой договора: ${times}` : `без ячейки: ${times}` : `${times} потрачен`,
        title: r.src?.n || (t.race ? 'Знак расы' : 'Раз без ячейки'),
        text: [resWords(r, times, usesPact(ctx.sheet, t.id, t.res.id)),
          back, 'Знак горит, пока раз есть, и гаснет, когда потрачен.'].filter(Boolean).join(' '),
        more: src,
      });
    } else if (t.res.price === undefined) {
      // свой запас умения или вещи: сколько осталось
      const charge = kind === 'charge';
      out.push({
        k: 'left', mark: left,
        say: r.left > 0 ? `${charge ? 'заряды: ' : lead}${leftOf(r.left, r.max)}` : (charge ? 'заряды кончились' : `${lead}${spentWords(r)}`),
        title: charge ? 'Заряды вещи' : name || t.n,
        text: [charge ? `Заряды этой вещи: ${leftOf(r.left, r.max)}.` : `Запас этого умения: ${leftOf(r.left, r.max)}.`,
          // больше трёх знаков на плитку не входит: там один знак и число
          r.max > 3 ? 'На плитке один знак и число рядом: столько осталось.' : 'Знак горит: запас есть. Погас: потрачен.', back].filter(Boolean).join(' '),
        more: rule || src,
      });
    } else {
      // цена в общем запасе (ци, единицы чародейства): столько знаков, сколько уйдёт
      const id = t.res.id, per = t.res.per;
      // больше шести знаков плитка не рисует (costPips): тогда и объяснять нечего
      if (per || (price >= 1 && price <= 6)) out.push({
        k: 'price', mark: () => costPips(kind, price, per, id, r.src),
        say: `${t.res.per ? `цена: 1 ${t.res.per}` : `цена: ${t.res.from ? 'от ' : ''}${t.res.price}`}${name ? ` из запаса «${name}»` : ''}`,
        title: name || 'Цена из запаса',
        text: [per ? `Одно применение стоит по одному знаку ${per} заклинания.` : `Одно применение стоит ${t.res.from ? 'не меньше ' : ''}${price} из этого запаса: столько знаков и нарисовано.`,
          `В запасе сейчас: ${leftOf(r.left, r.max)}.`, back].filter(Boolean).join(' '),
        more: rule || src,
      });
    }
  }
  for (const p of [...(t.pay || []), ...(t.also || [])]) {
    const mark = () => payMarks([p])[0] || null;
    if (p.kind === 'pact') {
      // ячейка договора: круг у неё всегда свой, и возвращает её любой отдых
      const P = ctx.sheet.pact || {}, other = (ctx.sheet.slots || []).some((/** @type {any} */ x) => x.max > 0);
      out.push({
        k: 'pact', mark,
        say: p.off ? (other ? 'подходящих ячеек не осталось' : 'ячеек договора не осталось') : `${free ? 'или ячейку' : 'тратит ячейку'} договора${P.lvl ? ` ${roman(P.lvl)} круга` : ''}`,
        title: 'Ячейка договора',
        text: p.off ? `Квадратик погас: ${other ? 'подходящих ячеек' : 'ячеек договора'} не осталось. Ячейки договора возвращает и короткий отдых.`
          : `Квадратик с прорезью горит: ячейка договора есть${free ? ', ею можно наложить и после того, как свой раз потрачен' : ''}. Она потратится, когда вы нажмёте «Использовать»${other ? ', или выберите над кнопкой обычную ячейку' : ''}.`,
        more: 'rule:pact',
      });
    } else if (p.kind === 'slot') {
      const lvl = t.lvl ? ` ${roman(t.lvl)} круга${t.lvl < 9 ? ' или выше' : ''}` : ' заклинаний';
      out.push({
        k: 'slot', mark,
        say: p.off ? (t.lvl ? `ячеек ${roman(t.lvl)} круга${t.lvl < 9 ? ' и выше' : ''} не осталось` : 'ячеек не осталось') : `${free ? 'или ячейку' : 'тратит ячейку'}${lvl}`,
        title: 'Ячейка заклинаний',
        text: p.off ? 'Квадратик погас: подходящих ячеек не осталось. Ячейки возвращает отдых.'
          : `Квадратик горит: подходящая ячейка есть${free ? ', ею можно наложить и после того, как свой раз потрачен' : ''}. Она потратится, когда вы нажмёте «Использовать».`,
        more: 'rule:slots',
      });
    } else if (p.kind === 'charge') {
      out.push({
        k: 'charge', mark,
        say: p.off ? 'зарядов не хватает' : `тратит ${p.n > 1 ? `${p.n} ${plural(p.n, 'заряд', 'заряда', 'зарядов')}` : 'заряд'} вещи`,
        title: 'Заряды вещи',
        text: p.off ? 'Знак погас: зарядов вещи не хватает. Когда они вернутся, сказано в описании вещи.' : 'Столько зарядов вещи уйдёт за один раз. Сколько осталось, видно у самой вещи.',
        more: 'rule:charges',
      });
    } else {
      out.push({
        k: 'hd', mark,
        say: `тратит ${p.n > 1 ? `${p.n} ${plural(p.n, 'кость', 'кости', 'костей')}` : 'кость'} хитов`,
        title: 'Кости хитов',
        text: 'Столько костей хитов уйдёт за один раз. Кости хитов возвращает долгий отдых.',
        more: 'rule:hd',
      });
    }
  }
  return out;
}

/**
 * Знаки плитки заклинания или умения словами — сразу из того же, из чего собирается плитка.
 * @param {any} ctx @param {Parameters<typeof tileOf>[1]} x
 */
export const marksOf = (ctx, x) => tileMarks(ctx, tileOf(ctx, x));

/**
 * Знак «на вещь настроились»: ромб (тот же, что в ряду «Настройка»). На плитке вещи стоит на месте знаков трат.
 * @param {boolean} [on] горит (настроено) или пустой (место свободно)
 */
export function attSign(on = true) {
  const w = el('span', 'rs-cost tk-att');
  w.dataset.pay = 'att';
  const m = el('i', 'tk-mk tk-mk-att' + (on ? ' is-on' : ''));
  m.title = on ? 'Настроено' : 'Свободно';
  m.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.6 14.4 8 8 14.4 1.6 8Z" fill="currentColor"/></svg>';
  w.append(m);
  return w;
}

/**
 * Места знаков ресурса (Алексей 2026-12-23): первый ровно по центру правого края, второй над ним, третий под ним.
 * Больше трёх по высоте плитки не входит: один знак по центру и число под ним. Сами знаки не меняются, им даётся место.
 * @param {HTMLElement} res @param {Tile} t
 */
function placeMarks(res, t) {
  const marks = /** @type {HTMLElement[]} */ ([...res.querySelectorAll('.pip, .tk-mk')]);
  const own = t.res && t.res.price === undefined ? t.res.r.left : null;
  const mine = marks.filter((m) => !m.closest('[data-pay]'));
  const many = !!res.querySelector('b') || marks.length > 3;
  const show = many ? [mine[0] || marks[0], ...marks.filter((m) => m.closest('[data-pay]') && m !== marks[0]).slice(0, 1)] : marks;
  for (const m of marks) m.dataset.at = show.includes(m) ? String(show.indexOf(m)) : 'no';
  if (many) res.append(el('u', 'ft-res-n', String(mine.length ? own ?? mine.length : marks.length)));
}

/**
 * Плитка на экране. Единственное место, где она собирается.
 * @param {Tile} t
 * @param {(e: Event) => void} onTap
 * @param {{cls?: string, state?: string, note?: string, lit?: boolean}} [o] cls — класс окна (размер, место);
 *   state — слова состояния ВМЕСТО подписи («включено · отменить»); note — добавка окна ПОСЛЕ подписи («ячейкой III»);
 *   lit — не гасить (окно, где плитку читают, а не нажимают сейчас)
 */
export function tileEl(t, onTap, o = {}) {
  const b = btn('ft-card' + (o.cls ? ' ' + o.cls : ''), onTap);
  b.dataset.tile = t.kind;
  b.dataset[t.kind] = t.id;
  if (t.mat || t.kind === 'spell' || t.kind === 'act') b.dataset.mat = t.mat || t.id;
  const n = el('span', 'ft-card-n');
  // знак цены хода внутри кнопки красит рамку её цветом (res.css)
  const sign = costSign(t.cost);
  if (sign) n.append(sign);
  if (t.lvl) n.append(el('i', 'tk-lvl', roman(t.lvl)));
  const nm = el('span', 'ft-card-nm', t.n);
  if (t.q !== undefined) nm.append(el('span', 'tk-q', ` · ${t.q}`));
  // вещь: общий значок вида стоит в левой колонке, на месте круга заклинания
  if (t.ic) { n.append(withArt(el('i', 'ft-kind bg-ic it-' + t.ic), 'it-' + t.ic)); b.classList.add('has-ic'); }
  if (t.glyph) { const g = el('i', 'ft-kind tk-being'); g.innerHTML = t.glyph; n.append(g); }
  if (t.sign) { const g = el('i', 'ft-kind tk-sign'); g.append(lineIcon(t.sign, 'ft-bact-ic')); n.append(g); }
  // вид урона: его знак и цвет, те же, что в описаниях
  if (t.dmg) { const g = el('i', 'ft-kind tk-dmg'); g.append(dmgSign(t.dmg)); n.append(g); b.style.setProperty('--dm', `var(--mk-${t.dmg})`); b.classList.add('is-dmg'); }
  n.append(nm);
  if (t.auto) b.classList.add('is-auto');
  // концентрация — знаком под кругом (на «Бое»; в других окнах пока словом в подписи, знак там скрыт)
  // держится прямо сейчас — кольца дышат, как у «Держу» (Алексей 2026-12-25)
  if (t.conc) { const c = el('i', 'ft-conc' + (t.live === 'hold' ? ' is-live' : '')); c.title = 'Концентрация'; const g = concSign(); if (t.live === 'hold') [...g.children].forEach((x, i) => x.setAttribute('class', `r${i + 1}`)); c.append(g); n.insertBefore(c, nm); b.classList.add('has-conc'); if (!t.lvl) b.classList.add('conc-solo'); }
  // включено и ждёт броска или действует: потраченный знак стоит слева и дышит, пока оно не кончится
  const waits = t.live && t.live !== 'hold' && t.from && !t.lvl && !t.ic && !t.conc && !t.race ? costPips(resKind(t.from.id), 1, '', t.from.id, t.from.r?.src)?.firstElementChild : null;
  if (waits) { const c = el('i', `ft-wait is-${t.live}`); c.append(waits); n.insertBefore(c, nm); }
  if (t.live && t.live !== 'hold') b.classList.add('is-acting');
  // место ресурса: на «Бое» справа по центру (placeMarks), в других окнах — подряд за именем (.ft-res — display: contents)
  const res = el('span', 'ft-res');
  if (t.res && t.race) {
    res.append(raceMark(t));
  } else if (t.res) {
    // рядом с именем больше четырёх знаков не помещается (Ярость 5 у варвара 14 уровня) — числом
    const cp = t.res.price === undefined ? resPipsEl(t.res.id, t.res.r, 4) : costPips(resKind(t.res.id), t.res.price, t.res.per, t.res.id, t.res.r?.src);
    if (cp) res.append(cp);
  }
  res.append(...payMarks(t.pay || []));
  if (t.flag) { const w = el('span', 'rs-cost'); w.dataset.pay = 'mark'; w.append(flagSign()); res.append(w); }
  // на вещь настроились: ромб настройки тем же местом, что знаки трат (тот же ромб, что в ряду «Настройка» на «Экипировке»)
  if (t.att) res.append(attSign());
  if (res.childNodes.length) { placeMarks(res, t); n.append(res); b.classList.add('has-res'); }
  if (t.lvl || t.conc || t.ic || t.glyph || t.sign || t.dmg || waits) b.classList.add('has-lvl');
  if (t.worn) b.classList.add('is-worn');
  if (t.hid) b.classList.add('is-hid');
  if (t.bad) b.classList.add('is-bad');
  // одинаковые слова не повторяются («концентрация» уже в смысле призыва)
  // действует: вместо смысла плитка говорит, сколько ещё (смысл остаётся в описании)
  const words = t.left && (!o.state || o.state === 'действует') ? t.left : o.state ?? [...new Set([t.gist, ...(t.more || []), o.note].filter(Boolean).flatMap((w) => String(w).split(' · ')))].join(' · ');
  const h = el('span', 'ft-card-h' + (words ? '' : ' is-gone'), words);
  // слово «концентрация» в подписи не нужно там, где есть её знак: подпись без него берёт раскладка «Боя» (place.js)
  if (t.conc && !t.left) h.dataset.short = words.split(' · ').filter((w) => w !== 'концентрация').join(' · ');
  if (!t.left) markHead(h);
  b.append(n, h);
  if (t.spent && !o.lit) b.classList.add('is-spent');
  // материал умения под матовым стеклом, пока оно действует (live/glass.js)
  if (t.live) { b.classList.add('is-lv'); pane(b, t.mat || t.id, t.way); }
  return b;
}

/** Умения, чья плитка говорит «действует», пока эффект идёт: у них есть своё окно «прекратить». */
const ON_STATE = ['rage', 'echo-avatar'];

/**
 * Плитка заклинания или умения сразу на экран.
 * @param {any} ctx @param {Parameters<typeof tileOf>[1]} x @param {(e: Event) => void} onTap @param {Parameters<typeof tileEl>[2]} [o]
 */
export const tile = (ctx, x, onTap, o) => tileEl(tileOf(ctx, x), onTap, x.kind === 'act' && ON_STATE.includes(x.act?.id) && ctx.hero.state?.act?.some((/** @type {any} */ e) => e.id === x.act.id) ? { ...o, state: 'действует', lit: true } : o);

/**
 * Плитка со значком: общее действие, чужой эффект, укрытие. Та же главная плитка, значок слева (выбор Алексея 2026-12-24,
 * «А. Как главная»). Обёртка нужна окнам: на ней висит, что это за дело (data-basic, data-onme) и польза оно или вред.
 * @param {string} ic имя значка lineIcon @param {string} n @param {() => void} onTap
 * @param {{sub?: string, cost?: string, spent?: boolean, live?: string}} [o] sub — слово под именем
 */
export function signTile(ic, n, onTap, o = {}) {
  const card = el('div', 'ft-bact k-act ft-new');
  card.append(tileEl({ kind: 'sign', id: ic, n, lvl: 0, cost: o.cost || '', gist: o.sub || '', res: null, spent: !!o.spent, sign: ic, live: o.live ? 'act' : '', mat: o.live }, onTap, { cls: 'ft-bact-h' }));
  return card;
}

/** Общее действие держится (уклонение, укрытие, подготовка): чем горит его плитка; '' — не горит. @param {any} ctx @param {string} id */
export const basicLive = (ctx, id) => (ctx.hero.state?.act?.some((/** @type {any} */ x) => x.src !== 'other' && x.id === id) ? id : '');

/** Знак действия, которое и есть проверка своей характеристики: книга Интеллекта, маски Харизмы. @type {Record<string, string>} */
const ACT_SIGN = { study: 'int', influence: 'cha' };

/**
 * Общее действие боя (Рывок, Уклонение, Помощь…): цвет рамки — цена хода.
 * @param {{id: string, n: string}} a @param {() => void} onTap
 * @param {{cost?: string, spent?: boolean, live?: string}} [o] cost: action, attack (вместо атаки), reaction, free; live — действует, под стеклом этот материал
 */
export function actTile(a, onTap, o = {}) {
  const cost = o.cost || 'action';
  const card = signTile(ACT_SIGN[a.id] || `act-${a.id}`, a.n, onTap, { cost: cost === 'attack' ? 'action' : cost === 'free' ? '' : cost, spent: o.spent, live: o.live });
  card.dataset.basic = a.id;
  card.dataset.cost = cost;
  return card;
}

/** Все варианты выбора — виды урона: такой список показывают плитками вида, а не словами. @param {any[]} ids */
export const allDmg = (ids) => ids.length > 0 && ids.every((id) => typeof id === 'string' && Object.hasOwn(DAMAGE, id));

/** Вид урона, который выбирают или уже выбрали: главная плитка с его знаком и цветом. @param {string} type @param {() => void} onTap */
export const dmgTile = (type, onTap, gist = '') => tileEl({ kind: 'opt', id: type, n: DAMAGE[/** @type {keyof typeof DAMAGE} */ (type)] || type, lvl: 0, cost: '', gist, res: null, spent: false, dmg: type }, onTap);

/**
 * Свободное место: та же плитка пунктиром. Сверху — чего нет, под ним — что сделать. Нажимать нечего — onTap пуст.
 * Одна на всё приложение: рука, полка сумки, место на «Бое», место выбора нового уровня.
 * @param {string} n @param {string} what @param {(() => void) | null} [onTap] @param {string} [cls]
 */
export function freeTile(n, what, onTap, cls) {
  const b = tileEl({ kind: 'free', id: '', n, lvl: 0, cost: '', gist: what, res: null, spent: false }, onTap || (() => {}), { cls: 'is-free' + (cls ? ' ' + cls : '') });
  if (!onTap) b.disabled = true;
  return b;
}

/**
 * Один из немногих путей («Уже есть» или «Купить», «Своя вещь» или «Неизученная»): обычная плитка, нажали — выбрано.
 * @param {string} n @param {string} what что будет @param {() => void} onTap @param {string} [cls]
 */
export const wayTile = (n, what, onTap, cls) => tileEl({ kind: 'opt', id: '', n, lvl: 0, cost: '', gist: what, res: null, spent: false }, onTap, { cls });
