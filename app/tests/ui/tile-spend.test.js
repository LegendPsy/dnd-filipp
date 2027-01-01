// Ни одна плитка не теряет значок траты (Алексей 2026-12-20: «тратит ячейку заклинания, а на кнопке этого нет…
// проверить, где ещё такое может быть упущено»).
// У всех тестовых героев (все подклассы на уровнях 3, 11, 20, волшебник 20 уровня): всё, что по ядру что-то тратит
// (spendsOf: запас, свой счётчик, ячейка, заряды, кости хитов; castWays: бесплатный раз заклинания),
// несёт это на общей плитке (tileOf): запас в res, остальное в pay. Плитку во всех окнах собирает одно место
// (tests/ui/one-tile.test.js), поэтому проверка модели плитки покрывает каждое окно, которое её берёт.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { derive } from '../../engine/core/derive.js';
import { spendsOf, castWays } from '../../engine/core/gather.js';
import { tileOf } from '../../engine/ui/tile.js';
import { isDoor } from '../../engine/ui/own.js';
import { walk } from '../rules/helpers.js';
import { WIZ20 } from '../../samples/wiz20.js';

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

/** Вид траты → чем плитка её показывает. */
const SHOWS = { use: 'res', res: 'res', slot: 'slot', charges: 'charge', hd: 'hd' };

test('у всех героев каждая трата умения и бесплатный раз заклинания видны на плитке', () => {
  /** @type {Set<string>} */
  const miss = new Set();
  let acts = 0, spells = 0;
  for (const [tag, hero] of heroes()) {
    const sheet = derive(hero, rules);
    const ctx = { sheet, rules, hero };
    for (const a of sheet.acts || []) {
      // хиты и сама вещь (зелье выпито) — не запас со значком: их показывает описание и число штук
      const sp = spendsOf(sheet, rules, a).filter((s) => s.k in SHOWS && (s.k !== 'res' || s.r));
      // вход в своё окно («Чародейство»): обмен идёт в обе стороны, цену каждого круга рисует само окно (own-mages.test.js)
      if (!sp.length || isDoor(a.id)) continue;
      acts++;
      const t = tileOf(ctx, { kind: 'act', act: a });
      for (const s of sp) {
        const want = SHOWS[/** @type {keyof typeof SHOWS} */ (s.k)];
        // заряды вещи плитка может показать остатком (как в шапке вещи в правой шторке) — тоже видно
        // сила псионики, пока есть бесплатный раз, говорит о нём словами: «первый раз даром» (показ одобрен 2026-12-24)
        // запас без ограничения (Дикий облик и Ярость на 20 уровне) — наоборот, без знака: тратить нечего (ПВ-7)
        if (s.k === 'res' || s.k === 'use') {
          const r = s.r || sheet.res[a.id];
          if (r?.free) { if (t.res) miss.add(`${a.id}: запас без ограничения, а на плитке цена (${tag})`); continue; }
        }
        const ok = want === 'res' ? !!t.res || (s.k === 'use' && t.gist === 'первый раз даром') : (t.pay || []).some((p) => p.kind === want) || (want === 'charge' && t.res?.id === 'item-charges');
        if (!ok) miss.add(`${a.id}: трата «${s.k}» не видна на плитке (${tag})`);
      }
      // у умения с несколькими запасами плитка показывает первый; остальные — в описании
    }
    const seen = new Set();
    for (const s of sheet.spells || []) {
      if (seen.has(s.id)) continue;
      seen.add(s.id);
      const rec = rules.spells.get(s.id);
      if (!rec?.lvl || !castWays(sheet, rules, s.id).some((w) => w.via === 'res')) continue;
      spells++;
      if (!tileOf(ctx, { kind: 'spell', rec, sp: s }).res) miss.add(`${s.id}: бесплатный раз не виден на плитке (${tag})`);
    }
  }
  assert.ok(acts > 500 && spells > 20, `проверено умений ${acts}, заклинаний ${spells}`);
  assert.deepEqual([...miss].slice(0, 40), []);
});
