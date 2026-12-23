// Вкладка «Отыгрыш» (была «Общение», новое наполнение 2026-12-12, вариант Д): кто герой и как его играть, на одном экране.
// Броски разговора живут в левой шторке, умения и заклинания — в правой, поэтому здесь их нет:
// «Откуда я» (раса и предыстория одной фразой, полностью по нажатию), мировоззрение простыми словами,
// характер четырьмя полями на виду, языки и свои записи игрока по категориям на остаток экрана (2026-12-18).
// Числа (чутьё на ложь, сопротивления, владения) — на «Персонаже».

import { LANGS, ABOUT, ALIGNMENTS } from '../../format/dict.js';
import { backgroundTexts } from '../../../texts/ru/backgrounds/index.js';
import { raceTexts } from '../../../texts/ru/races/index.js';
import { el, btn, say, sayMarked, vals } from './parts.js';

/** Мировоззрение простыми словами: как герой обычно поступает (свои слова по правилам 2014). */
export const ALIGN_WHY = /** @type {Record<string, string>} */ ({
  lg: 'Держит слово, чтит закон и помогает тем, кто в беде.',
  ng: 'Делает добро, как умеет, без оглядки на правила.',
  cg: 'Делает добро по совести, а приказы и законы ему не указ.',
  ln: 'Порядок, традиция и данное слово важнее чувств.',
  n: 'Сторонится крайностей и поступает по обстоятельствам.',
  cn: 'Своя свобода дороже всего; поступает, как подскажет настроение.',
  le: 'Берёт своё, но по правилам и через иерархию.',
  ne: 'Делает что угодно ради выгоды, без жалости и без правил.',
  ce: 'Действует по прихоти, жестоко и не думая о других.',
});

/**
 * @param {HTMLElement} pane
 * @param {import('../sheet.js').SheetCtx} ctx
 */
export function mountTalk(pane, ctx) {
  const s = ctx.sheet;
  const hero = ctx.hero;
  const box = el('div', 'talk role');
  pane.append(box);

  // 1. Шапку героя (портрет, имя, хиты) рисует лист над вкладкой (tabs/top.js)
  const race = ctx.rules.races?.get?.(hero.build?.race);
  const bg = ctx.rules.backgrounds?.get?.(hero.build?.bg);

  // 2. Откуда я: раса и предыстория одной фразой; полный текст по нажатию
  const origin = el('section', 'ch-card rp-origin');
  origin.append(el('h2', 'ch-h', 'Откуда я'));
  for (const [n, t] of /** @type {[string|undefined, any][]} */ ([[race?.n, raceTexts[hero.build?.race]], [bg?.n, backgroundTexts[hero.build?.bg]]])) {
    if (!n || !t?.s) continue;
    const b = btn('ch-pr rp-or', () => ctx.drawer.show({ title: n, body: (x) => sayMarked(x, t.f || t.s) }));
    b.append(el('span', 'ch-pr-n', n), el('span', 'ch-pr-v', t.s));
    origin.append(b);
  }
  if (origin.childElementCount > 1) box.append(origin);

  // 3. Как я поступаю: мировоззрение простыми словами
  const al = hero.who?.align;
  if (al && ALIGN_WHY[al]) {
    const b = btn('ch-card rp-btn rp-align', () => ctx.drawer.show({
      title: ALIGNMENTS[al],
      body: (x) => say(x, `${ALIGN_WHY[al]}\nМировоззрение подсказывает, как герой обычно поступает. Это не запрет: можно сыграть иначе, если есть причина.`),
    }));
    b.append(el('span', 'rp-btn-n', ALIGNMENTS[al]), el('span', 'rp-btn-v', ALIGN_WHY[al]));
    box.append(b);
  }

  // 4. Характер: четыре поля на виду; нажатие — вписать
  const who = hero.who || {};
  const about = btn('ch-card rp-about', () => aboutSheet(ctx));
  const ah = el('div', 'rp-hrow');
  ah.append(el('h2', 'ch-h', 'Характер'), el('span', 'rp-hn', 'нажмите, чтобы вписать'));
  about.append(ah);
  for (const [k, n] of Object.entries(ABOUT)) {
    const r = el('div', 'ch-pr');
    r.dataset.about = k;
    r.append(el('span', 'ch-pr-n', n), el('span', 'ch-pr-v' + (who.about?.[k] ? '' : ' is-empty'), who.about?.[k] || 'впишите'));
    about.append(r);
  }
  box.append(about);

  // 5. Языки — на чём герой говорит (числа вроде «Чутья на ложь» живут на «Персонаже», 2026-12-18)
  const langs = (s.langs || []).map((/** @type {string} */ id) => LANGS[id] || id);
  const lg = btn('ch-card rp-btn tk-langs', () => {
    ctx.drawer.show({
      title: 'Языки', sub: langs.join(', '),
      body: (x) => say(x, 'На этих языках вы говорите, читаете и пишете. Чужую речь без общего языка поймёт только магия: например, заклинания «Понимание языков» и «Языки».'),
    });
  });
  lg.append(el('span', 'rp-btn-n', 'Языки'), vals('rp-btn-v', langs, 'нет', false));
  box.append(lg);

  // 6. Свои записи: категории, в них плитки с названием, по нажатию — вписанный текст (Алексей 2026-12-18)
  box.append(notesCard(ctx));
}

/** Прежние общие заметки (одно поле до 2026-12-18) показываются плиткой, пока игрок их не переложит. */
export const OLD_CAT = 'Заметки';
const OLD_N = 'Прежние заметки';

/**
 * Записи игрока по категориям: категория — в порядке появления, внутри плитки записей в порядке добавления.
 * @param {any} hero @returns {{cat: string, list: {id: string, cat: string, n: string, t: string, old?: boolean}[]}[]}
 */
export function noteGroups(hero) {
  /** @type {Map<string, any[]>} */
  const by = new Map();
  for (const x of hero.who?.notes || []) {
    if (!by.has(x.cat)) by.set(x.cat, []);
    /** @type {any[]} */ (by.get(x.cat)).push(x);
  }
  const old = hero.who?.about?.notes;
  if (old) {
    if (!by.has(OLD_CAT)) by.set(OLD_CAT, []);
    /** @type {any[]} */ (by.get(OLD_CAT)).unshift({ id: '', cat: OLD_CAT, n: OLD_N, t: old, old: true });
  }
  return [...by].map(([cat, list]) => ({ cat, list }));
}

/** Карточка «Мои записи»: заполняет остаток экрана, внутри листается только вверх-вниз. @param {any} ctx */
function notesCard(ctx) {
  const card = el('section', 'ch-card rp-notes');
  const h = el('div', 'rp-hrow');
  const add = btn('rp-add', () => noteEdit(ctx, null, ''));
  add.textContent = '+ Запись';
  h.append(el('h2', 'ch-h', 'Мои записи'), add);
  card.append(h);
  const list = el('div', 'rp-cats');
  const groups = noteGroups(ctx.hero);
  if (!groups.length) {
    const empty = btn('rp-empty', () => noteEdit(ctx, null, ''));
    empty.append(el('b', '', '+ Новая запись'), el('span', '', 'Придумайте категорию (Люди, Места, Обещания…), дайте записи название и впишите текст. Здесь она встанет плиткой, а по нажатию откроется целиком.'));
    list.append(empty);
  }
  for (const g of groups) {
    const sec = el('section', 'rp-cat');
    sec.dataset.cat = g.cat;
    const ch = el('div', 'rp-cat-h');
    const plus = btn('rp-cat-add', () => noteEdit(ctx, null, g.cat));
    plus.setAttribute('aria-label', `Новая запись в категорию «${g.cat}»`);
    plus.textContent = '+';
    ch.append(el('h3', 'rp-cat-n', g.cat), el('span', 'rp-cat-c', `${g.list.length}`), plus);
    const tiles = el('div', 'rp-tiles');
    for (const x of g.list) {
      const t = btn('rp-tile', () => noteView(ctx, x));
      t.dataset.note = x.id || 'old';
      t.append(el('b', 'rp-tile-n', x.n));
      tiles.append(t);
    }
    sec.append(ch, tiles);
    list.append(sec);
  }
  card.append(list);
  return card;
}

/** Текст игрока как есть: абзацы по переносам, без разметки игровых слов. @param {HTMLElement} box @param {string} text */
function plain(box, text) {
  const p = el('p', 'drawer-text rp-note-t', text);
  box.append(p);
}

/**
 * Запись целиком: название заголовком, категория под ним, текст; «Изменить» и «Удалить» (удаление — вторым нажатием).
 * @param {any} ctx @param {{id: string, cat: string, n: string, t: string, old?: boolean}} x
 * @param {() => void} [onEdit] своё окно правки (версия 2.0, talk2.js)
 */
export function noteView(ctx, x, onEdit = () => noteEdit(ctx, x, x.cat, true)) {
  ctx.drawer.show({
    title: x.n, sub: x.cat,
    body: (box) => {
      if (x.t) plain(box, x.t);
      else box.append(el('p', 'drawer-text rp-note-t is-empty', 'Текст пока не вписан.'));
      if (x.old) box.append(el('p', 'drawer-foot', 'Это ваши заметки из прежнего поля. Нажмите «Изменить», чтобы дать им своё название и категорию.'));
      const row = el('div', 'rp-acts');
      const edit = btn('go', onEdit);
      edit.textContent = 'Изменить';
      const out = el('p', 'drawer-foot');
      const del = btn('go rp-del', () => {
        if (!del.classList.contains('is-ask')) {
          del.classList.add('is-ask');
          del.textContent = 'Точно удалить';
          out.textContent = 'Нажмите ещё раз, чтобы удалить запись. Передумали — просто закройте.';
          return;
        }
        const r = x.old ? ctx.play({ t: 'who.about', k: 'notes', v: '' }) : ctx.play({ t: 'note.del', id: x.id });
        if (r.no) { out.textContent = r.no.n; return; }
        ctx.drawer.hide();
        ctx.redraw();
      });
      del.textContent = 'Удалить';
      row.append(edit, del);
      box.append(row, out);
    },
  });
}

/**
 * Новая запись или правка: категория (готовые плашками или новая словом), название, текст; «Сохранить» пишет через ядро.
 * @param {any} ctx @param {{id: string, cat: string, n: string, t: string, old?: boolean} | null} x @param {string} cat
 * @param {boolean} [over] открыта поверх самой записи: после сохранения шаг назад и запись обновляется
 */
function noteEdit(ctx, x, cat, over = false) {
  const spec = {
    title: x && !x.old ? 'Изменить запись' : 'Новая запись', sub: 'категория, название, текст',
    body: (/** @type {HTMLElement} */ box) => {
      const cats = [...new Set([...(ctx.hero.who?.notes || []).map((/** @type {any} */ y) => y.cat), ...(cat ? [cat] : [])])];
      const form = el('div', 'tk-form rp-form');
      // категория: нажать готовую или написать новую
      const lc = el('label', 'tk-field');
      lc.append(el('span', 'tk-field-n', 'Категория'));
      const chips = el('div', 'ft-types rp-cat-chips');
      const ci = /** @type {HTMLInputElement} */ (el('input', 'tk-ta rp-in'));
      ci.name = 'cat';
      ci.maxLength = 40;
      ci.placeholder = cats.length ? 'или новая: например, Места' : 'например: Люди, Места, Обещания';
      ci.value = cat;
      const mark = () => chips.querySelectorAll('.ft-chip').forEach((c) => {
        const on = /** @type {HTMLElement} */ (c).dataset.cat === ci.value.trim();
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      for (const c of cats) {
        const b = btn('ft-chip', () => { ci.value = c; mark(); });
        b.dataset.cat = c;
        b.textContent = c;
        chips.append(b);
      }
      ci.addEventListener('input', mark);
      mark();
      if (cats.length) lc.append(chips);
      lc.append(ci);
      // название
      const ln = el('label', 'tk-field');
      ln.append(el('span', 'tk-field-n', 'Название'));
      const ni = /** @type {HTMLInputElement} */ (el('input', 'tk-ta rp-in'));
      ni.name = 'n';
      ni.maxLength = 80;
      ni.placeholder = 'Трактирщик Орм';
      ni.value = x?.old ? '' : x?.n || '';
      ln.append(ni);
      // текст
      const lt = el('label', 'tk-field');
      lt.append(el('span', 'tk-field-n', 'Текст'));
      const ta = /** @type {HTMLTextAreaElement} */ (el('textarea', 'tk-ta rp-notes-ta'));
      ta.name = 'text';
      ta.rows = 8;
      ta.maxLength = 3000;
      ta.placeholder = 'Что важно помнить: кто он, что обещали, что сказал мастер';
      ta.value = x?.t || '';
      lt.append(ta);
      form.append(lc, ln, lt);
      const out = el('p', 'drawer-foot');
      const save = btn('go', () => {
        const cmd = { t: 'note.set', cat: ci.value, n: ni.value, text: ta.value, ...(x?.id ? { id: x.id } : {}), ...(x?.old ? { old: true } : {}) };
        const r = ctx.play(cmd);
        if (r.no) { out.textContent = r.no.n; return; }
        ctx.redraw();
        const id = r.events?.find?.((/** @type {any} */ e) => e.t === 'note.set')?.id ?? x?.id;
        const now = (ctx.hero.who?.notes || []).find((/** @type {any} */ y) => y.id === id);
        if (over) ctx.drawer.back();
        if (now) noteView(ctx, now);
        else ctx.drawer.hide();
      });
      save.textContent = 'Сохранить';
      box.append(form, save, out);
    },
  };
  if (over) ctx.drawer.push(spec);
  else ctx.drawer.show(spec);
}

/** Шторка характера: предыстория, мировоззрение, четыре поля; «Сохранить» пишет через ядро. */
export function aboutSheet(ctx) {
  const hero = ctx.hero;
  const bg = ctx.rules.backgrounds?.get?.(hero.build?.bg);
  ctx.drawer.show({
    title: 'Характер',
    sub: [bg?.n ? `предыстория: ${bg.n}` : '', ALIGNMENTS[hero.who?.align] || ''].filter(Boolean).join(' · '),
    body: (box) => {
      say(box, 'Каким вы видите героя. Пишите своими словами: это подсказка вам и мастеру в разговоре.');
      const form = el('div', 'tk-form');
      /** @type {Record<string, HTMLTextAreaElement>} */
      const fields = {};
      for (const [k, n] of Object.entries(ABOUT)) {
        const lab = el('label', 'tk-field');
        lab.append(el('span', 'tk-field-n', n));
        const ta = /** @type {HTMLTextAreaElement} */ (el('textarea', 'tk-ta'));
        ta.name = k;
        ta.rows = 2;
        ta.maxLength = 600;
        ta.value = hero.who?.about?.[k] || '';
        fields[k] = ta;
        lab.append(ta);
        form.append(lab);
      }
      const out = el('p', 'drawer-foot');
      const save = btn('go', () => {
        let changed = 0;
        for (const [k, ta] of Object.entries(fields)) {
          if ((ctx.hero.who?.about?.[k] || '') === ta.value.trim()) continue;
          const r = ctx.play({ t: 'who.about', k, v: ta.value });
          if (r.no) { out.textContent = r.no.n; return; }
          changed++;
        }
        out.textContent = changed ? 'Записано.' : 'Нечего записывать: всё как было.';
        if (changed) ctx.redraw();
      });
      save.textContent = 'Сохранить';
      box.append(form, save, out);
    },
  });
}
