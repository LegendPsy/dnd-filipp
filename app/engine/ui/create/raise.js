// УРОВНИ ВНУТРИ СОЗДАНИЯ: герой начинает не с первого (Алексей 2026-12-27, показ одобрен: «Да хорошо»).
//
// Окно то же, что у золотого плюса (ui/level.js), только уровни идут подряд и окно не закрывается. Листа героя ещё нет:
// первый показ держал рядом лист 1 уровня, и Алексей решил, что героя создали не тем («я нажал с 3-го уровня, а мне
// открылся 1-го»). Поэтому на телефоне окно одно, а на широком экране рядом «Ваш герой» и какие уровни уже готовы.
// Лист (ui/sheet.js) под окном есть, но спрятан: он считает героя, бросает кость хитов и показывает описания.
//
// Правила и черновик — engine/create/raise.js.

import { mountSheet } from '../sheet.js';
import { prepSheet } from '../prep.js';
import { heroCard } from './hero-card.js';
import { el } from '../tabs/parts.js';
import { partHead } from '../heads.js';
import { needsPrep, done } from '../../create/raise.js';

/**
 * Какие уровни уже взяты и какой идёт. lvl — который берут (больше aim — взяты все); now — слово у него.
 * @param {number} aim @param {number} lvl @param {string} [now]
 */
export function plan(aim, lvl, now = 'выбираете сейчас') {
  const list = el('ol', 'lv-plan');
  for (let i = 1; i <= aim; i++) {
    const li = el('li', i < lvl ? 'is-done' : i === lvl ? 'is-now' : '');
    li.append(el('b', '', String(i)), el('span', '', i < lvl ? 'готово' : i === lvl ? now : i === aim ? 'последний' : 'впереди'));
    list.append(li);
  }
  return list;
}

/**
 * @param {HTMLElement} root
 * @param {{hero: any, rules: any, aim: number, begun?: string, onStep: (hero: any, begun: string) => void,
 *   onBack: () => void, onMenu?: () => void, onDone: (hero: any) => void}} o
 *   hero — на каком уровне остановились; begun — начатые уровни (память окна); onStep — запомнить; onBack — назад в создание
 */
export function mountRaise(root, o) {
  let begun = o.begun || '';
  /** @type {any} */
  let hero = o.hero;
  const keep = () => o.onStep(hero, begun);
  // память начатого уровня лежит в черновике создания, а не под кодом героя: кода у него ещё нет
  const kv = /** @type {Storage} */ (/** @type {unknown} */ ({ getItem: () => begun || null, setItem: (/** @type {string} */ _k, /** @type {string} */ v) => { begun = v; keep(); } }));

  /** Последний уровень взят: осталось подготовить заклинания, если новых мест больше. */
  function finish() {
    hero = done(sheet.ctx.hero, o.rules);
    if (!needsPrep(hero, o.rules)) { o.onDone(hero); return; }
    sheet.swap({ hero, past: [] });
    // уровни взяты все: окно за подготовкой гаснет вместе со своей кнопкой, список справа готов целиком
    root.querySelector('.lv-layer')?.classList.add('is-past');
    root.querySelector('.lv-side .lv-plan')?.replaceWith(plan(o.aim, o.aim + 1));
    // закрыли, не выбрав, — герой готов и так: заклинания этого дня меняют на листе, в «Отдыхе»
    prepSheet(sheet.ctx, { done: () => sheet.ctx.drawer.hide(), gone: () => o.onDone(sheet.ctx.hero) });
  }

  const sheet = mountSheet(root, {
    hero, rules: o.rules, tab: 'char',
    onStep: (j) => { hero = j.hero; keep(); },
    raise: { aim: o.aim, kv, onBack: o.onBack, onMenu: o.onMenu, onDone: finish, side },
  });
  sheet.ctx.level();
  return sheet;

  /** Соседняя страница широкого экрана. @param {HTMLElement} box @param {{sheet: any, hp?: number, lvl: number, sub: string}} x */
  function side(box, x) {
    box.replaceChildren(partHead('Ваш герой'), heroCard({ name: hero.who?.name, sub: x.sub, sheet: x.sheet, hp: x.hp }), partHead(`Создаём героя ${o.aim} уровня`), plan(o.aim, x.lvl));
  }
}
