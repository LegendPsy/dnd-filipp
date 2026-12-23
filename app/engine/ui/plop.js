// @ts-check
// КОНЕЦ СХЛОПЫВАНИЯ карточки: щель стягивается в точку. Алексей 2026-12-23: «чтобы в конце схлопывания она как бы не
// просто исчезала, а… в точку уходила».
//
// Сценарий (физическая правда, шесть звеньев):
//  причина — створки карточки сомкнулись на скорости (cards.css, card-shut); носитель — золотая кромка её рамки: от
//  карточки осталась одна светлая щель; контакт — середина щели; материал — щель натянута, как плёнка воды;
//  последствие — она стягивается с концов в точку; возврат — точка смыкается, и экран такой, как до нажатия.
// Больше ничего не добавлять: звёздочку из точки он посмотрел и убрал, расходящийся круг («бульк») пожил в приложении
// полдня и тоже убран: «это правда красиво… но, как оказалось, когда часто и много это делаешь, оно отвлекает».
// Нажатиям не мешает; новая карточка убирает недоигранное сразу (drawer.js зовёт plopOff).

/** Последняя щель: она всегда одна. @type {HTMLElement|null} */
let cur = null;

/** Убрать щель сразу (открыли новую карточку). */
export function plopOff() {
  cur?.remove();
  cur = null;
}

/**
 * Стянуть щель в точку: она появляется в миг, когда створки сомкнулись (задержки — в cards.css, .card-plop).
 * @param {HTMLElement} layer слой карточки @param {HTMLElement} sec уходящая карточка
 */
export function plop(layer, sec) {
  plopOff();
  const host = layer.parentElement; // рядом со слоем карточки: сам слой прячется раньше, чем щель стянется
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
  n.append(slit);
  host.append(n);
  cur = n;
  const off = () => { if (cur === n) cur = null; n.remove(); };
  slit.addEventListener('animationend', off);
  setTimeout(off, 600);
}
