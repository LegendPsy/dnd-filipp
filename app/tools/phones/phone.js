// Пульт: включить виртуальный телефон, дать ему команды, увидеть ответ и снимки. Как пользоваться: README.md рядом.
//   node tools/phones/phone.js start iphone,android      включить (код берётся из этой папки, вместе с невлитыми правками)
//   node tools/phones/phone.js do "hero sorc5" "tap Бой" shot
//   node tools/phones/phone.js run сценарий.txt
//   node tools/phones/phone.js stop
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, existsSync, rmSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEVICES, pickDevices } from './devices.js';
import { nextMove } from './queue.js';
import { wait } from './sys.js';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const HOME = process.env.PHONES_DIR ?? '/tmp/phones';

const git = (/** @type {string[]} */ args, /** @type {any} */ o = {}) => execFileSync('git', ['-C', ROOT, ...args], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'pipe'], ...o });
/** Ответы телефона идут в отдельную папку git, чтобы не трогать хранилище проекта. @param {string[]} args @param {any} [o] */
function bus(args, o) {
  const dir = join(HOME, 'bus.git');
  if (!existsSync(dir)) {
    mkdirSync(HOME, { recursive: true });
    execFileSync('git', ['init', '-q', '--bare', dir]);
    execFileSync('git', ['-C', dir, 'remote', 'add', 'origin', git(['remote', 'get-url', 'origin']).trim()]);
    execFileSync('git', ['-C', dir, 'config', 'core.quotepath', 'false']); // снимки с русскими именами
  }
  for (let i = 0; ; i++) {
    try { return execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'pipe'], ...o }); } catch (e) {
      if (i > 3) throw e;
      execFileSync('sleep', ['1.5']); // сеть моргнула или рядом ждёт второй пульт
    }
  }
}
const cur = () => join(HOME, 'now.json');
/** `instead`: вместо кого работает запасной, `asked`: когда и сколько раз просили машину. @returns {{id: string, devices: string[], n: number, last: string, opts: any, instead: Record<string, string>, asked: Record<string, {at: number, times: number}>}} */
const load = () => { if (!existsSync(cur())) throw new Error('Телефон не включён: node tools/phones/phone.js start iphone'); return { instead: {}, asked: {}, ...JSON.parse(readFileSync(cur(), 'utf8')) }; };
const save = (/** @type {any} */ s) => { mkdirSync(HOME, { recursive: true }); writeFileSync(cur(), JSON.stringify(s)); };

/** Коммит из нынешней папки, не трогая ветку и индекс. @param {string} message */
function snapshot(message) {
  mkdirSync(HOME, { recursive: true });
  const index = join(HOME, 'index');
  rmSync(index, { force: true });
  const env = { ...process.env, GIT_INDEX_FILE: index };
  git(['read-tree', 'HEAD'], { env });
  git(['add', '-A', '.github', 'app'], { env });
  const tree = git(['write-tree'], { env }).trim();
  return git(['commit-tree', tree, '-p', 'HEAD', '-m', message]).trim();
}
/** Прочитать новый ответ телефона, если он есть. @param {any} s @param {string} dev @param {number} n */
function take(s, dev, n) {
  const ref = `refs/heads/phones-out/${s.id}/${dev}`;
  let sha = bus(['ls-remote', 'origin', ref]).split('\t')[0];
  const dir = join(HOME, s.id, dev), got = join(dir, 'got');
  if (!sha || (existsSync(got) && readFileSync(got, 'utf8') === sha)) return null;
  const mine = `refs/got/${dev}`;
  bus(['fetch', '-q', '--depth', '1', 'origin', `+${ref}:${mine}`]);
  sha = bus(['rev-parse', mine]).trim(); // пока качали, телефон мог ответить ещё раз
  const r = JSON.parse(bus(['show', `${sha}:reply.json`]));
  if (r.n > n) return r; // это ответ на более свежую команду, его ждёт другой запуск пульта
  mkdirSync(dir, { recursive: true });
  // длинный сценарий отвечает по частям, каждая часть повторяет прежние: показать только новое
  const told = join(dir, 'told'), [tn, tk] = existsSync(told) ? JSON.parse(readFileSync(told, 'utf8')) : [NaN, 0];
  r.fresh = (r.res ?? []).slice(tn === r.n ? tk : 0);
  writeFileSync(told, JSON.stringify([r.n, (r.res ?? []).length]));
  r.files = bus(['ls-tree', '--name-only', sha]).split('\n').filter((f) => /\.(jpg|mp4)$/.test(f) && !existsSync(join(dir, f))).map((f) => {
    writeFileSync(join(dir, f), bus(['show', `${sha}:${f}`], { encoding: 'buffer' }));
    return join(dir, f);
  });
  writeFileSync(got, sha);
  return r;
}
/** @param {any} s @param {number} n @param {string[]} devs @param {number} ms */
async function answers(s, n, devs, ms) {
  const left = new Set(devs), gone = new Set(), end = Date.now() + ms;
  let bad = 0, look = Date.now() + 60000;
  while (left.size && Date.now() < end) {
    for (const d of [...left]) {
      const r = take(s, d, n);
      if (!r) continue;
      if (r.n > n) { left.delete(d); continue; }
      if (r.n === -2) { for (const x of r.notes) console.log(`${d}: ${x}`); continue; } // ещё включается
      if (r.n !== n && r.n !== -1) continue;
      if (!r.part) left.delete(d);
      if (r.n === 0 && r.ok) for (const x of settle(s, d)) left.delete(x);
      console.log(`\n== ${d} (${DEVICES[d].what})${r.part ? ', продолжение следует' : ''}`);
      if (!r.ok) { bad++; console.log('СЛОМАЛСЯ: ' + r.why); for (const [f, t] of Object.entries(r.tails ?? {})) console.log(`-- ${f}\n${String(t).slice(-2500)}`); }
      if (r.version) console.log(`${r.version}; адрес ${r.base}`);
      for (const x of r.notes ?? []) console.log(x);
      for (const x of r.fresh) console.log(`> ${x.cmd}  (${(x.ms / 1000).toFixed(1)} с)\n${x.out}`);
      for (const f of r.files) console.log('файл: ' + f);
    }
    if (left.size && Date.now() > look) { // машина умерла или не нашлась: сказать сразу, а не ждать до конца
      look = Date.now() + 45000;
      const jobs = newest(jobsOf(s));
      for (const d of [...left]) {
        const move = nextMove(d, jobs[d], s, Date.now());
        if (move === 'again') { console.log(`${d}: GitHub не дал машину, прошу ещё раз (${s.asked[d].times + 1}-й)`); order(s, d); }
        if (move === 'spare') {
          const x = /** @type {string} */ (DEVICES[d].spare);
          console.log(`${d}: машину пока не дают, рядом включаю запасной ${x} (${DEVICES[x].what}). Работать будет тот, кто встанет первым`);
          s.instead[d] = x; s.devices.push(x); left.add(x); order(s, x);
        }
        if (move !== 'dead') continue;
        if (!gone.has(d)) { gone.add(d); look = Date.now() + 5000; continue; } // последний ответ мог прийти только что
        left.delete(d); bad++;
        console.log(`\n== ${d}: ${jobs[d].runner_name ? 'машина выключилась' : 'GitHub так и не дал машину'}. Забыть и включить заново: stop, потом start`);
      }
    }
    if (left.size) await wait(1500);
  }
  if (left.size) { console.log(`\nНЕТ ОТВЕТА за ${Math.round(ms / 1000)} с: ${[...left].join(', ')}. Ждать ещё: phone.js wait; что с машиной: phone.js status`); bad++; }
  return bad;
}

const [verb, ...rest] = process.argv.slice(2);
const opts = Object.fromEntries(rest.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : 'yes']; }));
const args = rest.filter((a) => !a.startsWith('--'));

/** @param {any} s @param {any} body */
function send(s, body) {
  s.n += 1;
  const file = join(HOME, 'cmd.json');
  writeFileSync(file, JSON.stringify({ n: s.n, ...body }));
  const blob = bus(['hash-object', '-w', file]).trim();
  const tree = bus(['mktree'], { input: `100644 blob ${blob}\tcmd.json\n` }).trim();
  const c = bus(['commit-tree', tree, ...(s.last ? ['-p', s.last] : []), '-m', `Команда телефону ${s.n}`]).trim();
  bus(['push', '-q', 'origin', `${c}:refs/heads/phones-cmd/${s.id}`]);
  s.last = c; save(s);
  return s.n;
}

/** Запуски этого разговора на GitHub. @param {any} s @returns {any[]} */
const runsOf = (s) => JSON.parse(execFileSync('gh', ['api', `repos/{owner}/{repo}/actions/runs?branch=phones/${s.id}`], { cwd: ROOT, encoding: 'utf8' })).workflow_runs;
/** Машины этих запусков, по одной на телефон. @param {any} s @returns {any[]} */
const jobsOf = (s) => runsOf(s).flatMap((r) => JSON.parse(execFileSync('gh', ['api', `repos/{owner}/{repo}/actions/runs/${r.id}/jobs`], { cwd: ROOT, encoding: 'utf8' })).jobs);

/** Последняя работа каждого телефона: одного и того же могли просить несколько раз. @param {any[]} jobs @returns {Record<string, any>} */
const newest = (jobs) => Object.fromEntries(jobs.sort((a, b) => a.id - b.id).map((j) => [j.name, j]));
/** Попросить у GitHub машину для одного телефона: у каждого свой запуск, чтобы лишний снимался, не трогая соседей. @param {any} s @param {string} d */
function order(s, d) {
  const c = snapshot(JSON.stringify({ include: [{ device: d, machine: DEVICES[d].machine, ...s.opts }] }));
  git(['push', '-q', '-f', 'origin', `${c}:refs/heads/phones/${s.id}`]);
  s.asked[d] = { at: Date.now(), times: (s.asked[d]?.times ?? 0) + 1 };
  save(s);
}
/** Встал один из пары «главный и запасной»: второго снять, команды главному отдавать тому, кто работает. @param {any} s @param {string} up @returns {string[]} кого больше не ждать */
function settle(s, up) {
  const main = Object.keys(s.instead).find((d) => d === up || s.instead[d] === up);
  if (!main || !s.devices.includes(s.instead[main]) || !s.devices.includes(main)) return [];
  const off = up === main ? s.instead[main] : main;
  const j = newest(jobsOf(s))[off];
  if (j && j.status !== 'completed') cancel(j.run_id);
  s.devices = s.devices.filter((/** @type {string} */ d) => d !== off);
  if (up === main) delete s.instead[main]; else console.log(`Вместо ${main} работает ${up}: ${DEVICES[up].what}`);
  save(s);
  return [off];
}
const cancel = (/** @type {number} */ run) => { try { execFileSync('gh', ['api', '-X', 'POST', `repos/{owner}/{repo}/actions/runs/${run}/cancel`], { cwd: ROOT, stdio: 'ignore' }); } catch { /* уже кончился сам */ } };
/** Кому команда: имя главного понимаем и тогда, когда работает запасной. @param {any} s */
const toWhom = (s) => (opts.on ? pickDevices(opts.on).map((d) => (s.devices.includes(d) ? d : s.instead?.[d] ?? d)) : s.devices);

const verbs = {
  async start() {
    const devices = pickDevices(args[0] ?? 'main');
    if (existsSync(cur()) && !opts.force) {
      const old = load();
      console.log(`Уже включён телефон ${old.devices.join(', ')} (${old.id}). Выключить: stop. Забыть и включить новый: start --force`);
      return 1;
    }
    const id = `${Math.floor(Date.now() / 1000).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const s = { id, devices, n: 0, last: '', instead: {}, asked: {}, opts: { site: opts.site ?? 'code', server: opts.server ?? 'off', idle: opts.idle ?? '10', draw: opts.draw ?? '' } };
    save(s);
    for (const d of devices) order(s, d);
    console.log(`Включаю: ${devices.join(', ')} (${id}). Андроид готов минуты через 3, айфон минут через 8–12.`);
    return opts.nowait ? 0 : answers(s, 0, devices, Number(opts.wait ?? 2700) * 1000);
  },
  async wait() { const s = load(); return answers(s, s.n, args[0] ? pickDevices(args[0]) : toWhom(s), Number(opts.wait ?? 570) * 1000); },
  async do() {
    const s = load(), to = toWhom(s);
    return answers(s, send(s, { to, steps: args }), to, Number(opts.wait ?? 300) * 1000);
  },
  async run() {
    const s = load(), to = toWhom(s);
    const steps = args.flatMap((f) => readFileSync(f, 'utf8').split('\n')).map((l) => l.trim()).filter((l) => l && !l.startsWith('//'));
    return answers(s, send(s, { to, steps }), to, Number(opts.wait ?? 570) * 1000);
  },
  async status() {
    for (const j of jobsOf(load())) {
      console.log(`${j.name}: ${j.status} ${j.conclusion ?? ''} · ${j.steps?.find((/** @type {any} */ x) => x.status === 'in_progress')?.name ?? ''} · ${j.html_url} · работа ${j.id}`);
    }
    return 0;
  },
  async stop() {
    const s = load();
    send(s, { stop: true }); rmSync(cur(), { force: true });
    await wait(12000); // включённый телефон успевает убрать ветки, остальных (ещё включаются, стоят в очереди) снимает GitHub
    for (const r of runsOf(s)) if (r.status !== 'completed') cancel(r.id);
    console.log('Телефоны выключены.'); return 0;
  },
  /** Сложить снимки туда, где их увидит владелец. */
  async keep() { const [to, ...files] = args; mkdirSync(to, { recursive: true }); for (const f of files) copyFileSync(f, join(to, f.split('/').slice(-2).join('-'))); return 0; },
};

const f = verbs[/** @type {keyof typeof verbs} */ (verb)];
if (!f) { console.log(`Команды: ${Object.keys(verbs).join(', ')}\nТелефоны:\n${Object.entries(DEVICES).map(([k, d]) => `  ${k.padEnd(15)} ${d.what}`).join('\n')}`); process.exit(1); }
process.exitCode = await f() ? 1 : 0;
