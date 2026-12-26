// Мелочи для машины с телефоном: запуск программ, ожидание, запросы.
import { request } from 'node:http';
import { execFile, spawn } from 'node:child_process';
import { openSync } from 'node:fs';

/** @param {number} ms */
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Запустить программу и получить её вывод. @param {string} cmd @param {string[]} args @param {{ms?: number, soft?: boolean, raw?: boolean}} [o] @returns {Promise<any>} */
export function run(cmd, args, o = {}) {
  return new Promise((ok, no) => {
    execFile(cmd, args, { timeout: o.ms ?? 60000, maxBuffer: 1 << 28, encoding: o.raw ? 'buffer' : 'utf8' }, (e, out, err) => {
      if (e && !o.soft) no(new Error(`${cmd} ${args.slice(0, 6).join(' ')}: ${e.message}\n${String(out).slice(-500)}${String(err).slice(-1500)}`));
      else ok(o.raw ? out : String(out) + (o.soft && e ? String(err) : ''));
    });
  });
}

/** Запустить программу, которая работает всё время. @param {string} cmd @param {string[]} args @param {string} log @param {Record<string, string>} [env] */
export function daemon(cmd, args, log, env = {}) {
  const fd = openSync(log, 'a');
  return spawn(cmd, args, { stdio: ['ignore', fd, fd], env: { ...process.env, ...env } });
}

/** Ждать, пока получится. @template T @param {string} what @param {number} ms @param {() => Promise<T>} f @param {number} [step] @returns {Promise<T>} */
export async function until(what, ms, f, step = 500) {
  const end = Date.now() + ms;
  /** @type {any} */ let last;
  while (Date.now() < end) {
    try {
      const v = await f();
      if (v) return v;
    } catch (e) { last = e; }
    await wait(step);
  }
  throw new Error(`Не дождался: ${what} (${Math.round(ms / 1000)} с)${last ? '. ' + last.message : ''}`);
}

/** Запрос к программе на этой же машине. @param {string} method @param {string} url @param {any} [body] @param {number} [ms] @returns {Promise<any>} */
export async function http(method, url, body, ms = 60000) {
  // не fetch: он сам обрывает ответ, которого ждут дольше пяти минут, а управление айфоном заводится и по шесть
  const { status, text } = await new Promise((/** @type {(v: {status: number, text: string}) => void} */ ok, no) => {
    const q = request(url, { method, headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(ms) }, (r) => {
      let t = '';
      r.setEncoding('utf8').on('data', (d) => { t += d; }).on('end', () => ok({ status: r.statusCode ?? 0, text: t })).on('error', no);
    });
    q.on('error', no).end(body === undefined ? undefined : JSON.stringify(body));
  });
  /** @type {any} */ let j = {};
  try { j = JSON.parse(text); } catch { /* пустой ответ */ }
  if (status >= 400 || j?.value?.error) throw new Error(`${method} ${new URL(url).pathname}: ${status} ${j?.value?.message ?? j?.value?.error ?? ''}`.slice(0, 600));
  return 'value' in j ? j.value : j;
}

/** Путь из адреса; у пустых страниц путь пустой. @param {string} [url] */
export const pathOf = (url) => { try { return new URL(url ?? '').pathname; } catch { return ''; } };
