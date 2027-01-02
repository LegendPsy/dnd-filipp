// @ts-check
// Тексты записей на экранах (engine/ui/texts.js): экран спрашивает слова у набора правил героя, а не у словарей texts/ru.
// Иначе у вещи другого года на карточке остались бы прежние слова: словари ищут по id, а id у обеих версий один.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeTables } from '../../rules/table.js';
import { R24 } from '../../rules/2024/index.js';
import { textsOf } from '../../engine/ui/texts.js';
import { descOf } from '../../engine/ui/desc.js';
import { tipOf } from '../../engine/ui/tips.js';
import { exhWords } from '../../engine/ui/tabs/character.js';
import { spellTexts } from '../../texts/ru/spells/index.js';
import { charFeatTexts } from '../../texts/ru/feats/index.js';
import { ruleTips } from '../../texts/ru/rules.js';
import { featureText, actText } from '../../texts/ru/describe.js';

const T = makeTables();

test('экраны не ищут слова записей в словарях сами', () => {
  // словари того, что у записей бывает разным; слова навыков, языков, видов урона и подсказки экрана сюда не входят
  const own = /texts\/ru\/(?:describe|rules|spells\/(?:index|gist)|feats\/index|races\/index|backgrounds\/index|items\/index|features\/(?:index|conditions))\.js/;
  /** Что всё-таки берут напрямую и почему. @type {Record<string, RegExp>} */
  const may = {
    'texts.js': /./,
    // только «есть ли такое правило или состояние», слов не показывает
    'marks.js': /rules|conditions/,
    // складывает уже найденный текст в строки
    'level.js': /describe/, 'tray-boost.js': /describe/,
    // исходы волны дикой магии собирает из чисел
    'surge-result.js': /features\/index/,
  };
  const root = fileURLToPath(new URL('../../engine/ui', import.meta.url));
  /** @type {string[]} */
  const bad = [];
  const walk = (/** @type {string} */ d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) { walk(p); continue; }
      if (!e.name.endsWith('.js')) continue;
      for (const line of readFileSync(p, 'utf8').match(/^import .*$/gm) || []) {
        const m = own.exec(line);
        if (m && !may[p.slice(root.length + 1)]?.test(m[0])) bad.push(`${p.slice(root.length + 1)}: ${line}`);
      }
    }
  };
  walk(root);
  assert.deepEqual(bad, [], 'спросите textsOf(ctx.rules)');
  for (const f of ['level.js', 'tray-boost.js']) assert.match(readFileSync(join(root, f), 'utf8'), /import \{ sayLines \} from '\.\.\/\.\.\/texts\/ru\/describe\.js'/);
});

test('у набора без своих слов ответы те же, что у словарей', () => {
  const r = T.of({}), W = textsOf(r);
  // новое из другого года лежит в наборе выключенным (off) со своими словами: оно никому не предлагается
  for (const s of r.spells.values()) if (!s.off) assert.equal(W.spell(s.id), /** @type {any} */ (spellTexts)[s.id]);
  for (const f of r.feats.values()) if (!f.off) assert.equal(W.feat(f.id), /** @type {any} */ (charFeatTexts)[f.id]);
  for (const [id, t] of Object.entries(ruleTips)) assert.equal(W.rule(id), t);
  const KIN = /** @type {Record<string, Map<string, any>>} */ ({ feat: r.feats, spell: r.spells, option: r.options });
  const away = (/** @type {any} */ o) => !!KIN[o.kind]?.get(o.id)?.off;
  for (const [id, { f, owner }] of r.features) if (!away(owner)) assert.deepEqual(W.feature({ id, kind: owner.kind, from: owner.id, cls: owner.cls, n: f.n }), featureText({ id, kind: owner.kind, from: owner.id, cls: owner.cls }));
  for (const [id, { owner }] of r.acts) if (!away(owner)) assert.equal(W.act({ id, src: owner })?.s, actText({ id, src: owner })?.s);
});

test('у записи другого года на карточке, в справке и у её действий свои слова; соседи не тронуты', () => {
  const r = T.of({ edition: '2014', house: { mix: { 'feat:lucky': '2024', 'rule:exhaustion': '2024', 'rule:insp': '2024', 'rule:longRest': '2024' } } });
  const W = textsOf(r), own = R24.feat.lucky({}, '2014').text;
  // у стола 2014 года нет места «черта происхождения»: на карточке сказано, где её берут (rules/table.js, PLACE)
  const luck = { ...own, f: `${own.f}\nСаму черту берут на обычном месте: там, где растут характеристики.` };
  assert.deepEqual(W.feat('lucky'), luck);
  assert.deepEqual(W.feature({ id: 'lucky', kind: 'feat', from: 'lucky' }), luck);
  assert.deepEqual(W.act({ id: 'lucky-pre', src: { kind: 'feat', id: 'lucky' } }), luck);
  assert.deepEqual(W.pick('asi', { id: 'lucky' }, { feats: 'any' }), luck);
  const ctx = { rules: r, sheet: { acts: [], feats: [] } };
  assert.ok(descOf(ctx, 'feat:lucky')?.text.includes('бонус мастерства'));
  assert.ok(descOf(ctx, 'cond:exhaustion')?.text.includes('вычитается 2'));
  assert.match(tipOf(ctx, 'insp')?.f || '', /сразу после броска/);
  assert.equal(tipOf(ctx, 'insp')?.n, ruleTips.insp.n, 'имя правила прежнее');
  assert.match(tipOf(ctx, 'long')?.s || '', /все кости хитов/);
  // соседи
  assert.equal(W.feat('alert'), /** @type {any} */ (charFeatTexts).alert);
  assert.equal(tipOf(ctx, 'conc'), ruleTips.conc);
  assert.equal(tipOf({ rules: T.of({}) }, 'insp'), ruleTips.insp);
});

test('ступени истощения словами: по книге 2014 складываются, у записи со своими словами говорит она', () => {
  const a = exhWords(T.of({}), 3), b = exhWords(T.of({ house: { mix: { 'rule:exhaustion': '2024' } } }), 3);
  assert.deepEqual([a.all.length, a.short], [3, 'помеха броскам']);
  assert.match(a.rest, /с едой и водой/);
  assert.deepEqual(b.all, ['−6 к каждому броску к20 и −15 футов скорости']);
  assert.equal(b.rest, 'Долгий отдых снимает одну ступень.');
});
