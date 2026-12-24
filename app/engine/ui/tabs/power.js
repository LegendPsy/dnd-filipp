// ПСИОНИКА И СТИХИИ на экране (показ одобрен Алексеем 2026-12-24):
//  — на «Бое» полоса с самими костями псионики; нажатие открывает окно «Псионика», где ВСЕ силы по мигу, в который они нужны;
//  — поле «Стихии»: выученные приёмы монаха, четыре места;
//  — карточка силы: коротко, что делает, сколько костей или ци останется, одна кнопка.
// Состав мест решает ядро (core/places.js), цену и слова — ui/power.js, списывает кость или ци команда use.
import { el, btn, useBtn, sayMarked } from './parts.js';
import { stepBtn, softBtn, moreBtn } from '../kit.js';
import { stepRow } from '../fields.js';
import { fromTo } from '../nums.js';
import { partHead } from '../heads.js';
import { tray, settle } from '../picks.js';
import { wholeWords } from '../place.js';
import { tile } from '../tile.js';
import { resLook, leftOf } from '../res.js';
import { actsOf } from '../drawer.js';
import { descSheet } from '../desc.js';
import { PSI_BACK } from '../../core/places.js';
import { psiPools, psiActs, psiOf, elementOf, elementNow } from '../power.js';
import { noLine, openPinned, atkSheet, hpSheet } from './fight.js';

/** Одна кость запаса: горит, потрачена или уйдёт сейчас. @param {string} id @param {any} r @param {'' | 'is-spent' | 'is-go'} [st] */
const die = (id, r, st = '') => el('i', `pip ${resLook(id, r.src)}${st ? ' ' + st : ''}`);

/** Кости рядом; go — сколько уйдёт. @param {string} id @param {any} r @param {string} cls @param {number} [go] */
function dice(id, r, cls, go = 0) {
  const box = el('span', 'ps-dice' + (cls ? ' ' + cls : ''));
  box.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < r.max; i++) box.append(die(id, r, i >= r.left ? 'is-spent' : i >= r.left - go ? 'is-go' : ''));
  return box;
}

/** Имя окна и полосы; запасов два (воин и плут) — чей. @param {any} ctx @param {string} id */
const psiName = (ctx, id) => (psiPools(ctx).length > 1 ? `Псионика: ${ctx.rules.subclasses.get(id === 'psionic-energy' ? 'psi-warrior' : 'soulknife')?.n.toLowerCase()}` : 'Псионика');

/** Полосы костей на «Бое». @param {any} ctx @returns {HTMLElement[]} */
export const psiBars = (ctx) => psiPools(ctx).map((id) => {
  const r = ctx.sheet.res[id], b = btn('ps-bar', () => psiSheet(ctx, id));
  b.dataset.res = id;
  b.setAttribute('aria-label', `${psiName(ctx, id)}: ${leftOf(r.left, r.max)}. Открыть все силы`);
  b.append(el('span', 'ps-bar-n', psiName(ctx, id)));
  // больше восьми костей в полосу не входит: одна кость и число
  if (r.max > 8) {
    const box = el('span', 'ps-dice');
    box.append(die(id, r, r.left ? '' : 'is-spent'), el('b', 'ps-bar-c', String(r.left)), el('small', '', `/${r.max}`));
    b.append(box);
  } else b.append(dice(id, r, ''));
  b.append(el('span', 'ps-bar-k', `к${r.die}`), el('span', 'ps-bar-g', '›'));
  return b;
});

/** Группы окна: в какой миг сила нужна. @type {['self'|'hit'|'hurt'|'miss', string][]} */
const WHEN = [['self', 'Когда захотите'], ['hit', 'Когда вы попали'], ['hurt', 'Когда вас ранят или пугают'], ['miss', 'Когда не вышло']];

/** Последняя проверка, к которой прибавили кость, а удалась ли она, приложение не знает. @param {any} ctx */
function knackRoll(ctx) {
  const last = [...(ctx.hero.log || [])].reverse().find((/** @type {any} */ e) => e.kind === 'check' || e.kind === 'skill');
  return last?.back?.some((/** @type {any} */ x) => x.by === 'psi-bolstered-knack') ? last : null;
}

/**
 * Окно «Псионика»: кости и все силы (не правится, в отличие от поля умений на «Бое»).
 * @param {any} ctx @param {string} id запас @param {boolean} [again] то же окно после «Вернуть»: на том же месте
 */
export function psiSheet(ctx, id, again) {
  const r = ctx.sheet.res[id], acts = psiActs(ctx, id);
  const back = (ctx.sheet.acts || []).find((/** @type {any} */ a) => PSI_BACK.includes(a.id) && a.src?.cls === r.src?.cls);
  // «Телекинез» мастера телекинеза — заклинание, но платят за него той же костью
  const spells = (ctx.sheet.spells || []).filter((/** @type {any} */ s) => psiOf(ctx, s)?.pool === id && s.from !== undefined && s.res);
  ctx.drawer[again ? 'show' : 'push']({
    title: psiName(ctx, id), sub: 'кости и все ваши силы',
    body: (/** @type {HTMLElement} */ box) => {
      const top = actsOf(box), out = el('p', 'drawer-foot');
      // вернули кость умением: окно закрывается само, как после любого применения, новая кость видна на полосе «Боя»
      /** @param {any} cmd */
      const run = (cmd) => {
        const q = ctx.play(cmd);
        if (q.no) { noLine(ctx, out, q.no, () => psiSheet(ctx, id, true)); return; }
        ctx.redraw();
        if (cmd.t !== 'use') psiSheet(ctx, id, true);
      };
      const h = el('div', 'ps-top');
      h.append(dice(id, r, 'is-big'), el('p', 'ps-left', `Осталось ${r.left} из ${r.max}. Каждая сила бросает одну кость к${r.die}, и кость потрачена.`));
      box.append(h);
      for (const [w, n] of WHEN) {
        const list = acts.filter((a) => psiOf(ctx, a)?.t.when === w), sp = w === 'self' ? spells : [];
        if (!list.length && !sp.length) continue;
        box.append(partHead(n, { s: true, cls: 'ps-h' }));
        if (w === 'miss') {
          box.append(el('p', 'ps-note', 'Не помогло и с костью? Она остаётся у вас.'));
          const roll = knackRoll(ctx);
          if (roll) { const b = softBtn('Сноровка не помогла: вернуть кость', () => run({ t: 'die.back', roll: roll.id }), 'ps-ret'); b.dataset.stay = ''; box.append(b); }
        }
        const g = tray(`psi.${w}`, [
          ...list.map((a) => tile(ctx, { kind: 'act', act: a }, () => { openPinned(ctx, { k: 'act', id: a.id }); })),
          ...sp.map((/** @type {any} */ s) => tile(ctx, { kind: 'spell', rec: ctx.rules.spells.get(s.id), sp: s }, () => { openPinned(ctx, { k: 'spell', id: s.id }); })),
        ]);
        g.dataset.stay = '';
        box.append(settle(g));
      }
      if (!back) return;
      const can = ctx.sheet.res[back.id]?.left > 0, full = r.left >= r.max;
      if (can && !full) top.append(useBtn(() => run({ t: 'use', act: back.id }), { label: 'Вернуть одну кость' }));
      out.textContent = full ? 'Все кости на месте.' : can ? 'Бонусное действие, раз до отдыха. Все кости вернёт долгий отдых.'
        : 'Одну кость вы уже вернули. Снова можно после короткого отдыха, а долгий вернёт все.';
      top.append(out);
    },
  });
}

/**
 * Поле «Стихии» на «Бое»: плитки по порядку, под ними черта. make — плитка блока умений (clsChip); fit — уложить имена и
 * подписи в плитки заново (ширина экрана, шрифт).
 * @param {{id: string, items: {act?: any}[]}} l @param {(a: any) => HTMLElement} make @returns {{els: HTMLElement[], fit: () => void}}
 */
export function elementField(l, make) {
  if (!l.items.length) return { els: [], fit: () => {} };
  const g = el('div', 'ft-grid ft-cls-grid el-grid');
  g.dataset.place = l.id;
  const fit = () => { g.replaceChildren(...l.items.map((x) => make(x.act))); if (g.isConnected) wholeWords(g); };
  fit();
  return { els: [partHead('Стихии', { s: true, cls: 'el-h' }), g, el('i', 'el-line')], fit };
}

/**
 * Карточка силы или приёма: чем её короткий текст и расход отличаются от обычной карточки умения (actSheet).
 * Нет такой — карточка обычная.
 * @param {any} ctx @param {any} a
 * @returns {{text: (box: HTMLElement) => void, pay: (host: HTMLElement, cmd: any, t: import('../tile.js').Tile, go: () => void) => HTMLElement[]} | null}
 */
export function powerCard(ctx, a) {
  const e = elementOf(ctx, a), p = e ? null : psiOf(ctx, a);
  if (!e && !p) return null;
  const say = (/** @type {HTMLElement} */ box, /** @type {string} */ s) => {
    sayMarked(box, s);
    if (p?.t.keep) box.append(el('p', 'ps-keep', 'Кость тратится, только если помогла.'));
    box.append(moreBtn(() => descSheet(ctx, `act:${a.id}`), { away: true }));
  };
  if (e) return { text: (box) => say(box, e.t.s), pay: (host, cmd, t, go) => kiPay(host, cmd, t, go, e, a) };
  const q = /** @type {NonNullable<typeof p>} */ (p);
  return { text: (box) => say(box, q.t.s(q.v)), pay: (host, cmd, t, go) => psiPay(ctx, host, cmd, go, q, a) };
}

const master = (/** @type {any} */ a) => (a.save?.dc ? el('p', 'pw-note', `Назовите мастеру сложность: ${a.save.dc}`) : null);

/** Расход костей и кнопка. @param {any} ctx @param {HTMLElement} host @param {any} cmd @param {() => void} go @param {NonNullable<ReturnType<typeof psiOf>>} p @param {any} a */
function psiPay(ctx, host, cmd, go, p, a) {
  const { t, r, pool } = p;
  const row = (/** @type {number} */ n) => {
    const m = fromTo({ n: '', sign: die(pool, r), under: dice(pool, r, 'is-row', n) });
    m.set(`Кости к${r.die}`, r.left, r.left - n, r.max);
    return m.el;
  };
  const dc = master(a);
  const cured = /** @type {string[]} */ (ctx.rules.acts.get(a.id)?.a?.cure || []).some((x) => (ctx.sheet.cond || []).includes(x));
  // сила ждёт своего мига: где она появится и дорога туда
  if (t.when !== 'self' && !cured) {
    host.append(el('p', 'pw-at', t.at || ''));
    if (dc) host.append(dc);
    if (p.price) host.append(row(p.free ? 0 : Math.min(p.price, r.left)));
    if (p.free) host.append(el('p', 'pw-at', `В этот раз даром. Потом, ${t.free}, за ${p.price > 1 ? `кости: ${p.price}` : 'одну кость'}.`));
    if (t.go === 'hurt') return [useBtn(() => hpSheet(ctx, 'hurt'), { label: 'Меня ранили' })];
    const hit = t.go === 'hit' && (ctx.sheet.attacks || []).find((/** @type {any} */ x) => (pool === 'psionic-energy' ? x.kind === 'weapon' && x.ready : x.act === 'psychic-blade'));
    return hit ? [useBtn(() => atkSheet(ctx, hit), { label: `Ударить: ${hit.n}` })] : [];
  }
  if (dc) host.append(dc);
  if (!p.price) return [useBtn(go)];
  if (p.free) {
    host.append(row(0), el('p', 'pw-at', `В этот раз даром. Потом, ${t.free}, за одну кость.`));
    return [useBtn(go, { label: 'Использовать даром' })];
  }
  host.append(row(Math.min(p.price, r.left)));
  if (!p.open) return [useBtn(go, { label: 'Нет костей', off: true }), el('p', 'drawer-foot', 'Костей не осталось. Одну можно вернуть в окне «Псионика», все вернёт долгий отдых.')];
  if (t.free) cmd.opts = { ...(cmd.opts || {}), alt: true };
  return [useBtn(go, { label: 'Использовать за кость' })];
}

/**
 * Итог приёма, сколько ци вложить и кнопка. Плитка в шапке окна применения меняется вместе с ценой.
 * @param {HTMLElement} host @param {any} cmd @param {import('../tile.js').Tile} tl @param {() => void} go @param {NonNullable<ReturnType<typeof elementOf>>} e @param {any} a
 */
function kiPay(host, cmd, tl, go, e, a) {
  if (!e.min) return [useBtn(go)];
  const ki = e.ki, meter = fromTo({ n: 'Очки ци', sign: el('i', `pip ${resLook('ki', ki.src)}`), kind: 'pool' });
  if (ki.left < e.min) {
    meter.set('Очки ци', ki.left, ki.left, ki.max);
    host.append(meter.el);
    return [useBtn(go, { label: 'Не хватает ци', off: true }), el('p', 'drawer-foot', `Нужно ${e.min} ци. Ци вернёт короткий отдых.`)];
  }
  const hi = Math.min(e.max, ki.left), out = el('div', 'el-out'), big = el('b', ''), small = el('span', ''), act = useBtn(go, { label: ' ' });
  const val = el('b', 'step-v');
  out.setAttribute('aria-live', 'polite');
  out.append(big, small);
  let n = e.min;
  const less = stepBtn(-1, () => { n--; draw(); }, { num: true }), more = stepBtn(1, () => { n++; draw(); }, { num: true });
  function draw() {
    cmd.opts = { ...(cmd.opts || {}), n };
    Object.assign(tl, elementNow(e, n));
    [big.textContent, small.textContent] = e.t.of?.(e.dice(n), n) || ['', ''];
    val.textContent = String(n);
    less.disabled = n <= e.min;
    more.disabled = n >= hi;
    meter.set('Очки ци', ki.left, ki.left - n, ki.max);
    /** @type {HTMLElement} */ (act.querySelector('.use-btn-t')).textContent = `Использовать за ${n} ци`;
  }
  draw();
  host.append(out);
  const dc = master(a);
  if (dc) host.append(dc);
  const up = hi > e.min ? e.t.up : e.max > e.min ? 'Вложить больше не хватит ци.' : e.next ? `На ${e.next.lvl} уровне сможете вложить ${e.next.n} ци: ${e.t.more}.` : '';
  if (hi > e.min) { const r = stepRow([less, more], val, { w: 'ци' }); r.classList.add('el-step'); host.append(r); }
  if (up) host.append(el('p', 'pw-note', up));
  host.append(meter.el);
  return [act];
}
