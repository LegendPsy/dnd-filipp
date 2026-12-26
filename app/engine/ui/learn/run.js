// ХОД УРОКА: настоящий лист с пробным героем, поверх него одна полоса со словами и рамка у того, о чём речь.
//
// Почему не видео (Алексей 2026-12-26 просил видео «или другую идею»): ролик устаревает после первой же правки и в каждом
// новом облике, а урок идёт на самом листе и меняется вместе с ним. Просмотр как в ролике остался: «Покажите» — палец
// сам проходит шаги на том же листе, в любой миг можно взять продолжение на себя.
//
// ФИЗИКА ПОКАЗА: палец — светлый отпечаток. Он приезжает к месту, прижимается (отпечаток меньше и ярче), плитка отвечает
// своим обычным откликом, палец отпускает. Шторку он ведёт настоящими событиями касания: она едет ровно за ним.
// Ничего не мигает и не затемняется. Рамка садится на место один раз и лежит.
//
// Нажатие мимо в уроке ничего не делает, только рамка вздрагивает: сбиться с пути нельзя.

import { el } from '../tabs/parts.js';
import { goldBtn, softBtn, closeBtn } from '../buttons.js';
import { mountSheet } from '../sheet.js';
import { markDone } from './seen.js';

/** @typedef {import('./plan.js').Step} Step @typedef {import('./plan.js').Lesson} Lesson */

const wait = (/** @type {number} */ ms) => new Promise((r) => { setTimeout(r, ms); });
/** Сколько читать эти слова, мс. @param {Step} s */
const readTime = (s) => Math.max(1500, 600 + (s.say.length + (s.more || '').length) * 42);

/**
 * @param {HTMLElement} root корень приложения @param {{ rules: any, hero: any, lesson: Lesson, mode: 'try'|'show', next?: Lesson | null, onEnd: (o: {next?: Lesson, mode?: 'try'|'show'}) => void }} o
 * @returns {{stop: () => void}}
 */
export function runLesson(root, o) {
  const { lesson } = o;
  const steps = lesson.steps || [];
  const hero = structuredClone(o.hero);
  lesson.hero?.(hero);
  // без onStep: ни на телефон, ни на сервер из урока ничего не пишется
  mountSheet(root, { hero, rules: o.rules, tab: lesson.tab || 'fight', right: 'magic', onHome: () => {} });

  let i = 0, showing = o.mode === 'show', dead = false;
  /** Номер захода: нажали «Сам» или «Покажите» — прежний показ останавливается. */
  let run = 0;
  /** @type {Step} */ let step = steps[0];
  /** @type {Element | null} */ let target = null;
  let live = false; // шаг виден и ждёт игрока
  let tapped = false;

  const layer = el('div', 'learn');
  const ring = el('i', 'learn-ring');
  const dot = el('i', 'learn-dot');
  const bar = el('section', 'learn-bar');
  bar.setAttribute('role', 'dialog');
  bar.setAttribute('aria-label', 'Урок');
  const line = el('i', 'learn-line');
  const num = el('span', 'learn-num');
  const words = el('div', 'learn-words');
  words.setAttribute('aria-live', 'polite');
  const acts = el('div', 'learn-acts');
  bar.append(line, closeBtn(() => finish({}), 'learn-x', 'Выйти из урока'), num, words, acts);
  layer.append(ring, dot, bar);
  // внутри листа: там живут краски облика; касания полосы до жеста шторок не доходят
  for (const n of ['touchstart', 'touchmove', 'touchend']) layer.addEventListener(n, (e) => e.stopPropagation());
  (root.closest('.skin-glass, .skin-diary') || root.querySelector('.skin-glass, .skin-diary') || root).append(layer);

  const find = (/** @type {Step} */ s) => {
    if (!s.at) return null;
    const list = typeof s.at === 'string' ? [...document.querySelectorAll(s.at)] : [s.at()];
    return list.find((e) => e && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden') || null;
  };

  // ── рамка и полоса держатся за место, о котором речь ──
  let side = '';
  const place = () => {
    if (dead) return;
    requestAnimationFrame(place);
    if (target && !target.isConnected) target = find(step);
    const vv = window.visualViewport;
    const top = vv ? vv.offsetTop : 0, h = vv ? vv.height : innerHeight;
    layer.style.setProperty('--kb', `${Math.max(0, innerHeight - top - h)}px`);
    const r = target?.getBoundingClientRect();
    ring.classList.toggle('is-on', live && !!r && r.width > 0);
    if (r) {
      const p = 4;
      ring.style.transform = `translate(${r.left - p}px, ${r.top - p}px)`;
      ring.style.width = `${r.width + p * 2}px`;
      ring.style.height = `${r.height + p * 2}px`;
      ring.style.borderRadius = `${(parseFloat(getComputedStyle(/** @type {Element} */ (target)).borderTopLeftRadius) || 8) + p}px`;
    }
    // полоса там, где свободнее: сверху или снизу от нужного места
    const need = r ? (r.top - top > top + h - r.bottom ? 'top' : 'bottom') : side || 'bottom';
    if (live && need !== side) { side = need; layer.dataset.side = side; }
  };
  requestAnimationFrame(place);

  // ── слова ──
  const paint = () => {
    num.textContent = `шаг ${i + 1} из ${steps.length}`;
    line.style.transform = `scaleX(${(i + 1) / steps.length})`;
    words.replaceChildren(el('b', 'learn-say', step.say));
    if (step.more) words.append(el('span', 'learn-more', step.more));
    acts.replaceChildren();
    if (showing) acts.append(softBtn('Дальше сам', () => { showing = false; run++; dot.classList.remove('is-on'); begin(false); }));
    else if (step.act) acts.append(softBtn('Покажите', () => { demo(run, true); }));
    else acts.append(goldBtn('Дальше', () => next()));
  };

  /** Начать шаг: дождаться, пока его место появится и перестанет двигаться. @param {boolean} [hide] */
  async function begin(hide = true) {
    const mine = ++run;
    tapped = false;
    if (hide) { live = false; bar.classList.remove('is-on'); }
    step = steps[i];
    /** @type {DOMRect | null} */ let was = null;
    let still = 0;
    for (let k = 0; ; k++) {
      if (dead || mine !== run) return;
      if (steps[i].skip?.() && k > 6) { next(); return; }
      if (steps[i].or?.when()) step = /** @type {NonNullable<Step['or']>} */ (steps[i].or).step;
      if (!step.at) break;
      target = find(step);
      if (target) {
        const r = target.getBoundingClientRect();
        still = was && Math.abs(was.top - r.top) < 1 && Math.abs(was.left - r.left) < 1 && Math.abs(was.height - r.height) < 1 ? still + 1 : 0;
        was = r;
        if (still >= 2) {
          const box = scrollBox(target);
          if (box && !inside(r, box.getBoundingClientRect())) { target.scrollIntoView({ block: 'center' }); still = 0; was = null; } else break;
        }
      }
      // показ идёт сам, а кубик лежит в руке («Бросаю сам»): палец бросает его
      if (showing && k === 26) /** @type {HTMLElement | null} */ (document.querySelector('.r2-layer.is-open .r2-die'))?.click();
      await wait(80);
    }
    if (!step.at) { target = null; await wait(hide ? 260 : 0); }
    if (dead || mine !== run) return;
    live = true;
    paint();
    ring.classList.remove('is-in');
    void ring.offsetWidth;
    ring.classList.add('is-in');
    bar.classList.add('is-on');
    if (showing) demo(mine, false);
    else watch(mine);
  }

  /** Ждём, пока шаг сделают. @param {number} mine */
  async function watch(mine) {
    while (!dead && mine === run) {
      if (step.act && isDone()) { next(); return; }
      await wait(90);
    }
  }
  const isDone = () => {
    if (step.done) return step.done();
    if (step.act === 'type') return /** @type {HTMLInputElement | null} */ (target)?.value === step.text;
    return tapped;
  };

  function next() {
    if (dead) return;
    i += 1;
    if (i >= steps.length) { over(); return; }
    begin();
  }

  // ── показ: палец делает шаг сам ──
  /** @param {number} mine @param {boolean} once показать только этот шаг: игрок попросил */
  async function demo(mine, once) {
    if (once) acts.replaceChildren();
    await wait(once ? 120 : step.act ? Math.min(2600, readTime(step)) : readTime(step));
    if (dead || mine !== run) return;
    if (!step.act) { next(); return; }
    await (step.act === 'swipe' ? drag(step.dir || 'right') : press(/** @type {HTMLElement} */ (target)));
    if (step.act === 'type') await type(/** @type {HTMLInputElement} */ (target), step.text || '');
    for (let k = 0; k < 30 && !dead && mine === run && !isDone(); k++) await wait(80);
    if (!dead && mine === run) { if (once) { if (isDone()) return; paint(); } else next(); }
  }

  const at = (/** @type {number} */ x, /** @type {number} */ y) => { dot.style.transform = `translate(${x}px, ${y}px)`; };
  /** @param {HTMLElement} e */
  async function press(e) {
    if (!e) return;
    const r = e.getBoundingClientRect();
    const x = r.left + Math.min(r.width * .62, r.width - 14), y = r.top + r.height * .6;
    at(x + 34, y + 78);
    void dot.offsetWidth;
    dot.classList.add('is-on', 'is-move');
    at(x, y);
    await wait(430);
    dot.classList.add('is-down');
    e.classList.add('is-down');
    await wait(170);
    e.classList.remove('is-down');
    dot.classList.remove('is-down');
    own = true;
    if (e instanceof HTMLInputElement) e.focus({ preventScroll: true }); else e.click();
    own = false;
    tapped = true;
    await wait(160);
    dot.classList.remove('is-on', 'is-move');
  }
  /** @param {HTMLInputElement} e @param {string} text */
  async function type(e, text) {
    for (let k = 1; k <= text.length; k++) {
      e.value = text.slice(0, k);
      e.dispatchEvent(new Event('input', { bubbles: true }));
      await wait(170);
    }
    e.dispatchEvent(new Event('change', { bubbles: true }));
  }
  /** Палец ведёт шторку: события касания те же, что от настоящего пальца. @param {'right'|'left'} dir */
  async function drag(dir) {
    const w = innerWidth, y = innerHeight * .46;
    const x0 = dir === 'right' ? w * .16 : w * .84, x1 = dir === 'right' ? w * .86 : w * .14;
    dot.classList.remove('is-move');
    at(x0, y);
    const on = document.elementFromPoint(x0, y);
    if (!on) return;
    dot.classList.add('is-on');
    await wait(260);
    dot.classList.add('is-down');
    await wait(140);
    const send = (/** @type {string} */ t, /** @type {number} */ x) => {
      const ev = /** @type {any} */ (new Event(t, { bubbles: true, cancelable: true }));
      const p = { clientX: x, clientY: y, identifier: 1, target: on };
      ev.touches = t === 'touchend' ? [] : [p];
      ev.changedTouches = [p];
      own = true;
      on.dispatchEvent(ev);
      own = false;
    };
    send('touchstart', x0);
    const T = 620, t0 = performance.now();
    for (;;) {
      await new Promise((r) => { requestAnimationFrame(r); });
      const k = Math.min(1, (performance.now() - t0) / T);
      const x = x0 + (x1 - x0) * (k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k));
      at(x, y);
      send('touchmove', x);
      if (k >= 1 || dead) break;
    }
    send('touchend', x1);
    dot.classList.remove('is-down');
    await wait(120);
    dot.classList.remove('is-on');
  }

  // ── нажатия: в уроке отвечает только то, о чём речь ──
  let own = false; // событие от показа
  const guard = (/** @type {Event} */ e) => {
    if (own || !e.isTrusted) return;
    const t = e.target instanceof Element ? e.target : null;
    if (t && layer.contains(t)) return;
    const on = !!t && !!target && live && (target === t || target.contains(t));
    if (e.type === 'click') {
      if (on && step.act && !showing) { tapped = true; return; }
      // кубик ещё в руке («Бросаю сам»): его можно бросить и между шагами
      if (!live && t?.closest('.r2-layer')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    if (on && step.act && !showing) return;
    if (!live && t?.closest('.r2-layer')) return;
    const touch = e.type.startsWith('touch');
    if (touch && live && step.act === 'swipe' && !showing) return;
    if (e.type === 'touchmove' || e.type === 'touchend' || e.type === 'pointerup') { if (!touch || step.act !== 'swipe' || showing) e.stopImmediatePropagation(); return; }
    e.stopImmediatePropagation();
    if ((e.type === 'pointerdown') && live && target) {
      ring.classList.remove('is-no');
      void ring.offsetWidth;
      ring.classList.add('is-no');
    }
  };
  const EV = ['pointerdown', 'pointerup', 'mousedown', 'touchstart', 'touchmove', 'touchend', 'click'];
  for (const n of EV) window.addEventListener(n, guard, { capture: true, passive: false });

  // ── конец урока ──
  function over() {
    run++;
    live = false;
    target = null;
    const seen = showing;
    if (!seen) markDone(lesson.id);
    line.style.transform = 'scaleX(1)';
    num.textContent = seen ? 'показ окончен' : 'урок пройден';
    words.replaceChildren(el('b', 'learn-say', seen ? 'Теперь попробуйте сами' : 'Теперь вы это умеете'), el('span', 'learn-more', lesson.can || lesson.s));
    acts.replaceChildren();
    const nx = o.next;
    acts.append(softBtn('К списку', () => finish({})));
    if (seen) acts.append(goldBtn('Попробую сам', () => finish({ next: lesson, mode: 'try' })));
    else if (nx) acts.append(goldBtn('Следующий урок', () => finish({ next: nx, mode: 'try' })));
    bar.classList.add('is-on', 'is-over');
  }

  function stop() {
    dead = true;
    run++;
    for (const n of EV) window.removeEventListener(n, guard, { capture: true });
    layer.remove();
  }
  /** @param {{next?: Lesson, mode?: 'try'|'show'}} r */
  function finish(r) {
    stop();
    o.onEnd(r);
  }

  begin();
  return { stop };
}

/** Прокручиваемое место, в котором лежит элемент. @param {Element} e @returns {HTMLElement | null} */
function scrollBox(e) {
  for (let p = e.parentElement; p; p = p.parentElement) if (p.scrollHeight > p.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(p).overflowY)) return p;
  return null;
}
/** @param {DOMRect} a @param {DOMRect} b */
const inside = (a, b) => a.top >= b.top - 2 && a.bottom <= b.bottom + 2;
