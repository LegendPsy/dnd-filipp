// Маленькие рисунки к выборам «Настроек»: что изменится, видно до слов. Свои, рисованы кодом, цвет берут у половинки.
// Выбрали — рисунок один раз показывает своё дело (кубики раскатились, монетка перевернулась). Движение — sheet.css, «Настройки».

/** Двадцатигранник вокруг точки. @param {number} x @param {number} y @param {number} r @param {string} [cls] */
const die = (x, y, r, cls = '') => {
  const p = (/** @type {number} */ k, /** @type {number} */ a) => `${(x + r * k * Math.sin(a)).toFixed(1)} ${(y - r * k * Math.cos(a)).toFixed(1)}`;
  const six = [0, 1, 2, 3, 4, 5].map((i) => p(1, (i * Math.PI) / 3)), tri = [0, 1, 2].map((i) => p(0.56, (i * 2 * Math.PI) / 3));
  return `<g class="sp-die ${cls}"><path class="sp-body" d="M${six.join('L')}Z"/><path d="M${tri.join('L')}ZM${six[0]}L${tri[0]}M${six[2]}L${tri[1]}M${six[4]}L${tri[2]}"/></g>`;
};
/** Полоска. @param {number} x @param {number} y @param {number} w @param {number} h @param {string} [cls] */
const bar = (x, y, w, h, cls = '') => `<rect class="sp-bar ${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="1.6"/>`;
/** Ряд плиток. @param {number} y @param {number} n @param {number} w @param {number} h */
const row = (y, n, w, h) => Array.from({ length: n }, (_, i) => bar(25 + i * (w + 2), y, w, h)).join('');
/** Нижний край листа с вкладками. @param {number[]} xs @param {number} r */
const tabs = (xs, r) => `<path class="sp-soft" d="M12 6v28h96V6"/>${xs.map((x, i) => `<circle class="sp-tab${i ? '' : ' sp-first'}" cx="${x}" cy="44" r="${r}"/>`).join('')}`;

/** @type {Record<string, string>} */
const PICS = {
  // кубик упал, за ним след полёта
  'set-roll auto': `<path class="sp-soft" d="M18 12c14 0 24 6 30 14M14 22c10 0 17 3 22 8"/><path class="sp-soft" d="M44 50h40"/>${die(64, 32, 16, 'sp-fall')}`,
  // кубик над ладонью, стрелка: смахнуть
  'set-roll self': `${die(50, 17, 12, 'sp-toss')}<path d="M26 40c6-5 11-5 16-2l12 1c3 0 3 5 0 5H44M54 42l14-7c4-2 7 2 4 5L56 51c-2 1.6-4 2-6 2H26"/><path class="sp-soft" d="M70 20c9 0 16-3 21-9M91 18v-7h-7"/>`,
  // три кубика, каждый бледнее
  'set-dice fade': `${die(30, 28, 13)}${die(60, 28, 13, 'sp-pale')}${die(90, 28, 13, 'sp-gone')}`,
  // кубики раскатились, за каждым след
  'set-dice run': `<path class="sp-soft" d="M34 26h12M36 34h8M74 26h12M76 34h8M60 24v8"/>${die(20, 30, 12, 'sp-left')}${die(60, 44, 10, 'sp-down')}${die(100, 30, 12, 'sp-right')}`,
  // разделы один под другим: крупные, средние, строчки
  'set-side kinds': `<rect class="sp-soft" x="19" y="2" width="82" height="52" rx="5"/>${row(7, 6, 10, 10)}${row(22, 6, 10, 7)}${row(35, 2, 34, 4)}${row(41, 2, 34, 4)}${row(47, 2, 34, 4)}`,
  // шесть блоков: характеристика и её строчки
  'set-side blocks': `<rect class="sp-soft" x="19" y="2" width="82" height="52" rx="5"/>${[7, 23, 39].flatMap((y) => [24, 62].map((x) => bar(x, y, 10, 10) + bar(x + 12, y, 21, 2.6) + bar(x + 12, y + 3.7, 21, 2.6) + bar(x + 12, y + 7.4, 21, 2.6))).join('')}`,
  // четыре вкладки, у первой оборот
  'set-tabs true': `${tabs([28, 50, 72, 94], 7)}<path d="M20 30a10 10 0 0 1 16 0M36 25v5h-5"/>`,
  'set-tabs false': tabs([19, 35.4, 51.8, 68.2, 84.6, 101], 6),
};

/** @param {string} what какой выбор @param {string} v какая половинка */
export function wayPic(what, v) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 120 56');
  s.setAttribute('class', 'set-pic');
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = PICS[`${what} ${v}`] || '';
  return s;
}
