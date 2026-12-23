// Окна «Отыгрыша»: записи игрока (просмотр и правка), языки, поля характера. Сама вкладка — tabs/talk2.js.

import { el, btn } from './parts.js';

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

/** Текст игрока как есть: абзацы по переносам, без разметки игровых слов. @param {HTMLElement} box @param {string} text */
function plain(box, text) {
  const p = el('p', 'drawer-text rp-note-t', text);
  box.append(p);
}

/**
 * Запись целиком: название заголовком, категория под ним, текст; «Изменить» и «Удалить» (удаление — вторым нажатием).
 * @param {any} ctx @param {{id: string, cat: string, n: string, t: string, old?: boolean}} x
 * @param {() => void} [onEdit] своё окно правки (talk2.js)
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

