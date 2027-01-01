// @ts-check
// ВХОД ОБЯЗАТЕЛЕН (Алексей 2026-12-27: «чтобы игрок не переходил к героям, к созданию героя, пока не войдет в Google аккаунт…
// если приложение понимает, что интернета нету, оно ему само предлагает играть без сети»).
//
// Главная пускает к героям, когда mayPlay: человек вошёл или играет без сети. «Без сети» (pass) — разрешение до первого возвращения
// интернета: на главной связь проверяется (reach), и разрешение кончается. Вход не вышел при живом интернете — на 12 часов. Что наиграли, лежит на устройстве и после входа уходит в
// аккаунт (mine.js). Открытый лист и создание героя не прерываются никогда.
//
// «Без сети» предлагаем и при живом интернете, если молчит Google или наш сервер либо вход не вышел: к своим героям человек должен
// попасть всегда.
//
// Ключ: app-pass — почему и когда разрешили играть без сети.

import { SERVER } from './cloud.js';
import { me } from './account.js';

/**
 * Обязательный вход включён 2027-01-01: со значка айфона вошёл Алексей, следом вошёл его друг (Google пускает не одних тестовых игроков).
 * Google перестанет пускать людей — поставить false: герои откроются без входа.
 */
export const MUST = true;

const KEY = 'app-pass';
/** Сколько ждём ответа, прежде чем решить, что связи нет. */
const REACH_MS = 5000;
/** Вход не вышел при живом интернете: на один вечер игры, потом просим снова. */
const FAIL_MS = 12 * 60 * 60_000;

/** @typedef {import('./local.js').KV} KV */

/** Обязателен ли вход. APP_MUST_LOGIN — проверкам: большинство из них не про вход, им он выключен (tests/helpers/browser.js). */
export const must = () => /** @type {any} */ (globalThis).APP_MUST_LOGIN ?? MUST;

/**
 * Играет ли без сети: '' — нет; 'net' — интернета не было; 'fail' — интернет есть, а вход не вышел.
 * @param {KV} kv @returns {'' | 'net' | 'fail'}
 */
export function passed(kv) {
  try {
    const [why, at] = (kv.getItem(KEY) || '').split(' ');
    if (why === 'net') return why;
    return why === 'fail' && Date.now() - Number(at) < FAIL_MS ? why : '';
  } catch {
    return '';
  }
}

/** Пускать ли к героям. @param {KV | undefined} kv */
export const mayPlay = (kv) => !must() || !kv || !!me(kv) || !!passed(kv);

/** «Играть без сети». @param {KV} kv @param {'net' | 'fail'} why */
export function pass(kv, why) {
  try {
    kv.setItem(KEY, why + ' ' + Date.now());
  } catch {}
}

/** Интернет вернулся или вошли: разрешение кончилось. @param {KV} kv */
export function endPass(kv) {
  try {
    kv.removeItem(KEY);
  } catch {}
}

/**
 * Можно ли сейчас войти: отвечают ли Google и наш сервер. navigator.onLine говорит «есть сеть» и там, где интернета на деле нет.
 * @param {{fetch?: typeof fetch, wait?: number, url?: string}} [o]
 */
export async function reach(o = {}) {
  if (globalThis.navigator?.onLine === false) return false;
  const f = o.fetch ?? globalThis.fetch, ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), o.wait ?? REACH_MS);
  try {
    // ответ не нужен, важно, что он пришёл: no-cors не читает его, и чужому сайту о человеке ничего не говорим
    await Promise.all(['https://accounts.google.com/generate_204', (o.url ?? SERVER.url) + '/auth/v1/health']
      .map((u) => f(u, { mode: 'no-cors', cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: ctl.signal })));
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
