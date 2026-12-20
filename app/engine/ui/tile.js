// Одна плитка заклинания или умения на всё приложение (Алексей 2026-12-20: «плитка создана один раз и так
// отображается везде: на „Бое“, в левой шторке, в правой, в лотке»).
// Что на плитке (имя, круг, короткая подпись, запас знаками, цена хода рамкой, погасла или нет), решает ОДНО место:
// tileOf(). Как она выглядит, решает ОДНО место: tileEl(). Окно только говорит, что показать и что делать по нажатию.
// Окну разрешено добавить своё СОСТОЯНИЕ («включено · отменить», «применено») — но не менять содержание.
// Проверка tests/ui/one-tile.test.js падает, если окно собирает плитку само.
// Здесь же общие слова и признаки плитки, которые раньше жили внутри «Боя» (fight.js): цена хода, короткая подпись,
// «есть ли чем наложить».

import { DAMAGE, CONDITIONS, CREATURE_TYPES } from '../format/dict.js';
import { SPELL_GIST } from '../../texts/ru/spells/gist.js';
import { evaluate } from '../format/formula.js';
import { tierOf } from '../core/derive.js';
import { castWays } from '../core/gather.js';
import { roman, spellFacts } from './words.js';
import { el, btn } from './tabs/parts.js';
import { dice } from './tabs/bag.js';
import { spellCost, spellReady } from './tabs/charges.js';
import { resKind, costPips, resPipsEl } from './res.js';
import { markHead } from './marks.js';
import { effWords } from './side.js';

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
  return true;
}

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
  if (castWays(s, ctx.rules, rec.id).some((w) => w.ok && !(w.via === 'ritual' && inFight))) return null;
  if (mine.some((/** @type {any} */ x) => x.how === 'innate' && (!x.res || s.res?.[x.res]?.left > 0))) return null;
  const bySlot = mine.some((/** @type {any} */ x) => x.how !== 'innate' || x.slots);
  if (bySlot && ((s.slots || []).some((/** @type {any} */ y) => y.lvl >= rec.lvl && y.left > 0) || (s.pact?.left > 0 && s.pact.lvl >= rec.lvl))) return null;
  if (!bySlot) return { n: 'Бесплатный раз уже потрачен. Он вернётся после долгого отдыха на «Персонаже».', go: 'rest.long' };
  const top = Math.max(0, ...(s.slots || []).filter((/** @type {any} */ y) => y.max > 0).map((/** @type {any} */ y) => y.lvl), s.pact?.lvl || 0);
  const pts = s.res?.['sorcery-points'];
  const need = POINTS_FOR_SLOT[rec.lvl];
  const make = need && pts && pts.left >= need && (s.acts || []).some((/** @type {any} */ a) => a.id === 'points-to-slot');
  const back = s.pact?.max && !(s.slots || []).some((/** @type {any} */ y) => y.max > 0) ? 'после короткого или долгого отдыха' : 'после долгого отдыха';
  return {
    n: `Ячеек ${roman(rec.lvl)} круга${rec.lvl < top ? ' и выше' : ''} не осталось. `
      + (make ? `Сделайте ячейку из ${need} единиц чародейства бонусным действием или дождитесь отдыха: ячейки вернутся ${back}.` : `Ячейки вернутся ${back} на «Персонаже».`),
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
 * Смысл заклинания одной строкой для плитки «Боя» (Алексей 2026-12-14): урон — кости и вид; лечение; состояние;
 * призыв; перемещение; защита; иначе первая часть заметки. Длинное обрезает плитка многоточием.
 * @param {any} ctx @param {any} rec
 */
export function spellGist(ctx, rec) {
  const slot = rec.lvl || 0, lvl = ctx.sheet.lvl || 1;
  if (rec.dmg) {
    // урон записан строкой ('8d8' + rec.t) или списком частей [{d, t}] (заговоры: '(tier)d10')
    const list = Array.isArray(rec.dmg) ? rec.dmg : [{ d: rec.dmg, t: rec.t }];
    const p = list.map((/** @type {any} */ x) => { const d = gistDice(x.d, slot, lvl); return d ? `${d}${x.t && x.t !== 'roll' ? ' ' + dmgWord(x.t) : ' урона'}` : ''; }).filter(Boolean);
    if (p.length) return p.join(' + ');
  }
  if (rec.heal) { const d = gistDice(rec.heal, slot, lvl); return d ? `лечение ${d}` : 'лечение'; }
  const cond = [].concat(rec.cond || [])[0];
  if (cond) { const c = CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (cond.id || cond)]; if (c) return c.toLowerCase(); }
  if (rec.summon) return [whoComes(ctx, rec.summon) || 'призыв', rec.conc ? 'концентрация' : ''].filter(Boolean).join(' · ');
  const tags = rec.tags || [];
  if (tags.includes('teleport')) return 'перемещение';
  const mods = rec.eff?.mods || [];
  const ac = mods.find((/** @type {any} */ m) => m.k === 'ac');
  if (ac) return `защита: КД +${ac.v}`;
  if (mods.some((/** @type {any} */ m) => /^(atk|save)/.test(m.k))) return 'усиление бросков';
  // смысл из заметки — короткой подписью (Алексей 2026-12-19: «Короткая подпись»), полная заметка в шторке
  if (SPELL_GIST[rec.id]) return SPELL_GIST[rec.id];
  if (rec.note) return String(rec.note).split(/[;.]/)[0];
  return '';
}

/** Имя умения. @param {any} a */
export const actN = (a) => (itemVerb(a) ? a.src.n : a.n || a.src?.n || a.id);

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
  if (a.item && a.spell) {
    const ch = ctx.sheet.charges?.[a.item];
    return [a.src?.n, spellCost(ctx, a).replace(/ · осталось .*/, ''), ch ? `осталось ${ch.left}` : ''].filter(Boolean).join(' · ');
  }
  const r = a.res ? ctx.sheet.res?.[a.res] : null;
  if (r) return r.left ? '' : 'потрачено, вернётся после отдыха'; // сколько осталось — значками (resPipsEl)
  const pay = (a.pay || [])[0];
  if (pay?.res === 'sorcery-points') return 'за единицы чародейства';
  if (pay?.slot !== undefined) return 'за ячейку';
  return COST_WORDS[a.cost] || '';
}

/** Кто придёт, коротко: «дух зверя», «звери». @param {any} ctx @param {any} sum */
export function whoComes(ctx, sum) {
  const list = sum?.creature ? [].concat(sum.creature) : sum?.by ? sum.by.flatMap((/** @type {any} */ r) => [].concat(r.creature)) : [];
  if (list.length === 1) return (ctx.rules?.creatures?.get?.(list[0])?.n || '').toLowerCase();
  if (list.length > 1) return `на выбор из ${list.length}`;
  const types = sum?.from?.type ? [].concat(sum.from.type) : [];
  if (types.length) return types.map((t) => (CREATURE_TYPES[/** @type {keyof typeof CREATURE_TYPES} */ (t)] || '').toLowerCase()).join(', ') + ' на выбор';
  return '';
}

/** Слова про потраченный запас: одни на все окна. */
export const SPENT_WORDS = 'потрачено, вернётся после отдыха';

/**
 * Запас на плитке умения. Свой счётчик (тратит только это умение: «Ярость», очки удачи «Везунчика») — сколько осталось;
 * плата числом из общего запаса (единицы чародейства) — цена.
 * @param {any} ctx @param {any} a
 * @returns {{id: string, r: any, price?: number} | null}
 */
export function tileRes(ctx, a) {
  const res = ctx.sheet.res || {};
  if (a.res && res[a.res]) return { id: a.res, r: res[a.res] };
  const def = ctx.rules.acts?.get?.(a.id)?.a;
  for (const p of /** @type {any[]} */ (a.pay || def?.pay || [])) {
    if (!p?.res || !res[p.res]) continue;
    return typeof p.n === 'number' ? { id: p.res, r: res[p.res], price: p.n } : { id: p.res, r: res[p.res] };
  }
  return null;
}

/**
 * Короткая подпись умения — одна на все окна: что делает; если запас кончился — об этом.
 * @param {any} ctx @param {any} a
 */
export function actGist(ctx, a) {
  const def = ctx.rules.acts?.get?.(a.id)?.a;
  const verb = itemVerb(a);
  // вещь с кнопкой-глаголом: «выпить · лечение 2к4 + 2», «выпить · +к4 к спасброскам»
  if (verb) return [verb.toLowerCase(), a.heal ? `лечение ${dice(a.heal)}` : effWords(def?.eff ?? a.eff)[0] || ''].filter(Boolean).join(' · ');
  // призыв: кто придёт (если это не само имя умения)
  if (def?.summon) { const who = whoComes(ctx, def.summon); if (who && who !== String(a.n || '').toLowerCase()) return who; }
  const sp = a.spell ? ctx.rules.spells.get(a.spell) : null;
  const g = sp ? spellGist(ctx, sp) : '';
  if (g) return g;
  if (a.item && a.spell) return actHint(ctx, a);
  const own = tileRes(ctx, a);
  if (own && own.price === undefined && !own.r.left) return SPENT_WORDS;
  const w = effWords(def?.eff ?? a.eff)[0];
  if (w) return w;
  if (own && own.price === undefined) return COST_WORDS[a.cost] || '';
  return actHint(ctx, a);
}

/**
 * @typedef {{kind: 'spell'|'act'|'atk'|'basic', id: string, n: string, lvl: number, cost: string, gist: string,
 *   res: {id: string, r: any, price?: number} | null, spent: boolean}} Tile
 */

/**
 * Что написано на плитке. Единственное место, где это решается.
 * @param {any} ctx
 * @param {{kind: 'spell', rec: any, sp?: any, cost?: string} | {kind: 'act', act: any, cost?: string}} x
 * @returns {Tile}
 */
export function tileOf(ctx, x) {
  if (x.kind === 'spell') {
    const rec = x.rec;
    const cost = x.cost ?? rec.time ?? '';
    const far = ctx.sheet.attacks?.find((/** @type {any} */ a) => a.with === rec.id)?.far;
    const f = spellFacts(rec, far);
    return {
      kind: 'spell', id: rec.id, n: rec.n, lvl: rec.lvl || 0, cost,
      // смысл одной строкой (урон, лечение, перемещение…); остальное — в описании
      gist: spellGist(ctx, rec) || (rec.dur === 'inst' ? f.range : f.dur) || '',
      res: null,
      spent: !costOpen(ctx, cost) || !!spellLack(ctx, rec, x.sp),
    };
  }
  const a = x.act;
  const cost = x.cost ?? a.cost ?? '';
  const res = tileRes(ctx, a);
  const out = (!!res && res.price === undefined && !res.r.left) || (!!res && res.price !== undefined && res.r.left < res.price)
    || (!!a.item && !!a.spell && !spellReady(ctx, a));
  return { kind: 'act', id: a.id, n: actN(a), lvl: 0, cost, gist: actGist(ctx, a), res, spent: out || !costOpen(ctx, cost) };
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
  const n = el('span', 'ft-card-n');
  // знак цены хода внутри кнопки красит рамку её цветом (res.css)
  const sign = costSign(t.cost);
  if (sign) n.append(sign);
  if (t.lvl) n.append(el('i', 'tk-lvl', roman(t.lvl)));
  n.append(el('span', 'ft-card-nm', t.n));
  if (t.res) {
    const cp = t.res.price === undefined ? resPipsEl(t.res.id, t.res.r) : costPips(resKind(t.res.id), t.res.price, undefined, t.res.id, t.res.r?.src);
    if (cp) n.append(cp);
  }
  const words = o.state ?? [t.gist, o.note].filter(Boolean).join(' · ');
  const h = el('span', 'ft-card-h', words);
  markHead(h);
  b.append(n, h);
  if (t.spent && !o.lit) b.classList.add('is-spent');
  return b;
}

/**
 * Плитка заклинания или умения сразу на экран.
 * @param {any} ctx @param {Parameters<typeof tileOf>[1]} x @param {(e: Event) => void} onTap @param {Parameters<typeof tileEl>[2]} [o]
 */
export const tile = (ctx, x, onTap, o) => tileEl(tileOf(ctx, x), onTap, o);
