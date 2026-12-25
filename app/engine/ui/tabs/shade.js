// ЧУЖАЯ ТЕНЬ (Коллегия шёпотов): одна плитка «Чужая тень» на «Бое», окно говорит, что с тенью сейчас: поймать, надеть, снять
// (показ одобрен Алексеем 2026-12-25). Чей это облик и что о нём знаю, пишет игрок; записи хранит ядро (core/shades.js),
// их же показывает «Отыгрыш», и прежние облики остаются там.
import { CATCH, WEAR, SHADE_KNOW_MAX, SHADE_N_MAX, shadeOf } from '../../core/shades.js';
import { textArea, textField } from '../fields.js';
import { partHead } from '../heads.js';
import { el, useBtn, softBtn, p, note, foot, win, go, row, keep, actOf, hasFeat } from './own-kit.js';

const nameField = (/** @type {string} */ v) => textField({ hint: 'Например: капитан стражи', label: 'Чей это облик', max: SHADE_N_MAX, value: v, cls: 'so-inp' });

/** Поля записи: имя и рассказ; записываются, когда из поля ушли. @param {any} ctx @param {number} i @param {{n: string, know: string}} s */
function noteFields(ctx, i, s) {
  const f = nameField(s.n), k = textArea({ hint: 'Где живёт, кого любит, о чём любит поговорить', label: 'Что я о нём знаю', max: SHADE_KNOW_MAX, value: s.know, cls: 'so-inp', rows: 4 });
  let was = `${s.n}\n${s.know}`;
  const save = () => {
    const now = `${f.value.trim()}\n${k.value.trim()}`;
    if (now === was) return;
    was = now;
    if (!ctx.play({ t: 'shade.note', i, n: f.value, know: k.value }).no) ctx.redraw();
  };
  f.addEventListener('change', save);
  k.addEventListener('change', save);
  return { save, els: [p('Чей это облик', 'so-l'), f, p('Что я о нём знаю', 'so-l'), k] };
}

/** Окно «Чужая тень». @param {any} ctx */
export function shadeSheet(ctx) {
  const { at, now } = shadeOf(ctx.hero), res = ctx.sheet.res?.[CATCH];
  win(ctx, 'Чужая тень', at === 'worn' ? 'облик на вас' : at ? 'тень при вас' : 'реакция', (box, top, out) => {
    const again = () => shadeSheet(ctx);
    if (!now) {
      const f = nameField(''), left = !res || res.left > 0;
      box.append(p('Рядом, в 30 футах, умер человек или другой гуманоид. Вы можете поймать его тень, а потом надеть его облик.'));
      if (left) box.append(p('Чья она? Можно вписать и потом.', 'so-l'), f);
      top.append(left ? useBtn(() => go(ctx, out, { t: 'use', act: CATCH, opts: { name: f.value.trim() } }, { again }), { label: 'Поймать тень' }) : p('Тень сегодня уже ловили. Снова можно после любого отдыха.', 'gr-todo'),
        foot('Реакция. Тень останется до долгого отдыха или пока вы её не наденете.'));
      return;
    }
    const { save, els } = noteFields(ctx, 0, now);
    if (at === 'worn') box.append(keep('Вы выглядите как он, живой и здоровый', 'Держится час. Заподозрили? Их Проницательность против вашего Обмана, и к нему ещё +5.'));
    box.append(...els, note(at === 'worn' ? 'Эта запись лежит и в «Отыгрыше».' : 'Мастер расскажет то, чем он поделился бы со случайным знакомым. Секретов тень не выдаст.'));
    if (at === 'worn') top.append(useBtn(() => { save(); go(ctx, out, { t: 'act.end', id: WEAR }, { again }); }, { label: 'Снять облик' }), foot('Бонусное действие. Тень уйдёт насовсем, запись о нём останется.'));
    else top.append(useBtn(() => { save(); go(ctx, out, { t: 'use', act: WEAR }, { again }); }, { label: 'Надеть облик' }), foot('Действие. Держится час.'));
  });
}

/** Прежний облик: исправить запись или убрать. @param {any} ctx @param {{n: string, know: string, i: number}} s */
function oldSheet(ctx, s) {
  win(ctx, s.n || 'Без имени', 'этот облик был раньше', (box, top, out) => {
    box.append(...noteFields(ctx, s.i, s).els);
    top.append(softBtn('Убрать запись', () => { go(ctx, out, { t: 'shade.drop', i: s.i }); }));
  });
}

/** «Отыгрыш»: чей облик и что о нём знаю. @param {any} ctx @returns {HTMLElement | null} */
export function shadeTalk(ctx) {
  const { at, now, was } = shadeOf(ctx.hero);
  if (!now && !was.length && !(hasFeat(ctx, WEAR) && actOf(ctx, CATCH))) return null;
  const box = el('section', 'rl-help shade-talk'), open = () => shadeSheet(ctx);
  box.append(partHead('Чужой облик', { s: true }));
  const list = el('div', 'as-rows');
  if (now) list.append(row(now.n || 'Без имени', at === 'worn' ? 'на вас' : 'тень при вас', now.know || 'Запишите, что о нём знаете: пригодится в разговоре.', open, at === 'worn' ? 'is-on' : ''));
  for (const s of was) list.append(row(s.n || 'Без имени', 'было раньше', s.know, () => oldSheet(ctx, s)));
  if (!list.children.length) list.append(row('Тени нет', '', 'Поймаете, и здесь появится, чей облик и что вы о нём знаете.', open));
  box.append(list);
  return box;
}
