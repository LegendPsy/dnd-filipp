// БЕЗДЕЛУШКИ ДУШИ (Плут, архетип Фантом): что о них знает экран (показ одобрен Алексеем 2026-12-24). Здесь смысл и общие
// для окна и окна броска вещи: что можно сделать с душой, что скажет плитка, места с безделушками. Окна — tabs/souls.js,
// счёт и имена — core/souls.js.
import { el, btn } from './tabs/parts.js';
import { resLook } from './res.js';
import { SOULS } from '../core/souls.js';

const ASK = 'soul-trinket-question', WAIL = 'soul-trinket-wail', OWN_WAIL = 'wails-from-the-grave';
/** Чем в списке названа безделушка без имени. @param {string} n */
export const soulN = (n) => n || 'Безымянная душа';
/** Знак безделушки. @param {any} [src] @param {boolean} [off] свободное место */
export const soulPip = (src, off) => el('i', `pip ${resLook(SOULS, src)}${off ? ' is-spent' : ''}`);
const actOf = (/** @type {any} */ ctx, /** @type {string} */ id) => (ctx.sheet.acts || []).find((/** @type {any} */ a) => a.id === id);
export const ghostNow = (/** @type {any} */ ctx) => (ctx.hero.state?.act || []).some((/** @type {any} */ a) => a.id === 'ghost-walk');
/** Кости воплей и достаётся ли раненому тоже (с 17 уровня плута). @param {any} sheet */
const wail = (sheet) => { const l = sheet.levels?.rogue || 1; return { d: `${Math.floor((l + 3) / 4)}к6`, both: l >= 17 }; };
/** Что будет от воплей — на плитке и в окне броска урона. @param {any} sheet @param {string} [id] @returns {{what: string, text: string} | null} */
export function wailWords(sheet, id) {
  if (id !== WAIL && id !== OWN_WAIL) return null;
  const w = wail(sheet);
  return { what: `${w.d} ${w.both ? 'двоим' : 'другому врагу'}`, text: `${w.both ? 'И раненый, и ещё один враг в 30 футах от него получают' : 'Другой враг в 30 футах от раненого получает'} урон некротической энергией.` };
}

/**
 * Что можно сделать с душой: одно описание на оба пути (от дела и от души).
 * go — слова кнопки, free — душа не тратится, on — уже действует.
 * @typedef {{id: string, n: string, title: string, sub: string, short: string, text?: string[], list?: string[], go: string, on?: boolean, free?: boolean, opts?: any}} Deed
 * @param {any} ctx @returns {Deed[]}
 */
export function deeds(ctx) {
  const { d, both } = wail(ctx.sheet), free = (ctx.sheet.res?.['ghost-walk']?.left || 0) > 0, on = ghostNow(ctx);
  /** @type {Deed[]} */
  const all = [
    { id: ASK, n: 'Спросить духа', title: 'Вопрос духу', sub: 'действие', short: 'один вопрос', go: 'Разбить и спросить',
      text: ['Дух явится и ответит на один вопрос. Говорит коротко, на языке, который знал при жизни, и может соврать. Знает только то, что знал живым. Отвечает мастер.'] },
    { id: WAIL, n: 'Закричать воплями', title: 'Вопли за безделушку', sub: 'сразу после Скрытой атаки', short: `${d} ${both ? 'двоим' : 'другому врагу'}`, go: `Разбить и бросить ${d}`,
      text: [`Только сразу после того, как вы ранили врага Скрытой атакой в свой ход. ${both ? `И он, и ещё один враг в 30 футах от него получают по ${d}` : `Другой враг в 30 футах от него получает ${d}`} урона некротической энергией.`] },
    { id: 'ghost-walk', n: 'Стать призраком', title: 'Призрачная походка', sub: on ? 'вы сейчас призрак' : 'бонусное действие', short: on ? 'вы уже призрак' : free ? 'сейчас даром' : 'на 10 минут',
      list: ['Летаете на 10 футов и можете зависать', 'По вам бьют с помехой', 'Проходите сквозь стены и существ, но вдвое медленнее', 'Остались внутри в конце хода: 1к10 урона вам'],
      on, free, opts: free ? undefined : { alt: true }, go: free ? 'Стать призраком даром' : 'Разбить и стать призраком' },
  ];
  return all.filter((x) => actOf(ctx, x.id));
}

/** Что плитка говорит иначе, чем обычная плитка умения. @param {any} ctx @param {any} a @returns {Partial<import('./tile.js').Tile> | null} */
export function soulTile(ctx, a) {
  const r = ctx.sheet.res?.[SOULS], w = wailWords(ctx.sheet, a.id);
  if (a.id === OWN_WAIL && w) return { gist: w.what };
  if (!r) return null;
  const one = (/** @type {string} */ gist, /** @type {boolean} */ spent, pay = false) => ({ gist, res: pay ? { id: SOULS, r, price: 1 } : null, pay: [], more: [], spent });
  if (a.id === 'soul-trinket') return one(r.left >= r.max ? 'мест нет' : 'рядом кто-то умер', r.left >= r.max);
  if (a.id === ASK) return one('один вопрос', !r.left, true);
  if (a.id === WAIL && w) return one(w.what, !r.left, true);
  if (a.id !== 'ghost-walk') return null;
  const on = ghostNow(ctx), free = ctx.sheet.res['ghost-walk']?.left > 0;
  return one(on ? 'вы призрак' : free ? 'первый раз даром' : 'разбить безделушку', !on && !free && !r.left, !on && !free);
}

/**
 * Место в сетке безделушек: знак и подпись; или дело с душой — имя и коротко что.
 * @param {Node[]} what @param {() => void} tap @param {boolean} [radio] один из многих: нажатие только отмечает
 */
export function soulCell(what, tap, radio) {
  const b = btn('so-it', tap);
  if (radio) b.setAttribute('role', 'radio');
  b.append(...what);
  return b;
}

/** Отметить выбранное место. @param {HTMLElement[]} bs @param {number} at */
export const soulMark = (bs, at) => bs.forEach((b, i) => { b.classList.toggle('is-pick', i === at); b.setAttribute('aria-checked', String(i === at)); });

/**
 * Какую безделушку разбить: нажатие только отмечает.
 * @param {string[]} names @param {any} src запас (для знака) @param {number} at @param {(i: number) => void} set
 */
export function soulGrid(names, src, at, set) {
  const g = el('div', 'so-grid');
  g.dataset.stay = '';
  g.setAttribute('role', 'radiogroup');
  g.setAttribute('aria-label', 'Какую душу разбить');
  const bs = names.map((n, i) => soulCell([soulPip(src), el('span', '', soulN(n))], () => { soulMark(bs, i); set(i); }, true));
  soulMark(bs, at);
  g.append(...bs);
  return g;
}

/**
 * Окно броска: добавку оплачивают безделушкой — какой именно, отмечают над кнопкой «Применить».
 * @param {string[]} names @param {any} src @param {HTMLButtonElement} go @param {(i: number) => void} set
 */
export function soulPick(names, src, go, set) {
  const t = go.textContent, only = names.length === 1 ? 0 : -1, w = el('div', 'so-tray');
  const draw = (/** @type {number} */ i) => { go.disabled = i < 0; go.textContent = i < 0 ? 'Отметьте душу' : t; if (i >= 0) set(i); };
  w.append(el('p', 'so-l', 'Какую душу разбить?'), soulGrid(names, src, only, draw));
  draw(only);
  return w;
}
