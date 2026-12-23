// Знак на плитке объяснён в описании (Алексей 2026-12-23: «если на плитке есть какой-нибудь значок, например
// концентрации или вот этот рога, то в описании должно быть тоже упоминание этого значка с разъяснением, что этот
// значок означает, как… с той же концентрацией. И так везде надо»).
//
// Две проверки.
//  1. Слова (без браузера): у героев всех подклассов на 3, 11 и 20 уровне и у волшебника 20 уровня каждый знак
//     запаса и траты, который плитка рисует (tileOf: запас, знак расы, ячейка, заряды, кости хитов), имеет запись в
//     tileMarks: короткие слова, подсказку и, если есть «Подробнее», ссылку, по которой справка что-то находит.
//  2. Экран (версия 2.0): нажали плитку — в открывшейся карточке под шапкой стоят те же знаки со словами, круг в
//     шапке той же рамкой, что на плитке, концентрация знаком; нажатие на знак отвечает подсказкой. Нынешний вид от
//     этого не меняется: строки знаков в нём нет, шапка прежняя.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { tileOf, tileMarks } from '../../engine/ui/tile.js';
import { hasDesc } from '../../engine/ui/desc.js';
import { walk } from '../rules/helpers.js';
import { WIZ20 } from '../../samples/wiz20.js';
import { startServer } from '../helpers/server.js';
import { launch, waitReady } from '../helpers/browser.js';
import { badTouch } from '../helpers/touch.js';

const bundle = rules2014();
const rules = makeRules(bundle);

/** @returns {Array<[string, any]>} */
function heroes() {
  /** @type {Array<[string, any]>} */
  const out = [['wiz20', WIZ20]];
  for (const cls of bundle.classes) {
    for (const sub of bundle.subclasses.filter((/** @type {any} */ s) => s.cls === cls.id)) {
      walk(sub.id, bundle, (lvl, h) => { if ([3, 11, 20].includes(lvl)) out.push([`${sub.id}@${lvl}`, structuredClone(h)]); }, cls.id);
    }
  }
  return out;
}

/** Какие знаки запаса и траты рисует плитка (то же, что читает tileEl). @param {import('../../engine/ui/tile.js').Tile} t */
function drawn(t) {
  /** @type {string[]} */
  const out = [];
  if (t.res && t.race) out.push('race');
  else if (t.res && t.res.price === undefined) out.push('left');
  else if (t.res && (t.res.per || (/** @type {number} */ (t.res.price) >= 1 && /** @type {number} */ (t.res.price) <= 6))) out.push('price');
  for (const p of t.pay || []) out.push(p.kind);
  return out;
}

test('слова: у всех героев каждый знак запаса и траты на плитке объяснён (tileMarks)', () => {
  /** @type {Set<string>} */
  const miss = new Set();
  /** @type {Record<string, number>} */
  const seen = {};
  for (const [tag, hero] of heroes()) {
    const sheet = derive(hero, rules);
    const ctx = { sheet, rules, hero };
    /** @type {Array<[string, import('../../engine/ui/tile.js').Tile]>} */
    const tiles = [];
    for (const a of sheet.acts || []) tiles.push([a.id, tileOf(ctx, { kind: 'act', act: a })]);
    const done = new Set();
    for (const s of sheet.spells || []) {
      if (done.has(s.id)) continue;
      done.add(s.id);
      const rec = rules.spells.get(s.id);
      if (rec) tiles.push([s.id, tileOf(ctx, { kind: 'spell', rec, sp: s })]);
    }
    for (const [id, t] of tiles) {
      const want = drawn(t);
      if (!want.length) continue;
      const got = tileMarks(ctx, t);
      for (const k of want) {
        seen[k] = (seen[k] || 0) + 1;
        const m = got.find((x) => x.k === k);
        if (!m) { miss.add(`${id}: знак «${k}» на плитке есть, объяснения нет (${tag})`); continue; }
        if (m.say.length < 5 || m.title.length < 3 || m.text.length < 20) miss.add(`${id}: у знака «${k}» пустые слова: «${m.say}» / «${m.title}» / «${m.text}» (${tag})`);
        // на экране только по-русски: ни латиницы, ни внутренних слов
        if (/[a-z]{2,}|undefined|null|NaN/i.test(`${m.say} ${m.title} ${m.text}`.replace(/(^|[^A-Za-z])[IVX]+(?![A-Za-z])/g, '$1'))) miss.add(`${id}: в словах знака «${k}» внутреннее слово: «${m.say}» / «${m.title}» / «${m.text}» (${tag})`);
        if (m.more && !hasDesc(ctx, m.more)) miss.add(`${id}: «Подробнее» знака «${k}» ведёт в никуда: ${m.more} (${tag})`);
      }
      // и ничего лишнего: объяснён только тот знак, что нарисован
      // (цена зарядами вещи: на общей плитке её место занял остаток зарядов, под шапкой вещи в правой шторке она видна)
      for (const m of got) if (!want.includes(m.k) && !(t.also || []).some((p) => p.kind === m.k)) miss.add(`${id}: объяснён знак «${m.k}», которого на плитке нет (${tag})`);
    }
  }
  assert.ok((seen.left || 0) > 500 && (seen.slot || 0) > 500 && (seen.price || 0) > 300, `проверено знаков: ${JSON.stringify(seen)}`);
  assert.deepEqual([...miss].slice(0, 40), []);
});

// ── экран ──

/** @type {{ appUrl: string, close: () => Promise<void> }} */
let server;
/** @type {import('playwright').Browser} */
let v2;
/** @type {import('playwright').Browser} */
let v1;
before(async () => {
  server = await startServer();
  v2 = await launch({ ui: '2' });
  v1 = await launch();
});
after(async () => {
  await v2?.close();
  await v1?.close();
  await server?.close();
});

const W = 390;

/** @param {import('playwright').Browser} b @param {string} hero */
async function open(b, hero) {
  const ctx = await b.newContext({ viewport: { width: W, height: 760 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  /** @type {string[]} */
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${server.appUrl}stand/sheet/?tab=fight${hero ? '&hero=' + hero : ''}`);
  await waitReady(page);
  return { ctx, page, errors };
}

/** Открыть правую шторку версии 2.0 «Умения и магия» (magic2.js: один лист) входом с «Боя». @param {import('playwright').Page} page */
async function openMagic(page) {
  await page.locator('.ft-foot .ft-allmg').tap();
  await page.locator('.mg2-layer.is-open').waitFor();
  // шторка ещё въезжает: нажатие по плитке в этот миг заставило бы браузер проверки прокрутить лист вбок
  await page.waitForTimeout(450);
}

/**
 * Как знак выглядит: рисунок и цвет (размер у плитки и у описания свой, он в сверку не входит). Выполняется в странице.
 * Камешек запаса красит не цвет текста, а своя картинка: у него сверяем её.
 * @param {Element} e
 */
function lookOf(e) {
  const cs = getComputedStyle(e);
  const svg = e.tagName.toLowerCase() === 'svg';
  const pip = e.classList.contains('pip');
  return [
    e.tagName.toLowerCase(), String(e.getAttribute('class') || '').replace(/\s+/g, ' ').trim(),
    svg ? e.innerHTML.replace(/ class="[^"]*"/g, '') : e.children.length ? '' : e.textContent,
    svg ? `${cs.stroke} ${cs.strokeWidth}` : '',
    pip ? [cs.backgroundImage, cs.webkitMaskImage || cs.maskImage, cs.filter].join(' ').slice(0, 240) : cs.color,
    cs.backgroundColor, cs.borderTopStyle === 'none' ? '' : cs.borderTopColor, cs.opacity, cs.boxShadow === 'none' ? '' : cs.boxShadow,
  ].join('|');
}

/** Где какой знак стоит: на плитке и в описании. */
const AT = {
  tile: { lvl: '.tk-lvl', conc: '.ft-conc svg, .ft-card-h .mk-conc svg', race: '.tk-mk-race, .tk-mk-race svg', left: '.ft-res > .rs-left .pip', price: '.ft-res > .rs-cost:not([data-pay]) .pip', pay: '.ft-res > [data-pay] > *' },
  card: { lvl: '.drawer-sub .tk-lvl', conc: '.drawer-sub .mk-conc svg', race: '.card-mk[data-k=race] .tk-mk-race, .card-mk[data-k=race] .tk-mk-race svg', left: '.card-mk[data-k=left] .card-mk-i .pip', price: '.card-mk[data-k=price] .card-mk-i .pip', pay: '.card-mk:is([data-k=slot], [data-k=charge], [data-k=hd]) .card-mk-i > * > *' },
};

/**
 * Цена хода: на плитке это цвет рамки, в описании рамка у слова («действие», «бонусное действие», «реакция»).
 * Цвет один и тот же. Выполняется в странице. @param {Element} root @param {boolean} card
 */
function costColor(root, card) {
  if (card) {
    const m = root.querySelector('.drawer-sub .mk-time:is(.mk-ta, .mk-tb, .mk-tr)');
    return m ? getComputedStyle(m).borderTopColor : '';
  }
  return root.querySelector('.ft-card-n > .cost') && !root.matches('.is-spent, .is-off, [disabled]') ? getComputedStyle(root).borderTopColor : '';
}

/** Знаки внутри корня: какие есть и как выглядят (выполняется в странице). @param {Element} root @param {[Record<string, string>, string]} a */
function signsIn(root, [at, lookSrc]) {
  const look = /** @type {(e: Element) => string} */ ((0, eval)(`(${lookSrc})`));
  /** @type {Record<string, string[]>} */
  const out = {};
  for (const [k, sel] of Object.entries(at)) out[k] = [...new Set([...root.querySelectorAll(sel)].map(look))].sort();
  return out;
}

/** Знаки на плитке (выполняется в странице). @param {Element} b */
function tileSigns(b) {
  /** @type {string[]} */
  const m = [];
  if (b.querySelector('.tk-lvl')) m.push('lvl');
  if (b.querySelector('.ft-conc') || /концентрация/.test(b.querySelector('.ft-card-h')?.textContent || '')) m.push('conc');
  if (b.querySelector('.tk-mk-race')) m.push('race');
  if (b.querySelector('.ft-res > .rs-left')) m.push('left');
  if (b.querySelector('.ft-res > .rs-cost:not([data-pay])')) m.push('price');
  for (const r of b.querySelectorAll('.ft-res > [data-pay]')) m.push(/** @type {HTMLElement} */ (r).dataset.pay || '');
  // плитка под шапкой вещи или запаса: остаток стоит в шапке над ней (желобок), на самой плитке его нет
  return { n: b.querySelector('.ft-card-nm')?.textContent || '', m, headRes: !!b.closest('.m2-group')?.querySelector('.m2-gh .m2-well') };
}

/** Что карточка говорит о знаках (выполняется в странице). */
function cardSigns() {
  const d = document.querySelector('.drawer');
  if (!d) return null;
  const marks = /** @type {HTMLElement[]} */ ([...d.querySelectorAll('.drawer-marks .card-mk')]);
  return {
    title: d.querySelector('.drawer-title')?.textContent || '',
    sub: d.querySelector('.drawer-sub')?.textContent || '',
    ks: marks.map((x) => x.dataset.k || ''),
    // у каждого звена и знак, и слова
    whole: marks.every((x) => !!x.querySelector('.card-mk-i > *') && (x.textContent || '').trim().length > 4),
    lvl: !!d.querySelector('.drawer-sub .tk-lvl'),
    conc: !!d.querySelector('.drawer-sub .mk-conc svg'),
  };
}

/**
 * Обойти плитки со знаками внутри scope: нажать каждую и сверить карточку.
 *  — каждый знак плитки стоит в описании (и ничего сверх плитки описание не рисует);
 *  — знак в описании тот же, что на плитке: рисунок и цвет (снимок Алексея 2026-12-23: концентрация на плитке была
 *    голубым кольцом с точкой, в описании зеленоватым двойным кольцом).
 * @param {import('playwright').Page} page @param {string} scope @param {string} where @param {string[]} miss
 */
async function sweep(page, scope, where, miss) {
  const sel = `${scope} .ft-card[data-tile]:visible:not([inert] *)`;
  const n = await page.locator(sel).count();
  let seen = 0;
  /** @type {Map<string, number>} */
  const book = new Map();
  for (let i = 0; i < n; i++) {
    const t = page.locator(sel).nth(i);
    const info = await t.evaluate(tileSigns);
    if (!info.m.length) continue;
    // записи книги заклинаний (у волшебника 20 уровня их 285) одного вида: по две на каждый набор знаков
    if (await t.evaluate((b) => b.classList.contains('m2-bk'))) {
      const k = info.m.join();
      book.set(k, (book.get(k) || 0) + 1);
      if ((book.get(k) || 0) > 2) continue;
    }
    const drawn = await t.evaluate(signsIn, /** @type {[Record<string, string>, string]} */ ([AT.tile, lookOf.toString()]));
    const frame = await t.evaluate(costColor, false);
    await t.scrollIntoViewIfNeeded();
    await t.tap();
    await page.locator('.drawer.is-in').waitFor();
    const card = await page.evaluate(cardSigns);
    seen += 1;
    if (!card) miss.push(`${where} «${info.n}»: карточка не открылась`);
    else {
      const lost = info.m.filter((k) => (k === 'lvl' ? !card.lvl : k === 'conc' ? !card.conc : !card.ks.includes(k)));
      if (lost.length) miss.push(`${where} «${info.n}» → «${card.title}»: на плитке [${info.m}], в описании нет [${lost}]`);
      // сверх плитки описание говорит только цену зарядами: на плитке её место занято остатком зарядов (tile.js, also)
      // и остаток, когда он стоит в шапке вещи над плиткой
      const extra = card.ks.filter((k) => !info.m.includes(k) && !(k === 'charge' && info.m.includes('left')) && !(k === 'left' && info.headRes));
      if (extra.length) miss.push(`${where} «${info.n}» → «${card.title}»: в описании знак [${extra}], которого на плитке нет`);
      if (!card.whole) miss.push(`${where} «${info.n}»: у знака в описании нет самого знака или слов`);
      const said = await page.locator('.drawer').evaluate(signsIn, /** @type {[Record<string, string>, string]} */ ([AT.card, lookOf.toString()]));
      const box = await page.locator('.drawer').evaluate(costColor, true);
      if (frame && box && frame !== box) miss.push(`${where} «${info.n}»: цена хода на плитке ${frame}, в описании ${box}`);
      for (const k of Object.keys(drawn)) {
        const a = drawn[k] || [];
        const b = said[k] || [];
        // цена зарядами (also) есть только в описании: сверять не с чем
        if (!a.length || !b.length) continue;
        if (a.join('\n') !== b.join('\n')) miss.push(`${where} «${info.n}»: знак «${k}» на плитке и в описании разный\n  плитка:   ${a.join('\n            ')}\n  описание: ${b.join('\n            ')}`);
      }
    }
    await page.locator('.drawer-close').tap();
    await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  }
  return seen;
}

for (const hero of ['', 'wiz20', 'monk20', 'art20', 'druid']) {
  test(`версия 2.0, ${hero || 'чародей 5'}: каждый знак плитки «Боя» и правой шторки стоит в описании тем же рисунком и цветом, со словами`, async () => {
    const { ctx, page, errors } = await open(v2, hero);
    /** @type {string[]} */
    const miss = [];
    let seen = await sweep(page, '.fight', 'бой', miss);
    await openMagic(page);
    seen += await sweep(page, '.mg2', 'правая шторка', miss);
    assert.ok(seen >= 8, `плиток со знаками проверено: ${seen}`);
    assert.deepEqual(miss.slice(0, 20), []);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

for (const ui of ['2', '1']) {
  test(`знак концентрации один и тот же на плитке, в шапке и тексте описания и в строке «Держу» (${ui === '2' ? 'версия 2.0' : 'нынешний вид'})`, async () => {
    // друидка стенда держит «Призыв духа зверя»: строка «Держу» есть сразу
    const { ctx, page, errors } = await open(ui === '2' ? v2 : v1, 'druid');
    /** Рисунок и цвет знака без размера. @param {Element} e */
    const conc = (e) => { const cs = getComputedStyle(e); return [e.innerHTML.replace(/ class="[^"]*"/g, ''), cs.stroke, cs.fill, e.getAttribute('viewBox')].join('|'); };
    const held = await page.locator('.fight .ft-now.is-conc .ft-conc-g svg').evaluate(conc);
    const tile = page.locator('.fight .ft-card.has-conc').first();
    assert.equal(await tile.count(), 1, 'на «Бое» есть плитка с концентрацией');
    const onTile = await tile.locator('.ft-conc svg').evaluate(conc);
    assert.equal(onTile, held, 'плитка и «Держу»: один знак');
    await tile.scrollIntoViewIfNeeded();
    await tile.tap();
    await page.locator('.drawer.is-in').waitFor();
    const inHead = await page.locator('.drawer-sub .mk-conc svg').first().evaluate(conc);
    assert.equal(inHead, onTile, 'шапка описания и плитка: один знак');
    const inText = page.locator('.drawer-body .mk-conc svg');
    if (await inText.count()) assert.equal(await inText.first().evaluate(conc), onTile, 'текст описания и плитка: один знак');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('знак концентрации на плитке: под кругом, а у заговора (круга нет) по центру своей колонки', async () => {
  // изобретатель 20: «Указание» — заговор с концентрацией (снимок Алексея 2026-12-23)
  const { ctx, page, errors } = await open(v2, 'art20');
  // на «Бое» мест мало, заговор туда входит не на всяком экране: смотрим и лист правой шторки, плитка там та же
  await openMagic(page);
  const geo = await page.evaluate(() => [...document.querySelectorAll('.ft-new .ft-card.has-conc')].filter((b) => b.getBoundingClientRect().width > 0).map((b) => {
    const r = b.getBoundingClientRect();
    const c = /** @type {Element} */ (b.querySelector('.ft-conc')).getBoundingClientRect();
    const l = b.querySelector('.tk-lvl')?.getBoundingClientRect();
    return { n: b.querySelector('.ft-card-nm')?.textContent || '', solo: b.classList.contains('conc-solo'), mid: r.top + r.height / 2, cMid: c.top + c.height / 2, cTop: c.top, cBottom: c.bottom, bottom: r.bottom, lvlBottom: l ? l.bottom : null, w: c.width };
  }));
  const solo = geo.filter((g) => g.solo);
  assert.ok(solo.length >= 1 && geo.length > solo.length, `у изобретателя есть и заговор с концентрацией, и заклинание круга (${solo.length} из ${geo.length})`);
  for (const g of geo) {
    assert.ok(g.w >= 12, `«${g.n}»: знак виден`);
    assert.ok(g.cBottom <= g.bottom, `«${g.n}»: знак внутри плитки`);
    if (g.solo) assert.ok(Math.abs(g.cMid - g.mid) <= 1, `«${g.n}»: круга нет, знак по центру (${JSON.stringify(g)})`);
    else assert.ok(g.lvlBottom !== null && g.cTop >= g.lvlBottom - 1, `«${g.n}»: знак под кругом (${JSON.stringify(g)})`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('версия 2.0: знак расы объяснён словами, нажатие отвечает подсказкой, «Подробнее» ведёт к умению расы', async () => {
  const { ctx, page, errors } = await open(v2, '');
  await openMagic(page);
  // «Тьма» тифлинга (раз в день от расы, без ячейки) — пример Алексея
  const tile = page.locator('.mg2 .ft-card[data-spell="darkness"]');
  assert.equal(await tile.count(), 1, 'плитка «Тьма» есть в правой шторке');
  await tile.scrollIntoViewIfNeeded();
  assert.equal(await tile.locator('.tk-mk-race').count(), 1, 'на плитке знак расы');
  await tile.tap();
  await page.locator('.drawer.is-in').waitFor();
  await page.waitForTimeout(350); // карточка выдвигается из-под плитки: меряем и нажимаем, когда встала
  const mk = page.locator('.drawer-marks .card-mk[data-k="race"]');
  assert.equal(await mk.count(), 1);
  assert.equal(await mk.locator('.card-mk-i .tk-mk-race svg').count(), 1, 'в описании тот же знак расы');
  assert.match((await mk.textContent()) || '', /без ячейки: раз в день от расы/);
  // строка знаков стоит под шапкой и над фактами, шрифт не мельче 11
  const geo = await page.evaluate(() => {
    const r = (/** @type {string} */ s) => /** @type {Element} */ (document.querySelector(s)).getBoundingClientRect();
    return { sub: r('.drawer-sub').bottom, marks: r('.drawer-marks').top, marksB: r('.drawer-marks').bottom, facts: r('.drawer .tk-facts').top, font: parseFloat(getComputedStyle(/** @type {Element} */ (document.querySelector('.drawer-marks'))).fontSize) };
  });
  assert.ok(geo.marks >= geo.sub - 1 && geo.facts >= geo.marksB - 1, `порядок: шапка, знаки, факты (${JSON.stringify(geo)})`);
  assert.ok(geo.font >= 11);
  assert.deepEqual(await badTouch(page), []);
  // нажатие: подсказка у самого знака, в ней название умения расы и что знак значит
  await mk.tap();
  const hint = page.locator('.card-hint.is-in');
  await hint.waitFor();
  await page.waitForTimeout(250);
  // подсказка целиком на экране
  const hb = await hint.boundingBox();
  assert.ok(hb && hb.x >= 0 && hb.x + hb.width <= W && hb.y >= 0, `подсказка на экране (${JSON.stringify(hb)})`);
  assert.match((await hint.locator('.card-hint-x').textContent()) || '', /Ячейка заклинаний не тратится.*Знак горит/);
  assert.ok(((await hint.locator('.card-hint-t').textContent()) || '').length > 3);
  // «Подробнее»: описание источника следующей страницей той же карточки, «назад» возвращает к заклинанию
  await hint.locator('.card-hint-more').tap();
  await page.waitForTimeout(450);
  assert.notEqual(await page.locator('.drawer-title').textContent(), 'Тьма');
  assert.equal(await page.locator('.drawer-marks:visible').count(), 0, 'у чужой страницы строки знаков нет');
  await page.locator('.drawer-up').tap();
  await page.waitForTimeout(450);
  assert.equal(await page.locator('.drawer-title').textContent(), 'Тьма');
  assert.equal(await page.locator('.drawer-marks .card-mk[data-k="race"]').count(), 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('версия 2.0: потратили запас — знак в описании гаснет вместе с плиткой, слова говорят «потрачено»', async () => {
  const { ctx, page, errors } = await open(v2, '');
  const tile = page.locator('.fight .ft-card[data-act="tides-of-chaos"]');
  await tile.scrollIntoViewIfNeeded();
  await tile.tap();
  await page.locator('.drawer.is-in').waitFor();
  await page.waitForTimeout(350);
  const mk = page.locator('.drawer-marks .card-mk[data-k="left"]');
  assert.match((await mk.textContent()) || '', /осталось 1 из 1/);
  assert.equal(await mk.locator('.pip.is-spent').count(), 0);
  // остаток у шапки больше не повторяется значком без слов
  assert.equal(await page.locator('.drawer-sub .rs-left').count(), 0);
  await page.locator('.drawer-acts .use-btn').tap();
  await page.waitForTimeout(500);
  const after = page.locator('.drawer-marks .card-mk[data-k="left"]');
  assert.match((await after.textContent()) || '', /потрачено/);
  assert.equal(await after.locator('.pip.is-spent').count(), 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('нынешний вид не изменился: строки знаков нет, круг в шапке словами, остаток запаса у шапки значком', async () => {
  const { ctx, page, errors } = await open(v1, '');
  const spell = page.locator('.fight .ft-card[data-tile="spell"]').first();
  await spell.scrollIntoViewIfNeeded();
  await spell.tap();
  await page.locator('.drawer.is-in').waitFor();
  assert.equal(await page.locator('.drawer-marks, .card-mk').count(), 0);
  assert.equal(await page.locator('.drawer-sub .tk-lvl').count(), 0);
  assert.match((await page.locator('.drawer-sub').textContent()) || '', /^[IVX]+ круг · /);
  await page.locator('.drawer-close').tap();
  await page.locator('.drawer-layer').waitFor({ state: 'hidden' });
  const act = page.locator('.fight .ft-card[data-act="tides-of-chaos"]');
  await act.scrollIntoViewIfNeeded();
  await act.tap();
  await page.locator('.drawer.is-in').waitFor();
  assert.equal(await page.locator('.drawer-sub .rs-left').count(), 1);
  assert.equal(await page.locator('.drawer-marks, .card-mk').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});
