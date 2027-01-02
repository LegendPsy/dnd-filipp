// Адрес приложения: какой герой открыт.
//   …/app/            главная (герой не выбран)
//   …/app/?h=<id>     открыть героя с этим id
//   …/app/?make=1     создание нового героя
//   …/app/?party=K7M4PX  приглашение в партию: выбрать героя, потом войти; едет и вместе с h, make, sample
//   …/app/?sample=wiz20  тестовый герой: сохранить копию и открыть (engine/ui/samples.js)

import { normCode } from '../store/party-code.js';

/**
 * @typedef {{ heroId: string | null, make?: boolean, sample?: string | null, party?: string | null }} Route
 */

/**
 * @param {{ search: string }} loc обычно window.location
 * @returns {Route}
 */
export function readRoute(loc) {
  // к ссылке из переписки прилипают кавычка, точка, скобка, пробел: они не часть кода (СД-13)
  const h = new URLSearchParams(loc.search).get('h');
  const heroId = /^[^a-z0-9_-]*([a-z0-9_-]{1,64})[^a-z0-9_-]*$/i.exec(h || '')?.[1] ?? null;
  const make = new URLSearchParams(loc.search).get('make') === '1';
  const sm = new URLSearchParams(loc.search).get('sample');
  const sample = sm && /^[a-z0-9]{1,20}$/.test(sm) ? sm : null;
  // код партии понимаем так же, как поле «Код партии»: с чёрточкой, пробелами, русскими двойниками (ПТ-2)
  const party = normCode(new URLSearchParams(loc.search).get('party') || '') || null;
  return { heroId, make, sample, party };
}
