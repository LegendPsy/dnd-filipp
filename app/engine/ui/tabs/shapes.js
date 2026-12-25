// ОБЛИКИ (Дикий облик): плитка «Облики» в «Запасах» (показ одобрен Алексеем 2026-12-25). Здесь о зверях читают и отмечают
// любимых, облик от этого не тратится; превращаются по-прежнему умением «Дикий облик». Каких зверей можно, решает ядро
// (formBeasts), звезда — loved.js.
import { formBeasts } from '../../core/actions.js';
import { signed, MOVE_WORDS } from '../words.js';
import { dice } from '../level-words.js';
import { factBox } from '../nums.js';
import { findBox } from '../fields.js';
import { tray, settle } from '../picks.js';
import { tileEl, tileOf, dmgWord } from '../tile.js';
import { crText, multiCap } from '../form.js';
import { LOVED, love, lovedOf, lovePic, withStar } from '../loved.js';
import { el, softBtn, svg, note, head, win, row, rows, actOf, cap } from './own-kit.js';

const SHAPE = 'wild-shape';
/** Для поиска: без разницы между «е» и «ё», заглавными и строчными. @param {string} t */
const plain = (t) => t.toLowerCase().replace(/ё/g, 'е');
const AB = { str: 'Сила', dex: 'Ловкость', con: 'Телосложение' };

/** Лапа: рисунок плитки «Запасов». */
export const pawPic = () => svg('ow-ic is-full', '0 0 24 24', '<ellipse cx="6" cy="10" rx="2.1" ry="3"/><ellipse cx="10" cy="5.5" rx="2.1" ry="3"/><ellipse cx="14.5" cy="5.5" rx="2.1" ry="3"/><ellipse cx="18.5" cy="10" rx="2.1" ry="3"/><path d="M12.2 11c3 0 6 4.5 5.5 7-.5 2.3-3 1.5-5.5 1.5S7.3 20.3 6.8 18c-.5-2.5 2.4-7 5.4-7z"/>');
/** Есть ли у героя Дикий облик (и в самом облике тоже: читать о зверях можно всегда). @param {any} ctx */
export const hasShapes = (ctx) => (ctx.sheet.feats || []).some((/** @type {any} */ f) => f.id === SHAPE);

/** Звери, доступные герою, сильные первыми. @param {any} ctx @returns {any[]} */
function beasts(ctx) {
  const raw = ctx.rules.acts.get(SHAPE)?.a, form = actOf(ctx, SHAPE)?.form;
  return raw?.form && form ? formBeasts(ctx.rules, raw, form).sort((a, b) => (b.cr ?? 0) - (a.cr ?? 0) || a.n.localeCompare(b.n, 'ru')) : [];
}

/** Окно «Облики»: любимые, поиск, звери по опасности. @param {any} ctx */
export function formsSheet(ctx) {
  const all = beasts(ctx);
  win(ctx, 'Облики', `зверей вам доступно: ${all.length}`, (box) => {
    const host = el('div');
    let q = '';
    /** Список перестроился, а плитка под пальцем осталась на месте. @param {HTMLElement} [cell] */
    const draw = (cell) => {
      const at = cell?.getBoundingClientRect().top || 0, inLove = !!cell?.closest('[data-love]'), list = cell?.closest('.drawer-body');
      const loved = lovedOf(ctx), fit = all.filter((c) => !q || plain(c.n).includes(q));
      host.replaceChildren();
      const part = (/** @type {string} */ t, /** @type {any[]} */ l, /** @type {string} */ place) => {
        if (!l.length) return;
        const g = tray('own.' + place, l.map((c) => withStar(ctx, tileEl(tileOf(ctx, { kind: 'being', c }), () => beastSheet(ctx, c, () => draw()), { cls: 'fm-c' }), c, draw)));
        g.dataset.stay = '';
        if (place === 'loved') g.dataset.love = '';
        host.append(head(t, { count: l.length }), settle(g));
      };
      const mine = all.filter((c) => loved.has(c.id));
      if (!q && mine.length) part(LOVED, mine, 'loved');
      else if (!q) {
        const h = note('Нажмите звезду на плитке зверя: он встанет сюда, а при превращении будет первым.');
        h.classList.add('love-0');
        h.prepend(lovePic(true));
        host.append(head(LOVED), h);
      }
      for (const cr of [...new Set(fit.map((c) => c.cr))]) part(`Опасность ${crText(cr)}`, fit.filter((c) => c.cr === cr), 'beasts');
      if (!fit.length) host.append(note('Такого зверя среди доступных нет.'));
      const now = cell && !inLove ? [...host.querySelectorAll(`[data-being="${cell.dataset.being}"].love-w`)].at(-1) : null;
      if (now && list) list.scrollTop += now.getBoundingClientRect().top - at;
    };
    box.append(note('Нажмите имя, чтобы прочитать о звере: облик от этого не тратится.'),
      findBox('Найти зверя', (t) => { q = plain(t.trim()); draw(); }).el, host);
    draw();
  });
}

/** Зверь целиком. @param {any} ctx @param {any} c @param {() => void} changed отметили или сняли любимого */
function beastSheet(ctx, c, changed) {
  win(ctx, c.n, `зверь, опасность ${crText(c.cr)}`, (box, top) => {
    const speed = Object.entries(c.speed || {}).filter(([, v]) => typeof v === 'number' && v).map(([k, v]) => `${/** @type {any} */ (MOVE_WORDS)[k] || k} ${v}`).join(', ');
    box.append(factBox([
      ['Хиты облика', String(c.hpAvg ?? '')], ['Класс доспеха', String(c.ac ?? '')], ['Движение', speed],
      ...Object.entries(AB).map(([k, n]) => /** @type {[string, string]} */ ([n, c.ab?.[k] === undefined ? '' : `${c.ab[k]} (${signed(Math.floor((c.ab[k] - 10) / 2))})`])),
    ]));
    const acts = c.actions || [], hits = acts.filter((/** @type {any} */ a) => a.hit !== undefined || a.save);
    const many = multiCap(acts.filter((/** @type {any} */ a) => a.multi).map((/** @type {any} */ a) => a.multi), (id) => acts.find((/** @type {any} */ a) => a.id === id)?.n);
    if (hits.length) {
      box.append(head('Чем бьёт'), ...(many ? [many] : []), rows(hits.map((/** @type {any} */ a) => row(a.n, a.hit !== undefined ? signed(a.hit) : '',
        [(a.dmg || []).map((/** @type {any} */ d) => `${dice(d.d)} ${dmgWord(d.t)}`).join(' и '), a.note ? cap(a.note) : ''].filter(Boolean).join('. ')))));
    }
    if (c.traits?.length) box.append(head('Что умеет тело'), rows(c.traits.map((/** @type {any} */ t) => row(t.n, '', cap(t.note || '')))));
    const b = softBtn('', () => { love(ctx, c.id); say(); changed(); });
    b.classList.add('love-go');
    const say = () => { const on = lovedOf(ctx).has(c.id); b.replaceChildren(lovePic(on), on ? 'Убрать из любимых' : 'Сделать любимым'); };
    say();
    top.append(b);
  });
}
