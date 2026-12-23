// @ts-check
// ИСКОРКА в конце схлопывания карточки, версия 2.0 (Алексей 2026-12-23: «чтобы в конце схлопывания она как бы не просто
// исчезала, а… в точку уходила, как будто в пространстве бульк случился, и из этой точки маленькая, ещё заметная такая
// искорка, типо звёздочки четырёхугольной, как если бы от воды капелька»).
//
// Сценарий (физическая правда, шесть звеньев):
//  причина — створки карточки сомкнулись на скорости (cards.css, card-shut); носитель — золотая кромка её рамки: от
//  карточки осталась одна светлая щель; контакт — середина щели; материал — пространство ведёт себя как вода: щель
//  стягивается с концов в точку, как плёнка воды в каплю, и точка проваливается («бульк»); последствие — от провала
//  расходится один тонкий круг, а навстречу выскакивает капля того же света, искорка о четырёх лучах; возврат — капля
//  теряет разгон, зависает на миг, падает обратно в ту же точку, и точка её проглатывает: экран такой, как до нажатия.
// Нажатиям не мешает: узел без нажатий, живёт сам по себе и снимается, когда капля упала.

const STAR = '<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0-12C.9-3.6 3.6-.9 12 0 3.6.9.9 3.6 0 12-.9 3.6-3.6.9-12 0-3.6-.9-.9-3.6 0-12Z"/></svg>';

/**
 * Пустить искорку: щель появляется в миг, когда створки сомкнулись (задержки — в cards.css, .card-plop).
 * @param {HTMLElement} layer слой карточки @param {HTMLElement} sec уходящая карточка
 * @returns {() => void} убрать сразу (открыли новую карточку)
 */
export function plop(layer, sec) {
  const host = layer.parentElement;
  if (!host) return () => {};
  const a = host.getBoundingClientRect();
  const b = sec.getBoundingClientRect();
  const n = document.createElement('div');
  n.className = 'card-plop';
  n.setAttribute('aria-hidden', 'true');
  n.style.left = `${b.left + b.width / 2 - a.left}px`;
  n.style.top = `${b.top + b.height / 2 - a.top}px`;
  n.style.setProperty('--w', `${b.width}px`);
  n.innerHTML = `<i class="card-plop-slit"></i><i class="card-plop-ring"></i><i class="card-plop-drop"><i class="card-plop-star">${STAR}</i></i>`;
  host.append(n);
  const off = () => n.remove();
  if (getComputedStyle(n).display === 'none') off();
  else setTimeout(off, 900);
  return off;
}
