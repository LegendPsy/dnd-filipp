// Вкладка «Поле боя» (замысел Алексея 2026-12-11; видна только в бою, место «Общения»).
// Сверху враги медальонами (хиты полоской, метки и состояния знаком), «+» добавляет пачку: сколько, одинаковые или разные.
// Посередине записка о выбранном: у врага — КД, что на нём, и чем вы по нему бьёте с итогом урона и добавками
// (Сглаз, Метка охотника); у союзника — что на нём и что из вашего ему сейчас подходит (лечить, снять состояние, усилить).
// Снизу союзники медальонами с хитами и КД. Второе нажатие на медальон — шторка: хиты, состояния, имя, «ушёл».
// Экран ничего не считает: урон по цели, сопротивления, что подходит союзнику — решает ядро (foes.js, allies.js, offers.js).
// Живой связи с сопартийцами пока нет: союзников записывают руками; формат записи под неё уже заложен (allies.js).

import { CONDITIONS, DAMAGE, CREATURE_TYPES } from '../../format/dict.js';
import { allyOffersOf, hitPlan, moments } from '../../core/offers.js';
import { allyView } from '../../core/allies.js';
import { roman, signed } from '../words.js';
import { dice } from './bag.js';
import { el, btn, say } from './parts.js';
import { AB_SAVE, COST_WORDS, askNeed, costSign, dmgWord, noLine, numField } from './fight.js';
import { dmgMark, condMark } from '../marks.js';

/** Сколько врагов в пачке можно выбрать кнопками. */
const COUNTS = [1, 2, 3, 4, 5, 6, 8, 10];

/** Состояния, которые отмечают на цели и союзнике (истощение — только у героя). */
const CONDS = Object.keys(CONDITIONS).filter((k) => k !== 'exhaustion');

/** Состояние словами со строчной: «сбит с ног». @param {string} k */
const condWord = (k) => (CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (k)] || k).toLowerCase();

/**
 * @param {HTMLElement} pane
 * @param {import('../sheet.js').SheetCtx} ctx
 */
export function mountField(pane, ctx) {
  const box = el('div', 'field');
  pane.append(box);
  const round = ctx.hero.state?.turn?.round || 0;
  const head = el('div', 'fd-head');
  head.append(el('h2', 'fd-title', 'Поле боя'), el('span', 'fd-round', round ? `Раунд ${round}` : 'бой начался'));
  box.append(head);
  box.append(sectionHead('Враги'), foesRow(ctx));
  box.append(noteCard(ctx));
  box.append(sectionHead('Союзники'), alliesRow(ctx));
}

/** Заголовок раздела с линией. @param {string} t */
function sectionHead(t) {
  const h = el('div', 'fd-sec');
  h.append(el('h3', 'fd-sec-t', t), el('span', 'fd-sec-line'));
  return h;
}

// ——— медальоны ———

/**
 * Медальон: круг с буквой, знак на круге, имя, полоска хитов (и КД щитом).
 * @param {{n: string, hp?: {cur:number, max:number, temp?:number}, ac?: number, badge?: string, down?: boolean, on?: boolean, kind: 'foe'|'ally', id: string}} o
 * @param {() => void} onTap
 */
function medal(o, onTap) {
  const b = btn('fd-medal', onTap);
  b.dataset[o.kind] = o.id;
  if (o.on) { b.classList.add('is-on'); b.setAttribute('aria-pressed', 'true'); }
  if (o.down) b.classList.add('is-down');
  const face = el('span', 'fd-face');
  face.append(el('b', 'fd-letter', (o.n.trim().charAt(0) || '?').toUpperCase()));
  if (o.badge) face.append(el('span', 'fd-badge', o.badge));
  b.append(face, el('span', 'fd-n', o.n));
  const bar = el('span', 'fd-hp');
  if (o.down) {
    bar.classList.add('is-down');
    bar.append(el('span', 'fd-hp-t', 'повержен'));
  } else if (o.hp) {
    const fill = el('span', 'fd-hp-fill');
    fill.style.width = `${Math.round((100 * o.hp.cur) / o.hp.max)}%`;
    bar.append(fill, el('span', 'fd-hp-t', `${o.hp.cur} / ${o.hp.max}${o.hp.temp ? ` +${o.hp.temp}` : ''}`));
  } else {
    bar.classList.add('is-none');
    bar.append(el('span', 'fd-hp-t', 'хиты ?'));
  }
  const line = el('span', 'fd-line');
  line.append(bar);
  if (o.ac !== undefined) line.append(el('span', 'fd-ac', String(o.ac)));
  b.append(line);
  return b;
}

/** Кнопка «+»: добавить. @param {string} label @param {() => void} onTap */
function addMedal(label, onTap) {
  const b = btn('fd-medal fd-add', onTap);
  const face = el('span', 'fd-face');
  face.append(el('b', 'fd-letter', '+'));
  b.append(face, el('span', 'fd-n', label));
  return b;
}

// ——— враги ———

/** Метки героя на цели. @param {any} ctx @param {string} foe */
function marksOn(ctx, foe) {
  // своя метка (Сглаз) и эффект, от которого цель не спаслась (Порча, Удержание личности)
  return (ctx.hero.state?.act || []).filter((/** @type {any} */ a) => a.opts?.foe === foe || (a.opts?.foes || []).includes(foe)).map((/** @type {any} */ a) => {
    const rec = a.src === 'spell' ? ctx.rules.spells.get(a.id) : ctx.rules.acts.get(a.id)?.a;
    return { a, n: rec?.n || a.id, move: rec?.eff?.foe?.move };
  });
}

/** Что на цели одним словом для знака на медальоне. @param {any} ctx @param {any} f */
function foeBadge(ctx, f) {
  const m = marksOn(ctx, f.id);
  if (m.length) return m[0].n;
  if (f.cond?.length) return condWord(f.cond[0]);
  if (f.surp && (ctx.hero.state?.turn?.round || 0) <= 1) return 'врасплох';
  return '';
}

/** Выбранная цель: жива и есть. @param {any} ctx */
function pickedFoe(ctx) {
  /** @type {any[]} */
  const foes = ctx.hero.state?.foes || [];
  let f = foes.find((x) => x.id === ctx.ui.foe && !x.down);
  if (!f) f = foes.find((x) => !x.down);
  ctx.ui.foe = f?.id;
  return f;
}

/** Ряд врагов. */
function foesRow(ctx) {
  const row = el('div', 'fd-row');
  row.setAttribute('aria-label', 'Враги');
  const pick = pickedFoe(ctx);
  /** @type {any[]} */
  const foes = ctx.hero.state?.foes || [];
  const order = [...foes.filter((f) => !f.down), ...foes.filter((f) => f.down)];
  for (const f of order) {
    const on = ctx.ui.fdSel !== 'ally' && f === pick;
    row.append(medal({ kind: 'foe', id: f.id, n: f.n, hp: f.hp, ac: f.ac, badge: foeBadge(ctx, f), down: f.down, on }, () => {
      if (!on && !f.down) { ctx.ui.foe = f.id; ctx.ui.fdSel = 'foe'; ctx.redraw(); return; }
      foeSheet(ctx, f.id);
    }));
  }
  row.append(addMedal('Добавить врага', () => addFoesSheet(ctx)));
  return row;
}

/**
 * Добавить врагов: сколько, одинаковые или разные, имя, хиты и КД (по желанию).
 * @param {any} ctx @param {{count?: number, same?: boolean, note?: string}} [st]
 */
function addFoesSheet(ctx, st = {}) {
  const count = st.count ?? 1;
  const same = st.same ?? true;
  ctx.drawer.show({
    title: 'Добавить врагов', sub: 'хиты и КД — если мастер сказал',
    body: (box) => {
      if (st.note) box.append(el('p', 'ft-note', st.note));
      box.append(el('h3', 'ft-h3', 'Сколько'));
      const nums = el('div', 'ft-types');
      for (const n of COUNTS) {
        const b = btn('ft-chip', () => addFoesSheet(ctx, { count: n, same }));
        b.textContent = String(n);
        if (n === count) b.classList.add('is-on');
        nums.append(b);
      }
      box.append(nums);
      /** @type {Array<{n: HTMLInputElement, hp: HTMLInputElement, ac: HTMLInputElement}>} */
      const rows = [];
      if (count > 1) {
        const seg = el('div', 'row mode ft-seg');
        seg.style.gridTemplateColumns = '1fr 1fr';
        for (const [v, n] of /** @type {[boolean, string][]} */ ([[true, 'Все одинаковые'], [false, 'Все разные']])) {
          const b = btn('mode-b', () => addFoesSheet(ctx, { count, same: v }));
          b.textContent = n;
          if (v === same) b.classList.add('is-on');
          seg.append(b);
        }
        box.append(seg);
      }
      const lines = same ? 1 : count;
      for (let i = 0; i < lines; i++) {
        const r = el('div', 'fd-form');
        const name = /** @type {HTMLInputElement} */ (el('input', 'ft-input'));
        name.placeholder = same ? (count > 1 ? 'Имя: «Гоблин» → Гоблин 1, 2 …' : 'Имя, например «Гоблин»') : `Враг ${i + 1}: имя`;
        name.maxLength = 36;
        name.setAttribute('aria-label', 'Имя');
        const hp = numInput('Хиты');
        const ac = numInput('КД');
        r.append(name, hp, ac);
        box.append(r);
        rows.push({ n: name, hp, ac });
      }
      const out = el('p', 'drawer-foot');
      const go = btn('go', () => {
        const val = (/** @type {HTMLInputElement} */ i) => (i.value.trim() ? Number(i.value) : undefined);
        /** @type {any} */
        let cmd;
        if (same) {
          const x = rows[0];
          cmd = { t: 'foe.add', ...(x.n.value.trim() ? { n: x.n.value.trim() } : {}), ...(count > 1 ? { count } : {}), ...(val(x.hp) ? { hp: val(x.hp) } : {}), ...(val(x.ac) ? { ac: val(x.ac) } : {}) };
        } else {
          cmd = { t: 'foe.add', list: rows.map((x) => ({ ...(x.n.value.trim() ? { n: x.n.value.trim() } : {}), ...(val(x.hp) ? { hp: val(x.hp) } : {}), ...(val(x.ac) ? { ac: val(x.ac) } : {}) })) };
        }
        const r = ctx.play(cmd);
        if (r.no) { out.textContent = r.no.n; return; }
        ctx.ui.foe = r.out.foe?.id;
        ctx.ui.fdSel = 'foe';
        ctx.redraw();
        ctx.drawer.hide();
      });
      go.textContent = count > 1 ? `Добавить врагов: ${count}` : 'Добавить врага';
      box.append(go, out);
      say(box, 'Хиты и класс доспеха можно не писать: тогда лист помнит только имя и ваши метки. С хитами урон ваших атак по врагу отнимается сам.');
    },
  });
}

/** Маленькое числовое поле. @param {string} label */
function numInput(label) {
  const i = /** @type {HTMLInputElement} */ (el('input', 'ft-input fd-num'));
  i.type = 'number'; i.inputMode = 'numeric'; i.min = '1'; i.max = '999'; i.placeholder = label;
  i.setAttribute('aria-label', label);
  return i;
}

/** Шторка врага: хиты, состояния, врасплох, имя, «0 хитов», «ушёл». @param {any} ctx @param {string} id @param {string} [note] */
function foeSheet(ctx, id, note) {
  const f = (ctx.hero.state?.foes || []).find((/** @type {any} */ x) => x.id === id);
  if (!f) { ctx.drawer.hide(); return; }
  const again = (/** @type {string} */ n) => { ctx.redraw(); foeSheet(ctx, id, n); };
  /** @param {any} cmd @param {string} ok */
  const play = (cmd, ok) => {
    const r = ctx.play(cmd);
    again(r.no ? r.no.n : [ok, r.out?.hurt?.res?.length ? `(${r.out.hurt.res.join(', ')})` : '', r.out?.down ? 'У цели 0 хитов.' : ''].filter(Boolean).join(' '));
  };
  ctx.drawer.show({
    title: f.n, sub: [f.hp ? `хиты ${f.hp.cur} из ${f.hp.max}` : 'хиты не записаны', f.ac ? `КД ${f.ac}` : ''].filter(Boolean).join(' · '),
    body: (box) => {
      if (note) box.append(el('p', 'ft-note', note));
      // хиты: ранили, вылечили, записать
      const { lab, inp } = numField(f.hp ? 'Сколько' : 'Хиты цели (сказал мастер)');
      box.append(lab);
      const hpRow = el('div', 'ft-types');
      const n = () => Number(inp.value);
      if (f.hp) {
        const hurt = btn('ft-chip ft-chip-go', () => { if (n() >= 0 && inp.value) play({ t: 'foe.hurt', foe: f.id, n: n() }, `Минус ${n()}.`); });
        hurt.textContent = 'Ранили';
        const heal = btn('ft-chip', () => { if (n() > 0) play({ t: 'foe.heal', foe: f.id, n: n() }, `Плюс ${n()}.`); });
        heal.textContent = 'Вылечился';
        hpRow.append(hurt, heal);
      }
      const set = btn('ft-chip', () => { if (n() >= 1) play({ t: 'foe.set', foe: f.id, ...(f.hp ? { hp: Math.min(n(), f.hp.max) } : { max: n() }) }, 'Хиты записаны.'); });
      set.textContent = f.hp ? 'Хиты стали' : 'Записать хиты';
      hpRow.append(set);
      box.append(hpRow);
      // состояния
      box.append(el('h3', 'ft-h3', 'Состояния на цели'));
      const cs = el('div', 'ft-types');
      for (const k of CONDS) {
        const on = (f.cond || []).includes(k);
        const b = btn('ft-chip', () => play({ t: 'foe.cond', foe: f.id, id: k, ...(on ? { off: true } : {}) }, on ? `Снято: ${condWord(k)}.` : `На цели: ${condWord(k)}.`));
        b.textContent = CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (k)];
        condMark(b);
        if (on) b.classList.add('is-on');
        cs.append(b);
      }
      box.append(cs);
      const round = ctx.hero.state?.turn?.round || 0;
      if (round <= 1) {
        const ex = el('div', 'ft-types');
        const surp = btn('ft-chip', () => play({ t: 'foe.set', foe: f.id, surp: !f.surp }, f.surp ? 'Уже не врасплох.' : 'Застигнут врасплох.'));
        surp.textContent = 'Застигнут врасплох';
        if (f.surp) surp.classList.add('is-on');
        const acted = btn('ft-chip', () => play({ t: 'foe.set', foe: f.id, acted: !f.acted }, f.acted ? 'Ещё не ходил.' : 'Уже ходил в этом раунде.'));
        acted.textContent = 'Уже ходил';
        if (f.acted) acted.classList.add('is-on');
        ex.append(surp, acted);
        box.append(el('h3', 'ft-h3', 'Первый раунд'), ex);
      }
      // вид существа: для «по нежити +1к8» и похожего
      box.append(el('h3', 'ft-h3', 'Вид существа'));
      const kinds = el('div', 'ft-types');
      for (const [k, v] of Object.entries(CREATURE_TYPES)) {
        const b = btn('ft-chip', () => play({ t: 'foe.set', foe: f.id, kind: f.kind === k ? '' : k }, `Вид: ${v.toLowerCase()}.`));
        b.textContent = v;
        if (f.kind === k) b.classList.add('is-on');
        kinds.append(b);
      }
      box.append(kinds);
      // сопротивления
      box.append(el('h3', 'ft-h3', 'Сопротивление урону'));
      const res = el('div', 'ft-types');
      for (const [k, v] of Object.entries(DAMAGE)) {
        const on = (f.res || []).includes(k);
        const b = btn('ft-chip', () => play({ t: 'foe.set', foe: f.id, res: on ? (f.res || []).filter((/** @type {string} */ x) => x !== k) : [...(f.res || []), k] }, on ? 'Сопротивление снято.' : `Сопротивление: ${v.toLowerCase()}.`));
        b.textContent = v;
        dmgMark(b, k);
        if (on) b.classList.add('is-on');
        res.append(b);
      }
      box.append(res);
      // имя
      const name = el('label', 'ft-name');
      name.append(el('span', 'tk-field-n', 'Имя цели'));
      const ni = /** @type {HTMLInputElement} */ (el('input', 'ft-input'));
      ni.value = f.n; ni.maxLength = 40;
      const save = btn('ft-chip', () => { const v = ni.value.trim(); if (v && v !== f.n) play({ t: 'foe.name', foe: f.id, n: v }, 'Имя записано.'); });
      save.textContent = 'Назвать';
      name.append(ni, save);
      box.append(name);
      const down = btn('go', () => play({ t: 'foe.down', foe: f.id, ...(f.down ? { up: true } : {}) }, f.down ? 'Цель снова на ногах.' : 'У цели 0 хитов.'));
      down.textContent = f.down ? 'Снова на ногах' : 'У цели 0 хитов';
      const off = btn('go go-2', () => {
        const r = ctx.play({ t: 'foe.off', foe: f.id });
        if (r.no) { again(r.no.n); return; }
        ctx.redraw();
        ctx.drawer.hide();
      });
      off.textContent = 'Ушёл из боя';
      box.append(down, off);
    },
  });
}

// ——— записка о выбранном ———

/** Записка посередине: выбранный враг или союзник. */
function noteCard(ctx) {
  const card = el('div', 'fd-note');
  const allies = allyView(ctx.hero, ctx.rules);
  const ally = ctx.ui.fdSel === 'ally' ? allies.find((a) => a.id === ctx.ui.ally) : null;
  if (ally) { allyNote(ctx, card, ally); return card; }
  const f = pickedFoe(ctx);
  if (!f) {
    card.classList.add('is-empty');
    say(card, 'Нажмите «Добавить врага», чтобы видеть хиты врагов и итог урона по каждому. Союзников добавьте внизу.');
    return card;
  }
  foeNote(ctx, card, f);
  return card;
}

/** Слова итога урона: «1к8 + 2 колющий + 1к6 некротический (Сглаз)». @param {any} plan */
function dmgText(plan) {
  const parts = plan.dmg.map((/** @type {any} */ d) => `${dice(d.d)} ${dmgWord(d.t)}${d.n ? ` (${d.n})` : ''}`.trim());
  for (const p of plan.plus) parts.push(`${p.v} (${p.n})`);
  return parts.join(' + ');
}

/** Записка о враге: что на нём, атаки с итогом урона, урон своей области. @param {any} ctx @param {HTMLElement} card @param {any} f */
function foeNote(ctx, card, f) {
  const top = el('div', 'fd-note-top');
  top.append(el('b', 'fd-note-n', f.n));
  const facts = [f.ac ? `КД ${f.ac}` : '', f.kind ? CREATURE_TYPES[/** @type {keyof typeof CREATURE_TYPES} */ (f.kind)] : '', ...(f.cond || []).map(condWord)].filter(Boolean);
  if (facts.length) top.append(el('span', 'fd-note-f', facts.join(' · ')));
  card.append(top);
  const marks = marksOn(ctx, f.id);
  if (marks.length) card.append(el('p', 'fd-on', `На нём: ${marks.map((m) => m.n).join(', ')}`));
  // атаки героя по нему: бонус и урон с добавками
  // оружие в руках, потом заклинания с броском атаки; безоружный удар — если больше нечем
  const rank = (/** @type {any} */ a) => (a.kind === 'weapon' || a.kind === 'creature' ? 0 : a.kind === 'spell' ? 1 : 2);
  /** @type {any[]} */
  const atks = (ctx.sheet.attacks || []).filter((/** @type {any} */ a) => (a.kind === 'weapon' ? a.eq : a.hit !== undefined))
    .map((/** @type {any} */ a, /** @type {number} */ i) => ({ a, i })).sort((x, y) => rank(x.a) - rank(y.a) || (x.a.lvl || 0) - (y.a.lvl || 0) || x.i - y.i)
    .map((x) => x.a).filter((a, _i, all) => a.kind !== 'unarmed' || all.length === 1).slice(0, 3);
  const list = el('div', 'fd-atks');
  for (const a of atks) {
    const plan = hitPlan(ctx.hero, { with: a.uid || a.with, foe: f.id }, ctx.rules);
    if (!plan) continue;
    const r = btn('fd-atk', () => { ctx.ui.foe = f.id; ctx.go('fight'); });
    r.append(el('span', 'fd-atk-n', a.kind === 'unarmed' ? 'Удар без оружия' : a.n || ctx.rules.spells.get(a.with)?.n || a.with));
    r.append(el('b', 'fd-atk-hit', plan.hit !== undefined ? signed(plan.hit) : ''));
    const d = el('span', 'fd-atk-d', dmgText(plan));
    if (plan.adv) d.append(el('em', '', plan.adv > 0 ? ' · с преимуществом' : ' · с помехой'));
    if (plan.autoCrit) d.append(el('em', '', ' · попадание критическое'));
    r.append(d);
    list.append(r);
  }
  if (list.childElementCount) card.append(list);
  const why = atks.length ? hitPlan(ctx.hero, { with: atks[0].uid || atks[0].with, foe: f.id }, ctx.rules)?.why || [] : [];
  if (why.length) card.append(el('p', 'fd-why', why.join('; ')));
  // своя область с уроном: враг вошёл в неё или начал там ход
  const zone = moments(ctx.hero, ctx.rules).find((m) => m.t === 'zone');
  for (const id of zone?.zone || []) {
    const rec = ctx.rules.spells.get(id);
    const z = el('div', 'fd-zone');
    z.append(el('span', '', `${rec.n}: враг вошёл или начал ход в области`));
    const out = el('span', 'fd-zone-out');
    /** @param {string|undefined} save */
    const hit = (save) => {
      const r = ctx.play({ t: 'zone.hit', id, foe: f.id, ...(save ? { save } : {}) });
      if (r.no) { out.textContent = r.no.n; return; }
      ctx.redraw();
    };
    if (rec.save) {
      const fail = btn('ft-chip ft-chip-go', () => hit('fail'));
      fail.textContent = `Провалил ${AB_SAVE[rec.save.ab] || ''}`.trim();
      const ok = btn('ft-chip', () => hit('ok'));
      ok.textContent = 'Спасся';
      z.append(fail, ok);
    } else {
      const b = btn('ft-chip ft-chip-go', () => hit(undefined));
      b.textContent = 'Урон';
      z.append(b);
    }
    z.append(out);
    card.append(z);
  }
  const go = btn('ft-chip ft-chip-go fd-go', () => { ctx.ui.foe = f.id; ctx.go('fight'); });
  go.textContent = 'Бить по нему ›';
  card.append(go);
}

/** Записка о союзнике: что на нём и что из вашего ему подходит. @param {any} ctx @param {HTMLElement} card @param {any} a */
function allyNote(ctx, card, a) {
  const top = el('div', 'fd-note-top');
  top.append(el('b', 'fd-note-n', a.n));
  const facts = [a.hp ? `хиты ${a.hp.cur} из ${a.hp.max}` : '', a.ac ? `КД ${a.ac}` : ''].filter(Boolean);
  if (facts.length) top.append(el('span', 'fd-note-f', facts.join(' · ')));
  card.append(top);
  const on = [...(a.cond || []).map(condWord), ...a.mine.map((/** @type {any} */ x) => `${x.n} (ваше)`), ...(a.eff || []).map((/** @type {any} */ x) => x.n + (x.by ? ` (${x.by})` : ''))];
  card.append(el('p', 'fd-on', on.length ? `На нём: ${on.join(', ')}` : 'На нём ничего'));
  const list = allyOffersOf(ctx.hero, a.id, ctx.rules);
  if (!list.length) {
    card.append(el('p', 'fd-why', a.hp && a.hp.cur >= a.hp.max && !(a.cond || []).length ? 'Хиты полные, состояний нет: лечить и снимать нечего.' : 'Из ваших заклинаний и умений ему сейчас ничего не подходит.'));
    return;
  }
  const out = el('p', 'ft-note');
  const offs = el('div', 'fd-offers');
  /** @param {any} cmd */
  const run = (cmd) => {
    const r = ctx.play(cmd);
    if (r.no?.code === 'need' && r.no.need) { askNeed(ctx, out, r.no, cmd, run); return; }
    if (r.no) { noLine(ctx, out, r.no, () => ctx.redraw()); return; }
    ctx.redraw();
  };
  for (const o of list.slice(0, 4)) {
    const b = btn('fd-offer', () => { if (o.can) run(o.cmd); else if (o.no) noLine(ctx, out, o.no, () => ctx.redraw()); });
    if (!o.can) b.classList.add('is-no');
    const sign = costSign(o.cost);
    const t = el('span', 'fd-offer-n');
    if (sign) t.append(sign, ' ');
    t.append(o.n);
    const what = o.why === 'heal' ? `вылечить${o.heal ? ` ${dice(o.heal)}` : ''}` : o.why === 'down' ? 'поднять с 0 хитов' : o.why === 'cure' ? `снять: ${(o.cure || []).map(condWord).join(', ')}` : 'усилить';
    b.append(t, el('span', 'fd-offer-w', [what, o.cmd?.slot ? `ячейкой ${roman(o.cmd.slot)}` : '', COST_WORDS[o.cost] && !sign ? COST_WORDS[o.cost] : ''].filter(Boolean).join(' · ')));
    offs.append(b);
  }
  card.append(offs, out);
}

// ——— союзники ———

/** Ряд союзников. */
function alliesRow(ctx) {
  const row = el('div', 'fd-row');
  row.setAttribute('aria-label', 'Союзники');
  const list = allyView(ctx.hero, ctx.rules);
  for (const a of list) {
    const on = ctx.ui.fdSel === 'ally' && ctx.ui.ally === a.id;
    const badge = a.cond?.length ? condWord(a.cond[0]) : a.mine[0]?.n || a.eff?.[0]?.n || '';
    row.append(medal({ kind: 'ally', id: a.id, n: a.n, hp: a.hp, ac: a.ac, badge, down: false, on }, () => {
      if (!on) { ctx.ui.ally = a.id; ctx.ui.fdSel = 'ally'; ctx.redraw(); return; }
      allySheet(ctx, a.id);
    }));
  }
  row.append(addMedal('Добавить союзника', () => addAllySheet(ctx)));
  return row;
}

/** Добавить союзника: имя, хиты, КД. @param {any} ctx */
function addAllySheet(ctx) {
  ctx.drawer.show({
    title: 'Добавить союзника', sub: 'сопартиец рядом с вами',
    body: (box) => {
      const r = el('div', 'fd-form');
      const name = /** @type {HTMLInputElement} */ (el('input', 'ft-input'));
      name.placeholder = 'Имя, например «Торн»'; name.maxLength = 40;
      name.setAttribute('aria-label', 'Имя');
      const hp = numInput('Хиты');
      const ac = numInput('КД');
      r.append(name, hp, ac);
      box.append(r);
      const out = el('p', 'drawer-foot');
      const go = btn('go', () => {
        const v = name.value.trim();
        if (!v) { out.textContent = 'Напишите имя союзника.'; return; }
        const res = ctx.play({ t: 'ally.add', n: v, ...(hp.value ? { max: Number(hp.value) } : {}), ...(ac.value ? { ac: Number(ac.value) } : {}) });
        if (res.no) { out.textContent = res.no.n; return; }
        ctx.ui.ally = res.out.ally?.id;
        ctx.ui.fdSel = 'ally';
        ctx.redraw();
        ctx.drawer.hide();
      });
      go.textContent = 'Добавить союзника';
      box.append(go, out);
      say(box, 'Хиты — максимум союзника, их можно поправить потом. Когда сопартийцы будут играть в этом же приложении, их хиты и состояния будут приходить сами.');
    },
  });
}

/** Шторка союзника: хиты, состояния, чужие эффекты, «ушёл». @param {any} ctx @param {string} id @param {string} [note] */
function allySheet(ctx, id, note) {
  const a = allyView(ctx.hero, ctx.rules).find((x) => x.id === id);
  if (!a) { ctx.drawer.hide(); return; }
  const again = (/** @type {string} */ n) => { ctx.redraw(); allySheet(ctx, id, n); };
  /** @param {any} cmd @param {string} ok */
  const play = (cmd, ok) => { const r = ctx.play(cmd); again(r.no ? r.no.n : ok); };
  ctx.drawer.show({
    title: a.n, sub: [a.hp ? `хиты ${a.hp.cur} из ${a.hp.max}${a.hp.temp ? `, временные ${a.hp.temp}` : ''}` : 'хиты не записаны', a.ac ? `КД ${a.ac}` : ''].filter(Boolean).join(' · '),
    body: (box) => {
      if (note) box.append(el('p', 'ft-note', note));
      if (a.live) say(box, 'Хиты и состояния приходят из его приложения.');
      const { lab, inp } = numField(a.hp ? 'Сколько' : 'Максимум хитов');
      box.append(lab);
      const n = () => Number(inp.value);
      const hpRow = el('div', 'ft-types');
      if (a.hp) {
        const hurt = btn('ft-chip ft-chip-go', () => { if (inp.value) play({ t: 'ally.hurt', ally: a.id, n: n() }, `Минус ${n()}.`); });
        hurt.textContent = 'Ранили';
        const heal = btn('ft-chip', () => { if (n() > 0) play({ t: 'ally.heal', ally: a.id, n: n() }, `Плюс ${n()}.`); });
        heal.textContent = 'Вылечили';
        hpRow.append(hurt, heal);
      }
      const set = btn('ft-chip', () => { if (n() >= 1) play({ t: 'ally.set', ally: a.id, ...(a.hp ? { hp: Math.min(n(), a.hp.max) } : { max: n() }) }, 'Хиты записаны.'); });
      set.textContent = a.hp ? 'Хиты стали' : 'Записать хиты';
      hpRow.append(set);
      box.append(hpRow);
      box.append(el('h3', 'ft-h3', 'Состояния'));
      const cs = el('div', 'ft-types');
      for (const k of CONDS) {
        const on = (a.cond || []).includes(k);
        const b = btn('ft-chip', () => play({ t: 'ally.cond', ally: a.id, id: k, ...(on ? { off: true } : {}) }, on ? `Снято: ${condWord(k)}.` : `На нём: ${condWord(k)}.`));
        b.textContent = CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (k)];
        condMark(b);
        if (on) b.classList.add('is-on');
        cs.append(b);
      }
      box.append(cs);
      if (a.mine.length) {
        box.append(el('h3', 'ft-h3', 'Ваше на нём'));
        say(box, a.mine.map((/** @type {any} */ x) => x.n + (x.conc ? ' (концентрация)' : '')).join(', '));
      }
      box.append(el('h3', 'ft-h3', 'Что ещё на нём (наложил кто-то другой)'));
      const effs = el('div', 'ft-types');
      for (const e of a.eff || []) {
        const b = btn('ft-chip is-on', () => play({ t: 'ally.eff', ally: a.id, n: e.n, off: true }, `Снято: ${e.n}.`));
        b.textContent = `${e.n} ✕`;
        effs.append(b);
      }
      box.append(effs);
      const er = el('label', 'ft-name');
      er.append(el('span', 'tk-field-n', 'Эффект словами: «Ускорение», «проклятие»'));
      const ei = /** @type {HTMLInputElement} */ (el('input', 'ft-input'));
      ei.maxLength = 40;
      const add = btn('ft-chip', () => { const v = ei.value.trim(); if (v) play({ t: 'ally.eff', ally: a.id, n: v }, `Записано: ${v}.`); });
      add.textContent = 'Записать';
      er.append(ei, add);
      box.append(er);
      const off = btn('go go-2', () => {
        const r = ctx.play({ t: 'ally.off', ally: a.id });
        if (r.no) { again(r.no.n); return; }
        ctx.ui.fdSel = 'foe';
        ctx.redraw();
        ctx.drawer.hide();
      });
      off.textContent = 'Ушёл с поля боя';
      box.append(off);
    },
  });
}
