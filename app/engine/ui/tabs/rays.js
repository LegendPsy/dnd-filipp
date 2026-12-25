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
import { throwCard } from '../throw-card.js';
import { attackItems } from '../tray-boost.js';
import { RAYS } from '../roll2.js';
import { markSwitch } from './mark.js';
import { useMark, logOf, rayCard, useTail, dmgEvent, afterRolls, reveal, noLine, askNeed, foeRow, pickedFoe } from './fight.js';

/**
 * @param {any} ctx @param {HTMLElement} flow узел шагов применения
 * @param {{with: string, slot?: number}} base @param {number} n сколько лучей
 * @param {string} [ww] чем усилено заклинание (метамагия): слова под первым вопросом
 */
export function raysNew(ctx, flow, base, n, ww) {
  // в окне применения вопрос о волне ждёт конца применения (useTail)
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
    roll: (k) => rollOf(first + k),
    at: () => (R.sel === null ? at : first + R.sel),
    /** Что решено про луч: слово под его кубиком и на дорожке. */
    say(k) {
      const i = first + k;
      if (!rays[i]) return '';
      return rollOf(i)?.crit ? 'крит' : rays[i].said === undefined ? '' : isHit(i) ? 'попал' : 'мимо';
    },
    /** Коснулись кубика луча: карточка про него. Ответ уже был — луч снова ждёт ответа. */
    tap(k) {
      if (stage !== 'hit' || over || !rays[first + k]) return;
      R.sel = k;
      if (!rollOf(first + k)?.crit) rays[first + k].said = undefined;
      askEach();
    },
    mark(i) {
      const x = rays[i];
      if (stage === 'hit' && !over && i >= first && i < rays.length && rays.length - first > 1) {
        const w = R.say(i - first);
        return { done: false, now: R.sel === null ? !w : R.sel === i - first, miss: w === 'мимо', t: w || 'атака' };
      }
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
    if (rays.length - first > 1) { askEach(); return; }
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

  /** Когда сменился луч на карточке: второе касание того же нажатия не должно ответить и про следующий. */
  let turned = 0;

  /**
   * Лучи брошены вместе: про каждый спрашивают отдельно, по порядку, и у каждого всё то же, что у луча, брошенного
   * одного: слово мастера, умения, переброс, своя цель, «Попал» и «Мимо». Другой луч выбирают касанием его кубика.
   */
  function askEach() {
    const list = rays.map((_, i) => i).slice(first);
    // единица ждёт, пока с ней ещё можно что-то сделать (вдохновение, Везунчик)
    const need = (/** @type {number} */ i) => open(i) || (!!rollOf(i)?.fumble && rays[i].said === undefined && items(i).length > 0);
    const nextOf = (/** @type {number} */ i) => list.find((k) => k > i && need(k)) ?? list.find(need);
    const go = (/** @type {number | undefined} */ i) => { R.sel = i === undefined ? null : i - first; turned = performance.now(); };
    const zone = () => ctx.trayMore?.(rays[first].id, () => []);
    if (R.sel === null || rays[first + R.sel]?.said !== undefined) go(nextOf(first - 1));
    draw();

    function draw() {
      flow.replaceChildren();
      useMark(flow, true, 0);
      if (ww && first === 0) flow.append(el('p', 'ft-note act-with', ww));
      const row = el('div', 'ft-two');
      const close = () => { for (const i of list) rays[i].said = isHit(i); };
      if (R.sel === null) {
        const hits = list.filter(isHit);
        row.classList.remove('ft-two');
        row.append(hits.length ? deedBtn(hits.length > 1 ? `Бросить урон ${hits.length} лучей` : `Бросить урон луча ${hits[0] + 1}`, () => { close(); at = n; dmg(hits); }) : deedBtn('Все мимо: закончить', () => { close(); finish(); }));
        flow.append(row, out);
        return;
      }
      const i = first + R.sel;
      const roll = rollOf(i);
      const foe = markSwitch(ctx, { with: base.with }, rays[i].foe, (/** @type {string} */ v) => { rays[i].foe = v; }, `В кого луч ${i + 1}`);
      if (foe && !roll?.crit) flow.append(foe);
      const fresh = () => performance.now() - turned < 260;
      const step = () => {
        go(nextOf(i));
        if (R.sel === null && !list.some(isHit)) { close(); finish(); return; }
        draw();
        zone();
      };
      const wait = list.filter(open);
      if (wait.length > 1) {
        const rest = wait.length < list.length;
        const all = (/** @type {boolean} */ v) => { if (fresh()) return; for (const k of list) if (open(k)) rays[k].said = v; else if (rollOf(k)?.fumble) rays[k].said = false; step(); };
        const both = el('div', 'r3-rest');
        both.append(softBtn(rest ? 'Остальные попали' : 'Попали все', () => all(true)), softBtn(rest ? 'Остальные мимо' : 'Все мимо', () => all(false)));
        flow.append(both);
      }
      const say = (/** @type {boolean} */ v) => { if (fresh()) return; rays[i].said = v; step(); };
      if (roll?.crit) row.append(deedBtn('Дальше', () => { if (!fresh()) step(); }));
      else if (roll?.fumble) row.append(deedBtn('Мимо', () => say(false)));
      else row.append(deedBtn('Попал', () => say(true)), softBtn('Мимо', () => say(false)));
      flow.append(row, out);
    }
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
      const i = at + 1;
      {
        // урон этого луча ещё лежит на столе, а карточка уже про следующий: лишней остановки «Дальше» нет
        const T = throwCard(ctx, {
          adv: { get: () => R.word, set: (/** @type {number} */ v) => { R.word = v; } },
          cmds: () => { const foe = pickedFoe(ctx); return [{ t: 'attack', ...base, ray: true, ...(R.word ? { adv: R.word } : {}), ...(foe ? { foe } : {}) }]; },
          word: () => `луч ${i + 1}`, fire: () => hold(i),
          ...(n - i > 1 ? { all: { n: n - i === 2 ? 'Оба вместе' : 'Все вместе', fire: () => { hold(i); ctx.throwAll(); } } } : {}),
        });
        if (T.draw()) { const box = el('div', 'r3-next'); box.append(el('b', '', `Следующий: луч ${i + 1}`), T.zone, T.row); flow.append(box); return; }
      }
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
