// ПЛИТКА ОДНОГО РАЗМЕРА на «Бое» (Алексей 2026-12-22: «плитка должна быть фиксированного одного размера»): на одном
// телефоне у всех плиток одна высота и одна ширина, что бы на них ни было написано. Имя видно целиком: не влезло —
// короткое имя (texts/ru/short-names.js). Места постоянные: ресурс справа, первый знак по центру, второй над ним, третий под ним.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, waitReady, watchErrors } from '../helpers/browser.js';
import { PHONES } from '../helpers/phones.js';
import { standRules } from '../../stand/sheet/rules.js';
import { SHORT, shortName } from '../../texts/ru/short-names.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const rules = standRules();
// кара 2024 года в миг попадания: на каждый вариант своя кнопка «имя: вариант» (core/offers.js, blowOffers)
const SPELLS = [...rules.spells.values()].flatMap((/** @type {any} */ x) => [x.n, ...([x.when].flat().includes('my-hit') ? (x.eff?.pick || []).slice(1).map((/** @type {any} */ w) => `${x.n}: ${w.n.toLowerCase()}`) : [])]);
const ACTS = [...new Set([...rules.acts.values()].map((v) => v.a).filter((a) => a?.n && a.cost && a.cost !== 'auto').map((a) => a.n))];

// особенности без кнопки: их плитки стоят в правой шторке версии 2.0
const FEATS = [...rules.features.values()].map((/** @type {any} */ x) => x.f?.n).filter(Boolean);

test('короткие имена: полное есть в правилах, короткое короче и не совпадает с чужим', () => {
  const all = new Set([...SPELLS, ...ACTS]);
  // имя особенности тоже может получить короткое; с чужим именем сверяются только кнопки: короткое имя кнопки
  // нередко совпадает с именем особенности, которая её дала («Создать стального защитника» → «Стальной защитник»)
  const known = new Set([...all, ...FEATS]);
  const plain = (/** @type {string} */ s) => s.replace(/\u00ad/g, '');
  const bad = [];
  /** @type {Map<string, string>} */
  const seen = new Map();
  for (const [full, short] of Object.entries(SHORT)) {
    const s = plain(short);
    if (!known.has(full) && !all.has('Вливание: ' + full)) bad.push(`${full}: такого имени в правилах нет`);
    if (s.length >= full.length) bad.push(`${full}: «${s}» не короче`);
    if (all.has(s)) bad.push(`${full}: «${s}» — имя другого умения или заклинания`);
    if (seen.has(s)) bad.push(`${full}: «${s}» уже у «${seen.get(s)}»`);
    seen.set(s, full);
  }
  assert.deepEqual(bad, []);
  assert.equal(shortName('Вливание: Эльфийский плащ'), 'Эльфийский плащ');
  assert.equal(shortName('Щит'), '');
});

test('все плитки «Боя» одного размера на каждом телефоне', async () => {
  for (const phone of PHONES) {
    const ctx = await browser.newContext(phone.options);
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    for (const hero of ['monk20', 'wiz20', 'bigwiz', '']) {
      await page.goto(server.appUrl + 'stand/sheet/?tab=fight' + (hero ? '&hero=' + hero : ''));
      await waitReady(page);
      const sizes = await page.$$eval('.ft-side .ft-card[data-tile]', (xs) => [...new Set(xs.map((x) => { const r = x.getBoundingClientRect(); return `${Math.round(r.width)}×${Math.round(r.height)}`; }))]);
      const h = new Set(sizes.map((s) => s.split('×')[1]));
      const w = sizes.map((s) => Number(s.split('×')[0]));
      assert.equal(h.size, 1, `${phone.name}, ${hero}: высота разная (${sizes})`);
      assert.ok(Math.max(...w) - Math.min(...w) <= 1, `${phone.name}, ${hero}: ширина разная (${sizes})`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('узкий телефон: любое имя из правил видно целиком, плитка не растёт; места ресурса постоянные', async () => {
  const ctx = await browser.newContext(PHONES[0].options);
  const page = await ctx.newPage();
  await page.goto(server.appUrl + 'stand/sheet/?tab=fight&hero=monk20');
  await waitReady(page);
  const got = await page.evaluate(async ({ base, spells, acts }) => {
    const { tileEl } = await import(base + 'engine/ui/tile.js');
    const { wholeWords } = await import(base + 'engine/ui/place.js');
    const grid = /** @type {HTMLElement} */ (document.querySelector('.ft-side .ft-grid'));
    const pay = [{ kind: 'slot', n: 1, off: false }];
    const mk = (/** @type {any} */ t) => tileEl({ lvl: 0, cost: 'action', gist: '', res: null, spent: false, ...t }, () => {});
    const names = [...spells.map((n) => mk({ kind: 'spell', id: n, n, lvl: 3, conc: true, gist: '1к6 огонь', pay })), ...acts.map((n) => mk({ kind: 'act', id: n, n, pay }))];
    grid.replaceChildren(...names);
    wholeWords(grid);
    const cut = names.filter((e) => { const n = e.querySelector('.ft-card-nm'); return n.scrollWidth > n.clientWidth + 1 || n.scrollHeight > n.clientHeight + 3 || e.scrollHeight > e.clientHeight + 3; }).map((e) => e.dataset[e.dataset.tile]);
    const tall = [...new Set(names.map((e) => e.offsetHeight))];
    /** знаки ресурса: на сколько точек выше или ниже центра плитки */
    const at = [1, 2, 3, 4].map((k) => {
      const e = mk({ kind: 'act', id: 'k' + k, n: 'Умение', res: { id: 'ki', r: { left: 9, max: 9 }, price: k } });
      grid.replaceChildren(e);
      const c = e.getBoundingClientRect();
      const dots = [...e.querySelectorAll('.pip')].filter((x) => x.getClientRects().length).map((x) => { const r = x.getBoundingClientRect(); return Math.round(r.y + r.height / 2 - c.y - c.height / 2); });
      const num = e.querySelector('.ft-res-n');
      return { dots, n: num ? num.textContent : '' };
    });
    return { cut, tall, at };
  }, { base: server.appUrl, spells: SPELLS, acts: ACTS });
  assert.deepEqual(got.cut, [], 'имя обрезано: добавьте короткое в texts/ru/short-names.js');
  assert.equal(got.tall.length, 1, `плитки разной высоты: ${got.tall}`);
  assert.deepEqual(got.at.map((x) => x.dots.length), [1, 2, 3, 1]);
  const [one, two, three, four] = got.at;
  assert.ok(Math.abs(one.dots[0]) <= 1, 'первый по центру');
  assert.ok(Math.abs(two.dots[0]) <= 1 && two.dots[1] < -8, 'второй над первым');
  assert.ok(three.dots[1] < -8 && three.dots[2] > 8, 'третий под первым');
  assert.equal(four.n, '4', 'больше трёх — знак и число');
  await ctx.close();
});
