// Адрес приложения: какой герой открыт.
//   …/app/            главная (герой не выбран)
//   …/app/?h=<id>     открыть героя с этим id
//   …/app/?make=1     создание нового героя
//   …/app/?party=K7M4PX  приглашение в партию: выбрать героя, потом войти; едет и вместе с h, make, sample
//   …/app/?door=<64 знака>  вход для приложения со значка на айфоне, открыт в браузере (engine/ui/account.js)
//   …/app/?sample=wiz20  тестовый герой: сохранить копию и открыть (engine/ui/samples.js)

/**
 * @typedef {{ heroId: string | null, make?: boolean, sample?: string | null, party?: string | null, door?: string | null }} Route
 */

/**
 * @param {{ search: string }} loc обычно window.location
 * @returns {Route}
 */
export function readRoute(loc) {
  const h = new URLSearchParams(loc.search).get('h');
  const heroId = h && /^[a-z0-9_-]{1,64}$/i.test(h) ? h : null;
  const make = new URLSearchParams(loc.search).get('make') === '1';
  const sm = new URLSearchParams(loc.search).get('sample');
  const sample = sm && /^[a-z0-9]{1,20}$/.test(sm) ? sm : null;
  const pt = new URLSearchParams(loc.search).get('party');
  const party = pt && /^[2-9A-HJKMNP-Z]{6}$/i.test(pt) ? pt.toUpperCase() : null;
  const dr = new URLSearchParams(loc.search).get('door');
  const door = dr && /^[0-9a-f]{64}$/.test(dr) ? dr : null;
  return { heroId, make, sample, party, ...(door ? { door } : {}) };
}
