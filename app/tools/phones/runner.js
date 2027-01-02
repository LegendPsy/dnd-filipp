// Работает на машине GitHub рядом с телефоном: включает телефон, раздаёт ему приложение,
// ждёт команд из ветки phones-cmd/<имя> и кладёт ответы в ветку phones-out/<имя>/<телефон>.
import { appendFileSync, copyFileSync, mkdirSync, rmSync, writeFileSync, readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEVICES } from './devices.js';
import { makeSteps } from './steps.js';
import { makeIos } from './ios.js';
import { makeAndroid } from './android.js';
import { run, wait } from './sys.js';
import { startServer } from '../static-server.js';
import { SERVER } from '../../engine/store/cloud.js';
import { cutServer } from './lock.js';

const name = process.argv[2], id = process.argv[3];
const dev = DEVICES[name];
const site = process.env.PHONE_SITE || 'code', realServer = process.env.PHONE_SERVER === 'real';
const IDLE = Number(process.env.PHONE_IDLE || 10) * 60000; // без команд телефон выключается сам
const dir = '/tmp/phone', bus = '/tmp/phone-bus', PORT = 8080;
const t0 = Date.now();
/** @type {string[]} */ let notes = [];
let isReady = false;
/** @type {Promise<any>} */ let line = Promise.resolve(); // ответы уходят по одному
/** Пока телефон включается, каждая заметка сразу видна на пульте. @param {string} s */
const log = (s) => {
  const l = `[${Math.round((Date.now() - t0) / 1000)} с] ${s}`;
  console.log(l); notes.push(l);
  if (!isReady) line = line.then(() => reply(-2, { ok: true })).catch(() => {});
};

const git = (/** @type {string[]} */ ...a) => run('git', ['-C', bus, ...a], { ms: 120000 });
const OUT = `phones-out/${id}/${name}`, CMD = `phones-cmd/${id}`;

async function busOpen() {
  rmSync(bus, { recursive: true, force: true }); mkdirSync(bus, { recursive: true });
  await git('init', '-q');
  await git('remote', 'add', 'origin', `https://x-access-token:${process.env.GITHUB_TOKEN}@github.com/${process.env.GITHUB_REPOSITORY}.git`);
  await git('config', 'user.name', 'github-actions[bot]'); await git('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com');
}
/** Уменьшить снимки: в чат и в историю уходит лёгкая картинка. */
async function lighten() {
  const { default: sharp } = await import(join(process.env.PHONE_MODULES ?? '', 'node_modules/sharp/lib/index.js'));
  for (const f of readdirSync(dir)) {
    if (!/\.(png|jpg)$/.test(f)) continue;
    const img = sharp(readFileSync(join(dir, f)));
    const m = await img.metadata();
    const buf = await img.resize({ width: Math.min(m.width, m.width > m.height ? 1400 : 780) }).jpeg({ quality: 82 }).toBuffer();
    rmSync(join(dir, f)); writeFileSync(join(dir, f.replace(/\.(png|jpg)$/, '.jpg')), buf);
  }
}
/** Ответ: одна ветка, один коммит, прежние ответы не копятся. @param {number} n @param {any} body @param {boolean} [more] снимки добавить к прежним */
async function reply(n, body, more = false) {
  await lighten().catch((e) => log('снимки не уменьшились: ' + e.message));
  if (!more) for (const f of readdirSync(bus)) if (f !== '.git') rmSync(join(bus, f), { recursive: true });
  for (const f of readdirSync(dir)) if (/\.(jpg|mp4)$/.test(f)) { writeFileSync(join(bus, f), readFileSync(join(dir, f))); rmSync(join(dir, f)); }
  writeFileSync(join(bus, 'reply.json'), JSON.stringify({ n, device: name, notes, ...body }, null, 1));
  notes = [];
  await git('add', '-A');
  const tree = (await git('write-tree')).trim(), c = (await git('commit-tree', tree, '-m', `Телефон ${name}: ответ ${n}`)).trim();
  for (let i = 0; ; i++) {
    try { await git('push', '-q', '-f', 'origin', `${c}:refs/heads/${OUT}`); return; } catch (e) { if (i > 3) throw e; await wait(2000); }
  }
}
/** Убрать ветки этого разговора и забытые ветки старше суток. */
async function sweep(mine = true) {
  const list = (await git('ls-remote', 'origin', 'refs/heads/phones/*', 'refs/heads/phones-cmd/*', 'refs/heads/phones-out/*')).split('\n').filter(Boolean).map((l) => l.split('\t')[1].replace('refs/heads/', ''));
  const day = Math.floor(Date.now() / 1000) - 86400;
  const old = list.filter((b) => { const t = parseInt(/^phones(?:-cmd|-out)?\/([a-z0-9]+)-/.exec(b)?.[1] ?? '', 36); return t && t < day; });
  const own = mine ? list.filter((b) => b === CMD || b === `phones/${id}` || b.startsWith(`phones-out/${id}/`)) : [];
  const gone = [...new Set([...old, ...own])];
  if (gone.length) await git('push', '-q', 'origin', '--delete', ...gone).catch((e) => log('ветки не убрались: ' + e.message.slice(0, 200)));
}

/** @type {any} */ let phone, server;
rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
await busOpen();
try {
  if (!dev) throw new Error('нет такого телефона: ' + name);
  const host = new URL(SERVER.url).hostname;
  const app = (/** @type {string} */ f) => fileURLToPath(new URL(`../../${f}`, import.meta.url));
  const stamp = () => run('node', [app('tools/stamp.js')], { ms: 400000 });
  // сначала адрес убираем из файлов и собираем заново, тогда приложение сохраняется на телефоне, как у игрока (lock.js); static-server вырезает ещё раз
  if (!realServer && site !== 'live') { const cut = cutServer(app(''), host); await stamp(); log(`адрес сервера убран из файлов: ${cut.length}`); }
  // пробная страница зрения лежит рядом с приложением, а не в нём: сохранённое на телефоне приложение на незнакомый адрес внутри себя открывает главную
  copyFileSync(app('tools/phones/eyes.html'), app('../phone-eyes.html'));
  const net = async (/** @type {boolean} */ on) => { if (on && !server) server = await startServer({ port: PORT, hide: realServer ? undefined : host }); if (!on && server) { const s = server; server = null; await Promise.race([s.close(), wait(500)]); } };
  await net(true);
  const make = dev.kind === 'ios' ? makeIos : makeAndroid;
  const base = site === 'live' ? 'https://legendpsy.github.io/dnd-filipp/app/' : `http://127.0.0.1:${PORT}/dnd-filipp/app/`;
  phone = await make(dev, { dir, base, log, realServer });
  /** «Выложить новую версию»: код меняется на одну строку и собирается заново. Машина одноразовая, в репозиторий ничего не уходит. */
  const renew = site === 'live' ? undefined : async () => {
    appendFileSync(app('engine/ui/make.css'), `\n/* новая версия для проверки обновления ${Date.now()} */\n`);
    await stamp();
  };
  const steps = makeSteps(phone, { base, dir, log, net, renew, realServer, eyes: `http://127.0.0.1:${PORT}/dnd-filipp/phone-eyes.html` });
  /** Шаг включения: завис — рассказать и идти дальше, телефон всё равно нужен включённым. @param {string} cmd @param {number} min */
  const boot = async (cmd, min) => { log(`${cmd}: ${await Promise.race([steps.one(cmd), wait(min * 60000).then(() => `НЕ ВЫШЛО за ${min} мин`)])}`); };
  await boot('open', 4);
  await boot('calibrate', 3); // не вышло — телефон всё равно остаётся включённым, видно на снимке
  await boot('eyes', 4);
  const sight = notes.filter((l) => /зрени/i.test(l)).slice(-1); // главное слово о телефоне: должно дойти, даже если пульт заметку проспал
  await boot('open', 3);
  isReady = true; await line;
  await steps.one('shot start');
  notes.push(...sight.filter((l) => !notes.includes(l)));
  await reply(0, { ok: true, phone: dev.what, version: phone.version, base });
  log('готов и жду команд');

  let seen = '', last = Date.now(), n = 0;
  for (;;) {
    await wait(1200);
    const refs = await git('ls-remote', 'origin', 'refs/heads/' + CMD, `refs/heads/phones/${id}`).catch(() => null);
    if (refs === '') { log('сосед уже убрал ветки: велено выключиться'); break; }
    const sha = /^(\w+)\t\S+phones-cmd/m.exec(refs ?? '')?.[1];
    if (!sha || sha === seen) { if (Date.now() - last > IDLE) { log('команд давно нет, выключаюсь'); break; } continue; }
    await git('fetch', '-q', '--depth', '1', 'origin', CMD);
    seen = sha;
    const job = JSON.parse(await git('show', `${sha}:cmd.json`));
    if (job.n <= n) continue;
    n = job.n; last = Date.now();
    if (job.to && !job.to.includes(name)) continue;
    if (job.stop) { log('велено выключиться'); await sweep(); break; }
    /** @type {{cmd: string, out: string, ms: number}[]} */ const res = [];
    let told = Date.now(), parts = 0;
    for (const cmd of job.steps) {
      // длинный сценарий рассказывает о себе по частям, а зависший шаг не держит остальные
      if (res.length && Date.now() - told > 45000) { await reply(n, { ok: true, part: true, res }, parts++ > 0); told = Date.now(); }
      const t = Date.now(), out = await Promise.race([steps.one(cmd), wait(300000).then(() => 'НЕ ВЫШЛО: шаг идёт дольше пяти минут, пошёл дальше')]);
      res.push({ cmd, out, ms: Date.now() - t }); console.log(`> ${cmd}\n${out}`);
    }
    await reply(n, { ok: true, res }, parts > 0);
    last = Date.now();
  }
} catch (e) {
  const err = /** @type {any} */ (e);
  isReady = true; await line;
  log('СЛОМАЛОСЬ: ' + (err.stack ?? err));
  /** @type {Record<string, string>} */ const tails = {};
  for (const f of readdirSync(dir)) if (/\.log$/.test(f)) tails[f] = readFileSync(join(dir, f), 'utf8').slice(-6000);
  if (existsSync(dir)) await phone?.shot?.(`${dir}/crash.jpg`).catch(() => {});
  await reply(-1, { ok: false, why: String(err.message ?? err), tails }).catch((x) => console.log(x));
  for (const [f, t] of Object.entries(tails)) console.log(`===== ${f}\n${t}`);
  process.exitCode = 1;
} finally {
  await sweep(false).catch(() => {});
  await phone?.close?.().catch(() => {});
  setTimeout(() => process.exit(), 1000);
}
