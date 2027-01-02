// Рисует значки приложения из skins/base/emblem.svg (запуск: node tools/make-icons.js).
// Нужен только когда меняется эмблема или цвета значка.
import { launchClosed } from './closed-browser.js';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { APP_DIR } from './files.js';

const svg = readFileSync(join(APP_DIR, 'skins/base/emblem.svg'), 'utf8');
const mask = 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');

/** @type {[string, number, number][]} имя, размер, доля эмблемы */
const ICONS = [
  ['icon-192.png', 192, 0.62],
  ['icon-512.png', 512, 0.62],
  ['icon-maskable-512.png', 512, 0.5],
  ['apple-touch-icon.png', 180, 0.6],
];

const browser = await launchClosed();
const page = await browser.newPage();
for (const [name, size, share] of ICONS) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<!doctype html><style>
    html,body{margin:0;width:${size}px;height:${size}px}
    body{display:grid;place-items:center;
      background:radial-gradient(90% 70% at 50% 15%, #2b2636, #15131b 75%)}
    i{width:${Math.round(size * share)}px;height:${Math.round(size * share)}px;
      background:radial-gradient(circle at 50% 40%, #fff4dc, #f3d9a4 70%);
      -webkit-mask:url(${mask}) center/contain no-repeat;
      filter:drop-shadow(0 0 ${Math.round(size * 0.05)}px rgba(243,217,164,.35))}
  </style><i></i>`);
  await page.screenshot({ path: join(APP_DIR, 'icons', name) });
  console.log('icons/' + name);
}
await browser.close();
