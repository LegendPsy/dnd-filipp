// Облик зверя на экранах (волна 1): Дикий облик и любой облик ядра (state.form). «Лист боя, изменённый под облик»:
// на «Бою» хиты и класс доспеха зверя, атаки зверя, полоса «В облике» со шторкой зверя и «Вернуть свой облик».
// Выбор зверя — список с поиском по имени, показателем опасности, хитами и движением (вопрос ядра need: creature).
// Экран ничего не считает: облик ведёт ядро (form.enter через умение, form.leave), лист зверя — derive (sheet.form).

import { resPipsEl } from './res.js';
import { ABILITY_NAMES, ABILITIES } from '../format/dict.js';
import { el, btn, say } from './tabs/parts.js';
import { signed, plural } from './words.js';

/** Облик сейчас (лист зверя), если он есть. @param {any} ctx */
export function formNow(ctx) {
  const f = ctx.sheet.form;
  return ctx.hero.state?.form && f && !f.missing ? f : null;
}

/** Показатель опасности словами: 1/8, 1/4, 1/2, 1, 2… @param {number|undefined} cr */
export function crText(cr) {
  if (cr === undefined) return '?';
  return cr === 0.125 ? '1/8' : cr === 0.25 ? '1/4' : cr === 0.5 ? '1/2' : String(cr);
}

/** «ходит 40, плавает 30, летает 60». @param {Record<string, number>} sp */
function moveText(sp) {
  const w = { walk: 'ходит', swim: 'плавает', fly: 'летает', climb: 'лазает', burrow: 'копает' };
  return Object.entries(sp || {}).filter(([, v]) => typeof v === 'number' && v > 0).map(([k, v]) => `${/** @type {any} */ (w)[k] || k} ${v}`).join(', ');
}

/** «Осталось 2 ч» по state.form.left ('7200 s', '2 h', '9 min'). @param {any} ctx */
export function leftText(ctx) {
  const left = String(ctx.hero.state?.form?.left || '');
  const m = /^(\d+(?:\.\d+)?) (\w+)$/.exec(left);
  if (!m) return '';
  const n = Number(m[1]);
  const unit = m[2];
  const sec = unit === 'h' ? n * 3600 : unit === 'min' ? n * 60 : unit === 'round' ? n * 6 : n;
  if (sec >= 3600) return `осталось ${Math.round((sec / 3600) * 10) / 10} ч`;
  if (sec >= 60) return `осталось ${Math.round(sec / 60)} мин`;
  const r = Math.max(1, Math.round(sec / 6));
  return `осталось ${r} ${plural(r, 'раунд', 'раунда', 'раундов')}`;
}

/**
 * Полоса «В облике»: имя зверя, сколько осталось; нажатие — шторка зверя. Нет облика — ничего.
 * @param {import('./sheet.js').SheetCtx} ctx
 */
export function formRow(ctx) {
  const f = formNow(ctx);
  if (!f) {
    // облика нет: умение облика (Дикий облик) — заметной строкой, это главное умение друида
    const act = (ctx.sheet.acts || []).find((/** @type {any} */ a) => a.form);
    if (!act) return null;
    const r = ctx.sheet.res?.[act.pay?.[0]?.res || act.id];
    const b = btn('fm-row fm-go', () => enterSheet(ctx, act));
    b.append(el('b', 'fm-n', `${act.n}: стать зверем`));
    if (r) b.append(resPipsEl(act.pay?.[0]?.res || act.id, r));
    b.append(el('span', 'fm-h', '›'));
    return b;
  }
  const b = btn('fm-row', () => formSheet(ctx));
  b.append(el('b', 'fm-n', `В облике: ${f.n}`), el('span', 'fm-h', [leftText(ctx), 'свой облик ›'].filter(Boolean).join(' · ')));
  return b;
}

/**
 * Шторка зверя: тело, движение, характеристики, свои хиты под обликом, что в облике нельзя, «Вернуть свой облик».
 * @param {import('./sheet.js').SheetCtx} ctx @param {string} [note]
 */
export function formSheet(ctx, note) {
  const f = formNow(ctx);
  if (!f) return;
  const own = ctx.sheet.hp;
  ctx.drawer.show({
    title: f.n, sub: ['облик', leftText(ctx)].filter(Boolean).join(' · '),
    body: (box) => {
      if (note) box.append(el('p', 'gr-note', note));
      const facts = el('div', 'fm-facts');
      const fact = (/** @type {string} */ n, /** @type {string} */ v) => {
        const r = el('div', 'fm-fact');
        r.append(el('span', '', n), el('b', '', v));
        facts.append(r);
      };
      fact('Хиты зверя', `${f.hp.cur} из ${f.hp.max}`);
      fact('Свои хиты под обликом', `${own.cur} из ${own.max}`);
      fact('Класс доспеха', String(f.ac));
      fact('Движение', moveText(f.speed) || '—');
      fact('Пассивная Внимательность', String(f.passive.perception));
      box.append(facts);
      const abs = el('div', 'fm-abs');
      for (const a of ABILITIES) {
        const c = el('div', 'fm-ab');
        c.append(el('span', '', ABILITY_NAMES[a]), el('b', '', `${f.scores[a]} (${signed(f.mod[a])})`));
        abs.append(c);
      }
      box.append(abs);
      say(box, 'Урон сначала снимает хиты зверя; лишнее переходит на ваши. Ум, мировоззрение и умение говорить — ваши; заклинаний в облике не наложить, а концентрация на уже наложенном держится. Сила, Ловкость и Телосложение — зверя, остальные характеристики — ваши.');
      const out = el('p', 'gr-todo');
      const back = btn('go', () => {
        const r = ctx.play({ t: 'form.leave' });
        if (r.no) { out.textContent = r.no.n; return; }
        ctx.redraw();
        ctx.drawer.hide();
      });
      back.textContent = ctx.hero.state?.turn ? 'Вернуть свой облик (бонусное действие)' : 'Вернуть свой облик';
      box.append(back, out);
    },
  });
}

/**
 * Принять облик: что даёт умение, сколько осталось, и сразу список зверей, которых ядро разрешает (по опасности, плаванию, полёту).
 * @param {import('./sheet.js').SheetCtx} ctx @param {any} act умение листа с form
 */
export function enterSheet(ctx, act) {
  const r = ctx.sheet.res?.[act.pay?.[0]?.res || act.id];
  const fm = act.form || {};
  ctx.drawer.show({
    title: act.n, pips: r ? { id: act.pay?.[0]?.res || act.id, r } : null,
    body: (box) => {
      const limits = [`опасность до ${crText(fm.cr)}`, fm.swim ? 'можно плавающих' : 'без плавающих', fm.fly ? 'можно летающих' : 'без летающих'];
      if (fm.hours) limits.push(`на ${fm.hours} ${plural(fm.hours, 'час', 'часа', 'часов')}`);
      say(box, `Стать зверем, которого вы видели: ${limits.join(', ')}. ${ctx.hero.state?.turn ? 'В бою это действие.' : ''}`.trim());
      const out = el('div', 'fm-out');
      box.append(out);
      // список даёт ядро: умение без зверя отвечает вопросом с разрешёнными (ничего не тратит)
      const ask = ctx.play({ t: 'use', act: act.id });
      if (!ask.no) { ctx.redraw(); formSheet(ctx); return; }
      if (!ask.no.need) { out.append(el('p', 'gr-todo', ask.no.n)); return; }
      creatureChooser(ctx, out, ask.no.need.from, (id) => {
        const res = ctx.play({ t: 'form.enter', via: act.id, creature: id });
        if (res.no) { out.replaceChildren(el('p', 'gr-todo', res.no.n)); return; }
        ctx.redraw();
        formSheet(ctx, `Вы — ${ctx.rules.creatures.get(id)?.n || id}.`);
      });
    },
  });
}

/**
 * Выбор существа из списка ядра (need: creature): поиск по имени, показатель опасности, хиты, движение.
 * @param {any} ctx @param {HTMLElement} out куда @param {string[]} ids @param {(id: string) => void} pick
 */
export function creatureChooser(ctx, out, ids, pick) {
  const recs = ids.map((id) => ctx.rules.creatures.get(id)).filter(Boolean)
    .sort((/** @type {any} */ a, /** @type {any} */ b) => (b.cr ?? 0) - (a.cr ?? 0) || String(a.n).localeCompare(String(b.n), 'ru'));
  const find = /** @type {HTMLInputElement} */ (el('input', 'gr-find'));
  find.type = 'search';
  find.placeholder = 'Найти по названию';
  find.setAttribute('aria-label', 'Найти по названию');
  const list = el('div', 'gr-list fm-list');
  /** @type {Array<{b: HTMLElement, n: string}>} */
  const rows = [];
  for (const c of recs) {
    const b = btn('cond-b gr-opt fm-c', () => pick(c.id));
    b.dataset.creature = c.id;
    const hp = c.hpAvg ?? '?';
    b.append(el('b', '', c.n), el('span', '', `опасность ${crText(c.cr)} · хиты ${hp} · КД ${typeof c.ac === 'number' ? c.ac : '?'} · ${moveText(c.speed)}`));
    rows.push({ b, n: String(c.n).toLowerCase() });
    list.append(b);
  }
  find.addEventListener('input', () => {
    const t = find.value.trim().toLowerCase().replace(/ё/g, 'е');
    for (const r of rows) r.b.hidden = !!t && !r.n.replace(/ё/g, 'е').includes(t);
  });
  if (recs.length >= 8) out.append(find);
  out.append(list);
}
