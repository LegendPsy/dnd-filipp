// МАГИЧЕСКАЯ ЗАЩИТА (показ одобрен Алексеем 2026-12-24): второе, синее сердце рядом с сердцем хитов. Урон в «Меня ранили»
// сначала берёт она: два ряда показывают, что останется у неё и у вас. Создаётся и наполняется сама (core/ward.js).
import { el, btn, useBtn } from './parts.js';
import { deedBtn, softBtn } from '../kit.js';
import { fromTo } from '../nums.js';
import { partHead } from '../heads.js';
import { settle } from '../picks.js';
import { tile, costOpen } from '../tile.js';
import { actsOf } from '../drawer.js';
import { markPlace } from '../place.js';
import { heartPic } from '../ward.js';
import { apply } from '../../core/apply.js';
import { WARD, WARD_HP, wardOf } from '../../core/ward.js';
import { hpSheet, noLine, openPinned, numField } from './fight.js';

const COVER = 'projected-ward';
const NAME = 'Магическая защита';
const p = (/** @type {HTMLElement} */ box, /** @type {string} */ t, c = 'drawer-text') => { const x = el('p', c, t); box.append(x); return x; };
const now = (/** @type {any} */ ctx) => wardOf(ctx.hero, ctx.sheet);
const canCover = (/** @type {any} */ ctx) => ctx.sheet.acts.some((/** @type {any} */ a) => a.id === COVER);
const whole = (/** @type {HTMLInputElement} */ inp) => Math.max(0, Math.floor(Number(inp.value) || 0));
const row = (/** @type {'ward'|'hp'} */ kind) => fromTo({ n: '', sign: heartPic(kind), kind });

/** Есть чему принять урон: окно урона называется по защите. @param {any} ctx */
export const wardUp = (ctx) => !!now(ctx)?.left;

/** Второе сердце в шапке героя; защиты нет — шапка прежняя. @param {any} ctx @param {HTMLElement} top */
export function wardHeart(ctx, top) {
  const w = now(ctx), right = top.querySelector('.ch-right');
  if (!w || !right) return top;
  const b = btn('ward-seal' + (w.left ? '' : ' is-empty'), () => (w.left && ctx.sheet.hp.cur > 0 ? hpSheet(ctx, 'hurt') : wardSheet(ctx)));
  b.setAttribute('aria-label', `${NAME}: ${w.left} из ${w.max}. Открыть`);
  b.append(heartPic('ward', w.left / w.max), el('b', '', String(w.left)));
  top.classList.add('has-ward');
  right.append(b);
  return top;
}

/** Своё окно вместо обычной карточки умения. @param {any} ctx @param {any} a @returns {boolean} открыто ли */
export function wardOpen(ctx, a) {
  if (a.id !== WARD && a.id !== COVER) return false;
  if (a.id === COVER && wardUp(ctx)) coverSheet(ctx);
  else wardSheet(ctx);
  return true;
}

/**
 * Два ряда в окне урона: сперва защита, остаток в хиты. Числа считает само ядро пробным шагом: сопротивления и временные
 * хиты уже в них. Ответ зависит от кубика или вопроса (Парирование) — ряд хитов прячется.
 * @param {any} ctx @param {HTMLElement} box @param {HTMLInputElement} inp @param {(n: number) => any} cmdOf команда урона или null
 * @returns {(() => void) | null}
 */
export function wardRows(ctx, box, inp, cmdOf) {
  const w = now(ctx), hp = ctx.sheet.hp;
  if (!w?.left) return null;
  const a = row('ward'), b = row('hp'), wrap = el('div', 'ward-rows');
  wrap.append(a.el, b.el);
  const draw = () => {
    const n = Math.min(999, whole(inp)), cmd = n ? cmdOf(n) : null;
    const r = cmd ? /** @type {any} */ (apply(ctx.hero, cmd, ctx.rules, { src: () => 0 })) : null;
    const ok = r && !r.no;
    const left = ok ? r.out.ward?.hp ?? w.left : Math.max(0, w.left - n);
    a.set(NAME, w.left, left, w.max);
    b.set('Ваши хиты', hp.cur, ok ? r.hero.state.hp.cur : hp.cur, hp.max);
    b.el.hidden = !!ctx.sheet.form || !!(n && !ok);
  };
  inp.addEventListener('input', draw);
  draw();
  box.append(wrap);
  if (canCover(ctx)) box.append(softBtn('Ранили другого, укрыть его', () => coverSheet(ctx)));
  return draw;
}

/** Укрыть другого: урон берёт защита, остаток получает он. @param {any} ctx */
function coverSheet(ctx) {
  const w = now(ctx);
  if (!w) return;
  ctx.drawer.push({
    title: 'Укрыть другого', sub: 'реакция, до 30 футов',
    body: (/** @type {HTMLElement} */ box) => {
      p(box, 'Кого-то рядом ранили, и вы его видите. Урон сначала берёт ваша защита, остаток достаётся ему.');
      const { lab, inp } = numField('Сколько урона');
      const a = row('ward'), wrap = el('div', 'ward-rows');
      wrap.append(a.el);
      box.append(lab, wrap);
      const rest = p(box, ''), out = el('p', 'ft-note');
      const draw = () => {
        const n = whole(inp), took = Math.min(n, w.left);
        a.set(NAME, w.left, w.left - took, w.max);
        rest.textContent = !n ? '' : n > took ? `Ему останется ${n - took} урона. Скажите это число за столом.` : 'Его не ранят совсем.';
      };
      inp.addEventListener('input', draw);
      draw();
      if (!costOpen(ctx, 'reaction')) p(box, 'Реакция потрачена. Она вернётся в начале вашего хода.', 'drawer-foot');
      const stick = el('div', 'ft-sticky');
      stick.append(deedBtn('Укрыть', () => {
        if (!whole(inp)) { out.textContent = 'Впишите, сколько урона.'; inp.focus(); return; }
        const r = ctx.play({ t: 'use', act: COVER, opts: { n: whole(inp) } });
        if (r.no) { noLine(ctx, out, r.no, () => coverSheet(ctx)); return; }
        ctx.redraw();
        ctx.drawer.hide();
      }), out);
      box.append(stick);
    },
  });
}

/** Что это, сколько осталось и какими заклинаниями наполнить. @param {any} ctx */
export function wardSheet(ctx) {
  const w = now(ctx), max = ctx.sheet.res[WARD_HP].max;
  const seen = new Set();
  const list = ctx.sheet.spells.filter((/** @type {any} */ s) => {
    const r = ctx.rules.spells.get(s.id);
    return r?.school === 'abjuration' && r.lvl >= 1 && !seen.has(s.id) && seen.add(s.id);
  });
  ctx.drawer.push({
    title: NAME, sub: w ? `${w.left} из ${w.max}` : 'сейчас её нет', cls: 'ft-new',
    body: (/** @type {HTMLElement} */ box) => {
      if (!w) p(box, `Появится сама вместе с первым заклинанием ограждения после долгого отдыха: сразу ${max} хитов.`);
      else { const a = row('ward'); a.set('Осталось', w.left, w.left, w.max); box.append(a.el); }
      p(box, 'Урон сначала берёт она, и только остаток достаётся вашим хитам. Каждое заклинание ограждения возвращает ей по 2 хита за круг, приложение прибавит само.');
      if (w && !w.left) p(box, 'Сейчас защита пуста, но не пропала: любое заклинание ниже её наполнит.');
      if (list.length) {
        box.append(partHead(w ? 'Чем наполнить' : 'Чем создать', { s: true }));
        const g = markPlace(el('div', 'ft-grid sm2-acts'), 'sum.call');
        for (const s of list) g.append(tile(ctx, { kind: 'spell', rec: ctx.rules.spells.get(s.id), sp: s }, () => openPinned(ctx, { k: 'spell', id: s.id })));
        box.append(settle(g));
      } else p(box, 'Готовых заклинаний ограждения сейчас нет. Подготовьте их после долгого отдыха.');
      if (w?.left && canCover(ctx)) actsOf(box).append(useBtn(() => coverSheet(ctx), { label: 'Укрыть другого' }));
    },
  });
}
