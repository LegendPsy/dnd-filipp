// Боеприпасы (PHB гл. 5, «Оружие»: «Боеприпас»): каждый выстрел тратит один, после боя за минуту находят половину выпущенных.
//
// Обычные стрелы, болты, снаряды и иглы уходят сами вместе с атакой. Особые (посеребрённые, +1, Стрела убийства) сам никто
// не тратит: их кладут на тетиву кнопкой вещи, она и платит, а следующая атака своего боеприпаса уже не берёт (state.nock).
// Лук, который делает стрелы сам (Многозарядное оружие, Быстрый колчан), ничего не тратит: флаг ammo.none.
// state.shots {id: n} — сколько чего выпущено с последнего подбора: ammo.pick возвращает половину каждого вида. Волшебный боеприпас
// после попадания теряет силу (DMG), пулю не найти (DMG, «Огнестрельное оружие»): их в счёт не берут.

import { newUid } from './things.js';

/** @typedef {import('./ctx.js').Ctx} Ctx */

/** Чего нет, словами: «стрелы кончились». @type {Record<string, [string, string]>} */
const WORDS = {
  arrow: ['Стрелы', 'стрелы'], bolt: ['Болты', 'болты'], 'sling-bullet': ['Снаряды для пращи', 'снаряды для пращи'],
  'blowgun-needle': ['Иглы', 'иглы'], 'firearm-bullet': ['Пули', 'пули'],
};
/** Как зовутся боеприпасы этого вида. @param {any} rules @param {string} id */
export const ammoWord = (rules, id) => WORDS[id]?.[0] ?? rules.items.get(id)?.n ?? 'Боеприпасы';

/** Пулю после боя не подобрать. @param {string} id */
const lost = (id) => id === 'firearm-bullet';

/** Боеприпасы этого вида в сумке (обычные). @param {any} h @param {string} id @returns {any[]} */
const plain = (h, id) => (h.bag?.items || []).filter((/** @type {any} */ x) => x.id === id && !x.away);

/** Поле ammo строки атаки: чем стреляет, сколько осталось, что уже на тетиве. @param {any} h @param {any} rules @param {string} id @param {boolean} none @returns {any} */
export function ammoRow(h, rules, id, none) {
  if (none) return {};
  const nock = h.state?.nock;
  return { ammo: { id, n: ammoWord(rules, id), left: plain(h, id).reduce((s, x) => s + (x.n ?? 1), 0), ...(nock ? { nock } : {}) } };
}

/** Боеприпас положен на тетиву кнопкой вещи (поле nock у действия; цену взяла она). Положили другой — прежний потрачен. @param {Ctx} c @param {string} id */
export function ammoNock(c, id) {
  c.st.nock = id;
}

/** Запомнить выпущенное: после боя половину можно найти. @param {Ctx} c @param {string} id */
function shotLeft(c, id) {
  // «Несломанная стрела»: волшебство в ней в том, что она не ломается, её подбирают как обычную
  if (lost(id) || (c.rules.items.get(id)?.magic && id !== 'unbreakable-arrow')) return;
  c.st.shots = { ...(c.st.shots || {}), [id]: (c.st.shots?.[id] || 0) + 1 };
}

/** Стрелять нечем: что сделать. Одни слова у отказа ядра и у окна оружия. @param {any} h герой @param {any} rules @param {any} row строка атаки */
export function ammoLack(h, rules, row) {
  const { id, n } = row.ammo;
  const more = (h.bag?.items || []).filter((/** @type {any} */ x) => x.id !== id && rules.items.get(x.id)?.cat === 'ammo').map((/** @type {any} */ x) => `«${rules.items.get(x.id)?.n}»`);
  return { go: 'bag', n: more.length ? `${n} кончились. Есть ${[...new Set(more)].join(', ')}: откройте в «Предметах» и нажмите «Выстрелить», а потом атакуйте`
    : `${n} кончились: «${row.n}» стрелять нечем. Добавьте ${WORDS[id]?.[1] ?? 'боеприпасы'} в «Предметы»` };
}

/**
 * Выстрел: боеприпас уходит. То, что уже на тетиве, — без новой траты.
 * @param {Ctx} c @param {any} row @param {(uid: string, n: number, name: string) => void} spend
 */
export function ammoFire(c, row, spend) {
  const { id, n } = row.ammo;
  if (c.st.nock) {
    shotLeft(c, c.st.nock);
    delete c.st.nock;
    return;
  }
  const it = plain(c.h, id)[0];
  if (!it) {
    const no = ammoLack(c.h, c.rules, row);
    c.no('no-ammo', no.n, { go: no.go });
  }
  spend(it.uid, 1, n);
  shotLeft(c, id);
}

/** Сколько найдёт: по половине каждого вида, вниз. @param {any} st @returns {{id: string, shot: number, n: number}[]} */
export const ammoBack = (st) => Object.entries(st?.shots || {}).map(([id, shot]) => ({ id, shot: /** @type {number} */ (shot), n: Math.floor(/** @type {number} */ (shot) / 2) })).filter((x) => x.n > 0);

/** ammo.pick: минута после боя, половина выпущенного снова в сумке. @param {Ctx} c */
export function ammoPick(c) {
  if (c.fight) c.no('fight', 'Боеприпасы собирают минуту: в бою не успеть. Закончите бой', { go: 'fight.end' });
  const back = ammoBack(c.st);
  if (!back.length) c.no('none', 'Подбирать нечего');
  const items = (c.h.bag = c.h.bag || { items: [], money: {} }).items;
  for (const x of back) {
    const it = plain(c.h, x.id)[0];
    if (it) it.n = (it.n ?? 1) + x.n;
    else items.push({ uid: newUid(items.map((/** @type {any} */ y) => y.uid), 'i'), id: x.id, ...(x.n > 1 ? { n: x.n } : {}) });
  }
  delete c.st.shots;
  c.emit('ammo.pick', { got: back.map((x) => ({ id: x.id, n: x.n })) });
  c.out.ammo = back;
  c.dirty();
}
