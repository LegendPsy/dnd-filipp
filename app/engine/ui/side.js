// Левая шторка листа (Алексей 2026-12-12): свайп вправо на любом окне — все броски сразу, одним нажатием
// (инициатива, проверки, спасброски, навыки) и умения, которые меняют броски. Свайп влево (или нажатие мимо) закрывает.
// Языков-ручек нет: шторка выезжает из корешка дневника, её правый край — тот же кожаный корешок.
// В облике зверя это шторка облика: числа зверя из ядра (sheet.form), бросок идёт как у зверя; за себя — выйти из облика.

import { ABILITIES, ABILITY_NAMES, SKILLS } from '../format/dict.js';
import { signed, ABILITY_OF } from './words.js';
import { el, btn, modeRow, rerollOffer, addOffer, diceText } from './tabs/parts.js';
import { formNow } from './form.js';
import { historySheet } from './history.js';

/** Умения «на броски» из правил: преимущество на к20, кость к броску, переброс проваленного. */
const ROLL_WHEN = ['fail-check', 'fail-save', 'check-or-save', 'adv-roll', 'other-roll', 'check', 'save'];
const WHEN_TEXT = /** @type {Record<string, string>} */ ({
  'fail-check': 'после проваленной проверки', 'fail-save': 'после проваленного спасброска', 'check-or-save': 'к проверке или спасброску',
  'adv-roll': 'к броску', 'other-roll': 'к чужому броску', check: 'к проверке', save: 'к спасброску',
});

/**
 * @param {any} rules @param {any} sheet
 * @returns {Array<{id: string, n: string, when: string, left?: number, max?: number, now: boolean}>}
 */
function rollActs(rules, sheet) {
  const out = [];
  for (const a of sheet.acts || []) {
    const def = rules.acts?.get?.(a.id)?.a;
    if (!def) continue;
    const advMod = (def.eff?.mods || []).some((/** @type {any} */ m) => typeof m.k === 'string' && /^adv\.(d20|check|save|skill|init)/.test(m.k));
    const when = /** @type {string[]} */ ([]).concat(def.when ?? []).find((w) => ROLL_WHEN.includes(w));
    if (!advMod && def.hook !== 'add-to-roll' && !when) continue;
    const res = sheet.res?.[a.res || a.id];
    out.push({
      id: a.id, n: def.n || a.src?.n || a.id, when: when ? WHEN_TEXT[when] : advMod ? 'преимущество' : 'кость к броску',
      left: res?.left, max: res?.max, now: advMod && !when,
    });
  }
  return out;
}

/**
 * Подключить шторку к листу: жест и слой. Возвращает {open, close, get isOpen}.
 * @param {HTMLElement} app корень листа (.sheet)
 * @param {any} ctx
 */
export function mountSide(app, ctx) {
  const layer = el('div', 'side-layer');
  layer.hidden = true;
  const dim = el('div', 'side-dim');
  const panel = el('aside', 'side');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Все броски');
  const body = el('div', 'side-body');
  panel.append(body, el('i', 'side-spine'));
  layer.append(dim, panel);
  app.append(layer);

  let open = false;
  const close = () => {
    if (!open) return;
    open = false;
    layer.classList.remove('is-open');
    setTimeout(() => { if (!open) { layer.hidden = true; body.replaceChildren(); } }, 260);
  };
  const show = () => {
    draw();
    layer.hidden = false;
    open = true;
    fit();
    document.fonts?.ready.then(() => { if (open) fit(); });
    requestAnimationFrame(() => requestAnimationFrame(() => { if (open) layer.classList.add('is-open'); }));
  };
  dim.addEventListener('click', close);

  /** Длинное название навыка («Проницательность») уменьшается само, пока не встанет рядом с числом; слова не режем. */
  const fit = () => {
    for (const b of /** @type {NodeListOf<HTMLElement>} */ (body.querySelectorAll('.side-r'))) {
      const t = /** @type {HTMLElement} */ (b.querySelector('.side-r-t'));
      const v = /** @type {HTMLElement} */ (b.querySelector('.side-r-v'));
      t.style.fontSize = '';
      b.classList.remove('is-wide');
      const over = () => t.getBoundingClientRect().right > v.getBoundingClientRect().left - 3;
      let px = parseFloat(getComputedStyle(t).fontSize);
      while (over() && px > 11.5) { px -= 0.5; t.style.fontSize = px + 'px'; }
      // не встало и мелким шрифтом — кнопка во всю ширину, шрифт обычный
      if (over()) { t.style.fontSize = ''; b.classList.add('is-wide'); }
    }
    panel.dataset.fit = '1';
  };

  function draw() {
    const s = ctx.sheet;
    const f = formNow(ctx);
    const n = f ? f : s;
    panel.classList.toggle('is-form', !!f);
    body.replaceChildren();

    // шапка: свой лист или лист облика
    const head = el('header', 'side-head');
    if (f) {
      const pic = el('i', `side-pic bst-${ctx.hero.state?.form?.id}`);
      const t = el('div', 'side-t');
      t.append(el('h2', 'side-title', f.n), el('div', 'side-sub', 'Ты в облике: броски зверя'));
      head.append(pic, t);
    } else {
      const t = el('div', 'side-t');
      t.append(el('h2', 'side-title', 'Все броски'), el('div', 'side-sub', ctx.hero.who?.name || ''));
      // история бросков (идея 3): в шапке справа, высоту списка не отнимает
      const hist = btn('side-hist', () => { close(); historySheet(ctx); });
      hist.textContent = 'История';
      hist.setAttribute('aria-label', 'История бросков');
      head.append(t, hist);
    }
    body.append(head);
    body.append(modeRow(ctx, () => { draw(); fit(); }));

    // итог броска наверху, под ним предложения умений (переброс, кость)
    const result = el('div', 'side-out');
    result.setAttribute('aria-live', 'polite');
    const offer = el('div', 'rr-box side-offer');

    /** @param {string} name @param {any} cmd @param {HTMLElement} b */
    const roll = (name, cmd, b) => {
      const insp = ctx.ui.insp && !ctx.hero.house?.rules?.insp_any && (cmd.t === 'roll.check' || cmd.t === 'roll.save') ? { insp: true } : {};
      const res = ctx.play({ ...cmd, ...(ctx.adv ? { adv: ctx.adv } : {}), ...insp });
      if (!res.no && insp.insp) ctx.ui.insp = false;
      result.replaceChildren();
      offer.replaceChildren();
      for (const x of body.querySelectorAll('.is-rolled')) x.classList.remove('is-rolled');
      if (res.no) { result.append(el('span', 'roll-no', res.no.n)); return; }
      const ev = res.events.find((/** @type {any} */ e) => e.t === 'roll');
      if (!ev) return;
      b.classList.add('is-rolled');
      result.append(el('span', 'side-out-n', name), el('b', 'side-out-v', String(ev.total)), el('small', 'side-out-d', diceText(ev)));
      if (cmd.t === 'roll.save' || cmd.t === 'roll.check') {
        const t = cmd.t === 'roll.save' ? 'fail-save' : 'fail-check';
        rerollOffer(ctx, offer, ev.id, t);
        addOffer(ctx, offer, ev.id, t);
      }
    };
    /** @param {string} cls @param {string} name @param {number} v @param {any} cmd @param {number} [prof] */
    const rb = (cls, name, v, cmd, prof) => {
      const b = btn('side-r ' + cls, () => roll(name, cmd, b));
      const nm = el('span', 'side-r-n');
      if (prof !== undefined) nm.append(el('i', 'prof prof-' + String(prof).replace('.', '_')));
      nm.append(el('span', 'side-r-t', name));
      b.append(nm, el('b', 'side-r-v', signed(v)));
      return b;
    };
    body.append(result, offer);

    const init = f ? f.mod.dex + (s.init - s.mod.dex) : s.init;
    const top = el('div', 'side-row');
    top.append(rb('is-init', 'Инициатива', init, { t: 'roll.init' }));
    body.append(top);

    for (const ab of ABILITIES) {
      const box = el('section', 'side-ab');
      box.dataset.ab = ab;
      const hd = el('div', 'side-ab-h');
      hd.append(el('b', 'side-ab-score', String(n.scores[ab])), el('span', 'side-ab-n', ABILITY_NAMES[ab]));
      box.append(hd);
      const grid = el('div', 'side-grid');
      const check = f ? f.mod[ab] + ((s.checks?.[ab] ?? s.mod[ab]) - s.mod[ab]) : s.checks?.[ab] ?? s.mod[ab];
      grid.append(rb('is-check', 'Проверка', check, { t: 'roll.check', ab }));
      grid.append(rb('is-save', 'Спасбросок', n.saves[ab].v, { t: 'roll.save', ab }, n.saves[ab].prof ? 1 : 0));
      for (const [id, x] of Object.entries(SKILLS)) {
        if (x.ab !== ab) continue;
        const k = n.skills[id];
        const b = rb('is-skill', x.n, k.v, { t: 'roll.check', ab, skill: id }, k.prof);
        b.dataset.skill = id;
        b.setAttribute('aria-label', `${x.n} (${ABILITY_OF[ab]}) ${signed(k.v)}`);
        grid.append(b);
      }
      box.append(grid);
      body.append(box);
    }

    // умения, которые меняют броски: те, что дают преимущество сейчас, — кнопкой; «после провала» — подсказкой,
    // их предложение само появится под проваленным броском
    const acts = rollActs(ctx.rules, s);
    if (acts.length) {
      const sec = el('section', 'side-acts');
      sec.append(el('h3', 'side-h', 'Умения на броски'));
      for (const a of acts) {
        const left = a.left !== undefined ? ` · осталось ${a.left}${a.max ? ` из ${a.max}` : ''}` : '';
        if (a.now) {
          const b = btn('side-act', () => {
            const r = ctx.play({ t: 'use', act: a.id });
            if (r.no) { b.replaceWith(el('p', 'roll-no', r.no.n)); return; }
            ctx.redraw();
            draw();
            fit();
          });
          b.dataset.act = a.id;
          b.append(el('b', '', a.n), el('span', '', `${a.when}${left}`));
          if (a.left === 0) b.disabled = true;
          sec.append(b);
        } else {
          const p = el('div', 'side-act is-info');
          p.dataset.act = a.id;
          p.append(el('b', '', a.n), el('span', '', `${a.when}${left}`));
          sec.append(p);
        }
      }
      body.append(sec);
    }
    if (f) body.append(el('p', 'side-note', 'Чтобы бросить за себя, вернись в свой облик (окно «Бой»).'));
  }

  // ── жест: горизонтальный свайп, который не мешает прокрутке, вкладкам и полям ввода ──
  let x0 = 0, y0 = 0, t0 = 0, track = false;
  /** Можно ли начинать жест с этого места. @param {EventTarget|null} t */
  const free = (t) => {
    if (!(t instanceof Element)) return true;
    if (t.closest('input, textarea, select, .drawer-layer:not([hidden]) .drawer')) return false;
    // элемент с горизонтальной прокруткой оставляем пальцу
    for (let e = /** @type {Element|null} */ (t); e && e !== app; e = e.parentElement) {
      if (e.scrollWidth > e.clientWidth + 2) {
        const ox = getComputedStyle(e).overflowX;
        if (ox === 'auto' || ox === 'scroll') return false;
      }
    }
    return true;
  };
  app.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) { track = false; return; }
    const p = e.touches[0];
    track = free(e.target);
    x0 = p.clientX; y0 = p.clientY; t0 = Date.now();
  }, { passive: true });
  app.addEventListener('touchend', (e) => {
    if (!track) return;
    track = false;
    const p = e.changedTouches[0];
    const dx = p.clientX - x0, dy = p.clientY - y0;
    // быстрый уверенный жест вбок: не меньше 60 точек и вдвое больше, чем вверх-вниз
    if (Math.abs(dx) < 60 || Math.abs(dx) < 2 * Math.abs(dy) || Date.now() - t0 > 700) return;
    if (dx > 0 && !open) { if (ctx.drawer.open) return; show(); }
    else if (dx < 0 && open) close();
  }, { passive: true });

  return { open: show, close, get isOpen() { return open; } };
}
