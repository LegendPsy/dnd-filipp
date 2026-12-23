// Облик зверя на экранах (волна 1): Дикий облик и любой облик ядра (state.form). «Лист боя, изменённый под облик»:
// на «Бою» хиты и класс доспеха зверя, атаки зверя, полоса «В облике» со шторкой зверя и «Вернуть свой облик».
// Стать зверем: плитка умения («Дикий облик») открывает описание, в нём кнопка «Выбрать облик»: описание закрывается,
// открывается окно выбора (enterSheet). Тем же окном выбирают существо для «Дикого спутника» (creatureSheet).
// Выбор зверя — список с поиском по имени, показателем опасности, хитами и движением (вопрос ядра need: creature).
// Экран ничего не считает: облик ведёт ядро (form.enter через умение, form.leave), лист зверя — derive (sheet.form).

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
function leftText(ctx) {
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
 * Полоса «В облике»: имя зверя, сколько осталось; нажатие — шторка зверя. Нет облика — ничего: стать зверем можно
 * плиткой «Дикий облик» в умениях класса. Раньше здесь стояла ещё и строка «стать зверем», второй вход в то же дело
 * с другими лапками (Алексей 2026-12-23: «если это одно и то же, почему оно не одно и то же?»).
 * @param {import('./sheet.js').SheetCtx} ctx
 */
export function formRow(ctx) {
  const f = formNow(ctx);
  if (!f) return null;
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
 * Окно выбора существа: встаёт на место описания умения (оно закрылось), под словами — список.
 * @param {any} ctx
 * @param {{title: string, pips?: {id: string, r: any}|null, text?: string, from: string[], pick: (id: string, out: HTMLElement) => void}} o
 *   pick — выбрали; out — куда ответить отказом или следующим вопросом
 */
export function creatureSheet(ctx, o) {
  ctx.drawer.show({
    title: o.title, pips: o.pips || null,
    body: (box) => {
      if (o.text) say(box, o.text);
      const out = el('div', 'ft-note');
      const list = el('div', 'fm-out');
      box.append(out, list);
      creatureChooser(ctx, list, o.from, (id) => o.pick(id, out));
    },
  });
}

/**
 * Принять облик: какие звери доступны, на сколько, и сами звери. Список даёт ядро (вопрос need к умению без зверя).
 * @param {import('./sheet.js').SheetCtx} ctx @param {any} act умение листа с form @param {string[]} from
 */
export function enterSheet(ctx, act, from) {
  const res = act.pay?.[0]?.res || act.id;
  const r = ctx.sheet.res?.[res];
  const fm = act.form || {};
  const hours = fm.hours ? `на ${fm.hours} ${plural(fm.hours, 'час', 'часа', 'часов')}` : '';
  // стихии названы поимённо: опасность и движение для них не выбирают
  const only = ctx.rules.acts.get(act.id)?.a?.form?.from?.only;
  const limits = only ? [hours] : [`опасность до ${crText(fm.cr)}`, fm.swim ? 'можно плавающих' : 'без плавающих', fm.fly ? 'можно летающих' : 'без летающих', hours];
  creatureSheet(ctx, {
    title: act.n, pips: r ? { id: res, r } : null, from,
    text: `${only ? 'Стать элементалем' : 'Стать зверем, которого вы видели'}: ${limits.filter(Boolean).join(', ')}.`,
    pick: (id, out) => {
      const r1 = ctx.play({ t: 'form.enter', via: act.id, creature: id });
      if (r1.no) { out.replaceChildren(el('p', 'gr-todo', r1.no.n)); return; }
      ctx.redraw();
      ctx.drawer.hide();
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
