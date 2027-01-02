// ОКНО ВДОХНОВЕНИЯ, маленькое, как «Рывок» (Алексей 2026-12-24: «маленькое, конкретное… кнопка, что мастер дал
// вдохновение, это праздник… за счёт этого закрывается окно, и потом происходит эффект»): пара слов и одно дело.
//  • Нет вдохновения — «Мастер дал вдохновение»: окно закрывается, звезда падает на своё место (insp-fx.js).
//  • Есть — как потратить. По правилу мастера (insp_any) — переброс одного любого кубика из недавних бросков (журнал
//    героя); по книге — преимущество на следующий бросок к20 (атака, проверка, спасбросок). То же предлагает и окно броска.
// Экран ничего не считает: переброс и трата — ядро (reroll {via: 'insp'}, insp.set, флаг insp у броска).

import { LEAVE } from './leave.js';
import { SKILLS, ABILITY_NAMES } from '../format/dict.js';
import { settle } from './picks.js';
import { btn, el, say, useBtn } from './tabs/parts.js';
import { inspReroll } from '../core/derive.js';
import { ROLL_NAMES } from './roll-meaning.js';
import { linkBtn } from './buttons.js';
import { actsOf } from './drawer.js';
import { tableFoot } from './table.js';
import { starSign } from './insp-star.js';
import { landFx, coolFx } from './insp-fx.js';
import { wayTile } from './tile.js';
import { pickRow, rowList } from './rows.js';

/** Чего спасбросок или проверка: «Силы», «Ловкости». */
const AB_OF = { str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' };

/** Чей бросок словами: навык, характеристика, заклинание, умение, вещь. @param {any} ctx @param {any} e */
export function rollName(ctx, e) {
  const of = e.of;
  // вещь, которая тратится целиком (зелье, свиток): «Лечение: Зелье лечения», а не «Лечение: Выпить»
  const act = of ? ctx.rules.acts?.get?.(of) : null;
  const used = act?.owner?.kind === 'item' && (act.a?.pay || []).some((/** @type {any} */ p) => p.item) ? ctx.rules.items.get(act.owner.id)?.n : '';
  const name = used || (of && (SKILLS[/** @type {keyof typeof SKILLS} */ (of)]?.n || ABILITY_NAMES[of] || ctx.rules.spells.get(of)?.n || ctx.rules.acts?.get?.(of)?.a?.n
    || (ctx.hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === of)?.name
    || ctx.rules.items.get((ctx.hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === of)?.id)?.n
    || ctx.rules.creatures?.get?.(of)?.n)) || '';
  // спасбросок или проверка существа: чего именно (Силы, Ловкости), а не только чей
  const ab = (e.kind === 'save' || e.kind === 'check') && e.ab && of !== e.ab ? AB_OF[e.ab] || '' : '';
  return [[ROLL_NAMES[e.kind] || 'Бросок', ab].filter(Boolean).join(' '), name].filter(Boolean).join(': ');
}

/** «к20: 7 (15 не в счёт) = 12». @param {any} e */
function diceLine(e) {
  const on = e.dice.filter((/** @type {any} */ d) => !d.off).map((/** @type {any} */ d) => `${d.v}${d.was !== undefined ? ` (было ${d.was})` : ''}`);
  const off = e.dice.filter((/** @type {any} */ d) => d.off).map((/** @type {any} */ d) => d.v);
  return `${on.join(' + ')}${off.length ? `, не в счёт ${off.join(', ')}` : ''} → ${e.total}`;
}

/** Звезда в нижнем ряду героя (foot.js heroRow): открывает окно вдохновения. @param {any} ctx */
export function inspStar(ctx) {
  const on = !!ctx.hero.state?.insp;
  const b = btn('insp-star' + (on ? ' is-on' : ''), () => inspSheet(ctx));
  b.setAttribute('aria-label', `Вдохновение: ${on ? 'есть' : 'нет'}`);
  b.append(starSign(on));
  return b;
}

/** Звезда на открытом листе. */
const starNow = () => /** @type {HTMLElement | null} */ ([...document.querySelectorAll('.insp-star')].find((x) => x.getClientRects().length) || null);

/**
 * Дать или убрать вдохновение: окно закрывается, дальше всё происходит со звездой на листе.
 * @param {import('./sheet.js').SheetCtx} ctx @param {0|1} n
 */
function setInsp(ctx, n) {
  const r = ctx.play({ t: 'insp.set', n });
  if (r.no) return;
  if (!n) ctx.ui.insp = false;
  ctx.drawer.hide();
  ctx.redraw();
  const star = starNow();
  if (star) (n ? landFx : coolFx)(star);
}

/** Окно вдохновения. @param {import('./sheet.js').SheetCtx} ctx */
export function inspSheet(ctx) {
  const has = !!ctx.hero.state?.insp;
  const any = inspReroll(ctx.hero, ctx.rules);
  const ready = !any && !!ctx.ui.insp;
  /** @param {string} label @param {() => void} tap */
  const deed = (label, tap) => useBtn(tap, { label });
  ctx.drawer.show({
    title: 'Вдохновение', sub: has ? 'сейчас есть' : 'сейчас нет',
    body: (box) => {
      // «тратят до броска или после» решает стол: строка ведёт в «Правила стола»
      const table = tableFoot(ctx, 'rule:insp', true);
      if (!has) {
        say(box, any
          ? 'Награда мастера за хорошую игру. С ней после любого броска можно перебросить один его кубик.'
          : 'Награда мастера за хорошую игру. С ней одну атаку, проверку или спасбросок бросают с преимуществом.');
        actsOf(box).append(deed('Мастер дал вдохновение', () => setInsp(ctx, 1)));
        if (table) box.append(table);
        return;
      }
      say(box, any ? 'После любого броска можно перебросить один его кубик. Что выпало заново, то и берёте.'
        : ready ? 'Включено: следующая атака, проверка или спасбросок будет с преимуществом.'
          : 'Одна атака, проверка или спасбросок с преимуществом. Нажмите и бросайте.');
      actsOf(box).append(any ? deed('Выбрать бросок', () => pickRoll(ctx))
        : deed(ready ? 'Пока не тратить' : 'Бросить с вдохновением', () => { ctx.ui.insp = !ready; ctx.drawer.hide(); ctx.redraw(); }),
      linkBtn('Отдать другому или убрать', () => setInsp(ctx, 0), 'insp-off'));
      if (table) box.append(table);
    },
  });
}

/** Недавние броски: какой перебросить. @param {any} ctx */
function pickRoll(ctx) {
  const log = [...(ctx.hero.log || [])].reverse().filter((e) => e.dice?.length && e.kind !== 'hd' && e.kind !== 'lvhp').slice(0, 6);
  ctx.drawer.push({
    title: 'Какой бросок', stay: { reroll: LEAVE }, sub: 'переброс за вдохновение',
    body: (/** @type {HTMLElement} */ box) => {
      if (!log.length) { say(box, 'Бросков пока не было: бросьте, потом возвращайтесь сюда.'); return; }
      const list = rowList();
      for (const e of log) {
        const b = pickRow(rollName(ctx, e), diceLine(e), () => pickDie(ctx, e), { go: true });
        b.dataset.roll = e.id;
        list.append(b);
      }
      box.append(list);
    },
  });
}

/** Какой кубик броска перебросить (один кубик — сразу). @param {any} ctx @param {any} e */
function pickDie(ctx, e) {
  const live = e.dice.map((/** @type {any} */ d, /** @type {number} */ i) => ({ d, i })).filter((/** @type {any} */ x) => !x.d.off);
  if (e.nat !== undefined || live.length === 1) return doReroll(ctx, e, e.nat !== undefined ? undefined : live[0].i);
  ctx.drawer.push({
    title: 'Какой кубик', stay: { reroll: LEAVE }, sub: rollName(ctx, e),
    body: (/** @type {HTMLElement} */ box) => {
      const list = el('div', 'pk-tray');
      for (const { d, i } of live) list.append(wayTile(`к${d.d}: ${d.v}`, 'перебросить этот', () => doReroll(ctx, e, i)));
      box.append(list);
      settle(list);
    },
  });
}

/** @param {any} ctx @param {any} e @param {number|undefined} die */
function doReroll(ctx, e, die) {
  const r = ctx.play({ t: 'reroll', roll: e.id, via: 'insp', ...(die !== undefined ? { die } : {}) });
  if (!r.no) ctx.redraw();
  const ne = (ctx.hero.log || []).find((/** @type {any} */ x) => x.id === e.id) || e;
  ctx.drawer.show({
    title: rollName(ctx, ne), sub: r.no ? 'вдохновение осталось' : 'вдохновение потрачено',
    body: (/** @type {HTMLElement} */ box) => { box.append(el('p', 'gr-note', r.no ? r.no.n : `Теперь ${ne.total} (${diceLine(ne)}).`)); },
  });
}
