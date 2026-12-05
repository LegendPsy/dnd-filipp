// Адрес приложения: какой герой открыт.
//   …/app/            главная (герой не выбран)
//   …/app/?h=<id>     открыть героя с этим id
//   …/app/?make=1     создание нового героя

/**
 * @typedef {{ heroId: string | null, make?: boolean }} Route
 */

/**
 * @param {{ search: string }} loc обычно window.location
 * @returns {Route}
 */
export function readRoute(loc) {
  const h = new URLSearchParams(loc.search).get('h');
  const heroId = h && /^[a-z0-9_-]{1,64}$/i.test(h) ? h : null;
  const make = new URLSearchParams(loc.search).get('make') === '1';
  return { heroId, make };
}
