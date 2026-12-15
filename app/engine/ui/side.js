// Левая шторка листа (Алексей 2026-12-12): свайп вправо на любом окне — все броски сразу, одним нажатием
// (инициатива, проверки, спасброски, навыки) и умения, которые меняют броски. Свайп влево (или нажатие мимо) закрывает.
// Сам жест общий для обеих шторок: engine/ui/swipe.js.
// Языков-ручек нет: шторка выезжает из корешка дневника, её правый край — тот же кожаный корешок.
// В облике зверя это шторка облика: числа зверя из ядра (sheet.form), бросок идёт как у зверя; за себя — выйти из облика.

import { ABILITIES, ABILITY_NAMES, SKILLS } from '../format/dict.js';
import { signed, ABILITY_OF } from './words.js';
import { el, btn, modeRow, rerollOffer, diceText, armedRolls } from './tabs/parts.js';
import { rollInfo } from '../core/rolls.js';
import { AFTER_ROLL } from '../core/offers.js';
import { formNow } from './form.js';
import { abilityTexts, skillTexts, ROLLS_FOOT } from '../../texts/ru/rolls.js';
import { ruleTips } from '../../texts/ru/rules.js';
import { hasDesc } from './desc.js';
import { resPipsEl } from './res.js';

/** Свои броски, к которым умение можно применить после броска (чужие броски — «Подчинение удачи» — в шторке не к месту). */
const ROLL_WHEN = ['fail-check', 'fail-save', 'check-or-save', 'check', 'save'];
const WHEN_TEXT = /** @type {Record<string, string>} */ ({
  'fail-check': 'после проваленной проверки', 'fail-save': 'после проваленного спасброска', 'check-or-save': 'к проверке или спасброску',
  check: 'к проверке', save: 'к спасброску',
});
/** Изменения, которые меняют к20 проверок и спасбросков: преимущество, «не ниже», прибавка (атаки — на «Бою»). */
const NOW_MOD = /^(adv\.(d20|check|save|skill|init|death)|roll\.min\.|(save|check|skill)\.(all|str|dex|con|int|wis|cha|[a-z]+)$|init$)/;
const NOT_NOW = /^(save|check|skill)\.(prof|exp|or|half|fail)/;

/**
 * Усиления бросков героя. now: включается кнопкой сейчас (преимущество, прибавка к проверкам или спасброскам);
 * иначе — само предложит себя после броска (переброс, кость, ещё к20, провал стал успехом).
 * Умение вещи подписано именем вещи («Зелье героизма»), а не действием («Выпить»).
 * @param {any} rules @param {any} sheet
 * @returns {Array<{id: string, n: string, when: string, left?: number, max?: number, now: boolean, item: boolean, res?: string}>}
 */
export function rollActs(rules, sheet) {
  const out = [];
  for (const a of sheet.acts || []) {
    const def = rules.acts?.get?.(a.id)?.a;
    if (!def || def.cost === 'auto') continue;
    const nowMod = (def.eff?.mods || []).some((/** @type {any} */ m) => typeof m.k === 'string' && NOW_MOD.test(m.k) && !NOT_NOW.test(m.k));
    const when = /** @type {string[]} */ ([]).concat(def.when ?? []).find((w) => ROLL_WHEN.includes(w));
    const after = !!when && (def.hook === 'reroll-fail' || AFTER_ROLL.has(def.hook));
    if (!(nowMod && !when) && !after) continue;
    const res = sheet.res?.[a.res || a.id];
    const item = a.src?.kind === 'item';
    out.push({
      id: a.id, n: (item ? a.src.n : def.n) || def.n || a.src?.n || a.id, when: when ? WHEN_TEXT[when] : 'к броску',
      left: res?.left, max: res?.max, now: nowMod && !when, item, res: res ? a.res || a.id : undefined,
    });
  }
  return out;
}

/**
 * Подключить шторку к листу (слой; жест — swipe.js). Возвращает {open, close, get isOpen}.
 * Раскладка (Алексей 2026-12-12): всё помещается на экран без прокрутки. Наверху Инициатива и режим броска,
 * ниже шесть блоков характеристик (кнопка с названием — проверка, рядом спасбросок, под ними навыки; нечётный
 * последний навык во всю ширину блока). Усиления бросков — отдельный светящийся блок: влезает — под бросками,
 * не влезает — на второй странице той же шторки, а его шапка выглядывает снизу первой; страницы листаются
 * одним движением (прилипание прокрутки).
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
  // итог броска и предложения умений (переброс, кость): плашка поверх верха шторки, только после броска
  const float = el('div', 'side-float');
  const result = el('div', 'side-out');
  result.setAttribute('aria-live', 'polite');
  const offer = el('div', 'rr-box side-offer');
  float.append(result, offer);
  float.addEventListener('click', (e) => {
    if (/** @type {HTMLElement} */ (e.target).closest('button')) return;
    float.classList.remove('is-on');
  });
  panel.append(body, float, el('i', 'side-spine'));
  layer.append(dim, panel);
  app.append(layer);
  // «i» блока (Алексей 2026-12-13): шторка описаний листа поверх левой шторки, оттуда же можно бросить.
  // Шторка та же, что у листа (ctx.drawer): пока левая шторка открыта, она поднимается над ней (.is-side-open)
  const info = {
    /** @param {import('./drawer.js').DrawerSpec} spec */
    show(spec) {
      ctx.drawer.show({ ...spec, cls: 'side-info-sheet' });
    },
    hide() { ctx.drawer.hide(); },
  };

  let open = false;
  const clearOut = () => { result.replaceChildren(); offer.replaceChildren(); float.classList.remove('is-on'); };
  /** В шторке что-то бросили: лист под ней (вдохновение, ресурсы) перерисуется после закрытия. */
  let played = false;
  const close = () => {
    if (!open) return;
    open = false;
    if (played) { played = false; ctx.redraw(); }
    const tall = app.querySelector(':scope > .drawer-layer .side-info-sheet');
    if (tall) info.hide();
    app.classList.remove('is-side-open');
    layer.classList.remove('is-open');
    setTimeout(() => { if (!open && !peeked) { layer.hidden = true; body.replaceChildren(); clearOut(); } }, 260);
  };
  /** Палец ведёт закрытую шторку (swipe.js): содержимое готово, слой виден, шторка ещё за краем. */
  let peeked = false;
  const prep = () => {
    if (open || peeked) return;
    peeked = true;
    clearOut();
    draw();
    layer.hidden = false;
    layout();
    document.fonts?.ready.then(() => { if (peeked) layout(); });
  };
  const unprep = () => {
    if (!peeked || open) return;
    peeked = false;
    layer.hidden = true; body.replaceChildren(); clearOut();
  };
  const show = () => {
    if (peeked) {
      // уже выглядывает за пальцем: только сменить состояние в этом же кадре, переход идёт от места пальца
      peeked = false;
      open = true;
      app.classList.add('is-side-open');
      layer.classList.add('is-open');
      return;
    }
    clearOut();
    draw();
    layer.hidden = false;
    open = true;
    app.classList.add('is-side-open');
    layout();
    document.fonts?.ready.then(() => { if (open) layout(); });
    requestAnimationFrame(() => requestAnimationFrame(() => { if (open) layer.classList.add('is-open'); }));
  };
  dim.addEventListener('click', close);
  addEventListener('resize', () => { if (open) layout(); });
  body.addEventListener('scroll', () => body.classList.toggle('is-p2', body.scrollTop > 40), { passive: true });

  /** Длинное название навыка («Проницательность») уменьшается само, пока не встанет рядом с числом; слова не режем. */
  const fit = () => {
    for (const b of /** @type {NodeListOf<HTMLElement>} */ (body.querySelectorAll('.side-r'))) {
      const t = /** @type {HTMLElement} */ (b.querySelector('.side-r-t'));
      const v = /** @type {HTMLElement} */ (b.querySelector('.side-r-v'));
      t.style.fontSize = '';
      b.classList.remove('is-wide');
      const over = () => t.getBoundingClientRect().right > v.getBoundingClientRect().left - 3;
      let px = parseFloat(getComputedStyle(t).fontSize);
      while (over() && px > 11) { px -= 0.5; t.style.fontSize = px + 'px'; }
      // не встало и мелким шрифтом — кнопка во всю ширину блока, шрифт обычный
      if (over()) { t.style.fontSize = ''; b.classList.add('is-wide'); }
    }
  };

  /** Одна страница, если всё влезает; иначе две: усиления уезжают на вторую. */
  const layout = () => {
    const p1 = body.querySelector('.side-p1'), p2 = body.querySelector('.side-p2'), boost = body.querySelector('.side-boost');
    panel.classList.remove('is-two');
    body.classList.remove('is-p2');
    body.scrollTop = 0;
    if (boost && p1) p1.append(boost);
    fit();
    if (boost && p2 && body.scrollHeight > body.clientHeight + 1) {
      panel.classList.add('is-two');
      p2.append(boost);
      fit();
    }
    panel.dataset.pages = panel.classList.contains('is-two') ? '2' : '1';
    panel.dataset.fit = '1';
  };

  /** Какой это бросок — чтобы найти его кнопку после перерисовки. @param {any} cmd */
  const keyOf = (cmd) => `${cmd.t}-${cmd.ab || ''}-${cmd.skill || ''}`;

  function draw() {
    const s = ctx.sheet;
    const f = formNow(ctx);
    const n = f ? f : s;
    panel.classList.toggle('is-form', !!f);
    body.replaceChildren();
    const p1 = el('div', 'side-page side-p1');
    const p2 = el('div', 'side-page side-p2');
    body.append(p1, p2);

    // в облике зверя — строка облика: числа и броски зверя
    if (f) {
      const fh = el('div', 'side-form');
      fh.append(el('i', `side-pic bst-${ctx.hero.state?.form?.id}`));
      const t = el('div', 'side-t');
      t.append(el('b', 'side-title', f.n), el('span', 'side-sub', 'броски зверя; за себя — выйти из облика в окне «Бой»'));
      fh.append(t);
      p1.append(fh);
    }

    /** @param {string} name @param {any} cmd @param {HTMLElement} b */
    const roll = (name, cmd, b) => {
      const insp = ctx.ui.insp && !ctx.hero.house?.rules?.insp_any && (cmd.t === 'roll.check' || cmd.t === 'roll.save') ? { insp: true } : {};
      const armedBefore = armedRolls(ctx).map((x) => x.id).join();
      // в лотке к броску применили умение до броска — бросок прошёл заново, итог показывается той же функцией
      const shown = shownOf(name, cmd, b, armedBefore, insp);
      const res = ctx.play({ ...cmd, ...(ctx.adv ? { adv: ctx.adv } : {}), ...insp }, (r2) => shown(r2, false));
      shown(res, true);
    };
    /**
     * Итог броска в шторке (и после повтора из лотка).
     * @param {string} name @param {any} cmd @param {HTMLElement} b0 @param {string} armedBefore @param {any} insp
     * @returns {(res: any, first: boolean) => void}
     */
    const shownOf = (name, cmd, b0, armedBefore, insp) => (res, first) => {
      let b = b0;
      // «на следующий бросок» (Поток хаоса, Указание) ушло с этим броском: переключатель и знаки у бросков — заново
      // «Отменить бросок» в лотке: всё вернулось как до нажатия — шторка заново
      if (res.cancelled || (!res.no && armedRolls(ctx).map((x) => x.id).join() !== armedBefore)) {
        ctx.redraw();
        draw();
        layout();
        b = /** @type {HTMLElement} */ (body.querySelector(`.side-r[data-k="${keyOf(cmd)}"]`) || b);
      }
      if (!res.no) played = true;
      if (!res.no && insp.insp && first) ctx.ui.insp = false;
      if (res.cancelled && insp.insp) ctx.ui.insp = true;
      clearOut();
      for (const x of body.querySelectorAll('.is-rolled')) x.classList.remove('is-rolled');
      if (res.no) { result.append(el('span', 'roll-no', res.no.n)); float.classList.add('is-on'); return; }
      const ev = res.events.find((/** @type {any} */ e) => e.t === 'roll');
      if (!ev) return;
      b.classList.add('is-rolled');
      result.append(el('span', 'side-out-n', name), el('b', 'side-out-v', String(ev.total)), el('small', 'side-out-d', diceText(ev)));
      if (cmd.t === 'roll.save' || cmd.t === 'roll.check') {
        const t = cmd.t === 'roll.save' ? 'fail-save' : 'fail-check';
        rerollOffer(ctx, offer, ev.id, t);
      }
      float.classList.add('is-on');
    };
    /**
     * @param {string} cls @param {string} label @param {number} v @param {any} cmd
     * @param {number} [prof] @param {string} [out] подпись итога, если не совпадает с надписью
     */
    const rb = (cls, label, v, cmd, prof, out) => {
      const b = btn('side-r ' + cls, () => roll(out || label, cmd, b));
      b.dataset.k = keyOf(cmd);
      const nm = el('span', 'side-r-n');
      if (prof !== undefined) nm.append(el('i', 'prof prof-' + String(prof).replace('.', '_')));
      nm.append(el('span', 'side-r-t', label));
      const val = el('b', 'side-r-v', signed(v));
      // бросок пойдёт с преимуществом, помехой или костью сам: на кнопке знак не рисуем (Алексей: «грязно»),
      // ярко горит сам переключатель режима; здесь только пометка для подсказки и проверок
      const m = autoMark(cmd);
      if (m) { b.dataset.adv = String(m.adv); if (m.why) b.title = m.why; }
      b.append(nm, val);
      return b;
    };
    /** Что ядро само добавит к броску: преимущество или помеха и прибавки костями. @param {any} cmd */
    const autoMark = (cmd) => {
      const q = cmd.t === 'roll.init' ? { kind: 'init' } : cmd.t === 'roll.save' ? { kind: 'save', ab: cmd.ab }
        : cmd.skill ? { kind: 'skill', skill: cmd.skill } : { kind: 'check', ab: cmd.ab };
      const info = rollInfo(ctx.sheet, /** @type {any} */ (q));
      const plus = info.dice.map((/** @type {any} */ d) => (String(d.f).startsWith('-') ? '−' : '+') + String(d.f).replace(/^-/, '').replace(/^1d/, 'к').replace(/(\d+)d/, '$1к'));
      if (!info.adv && !plus.length) return null;
      const names = [...info.why.adv, ...info.why.dis, ...info.dice].map((/** @type {any} */ x) => x.src?.n || x.src?.id).filter(Boolean);
      return { adv: info.adv, text: [info.adv > 0 ? '▲' : info.adv < 0 ? '▼' : '', ...plus].filter(Boolean).join(' '), why: [...new Set(names)].join(', ') };
    };

    /** Маленькое «i»: не бросает, а открывает описание. @param {string} label @param {() => void} fn */
    const infoBtn = (label, fn) => {
      const b = btn('side-i', fn);
      b.textContent = 'i';
      b.setAttribute('aria-label', label);
      return b;
    };
    /**
     * Строка шторки описаний: название, когда нужен бросок, и число — та же кнопка, что в шторке (бросает она).
     * @param {string} n @param {string} text @param {HTMLElement} src кнопка броска в шторке
     * @param {number} [prof] @param {boolean} [main]
     */
    const infoRow = (n, text, src, prof, main) => {
      const r = el('div', 'si-row' + (main ? ' is-main' : ''));
      const nm = el('div', 'si-n');
      if (prof !== undefined) nm.append(el('i', 'prof prof-' + String(prof).replace('.', '_')));
      nm.append(el('span', '', n));
      const go = btn('si-go', () => { info.hide(); src.click(); });
      go.textContent = /** @type {HTMLElement} */ (src.querySelector('.side-r-v')).firstChild?.textContent || '';
      go.setAttribute('aria-label', `Бросить: ${n} ${go.textContent}`);
      r.append(nm, go);
      if (text) r.append(el('div', 'si-t', text));
      return r;
    };

    // строка наверху: Инициатива одной кнопкой и режим броска
    const init = f ? f.mod.dex + (s.init - s.mod.dex) : s.init;
    const top = el('div', 'side-top');
    const initB = rb('is-init', 'Инициатива', init, { t: 'roll.init' });
    const initW = el('span', 'side-init');
    initW.append(initB, infoBtn('Что такое инициатива', () => info.show({
      title: 'Инициатива', sub: ruleTips.init.s,
      body: (box) => {
        for (const t of ruleTips.init.f.split('\n')) box.append(el('p', 'drawer-text', t));
        box.append(infoRow('Бросить инициативу', '', initB, undefined, true));
      },
    })));
    top.append(initW, modeRow(ctx, () => { draw(); layout(); }, { compact: true }));
    p1.append(top);

    for (const ab of ABILITIES) {
      const box = el('section', 'side-ab');
      box.dataset.ab = ab;
      const grid = el('div', 'side-grid');
      const check = f ? f.mod[ab] + ((s.checks?.[ab] ?? s.mod[ab]) - s.mod[ab]) : s.checks?.[ab] ?? s.mod[ab];
      const name = ABILITY_NAMES[ab];
      const chk = rb('is-check', name, check, { t: 'roll.check', ab }, undefined, `Проверка: ${name}`);
      chk.setAttribute('aria-label', `Проверка: ${name} ${signed(check)}`);
      chk.dataset.score = String(n.scores[ab]);
      grid.append(chk);
      const sv = rb('is-save', 'Спасбросок', n.saves[ab].v, { t: 'roll.save', ab }, n.saves[ab].prof ? 1 : 0, `Спасбросок: ${name}`);
      sv.setAttribute('aria-label', `Спасбросок: ${name} ${signed(n.saves[ab].v)}`);
      grid.append(sv);
      for (const [id, x] of Object.entries(SKILLS)) {
        if (x.ab !== ab) continue;
        const k = n.skills[id];
        const b = rb('is-skill', x.n, k.v, { t: 'roll.check', ab, skill: id }, k.prof);
        b.dataset.skill = id;
        b.setAttribute('aria-label', `${x.n} (${ABILITY_OF[ab]}) ${signed(k.v)}`);
        grid.append(b);
      }
      // свободное место делится между блоками по числу строк: кнопки ровно выше на любом телефоне
      const rows = Math.ceil(grid.children.length / 2);
      box.style.flexGrow = String(rows);
      box.style.maxHeight = rows * 46 + 'px';
      box.append(grid);
      const tx = abilityTexts[ab];
      box.append(infoBtn(`Что значит ${name}`, () => info.show({
        title: `${name} ${n.scores[ab]}`, sub: tx.lead,
        body: (sb) => {
          sb.append(infoRow('Проверка', tx.chk, chk, undefined, true));
          sb.append(infoRow('Спасбросок', tx.sv, sv, n.saves[ab].prof ? 1 : 0));
          for (const b of /** @type {NodeListOf<HTMLElement>} */ (grid.querySelectorAll('.is-skill'))) {
            const id = /** @type {string} */ (b.dataset.skill);
            sb.append(infoRow(SKILLS[id].n, skillTexts[id], b, n.skills[id].prof));
          }
          sb.append(el('p', 'si-foot', ROLLS_FOOT));
        },
      })));
      p1.append(box);
    }

    // усиления бросков: свой вид; «сейчас» — кнопкой, «после провала» — пунктиром, предложат себя сами под броском
    // Превращение и Истинный полиморф: свои умения уходят до возвращения облика
    const poly = !!f && ctx.rules.spells.get(f.via)?.form?.kind === 'poly';
    const acts = poly ? [] : rollActs(ctx.rules, s);
    if (acts.length) {
      const boost = el('section', 'side-boost');
      const hd = el('div', 'side-bh');
      const nNow = acts.filter((a) => a.now).length;
      const go = btn('side-go', () => {
        const at2 = body.classList.contains('is-p2');
        /** @type {HTMLElement} */ (body.querySelector(at2 ? '.side-p1' : '.side-p2')).scrollIntoView({ behavior: 'smooth' });
      });
      go.append(el('i', ''), el('span', 'side-go-1', 'Открыть'), el('span', 'side-go-2', 'Назад'));
      hd.append(el('b', 'side-bt', 'Усиления бросков'), el('span', 'side-bn', String(acts.length)), go);
      hd.addEventListener('click', (e) => {
        if (/** @type {HTMLElement} */ (e.target).closest('button') || !panel.classList.contains('is-two') || body.classList.contains('is-p2')) return;
        /** @type {HTMLElement} */ (body.querySelector('.side-p2')).scrollIntoView({ behavior: 'smooth' });
      });
      boost.append(hd);
      /** @param {string} title @param {typeof acts} list */
      const group = (title, list) => {
        if (!list.length) return;
        const g = el('div', 'side-pills');
        for (const a of list) {
          const left = a.left !== undefined ? `${a.left}${a.max ? ` из ${a.max}` : ''}` : '';
          const armed = a.now && armedRolls(ctx).some((x) => x.id === a.id);
          if (armed) {
            // включено на следующий бросок: нажатие отменяет, использование возвращается
            const b = btn('side-act is-armed', () => {
              ctx.play({ t: 'act.end', id: a.id });
              ctx.redraw();
              draw();
              layout();
            });
            b.dataset.act = a.id;
            b.setAttribute('aria-pressed', 'true');
            b.append(el('b', '', a.n), el('span', '', 'включено · отменить'));
            g.append(b);
          } else if (a.now) {
            const b = btn('side-act', () => {
              const r = ctx.play({ t: 'use', act: a.id });
              if (r.no) { clearOut(); result.append(el('span', 'roll-no', r.no.n)); float.classList.add('is-on'); return; }
              ctx.redraw();
              draw();
              layout();
            });
            b.dataset.act = a.id;
            b.append(el('b', '', a.n));
            const rr = a.res ? ctx.sheet.res?.[a.res] : null;
            if (rr && a.res) b.append(resPipsEl(a.res, rr));
            else if (left) b.append(el('span', '', left));
            if (a.left === 0) b.disabled = true;
            g.append(b);
          } else {
            // само не применяется — нажатие открывает описание умения (справка шторкой листа, «Назад» сюда)
            const p = el('div', 'side-act is-info');
            p.dataset.act = a.id;
            if (hasDesc(ctx, 'act:' + a.id)) {
              p.dataset.desc = 'act:' + a.id;
              p.setAttribute('role', 'button');
              p.tabIndex = 0;
              p.classList.add('is-read');
            }
            const rq = a.res ? ctx.sheet.res?.[a.res] : null;
            p.append(el('b', '', a.n), el('span', '', `${a.when}${left && !rq ? ` · ${left}` : ''}`));
            if (rq && a.res) p.append(resPipsEl(a.res, rq));
            g.append(p);
          }
        }
        boost.append(el('div', 'side-lab', title), g);
      };
      group('Умения', acts.filter((a) => a.now && !a.item));
      group('Предметы', acts.filter((a) => a.now && a.item));
      group('Сами предложат себя после броска', acts.filter((a) => !a.now));
      boost.dataset.now = String(nNow);
      p1.append(boost);
    }
  }

  return { open: show, close, get isOpen() { return open; }, panel, dim, prep, unprep };
}
