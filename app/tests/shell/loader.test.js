// Экран загрузки (просьба Алексея 2026-12-02: на старом телефоне грузится долго, и пока
// сайт не загрузился целиком, человек не должен нажимать на экран).
//  — экран закрывает страницу с первого кадра и забирает все нажатия;
//  — полоса честная: двигается только вперёд, по килобайтам, которые правда пришли;
//  — исчезает, только когда код отработал и собрались эффекты WebGL;
//  — не загрузилось → написано, что сделать, и кнопка «Загрузить снова»;
//  — карта загрузки (loadmap.js) совпадает с тем, что страница правда скачивает.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { startServer } from '../helpers/server.js';
import { STAND_PAGES } from '../../tools/stand-pages.js';
import { launch, watchErrors, waitReady, OUT_DIR } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';

const APP = fileURLToPath(new URL('../../', import.meta.url));

/** @returns {Record<string, {new: [string, number][], legacy: [string, number][]}>} */
function loadmap() {
  const box = /** @type {any} */ ({});
  new Function('self', readFileSync(join(APP, 'engine/shell/loadmap.js'), 'utf8'))(box);
  return box.LOADMAP;
}

test('loader.js написан по-старому (его должен понять любой браузер)', () => {
  const src = readFileSync(join(APP, 'engine/shell/loader.js'), 'utf8');
  const sf = ts.createSourceFile('loader.js', src, ts.ScriptTarget.Latest, true);
  /** @type {string[]} */
  const found = [];
  /** @param {ts.Node} n */
  const visit = (n) => {
    const what =
      ts.isArrowFunction(n) ? '=>' :
      ts.isVariableDeclarationList(n) && n.flags & (ts.NodeFlags.Let | ts.NodeFlags.Const) ? 'let/const' :
      ts.isTemplateExpression(n) || n.kind === ts.SyntaxKind.NoSubstitutionTemplateLiteral ? 'шаблон `…`' :
      ts.isClassDeclaration(n) ? 'class' :
      ts.isSpreadElement(n) || ts.isSpreadAssignment(n) ? '...' :
      ts.isForOfStatement(n) ? 'for…of' :
      /** @type {any} */ (n).questionDotToken ? '?.' :
      ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken ? '??' :
      ts.isShorthandPropertyAssignment(n) || ts.isMethodDeclaration(n) ? 'короткая запись в { }' : '';
    if (what) found.push(`loader.js:${sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1} ${what}`);
    ts.forEachChild(n, visit);
  };
  visit(sf);
  assert.deepEqual(found, []);
});

test('страницы ставят экран загрузки первой строкой <body>', () => {
  for (const page of ['index.html', 'stand/index.html']) {
    const html = STAND_PAGES[page] ?? readFileSync(join(APP, page), 'utf8');
    assert.match(html, /<script src="[./]*engine\/shell\/loadmap\.js"><\/script>\s*<script src="[./]*engine\/shell\/loader\.js"><\/script>\s*(<!--[^>]*-->\s*)?<script src="[./]*engine\/shell\/start\.js"/, `${page}: карта и экран загрузки до start.js`);
    assert.match(html, /<body>\s*<script>window\.appLoading && appLoading\.mount\(\)<\/script>/, `${page}: экран не первой строкой <body>`);
  }
});

test('карта загрузки: у каждой страницы, все файлы есть, вес совпадает', () => {
  const map = loadmap();
  assert.ok(map['stand/stand.js'] && map['engine/shell/boot.js'], 'нет страницы в карте: выполни `npm run stamp`');
  for (const [main, m] of Object.entries(map)) {
    assert.equal(m.new.length, m.legacy.length, main);
    for (const [p, size] of [...m.new, ...m.legacy]) {
      assert.ok(existsSync(join(APP, p)), `${main}: нет файла ${p}`);
      assert.equal(readFileSync(join(APP, p)).length, size, `${main}: вес ${p} устарел: выполни \`npm run stamp\``);
    }
  }
});

// ---------- в браузере ----------

/** @type {import('playwright').Browser} */ let browser;
/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
before(async () => {
  browser = await launch();
  server = await startServer();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

const galaxy = () => PHONES.find((p) => p.file === 'galaxy-s8') ?? PHONES[0];

/**
 * Медленный старый телефон: плохая сеть и слабый процессор.
 * @param {import('playwright').BrowserContext} context @param {import('playwright').Page} page
 */
async function slowPhone(context, page) {
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1600 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
}

/** @param {import('playwright').Page} page */
const bootState = (page) =>
  page.evaluate(() => {
    const b = document.getElementById('boot');
    const btn = document.querySelector('[data-roll="20"]');
    const r = btn?.getBoundingClientRect();
    const top = r ? document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) : null;
    return {
      on: !!b && document.documentElement.dataset.loaded !== '1',
      value: b ? Number(b.getAttribute('aria-valuenow')) : 100,
      line: b?.querySelector('.boot-line')?.textContent ?? '',
      ready: document.documentElement.dataset.ready ?? null,
      covered: !!b && !!top && b.contains(top),
    };
  });

for (const code of ['new', 'legacy']) {
  test(`медленный телефон (${code === 'new' ? 'основной код' : 'запасная копия'}): экран закрывает стенд, полоса идёт вперёд, нажатия не проходят`, async () => {
    const context = await browser.newContext({ ...galaxy().options, deviceScaleFactor: 1, serviceWorkers: 'block' });
    const page = await context.newPage();
    const errors = watchErrors(page);
    await slowPhone(context, page);
    try {
      const go = page.goto(server.appUrl + 'stand/' + (code === 'legacy' ? '?legacy=1' : ''), { waitUntil: 'commit' });
      await go;
      await page.waitForSelector('#boot', { state: 'attached', timeout: 15000 });
      /** @type {number[]} */
      const values = [];
      let taps = 0;
      let late = false;
      let shot = false;
      for (let i = 0; i < 600; i++) {
        const st = await bootState(page);
        if (!st.on) break;
        values.push(st.value);
        assert.ok(st.covered, 'экран загрузки не закрывает кнопки');
        // пробуем нажать кубик, пока грузится: нажатие не должно пройти
        const btn = await page.locator('[data-roll="20"]').boundingBox();
        if (btn) {
          await page.mouse.click(btn.x + btn.width / 2, btn.y + btn.height / 2);
          // экран мог уйти как раз между проверкой и нажатием: такое нажатие честно проходит
          if (!(await bootState(page)).on) {
            late = true;
            break;
          }
          taps++;
        }
        if (!shot && st.value > 20) {
          await page.screenshot({ path: join(OUT_DIR, `loader-${code}.png`) });
          shot = true;
        }
        await page.waitForTimeout(100);
      }
      await waitReady(page);
      assert.equal(await page.getAttribute('html', 'data-loaded'), '1', 'экран загрузки не ушёл');
      await page.waitForSelector('#boot', { state: 'detached' });
      assert.equal(await page.getAttribute('html', 'data-code'), code);
      assert.ok(taps > 3, 'загрузка была слишком быстрой, нажатия не проверены');
      assert.ok(values.some((v) => v > 0 && v < 100), 'полоса не показывала промежуточных значений');
      for (let i = 1; i < values.length; i++) assert.ok(values[i] >= values[i - 1], `полоса пошла назад: ${values[i - 1]} → ${values[i]}`);
      if (!late) assert.equal(await page.evaluate(() => /** @type {any} */ (window).__stand.last), null, 'нажатие во время загрузки бросило кубик');
      // после загрузки нажатия проходят
      await page.click('[data-roll="20"]');
      assert.ok(await page.evaluate(() => !!(/** @type {any} */ (window).__stand.last)), 'после загрузки кубик не бросается');
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  });
}

test('приложение: экран загрузки уходит, когда экран показан', async () => {
  const context = await browser.newContext({ ...galaxy().options, serviceWorkers: 'block' });
  const page = await context.newPage();
  const errors = watchErrors(page);
  try {
    await page.goto(server.appUrl);
    await waitReady(page);
    await page.waitForSelector('#boot', { state: 'detached' });
    assert.equal(await page.getAttribute('html', 'data-loaded'), '1');
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
});

test('совсем нет сети для кода: написано, что сделать, и кнопка «Загрузить снова» работает', async () => {
  const context = await browser.newContext({ ...galaxy().options, serviceWorkers: 'block' });
  const page = await context.newPage();
  let broken = true;
  await page.route('**/engine/body/dice/tray.js', (r) => (broken ? r.abort('internetdisconnected') : r.continue()));
  try {
    await page.goto(server.appUrl + 'stand/');
    // start.js перезагрузит страницу один раз сам; не помогло — экран говорит, что сделать
    const again = page.locator('#boot .boot-again');
    await again.waitFor({ state: 'visible', timeout: 15000 });
    assert.match((await page.textContent('#boot .boot-line')) ?? '', /Проверьте интернет и нажмите «Загрузить снова»/);
    assert.equal(await page.getAttribute('html', 'data-loaded'), null, 'экран убран, хотя ничего не загрузилось');
    await page.screenshot({ path: join(OUT_DIR, 'loader-error.png') });
    broken = false;
    await again.click();
    await waitReady(page);
    await page.waitForSelector('#boot', { state: 'detached' });
  } finally {
    await context.close();
  }
});
