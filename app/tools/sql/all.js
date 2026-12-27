// Один файл для SQL-редактора Supabase из четырёх: пределы + аккаунты + герои + партия, одним куском «целиком или никак».
//   node tools/sql/all.js > сервер.sql
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Весь сервер приложения одним запуском. */
export function serverSql() {
  const parts = ['app-limits.sql', 'app-account.sql', 'app-heroes.sql', 'app-party.sql'].map((f) => {
    const s = readFileSync(new URL(f, import.meta.url), 'utf8');
    const own = s.replace(/^begin;$/m, '').replace(/^commit;$/m, '');
    if (own.length !== s.length - 'begin;commit;'.length) throw new Error(`${f}: ждал ровно один begin и один commit`);
    return own.trim();
  });
  return ['begin;', ...parts, 'commit;', ''].join('\n\n');
}

/** Последняя строка для человека: её ответ редактор показывает внизу. */
export const DONE = `select 'Готово. Героев на сервере: ' || (select count(*) from public.app_heroes)
  || ', портретов отдельно: ' || (select count(*) from public.app_hero_pics) as "Сервер обновлён";
`;

if (process.argv[1] === fileURLToPath(import.meta.url)) process.stdout.write(serverSql() + '\n' + DONE);
