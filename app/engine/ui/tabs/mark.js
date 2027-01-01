// МЕТКА: по кому бьёте и карточка стоящей метки (показ одобрен Алексеем 2026-12-24). Знак и слова — foe-mark.js.
// Поле боя убрано со стола, поэтому врагов приложение не ведёт: есть отмеченный и «другой» (core/foes.js OTHER).
import { el, useBtn, sayMarked } from './parts.js';
import { softBtn, moreBtn } from '../kit.js';
import { textField } from '../fields.js';
import { modeSwitch } from '../modes.js';
import { actsOf } from '../drawer.js';
import { descSheet } from '../desc.js';
import { flagSign, foeOf, foesOn, foeName, marksNow, gainWords } from '../foe-mark.js';
import { OTHER, moveCost } from '../../core/foes.js';
import { actRec } from '../../core/ctx.js';
import { spellTexts } from '../../../texts/ru/spells/index.js';
import { actText } from '../../../texts/ru/describe.js';
import { noLine } from './fight.js';
import { COST_WORDS, spellGist } from '../tile.js';

/**
 * Перед ударом: «Отмеченный | Другой». Меток нет или этому удару они ничего не дают — ряда нет.
 * @param {any} ctx @param {any} a строка sheet.attacks @param {string|undefined} now по кому сейчас @param {(foe: string) => void} set
 * @param {string} [label]
 */
export function markSwitch(ctx, a, now, set, label = 'По кому бьёте') {
  /** @type {import('../modes.js').ModePart[]} */
  const parts = [];
  for (const m of marksNow(ctx)) {
    const id = m.opts.foe, by = gainWords(ctx, a, id);
    if (!by || parts.some((p) => p.v === id)) continue;
    const n = foeName(foeOf(ctx, m));
    parts.push({ v: id, n: n ? n[0].toUpperCase() + n.slice(1) : !m.opts.foe2 ? 'Отмеченный' : m.opts.foe2 === id ? 'Второй' : 'Первый', by, ic: flagSign() });
  }
  if (!parts.length) return null;
  parts.push({ v: OTHER, n: 'Другой', by: 'без метки' });
  return modeSwitch(parts, now, set, { label, key: 'mark' });
}

/** Карточка метки, которая стоит: на ком она, перенести, снять. @param {any} ctx @param {any} m запись state.act */
export function markSheet(ctx, m) {
  const spell = m.src === 'spell', rec = actRec(ctx.rules, m), on = foesOn(ctx, m), f = on[0], ref = `${spell ? 'spell' : 'act'}:${m.id}`;
  const text = spell ? spellTexts[m.id] : actText(rec || m.id);
  ctx.drawer.push({
    title: rec?.n || m.id, stay: { 'foe.name': 'имя записывается само, когда из поля ушли' }, sub: m.conc ? 'метка стоит · концентрация' : 'метка стоит',
    body: (/** @type {HTMLElement} */ box) => {
      const out = el('div', 'ft-note');
      const run = (/** @type {any} */ cmd) => {
        const r = ctx.play(cmd);
        if (r.no) { noLine(ctx, out, r.no, () => { ctx.redraw(); ctx.drawer.hide(); }); return; }
        ctx.ui.foe = undefined;
        ctx.redraw();
        ctx.drawer.hide();
      };
      for (const f of on) {
        const who = el('div', 'mark-who');
        const name = textField({ hint: on.length > 1 ? `${f === on[0] ? 'Первый' : 'Второй'}: кто это?` : 'Кто это? Можно не писать', label: on.length > 1 ? `На ком метка, ${f === on[0] ? 'первый' : 'второй'}` : 'На ком метка', value: foeName(f), max: 24 });
        name.enterKeyHint = 'done';
        name.addEventListener('change', () => { const n = name.value.trim(); ctx.play({ t: 'foe.name', foe: f.id, n: n || 'Враг' }); ctx.redraw(); });
        name.addEventListener('keydown', (e) => { if (e.key === 'Enter') name.blur(); });
        who.append(flagSign(), name);
        box.append(who);
      }
      sayMarked(box, text?.s || rec?.note || '');
      const reward = (ctx.sheet.acts || []).find((/** @type {any} */ a) => a.when === 'kill' && ctx.rules.acts.get(a.id)?.a?.ends === m.id);
      const gain = spell ? spellGist(ctx, rec) : '', move = moveCost(ctx.sheet, rec?.eff), kind = rec?.eff?.foe || {};
      sayMarked(box, [gain && /\d/.test(gain) ? `По ${on.length > 1 ? 'каждому из двоих' : 'отмеченному врагу'}: ${gain.replace(/^\+/, 'ещё ')}.` : '',
        move ? `Враг упал: метка переходит на другого${move === 'bonus' ? ' бонусным действием, но не раньше следующего вашего хода' : ''}${spell ? ', ячейка не тратится' : ''}${reward ? ', но тогда хиты за его смерть не возвращаются' : ''}.` : ''].filter(Boolean).join(' '));
      box.append(moreBtn(() => descSheet(ctx, ref), { away: true }));
      const bar = actsOf(box);
      // перенос: враг упал, и метка той же кнопкой переходит на нового (цена хода у неё своя)
      // метка на двоих: у каждого своя кнопка, она говорит, кто упал
      const fell = (/** @type {any} */ x) => (on.length < 2 ? 'Враг упал: на другого' : `Упал ${foeName(x) || (x === on[0] ? 'первый' : 'второй')}: на другого`);
      if (move) for (const x of on) bar.append(useBtn(() => run({ t: 'mark.move', id: m.id, from: x.id, foe: 'new', down: true }), { label: fell(x), say: COST_WORDS[move] || '' }));
      // за смерть отмеченного положена награда (Проклятие Ведьмовского клинка: хиты): берут её вместо переноса, метка кончается
      if (reward) {
        const label = 'Враг упал: вернуть хиты', take = () => run({ t: 'use', act: reward.id });
        bar.append(move ? softBtn(label, take) : useBtn(take, { label }));
      }
      // метка на одного врага: упал он, кончилась и она
      else if (kind.end === 'down' || (kind.move && !reward)) bar.append(useBtn(() => run(kind.end === 'down' ? { t: 'foe.down', foe: f.id } : { t: 'act.end', id: m.id }), { label: on.length > 1 ? 'Оба упали' : 'Враг упал' }));
      // метка, которую ставят заново (Добыча убийцы): прежняя снимается сама
      else if (!spell && (ctx.sheet.acts || []).some((/** @type {any} */ a) => a.id === m.id)) bar.append(useBtn(() => run({ t: 'use', act: m.id, opts: { foe: 'new' } }), { label: 'Отметить другого' }));
      bar.append(softBtn('Снять метку', () => run(m.conc ? { t: 'conc.drop' } : { t: 'act.end', id: m.id })), out);
    },
  });
}
