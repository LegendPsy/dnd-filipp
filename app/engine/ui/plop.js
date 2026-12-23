// @ts-check
// «БУЛЬК» в конце схлопывания карточки, версия 2.0. Алексей 2026-12-23 попросил: «чтобы в конце схлопывания она как бы не
// просто исчезала, а… в точку уходила, как будто в пространстве бульк случился»; звёздочку-капельку посмотрел на видео и
// убрал: «вот то, как оно исчезло, и потом вот это кольцо, как бы расходящееся… и всё, и его достаточно».
//
// Сценарий (физическая правда, шесть звеньев):
//  причина — створки карточки сомкнулись на скорости (cards.css, card-shut); носитель — золотая кромка её рамки: от
//  карточки осталась одна светлая щель; контакт — середина щели; материал — пространство ведёт себя как вода: щель
//  стягивается с концов в точку, как плёнка воды в каплю, и точка проваливается («бульк»); последствие — от места
//  провала расходится один тонкий круг: сначала быстро, дальше медленнее; возврат — круг слабеет, пока расходится,
//  и сходит на нет: экран такой, как до нажатия.
// Только у карточек: подсказки и вопросы закрываются слишком часто, там добавка надоест.
// Нажатиям не мешает; новая карточка убирает недоигранный круг сразу (drawer.js зовёт plopOff).

/** Последний круг: он всегда один. @type {HTMLElement|null} */
let cur = null;

/** Убрать круг сразу (открыли новую карточку). */
export function plopOff() {
  cur?.remove();
  cur = null;
}

/**
 * Пустить круг: щель появляется в миг, когда створки сомкнулись (задержки — в cards.css, .card-plop).
 * @param {HTMLElement} layer слой карточки @param {HTMLElement} sec уходящая карточка
 */
export function plop(layer, sec) {
  plopOff();
  const host = layer.parentElement; // рядом со слоем карточки: сам слой прячется раньше, чем разойдётся круг
  if (!host) return;
  const a = host.getBoundingClientRect();
  const b = sec.getBoundingClientRect();
  const n = document.createElement('div');
  n.className = 'card-plop';
  n.setAttribute('aria-hidden', 'true');
  n.style.left = `${b.left + b.width / 2 - a.left}px`;
  n.style.top = `${b.top + b.height / 2 - a.top}px`;
  n.style.setProperty('--w', `${b.width}px`);
  const slit = document.createElement('i');
  slit.className = 'card-plop-slit';
  const ring = document.createElement('i');
  ring.className = 'card-plop-ring';
  n.append(slit, ring);
  host.append(n);
  cur = n;
  const off = () => { if (cur === n) cur = null; n.remove(); };
  ring.addEventListener('animationend', off);
  setTimeout(off, 1000);
}
