// Герой не теряется (тестирование 2026-12-27, находки СД-1, СД-2, СД-3, СД-5): тяжёлые портреты с айфона, место на телефоне
// кончилось, крестик и возврат удалённого, ссылка на героя предлагается сама. Сервер в проверке отключён или подделан.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startServer } from '../helpers/server.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { walkLevel } from '../helpers/level.js';
import { PIC_MAX } from '../../engine/ui/portrait.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;

before(async () => {
  server = await startServer();
  browser = await launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** Зернистая фотография: хуже всего сжимается. */
function photo() {
  const w = 600, h = 600, b = Buffer.alloc(54 + w * h * 3);
  b.write('BM');
  b.writeUInt32LE(b.length, 2); b.writeUInt32LE(54, 10); b.writeUInt32LE(40, 14);
  b.writeInt32LE(w, 18); b.writeInt32LE(h, 22); b.writeUInt16LE(1, 26); b.writeUInt16LE(24, 28);
  let x = 7;
  for (let i = 54; i < b.length; i++) { x = (x * 1103515245 + 12345) & 0x7fffffff; b[i] = x >> 16; }
  return { name: 'photo.bmp', mimeType: 'image/bmp', buffer: b };
}

/** Телефон, который, как айфон, вместо webp молча отдаёт png. Запросы к серверу героев собираются и обрываются. */
async function iphone() {
  const ctx = await browser.newContext(PHONES[1].options);
  /** @type {string[]} */ const asked = [];
  await ctx.route(/supabase\.co/, (r) => { asked.push(r.request().url().split('/rpc/')[1] || ''); return r.abort(); });
  await ctx.routeWebSocket(/supabase\.co/, (ws) => { ws.close().catch(() => {}); });
  await ctx.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.toDataURL;
    HTMLCanvasElement.prototype.toDataURL = function (type, q) { return real.call(this, type === 'image/webp' ? 'image/png' : type, q); };
    // «Поделиться» в проверке нет: ссылка копируется
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (/** @type {string} */ t) => { /** @type {any} */ (window).__copied = t; } }, configurable: true });
  });
  const page = await ctx.newPage(), errors = watchErrors(page);
  return { ctx, page, asked, errors: () => errors.filter((e) => !/supabase|Failed to load resource|ERR_FAILED/.test(e)) };
}

/** Пройти создание с портретом до «Создать героя». @param {import('playwright').Page} page @param {string} name @param {number} [lvl] с какого уровня */
async function create(page, name, lvl = 1) {
  await page.goto(server.appUrl + '?make=1');
  await waitReady(page);
  for (let k = 0; k < 40; k++) {
    const kind = await page.evaluate(() => /** @type {HTMLElement | null} */ (document.querySelector('.mk-body'))?.dataset.kind);
    if (kind === 'done') break;
    if (kind === 'text') await page.locator('.mk-input').fill(name);
    else if (kind === 'level') await page.locator(`.mk-lv[data-lvl="${lvl}"]`).click();
    else if (kind === 'portrait') {
      await page.locator('input[type=file]').setInputFiles(photo());
      await page.waitForFunction(() => /** @type {HTMLElement} */ (document.querySelector('.mk-portrait')).style.backgroundImage);
    } else if (await page.locator('.mk-next').isDisabled()) await page.locator('.mk-opt:not(.is-off):not(.is-on)').first().click();
    await page.locator('.mk-next').click();
  }
}

/** Записи героев на телефоне. @param {import('playwright').Page} page */
const heroes = (page) => page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('app-hero:')).map((k) => JSON.parse(localStorage.getItem(k) || '')));

/** Занять всю память сайта. @param {import('playwright').Page} page */
const fill = (page) => page.evaluate(() => {
  let s = localStorage.getItem('чужое') || '';
  for (let n = 1 << 21; n >= 1;) try { localStorage.setItem('чужое', s + 'x'.repeat(n)); s += 'x'.repeat(n); } catch { n >>= 1; }
});

test('айфон, портрет-фотография: два героя подряд записаны, портрет лёгкий, после создания предложена ссылка', async () => {
  const { ctx, page, errors } = await iphone();
  await create(page, 'Первый');
  await page.locator('.mk-next').click();
  await page.locator('.ask-open').waitFor();
  await page.screenshot({ path: join(OUT_DIR, 'safe-made.png') });
  const id = new URL(page.url()).searchParams.get('h') || '';
  assert.match(id, /^[0-9a-f]{32}$/, 'страницу перезагрузят: откроется уже герой');
  await page.locator('.set-share').click();
  assert.equal(await page.locator('.set-share').textContent(), 'Ссылка скопирована');
  assert.match(await page.evaluate(() => /** @type {any} */ (window).__copied), new RegExp('\\?h=' + id + '$'));
  await page.locator('.ask-open').click();
  await page.locator('.who-name').waitFor();
  const [one] = await heroes(page);
  assert.match(one.hero.who.portrait, /^data:image\/jpeg/);
  assert.ok(one.hero.who.portrait.length <= PIC_MAX, `портрет ${one.hero.who.portrait.length}`);

  await create(page, 'Второй');
  await page.locator('.mk-next').click();
  await page.locator('.ask-open').click();
  await page.locator('.who-name').waitFor();
  assert.deepEqual((await heroes(page)).map((r) => r.hero.who.name).sort(), ['Второй', 'Первый']);
  assert.equal(await page.evaluate(() => localStorage.getItem('app-create-draft')), null);
  assert.deepEqual(errors(), []);
  await ctx.close();
});

test('места на телефоне нет совсем: герой не записан, об этом сказано, черновик цел, на сервер ничего не ушло', async () => {
  const { ctx, page, asked, errors } = await iphone();
  await create(page, 'Лишний');
  await fill(page);
  await page.locator('.mk-next').click();
  assert.match(await page.locator('.mk-todo').textContent() || '', /кончилось место, герой не записан\. Ваши ответы целы/);
  await page.screenshot({ path: join(OUT_DIR, 'safe-full.png') });
  assert.equal((await heroes(page)).length, 0);
  assert.deepEqual(asked, []);
  await page.goto(server.appUrl);
  await waitReady(page);
  assert.equal(await page.locator('.home-go').textContent(), 'Продолжить создание героя');
  // место освободили: тот же герой записывается
  await page.evaluate(() => localStorage.removeItem('чужое'));
  await page.locator('.home-go').click();
  await page.waitForURL(/make=1/);
  await waitReady(page);
  await page.locator('.mk-next').click();
  await page.locator('.ask-open').waitFor();
  assert.equal((await heroes(page))[0].hero.who.name, 'Лишний');
  assert.deepEqual(errors(), []);
  await ctx.close();
});

test('начинают с 3 уровня: записан один герой, сразу 3 уровня и с портретом; без места всё взятое цело', async () => {
  const { ctx, page, errors } = await iphone();
  await create(page, 'Опытный', 3);
  assert.equal(await page.locator('.mk-next').textContent(), 'Дальше: 2 уровень');
  await page.locator('.mk-next').click();
  for (const lvl of [2, 3]) {
    await page.locator(`.lv[aria-label="${lvl} уровень"]`).waitFor();
    await page.waitForFunction(() => !document.querySelector('.lv-layer.is-taking'));
    assert.equal((await walkLevel(page, { keep: true })).no, '');
    assert.equal((await heroes(page)).length, 0, 'пока уровни не взяты, героя в списке нет');
    if (lvl === 3) await fill(page);
    await page.locator('.lv-go').click();
  }
  // места нет: сказано об этом, уровни не пропали
  await page.locator('.mk-todo').filter({ hasText: 'кончилось место, герой не записан' }).waitFor();
  assert.equal((await heroes(page)).length, 0);
  await page.evaluate(() => localStorage.removeItem('чужое'));
  await page.locator('.mk-next').click();
  await page.locator('.lv[aria-label="3 уровень"]').waitFor();
  assert.match(await page.locator('.lv-go').innerText(), /^Взять 3 уровень/, 'ответы на месте');
  await page.locator('.lv-go').click();
  await page.locator('.ask-open').waitFor();
  assert.match(await page.locator('body').innerText(), /Герой 3 уровня готов и записан/);
  await page.locator('.ask-open').click();
  await page.locator('.who-name').waitFor();
  const all = await heroes(page);
  assert.equal(all.length, 1);
  assert.equal(all[0].hero.build.lv.length, 3);
  assert.match(all[0].hero.who.portrait, /^data:image/);
  assert.match(await page.locator('.who-lvl').first().innerText(), /3\s*уровень/);
  assert.deepEqual(errors(), []);
  await ctx.close();
});

test('ссылка: вопрос «Играете или смотрите» предлагает её, пока не забрали; тяжёлый портрет прежней версии ужимается сам', async () => {
  const { ctx, page, errors } = await iphone();
  await create(page, 'Старый');
  await page.locator('.mk-next').click();
  await page.locator('.ask-open').click();
  await page.locator('.who-name').waitFor();
  // герой прежней версии: портрет, который сервер не берёт, ссылку не забирали, играли давно
  await page.evaluate(() => {
    const k = Object.keys(localStorage).find((x) => x.startsWith('app-hero:')) || '', rec = JSON.parse(localStorage.getItem(k) || '');
    const cv = document.createElement('canvas'), g = /** @type {CanvasRenderingContext2D} */ (cv.getContext('2d'));
    cv.width = cv.height = 384;
    const d = g.createImageData(384, 384);
    for (let i = 0; i < d.data.length; i++) d.data[i] = i % 4 === 3 ? 255 : Math.random() * 256;
    g.putImageData(d, 0, 0);
    rec.hero.who.portrait = cv.toDataURL('image/png');
    localStorage.setItem(k, JSON.stringify(rec));
    for (const x of Object.keys(localStorage)) if (x.startsWith('app-play:')) localStorage.removeItem(x);
    sessionStorage.clear();
  });
  assert.ok((await heroes(page))[0].hero.who.portrait.length > 400_000);
  await page.reload();
  await waitReady(page);
  await page.locator('.ask-go').waitFor();
  await page.screenshot({ path: join(OUT_DIR, 'safe-ask.png') });
  assert.ok((await heroes(page))[0].hero.who.portrait.length <= PIC_MAX);
  await page.locator('.set-share').click();
  await page.reload();
  await waitReady(page);
  await page.locator('.ask-go').waitFor();
  assert.equal(await page.locator('.set-share').count(), 0, 'забрали: больше не предлагаем');
  assert.deepEqual(errors(), []);
  await ctx.close();
});

/** Сервер героев понарошку, как app_hero_*: on — есть ли сеть. @param {import('playwright').BrowserContext} ctx */
async function heroServer(ctx) {
  /** @type {Map<string, {rev: number, data: any, gone?: boolean}>} */ const rows = new Map();
  const st = { on: true, rows, asked: /** @type {string[]} */ ([]) };
  /** @type {Record<string, (b: any) => any>} */
  const fns = {
    app_hero_save: ({ p_id, p_data, p_pic }) => {
      if (p_pic) return { no: 'pic' };
      const rev = (rows.get(p_id)?.rev || 0) + 1;
      rows.set(p_id, { rev, data: p_data });
      return { rev, conflict: false };
    },
    app_hero_load: ({ p_id }) => { const r = rows.get(p_id); return r && !r.gone ? { rev: r.rev, data: r.data } : null; },
    app_hero_delete: ({ p_id }) => { const r = rows.get(p_id); if (!r || r.gone) return false; r.gone = true; return true; },
    app_hero_back: ({ p_id }) => { const r = rows.get(p_id); if (!r) return null; r.gone = false; return { rev: r.rev, data: r.data }; },
  };
  await ctx.route(/supabase\.co/, (r) => {
    const fn = r.request().url().split('/rpc/')[1] || '';
    st.asked.push(fn);
    if (!st.on || !fns[fn]) return r.abort();
    return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: JSON.stringify(fns[fn](r.request().postDataJSON())) });
  });
  return st;
}

test('удалить героя: уходит и с сервера, 30 дней возвращается кнопкой; без связи удаление ждёт её', async () => {
  const { ctx, page, errors } = await iphone();
  const srv = await heroServer(ctx);
  await page.goto(server.appUrl + '?sample=sorc5');
  await page.waitForURL(/\?h=/);
  await page.locator('.ask, .who-name').first().waitFor();
  const id = new URL(page.url()).searchParams.get('h') || '';
  await page.evaluate(() => localStorage.removeItem('app-sample:sorc5')); // обычный свой герой
  const shelf = async () => { await page.goto(server.appUrl); await waitReady(page); await page.locator('.home-ready').click(); };
  const cross = async () => {
    await page.locator('.home-row:not(.is-test) .home-del').click();
    const words = await page.locator('.app-notice').innerText();
    await page.waitForTimeout(400);
    await page.screenshot({ path: join(OUT_DIR, 'safe-del.png') });
    await page.locator('.app-notice .ask-yes').click();
    await page.locator('.home-row:not(.is-test) .home-hero').waitFor({ state: 'detached' });
    return words;
  };
  await shelf();
  assert.equal(await page.locator('.home-gone').isVisible(), false, 'удалённых нет: раздела нет');
  assert.match(await cross(), /Он удалится и с сервера\. 30 дней его можно вернуть/);
  await page.waitForFunction((x) => JSON.parse(localStorage.getItem('app-gone') || '[]').some((/** @type {any} */ y) => y.id === x && y.sent), id);
  assert.equal(srv.rows.get(id)?.gone, true);
  assert.match(await page.locator('.home-gone').innerText(), /Удалённые[^]*Тестовый чародей[^]*5 уровень · Чародей[^]*Можно вернуть ещё 30 дней\.\s*Вернуть/i);
  await page.locator('.home-gone').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(OUT_DIR, 'safe-gone.png') });
  // открыли его ссылку: сказано, где вернуть, поле кода не нужно
  await page.goto(server.appUrl + '?h=' + id);
  await waitReady(page);
  assert.match(await page.locator('.home-note').innerText(), /Этого героя вы удалили\. Вернуть его можно/);
  await page.locator('.home-back').click();
  await page.locator('.home-row:not(.is-test) .home-hero').waitFor();
  assert.equal(srv.rows.get(id)?.gone, false);
  assert.equal(await page.locator('.home-gone').isVisible(), false);
  // без связи
  srv.on = false;
  await shelf();
  await cross();
  await page.locator('.home-gone', { hasText: 'С сервера удалится, когда появится интернет' }).waitFor({ timeout: 10_000 });
  assert.equal(srv.rows.get(id)?.gone, false);
  srv.on = true;
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await page.locator('.home-gone', { hasNotText: 'когда появится интернет' }).waitFor();
  assert.equal(srv.rows.get(id)?.gone, true);
  // вернуть без связи нельзя: сказано, что сделать, строка на месте
  srv.on = false;
  await page.locator('.home-back').click();
  await page.locator('.home-gone', { hasText: 'Нет связи с сервером' }).waitFor({ timeout: 10_000 });
  assert.equal(await page.locator('.home-back').isEnabled(), true);
  assert.deepEqual(errors(), []);
  await ctx.close();
});

test('крестик у чужого героя, которого только смотрели: уходит с этого устройства, сервер не просим удалять; вернуть можно', async () => {
  const { ctx, page, errors } = await iphone();
  const srv = await heroServer(ctx);
  await page.goto(server.appUrl + '?sample=sorc5');
  await page.waitForURL(/\?h=/);
  await waitReady(page);
  await page.evaluate(() => {
    const k = Object.keys(localStorage).find((x) => x.startsWith('app-hero:')) || '', { own, ...rec } = JSON.parse(localStorage.getItem(k) || '');
    localStorage.setItem(k, JSON.stringify({ ...rec, rev: 1, dirty: false }));
    for (const x of Object.keys(localStorage)) if (/^app-(sample|play):/.test(x)) localStorage.removeItem(x);
  });
  await page.goto(server.appUrl);
  await waitReady(page);
  await page.locator('.home-ready').click();
  await page.locator('.home-row:not(.is-test) .home-del').click();
  assert.match(await page.locator('.app-notice').innerText(), /только с этого устройства, на сервере останется[^]*([0-9a-f]{4} ){7}[0-9a-f]{4}/);
  await page.locator('.app-notice .ask-yes').click();
  await page.locator('.home-row:not(.is-test) .home-hero').waitFor({ state: 'detached' });
  assert.equal((await heroes(page)).length, 0);
  await page.locator('.home-back').click();
  await page.locator('.home-row:not(.is-test) .home-hero').waitFor();
  assert.ok(!srv.asked.includes('app_hero_delete'), srv.asked.join());
  assert.deepEqual(errors(), []);
  await ctx.close();
});

test('лист: место кончилось посреди игры, об этом сказано один раз запиской, а не только в «Настройках»', async () => {
  const { ctx, page, errors } = await iphone();
  await page.goto(server.appUrl + '?sample=sorc5');
  await page.waitForURL(/\?h=/);
  await page.locator('.who-name').waitFor();
  // хранилище больше ничего не принимает
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('QuotaExceededError'); }; });
  await page.locator('.hero-top .insp-star, .insp-star').first().click();
  await page.getByRole('button', { name: 'Мастер дал вдохновение' }).click();
  await page.locator('.refuse-note').waitFor({ timeout: 5000 });
  assert.match(await page.locator('.refuse-note').innerText(), /кончилось место/);
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(OUT_DIR, 'safe-note.png') });
  assert.deepEqual(errors(), []);
  await ctx.close();
});
