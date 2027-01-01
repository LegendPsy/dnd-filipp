// Маленький сервер для проверок и для просмотра на компьютере.
// Раздаёт корень репозитория по адресу /dnd-filipp/…, как GitHub Pages.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, normalize, extname } from 'node:path';
import { APP_DIR } from './files.js';
import { STAND_PAGES } from './stand-pages.js';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.txt': 'text/plain; charset=utf-8',
};

/**
 * @param {{ root?: string, port?: number, base?: string, hide?: string }} [opts]
 *   root: папка, которая отдаётся как /dnd-filipp/ (по умолчанию корень репозитория)
 *   hide: имя сервера, которого в раздаваемом коде быть не должно (виртуальные телефоны: настоящий сервер героев)
 * @returns {Promise<{ url: string, appUrl: string, close: () => Promise<void>, port: number }>}
 */
export async function startServer(opts = {}) {
  const root = opts.root ?? join(APP_DIR, '..');
  const base = opts.base ?? '/dnd-filipp/';
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? '/', 'http://x');
      let path = decodeURIComponent(url.pathname);
      if (!path.startsWith(base)) {
        res.writeHead(302, { location: base });
        return res.end();
      }
      path = normalize(path.slice(base.length)).replace(/^([/\\])+/, '');
      if (path.startsWith('..')) throw Object.assign(new Error('выход за корень'), { code: 'ENOENT' });
      let file = join(root, path);
      let st = await stat(file).catch(() => null);
      if (st && st.isDirectory()) {
        if (!url.pathname.endsWith('/')) {
          res.writeHead(301, { location: url.pathname + '/' + url.search });
          return res.end();
        }
        file = join(file, 'index.html');
        st = await stat(file).catch(() => null);
      }
      // страницы стендов есть только здесь, на сайте их нет (tools/stand-pages.js); файл на диске главнее
      const standPage = !st && file.startsWith(join(root, 'app') + '/') ? STAND_PAGES[file.slice(join(root, 'app').length + 1).split('\\').join('/')] : undefined;
      if (standPage != null) {
        res.writeHead(200, { 'content-type': TYPES['.html'], 'cache-control': 'max-age=600' });
        return res.end(standPage);
      }
      if (!st) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
        return res.end('404');
      }
      let body = await readFile(file);
      if (opts.hide && /\.(m?js|html)$/.test(file) && body.includes(opts.hide)) body = Buffer.from(body.toString('utf8').split(opts.hide).join('127.0.0.1:9'));
      res.writeHead(200, {
        'content-type': TYPES[/** @type {keyof typeof TYPES} */ (extname(file))] ?? 'application/octet-stream',
        'cache-control': 'max-age=600', // как у GitHub Pages
      });
      res.end(body);
    } catch {
      res.writeHead(500);
      res.end();
    }
  });
  await new Promise((resolve) => server.listen(opts.port ?? 0, '127.0.0.1', () => resolve(undefined)));
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  const url = `http://127.0.0.1:${port}${base}`;
  return {
    url,
    appUrl: url + 'app/',
    port,
    close: () => new Promise((resolve) => server.close(() => resolve())),
  };
}
