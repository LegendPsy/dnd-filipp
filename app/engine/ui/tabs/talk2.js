// Вкладка «Отыгрыш», версия 2.0 (Алексей 2026-12-23: «разработай… версию 2.0 усовершенствованную… раздела отыгрыша»).
// Нынешняя вкладка — tabs/talk.js, она не меняется; эта включается переключателем «Настройки» → «Вид приложения» (ver.js).
//
// ЧТО БЫЛО НЕ ТАК. Больше половины экрана занимало то, что читают один раз (описание расы, предыстории, мировоззрения),
// а то, ради чего вкладку открывают за столом, теснилось внизу: у героя с заполненным характером от записей был виден
// только заголовок первой категории. Плитка записи показывала одно имя, за каждой строчкой приходилось заходить внутрь.
//
// ЗАМЫСЕЛ. «Отыгрыш» — вторая сторона «Персонажа» и собран из тех же деталей (character2.js, char2.css): сверху читают,
// снизу, под большим пальцем, делают. Один лист с обычной прокруткой, сверху вниз от постоянного к тому, что меняется:
//   КТО Я        — строка сведений: раса, предыстория, мировоззрение метками; всё, что про них сказано, в одной карточке;
//   ХАРАКТЕР     — четыре постоянных места 2×2 со словами игрока, видны сразу: подглядеть, прежде чем сказать за героя.
//                  Пустое место занимает одну строку. Нажал — карточка одного поля с вопросами, которые помогают его
//                  придумать, а не общая форма на всё;
//   ЯЗЫКИ        — строка сведений;
//   ПРИГОДИТСЯ ВНЕ БОЯ — умение предыстории и то, что раса и класс дают для разговора (where: talk в правилах): раньше
//                  на «Отыгрыше» этого не было вовсе. Та же плитка, что в правой шторке (tile.js), то же окно;
//   ЗАПИСИ       — журнал строками: имя и начало текста, поэтому «сколько он нам должен» видно, не открывая. Восемь
//                  записей и больше — над ними поиск по именам и по тексту.
// Внизу всегда на одном месте «+ Запись», рядом «Роль | Записи N»: докатывают лист, как ленты правой шторки, и сами
// показывают, что сейчас под глазами. Всё вошло в экран — докатывать нечего, и переключателя нет.
// ЗАПИСАТЬ БЫСТРО. Мастер говорит, писать надо сейчас: категория уже выбрана (последняя), имя можно не придумывать —
// им станет начало текста. НЕДОПИСАННОЕ НЕ ТЕРЯЕТСЯ: закрыл карточку, не сохранив, — в следующий раз слова на месте.
// Кнопок, которые делают одно и то же, нет: «+» у каждой категории и приглашение-кнопка из нынешнего вида сюда не взяты.
// ДВИЖЕНИЕ. Только от руки: лист катится под пальцем или по нажатию «Роль» и «Записи». Новая запись ничем не вспыхивает:
// лист докатывается до неё, и слева у неё стоит ровная черта, пока экран не нарисуют снова.
// Стили: engine/ui/talk2.css. Проверка: tests/ui/talk2.test.js.

import { LANGS, ABOUT, ALIGNMENTS } from '../../format/dict.js';
import { backgroundTexts } from '../../../texts/ru/backgrounds/index.js';
import { raceTexts } from '../../../texts/ru/races/index.js';
import { el, btn, say } from './parts.js';
import { ALIGN_WHY, noteGroups, noteView } from './talk.js';
import { strip, edgeMelt } from './character2.js';
import { openPinned } from './fight.js';
import { magicOf, featSheet } from '../magic.js';
import { featSrc, fitCells } from '../magic2.js';
import { tileOf, tileEl } from '../tile.js';
import { markPlace } from '../place.js';

/** @typedef {{id: string, cat: string, n: string, t: string, old?: boolean}} Note */

/** Вопросы, которые помогают придумать поле характера (свои слова, не из книги). @type {Record<string, string[]>} */
const WAY_ASK = {
  traits: ['По чему вас узнают за пять минут разговора: привычка, словечко, манера?', 'Что вы делаете, когда страшно или неловко?'],
  ideals: ['Во что вы верите так, что не отступите?', 'Ради чего рискнёте собой, а ради чего ни за что?'],
  bonds: ['Кто или что вам дороже всего?', 'Кому вы должны, и кто должен вам?'],
  flaws: ['На чём вас легко поймать: страх, жадность, гордость?', 'О чём вы не расскажете даже друзьям?'],
};

/** Готовые категории: их можно выбрать нажатием, пока своих ещё нет. */
const CATS = ['Люди', 'Места', 'Обещания', 'Слухи'];
/** С какого числа записей над ними появляется поиск. */
const FIND_FROM = 8;
/** Самое длинное имя, которое запись берёт из начала своего текста. */
const NAME_FROM_TEXT = 40;

/**
 * @param {HTMLElement} pane
 * @param {import('../sheet.js').SheetCtx} ctx
 */
export function mountTalk2(pane, ctx) {
  const root = el('div', 'p2 rl');
  const top = el('div', 'p2-top rl-top');
  root.append(top);
  pane.append(root);

  // ——— роль: кто я и как меня играть ———
  const who = whoStrip(ctx);
  if (who) top.append(who);
  const ways = el('div', 'rl-ways');
  for (const k of Object.keys(ABOUT)) ways.append(wayCell(ctx, k));
  top.append(ways, langStrip(ctx));
  const help = helpTiles(ctx);
  if (help) top.append(help);

  // ——— записи и низ ———
  const melt = edgeMelt(top);
  const notes = notesPart(ctx, () => { melt(); });
  top.append(notes);
  root.append(navRow(ctx, top, notes));

  // плитки меряются, когда лист уже на экране; прокрутка остаётся там, где её оставили до перерисовки
  if (help) fitCells(help);
  document.fonts?.ready.then(() => { if (help?.isConnected) fitCells(help); });
  top.scrollTop = ctx.ui.roleAt || 0;
  top.addEventListener('scroll', () => { ctx.ui.roleAt = top.scrollTop; }, { passive: true });
  showFresh(ctx, top);
}

// ——— кто я ———

/** Имя без уточнения в скобках: «Тифлинг (Книга игрока)» → «Тифлинг». @param {string} n */
const bare = (n) => n.replace(/\s*\([^)]*\)$/, '');

/**
 * Рассказ и слова игрока: абзацы как есть, без разметки игровых слов («полагаться на себя» — не дальность «на себя»).
 * @param {HTMLElement} box @param {string} text
 */
function tale(box, text) {
  for (const t of text.split('\n')) {
    const p = el('p', 'drawer-text rp-note-t', t);
    p.dataset.mk = '1';
    box.append(p);
  }
}

/** «Кто я»: раса (у кого есть, разновидность), предыстория, мировоззрение метками; в карточке — всё о них. @param {any} ctx */
function whoStrip(ctx) {
  const b = ctx.hero.build || {};
  const race = ctx.rules.races?.get?.(b.race);
  const sub = race?.subs?.find((/** @type {any} */ x) => x.id === b.sub);
  const bg = ctx.rules.backgrounds?.get?.(b.bg);
  const al = ctx.hero.who?.align;
  /** @type {{n: string, k: string, texts: string[]}[]} */
  const parts = [];
  /** @param {any} t */
  const textOf = (t) => t?.f || t?.s || '';
  if (race) parts.push({ k: 'race', n: bare(sub?.n || race.n), texts: [textOf(raceTexts[b.race]), sub ? textOf(raceTexts[`${b.race}/${b.sub}`]) : ''] });
  if (bg) parts.push({ k: 'bg', n: bg.n, texts: [textOf(backgroundTexts[b.bg])] });
  if (al && ALIGN_WHY[al]) parts.push({ k: 'align', n: ALIGNMENTS[al], texts: [`${ALIGN_WHY[al]}\nМировоззрение подсказывает, как герой обычно поступает. Это не запрет: можно сыграть иначе, если есть причина.`] });
  if (!parts.length) return null;
  const { b: node, tags } = strip('rl-who', 'Кто я', () => ctx.drawer.show({
    title: 'Кто я', sub: 'происхождение, прошлое, взгляды',
    body: (/** @type {HTMLElement} */ box) => {
      for (const p of parts) {
        box.append(el('h3', 'rest-h', p.n));
        for (const t of p.texts.filter(Boolean)) tale(box, t);
      }
    },
  }));
  for (const p of parts) {
    const t = el('span', 'val p2-tag', p.n);
    t.dataset.who = p.k;
    tags.append(t);
  }
  return node;
}

/** Языки метками; в карточке — что значит знать язык. @param {any} ctx */
function langStrip(ctx) {
  const langs = (ctx.sheet.langs || []).map((/** @type {string} */ id) => LANGS[id] || id);
  const { b, tags } = strip('rl-langs', 'Языки', () => ctx.drawer.show({
    title: 'Языки', sub: langs.join(', '),
    body: (/** @type {HTMLElement} */ x) => say(x, 'На этих языках вы говорите, читаете и пишете. Чужую речь без общего языка поймёт только магия: например, заклинания «Понимание языков» и «Языки».'),
  }));
  for (const n of langs) tags.append(el('span', 'val p2-tag', n));
  if (!langs.length) tags.append(el('span', 'val-none', 'нет'));
  return b;
}

// ——— характер ———

/**
 * Место поля характера: подпись и слова игрока (до пяти строк, остальное в карточке); пустое зовёт вписать.
 * @param {any} ctx @param {string} k поле ABOUT
 */
function wayCell(ctx, k) {
  const v = ctx.hero.who?.about?.[k] || '';
  const b = btn('p2-strip rl-way' + (v ? '' : ' is-empty'), () => (v ? wayRead(ctx, k) : ctx.drawer.show(wayForm(ctx, k))));
  b.dataset.about = k;
  const t = el('span', 'rl-way-t', v || '+ вписать');
  b.append(el('span', 'p2-sl', ABOUT[k]), t);
  return b;
}

/** Поле характера целиком; «Изменить» — следующей страницей той же карточки. @param {any} ctx @param {string} k */
function wayRead(ctx, k) {
  ctx.drawer.show({
    title: ABOUT[k], sub: 'характер',
    body: (/** @type {HTMLElement} */ box) => {
      tale(box, ctx.hero.who?.about?.[k] || '');
      const row = el('div', 'rp-acts rl-acts');
      const edit = btn('go', () => ctx.drawer.push(wayForm(ctx, k)));
      edit.textContent = 'Изменить';
      row.append(edit);
      box.append(row);
    },
  });
}

/** Вписать или поправить поле характера: вопросы-подсказки, текст, «Сохранить». @param {any} ctx @param {string} k */
function wayForm(ctx, k) {
  const was = ctx.hero.who?.about?.[k] || '';
  return {
    title: ABOUT[k], sub: 'своими словами',
    body: (/** @type {HTMLElement} */ box) => {
      const ask = el('ul', 'rl-ask');
      for (const q of WAY_ASK[k] || []) ask.append(el('li', '', q));
      const ta = /** @type {HTMLTextAreaElement} */ (el('textarea', 'tk-ta rl-ta'));
      ta.name = k;
      ta.rows = 5;
      ta.maxLength = 600;
      ta.setAttribute('aria-label', ABOUT[k]);
      const form = el('div', 'tk-form');
      form.append(ta);
      const out = el('p', 'drawer-foot');
      const draft = keepDraft(ctx, 'about.' + k, form, { text: was }, () => ({ text: ta.value }), (d) => { ta.value = d.text; });
      const save = btn('go', () => {
        if (ta.value.trim() !== was) {
          const r = ctx.play({ t: 'who.about', k, v: ta.value });
          if (r.no) { out.textContent = r.no.n; return; }
        }
        draft.drop();
        ctx.drawer.hide();
        ctx.redraw();
      });
      save.textContent = 'Сохранить';
      box.append(ask, form, save, out);
    },
  };
}

/**
 * НЕДОПИСАННОЕ НЕ ТЕРЯЕТСЯ. Слова из полей помнятся, пока их не сохранили: карточку закрыли мимо или крестиком — в
 * следующий раз она откроется с ними и строкой об этом; «Начать заново» возвращает то, что было сохранено.
 * Помнит открытый лист (ctx.ui), как и другие выборы экрана.
 * @template {Record<string, string>} T
 * @param {any} ctx @param {string} key @param {HTMLElement} form поля; строка о недописанном встаёт над ними
 * @param {T} was что сохранено @param {() => T} read @param {(d: T) => void} write
 */
function keepDraft(ctx, key, form, was, read, write) {
  /** @type {Record<string, T>} */
  const all = (ctx.ui.drafts ||= {});
  const same = (/** @type {T} */ a, /** @type {T} */ b) => Object.keys(b).every((k) => (a[k] || '').trim() === (b[k] || '').trim());
  const drop = () => { delete all[key]; };
  const keep = () => { const d = read(); if (same(d, was)) drop(); else all[key] = d; };
  write(all[key] || was);
  if (all[key]) {
    const line = el('p', 'rl-draft');
    const anew = btn('rl-anew', () => { drop(); write(was); line.remove(); });
    anew.textContent = 'Начать заново';
    line.append(el('span', '', 'Здесь то, что вы не сохранили в прошлый раз.'), anew);
    form.prepend(line);
  }
  form.addEventListener('input', keep);
  return { drop, keep };
}

// ——— пригодится вне боя ———

/**
 * Умения, которые помогают вне боя: отмеченные в правилах «в разговоре» и умение предыстории. С кнопкой — плитка умения,
 * без кнопки — пунктир и источник, ровно как в правой шторке. Нет таких — места нет.
 * @param {any} ctx @returns {HTMLElement | null}
 */
function helpTiles(ctx) {
  const m = magicOf(ctx);
  const talk = new Set((ctx.sheet.feats || []).filter((/** @type {any} */ f) => f.kind === 'bg' || f.where?.includes('talk')).map((/** @type {any} */ f) => f.id));
  /** @type {HTMLElement[]} */
  const tiles = [];
  for (const a of [...m.pools.flatMap((p) => p.acts.map((/** @type {any} */ x) => x.a)), ...m.solo]) {
    if (talk.has(a.src?.id)) tiles.push(tileEl(tileOf(ctx, { kind: 'act', act: a }), () => { openPinned(ctx, { k: 'act', id: a.id }); }, { cls: 'm2-act' }));
  }
  for (const f of m.feats) {
    if (!talk.has(f.id)) continue;
    const src = featSrc(ctx, f, m.form?.n || '');
    const t = tileEl(tileOf(ctx, { kind: 'feat', f }), () => featSheet(ctx, f), { cls: 'm2-ft is-auto', note: src.n, lit: true });
    t.dataset.alt = src.alt;
    tiles.push(t);
  }
  if (!tiles.length) return null;
  const box = el('section', 'rl-help ft-new');
  const grid = markPlace(el('div', 'm2-grid'), 'talk.help');
  grid.append(...tiles);
  box.append(el('h2', 'p2-cap', 'Пригодится вне боя'), grid);
  return box;
}

// ——— записи ———

/** Для поиска: без разницы между «е» и «ё», заглавными и строчными. @param {string} t */
const flat = (t) => t.toLowerCase().replace(/ё/g, 'е');

/**
 * Начало текста записи одной строкой; имя взято из начала текста — продолжение с того места, где имя кончилось;
 * при поиске — то место текста, где нашлось слово.
 * @param {string} t @param {string} q @param {string} [name] @returns {string}
 */
export function noteGist(t, q, name = '') {
  const line = t.replace(/\s+/g, ' ').trim();
  const at = q ? flat(line).indexOf(q) : -1;
  if (at < 24) {
    if (!name || !line.startsWith(name)) return line;
    const rest = line.slice(name.length);
    if (/^[а-яёa-z\d]/i.test(rest)) return line; // имя совпало с началом слова, а не с целым словом
    return rest.replace(/^[\s.,;:!?—-]+/, '');
  }
  const from = line.lastIndexOf(' ', at - 12) + 1;
  return `…${line.slice(from)}`;
}

/**
 * Записи: заголовок, поиск (когда записей много), строки по категориям.
 * @param {any} ctx @param {() => void} changed список стал другой высоты
 */
function notesPart(ctx, changed) {
  const sec = el('section', 'rl-notes');
  sec.append(el('h2', 'm2-h rl-h', 'Записи'));
  const list = el('div', 'rl-cats');
  const groups = noteGroups(ctx.hero);
  const count = groups.reduce((n, g) => n + g.list.length, 0);
  const fill = () => {
    const q = count >= FIND_FROM ? flat((ctx.ui.noteFind || '').trim()) : '';
    list.replaceChildren();
    for (const g of groups) {
      const hit = g.list.filter((/** @type {Note} */ x) => !q || flat(`${g.cat}\n${x.n}\n${x.t}`).includes(q));
      if (!hit.length) continue;
      const box = el('section', 'rl-cat');
      box.dataset.cat = g.cat;
      const h = el('h3', 'p2-cap rl-cat-h', g.cat);
      h.append(el('i', 'rl-cat-c', String(hit.length)));
      const rows = el('div', 'rl-rows');
      for (const x of hit) rows.append(noteRow(ctx, x, q));
      box.append(h, rows);
      list.append(box);
    }
    if (!count) list.append(el('p', 'rl-none', 'Пока пусто. Записывайте сюда людей, места и обещания: лист запомнит их вместе с героем.'));
    else if (!list.childElementCount) list.append(el('p', 'rl-none', 'Такого в записях нет. Попробуйте другое слово или его начало.'));
  };
  if (count >= FIND_FROM) {
    const find = /** @type {HTMLInputElement} */ (el('input', 'bg-find rl-find'));
    find.type = 'search';
    find.placeholder = 'Найти в записях';
    find.setAttribute('aria-label', 'Найти в записях');
    find.value = ctx.ui.noteFind || '';
    find.addEventListener('input', () => {
      // нашлось мало — лист не съезжает из-под пальца: раздел держит высоту, пока ищут
      if (!sec.style.minHeight) sec.style.minHeight = `${sec.offsetHeight}px`;
      ctx.ui.noteFind = find.value;
      if (!find.value.trim()) sec.style.minHeight = '';
      fill();
      changed();
    });
    sec.append(find);
  }
  fill();
  sec.append(list);
  return sec;
}

/** Строка журнала: имя и начало текста; нажатие — запись целиком. @param {any} ctx @param {Note} x @param {string} q */
function noteRow(ctx, x, q) {
  const b = btn('rl-row' + (ctx.ui.noteFresh && ctx.ui.noteFresh === x.id ? ' is-fresh' : ''), () => noteView(ctx, x, () => ctx.drawer.push(noteForm(ctx, x))));
  b.dataset.note = x.id || 'old';
  b.append(el('b', 'rl-row-n', x.n));
  const g = noteGist(x.t || '', q, x.n);
  if (g) b.append(el('span', 'rl-row-t', g));
  return b;
}

/** Только что сохранённая запись: докатить лист до неё; черта у строки стоит до следующей перерисовки. @param {any} ctx @param {HTMLElement} top */
function showFresh(ctx, top) {
  if (!ctx.ui.noteFresh) return;
  delete ctx.ui.noteFresh;
  const row = /** @type {HTMLElement | null} */ (top.querySelector('.rl-row.is-fresh'));
  if (!row) return;
  const a = row.getBoundingClientRect(), b = top.getBoundingClientRect();
  if (a.top < b.top || a.bottom > b.bottom - 30) top.scrollTop += a.top - b.top - (b.height - a.height) / 2;
}

/** Имя записи из начала её текста: первое предложение, а если оно длинное — сколько входит целыми словами. @param {string} text */
export function nameFromText(text) {
  const line = text.trim().split('\n')[0].replace(/\s+/g, ' ').trim().split(/(?<=[^\s.]{3}[.!?])\s/)[0];
  if (line.length <= NAME_FROM_TEXT) return line.replace(/[.,;:]$/, '');
  const cut = line.slice(0, NAME_FROM_TEXT + 1);
  const at = cut.lastIndexOf(' ');
  // предлог или союз в конце не оставляем: «обещал починить меч к» → «обещал починить меч»
  return (at > 12 ? cut.slice(0, at).replace(/(\s(?:[а-яё]{1,2}|для|без|под|над|при|про|или|что|как|его|нас|нам|вам|вас))+$/i, '') : cut.slice(0, NAME_FROM_TEXT)).replace(/[\s.,;:—-]+$/, '').trim();
}

/**
 * Карточка записи: имя (можно не писать), текст, категория нажатием. Новая или правка.
 * @param {any} ctx @param {Note | null} x
 */
function noteForm(ctx, x) {
  return {
    title: x && !x.old ? 'Изменить запись' : 'Новая запись',
    body: (/** @type {HTMLElement} */ box) => {
      const mine = /** @type {Note[]} */ (ctx.hero.who?.notes || []);
      const own = [...new Set([...mine.map((y) => y.cat), ...(x?.old ? [] : x ? [x.cat] : [])])];
      const cats = [...own, ...CATS.filter((c) => !own.includes(c))];
      const first = (!x?.old && x?.cat) || ctx.ui.noteCat || mine[mine.length - 1]?.cat || CATS[0];
      const form = el('div', 'tk-form rp-form rl-form');
      const ni = /** @type {HTMLInputElement} */ (el('input', 'tk-ta rp-in'));
      ni.name = 'n';
      ni.maxLength = 80;
      ni.placeholder = 'Трактирщик Орм';
      const ta = /** @type {HTMLTextAreaElement} */ (el('textarea', 'tk-ta rl-ta'));
      ta.name = 'text';
      ta.rows = 5;
      ta.maxLength = 3000;
      ta.placeholder = 'Кто это, что обещали, что сказал мастер';
      // категория: нажать готовую; «Своя» открывает поле для слова
      let cat = first;
      const chips = el('div', 'rp-cat-chips');
      const ci = /** @type {HTMLInputElement} */ (el('input', 'tk-ta rp-in'));
      ci.name = 'cat';
      ci.maxLength = 40;
      ci.placeholder = 'Например: Задания';
      ci.setAttribute('aria-label', 'Своя категория');
      const paint = () => {
        ci.hidden = cat !== '';
        for (const c of /** @type {NodeListOf<HTMLElement>} */ (chips.querySelectorAll('.ft-chip'))) {
          const on = c.dataset.cat === cat;
          c.classList.toggle('is-on', on);
          c.setAttribute('aria-pressed', String(on));
        }
      };
      for (const c of [...cats, '']) {
        const b = btn('ft-chip', () => { cat = c; paint(); draft.keep(); });
        b.dataset.cat = c;
        b.textContent = c || 'Своя…';
        chips.append(b);
      }
      /** @param {string} n @param {HTMLElement[]} nodes @param {string} [tag] */
      const field = (n, nodes, tag = 'label') => { const f = el(tag, 'tk-field'); f.append(el('span', 'tk-field-n', n), ...nodes); return f; };
      form.append(field('Название (можно не писать)', [ni]), field('Текст', [ta]), field('Куда положить', [chips, ci], 'div'));
      const draft = keepDraft(ctx, 'note.' + (x ? x.id || 'old' : 'new'), form, { n: x?.old ? '' : x?.n || '', text: x?.t || '', cat: first, own: '' },
        () => ({ n: ni.value, text: ta.value, cat, own: ci.value }),
        (d) => { ni.value = d.n; ta.value = d.text; cat = d.cat; ci.value = d.own; paint(); });
      const out = el('p', 'drawer-foot');
      const save = btn('go', () => {
        const n = ni.value.trim() || nameFromText(ta.value);
        const c = (cat || ci.value).trim();
        if (!n) { out.textContent = 'Напишите название или текст.'; return; }
        if (!c) { out.textContent = 'Напишите свою категорию или нажмите готовую.'; return; }
        const r = ctx.play({ t: 'note.set', cat: c, n, text: ta.value, ...(x?.id ? { id: x.id } : {}), ...(x?.old ? { old: true } : {}) });
        if (r.no) { out.textContent = r.no.n; return; }
        draft.drop();
        ctx.ui.noteCat = c;
        ctx.ui.noteFind = '';
        ctx.ui.noteFresh = r.events?.find?.((/** @type {any} */ e) => e.t === 'note.set')?.id ?? x?.id;
        ctx.drawer.hide();
        ctx.redraw();
      });
      save.textContent = 'Сохранить';
      box.append(form, save, out);
    },
  };
}

// ——— низ ———

/**
 * Нижняя строка: «Роль | Записи N» докатывает лист и показывает, что под глазами; «+ Запись» — на одном месте у любого героя.
 * @param {any} ctx @param {HTMLElement} top @param {HTMLElement} notes
 */
function navRow(ctx, top, notes) {
  const row = el('div', 'p2-nav rl-nav');
  const seg = el('div', 'rl-seg');
  seg.setAttribute('role', 'group');
  seg.setAttribute('aria-label', 'Докатить лист');
  const count = notes.querySelectorAll('.rl-row').length;
  const total = noteGroups(ctx.hero).reduce((n, g) => n + g.list.length, 0) || count;
  const calm = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  /** Где начинаются записи, в точках прокрутки. */
  const at = () => notes.getBoundingClientRect().top - top.getBoundingClientRect().top + top.scrollTop;
  /** @param {number} y */
  const roll = (y) => top.scrollTo({ top: y, behavior: calm() ? 'auto' : 'smooth' });
  const role = btn('rl-seg-b', () => roll(0));
  role.textContent = 'Роль';
  const list = btn('rl-seg-b', () => roll(at()));
  list.append('Записи');
  if (total) list.append(el('i', 'rl-seg-c', String(total)));
  seg.append(role, list);
  const add = btn('p2-go rl-add', () => ctx.drawer.show(noteForm(ctx, null)));
  add.append(el('span', 'p2-go-t', '+ Запись'));
  row.append(seg, add);
  const seeking = () => !!notes.querySelector('.rl-find') && !!ctx.ui.noteFind;
  const spy = () => {
    const room = top.scrollHeight - top.clientHeight;
    // пока ищут, список короче: переключатель от этого не пропадает
    if (!seeking()) seg.hidden = room <= 2;
    // «Записи» — когда их начало поднялось выше середины экрана или лист докачен до конца
    const on = top.scrollTop > 2 && (at() - top.scrollTop < top.clientHeight * 0.4 || top.scrollTop >= room - 2);
    for (const [b, is] of /** @type {[HTMLElement, boolean][]} */ ([[role, !on], [list, on]])) {
      b.classList.toggle('is-on', is);
      b.setAttribute('aria-pressed', String(is));
    }
  };
  top.addEventListener('scroll', spy, { passive: true });
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => { if (top.isConnected) spy(); }).observe(top);
  requestAnimationFrame(spy);
  document.fonts?.ready.then(() => requestAnimationFrame(spy));
  return row;
}
