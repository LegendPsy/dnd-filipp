// Замер скорости эффектов (engine/body/PERF.md): что стоит кадр каждого вида урона.
//
//   npm run perf                          все 13 видов, экран айфона в чёткости 3
//   npm run perf -- --kinds=blunt,acid    только эти виды
//   npm run perf -- --dpr=1               быстро (программная видеокарта в 9 раз меньше точек)
//   npm run perf -- --out=tests/out/before.json      сохранить замер
//   npm run perf -- --base=tests/out/before.json     сравнить с сохранённым («было → стало»)
//
// Под строкой каждого вида — его самый тяжёлый кадр без ускорений движка и с
// ними (выключатели TUNE в engine/body/gl/layer.js): что даёт каждое на этой машине.
// Ещё ниже — начало удара: первый кадр первого удара, повторного и по новой карточке.
//
// Открывает стенд в браузере проверок, бьёт каждым видом по карточке и шагает
// кадрами (время двигает замер, зерно случайности одно и то же). Считает:
//   — закрашенные точки, вызовы рисования, вершины: числа точные, одинаковые на
//     любой машине; по ним и сравниваем «было → стало»;
//   — время: страница (сбор фигур и отправка) и кадр целиком с видеокартой. Здесь
//     видеокарта программная (процессор), поэтому миллисекунды — только для
//     сравнения между собой на одной машине. Настоящие — кнопка «Замер» на
//     стенде (?perf=1) на телефоне.
import { launchClosed } from './closed-browser.js';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { startServer } from './static-server.js';
import { PHONES } from '../tests/helpers/phones.js';

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v ?? '1'];
  }),
);
const dpr = Number(args.dpr ?? 3);
const phone = PHONES.find((p) => p.file === (args.phone ?? 'iphone-14')) ?? PHONES[0];
const out = args.out ?? 'tests/out/perf.json';
const base = args.base ? JSON.parse(readFileSync(args.base, 'utf8')) : null;

const server = await startServer();
const browser = await launchClosed();
try {
  const context = await browser.newContext({ ...phone.options, deviceScaleFactor: dpr });
  const page = await context.newPage();
  page.on('pageerror', (e) => console.error('Ошибка страницы:', e.message));
  /** Открыть стенд заново: у каждого вида та же случайность, что бы ни мерили до него. */
  const open = async () => {
    await page.goto(`${server.appUrl}stand/?clock=virtual&seed=${args.seed ?? 3}&perf=1`);
    await page.waitForFunction(() => /** @type {any} */ (window).__stand?.perf && !document.getElementById('boot'), null, { timeout: 60000 });
  };
  await open();
  const order = /** @type {string[]} */ (await page.evaluate(() => /** @type {any} */ (window).__stand.DAMAGE_ORDER));
  const kinds = args.kinds ? args.kinds.split(',') : order;
  const device = await page.evaluate(() => {
    const S = /** @type {any} */ (window).__stand;
    return S.perf.deviceInfo(S);
  });
  /** @type {Record<string, any>} */
  const rep = { v: 1, when: new Date().toISOString(), phone: phone.name, ...device, kinds: {} };
  console.log(`${phone.name}, чёткость ${dpr}, видеокарта: ${device.gpu}`);
  console.log(row(['вид', 'кадров', 'млн точек', 'вызовов', 'вершин', 'страница мс', 'тяжёлый кадр', 'заливок', 'самое дорогое']));
  for (const kind of kinds) {
    await open();
    const k = await page.evaluate(
      ({ kind, ms }) => {
        const S = /** @type {any} */ (window).__stand;
        return S.perf.profileKind(S, kind, { ms });
      },
      { kind, ms: Number(args.ms ?? 8) },
    );
    rep.kinds[kind] = k;
    const b = base?.kinds?.[kind];
    const top = k.heavy?.top[0];
    console.log(
      row([
        kind,
        String(k.frames),
        was(b?.mpx[1], k.mpx[1]),
        was(b?.calls[1], k.calls[1]),
        was(b?.verts[1], k.verts[1]),
        was(b?.js[0], k.js[0]),
        k.heavy ? was(b?.heavy?.ms, k.heavy.ms) : '-',
        k.heavy ? was(b?.heavy?.fills, k.heavy.fills) : '-',
        top ? `${top[0]} ${top[1]} мс` : '',
      ]),
    );
    // тот же тяжёлый кадр без ускорений движка и с ними (мс кадра; в скобках мс страницы).
    // Каждая ступень мерится дважды, туда и обратно: ± это половина расхождения двух замеров,
    // разнице между ступенями меньше него верить нельзя
    if (k.tune?.length) {
      const NAMES = /** @type {Record<string, string>} */ ({ off: 'без ускорений', scissor: 'ножницы', kids: 'и дети', split: 'и раздельно', all: 'все' });
      console.log(
        '        ' +
          k.tune
            .map((/** @type {any[]} */ t) => `${NAMES[t[0]] ?? t[0]} ${t[1]}${t[5] != null ? ` ±${r2(t[5] / 2)}` : ''} мс (${t[2]}), ${t[3]} млн`)
            .join(' → '),
      );
    }
    // начало удара, мс вместе с видеокартой: первый кадр (и самый долгий из следующих семи).
    // Первый раз — первый удар этого вида на свежей странице; повтор — всё уже готово;
    // новая карточка — снимки тел забыты (материалы готовы, снимок заново)
    if (k.start?.length) {
      const head = (/** @type {number[]|undefined} */ a) => (a?.length ? `${a[0]}${a.length > 1 ? ` (дальше до ${Math.max(...a.slice(1))})` : ''}` : '-');
      const was0 = b?.start?.[0] !== undefined ? ` (было ${b.start[0]})` : '';
      console.log(
        `        начало удара, мс: первый раз ${head(k.start)}${was0}, повтор ${head(k.again)}, новая карточка ${head(k.fresh)}` +
          (k.firsts !== undefined ? `; материал впервые в новом сочетании: ${k.firsts}` : ''),
      );
    }
  }
  const L = await page.evaluate(() => {
    const m = /** @type {any} */ (window).__stand.strikes.overlay.meter.last;
    return [m.w, m.h];
  });
  rep.canvas = L;
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(rep, null, 1));
  const sum = (/** @type {any} */ r, /** @type {(k: any) => number} */ f) => Object.values(r.kinds).reduce((s, k) => s + f(k), 0);
  const tot = (/** @type {any} */ r) => ({
    mpx: sum(r, (k) => k.mpx[1]),
    calls: sum(r, (k) => k.calls[1]),
    verts: sum(r, (k) => k.verts[1]),
    heavy: sum(r, (k) => k.heavy?.ms ?? 0),
  });
  const t = tot(rep);
  const same = base && kinds.every((k) => base.kinds?.[k]);
  const tb = same ? tot({ kinds: Object.fromEntries(kinds.map((k) => [k, base.kinds[k]])) }) : null;
  console.log(
    `Итого по пикам: закрашено ${was(tb?.mpx, r2(t.mpx))} млн точек, вызовов ${was(tb?.calls, t.calls)}, вершин ${was(tb?.verts, t.verts)}, тяжёлые кадры ${was(tb?.heavy, r2(t.heavy))} мс.`,
  );
  const tune = (/** @type {string} */ name) => sum(rep, (k) => k.tune?.find((/** @type {any[]} */ t) => t[0] === name)?.[1] ?? 0);
  if (tune('off')) console.log(`Тяжёлые кадры в этом же замере: без ускорений движка ${r2(tune('off'))} мс, со всеми ${r2(tune('all'))} мс.`);
  console.log(`Замер сохранён: ${out}`);
} finally {
  await browser.close();
  await server.close();
}

/** @param {number} v */
function r2(v) {
  return Number(v.toFixed(2));
}

/** «было → стало (−40%)», если есть с чем сравнить. @param {number|undefined} a @param {number} b */
function was(a, b) {
  if (a === undefined || a === null) return String(b);
  if (a === b) return String(b);
  const d = a ? Math.round(((b - a) / a) * 100) : 0;
  return `${r2(a)} → ${b} (${d > 0 ? '+' : ''}${d}%)`;
}

/** @param {string[]} cells */
function row(cells) {
  const W = [7, 6, 22, 20, 24, 22, 26, 20, 0];
  return cells.map((c, i) => (W[i] ? c.padEnd(W[i]) : c)).join(' ');
}
