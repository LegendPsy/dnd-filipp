// @ts-check
// ЧТО ГЕРОЯ ВИДИТ ПАРТИЯ (Алексей 2026-12-26: «вещи, КД, деньги можно менять скрытно»).
//
// Три раздела открывает сам игрок: «Бой» (открыт сразу), «Вещи и деньги» и «О герое» (закрыты, пока не откроет). Отдельную
// вещь или эффект можно спрятать и в открытом разделе: «Партии не показывать». Выбор лежит с героем (prefs.see, prefs.hide),
// поэтому он одинаковый на всех устройствах игрока.
//
// Это не ход игры: «↶» выбор не отменяет, иначе отмена удара молча открыла бы партии спрятанное. Поэтому seeSet меняет и героя,
// и всех прошлых героев журнала разом, а команды ядра для выбора нет. Режет карточку store/party.js (cardOf).

/** Разделы и открыты ли они, пока игрок не выбрал. @type {Record<string, boolean>} */
export const SEE = { fight: true, things: false, me: false };

/** Что открыто партии. @param {any} hero @returns {{fight: boolean, things: boolean, me: boolean}} */
export const seeOf = (hero) => /** @type {any} */ (Object.fromEntries(Object.entries(SEE).map(([k, v]) => [k, hero?.prefs?.see?.[k] ?? v])));

/** Под каким именем прячется вещь: все такие же, выпитая и новая. @param {any} it */
export const itemKey = (it) => `item:${it.id ?? 'n:' + String(it.name || '').toLowerCase()}`;

/** Вещь, которая дала эффект (зелье, свиток, кольцо), или ''. @param {any} a запись state.act @param {any} rules */
export function thingOf(a, rules) {
  if (a.opts?.item) return String(a.opts.item);
  if (a.src !== 'item') return '';
  const own = rules.acts?.get?.(a.id)?.owner;
  return own?.kind === 'item' ? own.id : 'item';
}
/** Под каким именем прячется эффект: от вещи — вместе с ней. @param {any} a @param {any} rules */
export const actKey = (a, rules) => {
  const thing = thingOf(a, rules);
  return thing ? `item:${thing}` : `act:${a.spell || a.id}`;
};

/** Спрятано ли от партии. @param {any} hero @param {string} key */
export const isHidden = (hero, key) => !!hero?.prefs?.hide?.includes(key);

/**
 * Новый выбор: раздел открыт или закрыт, вещь или эффект спрятаны или нет.
 * @param {import('./journal.js').Journal} j @param {{see?: Record<string, boolean>, hide?: Record<string, boolean>}} ch
 * @returns {import('./journal.js').Journal}
 */
export function seeSet(j, ch) {
  const p = j.hero.prefs || {};
  const see = { ...p.see, ...ch.see };
  const hide = [...(p.hide || []).filter((/** @type {string} */ k) => ch.hide?.[k] === undefined), ...Object.keys(ch.hide || {}).filter((k) => ch.hide?.[k])];
  /** @param {any} hero */
  const put = (hero) => {
    const { see: _s, hide: _h, ...rest } = hero.prefs || {};
    const prefs = { ...rest, ...(Object.keys(see).length ? { see } : {}), ...(hide.length ? { hide } : {}) };
    return { ...hero, prefs };
  };
  return { ...j, hero: put(j.hero), past: j.past.map(put) };
}
