// Ответ ядра нельзя пропустить молча (ОБ-2, 2027-01-02: стая зомби пропускала вопрос про крит и писала «Урон записан»).
// Здесь читается сам код экранов: каждое ctx.play(…), чей ответ никто не смотрит, и каждый цикл, где отказ пропускают
// через continue. Отказ и вопрос, которых экран не показал, покажет общая записка (engine/ui/refuse.js), но слова
// «готово» рядом всё равно будут неправдой, поэтому ответ читают там, где команду играют.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import ts from 'typescript';

const ROOT = new URL('../../engine/ui/', import.meta.url);

/** Ответ не читают нарочно: файл и команда → почему отказа или вопроса тут не бывает. @type {Record<string, string>} */
const FINE = {
  'level.js level.down': 'уровень только что взят этим же окном',
  'wide.js cmds[0]': 'команда уже отказана на копии: её играют, чтобы отказ показала общая записка',
  'wide.js ok': 'команда уже проверена на копии героя',
  'tabs/bag.js undo': 'отменяют только что сделанный обмен',
  'tabs/bag.js item.n': 'штук становится больше: такое ядро не запрещает',
  'tabs/bag.js item.add': 'вещь взята из правил: такую ядро кладёт всегда (проверка ниже)',
  'tabs/fight.js undo': 'отменяют только что сыгранный шаг',
  'tabs/fight.js act.end': 'кнопка есть, только пока действует',
  'tabs/fight.js cond.off': 'кнопка есть, только пока схвачен',
  'tabs/mark.js foe.name': 'имя пишут врагу, который на листе',
  'tabs/rays.js attack': 'промах: ни цели, ни урона не спрашивают',
  'tabs/vessel.js vessel.look': 'облик выбран из списка',
};

/** @param {string} text @param {string} file @returns {{drop: string[], mute: string[]}} */
function look(text, file) {
  const src = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  /** @type {string[]} */ const drop = [], /** @type {string[]} */ mute = [];
  const line = (/** @type {ts.Node} */ n) => src.getLineAndCharacterOfPosition(n.getStart()).line + 1;
  const isPlay = (/** @type {ts.Node | undefined} */ n) => !!n && ts.isCallExpression(n) && n.expression.getText() === 'ctx.play';
  /** Имена, в которых лежит ответ ctx.play. @param {ts.Node} loop */
  const held = (loop) => {
    /** @type {Set<string>} */ const names = new Set();
    (function walk(/** @type {ts.Node} */ n) {
      if (ts.isVariableDeclaration(n) && isPlay(n.initializer)) names.add(n.name.getText());
      ts.forEachChild(n, walk);
    })(loop);
    return names;
  };
  (function walk(/** @type {ts.Node} */ n) {
    if (isPlay(n) && ts.isExpressionStatement(n.parent)) {
      const arg = /** @type {ts.CallExpression} */ (n).arguments[0], text = arg?.getText() || '';
      drop.push(`${file} ${/\bt: '([^']+)'/.exec(text)?.[1] ?? text}|${line(n)}`);
    }
    if (ts.isForOfStatement(n) || ts.isForStatement(n) || ts.isWhileStatement(n)) {
      const names = held(n);
      (function inner(/** @type {ts.Node} */ m) {
        if (ts.isIfStatement(m) && /^\{?\s*(continue|break);?\s*\}?$/.test(m.thenStatement.getText())) {
          const q = /^(\w+)\??\.no$/.exec(m.expression.getText());
          if ((q && names.has(q[1])) || /^ctx\.play\([^]*\)\.no$/.test(m.expression.getText())) mute.push(`${file}:${line(m)}`);
        }
        ts.forEachChild(m, inner);
      })(n.statement);
    }
    ts.forEachChild(n, walk);
  })(src);
  return { drop, mute };
}

test('экран не пропускает ответ ядра: отказ в цикле не глотают, ответ команды читают', () => {
  /** @type {string[]} */ const bad = [];
  const met = new Set();
  let files = 0;
  for (const f of /** @type {string[]} */ (readdirSync(ROOT, { recursive: true })).map((x) => String(x).replaceAll('\\', '/')).filter((x) => x.endsWith('.js'))) {
    const text = readFileSync(new URL(f, ROOT), 'utf8');
    if (!text.includes('ctx.play(')) continue;
    files++;
    const { drop, mute } = look(text, f);
    for (const m of mute) bad.push(`${m}: отказ или вопрос ядра пропущен в цикле. Сначала спросите (askOf, askNeed), потом называйте только тех, у кого записано`);
    for (const d of drop) { const [k, at] = d.split('|'); met.add(k); if (!FINE[k]) bad.push(`${f}:${at}: ответ ctx.play никто не читает (${k}). Покажите отказ (noLine) и вопрос (askNeed)`); }
  }
  assert.ok(files > 30, 'экраны найдены');
  assert.deepEqual(bad, []);
  assert.deepEqual(Object.keys(FINE).filter((k) => !met.has(k)), [], 'этого в коде уже нет: уберите из списка FINE');
});

test('сама проверка видит пропуск: прежний код стаи зомби и забытый ответ', () => {
  const was = "function hurt() { for (const y of hit) { const r = ctx.play({ t: 'summon.hurt', uid: y }); if (r.no) continue; } ctx.play({ t: 'rest.long' }); }";
  assert.deepEqual(look(was, 'a.js'), { drop: ['a.js rest.long|1'], mute: ['a.js:1'] });
});
