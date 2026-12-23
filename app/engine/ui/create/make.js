// Экраны создания героя (этап E6), облик «Ночь и свеча».
// Девять шагов, на экране всегда один вопрос. Экран ничего не решает сам: вопросы, варианты, советы и проверку даёт
// механика создания (engine/create/create.js), экран только показывает вопрос и передаёт ответ.
//
//   mountCreate(root, { rules, quick, saved, onSave, onMenu, onDone })
//     onMenu — кнопка «← В меню» на каждом шаге (черновик сохраняется перед выходом)
//     saved  — {d, cur} из прошлого раза (черновик живёт на телефоне, перезагрузка ничего не теряет)
//     onSave — вызывается после каждого ответа: {d, cur}
//     onDone — готовая запись героя (problems пусто), её сохраняет store.createHero

import { skinClass } from '../skin.js';
import * as D from '../../format/dict.js';
import { creator } from '../../create/create.js';
import { STEPS } from '../../create/steps.js';
import { GEN, buyCost } from '../../create/scores.js';
import { createDrawer } from '../drawer.js';
import { enablePress } from '../press.js';
import { el, btn, sayMarked } from '../tabs/parts.js';
import { signed, plural } from '../words.js';
import { shrink } from '../portrait.js';
import { raceTexts, raceFeatText } from '../../../texts/ru/races/index.js';
import { backgroundTexts } from '../../../texts/ru/backgrounds/index.js';
import { featText } from '../../../texts/ru/features/index.js';
import { pickText, featureText } from '../../../texts/ru/describe.js';
import { classAboutTexts } from '../../../texts/ru/words.js';
import { charFeatTexts } from '../../../texts/ru/feats/index.js';
import { itemText } from '../../../texts/ru/items/index.js';
import { spellTexts } from '../../../texts/ru/spells/index.js';

/** Сколько вариантов, чтобы появился поиск по названию. */
const SEARCH_FROM = 14;
/** Подписи групп в списке миров. @type {Record<string, string>} */
const CAMP_GROUP = { world: 'Миры', adv: 'Приключения' };

/** «3d4 * 10» → «3к4 × 10»: кубики по-русски. @param {string} s */
export const ruDice = (s) => String(s).replace(/(\d*)d(\d+)/g, '$1к$2').replace(/\s*\*\s*/g, ' × ');

/** Первая буква заглавная («любое простое оружие» → «Любое…»). @param {string} s */
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Для поиска: строчные, ё как е. @param {string} s */
const norm = (s) => String(s).toLowerCase().replace(/ё/g, 'е');

/** Порядок книг: «Книга игрока» первой, дальше как в словаре. */
const BOOK_ORDER = Object.keys(D.BOOKS);
/** @param {string|undefined} b */
const bookRank = (b) => (b === 'phb' ? -1 : b && BOOK_ORDER.includes(b) ? BOOK_ORDER.indexOf(b) : 999);
/** @param {string|undefined} b */
const bookName = (b) => (b && /** @type {Record<string, {n: string}>} */ (D.BOOKS)[b]?.n) || '';

/**
 * @param {HTMLElement} root
 * @param {{ rules: any, quick?: any, saved?: {d: any, cur: string}|null, onSave?: (s: {d: any, cur: string}) => void, onMenu?: () => void,
 *           onDone: (hero: any) => void }} opts
 */
export function mountCreate(root, opts) {
  enablePress(document);
  const c = creator(opts.rules, { quick: opts.quick || {} });
  const rules = c.rules;

  /** @type {any} */
  let d = opts.saved?.d && opts.saved.d.v === 1 ? opts.saved.d : c.start();
  /** @type {string} id вопроса на экране или 'done' — итог */
  let cur = opts.saved?.cur || '';
  /** Вопросы, где совет уже поставлен (второй раз не ставим: игрок мог убрать его сам). */
  const advised = new Set(Object.keys(opts.saved?.d ? { ...d.picks0, ...d.picks1 } : {}));
  /** Характеристика, выбранная первой для обмена чисел. @type {string|null} */
  let swapA = null;
  /** Второе нажатие «Начать заново». */
  let resetArmed = false;
  /** Поиск по длинному списку: id вопроса → строка. @type {Record<string, string>} */
  const search = {};
  /** Прокрутка списка: id вопроса → место (после ответа список строится заново, место сохраняется). @type {Record<string, number>} */
  const scrollAt = {};

  root.replaceChildren();
  root.classList.add('is-sheet');
  const app = el('div', 'sheet make ' + skinClass('make-diary'));
  const head = el('header', 'mk-head');
  const body = el('div', 'mk-body');
  const foot = el('footer', 'mk-foot');
  app.append(head, body, foot);
  root.append(app);
  const drawer = createDrawer(app);

  /** Вопросы, которые показываются по одному (портрет необязателен, но спрашивается). */
  const list = () => c.questions(d).filter((q) => q.need || q.kind === 'portrait');

  const save = () => opts.onSave?.({ d, cur });

  /** Ответить и перерисовать. @param {string} id @param {any} v */
  const put = (id, v) => {
    d = c.answer(d, id, v);
    advised.add(id);
    save();
    draw();
  };

  /** Совет ставится сам, когда игрок впервые пришёл к вопросу (план: «рекомендуемый ответ уже стоит»). @param {any} q */
  const autoAdvise = (q) => {
    if (advised.has(q.id)) return;
    advised.add(q.id);
    const empty = q.value === undefined || q.value === null || q.value === '' || (Array.isArray(q.value) && !q.value.length);
    if (!empty || q.rec === null || q.rec === undefined) return;
    if (q.kind === 'gold') return;
    d = c.answer(d, q.id, q.rec);
  };

  /** Перейти к вопросу. @param {string} id */
  const go = (id) => {
    if (cur && body.querySelector('.mk-list')) scrollAt[cur] = /** @type {HTMLElement} */ (body.querySelector('.mk-list')).scrollTop;
    cur = id;
    swapA = null;
    resetArmed = false;
    save();
    draw();
  };

  function draw() {
    let qs = list();
    if (cur !== 'done' && !qs.some((q) => q.id === cur)) cur = (qs.find((q) => !q.done) || qs[0]).id;
    if (cur !== 'done') {
      const q0 = /** @type {any} */ (qs.find((q) => q.id === cur));
      const before = JSON.stringify(d);
      autoAdvise(q0);
      if (JSON.stringify(d) !== before) { save(); qs = list(); }
    }
    const q = cur === 'done' ? null : /** @type {any} */ (qs.find((x) => x.id === cur));
    const st = c.status(d);
    drawHead(qs, q, st);
    body.replaceChildren();
    body.dataset.kind = q ? q.kind : 'done';
    if (!q) drawDone(st);
    else drawQuestion(q);
    drawFoot(qs, q, st);
  }

  // ——— шапка: шаги, вопрос ———
  /** @param {any[]} qs @param {any} q @param {any} st */
  function drawHead(qs, q, st) {
    head.replaceChildren();
    const steps = st.steps.filter((/** @type {any} */ s) => !s.skip);
    const stepId = q ? q.step : 'done';
    const at = steps.findIndex((/** @type {any} */ s) => s.id === stepId);
    const row = el('nav', 'mk-steps');
    row.setAttribute('aria-label', 'Шаги создания');
    steps.forEach((/** @type {any} */ s, i) => {
      const first = qs.find((x) => x.step === s.id);
      const b = btn('mk-step', () => { if (first) go(first.id); });
      b.dataset.step = s.id;
      // до тринадцати шагов в ряд на телефоне 360 точек: по ширине 44 точки не помещаются (зона по высоте 44, make.css);
      // шаги — запасной путь, основной — «Назад» и «Дальше»
      b.dataset.small = 'шаги в ряд';
      b.setAttribute('aria-label', `${i + 1}. ${s.n}`);
      if (s.done) b.classList.add('is-done');
      if (i === at) { b.classList.add('is-on'); b.setAttribute('aria-current', 'step'); }
      b.append(el('span', 'mk-step-i', String(i + 1)), el('span', 'mk-step-n', s.n));
      if (!first) b.disabled = true;
      row.append(b);
    });
    const reset = btn('mk-reset', () => {
      if (!resetArmed) { resetArmed = true; draw(); return; }
      d = c.start();
      advised.clear();
      cur = '';
      resetArmed = false;
      save();
      draw();
    });
    reset.textContent = resetArmed ? 'Нажмите ещё раз: всё выбранное сотрётся' : 'Начать заново';
    reset.classList.toggle('is-armed', resetArmed);
    const top = el('div', 'mk-top');
    if (opts.onMenu) {
      const menu = btn('mk-menu', () => { save(); opts.onMenu?.(); });
      menu.textContent = '← В меню';
      menu.title = 'Выбор сохранится: в меню будет «Продолжить создание героя»';
      top.append(menu);
    }
    top.append(el('span', 'mk-where', q ? `Шаг ${at + 1} из ${steps.length} · ${STEPS.find((s) => s.id === q.step)?.n}` : 'Всё готово'), reset);

    const title = el('h1', 'mk-q', q ? /** @type {string} */ (STEPS.find((s) => s.id === q.step)?.q) : 'Ваш герой');
    head.append(row, top, title);
    if (q) {
      const sub = el('div', 'mk-sub');
      sub.append(el('span', 'mk-sub-n', subTitle(q)));
      const cnt = countText(q);
      if (cnt) sub.append(el('span', 'mk-count', cnt));
      head.append(sub);
      if (q.about) head.append(el('p', 'mk-about', q.about));
    }
  }

  /** Подзаголовок вопроса. @param {any} q */
  function subTitle(q) {
    if (q.kind === 'plus') return q.title;
    if (q.kind === 'scores') return GEN[/** @type {keyof typeof GEN} */ (d.gen)]?.n || q.title;
    if (q.kind === 'gear-or') return 'Выберите одно из двух';
    if (q.kind === 'gear-any') return 'Выберите вещь';
    if (q.kind === 'text') return 'Имя героя';
    if (q.kind === 'yesno') return q.title;
    return q.title;
  }

  /** «Выбрано 1 из 2». @param {any} q */
  function countText(q) {
    if (q.kind !== 'pick' || q.n < 2) return '';
    const have = Array.isArray(q.value) ? q.value.length : q.value ? 1 : 0;
    return `Выбрано ${have} из ${q.n}`;
  }

  // ——— низ: что сделать, назад, дальше ———
  /** @param {any[]} qs @param {any} q @param {any} st */
  function drawFoot(qs, q, st) {
    foot.replaceChildren();
    const i = q ? qs.findIndex((x) => x.id === q.id) : qs.length;
    const todo = el('div', 'mk-todo');
    if (q && q.need && !q.done) todo.textContent = q.todo || 'Выберите ответ.';
    const back = btn('mk-back', () => { if (i > 0) go(qs[i - 1].id); });
    back.textContent = 'Назад';
    back.disabled = i <= 0;
    const next = btn('mk-next', () => {
      if (!q) { finish(); return; }
      const after = list();
      const k = after.findIndex((x) => x.id === q.id);
      const fresh = after[k];
      if (fresh && fresh.need && !fresh.done) return;
      go(k >= 0 && k + 1 < after.length ? after[k + 1].id : 'done');
    });
    next.textContent = q ? (q.kind === 'portrait' && !q.value ? 'Без портрета' : 'Дальше') : 'Создать героя';
    next.disabled = q ? q.need && !q.done : !st.ready;
    const row = el('div', 'mk-btns');
    row.append(back, next);
    foot.append(todo, row);
  }

  function finish() {
    const { hero, problems } = c.finish(d);
    if (problems.length || !hero) { draw(); return; }
    opts.onDone(hero);
  }

  // ——— вопрос ———
  /** @param {any} q */
  function drawQuestion(q) {
    if (q.kind === 'scores') return drawScores(q);
    if (q.kind === 'plus') return drawPlus(q);
    if (q.kind === 'gold') return drawGold(q);
    if (q.kind === 'text') return drawName(q);
    if (q.kind === 'portrait') return drawPortrait(q);
    return drawOptions(q);
  }

  /**
   * Описание варианта: короткое на карточке и полное под «!».
   * @param {any} q @param {any} o
   * @returns {{s?: string, f?: string, book?: string, page?: number, parts?: Array<{n: string, s?: string, f?: string}>}}
   */
  function about(q, o) {
    if (q.kind === 'class') {
      const cls = rules.classes.get(o.id);
      const feats = (cls.levels?.[1] || []).map((/** @type {string} */ id) => cls.feats.find((/** @type {any} */ f) => f.id === id)).filter(Boolean);
      const saves = cls.saves.map((/** @type {string} */ a) => D.ABILITY_NAMES[/** @type {keyof typeof D.ABILITY_NAMES} */ (a)]).join(' и ');
      const t = classAboutTexts[o.id];
      return {
        s: t?.s || `Кость хитов к${cls.hd}, спасброски ${saves}.`, f: t?.f, book: cls.book, page: cls.page,
        parts: feats.map((/** @type {any} */ f) => ({ n: f.n, ...(featureText({ id: f.id, kind: 'class', cls: o.id }) || {}) })),
      };
    }
    if (q.kind === 'sub') {
      const s = rules.subclasses.get(o.id);
      const t = featText(o.id, s?.cls) || {};
      const feats = (s?.feats || []).filter((/** @type {any} */ f) => !f.lvl || f.lvl === 1);
      return { ...t, book: s?.book, page: s?.page, parts: feats.map((/** @type {any} */ f) => ({ n: f.n, ...(featText(f.id, o.id) || {}) })) };
    }
    if (q.kind === 'race') {
      const r = rules.races.get(o.id);
      const t = raceTexts[o.id] || {};
      return { ...t, book: r?.book, page: r?.page, parts: raceParts(r, o.id) };
    }
    if (q.kind === 'race-sub') {
      const r = rules.races.get(d.race);
      const s = r?.subs?.find((/** @type {any} */ x) => x.id === o.id);
      const t = raceTexts[`${d.race}/${o.id}`] || {};
      return { ...t, book: s?.book || r?.book, page: s?.page, parts: raceParts(s, d.race) };
    }
    if (q.kind === 'bg') {
      const g = rules.backgrounds.get(o.id);
      const t = backgroundTexts[o.id] || {};
      /** @type {Array<{n: string, s?: string, f?: string}>} */
      const parts = [];
      if (g?.skills?.length) parts.push({ n: 'Навыки', s: g.skills.map((/** @type {string} */ k) => D.SKILLS[/** @type {keyof typeof D.SKILLS} */ (k)]?.n || k).join(', ') });
      for (const f of g?.feats || []) parts.push({ n: f.n, ...(backgroundTexts[f.id] || {}) });
      return { ...t, book: g?.book, page: g?.page, parts };
    }
    if (q.kind === 'pick') {
      const sp = rules.spells.get(o.id);
      if (sp && /** @type {any} */ (q).options.some((/** @type {any} */ x) => x.lvl !== undefined)) {
        const t = spellTexts[o.id] || {};
        return { s: t.s, f: t.f, book: sp.book, page: sp.page };
      }
      const ft = rules.feats.get(o.id);
      if (ft) {
        const t = charFeatTexts[o.id];
        return { book: ft.book, page: ft.page, s: t?.s, f: [t?.f, ft.pre ? 'Есть требование: проверяется вместе с классом.' : ''].filter(Boolean).join('\n') || undefined };
      }
      const own = pickText(q.id, o);
      return own ? { s: own.s, f: own.f } : {};
    }
    if (q.kind === 'gear-any') { const t = itemText(o.id); return t ? { s: t.s, f: t.f } : {}; }
    if (q.kind === 'gen') return { s: o.why };
    if (q.kind === 'camp') return { s: rules.campaigns?.get(o.id)?.about };
    return {};
  }

  /** Особенности расы или разновидности для «!». @param {any} r @param {string} top */
  function raceParts(r, top) {
    return (r?.feats || []).map((/** @type {any} */ f) => ({ n: f.n, ...(raceFeatText(top, f.id) || {}) }));
  }

  /** Полное описание в шторке. @param {any} o @param {ReturnType<typeof about>} a */
  function showAbout(o, a) {
    const where = [bookName(a.book), a.page ? `стр. ${a.page}` : ''].filter(Boolean).join(', ');
    drawer.show({
      title: o.n, sub: where || undefined,
      body: (box) => {
        if (a.f) sayMarked(box, a.f);
        else if (a.s) sayMarked(box, a.s);
        for (const p of a.parts || []) {
          box.append(el('h3', 'mk-part', p.n));
          if (p.f || p.s) sayMarked(box, /** @type {string} */ (p.f || p.s));
        }
      },
    });
  }

  /** Список вариантов: выбор одним нажатием, «!» открывает описание. @param {any} q */
  function drawOptions(q) {
    const multi = q.n > 1;
    const chosen = new Set(Array.isArray(q.value) ? q.value : q.value === undefined || q.value === null ? [] : [String(q.value === true ? 'yes' : q.value === false ? 'no' : q.value)]);
    const recSet = new Set(Array.isArray(q.rec) ? q.rec : q.rec === null || q.rec === undefined ? [] : [String(q.rec === true ? 'yes' : q.rec === false ? 'no' : q.rec)]);
    /** @type {Array<{o: any, a: ReturnType<typeof about>, book?: string}>} */
    let items = q.options.map((/** @type {any} */ o) => {
      const a = about(q, o);
      return { o, a, book: a.book };
    });
    const grouped = ['race', 'bg'].includes(q.kind) || (q.kind === 'pick' && items.some((x) => rules.feats.get(x.o.id)));
    if (grouped) items = items.map((x, i) => ({ ...x, i })).sort((x, y) => bookRank(x.book) - bookRank(y.book) || /** @type {any} */ (x).i - /** @type {any} */ (y).i);
    const spells = items.some((x) => x.o.lvl !== undefined);
    if (spells) items.sort((x, y) => x.o.lvl - y.o.lvl);

    // описание, которое лишь повторяет имя («Лира» · «Музыкальный инструмент: лира.»), нового не говорит
    const echo = (/** @type {any} */ x) => { const s = norm(x.a.s || ''), n = norm(x.o.n || ''); return !s || (s.includes(n) && s.length - n.length <= 28); };
    // хватает почти всех: чем отличается редкий остаток («Шалмей»), говорит «!»
    const names = ['pick', 'gear-any'].includes(q.kind) && items.filter(echo).length >= items.length * 0.8;
    const compact = names || ['pick'].includes(q.kind) && !items.some((x) => x.a.s && x.a.s.length > 24) && !items.some((x) => x.a.f || (x.a.parts || []).length);
    const wrap = el('div', 'mk-opts');
    if (items.length >= SEARCH_FROM) {
      const inp = /** @type {HTMLInputElement} */ (el('input', 'mk-search'));
      inp.type = 'search';
      inp.placeholder = 'Найти по названию';
      inp.setAttribute('aria-label', 'Найти по названию');
      inp.value = search[q.id] || '';
      inp.addEventListener('input', () => {
        search[q.id] = inp.value;
        const n = norm(inp.value.trim());
        for (const row of /** @type {NodeListOf<HTMLElement>} */ (listEl.querySelectorAll('[data-name]'))) row.hidden = !!n && !norm(row.dataset.name || '').includes(n);
        for (const h of /** @type {NodeListOf<HTMLElement>} */ (listEl.querySelectorAll('.mk-group'))) {
          let s = h.nextElementSibling, any = false;
          while (s && !s.classList.contains('mk-group')) { if (!(/** @type {HTMLElement} */ (s).hidden)) any = true; s = s.nextElementSibling; }
          h.hidden = !any;
        }
      });
      wrap.append(inp);
    }
    const listEl = el('div', 'mk-list' + (compact ? ' is-compact' : ''));
    listEl.setAttribute('role', multi ? 'group' : 'radiogroup');
    let lastGroup = '';
    for (const { o, a, book } of items) {
      const g = spells ? (o.lvl === 0 ? 'Заговоры' : `${o.lvl} круг`) : grouped ? bookName(book) || 'Другие книги'
        : q.kind === 'camp' ? CAMP_GROUP[rules.campaigns?.get(o.id)?.kind] || '' : '';
      if (g && g !== lastGroup) {
        listEl.append(el('div', 'mk-group', g));
        lastGroup = g;
      }
      const on = chosen.has(o.id);
      const row = el('div', 'mk-opt' + (on ? ' is-on' : '') + (o.ok ? '' : ' is-off'));
      row.dataset.name = o.n;
      row.dataset.id = o.id;
      const pick = btn('mk-pick', () => {
        if (!o.ok) return;
        if (!multi) {
          if (on && !q.need) return put(q.id, null);
          let v = o.id;
          if (q.kind === 'yesno') v = o.id === 'yes';
          return put(q.id, v);
        }
        const now = [...chosen];
        if (on) return put(q.id, now.filter((x) => x !== o.id));
        if (now.length >= q.n) { pick.classList.add('is-full'); fullHint(q); return; }
        put(q.id, [...now, o.id]);
      });
      pick.setAttribute('role', multi ? 'checkbox' : 'radio');
      pick.setAttribute('aria-checked', on ? 'true' : 'false');
      if (!o.ok) pick.setAttribute('aria-disabled', 'true');
      const t = el('span', 'mk-opt-t');
      const name = el('span', 'mk-opt-n', cap(ruDice(o.n)));
      t.append(name);
      if (recSet.has(o.id)) t.append(el('span', 'mk-rec', 'совет'));
      const lines = el('span', 'mk-opt-s');
      if (!o.ok && o.why) lines.textContent = o.why;
      else if (a.s && q.kind !== 'gen') lines.textContent = names ? '' : a.s;
      else if (q.kind === 'gen') lines.textContent = o.why || '';
      const ic = q.kind === 'class' ? `cls-${o.id}` : q.kind === 'race' ? `rc-${o.id}` : q.kind === 'race-sub' ? `rc-${d.race} rc-${d.race}--${o.id}` : '';
      if (ic) { row.classList.add('has-ic'); pick.append(el('i', 'mk-ic ' + ic)); }
      pick.append(el('span', 'mk-mark'), t);
      if (lines.textContent) pick.append(lines);
      row.append(pick);
      if (a.f || (a.parts || []).length) {
        const more = btn('mk-more', () => showAbout(o, a));
        more.textContent = '!';
        more.setAttribute('aria-label', `Подробно: ${o.n}`);
        row.append(more);
      }
      listEl.append(row);
    }
    wrap.append(listEl);
    body.append(wrap);
    if (search[q.id]) wrap.querySelector('input')?.dispatchEvent(new Event('input'));
    const keep = scrollAt[q.id];
    if (keep) listEl.scrollTop = keep;
    listEl.addEventListener('scroll', () => { scrollAt[q.id] = listEl.scrollTop; }, { passive: true });
  }

  /** Все места заняты: подсказка «что сделать» в нижней строке. @param {any} q */
  function fullHint(q) {
    const t = /** @type {HTMLElement|null} */ (foot.querySelector('.mk-todo'));
    if (!t) return;
    t.textContent = q.kind === 'plus'
      ? 'Прибавки уже расставлены. Чтобы поставить сюда, сначала снимите прибавку с другой характеристики.'
      : `Уже выбрано ${q.n}. Чтобы взять другой, сначала нажмите на выбранный и снимите его.`;
  }

  // ——— характеристики ———
  /** @param {any} q */
  function drawScores(q) {
    const sheet = c.preview(d);
    const box = el('div', 'mk-scores');
    if (d.gen === 'roll' && !d.rolls) {
      const r = btn('mk-big', () => { d = c.roll(d, 'scores'); advised.delete('scores'); save(); draw(); });
      r.textContent = 'Бросить кубики';
      box.append(el('p', 'mk-hint', 'Шесть раз по четыре к6, младший кубик откладывается. Бросок один, переиграть нельзя.'), r);
      body.append(box);
      return;
    }
    if (d.gen === 'roll' && d.rolls) {
      const dice = el('div', 'mk-rolls');
      for (const r of d.rolls) {
        const one = el('div', 'mk-roll');
        r.dice.forEach((/** @type {number} */ v, /** @type {number} */ i) => one.append(el('span', 'mk-die' + (i === r.drop ? ' is-drop' : ''), String(v))));
        one.append(el('b', 'mk-roll-t', String(r.total)));
        dice.append(one);
      }
      box.append(dice);
    }
    const base = q.value || {};
    const buy = d.gen === 'buy';
    const manual = d.gen === 'manual';
    if (buy) {
      const cost = buyCost(base);
      box.append(el('p', 'mk-hint', cost === null ? 'Каждая характеристика от 8 до 15.' : `Осталось очков: ${D.POINT_BUY_TOTAL - cost} из ${D.POINT_BUY_TOTAL}`));
    } else if (!manual) {
      box.append(el('p', 'mk-hint', swapA ? `Теперь нажмите, с какой поменять ${D.ABILITY_NAMES[/** @type {keyof typeof D.ABILITY_NAMES} */ (swapA)]}.` : 'Нажмите две характеристики, чтобы поменять их числа местами.'));
    } else box.append(el('p', 'mk-hint', 'Числа, которые назвал мастер: от 3 до 20.'));
    const grid = el('div', 'mk-abs');
    for (const a of D.ABILITIES) {
      const v = base[a];
      const fin = sheet?.scores?.[a];
      const plus = typeof v === 'number' && typeof fin === 'number' ? fin - v : 0;
      const tile = el('div', 'mk-ab' + (swapA === a ? ' is-on' : ''));
      tile.dataset.ab = a;
      const name = el('span', 'mk-ab-n', D.ABILITY_NAMES[/** @type {keyof typeof D.ABILITY_NAMES} */ (a)]);
      const num = el('b', 'mk-ab-v', v === undefined ? '—' : String(v));
      const fx = el('span', 'mk-ab-f');
      if (typeof fin === 'number' && v !== undefined) {
        fx.textContent = plus ? `${signed(plus)} от расы = ${fin}, модификатор ${signed(Math.floor((fin - 10) / 2))}` : `модификатор ${signed(Math.floor((fin - 10) / 2))}`;
      }
      if (buy || manual) {
        const lo = buy ? 8 : 3, hi = buy ? 15 : 20;
        const step = (/** @type {number} */ k) => {
          const nv = (typeof v === 'number' ? v : buy ? 8 : 10) + k;
          if (nv < lo || nv > hi) return;
          const next = { ...defaults(), ...base, [a]: nv };
          if (buy) { const cst = buyCost(next); if (cst === null || cst > D.POINT_BUY_TOTAL) return; }
          put('scores', next);
        };
        const minus = btn('mk-step-b', () => step(-1));
        minus.textContent = '−';
        minus.setAttribute('aria-label', `${D.ABILITY_NAMES[/** @type {keyof typeof D.ABILITY_NAMES} */ (a)]} меньше`);
        const plusB = btn('mk-step-b', () => step(1));
        plusB.textContent = '+';
        plusB.setAttribute('aria-label', `${D.ABILITY_NAMES[/** @type {keyof typeof D.ABILITY_NAMES} */ (a)]} больше`);
        const ctl = el('div', 'mk-ab-ctl');
        ctl.append(minus, num, plusB);
        tile.append(name, ctl, fx);
      } else {
        const b = btn('mk-ab-b', () => {
          if (!swapA) { swapA = a; draw(); return; }
          if (swapA === a) { swapA = null; draw(); return; }
          const next = { ...base, [a]: base[swapA], [swapA]: base[a] };
          swapA = null;
          put('scores', next);
        });
        b.append(name, num, fx);
        tile.append(b);
      }
      grid.append(tile);
    }
    box.append(grid);
    body.append(box);

    /** Пустая покупка — все по 8, вручную — по 10. */
    function defaults() {
      return Object.fromEntries(D.ABILITIES.map((x) => [x, buy ? 8 : 10]));
    }
  }

  /** +1 к характеристикам от расы или черты. @param {any} q */
  function drawPlus(q) {
    const v = q.value && typeof q.value === 'object' ? q.value : {};
    const box = el('div', 'mk-scores');
    box.append(el('p', 'mk-hint', q.flex
      ? `Прибавьте +1 к ${q.n} ${plural(q.n, 'характеристике', 'характеристикам', 'характеристикам')} или +2 к одной и +1 к другой. Нажимайте: +1, ещё раз +2, ещё раз сброс.`
      : `Прибавьте +1 к ${q.n} ${plural(q.n, 'характеристике', 'характеристикам', 'характеристикам')}.`));
    const grid = el('div', 'mk-abs');
    for (const o of q.options) {
      const have = Number(v[o.id] || 0);
      const b = btn('mk-ab-b', () => {
        const nv = q.flex ? (have + 1) % 3 : have ? 0 : 1;
        const next = { ...v };
        if (nv) next[o.id] = nv; else delete next[o.id];
        const vals = Object.values(next).map(Number);
        const sumN = vals.reduce((s2, x) => s2 + x, 0);
        const twos = vals.filter((x) => x === 2).length;
        const fits = sumN <= q.n && twos <= 1 && (!twos || vals.length <= 2);
        if (!fits) {
          if (have) delete next[o.id];
          else { fullHint(q); return; }
        }
        put(q.id, Object.keys(next).length ? next : null);
      });
      const tile = el('div', 'mk-ab' + (have ? ' is-on' : ''));
      tile.dataset.ab = o.id;
      b.append(el('span', 'mk-ab-n', o.n), el('b', 'mk-ab-v', have ? signed(have) : '—'));
      tile.append(b);
      grid.append(tile);
    }
    box.append(grid);
    body.append(box);
  }

  // ——— золото ———
  /** @param {any} q */
  function drawGold(q) {
    const cls = rules.classes.get(d.cls);
    const box = el('div', 'mk-scores');
    if (!q.value) {
      box.append(el('p', 'mk-hint', `Начальное золото: ${ruDice(cls?.gold || '')} золотых. Бросок один, переиграть нельзя.`));
      const r = btn('mk-big', () => { d = c.roll(d, 'gold'); save(); draw(); });
      r.textContent = 'Бросить кубики';
      box.append(r);
    } else {
      const dice = el('div', 'mk-roll is-gold');
      for (const v of q.value.dice) dice.append(el('span', 'mk-die', String(v)));
      box.append(dice, el('p', 'mk-gold', `${q.value.gp} ${plural(q.value.gp, 'золотой', 'золотых', 'золотых')}`));
    }
    body.append(box);
  }

  // ——— имя и портрет ———
  /** @param {any} q */
  function drawName(q) {
    const box = el('div', 'mk-name');
    const inp = /** @type {HTMLInputElement} */ (el('input', 'mk-input'));
    inp.type = 'text';
    inp.maxLength = 60;
    inp.autocomplete = 'off';
    inp.setAttribute('aria-label', 'Имя героя');
    inp.placeholder = 'Например, Мирра';
    inp.value = q.value || '';
    inp.addEventListener('input', () => {
      d = c.answer(d, 'name', inp.value);
      save();
      const nq = list().find((x) => x.id === 'name');
      const nx = /** @type {HTMLButtonElement} */ (foot.querySelector('.mk-next'));
      nx.disabled = !nq?.done;
      /** @type {HTMLElement} */ (foot.querySelector('.mk-todo')).textContent = nq?.done ? '' : 'Напиши имя.';
    });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') /** @type {HTMLButtonElement} */ (foot.querySelector('.mk-next')).click(); });
    box.append(inp, el('p', 'mk-hint', 'Имя можно будет поменять потом в листе.'));
    body.append(box);
  }

  /** @param {any} q */
  function drawPortrait(q) {
    const box = el('div', 'mk-name');
    const pic = el('div', 'mk-portrait');
    if (q.value) pic.style.backgroundImage = `url("${q.value}")`;
    else pic.textContent = (d.name || '?').trim().charAt(0).toUpperCase();
    const file = /** @type {HTMLInputElement} */ (el('input'));
    file.type = 'file';
    file.accept = 'image/*';
    file.hidden = true;
    file.addEventListener('change', async () => {
      const f = file.files?.[0];
      if (!f) return;
      const url = await shrink(f, 384);
      if (url) put('portrait', url);
    });
    const pickB = btn('mk-big', () => file.click());
    pickB.textContent = q.value ? 'Выбрать другую картинку' : 'Выбрать картинку';
    box.append(pic, pickB, file, el('p', 'mk-hint', 'Портрет необязателен: его можно добавить потом.'));
    if (q.value) {
      const del = btn('mk-plain', () => put('portrait', null));
      del.textContent = 'Убрать портрет';
      box.append(del);
    }
    body.append(box);
  }

  // ——— итог ———
  /** @param {any} st */
  function drawDone(st) {
    // готовый герой с вещами: класс доспеха и хиты те же, что откроются в листе
    const sheet = c.preview(d, { full: st.ready });
    const box = el('div', 'mk-done');
    const card = el('div', 'mk-card');
    const race = rules.races.get(d.race);
    const rsub = race?.subs?.find((/** @type {any} */ s) => s.id === d.rsub);
    const cls = rules.classes.get(d.cls);
    const sub = rules.subclasses.get(d.sub);
    const bg = rules.backgrounds.get(d.bg);
    card.append(el('h2', 'mk-card-n', d.name || 'Без имени'));
    card.append(el('p', 'mk-card-s', [cls && `${cls.n}, 1 уровень`, sub?.n, rsub ? `${race.n}, ${rsub.n}` : race?.n, bg?.n].filter(Boolean).join(' · ')));
    if (sheet) {
      const abs = el('div', 'mk-card-abs');
      for (const a of D.ABILITIES) {
        const t = el('div', 'mk-card-ab');
        t.append(el('span', '', D.ABILITY_NAMES[/** @type {keyof typeof D.ABILITY_NAMES} */ (a)]), el('b', '', String(sheet.scores[a])), el('small', '', signed(sheet.mod[a])));
        abs.append(t);
      }
      card.append(abs);
      card.append(el('p', 'mk-card-s', `Хиты ${sheet.hp.max} · Класс доспеха ${sheet.ac} · Скорость ${sheet.speed?.walk ?? 30} футов`));
    }
    box.append(card);
    if (!st.ready) {
      const left = list().filter((q) => q.need && !q.done);
      box.append(el('p', 'mk-hint', 'Осталось ответить:'));
      const todo = el('div', 'mk-left');
      for (const q of left) {
        const b = btn('mk-plain', () => go(q.id));
        b.textContent = `${STEPS.find((s) => s.id === q.step)?.n}: ${subTitle(q)}`;
        todo.append(b);
      }
      box.append(todo);
    } else box.append(el('p', 'mk-hint', 'Проверьте и нажмите «Создать героя». Любой шаг можно открыть сверху и поменять.'));
    body.append(box);
  }

  draw();
  return {
    get draft() { return d; },
    get cur() { return cur; },
    redraw: draw,
  };
}
