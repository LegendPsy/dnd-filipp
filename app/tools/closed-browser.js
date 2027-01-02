// Браузер проверок, из которого нет дороги к настоящему серверу героев. Любой запуск Chromium в tools/ и tests/ идёт отсюда
// (следит tests/shell/no-server.test.js): герои на сервере настоящие, и проверка не должна создать там ни одного.
//
// Запретить имя мало. Если в среде задан посредник (HTTPS_PROXY, так устроено облако Claude), браузер имя сам не ищет,
// а отдаёт посреднику, и запрет имени не срабатывает; ключ --no-proxy-server там тоже не помогает (измерено 2027-01-01).
// Поэтому браузер запускается без посредника в среде И с запретом имени.
import { chromium } from 'playwright';

const RULE = '--host-resolver-rules=MAP *.supabase.co ~NOTFOUND';

/** @param {import('playwright').LaunchOptions} [o] */
export function launchClosed(o = {}) {
  /** @type {Record<string, string>} */
  const env = {};
  for (const [k, v] of Object.entries(o.env ?? process.env)) if (v !== undefined && !/_proxy$/i.test(k)) env[k] = String(v);
  return chromium.launch({ ...o, env, args: [RULE, ...(o.args ?? [])] });
}
