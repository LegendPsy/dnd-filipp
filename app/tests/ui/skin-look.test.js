// НЮАНСЫ СКИНОВ, КОТОРЫЕ АЛЕКСЕЙ НАХОДИЛ САМ (2027-01-02: «сделай так, чтобы мы в дальнейшем на этом не останавливались»).
// Всё мерится на экране, а не в стилях: что на самом деле нарисовано. Скин, нарисованный целиком, попадает сюда сам.
//  1. Слово на кнопке: видно на том рисунке, что под ним, и не того же тона («красные слова на красном»).
//  2. «Помеха» и «Преимущество» горят своим цветом целиком, а не каймой вокруг чужого.
//  3. Действие, бонусное и реакция: рамка каждого заметна не хуже соседней.
//  4. Живая плитка: вещество внутри материала, а не наклейка: камень просвечивает, край сходит плавно.
//  5. Каждое состояние видно, и два сразу тоже («вкладка «Бой» открыта, и непонятно, в бою ты или нет»).
//  6. Полоска здоровья сидит в окантовке со всех сторон («сверху окантовочка красивая, а снизу почему-то её нету»).
//  7. Глазу легко («глаз взрывается… всем одинаковым», «взаимодействие фона и интерфейса тяжёлое»): плитка, кнопка и страница из разного,
//     страница под ними ровная, края плиток не слепят.
// Упало: чинить рисунок или имя скина, порог не снижать. Нашёл Алексей новое, чего здесь нет, — дописать сюда замер, который
// бракует его снимок и принимает исправленное. Чего числом не взять, стоит в рецепте скина, «Обязательный просмотр».
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../helpers/server.js';
import { launch, waitReady } from '../helpers/browser.js';
import { DRAWN, SCREENS, read } from '../helpers/skin-screens.js';
import { STATES, readBar, readCalm, readStates, readTiles, readWords } from '../helpers/skin-look.js';

/** @type {Awaited<ReturnType<typeof startServer>>} */ let server;
/** @type {import('playwright').Browser} */ let browser;
before(async () => { server = await startServer(); browser = await launch({ tray: true, hold: true }); });
after(async () => { await browser?.close(); await server?.close(); });

/** @param {string} skin @param {string} tab @param {string} [hero] @param {any} [more] */
async function open(skin, tab, hero = '', more = {}) {
  const ctx = await browser.newContext({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, serviceWorkers: 'block', ...more });
  const page = await ctx.newPage();
  await page.goto(`${server.appUrl}stand/sheet/?tab=${tab}&skin=${skin}${hero && `&hero=${hero}`}`);
  await waitReady(page);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  return { ctx, page };
}

/**
 * Живые плитки, которые Алексей принял глазами как есть: меркой «внутри материала» их не судим. «Карнавал»: сплошное вещество в прорези
 * рамы («кроме карнавала. Там как раз-таки все было чудесно», 2027-01-02). Сюда скин попадает только после таких его слов.
 */
const LIKED = ['carnival'];

/** Тон на круге цвета (OKLab): красное около 30, зелёное около 150. @type {Record<string, [number, number]>} */
const MEANS = { Помеха: [0, 50], Преимущество: [115, 185] };

test('у каждого скина своё решение живых плиток, записанное словами', () => {
  const rows = [...read('skins/README.md').matchAll(/^\| `([a-z]+)` \| ([^|]+) \| ([^|]+) \|$/gm)].map((m) => [m[1], m[3].trim()]);
  assert.deepEqual(rows.map((r) => r[0]).sort(), [...DRAWN].sort(), 'таблица «Живые плитки» в skins/README.md');
  assert.equal(new Set(rows.map((r) => r[1])).size, rows.length, 'решения не повторяются');
});

for (const skin of DRAWN) {
  test(`${skin}: слова видны на том, что под ними нарисовано`, async () => {
    /** @type {Set<string>} */ const bad = new Set();
    /** @type {Set<string>} */ const seen = new Set();
    const queue = [...SCREENS];
    const worker = async () => {
      for (let s = queue.shift(); s; s = queue.shift()) {
        const [name, hero, tab, steps] = s, { ctx, page } = await open(skin, tab, hero);
        for (const step of steps) await step(page);
        let got = await readWords(page);
        const poor = (/** @type {typeof got[0]} */ w) => w.k < (w.off ? 2.2 : w.big ? 3 : 4.5);
        // снимок мог застать лист на ходу: плохое (или ненайденное) слово должно остаться таким и на спокойном экране
        if (!got.length || got.some(poor)) { await page.waitForTimeout(1500); got = await readWords(page); }
        if (!got.length) bad.add(`${name}: не нашлось ни одного слова`);
        for (const w of got) {
          const at = `${name}: «${w.t}» ${w.at}`, need = w.off ? 2.2 : w.big ? 3 : 4.5;
          if (w.k < need) bad.add(`${at}: контраст ${w.k}, нужно ${need}`);
          if (w.on && Math.min(...w.sat) > .05 && w.hue < 30) bad.add(`${at}: слово того же тона, что кнопка под ним`);
          const own = w.on && w.at.startsWith('.mode-sw-b') && MEANS[w.t];
          if (own) { seen.add(w.t); if (w.sat[1] < .04 || w.bgHue < own[0] || w.bgHue > own[1]) bad.add(`${at}: пластинка не своего цвета (тон ${w.bgHue}, насыщенность ${w.sat[1]})`); }
        }
        await ctx.close();
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    assert.deepEqual([...bad], []);
    assert.deepEqual([...seen].sort(), Object.keys(MEANS).sort(), 'обе пластинки осмотрены');
  });

  test(`${skin}: цена хода и живые плитки`, async () => {
    const { ctx, page } = await open(skin, 'fight', '', { reducedMotion: 'reduce' }), { live, ...g } = await readTiles(page);
    /** @type {string[]} */ const bad = [];
    /** Насколько рамка бросается в глаза: светлота и вдвое сильнее цвет. @param {{all: number, color: number}} o */
    const power = (o) => o.all + 2 * o.color;
    const names = { act: 'действие', bon: 'бонусное', rea: 'реакция' }, best = Math.min(power(g.bon), 48);
    for (const k of /** @type {const} */ (['act', 'bon', 'rea'])) {
      const v = power(g[k]);
      if (v < 12) bad.push(`${names[k]}: рамку не отличить от обычной плитки (${v.toFixed(0)}, нужно 12)`);
      else if (v < best * .85) bad.push(`${names[k]}: рамка слабее бонусного (${v.toFixed(0)} против ${best.toFixed(0)})`);
    }
    for (const [k, n] of /** @type {const} */ ([['actBon', 'действие и бонусное'], ['actRea', 'действие и реакция'], ['bonRea', 'бонусное и реакция']])) if (power(g[k]) < 9) bad.push(`${n}: рамки одинаковые (${power(g[k]).toFixed(0)})`);
    for (const l of LIKED.includes(skin) ? [] : live) {
      if (l.mid < .25) bad.push(`живая плитка ${l.mat}: вещество закрывает материал плитки, видно ${Math.round(l.mid * 100)} % из нужных 25`);
      for (const [side, line] of /** @type {const} */ ([['сбоку', l.left], ['сверху', l.top]])) {
        const step = Math.max(...line.slice(1).map((v, i) => Math.abs(v - line[i]))), wide = line.findIndex((v) => v <= l.mid + (1 - l.mid) * .1);
        if (step > .25) bad.push(`живая плитка ${l.mat}: ${side} видна граница, ступенька ${Math.round(step * 100)} % на одной точке`);
        // сплошной слой сходит на нет медленно; отдельным фигурам (кристаллы, ветки), между которыми виден сам материал, хватает и четырёх
        const need = l.mid > .6 ? 4 : 7;
        if (wide >= 0 && wide < need) bad.push(`живая плитка ${l.mat}: ${side} край сходит за ${wide} точек, нужно ${need}`);
      }
    }
    await ctx.close();
    assert.deepEqual(bad, []);
  });

  test(`${skin}: каждое состояние видно, и два сразу`, async () => {
    /** @type {string[]} */ const bad = [];
    for (const tab of new Set(STATES.map((s) => s[1]))) {
      const { ctx, page } = await open(skin, tab, '', { reducedMotion: 'reduce' });
      for (const [name, v] of Object.entries(await readStates(page, tab))) if (v < 7) bad.push(v < 0 ? `${name}: детали нет на экране` : `${name}: не отличить (${v}, нужно 7)`);
      await ctx.close();
    }
    assert.deepEqual(bad, []);
  });
}

// У волшебника плитка нарочно без тела: дым прямо на странице. С ним сверяются только кнопка и ровность страницы.
const AIR = ['wizard'];
for (const skin of DRAWN) {
  test(`${skin}: глазу легко: материалы разные, страница ровная, края не слепят`, async () => {
    const { ctx, page } = await open(skin, 'fight', '', { reducedMotion: 'reduce' }), v = await readCalm(page);
    await ctx.close();
    /** @type {string[]} */ const bad = [];
    if (v.tileButton < 5) bad.push(`плитка и кнопка из одного и того же (${v.tileButton}, нужно 5)`);
    if (v.pageMix > 5) bad.push(`страница под плитками пёстрая (${v.pageMix}, можно 5)`);
    if (!AIR.includes(skin)) {
      if (v.tilePage < 6) bad.push(`плитка сливается со страницей (${v.tilePage}, нужно 6)`);
      if (v.glare > 45) bad.push(`края плиток слепят (${v.glare}, можно 45)`);
    }
    assert.deepEqual(bad, []);
  });
}

// «Огранка» тоже здесь: шапка с полоской у всех видов одна.
for (const skin of ['cut', ...DRAWN]) {
  test(`${skin}: полоска здоровья в окантовке со всех сторон`, async () => {
    const { ctx, page } = await open(skin, 'fight', '', { reducedMotion: 'reduce', deviceScaleFactor: 3 }), rim = await readBar(page);
    await ctx.close();
    assert.deepEqual(Object.entries(rim).filter(([, v]) => v < 7).map(([side, v]) => `${side}: окантовки не видно (${v}, нужно 7)`), []);
  });
}
