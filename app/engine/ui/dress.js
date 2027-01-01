// «ОФОРМЛЕНИЕ» («Настройки» → «Оформление»). Алексей 2026-12-27: «в настройках… менюшку, в которой игрок сам себе создаст
// интерфейс из вариантов скинов, то есть сам выберет, какой будет щит кд из всех предложенных, сердечко, цвет, шрифт,
// плитки, материал».
//
// ЗАМЫСЕЛ — как сборка героя в играх. Сверху живой образец: та же шапка листа, плитки, карточка и кнопка. Под ним все
// разделы сразу на виду, ниже варианты открытого раздела картинками. Нажали — переоделись и образец, и весь лист под
// окном; «Готово» нет, потому что выбранное уже надето. Всё в одном окне: сравнивать щиты, ходя туда и обратно, неудобно.
//
// Вариант нарисован настоящими именами своего скина (skin.js coverClass): поменяется скин — поменяется и картинка здесь.
// НОВАЯ ЧАСТЬ — строка в PARTS, её класс в файлах скинов и рисунок .dr-p-<часть> в dress.css.
import { el, btn, fitLabels } from './tabs/parts.js';
import { edgeFade } from './cards.js';
import { partHead } from './heads.js';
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
import { CLASS_SKINS, coverClass, loadSkins, lookNow, saveLook, WHOLE_SKINS, wearLook, wholeLook, wholeOf } from './skin.js';

/** Имя скина словами. @param {string} v */
const nameOfSkin = (v) => (v === 'cut' ? 'Огранка' : v === 'carnival' ? 'Карнавал' : CLASS_IDS[v]);
const ALL = ['cut', ...CLASS_SKINS];
/** Из чего собирают по частям: виды, что надеваются только целиком, стоят лишь в «Готовых». */
const BY_PART = ALL.filter((v) => !WHOLE_SKINS.includes(v));

/** Знак внизу «Персонажа»: свой у каждого класса. @type {Record<string, string>} */
const SIGNS = {
  cut: 'Без знака', barbarian: 'Топор', bard: 'Лира', cleric: 'Символ веры', druid: 'Дубовый лист', fighter: 'Мечи', monk: 'Кулак', paladin: 'Щит и солнце',
  ranger: 'Лук', rogue: 'Кинжал', sorcerer: 'Круг чародея', warlock: 'Око', wizard: 'Посох', artificer: 'Шестерни',
};

/**
 * Металл на глаз отличается пятью видами, остальные почти такие же. Значение — чей металл надеть, внутри — чьи к нему относятся.
 * @type {Record<string, [string, string[]]>}
 */
const METALS = {
  cut: ['Золото', ['cut', 'bard', 'cleric', 'druid', 'sorcerer', 'wizard', 'artificer']],
  paladin: ['Яркое золото', ['paladin']],
  barbarian: ['Медь', ['barbarian', 'ranger']],
  fighter: ['Бледная бронза', ['fighter', 'monk', 'rogue']],
  warlock: ['Зелёная патина', ['warlock']],
};

/**
 * Раздел окна: id — часть вида ('all' — сразу весь), n — слово на разделе, t — полное имя, s — где эта часть на листе,
 * cols — сколько вариантов в ряд.
 * @typedef {{id: string, n: string, t: string, s: string, cols: number, vals?: string[], name?: (v: string) => string, same?: (v: string, now: string) => boolean}} Part
 */
/** @type {Part[]} */
const PARTS = [
  { id: 'all', n: 'Готовые', t: 'Готовый вид целиком', s: 'Наденет всё сразу. Потом меняйте по частям.', cols: 3 },
  { id: 'shield', n: 'Щит', t: 'Щит Класса доспеха', s: 'На портрете, в шапке листа.', cols: 4 },
  { id: 'heart', n: 'Сердце', t: 'Сердце хитов', s: 'Справа вверху, вместе с полосой хитов.', cols: 4 },
  { id: 'tiles', n: 'Плитки', t: 'Плитки характеристик', s: 'Шесть характеристик на «Персонаже» и в бросках.', cols: 3 },
  { id: 'sheet', n: 'Цвет', t: 'Цвет листа', s: 'Лист, окна, карточки и шторки.', cols: 3 },
  { id: 'metal', n: 'Металл', t: 'Металл', s: 'Рамки, кольца, значки, числа и линии.', cols: 3, vals: Object.keys(METALS), name: (v) => METALS[v][0], same: (v, now) => METALS[v][1].includes(now) },
  { id: 'grain', n: 'Материал', t: 'Материал листа', s: 'Поверхность листа. Здесь усилен, на листе тише.', cols: 3, name: (v) => (v === 'cut' ? 'Гладкий' : nameOfSkin(v)) },
  { id: 'sign', n: 'Знак', t: 'Знак на «Персонаже»', s: 'Еле видное тиснение внизу листа.', cols: 4, name: (v) => SIGNS[v] },
  { id: 'title', n: 'Буквы', t: 'Буквы имени и заголовков', s: 'Имя героя, названия окон и разделов.', cols: 2 },
  { id: 'num', n: 'Цифры', t: 'Цифры', s: 'Хиты, характеристики и бонусы.', cols: 3 },
  { id: 'slot', n: 'Ячейки', t: 'Ячейки заклинаний', s: 'Ряд ячеек и камешки на карточках.', cols: 4 },
  { id: 'main', n: 'Кнопка', t: 'Главная кнопка', s: '«Использовать», «Бросить», «Взять уровень».', cols: 3 },
];

/** Какой раздел был открыт: вернулись в окно — он на месте. */
let last = 'all';

/** @param {any} ctx чей вид */
const heroId = (ctx) => ctx.save?.id || '';

/** Имя героя одним словом: им показаны буквы. @param {any} ctx */
const word = (ctx) => String(ctx.hero.who?.name || 'Герой').split(/\s/)[0].slice(0, 10);

/** Картинка части. Рисует её dress.css именами облика. @param {any} ctx нет — без чисел и слов героя @param {string} id */
function partPic(ctx, id) {
  const p = el('span', `dr-p dr-p-${id}`);
  if (id === 'all') p.append(partPic(ctx, 'shield'), partPic(ctx, 'heart'), partPic(ctx, 'tiles'));
  else if (id === 'shield') p.append(el('b', '', ctx ? String(ctx.sheet.ac) : ''));
  else if (id === 'tiles') p.append(el('b', '', '18'), el('i', '', '+4'));
  else if (id === 'sheet') p.append(el('i'), el('i'));
  else if (id === 'metal') p.append(el('i'), el('b', '', '+5'));
  else if (id === 'title') p.append(el('b', '', word(ctx)));
  else if (id === 'num') p.append(el('b', '', '17'), el('i', '', '+3'));
  else if (id === 'slot') p.append(...[0, 1, 2].map(() => el('i', 'pip rs-slot')));
  else if (id === 'main') p.append(el('b', '', 'Бросить'));
  return p;
}

/** Рисунок раздела: одна мелкая деталь, надетая сейчас. @param {string} id */
function catPic(id) {
  const p = el('span', `dr-c dr-c-${id}`);
  if (id === 'all') p.append(partPic(null, 'shield'), partPic(null, 'heart'));
  if (id === 'title') p.textContent = 'Аа';
  if (id === 'num') p.textContent = '18';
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
  const v = wholeOf(lookNow()), row = el('span', 'set-now', 'Сейчас: ');
  row.append(el('em', '', v ? nameOfSkin(v) : 'собрано своё'));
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
      let part = /** @type {Part} */ (PARTS.find((p) => p.id === last));
      const top = el('div', 'dr-top'), cats = el('div', 'dr-cats'), list = el('div', 'dr-list');
      list.addEventListener('scroll', () => edgeFade(list), { passive: true });
      cats.dataset.stay = '';
      cats.setAttribute('role', 'group');
      cats.setAttribute('aria-label', 'Что менять');
      const tabs = PARTS.map((p) => {
        const b = btn('dr-cat', () => { part = p; last = p.id; fill(); });
        b.append(catPic(p.id), el('span', 'dr-cat-n', p.n));
        b.dataset.part = p.id;
        return b;
      });
      cats.append(...tabs);
      // широкий шрифт телефона: слова на разделах становятся уже, а не мельче
      fitLabels(cats, '.dr-cat-n', '--cat-fit', (n) => /** @type {HTMLElement} */ (n.parentElement).clientWidth);

      // что выбрано: отметка встаёт под пальцем сразу, а вид наденется, как только придут картинки
      let look = lookNow();
      /** Надет вид, который бывает только целиком: его имя. */
      const set = () => { const v = wholeOf(look); return WHOLE_SKINS.includes(v) ? nameOfSkin(v) : ''; };
      /** К чему добавится выбранная деталь: целый комплект на части не делится, под деталью будет «Огранка». */
      const base = () => (set() ? wholeLook() : look);
      const say = el('p', 'set-say');
      /** Строка под названием раздела. */
      const tell = () => {
        const s = set();
        say.textContent = !s ? part.s
          : part.id === 'all' ? `«${s}» надевается только целым комплектом.`
            : `Сейчас «${s}», он бывает только целиком. Нажмёте вариант, и будет «Огранка» с этой деталью.`;
      };
      /** Выбран ли этот вариант. @param {string} v */
      const isOn = (v) => {
        if (part.id === 'all') return wholeOf(look) === v;
        const now = look[/** @type {keyof typeof look} */ (part.id)];
        return part.same ? part.same(v, now) : now === v;
      };
      const pick = async (/** @type {string} */ v) => {
        look = part.id === 'all' ? wholeLook(v) : { ...base(), [part.id]: v };
        tell();
        for (const b of /** @type {NodeListOf<HTMLElement>} */ (list.querySelectorAll('.dr-opt'))) setPicked(b, isOn(b.dataset.v || ''));
        const mine = look;
        if (!(await wearLook(mine, true))) {
          // скина ещё нет на телефоне, а интернета нет: остаётся прежний вид, строка сверху говорит, что сделать
          look = lookNow();
          fill();
          return;
        }
        if (mine !== look) return;
        saveLook(heroId(ctx), look);
        if (away.isConnected) fill();
        // буквы сменились: имена на листе подгоняются под своё место заново (parts.js fitLabels)
        dispatchEvent(new Event('resize'));
        after();
      };
      const away = el('p', 'set-say dr-away', 'Бледные ещё не на этом устройстве. Включите интернет и нажмите на нужный.');
      /** Пришёл ли вариант на телефон: нет — он бледный. @param {HTMLElement} b @param {string} v */
      const check = async (b, v) => {
        const parts = part.id === 'all' ? ['shield', 'heart', 'tiles'] : [part.id];
        const own = { ...wholeLook(), ...Object.fromEntries(parts.map((p) => [p, v])) };
        if (await loadSkins([v]) && await warmPics(coverClass(own)) || !b.isConnected) return;
        b.classList.add('is-away');
        if (!away.isConnected) list.querySelector('.dr-grid')?.before(away);
      };
      const fill = () => {
        for (const b of tabs) setPicked(b, b.dataset.part === part.id);
        const grid = el('div', 'dr-grid'), opts = /** @type {[HTMLElement, string][]} */ ([]);
        grid.dataset.stay = '';
        grid.style.setProperty('--n', String(part.cols));
        grid.append(...(part.vals || (part.id === 'all' ? ALL : BY_PART)).map((v) => {
          const b = btn('dr-opt', () => { pick(v); }), pic = partPic(ctx, part.id);
          // вариант нарисован как на листе: всё нынешнее, и только эта часть своя
          pic.className += ' ' + coverClass(part.id === 'all' ? wholeLook(v) : { ...base(), [part.id]: v });
          if (part.id === 'sign' && v === 'cut') pic.classList.add('is-none');
          b.append(pic, el('span', 'dr-opt-n', (part.name || nameOfSkin)(v)));
          b.dataset.v = v;
          setPicked(b, isOn(v));
          if (v !== 'cut') opts.push([b, v]);
          return b;
        }));
        tell();
        list.replaceChildren(partHead(part.t, { s: true }), say, grid);
        list.scrollTop = 0;
        edgeFade(list);
        fitLabels(grid, '.dr-opt-n', '--opt-fit', (n) => /** @type {HTMLElement} */ (n.parentElement).clientWidth - 4);
        for (const [b, v] of opts) check(b, v);
      };
      top.append(demo(ctx), cats);
      box.append(top, list);
      // варианты нарисованы красками своих скинов: сначала файлы скинов, потом картинки
      loadSkins(CLASS_SKINS).then(fill);
    },
  });
}
