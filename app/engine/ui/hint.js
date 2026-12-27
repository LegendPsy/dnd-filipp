// @ts-check
// Вес первый: ПОДСКАЗКА у слова (общий замысел — в engine/ui/cards.js).
// Слово-правило в тексте («преимущество», «спасбросок», «120 футов», «огонь», состояние) отвечает на нажатие
// не новой шторкой, а ярлычком у самого слова: название, суть в одну-две строки и «Читать целиком». Экран под
// ярлычком не двигается и не темнеет. Нажатие мимо (в том числе на другое слово или кнопку) убирает ярлычок,
// и само это нажатие делает своё дело. Подсказка всегда одна.
// «Читать целиком» открывает правило целиком: карточкой от этого же слова, а если карточка уже открыта — следующей
// её страницей («‹ назад» вернёт ровно сюда).
// Названия вещей (заклинание, умение, предмет, раса…) подсказкой не отвечают: у них сразу карточка.
//
// Движение: ярлычок выдвигается от слова (от своего хвостика) коротким ходом и так же уходит. Сам не появляется.

import { ruleTips } from '../../texts/ru/rules.js';
import { conditionTexts } from '../../texts/ru/features/conditions.js';
import { plain } from '../../texts/markup.js';
import { descOf, descSheet } from './desc.js';
import { tipOf, tipSheet } from './tips.js';
import { anchorNext, tapPoint } from './cards.js';
import { moreBtn } from './buttons.js';

/** Виды ссылок, которые объясняются одной-двумя строками. Остальное — вещи, у них карточка. */
const TERMS = new Set(['rule', 'cond', 'dmg', 'skill', 'lang']);
/** Длиннее суть не бывает: дальше «Читать целиком». */
const MAX = 190;

/** @type {{ node: HTMLElement, at: HTMLElement, off: () => void }|null} */
let cur = null;
/** Слово, чью подсказку только что закрыли нажатием на него же: второе нажатие закрывает, а не открывает заново. */
/** @type {{ at: Element, t: number }|null} */
let shut = null;

/**
 * Начало текста: первый абзац, не длиннее MAX, обрезан по концу предложения (или по слову, с многоточием).
 * @param {string} text
 */
export function essence(text) {
  const p = plain(String(text || '')).split('\n').map((s) => s.trim()).find(Boolean) || '';
  if (p.length <= MAX) return p;
  const cut = p.slice(0, MAX);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  if (end > 60) return cut.slice(0, end + 1);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:—–-]+$/, '').trimEnd() + '…';
}

/**
 * Что сказать подсказкой про слово. Вещь (не правило) или нечего сказать — null: откроется карточка.
 * @param {any} ctx @param {HTMLElement} t слово с data-tip или data-desc (или знак плитки с data-hint-t)
 * @returns {{ title: string, text: string, more: (() => void)|null }|null}
 */
export function hintOf(ctx, t) {
  // знак плитки в описании (cards.js dressMarks): слова подсказки лежат на нём самом, «Читать целиком» — правило или источник
  if (t.dataset.hintT) {
    const more = t.dataset.hintMore;
    return { title: t.dataset.hintT, text: t.dataset.hintX || '', more: more ? () => descSheet(ctx, more) : null };
  }
  const key = t.dataset.tip;
  if (key) {
    const tip = tipOf(key);
    if (!tip) return null;
    const text = tip.s || essence(tip.f);
    return { title: tip.n, text, more: plain(tip.f).length > text.length + 12 ? () => tipSheet(ctx, key) : null };
  }
  const ref = String(t.dataset.desc || '');
  const [kind, id = ''] = ref.split(':');
  if (!TERMS.has(kind)) return null;
  const d = descOf(ctx, ref);
  if (!d) return null;
  const short = kind === 'rule' ? ruleTips[id]?.s : kind === 'cond' ? conditionTexts[id]?.s : '';
  const text = short || essence(d.text);
  if (!text) return null;
  return { title: d.title, text, more: plain(d.text).length > text.length + 12 ? () => descSheet(ctx, ref) : null };
}

/** Убрать подсказку (если есть). */
export function closeHint() {
  const c = cur;
  if (!c) return;
  cur = null;
  c.off();
  c.at.classList.remove('is-hint-on');
  // уходит створками, как карточка (cards.css, hint-shut): края смыкаются к середине подсказки
  const node = c.node;
  node.classList.remove('is-in');
  node.classList.add('is-out');
  if (getComputedStyle(node).animationName === 'none') { node.remove(); return; }
  node.addEventListener('animationend', (e) => { if (e.target === node) node.remove(); });
  setTimeout(() => node.remove(), 230);
}

/** Открыта ли подсказка. */
export const hintOpen = () => !!cur;

/**
 * Показать подсказку у слова.
 * @param {HTMLElement} host корень листа (в нём лежат слои)
 * @param {HTMLElement} at слово
 * @param {{ title: string, text: string, more: (() => void)|null }} d
 */
export function showHint(host, at, d) {
  closeHint();
  const node = document.createElement('div');
  node.className = 'card-hint';
  node.setAttribute('role', 'note');
  const title = document.createElement('b');
  title.className = 'card-hint-t';
  title.textContent = d.title;
  const text = document.createElement('p');
  text.className = 'card-hint-x';
  text.textContent = d.text;
  node.append(title, text);
  if (d.more) {
    const go = d.more;
    node.append(moreBtn((e) => {
      e.stopPropagation();
      closeHint();
      anchorNext(at);
      go();
    }, { away: true, cls: 'card-hint-more' }));
  }
  const tail = document.createElement('i');
  tail.className = 'card-hint-tail';
  tail.setAttribute('aria-hidden', 'true');
  node.append(tail);
  host.append(node);
  node.addEventListener('away', closeHint); // «назад» телефона (win-back.js)

  // где встать: над строкой слова, если там есть место, иначе под ней; по ширине — у слова, но в пределах экрана
  const H = host.getBoundingClientRect();
  const p = tapPoint();
  const rects = [...at.getClientRects()];
  const r = (p.fresh && rects.find((q) => p.x >= q.left - 3 && p.x <= q.right + 3 && p.y >= q.top - 3 && p.y <= q.bottom + 3)) || rects[0] || at.getBoundingClientRect();
  const w = node.offsetWidth, h = node.offsetHeight;
  const cx = (r.left + r.right) / 2 - H.left;
  const left = Math.max(10, Math.min(cx - w / 2, H.width - 10 - w));
  const safeT = parseFloat(getComputedStyle(node).getPropertyValue('scroll-margin-top')) || 0; // = var(--safe-t), см. cards.css
  const above = r.top - H.top - h - 12 >= safeT + 4;
  node.dataset.side = above ? 'up' : 'down';
  node.style.left = `${Math.round(left)}px`;
  node.style.top = `${Math.round(above ? r.top - H.top - h - 10 : r.bottom - H.top + 10)}px`;
  node.style.setProperty('--tx', `${Math.round(Math.max(16, Math.min(w - 16, cx - left)))}px`);
  at.classList.add('is-hint-on');
  requestAnimationFrame(() => node.classList.add('is-in'));

  const was = at.getBoundingClientRect();
  /** @param {Event} e */
  const onDown = (e) => {
    if (e.target instanceof Node && node.contains(e.target)) return;
    if (e.target instanceof Node && at.contains(e.target)) shut = { at, t: Date.now() };
    closeHint();
  };
  /** @param {Event} e */
  // Прокрутка уводит слово от подсказки, тогда она уходит. Но событие прокрутки приходит с опозданием: текст доехал, слово
  // нажали, и только потом браузер о прокрутке сообщил. Слово не сдвинулось — подсказка остаётся.
  const onScroll = (e) => {
    if (e.target instanceof Node && node.contains(e.target)) return;
    const q = at.getBoundingClientRect();
    if (Math.abs(q.top - was.top) > 2 || Math.abs(q.left - was.left) > 2) closeHint();
  };
  /** @param {KeyboardEvent} e */
  const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); closeHint(); } }; // один Esc закрывает одно: окно под подсказкой остаётся
  const doc = host.ownerDocument;
  doc.addEventListener('pointerdown', onDown, true);
  doc.addEventListener('scroll', onScroll, true);
  doc.addEventListener('keydown', onKey, true);
  globalThis.addEventListener?.('resize', closeHint);
  cur = {
    node, at,
    off() {
      doc.removeEventListener('pointerdown', onDown, true);
      doc.removeEventListener('scroll', onScroll, true);
      doc.removeEventListener('keydown', onKey, true);
      globalThis.removeEventListener?.('resize', closeHint);
    },
  };
}

/**
 * Нажали слово с объяснением. true — ответили подсказкой (или закрыли её вторым нажатием);
 * false — это вещь, ей нужна карточка (её откроет вызывающий, как раньше).
 * @param {any} ctx @param {HTMLElement} host @param {HTMLElement} t
 */
export function wordHint(ctx, host, t) {
  if (shut && shut.at === t && Date.now() - shut.t < 700) { shut = null; return true; }
  shut = null;
  const d = hintOf(ctx, t);
  if (!d) { closeHint(); anchorNext(t); return false; }
  showHint(host, t, d);
  return true;
}
