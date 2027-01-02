// @ts-check
// ОКОШКО-ВОПРОС, одно на всё приложение (каталог, ОК-12, Алексей 2026-12-24): вопрос, строка пояснения и ответы.
// Опасное и обычное выглядят одинаково, меняются только слова: слева тихая «Оставить», справа само дело.
//   sureAsk   «Точно?»: выбросить, продать, удалить, отозвать. Двойных нажатий по одной кнопке в приложении нет
//   notice    вопрос с шагами внутри дела («Чем наложить?», «Сменить концентрацию?», «Нужен компонент»)
//   askActs   ряд ответов: его же ставит окно, которое само вопрос («Отозвать существо?», «Снять облик?»)

import { deedBtn, softBtn } from './buttons.js';
import { placeAsk } from './cards.js';
import { coverClass, lookNow } from './skin.js';

/** @param {string} tag @param {string} cls @param {string} [text] */
function el(tag, cls, text) {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

/**
 * Ряд ответов: «Оставить» слева, дело справа. Длинные слова не режутся: дело встаёт строкой выше.
 * @param {{no?: string, onNo?: () => void, yes?: string | HTMLElement, onYes?: () => void}} o yes — слово или готовая кнопка дела
 */
export function askActs(o) {
  const row = el('div', 'ask-acts');
  if (o.no) row.append(softBtn(o.no, () => o.onNo?.(), 'ask-no'));
  if (typeof o.yes === 'string') row.append(deedBtn(o.yes, () => o.onYes?.(), 'ask-yes'));
  else if (o.yes) { o.yes.classList.add('ask-yes'); row.append(o.yes); }
  return row;
}

/**
 * «Точно?»: дело, которое не хочется сделать случайно. Встаёт у нажатой кнопки поверх открытого окна.
 * @param {HTMLElement} from нажатая кнопка
 * @param {{title: string, sub?: string, text?: string, yes: string, no?: string, run: () => void, stop?: () => void}} o  stop — что сделать, если отказались
 */
export function sureAsk(from, o) {
  const body = el('div', 'ask-t');
  for (const t of (o.text || '').split('\n').filter(Boolean)) body.append(el('p', 'drawer-text', t));
  body.hidden = !body.childNodes.length;
  return notice(from, { title: o.title, sub: o.sub, body, yes: o.yes, no: o.no || 'Оставить', onYes: o.run, onNo: o.stop });
}

/**
 * Окошко-уведомление поверх шторки (Алексей 2026-12-20: «не ещё одна шторка, а просто как уведомление»):
 * опускается сверху, ждёт выбора (само не уходит), описание в шторке под ним не сдвигается.
 * Все вопросы одного действия идут в этом же окошке по шагам: круг → смена концентрации → на кого…
 * Окошко уже открыто — оно не открывается второй раз, а показывает следующий шаг.
 * Нажали ответ, а следующего шага не появилось — окошко уезжает вверх само.
 * @param {HTMLElement} from элемент внутри шторки или окошка
 * @param {{title: string, sub?: string, body: HTMLElement, yes?: string, no?: string, onYes?: () => void, onNo?: () => void}} o
 * @returns {any} окошко: step(o) — следующий шаг, close() — убрать, run(fn) — ответ (закроет, если шага не будет)
 */
export function notice(from, o) {
  const host = /** @type {HTMLElement} */ (from.closest('.app-notice')?.parentElement
    || from.closest('.drawer-layer, .side-layer, .r2-layer, .lv-layer')?.parentElement
    || document.querySelector('.drawer-layer')?.parentElement || document.body);
  const open = /** @type {any} */ (host.querySelector(':scope > .app-notice:not(.is-off) > .app-notice-card'));
  if (open?.step) { open.step(o); return open; }
  // вне листа (главное меню) облик надевает само окошко: краски и заливка вопроса живут внутри облика, и без него карточка
  // была прозрачной, а «Удалить героя?» лежало прямо на списке (ВП-37)
  const layer = el('div', 'app-notice' + (host.closest('.skin-on') ? '' : ` is-out ${coverClass(lookNow())}`) + (host === document.body ? ' is-page' : ''));
  const card = /** @type {any} */ (el('div', 'app-notice-card'));
  card.setAttribute('role', 'alertdialog');
  let gone = false;
  card.close = (/** @type {() => void} */ then = () => {}) => {
    if (!gone) {
      gone = true;
      layer.classList.remove('is-on');
      layer.classList.add('is-off');
      // смыкается к своей середине, как карточка (cards.css)
      setTimeout(() => layer.remove(), 280);
    }
    then();
  };
  let stepped = 0;
  /** ответ: выполнить; если он не открыл следующий шаг — окошко закрывается @param {() => void} fn */
  card.run = (fn) => {
    const was = stepped;
    fn();
    if (stepped === was) card.close();
  };
  card.step = (/** @type {typeof o} */ s) => {
    const h0 = stepped ? card.offsetHeight : 0;
    stepped++;
    const inner = el('div', 'app-notice-in');
    inner.append(el('b', 'app-notice-q', s.title));
    if (s.sub) inner.append(el('small', 'app-notice-s', s.sub));
    inner.append(s.body, askActs({ no: s.no ?? 'Отмена', onNo: () => card.close(s.onNo), yes: s.yes, onYes: () => card.run(s.onYes || (() => {})) }));
    card.replaceChildren(inner);
    if (h0) {
      // следующий шаг: окошко плавно меняет высоту, новое содержимое въезжает справа
      const h1 = card.offsetHeight;
      card.animate?.([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 220, easing: 'cubic-bezier(.3, 1.2, .5, 1)' });
      inner.animate?.([{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'ease-out' });
      placeAsk(layer, card); // новый шаг выше прежнего — окошко остаётся на экране
    }
  };
  card.step(o);
  layer.append(card);
  // нажатие мимо окошка: оно чуть вздрагивает — ждёт ответа
  layer.addEventListener('pointerdown', (e) => {
    if (e.target !== layer) return;
    card.classList.remove('is-nudge');
    void card.offsetWidth;
    card.classList.add('is-nudge');
  });
  // нажали название со справкой (источник на плитке): окошко уступает место описанию, выбор — снова «Использовать»
  layer.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.closest('[data-desc], [data-tip]')) card.close();
  });
  host.append(layer);
  // вопрос встаёт у нажатой кнопки и раскрывается от неё (engine/ui/cards.js)
  placeAsk(layer, card);
  const turned = () => { if (layer.isConnected) placeAsk(layer, card); else removeEventListener('resize', turned); };
  addEventListener('resize', turned);
  requestAnimationFrame(() => layer.classList.add('is-on'));
  return card;
}
