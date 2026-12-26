// @ts-check
// Портреты соратников: маленькие картинки отдельно от карточки. Карточка ездит при каждом ранении и должна быть лёгкой, а
// портрет меняется раз в год: у него есть отпечаток, и телефон забирает картинку один раз.
//
// Свой портрет уменьшается на телефоне и уходит, когда у сервера лежит другой. Отпечаток считается от большого портрета, а не от
// маленького: два устройства игрока уменьшают его чуть по-разному и иначе перебивали бы друг друга. Не вышло — у соратников
// остаётся буква имени; повтор со следующим ответом сервера. Сервер прежнего вида портретов не знает (404): больше не просим.

import { picMark } from './cloud.js';

/** Где лежат картинки на телефоне. @param {string} hero */
export const PICS_KEY = (hero) => `app-party-pics:${hero}`;

/**
 * @param {Object} o
 * @param {{pic: (hero: string, pic: string | null, mark: string | null) => Promise<any>, pics: (hero: string, want: string[]) => Promise<any>}} o.api
 * @param {string} o.hero
 * @param {() => string | undefined | null} o.face   свой портрет сейчас; null — своего не отдаём (просто смотрят)
 * @param {(src: string) => Promise<string | null>} o.small   уменьшить (ui/portrait.js)
 * @param {() => void} o.changed   пришли новые картинки
 * @param {{getItem: (k: string) => string | null, setItem: (k: string, v: string) => void, removeItem: (k: string) => void}} [o.kv]
 */
export function makePartyPics(o) {
  const { api, hero, kv } = o;
  /** @type {Record<string, string>} */
  let have = {};
  try { have = JSON.parse(kv?.getItem(PICS_KEY(hero)) || '{}') || {}; } catch { /* испорчено: заберём снова */ }
  let dead = false, busy = false;
  /** Что сервер не взял или не отдал: второй раз за это открытие не просим. @type {Set<string>} */
  const no = new Set();
  /** @type {{src: string, mark: string} | null} */
  let last = null;

  /** @param {any} r */
  const heard = (r) => { if (r.status === 404) dead = true; return r.ok; };

  /** Свой портрет: у сервера другой — отдать. @param {import('./party.js').Member | undefined} me */
  async function give(me) {
    const src = o.face();
    if (!me?.seat || src === null) return;
    if (!src) {
      if (me.pic) heard(await api.pic(hero, null, null));
      return;
    }
    if (last?.src !== src) {
      const m = await picMark(src);
      if (!m) return;
      last = { src, mark: m.slice(0, 16) };
    }
    const { mark } = last;
    if (me.pic === mark || no.has(mark)) return;
    const pic = await o.small(src);
    const r = pic && pic.length <= 24_000 ? await api.pic(hero, pic, mark) : { ok: false, firm: true };
    if (!heard(r) && r.firm) no.add(mark);
  }

  /** Чужие портреты, которых ещё нет. @param {import('./party.js').Party} p */
  async function get(p) {
    const all = p.members.filter((m) => !m.me && m.pic).map((m) => /** @type {string} */ (m.pic));
    const want = all.filter((m) => !have[m] && !no.has(m));
    if (!want.length) return;
    const r = await api.pics(hero, want);
    if (!heard(r)) return;
    for (const m of want) if (!r.data?.[m]) no.add(m);
    const old = have;
    have = {};
    for (const m of all) if (r.data?.[m] || old[m]) have[m] = r.data?.[m] || old[m];
    try { kv?.setItem(PICS_KEY(hero), JSON.stringify(have)); } catch { /* места нет: живут до закрытия */ }
    o.changed();
  }

  return {
    /** Картинка соратника, если уже есть. @param {import('./party.js').Member} m @returns {string | undefined} */
    of: (m) => (m.pic ? have[m.pic] : undefined),
    /** Партия пришла: отдать своё, забрать чужое. @param {import('./party.js').Party | null | undefined} p */
    async meet(p) {
      if (!p || dead || busy) return;
      busy = true;
      try {
        await give(p.members.find((m) => m.me));
        if (!dead) await get(p);
      } catch { /* картинка не читается */ } finally { busy = false; }
    },
  };
}
