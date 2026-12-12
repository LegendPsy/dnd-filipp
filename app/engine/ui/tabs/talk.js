// Вкладка «Отыгрыш» (была «Общение», новое наполнение 2026-12-12, вариант Д): кто герой и как его играть, на одном экране.
// Броски разговора живут в левой шторке, умения и заклинания — в правой, поэтому здесь их нет:
// «Откуда я» (раса и предыстория одной фразой, полностью по нажатию), мировоззрение простыми словами,
// характер четырьмя полями на виду, чутьё на ложь и языки, заметки игрока (имена, места, обещания) на остаток экрана.

import { LANGS, ABOUT, ALIGNMENTS } from '../../format/dict.js';
import { backgroundTexts } from '../../../texts/ru/backgrounds/index.js';
import { raceTexts } from '../../../texts/ru/races/index.js';
import { el, btn, say, sayMarked, fitLabels, heroPic } from './parts.js';

/** Мировоззрение простыми словами: как герой обычно поступает (свои слова по правилам 2014). */
const ALIGN_WHY = /** @type {Record<string, string>} */ ({
  lg: 'Держит слово, чтит закон и помогает тем, кто в беде.',
  ng: 'Делает добро, как умеет, без оглядки на правила.',
  cg: 'Делает добро по совести, а приказы и законы ему не указ.',
  ln: 'Порядок, традиция и данное слово важнее чувств.',
  n: 'Сторонится крайностей и поступает по обстоятельствам.',
  cn: 'Своя свобода дороже всего; поступает, как подскажет настроение.',
  le: 'Берёт своё, но по правилам и через иерархию.',
  ne: 'Делает что угодно ради выгоды, без жалости и без правил.',
  ce: 'Действует по прихоти, жестоко и не думая о других.',
});

/**
 * @param {HTMLElement} pane
 * @param {import('../sheet.js').SheetCtx} ctx
 */
export function mountTalk(pane, ctx) {
  const s = ctx.sheet;
  const hero = ctx.hero;
  const box = el('div', 'talk role');
  pane.append(box);

  // 1. Шапка: портрет, имя, раса · предыстория
  const race = ctx.rules.races?.get?.(hero.build?.race);
  const bg = ctx.rules.backgrounds?.get?.(hero.build?.bg);
  const top = el('div', 'tk-top');
  const right = el('div', 'tk-top-r');
  right.append(el('div', 'ch-name', hero.who?.name || 'Герой'), el('div', 'who-sub', [race?.n, bg?.n].filter(Boolean).join(' · ')));
  top.append(heroPic(ctx), right);
  box.append(top);
  fitLabels(right, '.ch-name', '--who-fit', () => right.clientWidth - 22);

  // 2. Откуда я: раса и предыстория одной фразой; полный текст по нажатию
  const origin = el('section', 'ch-card rp-origin');
  origin.append(el('h2', 'ch-h', 'Откуда я'));
  for (const [n, t] of /** @type {[string|undefined, any][]} */ ([[race?.n, raceTexts[hero.build?.race]], [bg?.n, backgroundTexts[hero.build?.bg]]])) {
    if (!n || !t?.s) continue;
    const b = btn('ch-pr rp-or', () => ctx.drawer.show({ title: n, body: (x) => sayMarked(x, t.f || t.s) }));
    b.append(el('span', 'ch-pr-n', n), el('span', 'ch-pr-v', t.s));
    origin.append(b);
  }
  if (origin.childElementCount > 1) box.append(origin);

  // 3. Как я поступаю: мировоззрение простыми словами
  const al = hero.who?.align;
  if (al && ALIGN_WHY[al]) {
    const b = btn('ch-card rp-btn rp-align', () => ctx.drawer.show({
      title: ALIGNMENTS[al],
      body: (x) => say(x, `${ALIGN_WHY[al]}\nМировоззрение подсказывает, как герой обычно поступает. Это не запрет: можно сыграть иначе, если есть причина.`),
    }));
    b.append(el('span', 'rp-btn-n', ALIGNMENTS[al]), el('span', 'rp-btn-v', ALIGN_WHY[al]));
    box.append(b);
  }

  // 4. Характер: четыре поля на виду; нажатие — вписать
  const who = hero.who || {};
  const about = btn('ch-card rp-about', () => aboutSheet(ctx));
  const ah = el('div', 'rp-hrow');
  ah.append(el('h2', 'ch-h', 'Характер'), el('span', 'rp-hn', 'нажмите, чтобы вписать'));
  about.append(ah);
  for (const [k, n] of Object.entries(ABOUT)) {
    const r = el('div', 'ch-pr');
    r.dataset.about = k;
    r.append(el('span', 'ch-pr-n', n), el('span', 'ch-pr-v' + (who.about?.[k] ? '' : ' is-empty'), who.about?.[k] || 'впишите'));
    about.append(r);
  }
  box.append(about);

  // 5. Разговор без броска: чутьё на ложь и языки
  const two = el('div', 'rp-two');
  const lie = btn('ch-card rp-btn rp-lie', () => ctx.drawer.show({
    title: 'Чутьё на ложь', sub: `${s.passive.insight}`,
    body: (x) => say(x, 'Пассивная проницательность. Когда вы не ищете ложь нарочно, мастер сравнивает с этим числом Обман собеседника: если его Обман ниже, вы замечаете неладное.'),
  }));
  lie.append(el('span', 'rp-btn-n', `Чутьё на ложь ${s.passive.insight}`), el('span', 'rp-btn-v', 'замечаете без броска'));
  const langs = (s.langs || []).map((/** @type {string} */ id) => LANGS[id] || id);
  const lg = btn('ch-card rp-btn tk-langs', () => ctx.drawer.show({
    title: 'Языки', sub: langs.join(', '),
    body: (x) => say(x, 'На этих языках вы говорите, читаете и пишете. Чужую речь без общего языка поймёт только магия: например, заклинания «Понимание языков» и «Языки».'),
  }));
  lg.append(el('span', 'rp-btn-n', 'Языки'), el('span', 'rp-btn-v', langs.join(', ')));
  two.append(lie, lg);
  box.append(two);

  // 6. Заметки: остаток экрана
  box.append(notesCard(ctx));
}

/** Заметки игрока: имена, места, обещания, долги. Видно сколько влезет, целиком и правка — в шторке. @param {any} ctx */
function notesCard(ctx) {
  const text = ctx.hero.who?.about?.notes || '';
  const b = btn('ch-card rp-notes', () => notesSheet(ctx));
  const h = el('div', 'rp-hrow');
  h.append(el('h2', 'ch-h', 'Заметки'), el('span', 'rp-hn', text ? 'дописать' : '+ записать'));
  const body = el('div', 'rp-notes-t' + (text ? '' : ' is-empty'), text || 'Имена, места, обещания, долги');
  b.append(h, body);
  return b;
}

/** Шторка заметок: поле во весь рост, «Сохранить» пишет через ядро (who.about, k = notes). @param {any} ctx */
function notesSheet(ctx) {
  ctx.drawer.show({
    title: 'Заметки', sub: 'для себя, по ходу игры',
    body: (box) => {
      const ta = /** @type {HTMLTextAreaElement} */ (el('textarea', 'tk-ta rp-notes-ta'));
      ta.name = 'notes';
      ta.rows = 10;
      ta.maxLength = 3000;
      ta.placeholder = 'Кого встретили, что обещали, кому должны, что сказал мастер';
      ta.value = ctx.hero.who?.about?.notes || '';
      const out = el('p', 'drawer-foot');
      const save = btn('go', () => {
        if ((ctx.hero.who?.about?.notes || '') === ta.value.trim()) { out.textContent = 'Нечего записывать: всё как было.'; return; }
        const r = ctx.play({ t: 'who.about', k: 'notes', v: ta.value });
        if (r.no) { out.textContent = r.no.n; return; }
        out.textContent = 'Записано.';
        ctx.redraw();
      });
      save.textContent = 'Сохранить';
      box.append(ta, save, out);
    },
  });
}

/** Шторка характера: предыстория, мировоззрение, четыре поля; «Сохранить» пишет через ядро. */
export function aboutSheet(ctx) {
  const hero = ctx.hero;
  const bg = ctx.rules.backgrounds?.get?.(hero.build?.bg);
  ctx.drawer.show({
    title: 'Характер',
    sub: [bg?.n ? `предыстория: ${bg.n}` : '', ALIGNMENTS[hero.who?.align] || ''].filter(Boolean).join(' · '),
    body: (box) => {
      say(box, 'Каким вы видите героя. Пишите своими словами: это подсказка вам и мастеру в разговоре.');
      const form = el('div', 'tk-form');
      /** @type {Record<string, HTMLTextAreaElement>} */
      const fields = {};
      for (const [k, n] of Object.entries(ABOUT)) {
        const lab = el('label', 'tk-field');
        lab.append(el('span', 'tk-field-n', n));
        const ta = /** @type {HTMLTextAreaElement} */ (el('textarea', 'tk-ta'));
        ta.name = k;
        ta.rows = 2;
        ta.maxLength = 600;
        ta.value = hero.who?.about?.[k] || '';
        fields[k] = ta;
        lab.append(ta);
        form.append(lab);
      }
      const out = el('p', 'drawer-foot');
      const save = btn('go', () => {
        let changed = 0;
        for (const [k, ta] of Object.entries(fields)) {
          if ((ctx.hero.who?.about?.[k] || '') === ta.value.trim()) continue;
          const r = ctx.play({ t: 'who.about', k, v: ta.value });
          if (r.no) { out.textContent = r.no.n; return; }
          changed++;
        }
        out.textContent = changed ? 'Записано.' : 'Нечего записывать: всё как было.';
        if (changed) ctx.redraw();
      });
      save.textContent = 'Сохранить';
      box.append(form, save, out);
    },
  });
}
