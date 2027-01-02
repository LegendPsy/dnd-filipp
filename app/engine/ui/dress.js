// «ОФОРМЛЕНИЕ» («Настройки» → «Оформление»). Алексей 2026-12-27: «в настройках… менюшку, в которой игрок сам себе создаст
// интерфейс из вариантов скинов, то есть сам выберет, какой будет щит кд из всех предложенных, сердечко, цвет, шрифт,
// плитки, материал».
// Алексей 2027-01-01: «убираем вот эту кастомизацию. и делаем что скин цельный меняет все элементы».
//
// ЗАМЫСЕЛ — примерочная. Сверху живой образец: та же шапка листа, плитки, карточка и кнопка. Ниже все виды картинками.
// Нажали — переоделись и образец, и весь лист под окном; «Готово» нет, потому что выбранное уже надето.
//
// Вариант нарисован настоящими именами своего скина (skin.js coverClass): поменяется скин — поменяется и картинка здесь.
import { el, btn, fitLabels } from './tabs/parts.js';
import { edgeFade } from './cards.js';
import { doorBtn } from './door.js';
import { setPicked } from './picks.js';
import { numTile } from './nums.js';
import { tileEl } from './tile.js';
import { markPlace } from './place.js';
import { deedBtn } from './buttons.js';
import { signed } from './words.js';
import { ABILITIES, ABILITY_NAMES, CLASS_IDS } from '../format/dict.js';
import { heroTop } from './tabs/top.js';
import { warmPics } from '../body/gl/pics.js';
import { CLASS_SKINS, coverClass, loadSkins, lookNow, saveLook, wearLook } from './skin.js';

/** Имя скина словами. @param {string} v */
const nameOfSkin = (v) => (v === 'cut' ? 'Огранка' : v === 'carnival' ? 'Карнавал' : CLASS_IDS[v]);
const ALL = ['cut', ...CLASS_SKINS];

/** @param {any} ctx чей вид */
const heroId = (ctx) => ctx.save?.id || '';

/** Картинка части. Рисует её dress.css именами облика. @param {any} ctx @param {'shield' | 'heart' | 'tiles'} id */
function partPic(ctx, id) {
  const p = el('span', `dr-p dr-p-${id}`);
  if (id === 'shield') p.append(el('b', '', String(ctx.sheet.ac)));
  if (id === 'tiles') p.append(el('b', '', '18'), el('i', '', '+4'));
  return p;
}

/**
 * Живой образец: настоящая шапка этого героя, его главная характеристика, заклинание с ячейкой и главная кнопка.
 * Только смотреть. @param {any} ctx
 */
function demo(ctx) {
  const box = el('div', 'dr-demo'), row = markPlace(el('div', 'dr-demo-r'), 'dress.demo'), { scores = {}, mod = {} } = ctx.sheet;
  box.inert = true;
  box.setAttribute('aria-hidden', 'true');
  const best = [...ABILITIES].sort((a, b) => (scores[b] || 0) - (scores[a] || 0))[0];
  row.append(
    numTile({ n: ABILITY_NAMES[best], v: String(scores[best] ?? 10), mod: signed(mod[best] ?? 0), ab: true }, null),
    tileEl({ kind: 'sign', id: 'dress', n: 'Полёт', lvl: 3, cost: 'action', gist: '60 футов', res: { id: 'slot', price: 1, r: { left: 2, max: 3 } }, spent: false }, () => {}),
    deedBtn('Бросить', () => {}),
  );
  box.append(heroTop(ctx), row);
  return box;
}

/** Что надето, одной строкой для двери. */
function nowSay() {
  const row = el('span', 'set-now', 'Сейчас: ');
  row.append(el('em', '', nameOfSkin(lookNow())));
  return row;
}

/** Дверь в «Настройках»: на ней нынешние щит и сердце и чей это вид. @param {any} ctx */
export function dressDoor(ctx) {
  const pic = el('span', 'dr-door');
  pic.append(partPic(ctx, 'shield'), partPic(ctx, 'heart'));
  const b = doorBtn({ id: 'dress', ic: pic, n: 'Оформление', s: nowSay() }, () => dressSheet(ctx, () => b.querySelector('.lr-door-s')?.replaceChildren(nowSay())));
  return b;
}

/** Само окно. @param {any} ctx @param {() => void} [after] вид сменился */
export function dressSheet(ctx, after = () => {}) {
  ctx.drawer.push({
    title: 'Оформление',
    body: (/** @type {HTMLElement} */ box) => {
      box.classList.add('dr-body');
      const top = el('div', 'dr-top'), list = el('div', 'dr-list'), grid = el('div', 'dr-grid');
      list.addEventListener('scroll', () => edgeFade(list), { passive: true });
      grid.dataset.stay = '';

      // что выбрано: отметка встаёт под пальцем сразу, а вид наденется, как только придут картинки
      let look = lookNow();
      const marks = () => { for (const b of /** @type {NodeListOf<HTMLElement>} */ (grid.querySelectorAll('.dr-opt'))) setPicked(b, b.dataset.v === look); };
      const pick = async (/** @type {string} */ v) => {
        look = v;
        marks();
        if (!(await wearLook(v, true))) {
          // скина ещё нет на телефоне, а интернета нет: остаётся прежний вид, строка сверху говорит, что сделать
          look = lookNow();
          fill();
          list.scrollTop = 0;
          return;
        }
        if (v !== look) return;
        saveLook(heroId(ctx), look);
        if (away.isConnected) fill();
        // буквы сменились: имена на листе подгоняются под своё место заново (parts.js fitLabels)
        dispatchEvent(new Event('resize'));
        after();
      };
      const say = el('p', 'set-say', 'Нажмите, и весь лист переоденется.');
      const away = el('p', 'set-say dr-away', 'Бледные ещё не на этом устройстве. Включите интернет и нажмите на нужный.');
      /** Пришёл ли вариант на телефон: нет — он бледный. @param {HTMLElement} b @param {string} v */
      const check = async (b, v) => {
        if (await loadSkins([v]) && await warmPics(coverClass(v)) || !b.isConnected) return;
        b.classList.add('is-away');
        if (!away.isConnected) grid.before(away);
      };
      const fill = () => {
        away.remove();
        grid.replaceChildren(...ALL.map((v) => {
          const b = btn('dr-opt', () => { pick(v); }), pic = el('span', `dr-p dr-p-all ${coverClass(v)}`);
          pic.append(partPic(ctx, 'shield'), partPic(ctx, 'heart'), partPic(ctx, 'tiles'));
          b.append(pic, el('span', 'dr-opt-n', nameOfSkin(v)));
          b.dataset.v = v;
          return b;
        }));
        marks();
        edgeFade(list);
        fitLabels(grid, '.dr-opt-n', '--opt-fit', (n) => /** @type {HTMLElement} */ (n.parentElement).clientWidth - 4);
        for (const b of /** @type {NodeListOf<HTMLElement>} */ (grid.querySelectorAll('.dr-opt'))) if (b.dataset.v !== 'cut') check(b, b.dataset.v || '');
      };
      top.append(demo(ctx));
      list.append(say, grid);
      box.append(top, list);
      // варианты нарисованы красками своих скинов: сначала файлы скинов, потом картинки
      loadSkins(CLASS_SKINS).then(fill);
    },
  });
}
