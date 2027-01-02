// Сверка кадров «до и после» (engine/body/PERF.md): ускорение не меняет картинку.
//
//   npm run frames -- --ref=origin/main
//       снять одни и те же кадры у этой версии кода и у версии origin/main и сравнить
//       точку в точку (ту версию git кладёт во временную папку рядом, ветку не трогает)
//   npm run frames -- --out=tests/out/frames/a
//       только снять кадры этой версии
//   npm run frames -- --base=tests/out/frames/a --out=tests/out/frames/b
//       снять кадры этой версии и сравнить с уже снятыми
//
//   --kinds=blunt,acid   только эти виды          --dpr=3   чёткость экрана
//   --frames=3,9,18      на каких кадрах снимать   --quick   один сценарий вместо двух
//   --allow=2            какую разницу считать невидимой (уровней из 255 на канал), по умолчанию 0
//   --query=warm=1       добавить к адресу стенда (обеим версиям); warm=1 — с прогревом
//                        материалов и снимками карточек заранее, как на телефоне
//
// Кадр — это снимок сцены стенда целиком (вёрстка и холсты, как видит человек).
// Время двигает сам инструмент, случайность с зерном: один и тот же код даёт те же
// кадры точка в точку. Сценарии: удар по карточке (сила 3) и удар по панели между
// карточками (сила 5: волна идёт через все тела).
//
// Итог: таблица в консоли, для каждого отличающегося кадра — картинка
// «было | стало | разница (усилена)» в папке отчёта, и общий лист было/стало.
// Код возврата 1, если хоть один кадр отличается сильнее, чем --allow.
import { launchClosed } from './closed-browser.js';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startServer } from './static-server.js';
import { APP_DIR } from './files.js';
import { PHONES } from '../tests/helpers/phones.js';
import { PNG } from '../tests/helpers/png.js';

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, ...v] = a.replace(/^--/, '').split('=');
    return [k, v.length ? v.join('=') : '1'];
  }),
);
const dpr = Number(args.dpr ?? 3);
const allow = Number(args.allow ?? 0);
const phone = PHONES.find((p) => p.file === (args.phone ?? 'iphone-14')) ?? PHONES[0];
const FRAMES = (args.frames ?? '3,9,18,36,60,100,150,220').split(',').map(Number);
const REPO = join(APP_DIR, '..');

/** Сценарии: куда и с какой силой бить. */
const SCENES = [
  { id: 'card', power: 3, at: 'card' },
  { id: 'panel', power: 5, at: 'panel' },
].slice(0, args.quick ? 1 : 2);

const browser = await launchClosed();
let code = 0;
try {
  const outNew = args.out ?? 'tests/out/frames/new';
  /** @type {string|null} */
  let outBase = args.base ?? null;
  if (args.ref) {
    // та версия кода — во временной папке (git worktree), рабочая папка и ветка не тронуты
    const dir = mkdtempSync(join(tmpdir(), 'frames-ref-'));
    execFileSync('git', ['worktree', 'add', '--detach', dir, args.ref], { cwd: REPO, stdio: 'pipe' });
    try {
      outBase = 'tests/out/frames/base';
      console.log(`Снимаю кадры версии ${args.ref}…`);
      await capture(dir, outBase);
    } finally {
      execFileSync('git', ['worktree', 'remove', '--force', dir], { cwd: REPO, stdio: 'pipe' });
    }
  }
  console.log('Снимаю кадры этой версии…');
  await capture(REPO, outNew);
  if (outBase) code = await compare(outBase, outNew, args.report ?? 'tests/out/frames/report');
} finally {
  await browser.close();
}
process.exit(code);

/**
 * Снять кадры всех видов урона у версии кода из папки root (корень репозитория).
 * @param {string} root @param {string} dir куда класть PNG
 */
async function capture(root, dir) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const server = await startServer({ root });
  const context = await browser.newContext({ ...phone.options, deviceScaleFactor: dpr });
  try {
    const page = await context.newPage();
    page.on('pageerror', (e) => console.error('Ошибка страницы:', e.message));
    /** @type {string[]|null} */
    let order = null;
    for (const scene of SCENES) {
      for (let i = 0; !order || i < order.length; i++) {
        await page.goto(`${server.appUrl}stand/?clock=virtual&seed=${args.seed ?? 3}${args.query ? '&' + args.query : ''}`);
        await page.waitForFunction(() => document.documentElement.dataset.ready === '1' && !document.getElementById('boot'), null, { timeout: 60000 });
        order ??= /** @type {string[]} */ (await page.evaluate(() => /** @type {any} */ (window).__stand.DAMAGE_ORDER));
        const kind = order[i];
        if (args.kinds && !args.kinds.split(',').includes(kind)) continue;
        await page.evaluate(
          ({ kind, scene }) => {
            const S = /** @type {any} */ (window).__stand;
            S.setMode('dmg');
            const card = S.world.bodies.find((/** @type {any} */ b) => b.name === 'dex');
            const panel = S.world.bodies.find((/** @type {any} */ b) => b.name === 'panel');
            const str = S.world.bodies.find((/** @type {any} */ b) => b.name === 'str');
            // панель: щель между первой и второй карточкой (под ударом сама панель)
            const p =
              scene.at === 'card'
                ? { x: card.rect.x + card.rect.w * 0.55, y: card.rect.y + card.rect.h * 0.4 }
                : { x: (str.rect.x + str.rect.w + card.rect.x) / 2, y: panel.rect.y + (str.rect.y - panel.rect.y) / 2 + str.rect.h * 0.5 };
            S.strikeAt({ kind, x: p.x, y: p.y, power: scene.power });
          },
          { kind, scene },
        );
        let f = 0;
        for (const at of FRAMES) {
          const busy = await page.evaluate((n) => {
            const S = /** @type {any} */ (window).__stand;
            for (let k = 0; k < n; k++) S.clock.advance(1000 / 60);
            return S.world.awake || S.strikes.busy;
          }, at - f);
          f = at;
          writeFileSync(join(dir, `${scene.id}-${kind}-f${String(at).padStart(3, '0')}.png`), await page.locator('#scene').screenshot());
          if (!busy) break;
        }
      }
    }
  } finally {
    await context.close();
    await server.close();
  }
}

/**
 * Сравнить две папки кадров точка в точку.
 * @param {string} dirA было @param {string} dirB стало @param {string} out папка отчёта
 * @returns {Promise<number>} 0 — все кадры в пределах allow
 */
async function compare(dirA, dirB, out) {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const names = readdirSync(dirB).filter((n) => n.endsWith('.png')).sort();
  const page = await (await browser.newContext()).newPage();
  let exact = 0;
  let close = 0;
  /** @type {{name: string, max: number, over: number, any: number}[]} */
  const bad = [];
  /** @type {string[]} */
  const missing = [];
  for (const name of names) {
    if (!existsSync(join(dirA, name))) {
      missing.push(name);
      continue;
    }
    const bufA = readFileSync(join(dirA, name));
    const bufB = readFileSync(join(dirB, name));
    if (bufA.equals(bufB)) {
      exact++;
      continue;
    }
    const A = PNG.read(bufA);
    const B = PNG.read(bufB);
    if (A.w !== B.w || A.h !== B.h) {
      bad.push({ name, max: 255, over: A.w * A.h, any: A.w * A.h });
      continue;
    }
    let max = 0;
    let over = 0;
    let any = 0;
    let x0 = A.w;
    let y0 = A.h;
    let x1 = -1;
    let y1 = -1;
    for (let i = 0, p = 0; i < A.px.length; i += 4, p++) {
      const d = Math.max(Math.abs(A.px[i] - B.px[i]), Math.abs(A.px[i + 1] - B.px[i + 1]), Math.abs(A.px[i + 2] - B.px[i + 2]));
      if (!d) continue;
      any++;
      if (d > max) max = d;
      if (d > allow) {
        over++;
        const x = p % A.w;
        const y = (p / A.w) | 0;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    if (!any) {
      exact++;
      continue;
    }
    if (!over) {
      close++;
      continue;
    }
    bad.push({ name, max, over, any });
    // картинка для глаз: было | стало | разница, усиленная в 16 раз (вырезка вокруг отличий)
    const pad = 60;
    const box = { x: Math.max(0, x0 - pad), y: Math.max(0, y0 - pad), w: 0, h: 0 };
    box.w = Math.min(A.w, x1 + pad) - box.x;
    box.h = Math.min(A.h, y1 + pad) - box.y;
    const url = await page.evaluate(
      async ({ a, b, box }) => {
        const load = async (/** @type {string} */ s) => createImageBitmap(await (await fetch(s)).blob());
        const [ia, ib] = await Promise.all([load(a), load(b)]);
        const cv = document.createElement('canvas');
        cv.width = box.w * 3 + 16;
        cv.height = box.h;
        const ctx = /** @type {CanvasRenderingContext2D} */ (cv.getContext('2d'));
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.drawImage(ia, box.x, box.y, box.w, box.h, 0, 0, box.w, box.h);
        ctx.drawImage(ib, box.x, box.y, box.w, box.h, box.w + 8, 0, box.w, box.h);
        const da = ctx.getImageData(0, 0, box.w, box.h);
        const db = ctx.getImageData(box.w + 8, 0, box.w, box.h);
        const dd = ctx.createImageData(box.w, box.h);
        for (let i = 0; i < dd.data.length; i += 4) {
          for (let k = 0; k < 3; k++) dd.data[i + k] = Math.min(255, Math.abs(da.data[i + k] - db.data[i + k]) * 16);
          dd.data[i + 3] = 255;
        }
        ctx.putImageData(dd, box.w * 2 + 16, 0);
        return cv.toDataURL('image/png');
      },
      { a: 'data:image/png;base64,' + bufA.toString('base64'), b: 'data:image/png;base64,' + bufB.toString('base64'), box },
    );
    writeFileSync(join(out, `diff-${name}`), Buffer.from(url.split(',')[1], 'base64'));
  }
  await sheet(page, dirA, dirB, names, out);
  await page.context().close();
  const total = exact + close + bad.length;
  console.log(`\nКадров сравнено: ${total}. Точка в точку: ${exact}.` + (allow ? ` Разница не больше ${allow} из 255: ${close}.` : '') + ` Отличаются: ${bad.length}.`);
  for (const b of bad.sort((p, q) => q.over - p.over))
    console.log(`  ${b.name}: отличается точек ${b.over} (всего с любой разницей ${b.any}), самая большая разница ${b.max} из 255`);
  if (missing.length) console.log(`Нет пары у ${missing.length} кадров (эффект стал длиннее или короче): ${missing.slice(0, 6).join(', ')}${missing.length > 6 ? '…' : ''}`);
  console.log(`Отчёт: ${out}/ (sheet.png — общий лист было/стало${bad.length ? ', diff-*.png — где отличается' : ''})`);
  return bad.length || missing.length ? 1 : 0;
}

/**
 * Общий лист для глаз: по одному кадру на вид, слева было, справа стало.
 * @param {import('playwright').Page} page @param {string} dirA @param {string} dirB @param {string[]} names @param {string} out
 */
async function sheet(page, dirA, dirB, names, out) {
  // у каждого вида — кадр из середины снятых (эффект в разгаре), сценарий «карточка»
  /** @type {Map<string, string[]>} */
  const byKind = new Map();
  for (const n of names) {
    if (!n.startsWith('card-') || !existsSync(join(dirA, n))) continue;
    const kind = n.split('-')[1];
    byKind.set(kind, [...(byKind.get(kind) ?? []), n]);
  }
  const picks = [...byKind.values()].map((list) => list[Math.min(list.length - 1, 3)]);
  if (!picks.length) return;
  const pairs = picks.map((n) => ({
    name: n.replace(/^card-|\.png$/g, ''),
    a: 'data:image/png;base64,' + readFileSync(join(dirA, n)).toString('base64'),
    b: 'data:image/png;base64,' + readFileSync(join(dirB, n)).toString('base64'),
  }));
  const url = await page.evaluate(async (pairs) => {
    const load = async (/** @type {string} */ s) => createImageBitmap(await (await fetch(s)).blob());
    const first = await load(pairs[0].a);
    const k = 360 / first.width;
    const w = 360;
    const h = Math.round(first.height * k);
    const cols = 2;
    const rows = Math.ceil(pairs.length / cols);
    const cellW = w * 2 + 24;
    const cellH = h + 34;
    const cv = document.createElement('canvas');
    cv.width = cols * cellW;
    cv.height = rows * cellH;
    const ctx = /** @type {CanvasRenderingContext2D} */ (cv.getContext('2d'));
    ctx.fillStyle = '#0c0b10';
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.font = '600 16px system-ui, sans-serif';
    ctx.fillStyle = '#f4ecd8';
    for (let i = 0; i < pairs.length; i++) {
      const x = (i % cols) * cellW + 8;
      const y = Math.floor(i / cols) * cellH;
      ctx.fillText(`${pairs[i].name}: было`, x, y + 22);
      ctx.fillText('стало', x + w + 8, y + 22);
      ctx.drawImage(await load(pairs[i].a), x, y + 30, w, h);
      ctx.drawImage(await load(pairs[i].b), x + w + 8, y + 30, w, h);
    }
    return cv.toDataURL('image/png');
  }, pairs);
  writeFileSync(join(out, 'sheet.png'), Buffer.from(url.split(',')[1], 'base64'));
}
