// Ночная полная проверка: нужна ли она сегодня и чем кончилась прошлая (.github/workflows/app.yml).
//
//   node tools/night.js --needed   для GitHub: true, если приложение в main изменилось после последней зелёной полной
//   node tools/night.js --status   чем кончилась последняя полная проверка main и ночной обход робота «Новичок», словами
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const ROOT = join(fileURLToPath(new URL('..', import.meta.url)), '..');
/** Штамп собирается заново в каждой проверке: его коммит не повод проверять ещё раз. */
const STAMP = ['app/sw.js', 'app/engine/shell/version.js', 'app/engine/shell/loadmap.js', 'app/legacy'];

/** @typedef {{head_sha: string, event: string, conclusion: string | null, status: string, html_url: string, created_at: string}} Run */

/** Полные проверки main, новые первыми: ночные, по кнопке и прежние «после вливания». @param {Run[]} runs */
export const fullRuns = (runs) => runs.filter((r) => ['schedule', 'workflow_dispatch', 'push'].includes(r.event) && r.status === 'completed' && r.conclusion !== 'cancelled' && r.conclusion !== 'skipped');

/**
 * Нужна ли полная проверка: нет, только если после зелёной приложение то же самое.
 * @param {Run[]} runs @param {(sha: string) => boolean} same приложение в этом коммите такое же, как сейчас
 */
export function needed(runs, same) {
  const last = fullRuns(runs)[0];
  return !(last && last.conclusion === 'success' && same(last.head_sha));
}

/** @param {Run[]} runs */
export function status(runs) {
  const last = fullRuns(runs)[0];
  if (!last) return { red: false, text: 'Полных проверок main пока не было.' };
  const red = last.conclusion !== 'success', when = last.created_at.slice(0, 16).replace('T', ' ') + ' UTC';
  return { red, text: red ? `Последняя полная проверка main КРАСНАЯ (${when}): ${last.html_url} — сначала починить её, потом вливать новое.` : `Последняя полная проверка main зелёная (${when}).` };
}

/** Ночной обход робота «Новичок» (.github/workflows/robots.yml): вливать не мешает, но находку надо прочесть. @param {Run[]} runs */
export function robots(runs) {
  const last = fullRuns(runs)[0];
  if (!last) return { red: false, text: 'Робот «Новичок» ночью ещё не ходил.' };
  const red = last.conclusion !== 'success', when = last.created_at.slice(0, 16).replace('T', ' ') + ' UTC';
  return { red, text: red ? `Робот «Новичок» ночью что-то нашёл (${when}): ${last.html_url} — слова и путь в записи, снимки там же внизу` : `Робот «Новичок» ночью прошёл чисто (${when}).` };
}

/** Приложение в том коммите такое же, как сейчас. Не нашли коммит — считаем, что другое. @param {string} sha */
function same(sha) {
  try {
    execFileSync('git', ['diff', '--quiet', sha, 'HEAD', '--', 'app', ...STAMP.map((p) => `:(exclude)${p}`)], { cwd: ROOT, stdio: 'ignore' });
    return true;
  } catch { return false; }
}

/** @param {string} path @returns {Promise<any>} */
async function ask(path) {
  const token = process.env.GITHUB_TOKEN, where = `repos/${process.env.GITHUB_REPOSITORY || 'LegendPsy/dnd-filipp'}/${path}`;
  // в облаке разговора с GitHub говорит только gh
  if (!process.env.GITHUB_ACTIONS) try { return JSON.parse(execFileSync('gh', ['api', where], { encoding: 'utf8', maxBuffer: 2 ** 28, stdio: ['ignore', 'pipe', 'ignore'] })); } catch { /* gh нет: спросим сами */ }
  const r = await fetch(`https://api.github.com/${where}`, { headers: { accept: 'application/vnd.github+json', ...(token ? { authorization: `Bearer ${token}` } : {}) } });
  if (!r.ok) throw new Error(`GitHub ответил ${r.status}`);
  return r.json();
}
/** Что именно нашёл робот: слова его находок. @param {Run & {id?: number}} run @returns {Promise<string[]>} */
async function found(run) {
  const out = [];
  for (const j of (await ask(`actions/runs/${run.id}/jobs`)).jobs) if (j.conclusion === 'failure') for (const a of await ask(`check-runs/${j.id}/annotations`)) if (/Новичок/.test(a.title || '')) out.push('  • ' + a.message);
  return out;
}

/** @param {string} [flow] @returns {Promise<Run[]>} */
async function load(flow = 'app.yml') {
  return (await ask(`actions/workflows/${flow}/runs?branch=main&per_page=50`)).workflow_runs;
}

if (process.argv[1] && import.meta.url === new URL('file://' + process.argv[1]).href) {
  const arg = process.argv[2];
  // не узнали, чем кончилась прошлая, — проверяем
  if (arg === '--needed') console.log(await load().then((runs) => needed(runs, same), () => true));
  else if (arg === '--status') {
    const s = await load().then(status, (e) => ({ red: false, text: `Не удалось узнать про полную проверку: ${e.message}` }));
    console.log((s.red && process.env.GITHUB_ACTIONS ? '::warning title=Ночная проверка::' : '') + s.text);
    const walks = await load('robots.yml').catch(() => null), r = walks ? robots(walks) : { red: false, text: '' };
    if (r.red && walks) r.text += (await found(fullRuns(walks)[0]).catch(() => [])).map((x) => (process.env.GITHUB_ACTIONS ? '%0A' : '\n') + x).join('');
    if (r.text) console.log((r.red && process.env.GITHUB_ACTIONS ? '::warning title=Робот «Новичок»::' : '') + r.text);
  } else { console.error('Как запускать: --needed или --status'); process.exit(1); }
}
