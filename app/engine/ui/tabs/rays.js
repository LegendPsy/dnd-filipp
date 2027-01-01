// @ts-check
// ЛУЧИ ПО ОДНОМУ («Палящий луч», «Мистический заряд»; показ одобрен Алексеем 2026-12-24: «все хорошо», «Да, переносить»).
// Каждый луч — своя атака со своей целью, поэтому перед каждым остановка: слово мастера, умения до броска, «Бросить луч N».
// Попал — сразу урон этого луча, потом следующий. «Бросить все вместе» — оставшиеся разом: ответ мастера по каждому,
// урон попавших одним броском; кубика луча касаются, чтобы увидеть, что с ним ещё можно сделать.
// Преимущество не складывается, поэтому «Поток хаоса» и подобное тратится на один луч, а не теряется вместе со всеми.
// Тем же путём идёт «Удвоенное заклинание» с броском атаки (twin): две цели, по каждой своя атака и свой урон.
// Живёт только в окне применения (roll2.js, RAYS). Окна нет (не завелась сцена кубиков) — прежний raysStep в fight.js.
import { offers } from '../../core/offers.js';
import { el } from './parts.js';
import { deedBtn, softBtn } from '../buttons.js';
import { throwCard } from '../throw-card.js';
import { attackItems, afterItems } from '../tray-boost.js';
import { missEnds } from '../../core/life.js';
import { RAYS } from '../roll2.js';
import { markSwitch } from './mark.js';
import { useMark, logOf, rayCard, useTail, dmgEvent, afterRolls, reveal, noLine, askNeed, tellTail, foeRow, pickedFoe, otherFoe } from './fight.js';

/**
 * @param {any} ctx @param {HTMLElement} flow узел шагов применения
 * @param {{with: string, slot?: number}} base @param {number} n сколько лучей
 * @param {string} [ww] чем усилено заклинание (метамагия): слова под первым вопросом
 * @param {boolean} [twin] это не лучи, а две цели «Удвоенного заклинания»
 */
export function raysNew(ctx, flow, base, n, ww, twin = false) {
  /** Как это назвать: у лучей «луч 2», у двух целей «по цели 2» (номера с единицы). */
  const W = twin ? {
    name: (/** @type {number} */ k) => `Цель ${k}`, one: (/** @type {number} */ k) => `по цели ${k}`, next: (/** @type {number} */ k) => `цель ${k}`, aim: (/** @type {number} */ k) => `Кто цель ${k}`,
    dmg: (/** @type {number[]} */ l) => (l.length > 1 ? 'Бросить урон обеим целям' : `Бросить урон цели ${l[0] + 1}`), none: 'Мимо обеих целей.',
  } : {
    name: (/** @type {number} */ k) => `Луч ${k}`, one: (/** @type {number} */ k) => `луч ${k}`, next: (/** @type {number} */ k) => `луч ${k}`, aim: (/** @type {number} */ k) => `В кого луч ${k}`,
    dmg: (/** @type {number[]} */ l) => (l.length > 1 ? `Бросить урон ${l.length} лучей` : `Бросить урон луча ${l[0] + 1}`), none: 'Все лучи мимо.',
  };
  // в окне применения вопрос о волне ждёт конца применения (useTail)
  /** Брошенные лучи: номер броска, что сказал мастер, урон, в кого летел; miss — ждём, перебросят ли промах (yes) или уже решили (done). @type {{id: string, said?: boolean, dmg?: any, foe?: string, miss?: 'yes' | 'done'}[]} */
  const rays = [];
  /** сейчас бросают луч at; first — с какого луча начат этот бросок (вместе или один) */
  let at = 0;
  let first = 0;
  let stage = 'hit';
  /** сколько лучей уже нанесли урон: добавки «раз за заклинание» достаются первому (attack from) */
  let dealt = 0;
  let over = false;
  /** Вид урона на выбор (Цветной шарик) выбирают один раз на заклинание. @type {string | undefined} */
  let hue;
  const rollOf = (/** @type {number} */ i) => logOf(ctx, rays[i]?.id);
  const isHit = (/** @type {number} */ i) => !!rollOf(i)?.crit || (!rollOf(i)?.fumble && rays[i]?.said === true);
  const open = (/** @type {number} */ i) => !rollOf(i)?.crit && !rollOf(i)?.fumble && rays[i].said === undefined;
  /** Что можно сделать с лежащим лучом, пока мастер не ответил (и с единицей тоже: Везунчик, вдохновение). @param {number} i */
  const items = (i) => {
    const x = rays[i];
    if (!x || rollOf(i)?.crit) return [];
    const foe = x.foe ? { foe: x.foe } : {};
    const name = (/** @type {any[]} */ l) => l.map((it) => ({ ...it, key: `${it.key}@${i}` }));
    if (x.miss === 'yes') return name(missItems(i));
    if (x.said !== undefined) return [];
    // брошены вместе: отдельной остановки после «Мимо» нет, поэтому переброс промаха («Ищущее заклинание») стоит здесь же
    const re = rays.length - first > 1 && x.miss !== 'done' ? missItems(i).filter((it) => it.cmd?.t === 'reroll') : [];
    return name([...attackItems(ctx, { t: 'attack', with: base.with, roll: x.id, ...foe }), ...re]);
  };
  /** Что можно после промаха этим лучом: переброс к20, прибавка к броску. @param {number} i */
  const missItems = (i) => afterItems(ctx, rays[i].id, 'miss', { with: base.with, ...(rays[i].foe ? { foe: rays[i].foe } : {}) });
  /** @type {import('../roll2.js').RayTrack} */
  const R = {
    n, twin, one: (i) => W.one(i + 1), cur: 0, sel: null, word: ctx.adv || 0, dead: false,
    name: (k) => W.name(first + k + 1),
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
      // промах перебросили или к нему прибавили: мастер отвечает заново, второй раз не предлагаем
      const redone = rays.find((x) => x.miss === 'yes');
      if (redone) { redone.miss = 'done'; redone.said = undefined; }
      const ids = r2.out?.rayRolls || (r2.out?.attack?.roll ? [r2.out.attack.roll] : null);
      if (ids) {
        rays.length = i;
        ids.forEach((/** @type {string} */ id, /** @type {number} */ k) => rays.push({ id, foe: twin && k ? otherFoe(ctx, foe) : foe }));
      }
      ask();
    });
    if (r.no) { noLine(ctx, out, r.no, () => hold(i)); return; }
    rays.push({ id: r.out.attack?.roll, foe });
    ctx.redraw();
    ask();
  }

  /** Вторая цель «Удвоенного заклинания» другая: метка первой сама не остаётся. */
  const aimNext = () => { if (twin && rays[0]?.foe) ctx.ui.foe = otherFoe(ctx, rays[0].foe); };

  /** Дальше луч i: отмечены враги — сначала спросить, в кого он летит. @param {number} i */
  function next(i) {
    flow.replaceChildren();
    useMark(flow, true, 0);
    aimNext();
    foeRow(ctx, flow, { with: base.with });
    if (!flow.childElementCount) { hold(i); return; }
    flow.append(deedBtn(`Дальше: ${W.next(i + 1)}`, () => hold(i)), out);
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
    const on = () => { rays[i].miss = 'done'; if (last) finish(); else next(i + 1); };
    const miss = () => {
      rays[i].said = false;
      // промах ещё можно перебросить («Ищущее заклинание»): сначала предложить, потом идти дальше
      if (rays[i].miss === undefined && missItems(i).length) {
        rays[i].miss = 'yes';
        flow.replaceChildren(out, el('p', 'ft-note', 'Мимо. Этот бросок ещё можно изменить.'), deedBtn(last ? 'Оставить мимо: закончить' : `Оставить мимо. Дальше ${W.next(i + 2)}`, on));
        useMark(flow, true, 0);
        ctx.trayMore?.(rays[i].id, () => [], true);
        return;
      }
      on();
    };
    if (roll?.fumble) {
      flow.append(el('p', 'ft-note', 'Единица на кубике: промах.'), deedBtn(last ? 'Мимо: закончить' : `Мимо. Дальше ${W.next(i + 2)}`, miss));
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
        row.append(hits.length ? deedBtn(W.dmg(hits), () => { close(); at = n; dmg(hits); }) : deedBtn('Все мимо: закончить', () => { close(); finish(); }));
        flow.append(row, out);
        return;
      }
      const i = first + R.sel;
      const roll = rollOf(i);
      const foe = markSwitch(ctx, { with: base.with }, rays[i].foe, (/** @type {string} */ v) => { rays[i].foe = v; }, W.aim(i + 1));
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
      xs.forEach((/** @type {any} */ x, /** @type {number} */ k) => { rays[hits[k]].dmg = { ...x, say: r.out.say }; });
      if (hits.length > 1) ctx.trayNames?.(Object.fromEntries(xs.flatMap((/** @type {any} */ x, /** @type {number} */ k) => (x.rolls || []).map((/** @type {string} */ id) => [id, W.name(hits[k] + 1)]))));
      ctx.redraw();
      if (last) { finish(); return; }
      flow.replaceChildren(out);
      useMark(flow, true, 1);
      aimNext();
      foeRow(ctx, flow, { with: base.with });
      const i = at + 1;
      {
        // урон этого луча ещё лежит на столе, а карточка уже про следующий: лишней остановки «Дальше» нет
        const T = throwCard(ctx, {
          adv: { get: () => R.word, set: (/** @type {number} */ v) => { R.word = v; } },
          cmds: () => { const foe = pickedFoe(ctx); return [{ t: 'attack', ...base, ray: true, ...(R.word ? { adv: R.word } : {}), ...(foe ? { foe } : {}) }]; },
          word: () => W.one(i + 1), fire: () => hold(i),
          ...(n - i > 1 ? { all: { n: n - i === 2 ? 'Оба вместе' : 'Все вместе', fire: () => { hold(i); ctx.throwAll(); } } } : {}),
        });
        if (T.draw()) { const box = el('div', 'r3-next'); box.append(el('b', '', twin ? `Следующая: цель ${i + 1}` : `Следующий: луч ${i + 1}`), T.zone, T.row); flow.append(box); return; }
      }
      flow.append(deedBtn(`Дальше: ${W.next(at + 2)}`, () => hold(at + 1)));
    };
    /** Кнопка урона: бросок отменили или ядро отказало. */
    const again = () => {
      over = false;
      for (const i of hits) delete rays[i].dmg;
      dealt = from;
      flow.replaceChildren(out);
      useMark(flow, true, 1);
      flow.append(deedBtn(W.dmg(hits), () => dmg(hits)));
    };
    const send = (/** @type {any} */ c) => {
      const r = ctx.play(c, (/** @type {any} */ r2) => {
        if (R.dead) return;
        if (r2.cancelled) { if (!from) hue = undefined; ctx.redraw(); again(); return; }
        if (r2.out?.rays) got(r2);
      });
      if (r.no) {
        again();
        if (r.no.need) askNeed(ctx, out, r.no, c, send);
        else noLine(ctx, out, r.no, () => dmg(hits));
        return;
      }
      dealt = from + hits.length;
      hue = c.type;
      got(r);
    };
    send({ t: 'attack', ...base, mode: 'dmg', ...(hue ? { type: hue } : {}), rays: hits.map((i) => !!rollOf(i)?.crit), ...(from ? { from } : {}), ...(foes[0] ? { foe: foes[0] } : {}), ...(foes.some((f) => f !== foes[0]) ? { foes } : {}) });
  }

  /** Все лучи кончились: урон по лучам и всего. */
  function finish() {
    over = true;
    flow.replaceChildren();
    useMark(flow, false, 1);
    const hit = rays.filter((x) => x.dmg);
    if (!hit.length) {
      // заклинание, которому нужно попадание (Ведьмин снаряд): держать нечего
      if (missEnds(ctx.hero, ctx.rules, base.with)) { ctx.play({ t: 'attack', ...base, mode: 'miss' }); ctx.redraw(); }
      flow.append(el('p', 'ft-note', W.none));
      ctx.trayMean?.('Мимо');
      ctx.trayMore?.(rays[rays.length - 1].id, () => []);
    } else {
      const total = hit.reduce((a, x) => a + x.dmg.total, 0);
      const sum = el('div', 'ray-sum');
      rays.forEach((x, i) => {
        const c = el('span', x.dmg ? '' : 'is-miss');
        c.append(el('small', '', W.name(i + 1)), el('b', '', x.dmg ? String(x.dmg.total) : 'мимо'));
        sum.append(c);
      });
      flow.append(sum, el('p', 'ft-note', hit.length > 1 ? twin ? 'Назовите мастеру урон каждой цели: у каждой свой.' : `Всего за заклинание ${total}. Если цели разные, назовите мастеру урон каждого луча.` : `Назовите мастеру урон: ${total}.`));
      const tail = el('div', '');
      flow.append(tail);
      tellTail(ctx, tail, { out: { say: hit[0].dmg.say } });
      afterRolls(ctx, tail, dmgEvent(ctx, base, hit.flatMap((x) => x.dmg.rolls || [])));
    }
    useTail(ctx, flow, false);
    reveal(flow);
  }

  hold(0);
}
