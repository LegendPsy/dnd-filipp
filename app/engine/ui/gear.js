// @ts-check
// ШЕСТЕРЁНКА «НАСТРОЙКИ» (КН-19): на портрете героя и на небе главного меню. Одна деталь: знак и слово общие, место и круг даёт экран.
// Файл ничего не подключает: главная не должна тянуть за собой лист.

/** Сам значок. */
export function gearIcon() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'mg-gear-ic');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('fill', 'currentColor');
  path.setAttribute('fill-rule', 'evenodd');
  path.setAttribute('d', 'M20.16 9.29 L22.93 9.56 L22.93 14.44 L20.16 14.71 L19.69 15.86 L21.46 18.00 L18.00 21.46 L15.86 19.69 L14.71 20.16 L14.44 22.93 L9.56 22.93 L9.29 20.16 L8.14 19.69 L6.00 21.46 L2.54 18.00 L4.31 15.86 L3.84 14.71 L1.07 14.44 L1.07 9.56 L3.84 9.29 L4.31 8.14 L2.54 6.00 L6.00 2.54 L8.14 4.31 L9.29 3.84 L9.56 1.07 L14.44 1.07 L14.71 3.84 L15.86 4.31 L18.00 2.54 L21.46 6.00 L19.69 8.14Z M15.6 12a3.6 3.6 0 1 0-7.2 0 3.6 3.6 0 1 0 7.2 0z');
  svg.append(path);
  return svg;
}

/** Кнопка «Настройки». @param {() => void} onTap */
export function gearBtn(onTap) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'ft-ic ft-gear';
  b.setAttribute('aria-label', 'Настройки');
  b.append(gearIcon());
  b.addEventListener('click', onTap);
  return b;
}
