// Первый замок сервера героев: его адреса нет в самих файлах, которые отдаёт телефон.
// Раньше адрес вырезался на лету, и файл не сходился с подписью сборки: приложение честно отказывалось сохраняться на телефоне.
// Поэтому ни сохранение, ни обновление виртуальные телефоны не видели никогда (вечное «Загружаю…» 2027-01-01 нашёл живой игрок).
// Теперь адрес убирают в файлах до сборки, и подпись сходится. Только на одноразовой машине: в репозитории такое делать нельзя.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** Мёртвый адрес вместо сервера: порт 9 не слушает никто. */
export const NOWHERE = '127.0.0.1:9';
const SKIP = new Set(['node_modules', 'legacy', 'tests', 'tools']); // legacy собирается заново из этих же файлов

/** Убрать адрес сервера из файлов приложения. @param {string} dir папка приложения @param {string} host @returns {string[]} где нашёлся */
export function cutServer(dir, host) {
  /** @type {string[]} */ const cut = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP.has(e.name)) cut.push(...cutServer(file, host)); continue; }
    if (!/\.(m?js|html)$/.test(e.name)) continue;
    const text = readFileSync(file, 'utf8');
    if (text.includes(host)) { writeFileSync(file, text.split(host).join(NOWHERE)); cut.push(file); }
  }
  return cut;
}
