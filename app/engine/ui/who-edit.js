// «Имя и портрет» (проверка 2026-12-18: создание обещает «поменять потом», а места в листе не было).
// Открывается из «Настроек» (шестерёнка на портрете) страницей поверх, «Назад» — ровно на шаг.
// Экран ничего не решает сам: проверка и запись — ядро (who.set).

import { el, btn, say } from './tabs/parts.js';
import { shrink } from './portrait.js';

/** @param {any} ctx */
export function whoEditSheet(ctx) {
  /** @param {HTMLElement} box */
  const body = (box) => {
    const who = ctx.hero.who || {};
    const out = el('p', 'drawer-foot');
    /** @param {any} cmd @param {string} done */
    const run = (cmd, done) => {
      const r = ctx.play({ t: 'who.set', ...cmd });
      if (r.no) { out.textContent = r.no.n; return; }
      ctx.redraw();
      ctx.drawer.show({ title: 'Имя и портрет', body: (b) => { body(b); /** @type {HTMLElement} */ (b.querySelector('.drawer-foot')).textContent = done; } });
    };

    // имя
    const lab = el('label', 'tk-field we-name');
    lab.append(el('span', 'tk-field-n', 'Имя героя'));
    const inp = /** @type {HTMLInputElement} */ (el('input', 'tk-ta we-input'));
    inp.type = 'text';
    inp.name = 'name';
    inp.maxLength = 60;
    inp.autocomplete = 'off';
    inp.value = who.name || '';
    lab.append(inp);
    const saveName = btn('go', () => {
      if (inp.value.trim() === (who.name || '')) { out.textContent = 'Имя то же самое: впишите новое.'; return; }
      run({ name: inp.value }, 'Имя записано.');
    });
    saveName.textContent = 'Записать имя';
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') saveName.click(); });

    // портрет
    const pic = el('div', 'we-pic ch-pic');
    if (who.portrait) {
      const img = /** @type {HTMLImageElement} */ (el('img', 'ch-face'));
      img.src = who.portrait;
      img.alt = '';
      pic.append(img);
    } else pic.append(el('span', 'ch-mono', (who.name || '?').trim().charAt(0).toUpperCase()));
    const file = /** @type {HTMLInputElement} */ (el('input'));
    file.type = 'file';
    file.accept = 'image/*';
    file.hidden = true;
    file.addEventListener('change', async () => {
      const f = file.files?.[0];
      if (!f) return;
      const url = await shrink(f, 384);
      if (!url) { out.textContent = 'Эта картинка не открылась: выберите другую.'; return; }
      run({ portrait: url }, 'Портрет записан.');
    });
    const pick = btn('go go-soft', () => file.click());
    pick.textContent = who.portrait ? 'Выбрать другую картинку' : 'Выбрать картинку';
    const row = el('div', 'we-row');
    row.append(pic, el('div', 'we-btns'));
    /** @type {HTMLElement} */ (row.lastChild).append(pick, file);
    if (who.portrait) {
      const del = btn('go go-soft', () => run({ portrait: '' }, 'Портрет убран: на его месте первая буква имени.'));
      del.textContent = 'Убрать портрет';
      /** @type {HTMLElement} */ (row.lastChild).append(del);
    }
    box.append(lab, saveName);
    say(box, 'Портрет стоит в шапке на каждой вкладке.');
    box.append(row, out);
  };
  ctx.drawer.push({ title: 'Имя и портрет', body });
}
