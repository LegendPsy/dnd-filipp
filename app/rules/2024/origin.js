// @ts-check
// Откуда прибавки к характеристикам, первая черта и языки (правило origin в rule.js; открытые правила 5.2.1, «Происхождение
// персонажа», и врезка Книги игрока 2024 о предысториях и расах из прежних книг). Источник прибавок один: раса или предыстория.
//
// Год у записей бывает любой: предыстория 2014 в игре 2024 и наоборот. Поэтому правило не правит записи поштучно, а проходит по готовому
// набору и расставляет в нём прибавки:
//   даёт предыстория — у рас прибавок нет, у каждой предыстории есть умение с прибавками, черта и языки;
//   даёт раса — у расы без своих прибавок (запись 2024 года) они появляются, у предысторий их нет.
// Три характеристики предыстории 2024 года лежат в её записи полем asi: ['int', 'wis', 'cha']. Нет поля — можно поднять любые.
// Записи, в которых ничего не поменялось, остаются теми же объектами.

const SIX = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
/** Обычные языки: из них выбирают два при создании. */
export const PLAIN_LANGS = ['elvish', 'dwarvish', 'draconic', 'giant', 'gnomish', 'goblin', 'halfling', 'orc', 'sign'];

/** id умения с прибавками: один у всех предысторий, поэтому ответ переживает смену предыстории, если подходит к новой. */
export const BG_ASI = 'bg-asi';
export const RACE_ASI = 'race-asi';

const NAMES = /** @type {Record<string, string>} */ ({ str: 'Силе', dex: 'Ловкости', con: 'Телосложению', int: 'Интеллекту', wis: 'Мудрости', cha: 'Харизме' });
const HOW = '+2 к одной и +1 к другой или по +1 к трём';

/** Выбор, который и есть прибавка: «Своё происхождение» поднимает одну характеристику на 2 вариантом, а не умением. @param {any} c */
const isPlus = (c) => !!c.from?.opts?.length && c.from.opts.every((/** @type {any} */ o) => !o.choose && o.mods?.length && o.mods.every((/** @type {any} */ m) => /^ab\.[a-z]+$/.test(m.k)));

/** Слова расы без рассказа о прибавках. @param {{s: string, f?: string}} t */
const noPlus = (t) => (t?.f ? {
  ...t,
  f: `${t.f
    .replace(/прибавки к характеристикам(,| и) размер/, 'размер')
    .replace(/прибавки к характеристикам вы распределяете сами(, (?:а |и )?)?/, '')
    .replace(', прибавками на ваш выбор и', ' и')
    .replace('повышаете одну характеристику на 2, получаете', 'получаете')
    .replace(/Это издание 2022 года: (\.|$)/gm, '').replace(/(Это издание 2022 года: )([а-яё])/g, '$1$2').trim()}\nПрибавки к характеристикам в этой игре даёт не раса, а предыстория.`,
} : t);

/** Раса или её разновидность без прибавок. @param {any} r @param {boolean} [top] сама раса: её слова говорят, откуда прибавки */
function bare(r, top = false) {
  const feats = (r.feats || []).filter((/** @type {any} */ f) => !f.asi);
  const choose = (r.choose || []).filter((/** @type {any} */ c) => !isPlus(c));
  const same = !r.asi && feats.length === (r.feats || []).length && choose.length === (r.choose || []).length;
  const subs = r.subs?.map((/** @type {any} */ s) => bare(s));
  const inner = subs?.some((/** @type {any} */ s, /** @type {number} */ i) => s !== r.subs[i]);
  if (same && !inner) return r;
  const { asi: _asi, feats: _f, choose: _c, text, ...rest } = r;
  return {
    ...rest, ...(feats.length ? { feats } : {}), ...(choose.length ? { choose } : {}), ...(subs ? { subs } : {}),
    ...(top ? { text: typeof text === 'function' ? (/** @type {any} */ t) => noPlus(text(t)) : text ? noPlus(text) : noPlus } : text ? { text } : {}),
  };
}

/** Даёт ли раса прибавки сама или разновидностью. @param {any} r @returns {boolean} */
const gives = (r) => !!r.asi || (r.feats || []).some((/** @type {any} */ f) => f.asi) || (r.choose || []).some(isPlus) || (r.subs || []).some(gives);

/** Даёт ли предыстория черту: в прежних книгах это бывает, тогда общей не нужно. @param {any} g */
const ownFeat = (g) => [g, ...(g.feats || [])].some((/** @type {any} */ x) => (x.choose || []).some((/** @type {any} */ c) => c.from?.feats));

/** Слова о трёх характеристиках: «Интеллекту, Мудрости или Харизме». @param {string[]} from */
const list = (from) => (from.length === 6 ? 'любым характеристикам' : `${from.slice(0, -1).map((a) => NAMES[a]).join(', ')} или ${NAMES[from.at(-1) || '']}`);

/** Умение с прибавками. @param {string} id @param {string[]} from @param {string} who кто даёт */
const plus = (id, from, who) => ({
  id, n: 'Прибавки к характеристикам', en: 'Ability Scores', asi: { from, n: 3, flex: true },
  text: { s: `${HOW}: ${list(from)}.`, f: `${who} ${HOW}. Поднять можно ${from.length === 6 ? 'любые характеристики' : 'только то, что названо: к ' + list(from)}. Выше 20 так не поднять.` },
});

/**
 * Расставить прибавки, первую черту и языки по набору. Меняет сам набор.
 * @param {any} b набор @param {string} next год, у рас которого своих прибавок нет
 * @param {(f: any) => boolean} isFirst черта происхождения ли это: их предлагает предыстория, у которой своей черты нет
 */
export function origins(b, next, isFirst) {
  if (b.play.origin === 'bg') {
    b.races = b.races.map((/** @type {any} */ r) => bare(r, true));
    // выбор с одним id у всех предысторий один и тот же: ответ остаётся, когда предысторию меняют
    const feat = { id: 'origin-feat', n: 'Черта происхождения', from: { feats: b.feats.filter(isFirst).map((/** @type {any} */ f) => f.id) } };
    const langs = { id: 'origin-langs', n: 'Языки', count: 2, from: { langs: PLAIN_LANGS } };
    const any = plus(BG_ASI, SIX, 'Предыстория поднимает характеристики:');
    b.backgrounds = b.backgrounds.map((/** @type {any} */ g) => ({
      ...g,
      langs: [...new Set(['common', ...(g.langs || [])])],
      choose: [...(ownFeat(g) ? [] : [feat]), ...(g.choose || []), langs],
      feats: [g.asi ? plus(BG_ASI, g.asi, 'Предыстория поднимает характеристики:') : any, ...g.feats],
    }));
    return;
  }
  if (!b.races.some((/** @type {any} */ r) => r.year === next && !gives(r))) return;
  const own = plus(RACE_ASI, SIX, 'В этой игре характеристики поднимает раса:');
  const lang = { id: 'race-lang', n: 'Язык', from: { langs: PLAIN_LANGS } };
  b.races = b.races.map((/** @type {any} */ r) => (r.year !== next || gives(r) ? r : {
    ...r, langs: [...new Set(['common', ...(r.langs || [])])], choose: [...(r.choose || []), lang], feats: [own, ...(r.feats || [])],
  }));
}
