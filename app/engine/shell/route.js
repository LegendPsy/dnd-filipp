// Адрес приложения: какой герой открыт.
//   …/app/            главная (герой не выбран)
//   …/app/?h=<id>     открыть героя с этим id

/**
 * @typedef {{ heroId: string | null }} Route
 */

/**
 * @param {{ search: string }} loc обычно window.location
 * @returns {Route}
 */
export function readRoute(loc) {
  const h = new URLSearchParams(loc.search).get('h');
  const heroId = h && /^[a-z0-9_-]{1,64}$/i.test(h) ? h : null;
  return { heroId };
}
