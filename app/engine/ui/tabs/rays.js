// @ts-check
// ЛУЧИ ПО ОДНОМУ («Палящий луч», «Мистический заряд»; показ одобрен Алексеем 2026-12-24: «все хорошо», «Да, переносить»).
// Каждый луч — своя атака со своей целью, поэтому перед каждым остановка: слово мастера, умения до броска, «Бросить луч N».
// Попал — сразу урон этого луча, потом следующий. «Бросить все вместе» — оставшиеся разом: ответ мастера по каждому,
// урон попавших одним броском; кубика луча касаются, чтобы увидеть, что с ним ещё можно сделать.
// Преимущество не складывается, поэтому «Поток хаоса» и подобное тратится на один луч, а не теряется вместе со всеми.
// Живёт только в окне применения (roll2.js, RAYS). Окна нет (не завелась сцена кубиков) — прежний raysStep в fight.js.
import { offers } from '../../core/offers.js';
import { el } from './parts.js';
import { deedBtn, softBtn } from '../buttons.js';
import { attackItems } from '../tray-boost.js';
import { RAYS } from '../roll2.js';
import { useMark, logOf, rayCard, useTail, dmgEvent, afterRolls, reveal, noLine, askNeed, foeRow, pickedFoe } from './fight.js';

/**
 * @param {any} ctx @param {HTMLElement} flow узел шагов применения
 * @param {{with: string, slot?: number}} base @param {number} n сколько лучей
 * @param {boolean} surge после заклинания мастер может попросить к20 на волну
 * @param {string} [ww] чем усилено заклинание (метамагия): слова под первым вопросом
 */
export function raysNew(ctx, flow, base, n, surge, ww) {
  // в окне применения вопрос о волне ждёт конца применения (useTail)
  if (surge) flow.dataset.surge = '1';
  /** Брошенные лучи: номер броска, что сказал мастер, урон, в кого летел. @type {{id: string, said?: boolean, dmg?: any, foe?: string}[]} */
  const rays = [];
  /** сейчас бросают луч at; first — с какого луча начат этот бросок (вместе или один) */
  let at = 0;
  let first = 0;
  let stage = 'hit';
  /** сколько лучей уже нанесли урон: добавки «раз за заклинание» достаются первому (attack from) */
  let dealt = 0;
  let over = false;
  const rollOf = (/** @type {number} */ i) => logOf(ctx, rays[i]?.id);
  const isHit = (/** @type {number} */ i) => !!rollOf(i)?.crit || (!rollOf(i)?.fumble && rays[i]?.said === true);
  const open = (/** @type {number} */ i) => !rollOf(i)?.crit && !rollOf(i)?.fumble && rays[i].said === undefined;
  /** Что можно сделать с лежащим лучом, пока мастер не ответил (и с единицей тоже: Везунчик, вдохновение). @param {number} i */
  const items = (i) => (rays[i] && rays[i].said === undefined && !rollOf(i)?.crit
    ? attackItems(ctx, { t: 'attack', with: base.with, roll: rays[i].id, ...(rays[i].foe ? { foe: rays[i].foe } : {}) }).map((it) => ({ ...it, key: `${it.key}@${i}` })) : []);
  /** @type {import('../roll2.js').RayTrack} */
  const R = {
    n, cur: 0, sel: null, word: ctx.adv || 0, dead: false,
    name: (k) => `Луч ${first + k + 1}`,
    items: (k) => items(first + k),
    any: () => rays.slice(first).some((_, k) => items(first + k).length > 0),
    closed: (k) => rays[first + k]?.said !== undefined,
    mark(i) {
      const x = rays[i];
      if (x?.dmg) return { done: true, now: false, t: String(x.dmg.total) };
      if (x?.said === false && (i < at || over)) return { done: true, now: false, miss: true, t: 'мимо' };
      if (over) return { done: true, now: false, t: '' };
      if (i === at || (i >= first && rays.length === n && n - first > 1)) return { done: false, now: true, t: stage === 'dmg' ? 'урон' : 'атака' };
      return { done: false, now: false, t: '' };
    },
  };
  RAYS.set(flow, R);
  const out = el('div', 'ft-note');

  /** Луч i ждёт броска. @param {number} i */
  function hold(i) {
    at = first = R.cur = i;
    stage = 'hit';
    R.sel = null;
    rays.length = i;
    out.replaceChildren();
    flow.replaceChildren(out);
    useMark(flow, true, 0);
    const foe = pickedFoe(ctx);
    const adv = R.word;
    const r = ctx.play({ t: 'attack', ...base, ray: true, ...(adv ? { adv } : {}), ...(foe ? { foe } : {}) }, (/** @type {any} */ r2) => {
      if (R.dead) return;
      ctx.redraw();
      // «Отменить бросок» с кубиком в руке: луч снова ждёт
      if (r2.cancelled) { hold(i); return; }
      const ids = r2.out?.rayRolls || (r2.out?.attack?.roll ? [r2.out.attack.roll] : null);
      if (ids) {
        rays.length = i;
        for (const id of ids) rays.push({ id, foe });
      }
      ask();
    });
    if (r.no) { noLine(ctx, out, r.no, () => hold(i)); return; }
    rays.push({ id: r.out.attack?.roll, foe });
    ctx.redraw();
    ask();
  }

  /** Дальше луч i: отмечены враги — сначала спросить, в кого он летит. @param {number} i */
  function next(i) {
    flow.replaceChildren();
    useMark(flow, true, 0);
    foeRow(ctx, flow, { with: base.with });
    if (!flow.childElementCount) { hold(i); return; }
    flow.append(deedBtn(`Дальше: луч ${i + 1}`, () => hold(i)), out);
  }

  /** Луч лёг: что сказал мастер. 20 и 1 решают сами. */
  function ask() {
    if (rays.length - first > 1) { askMany(); return; }
    const i = at;
    const roll = rollOf(i);
    const last = i === n - 1;
    flow.replaceChildren(out);
    if (ww && i === 0) flow.append(el('p', 'ft-note act-with', ww));
    useMark(flow, true, 0);
    if (roll?.crit) {
      flow.append(el('p', 'ft-note', 'Критическое попадание. Кости урона бросаются дважды.'), deedBtn('Бросить урон крита', () => { rays[i].said = true; dmg([i]); }));
      return;
    }
    const miss = () => { rays[i].said = false; if (last) finish(); else next(i + 1); };
    if (roll?.fumble) {
      flow.append(el('p', 'ft-note', 'Единица на кубике: промах.'), deedBtn(last ? 'Мимо: закончить' : `Мимо. Дальше луч ${i + 2}`, miss));
      return;
    }
    const row = el('div', 'ft-two');
    row.append(deedBtn('Попал', () => { rays[i].said = true; dmg([i]); }), softBtn('Мимо', miss));
    flow.append(row);
  }

  /** Лучи брошены вместе: ответ по каждому. */
  function askMany() {
    flow.replaceChildren();
    useMark(flow, true, 0);
    const list = rays.map((_, i) => i).slice(first);
    const box = el('div', 'ft-rays');
    const go = el('div', 'ft-ray-go');
    /** Окно рисует панель заново: у луча с ответом менять бросок поздно. */
    const zone = () => ctx.trayMore?.(rays[first].id, () => []);
    if (list.some(open)) flow.append(el('p', 'ft-note ft-ray-q', 'Что сказал мастер про каждый луч?'));
    for (const i of list) {
      box.append(rayCard(ctx, i, rollOf(i), rays[i].said, (v) => { rays[i].said = v; foot(); zone(); }, true));
    }
    if (ww && first === 0) flow.append(el('p', 'ft-note act-with', ww));
    flow.append(box, go, out);
    function foot() {
      go.replaceChildren();
      const wait = list.filter(open);
      const row = el('div', 'ft-two');
      go.append(row);
      if (wait.length) {
        const rest = wait.length < list.length;
        const all = (/** @type {boolean} */ v) => {
          for (const i of wait) rays[i].said = v;
          if (list.some(isHit)) { askMany(); zone(); } else { for (const i of list) rays[i].said = false; finish(); }
        };
        row.append(deedBtn(rest ? 'Остальные попали' : 'Попали все', () => all(true)), softBtn(rest ? 'Остальные мимо' : 'Все мимо', () => all(false)));
        return;
      }
      row.classList.remove('ft-two');
      const hits = list.filter(isHit);
      const close = () => { for (const i of list) rays[i].said = isHit(i); };
      if (!hits.length) row.append(deedBtn('Все мимо: закончить', () => { close(); finish(); }));
      else row.append(deedBtn(hits.length > 1 ? `Бросить урон ${hits.length} лучей` : `Бросить урон луча ${hits[0] + 1}`, () => { close(); at = n; dmg(hits); }));
    }
    foot();
  }

  /** Урон попавших этого броска: крит у своего луча. @param {number[]} hits */
  function dmg(hits) {
    stage = 'dmg';
    R.sel = null;
    out.replaceChildren();
    flow.replaceChildren(out);
    useMark(flow, true, 1);
    const last = rays.length === n;
    const from = dealt;
    const foes = hits.map((i) => rays[i].foe);
    const got = (/** @type {any} */ r) => {
      const xs = r.out.rays || [];
      xs.forEach((/** @type {any} */ x, /** @type {number} */ k) => { rays[hits[k]].dmg = x; });
      if (hits.length > 1) ctx.trayNames?.(Object.fromEntries(xs.flatMap((/** @type {any} */ x, /** @type {number} */ k) => (x.rolls || []).map((/** @type {string} */ id) => [id, `Луч ${hits[k] + 1}`]))));
      ctx.redraw();
      if (last) { finish(); return; }
      flow.replaceChildren(out);
      useMark(flow, true, 1);
      foeRow(ctx, flow, { with: base.with });
      flow.append(deedBtn(`Дальше: луч ${at + 2}`, () => hold(at + 1)));
    };
    /** Кнопка урона: бросок отменили или ядро отказало. */
    const again = () => {
      over = false;
      for (const i of hits) delete rays[i].dmg;
      dealt = from;
      flow.replaceChildren(out);
      useMark(flow, true, 1);
      flow.append(deedBtn(hits.length > 1 ? `Бросить урон ${hits.length} лучей` : `Бросить урон луча ${hits[0] + 1}`, () => dmg(hits)));
    };
    const send = (/** @type {any} */ c) => {
      const r = ctx.play(c, (/** @type {any} */ r2) => {
        if (R.dead) return;
        if (r2.cancelled) { ctx.redraw(); again(); return; }
        if (r2.out?.rays) got(r2);
      });
      if (r.no) {
        again();
        if (r.no.need) askNeed(ctx, out, r.no, c, send);
        else noLine(ctx, out, r.no, () => dmg(hits));
        return;
      }
      dealt = from + hits.length;
      got(r);
    };
    send({ t: 'attack', ...base, mode: 'dmg', rays: hits.map((i) => !!rollOf(i)?.crit), ...(from ? { from } : {}), ...(foes[0] ? { foe: foes[0] } : {}), ...(foes.some((f) => f !== foes[0]) ? { foes } : {}) });
  }

  /** Все лучи кончились: урон по лучам и всего. */
  function finish() {
    over = true;
    if (surge) flow.dataset.surge = '1';
    flow.replaceChildren();
    useMark(flow, false, 1);
    const hit = rays.filter((x) => x.dmg);
    if (!hit.length) {
      flow.append(el('p', 'ft-note', 'Все лучи мимо.'));
      ctx.trayMean?.('Мимо');
      ctx.trayMore?.(rays[rays.length - 1].id, () => []);
    } else {
      const total = hit.reduce((a, x) => a + x.dmg.total, 0);
      const sum = el('div', 'ray-sum');
      rays.forEach((x, i) => {
        const c = el('span', x.dmg ? '' : 'is-miss');
        c.append(el('small', '', `Луч ${i + 1}`), el('b', '', x.dmg ? String(x.dmg.total) : 'мимо'));
        sum.append(c);
      });
      flow.append(sum, el('p', 'ft-note', hit.length > 1 ? `Всего за заклинание ${total}. Если цели разные, назовите мастеру урон каждого луча.` : `Назовите мастеру урон: ${total}.`));
      const tail = el('div', '');
      flow.append(tail);
      afterRolls(ctx, tail, dmgEvent(ctx, base, hit.flatMap((x) => x.dmg.rolls || [])));
    }
    useTail(ctx, flow, false);
    reveal(flow);
  }

  hold(0);
}
