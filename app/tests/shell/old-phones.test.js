// Старые телефоны (жалоба Алексея 2026-12-02: на старом Android стенд не открылся,
// внизу «Ошибка: не загрузился stand.js», кубики и эффекты молчали).
// Причина: старый браузер не понимает новые записи языка (`a?.b`, `a ?? b`, `a ??= b`),
// и одна такая запись в любом файле рушит всю страницу.
//  — engine/shell/start.js сам решает на телефоне: новый код или запасная копия legacy/;
//  — запасная копия написана старыми записями (проверяем каждый файл разбором);
//  — недостающие функции (Array.at, structuredClone…) start.js дописывает сам: проверяем
//    стенд и приложение в браузере, где этих функций нарочно нет;
//  — если файл не скачался (плохая сеть), страница сама перезагружается один раз.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { startServer } from '../helpers/server.js';
import { STAND_PAGES } from '../../tools/stand-pages.js';
import { launch, watchErrors, waitReady } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { legacyOnDisk } from '../../tools/legacy.js';

const APP = fileURLToPath(new URL('../../', import.meta.url));
const K = ts.SyntaxKind;

/**
 * Записи языка новее ES2018 (Chrome 64), которых не должно быть в запасной копии.
 * @param {string} src
 * @param {string} name
 * @returns {string[]}
 */
function tooNew(src, name) {
  /** @type {string[]} */
  const found = [];
  const sf = ts.createSourceFile(name, src, ts.ScriptTarget.Latest, true);
  /** @param {ts.Node} n @param {string} what */
  const bad = (n, what) => {
    const { line } = sf.getLineAndCharacterOfPosition(n.getStart(sf));
    found.push(`${name}:${line + 1} ${what}`);
  };
  /** @param {ts.Node} n */
  const visit = (n) => {
    if (/** @type {any} */ (n).questionDotToken) bad(n, '?.');
    if (ts.isBinaryExpression(n)) {
      const o = n.operatorToken.kind;
      if (o === K.QuestionQuestionToken) bad(n, '??');
      if (o === K.QuestionQuestionEqualsToken || o === K.BarBarEqualsToken || o === K.AmpersandAmpersandEqualsToken) bad(n, n.operatorToken.getText(sf));
    }
    if (n.kind === K.PropertyDeclaration) bad(n, 'поле класса');
    if (n.kind === K.PrivateIdentifier) bad(n, '#приватное');
    if (n.kind === K.ClassStaticBlockDeclaration) bad(n, 'static { }');
    if (ts.isCatchClause(n) && !n.variableDeclaration) bad(n, 'catch без (e)');
    if (ts.isNumericLiteral(n) && n.getText(sf).includes('_')) bad(n, 'число с _');
    if (ts.isBigIntLiteral(n)) bad(n, 'BigInt');
    if (n.kind === K.AwaitExpression && !ts.findAncestor(n, ts.isFunctionLike)) bad(n, 'await вне функции');
    if (n.kind === K.RegularExpressionLiteral) {
      const t = n.getText(sf);
      if (/[dv]/.test(t.slice(t.lastIndexOf('/') + 1))) bad(n, 'флаг регулярки d/v');
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return found;
}

/**
 * Записи новее ES5: start.js должен понять любой браузер, даже без модулей.
 * @param {string} src
 */
function notEs5(src) {
  /** @type {string[]} */
  const found = [];
  const sf = ts.createSourceFile('start.js', src, ts.ScriptTarget.Latest, true);
  /** @param {ts.Node} n */
  const visit = (n) => {
    const what =
      ts.isArrowFunction(n) ? '=>' :
      ts.isVariableDeclarationList(n) && n.flags & (ts.NodeFlags.Let | ts.NodeFlags.Const) ? 'let/const' :
      ts.isTemplateExpression(n) || n.kind === K.NoSubstitutionTemplateLiteral ? 'шаблон `…`' :
      ts.isClassDeclaration(n) || ts.isClassExpression(n) ? 'class' :
      ts.isSpreadElement(n) || ts.isSpreadAssignment(n) ? '...' :
      ts.isObjectBindingPattern(n) || ts.isArrayBindingPattern(n) ? 'разбор { } / [ ]' :
      ts.isForOfStatement(n) ? 'for…of' :
      n.kind === K.AsyncKeyword || n.kind === K.AwaitExpression ? 'async/await' :
      ts.isFunctionLike(n) && n.parameters.some((p) => p.initializer) ? 'параметр по умолчанию' :
      ts.isShorthandPropertyAssignment(n) || ts.isMethodDeclaration(n) ? 'короткая запись в { }' : '';
    if (what) found.push(`start.js:${sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1} ${what}`);
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return [...found, ...tooNew(src, 'start.js')];
}

test('запасная копия для старых телефонов: есть у каждого модуля и без новых записей языка', () => {
  const files = legacyOnDisk();
  assert.ok(files.includes('legacy/stand/stand.js'), 'нет legacy/stand/stand.js: выполни `npm run stamp`');
  assert.ok(files.includes('legacy/engine/shell/boot.js'), 'нет legacy/engine/shell/boot.js: выполни `npm run stamp`');
  const found = files.flatMap((p) => tooNew(readFileSync(join(APP, p), 'utf8'), p));
  assert.deepEqual(found, [], 'в запасной копии записи, которых не понимает старый телефон');
});

test('start.js написан по-старому (его должен понять любой браузер)', () => {
  assert.deepEqual(notEs5(readFileSync(join(APP, 'engine/shell/start.js'), 'utf8')), []);
});

test('страницы приложения грузят код только через start.js', () => {
  for (const page of ['index.html', 'stand/index.html']) {
    const html = STAND_PAGES[page] ?? readFileSync(join(APP, page), 'utf8');
    assert.doesNotMatch(html, /<script[^>]+type="module"/, `${page}: модуль подключён напрямую, старый телефон его не поймёт`);
    assert.match(html, /<script src="[./]*engine\/shell\/start\.js" data-main="[^"]+"><\/script>/, `${page}: нет start.js`);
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
 * Убирает из браузера то, чего нет в старом Chrome (до 2021–2022 годов):
 * start.js должен дописать это сам.
 */
function oldRuntime() {
  const W = /** @type {any} */ (window);
  const drop = (/** @type {any} */ o, /** @type {string[]} */ names) => names.forEach((n) => delete o[n]);
  drop(Array.prototype, ['at', 'flat', 'flatMap', 'findLast', 'findLastIndex', 'toSorted', 'toReversed', 'toSpliced', 'with']);
  drop(String.prototype, ['at', 'replaceAll', 'matchAll']);
  drop(Object.getPrototypeOf(Int8Array.prototype), ['at', 'findLast', 'findLastIndex']);
  drop(Object, ['fromEntries', 'hasOwn']);
  drop(Promise, ['allSettled', 'any']);
  drop(Element.prototype, ['replaceChildren']);
  drop(W, ['structuredClone', 'queueMicrotask']);
}

/**
 * Старый браузер: не понимает `??=` и прочие новые записи.
 * start.js проверяет это через new Function — здесь она «не понимает» так же.
 */
function oldSyntax() {
  const F = Function;
  const Old = /** @type {any} */ (function (/** @type {any[]} */ ...a) {
    if (/\?\?=|\?\.|\?\?/.test(String(a[a.length - 1]))) throw new SyntaxError("Unexpected token '?'");
    return F(...a);
  });
  Old.prototype = F.prototype;
  /** @type {any} */ (window).Function = Old;
}

test('старый телефон: стенд сам берёт запасную копию, кубик летит, все виды урона отрабатывают', async () => {
  // чёткость 1: здесь важно, что весь код отработал без ошибок, а не красота (так в 9 раз быстрее)
  const context = await browser.newContext({ ...galaxy().options, deviceScaleFactor: 1 });
  await context.addInitScript(oldRuntime);
  await context.addInitScript(oldSyntax);
  const page = await context.newPage();
  const errors = watchErrors(page);
  try {
    await page.goto(server.appUrl + 'stand/?clock=virtual&seed=3');
    await waitReady(page);
    assert.equal(await page.getAttribute('html', 'data-code'), 'legacy', 'старый браузер, а грузится новый код');
    assert.equal(await page.evaluate(() => typeof (/** @type {any} */ (window).structuredClone)), 'function');

    // кубик
    await page.click('[data-roll="20"]');
    for (let i = 0; i < 80; i++) {
      await page.evaluate(() => /** @type {any} */ (window).__stand.clock.advance(100));
      if (await page.evaluate(() => { const s = /** @type {any} */ (window).__stand; return !!s.last && s.last.dice.every((/** @type {any} */ d) => d.state === 'rest'); })) break;
    }
    const v = await page.evaluate(() => /** @type {any} */ (window).__stand.last.dice.map((/** @type {any} */ d) => d.state));
    assert.deepEqual(v, ['rest'], 'кубик не лёг');

    // все виды урона по карточке, до тишины
    await page.evaluate(() => /** @type {any} */ (window).__stand.setMode('dmg'));
    const kinds = await page.evaluate(() => [.../** @type {any} */ (window).__stand.DAMAGE_ORDER]);
    // время двигаем внутри страницы, пока всё не стихнет; после каждого шага отдаём кадр
    // браузеру, иначе видеокарта копит тысячи кадров и следующая проверка ждёт её минуты
    const left = await page.evaluate(async (kinds) => {
      const s = /** @type {any} */ (window).__stand;
      const b = s.world.bodies.find((/** @type {any} */ x) => x.name === 'dex');
      /** @type {string[]} */
      const out = [];
      for (const kind of kinds) {
        s.strikeAt({ kind, x: b.rect.x + b.rect.w * 0.55, y: b.rect.y + b.rect.h * 0.4, power: 3 });
        let quiet = false;
        for (let t = 0; t < 6000 && !quiet; t += 100) {
          s.clock.advance(100);
          await new Promise((r) => requestAnimationFrame(r));
          quiet = !s.world.awake && !s.strikes.busy;
        }
        if (!quiet) out.push(kind);
      }
      return out;
    }, kinds);
    assert.deepEqual(left, [], 'эти эффекты не закончились');
    assert.match((await page.textContent('#status')) ?? '', /^(?!Ошибка)/, 'в строке внизу ошибка');
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
});

test('старый телефон: приложение открывается из запасной копии', async () => {
  const context = await browser.newContext({ ...galaxy().options, serviceWorkers: 'block' });
  await context.addInitScript(oldRuntime);
  const page = await context.newPage();
  const errors = watchErrors(page);
  try {
    await page.goto(server.appUrl + '?legacy=1');
    await waitReady(page);
    assert.equal(await page.getAttribute('html', 'data-code'), 'legacy');
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
});

test('новый телефон грузит основной код, а не запасной', async () => {
  const context = await browser.newContext({ ...galaxy().options, serviceWorkers: 'block' });
  const page = await context.newPage();
  /** @type {string[]} */
  const legacy = [];
  page.on('request', (r) => { if (r.url().includes('/legacy/')) legacy.push(r.url()); });
  try {
    await page.goto(server.appUrl + 'stand/');
    await waitReady(page);
    assert.equal(await page.getAttribute('html', 'data-code'), 'new');
    assert.deepEqual(legacy, [], 'новый телефон скачивал запасную копию');
  } finally {
    await context.close();
  }
});

test('совсем старый браузер (без модулей): внизу понятно, что сделать', async () => {
  const context = await browser.newContext({ ...galaxy().options, serviceWorkers: 'block' });
  await context.addInitScript(() => { delete (/** @type {any} */ (HTMLScriptElement.prototype)).noModule; });
  const page = await context.newPage();
  try {
    await page.goto(server.appUrl + 'stand/');
    await page.waitForFunction(() => /слишком старый/.test(document.getElementById('status')?.textContent ?? ''), null, { timeout: 10000 });
    assert.match((await page.textContent('#status')) ?? '', /Обновите Chrome/);
  } finally {
    await context.close();
  }
});

test('старый Chrome (83) без нынешних стилей: вместо пустого меню сказано обновить браузер', async () => {
  const context = await browser.newContext({ ...galaxy().options, serviceWorkers: 'block' });
  await context.addInitScript(() => {
    const has = CSS.supports.bind(CSS);
    CSS.supports = /** @type {any} */ ((/** @type {any[]} */ ...a) => (a[0] === 'inset' ? false : /** @type {any} */ (has)(...a)));
  });
  const page = await context.newPage();
  /** @type {string[]} */
  const code = [];
  page.on('request', (r) => { if (/engine\/ui\/.*\.js/.test(r.url())) code.push(r.url()); });
  try {
    await page.goto(server.appUrl);
    await page.waitForFunction(() => /Обновите Chrome/.test(document.body.innerText), null, { timeout: 10000 });
    assert.deepEqual(code, [], 'код приложения качать незачем');
  } finally {
    await context.close();
  }
});

test('плохая сеть: файл кода не скачался — страница сама перезагружается один раз и открывается', async () => {
  const context = await browser.newContext({ ...galaxy().options, serviceWorkers: 'block' });
  const page = await context.newPage();
  const errors = watchErrors(page);
  let fails = 0;
  await page.route('**/engine/body/dice/tray.js', (r) => (fails++ === 0 ? r.abort('connectionreset') : r.continue()));
  try {
    await page.goto(server.appUrl + 'stand/');
    await waitReady(page);
    assert.equal(fails, 2, 'файл не попробовали скачать снова');
    // ошибка первой попытки («не загрузился», сеть оборвалась) — ожидаемая, других нет
    assert.deepEqual(errors.filter((e) => !/ERR_CONNECTION_RESET|не загрузился|Failed to load/.test(e)), []);
  } finally {
    await context.close();
  }
});

test('андроид: Chrome не кладёт на вкладки свою полосу «Добавить на главный экран»', async () => {
  const context = await browser.newContext({ ...galaxy().options, serviceWorkers: 'block' });
  const page = await context.newPage();
  try {
    await page.goto(server.appUrl);
    await waitReady(page);
    const shown = await page.evaluate(() => window.dispatchEvent(new Event('beforeinstallprompt', { cancelable: true })));
    assert.equal(shown, false, 'полоса появится и закроет вкладки');
  } finally {
    await context.close();
  }
});
