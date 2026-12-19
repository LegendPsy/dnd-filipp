// Дословная база правил app/srd: файлы не правлены руками, индекс якорей свежий,
// якоря и поиск цитат работают. Подробности: app/srd/README.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { SRD_DIR, checkVersion, sectionText, hasQuote, buildIndex } from '../../tools/srd-index.js';
import { listAppFiles } from '../../tools/files.js';

const versions = readdirSync(SRD_DIR).filter((n) => statSync(join(SRD_DIR, n)).isDirectory());

test('в базе есть SRD 5.2.1 и SRD 5.1', () => {
  assert.ok(versions.includes('5.2.1'));
  assert.ok(versions.includes('5.1'));
});

for (const v of versions) {
  test(`${v}: файлы совпадают с SOURCE.json, index.json свежий`, () => {
    assert.deepEqual(checkVersion(v), []);
  });

  test(`${v}: якоря из списка отличий от PDF существуют`, () => {
    const src = JSON.parse(readFileSync(join(SRD_DIR, v, 'SOURCE.json'), 'utf8'));
    const ix = buildIndex(v);
    for (const d of src.pdf_check?.differences || []) {
      if (d.anchor !== '*') assert.ok(ix[d.anchor], `нет якоря ${d.anchor}`);
    }
  });
}

test('5.2.1: раздел по якорю и поиск цитаты слово в слово', () => {
  const fb = sectionText('5.2.1', 'spells#fireball');
  assert.ok(fb && fb.startsWith('#### Fireball'));
  assert.match(fb, /8d6 Fire damage/);
  // разметка и переносы строк не мешают, но слово в слово
  assert.ok(hasQuote('5.2.1', "Flammable objects in the area that aren't being worn or carried start burning.", 'spells#fireball'));
  assert.ok(!hasQuote('5.2.1', 'Flammable objects in the area start burning.', 'spells#fireball'));
  // состояние из глоссария
  assert.ok(hasQuote('5.2.1', 'Speed 0.', 'rules-glossary#grappled-condition'));
  // цитата не из того раздела не засчитывается
  assert.ok(!hasQuote('5.2.1', '8d6 Fire damage', 'spells#acid-arrow'));
});

test('5.1: раздел по якорю и поиск цитаты слово в слово', () => {
  const fb = sectionText('5.1', 'spells#fireball');
  assert.ok(fb && fb.startsWith('#### Fireball'));
  assert.match(fb, /8d6 fire damage/);
  // правило 2014 «не поджигает надетое», дословно из PDF
  assert.ok(hasQuote('5.1', 'It ignites flammable objects in the area that aren’t being worn or carried.', 'spells#fireball'));
  assert.ok(!hasQuote('5.1', 'It ignites flammable objects in the area.', 'spells#fireball'));
  // состояние из приложения PH-A
  assert.ok(hasQuote('5.1', 'A grappled creature’s speed becomes 0', 'conditions#grappled'));
  // таблица: ячейки html, поиск без разметки
  assert.ok(hasQuote('5.1', 'Rage, Unarmored Defense', 'classes#barbarian'));
  // цитата не из того раздела не засчитывается
  assert.ok(!hasQuote('5.1', '8d6 fire damage', 'spells#acid-arrow'));
});

test('база не скачивается на телефон', () => {
  assert.equal(listAppFiles().filter((p) => p.startsWith('srd/')).length, 0);
});
