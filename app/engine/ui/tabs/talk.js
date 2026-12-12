// Вкладка «Общение» (этап C2): всё для разговора на одном экране без прокрутки.
// Сверху режим броска (общий с «Персонажем»), пять навыков разговора и пассивная проницательность строками одной карточки,
// ниже магия в разговоре (заклинания с пометкой where: 'talk'), языки и характер героя.
// Нажатие сначала показывает, что это; бросок или заклинание — кнопкой из шторки.

import { SKILLS, LANGS, ABOUT, ALIGNMENTS } from '../../format/dict.js';
import { surgeAsk } from '../surge.js';
import { slotsSheet } from '../fix.js';
import { spellTexts } from '../../../texts/ru/spells/index.js';
import { featText as ownFeatText, optionTexts, talkHints } from '../../../texts/ru/features/index.js';
import { backgroundTexts } from '../../../texts/ru/backgrounds/index.js';
import { raceFeatText } from '../../../texts/ru/races/index.js';
import { icon } from '../icons.js';
import { signed, plural, roman, spellFacts } from '../words.js';
import { el, btn, say, sayMarked, rollSheet, fitLabels, heroPic, modeRow } from './parts.js';

/** Навыки разговора в порядке важности: что на уме у собеседника, потом как на него повлиять. */
const TALK_SKILLS = [
  { id: 'insight', hint: 'понять, лжёт ли собеседник',
    text: 'Понять, что у собеседника на уме: говорит ли он правду, что чувствует, что задумал. Мастер называет сложность или сравнивает ваш бросок с Обманом собеседника.' },
  { id: 'persuasion', hint: 'уговорить по-хорошему',
    text: 'Уговорить честно: доводами, тактом, добрым словом. Годится для торга, просьбы, примирения, речи перед толпой.' },
  { id: 'deception', hint: 'соврать убедительно',
    text: 'Сказать неправду так, чтобы поверили: соврать, недоговорить, выдать себя за другого. Собеседник может ответить своей Проницательностью.' },
  { id: 'intimidation', hint: 'надавить угрозой',
    text: 'Добиться своего угрозой: словом, видом, показом силы. Помогает, когда уговоры не действуют, но собеседник это запомнит.' },
  { id: 'performance', hint: 'песня, рассказ, игра',
    text: 'Развлечь людей: спеть, сыграть, рассказать историю, станцевать. Чем выше бросок, тем сильнее отклик слушателей.' },
];

/** Сколько заклинаний разговора видно сразу; остальные — в шторке «все ›». */
const SPELLS_ON_SCREEN = 4;

/**
 * @param {HTMLElement} pane
 * @param {import('../sheet.js').SheetCtx} ctx
 */
export function mountTalk(pane, ctx) {
  const s = ctx.sheet;
  const box = el('div', 'talk');
  pane.append(box);

  // 1. Шапка страницы: портрет, имя и режим броска (общий для всего листа).
  const top = el('div', 'tk-top');
  const right = el('div', 'tk-top-r');
  right.append(el('div', 'ch-name', ctx.hero.who?.name || 'Герой'), modeRow(ctx, () => ctx.redraw()));
  top.append(heroPic(ctx), right);
  box.append(top);
  fitLabels(right, '.ch-name', '--who-fit', () => right.clientWidth - 22);

  // 2. Навыки разговора и пассивная проницательность: одна карточка, по строке на навык.
  const sk = el('div', 'tk-skills');
  for (const x of TALK_SKILLS) sk.append(skillRow(ctx, x));
  const pas = btn('tk-row tk-pas', () => ctx.drawer.show({
    title: 'Пассивная проницательность', sub: `${s.passive.insight}`,
    body: (b) => say(b, `Работает без броска. Когда вы не ищете ложь нарочно, мастер сравнивает с этим числом Обман собеседника: если его Обман ниже, вы замечаете неладное.\nОткуда: 10 + Проницательность ${signed(s.skills.insight.v)}${s.passive.insight - 10 - s.skills.insight.v ? `, прочее ${signed(s.passive.insight - 10 - s.skills.insight.v)}` : ''}.`),
  }));
  pas.dataset.skill = 'passive-insight';
  pas.append(el('b', 'tk-row-v', `${s.passive.insight}`), el('i', 'tk-eye'), rowText('Чутьё на ложь'), el('i', 'tk-pic tk-pic-lie'));
  sk.append(pas);
  box.append(sk);
  // Имена навыков одним размером: «Проницательность» на узком телефоне не вылезает из строки.
  fitLabels(sk, '.tk-row-n', '--tk-fit', (n) => /** @type {HTMLElement} */ (n.parentElement).clientWidth);

  // 3. Умения для разговора (выбор Алексея 2026-12-05) и магия в разговоре.
  // На телефоне блоки идут друг под другом; на широком экране — правой колонкой.
  const side = el('div', 'tk-side');
  const feats = talkFeats(ctx);
  if (feats.length) side.append(featsBlock(ctx, feats));
  const spells = talkSpells(ctx);
  if (spells.length) side.append(magicBlock(ctx, spells));

  // 4. Языки и характер: одна строка.
  const foot = el('div', 'row tk-foot');
  foot.append(langsBtn(ctx), aboutBtn(ctx));
  side.append(foot);
  box.append(side);
}

/** Строка навыка: точка владения, имя и для чего, прибавка справа. */
function skillRow(ctx, x) {
  const s = ctx.sheet;
  const sk = s.skills[x.id];
  const def = SKILLS[x.id];
  const b = btn('tk-row', () => rollSheet(ctx, {
    title: def.n, sub: `${signed(sk.v)} · ${{ cha: 'Харизма', wis: 'Мудрость' }[/** @type {'cha'|'wis'} */ (def.ab)] || def.ab}`,
    text: x.text,
    rows: [{ n: `Бросить: ${def.n}`, v: sk.v, prof: sk.prof, cmd: { t: 'roll.check', ab: def.ab, skill: x.id } }],
  }));
  b.dataset.skill = x.id;
  // восковая печать с прибавкой, отметка владения, имя, рисунок навыка (пояснения убраны, слова Алексея 2026-12-11)
  b.append(el('b', 'tk-row-v', signed(sk.v)), el('i', 'prof prof-' + String(sk.prof).replace('.', '_')), rowText(def.n), el('i', 'tk-pic sk-' + x.id));
  return b;
}

/** Имя строки (подпись под именем — только если дана). @param {string} n @param {string} [h] */
function rowText(n, h) {
  const t = el('span', 'tk-row-t');
  t.append(el('span', 'tk-row-n', n));
  if (h) t.append(el('span', 'tk-row-h', h));
  return t;
}

/** Кто дал умение: подпись в шторке. */
const FEAT_FROM = { bg: 'умение предыстории', race: 'особенность расы', class: 'умение класса', subclass: 'умение подкласса', common: 'умение класса', feat: 'черта', option: 'приём' };

/**
 * Полный текст умения: предыстория и раса — тексты этапа E5, приём — варианты групп (метамагия, стили, воззвания…), остальное — умения класса.
 * @param {{id:string, kind:string, from:string}} f
 */
export const featText = (f) => {
  if (f.kind === 'bg') return backgroundTexts[f.id];
  if (f.kind === 'race') return raceFeatText(String(f.from).split('/')[0], f.id);
  if (f.kind === 'option') return optionTexts[f.id];
  return ownFeatText(f.id, f.from);
};

/** Умения героя с пометкой «для разговора» и своим текстом: предыстория первой, дальше раса, класс, приёмы. */
export function talkFeats(ctx) {
  const order = ['bg', 'race', 'class', 'subclass', 'common', 'feat', 'option'];
  /** @type {Map<string, any>} */
  const seen = new Map();
  for (const f of ctx.sheet.feats || []) {
    if (!f.where?.includes('talk') || seen.has(f.id) || !featText(f)) continue;
    seen.set(f.id, f);
  }
  return [...seen.values()].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
}

/** Сколько умений видно сразу: на низком экране меньше, остальные — в шторке «все ›». */
const featsOnScreen = () => (matchMedia('(max-height: 700px)').matches ? 2 : 4);

/** Блок «Умения для разговора»: карточки, нажатие показывает, что умение делает. */
export function featsBlock(ctx, feats) {
  const block = el('section', 'tk-feats');
  block.append(el('h2', 'tk-title', 'Умения для разговора'));
  const grid = el('div', 'tk-spells');
  const max = featsOnScreen();
  const shown = feats.length > max ? feats.slice(0, max - 1) : feats;
  for (const f of shown) grid.append(featCard(ctx, f));
  if (shown.length < feats.length) {
    const more = btn('tk-sp tk-more', () => ctx.drawer.show({
      title: 'Умения для разговора', sub: `${feats.length} ${plural(feats.length, 'умение', 'умения', 'умений')}`,
      body: (b) => {
        const list = el('div', 'tk-list');
        for (const f of feats) list.append(featCard(ctx, f));
        b.append(list);
      },
    }));
    more.append(el('span', 'tk-sp-n', `ещё ${feats.length - shown.length}`), el('span', 'tk-sp-h', 'все ›'));
    grid.append(more);
  }
  block.append(grid);
  return block;
}

/** Карточка умения: имя и короткая подпись (talkHints); в шторке полный текст. */
export function featCard(ctx, f) {
  const t = featText(f);
  const b = btn('tk-sp tk-ft', () => ctx.drawer.show({
    title: f.n, sub: FEAT_FROM[/** @type {keyof typeof FEAT_FROM} */ (f.kind)] || '',
    body: (box) => { sayMarked(box, t?.f || t?.s || ''); if (t?.up) sayMarked(box, t.up); },
  }));
  b.dataset.feat = f.id;
  b.append(el('span', 'tk-sp-n', f.n), el('span', 'tk-sp-h', talkHints[f.id] || t?.s || ''));
  return b;
}

/** Заклинания героя с пометкой «для разговора»: заговоры первыми, дальше по кругу. */
export function talkSpells(ctx) {
  /** @type {Map<string, any>} */
  const seen = new Map();
  for (const sp of ctx.sheet.spells) {
    const rec = ctx.rules.spells.get(sp.id);
    if (!rec?.where?.includes('talk') || seen.has(sp.id)) continue;
    seen.set(sp.id, { sp, rec });
  }
  return [...seen.values()].sort((a, b) => a.rec.lvl - b.rec.lvl || a.rec.n.localeCompare(b.rec.n, 'ru'));
}

/** Блок «Магия в разговоре»: сложность, ячейки, карточки заклинаний. */
export function magicBlock(ctx, spells) {
  const s = ctx.sheet;
  const block = el('section', 'tk-magic');
  const head = el('div', 'tk-mhead');
  head.append(el('h2', 'tk-title', 'Магия в разговоре'));
  const dc = spells.find((x) => x.sp.dc)?.sp.dc ?? s.spellcasting?.[0]?.dc;
  if (dc) {
    const d = btn('tk-dc', () => ctx.drawer.show({
      title: 'Сложность заклинаний', sub: `${dc}`,
      body: (b) => say(b, 'Столько собеседник должен выбросить на спасброске, чтобы устоять перед вашим заклинанием.'),
    }));
    d.append(el('span', '', 'сложность'), el('b', '', `${dc}`));
    head.append(d);
  }
  block.append(head);

  const slots = (s.slots || []).filter((/** @type {any} */ x) => x.max > 0);
  if (slots.length && spells.some((x) => x.rec.lvl > 0)) block.append(slotsRow(ctx, slots));

  const grid = el('div', 'tk-spells');
  const shown = spells.length > SPELLS_ON_SCREEN ? spells.slice(0, SPELLS_ON_SCREEN - 1) : spells;
  for (const x of shown) grid.append(spellCard(ctx, x));
  if (shown.length < spells.length) {
    const more = btn('tk-sp tk-more', () => ctx.drawer.show({
      title: 'Магия в разговоре', sub: `${spells.length} ${plural(spells.length, 'заклинание', 'заклинания', 'заклинаний')}`,
      body: (b) => {
        const list = el('div', 'tk-list');
        for (const x of spells) list.append(spellCard(ctx, x));
        b.append(list);
      },
    }));
    more.append(el('span', 'tk-sp-n', `ещё ${spells.length - shown.length}`), el('span', 'tk-sp-h', 'все ›'));
    grid.append(more);
  }
  block.append(grid);
  return block;
}

/** Ячейки кругов: римская цифра и ромбики; нажатие — поправить вручную. @param {any} ctx @param {any[]} slots */
export function slotsRow(ctx, slots) {
  const row = btn('tk-slots', () => slotsSheet(ctx));
  row.setAttribute('aria-label', 'Ячейки заклинаний');
  for (const x of slots) {
    const g = el('span', 'tk-slot');
    g.append(el('b', '', roman(x.lvl)));
    const pips = el('span', 'pips');
    for (let i = 0; i < x.max; i++) {
      const p = el('i', 'pip pip-gem');
      if (i >= x.left) p.classList.add('is-spent');
      pips.append(p);
    }
    g.append(pips);
    row.append(g);
  }
  return row;
}

/** Карточка заклинания: круг, имя, чем накладывается. */
function spellCard(ctx, x) {
  const { rec } = x;
  const b = btn('tk-sp', () => spellSheet(ctx, x));
  b.dataset.spell = rec.id;
  const n = el('span', 'tk-sp-n');
  if (rec.lvl) n.append(el('i', 'tk-lvl', roman(rec.lvl)));
  n.append(rec.n);
  const tags = [rec.lvl ? `ячейка ${roman(rec.lvl)} круга` : 'заговор'];
  if (x.sp.how === 'innate' && x.sp.res) tags[0] = 'раз до отдыха';
  if (rec.conc) tags.push('концентрация');
  if (rec.ritual) tags.push('ритуал');
  b.append(n, el('span', 'tk-sp-h', tags.join(' · ')));
  return b;
}

/** Шторка заклинания: что делает, основа словами, наложить кнопкой. */
export function spellSheet(ctx, x) {
  const { rec } = x;
  const t = spellTexts[rec.id];
  const f = spellFacts(rec, ctx.sheet.attacks?.find((/** @type {any} */ a) => a.with === rec.id)?.far);
  ctx.drawer.show({
    title: rec.n, sub: [rec.lvl ? `${roman(rec.lvl)} круг` : 'заговор', rec.conc ? 'концентрация' : '', rec.ritual ? 'ритуал' : ''].filter(Boolean).join(' · '),
    body: (box) => {
      const facts = el('dl', 'tk-facts');
      for (const [k, v] of [['Время', f.time], ['Дальность', f.range], ['Длительность', f.dur], ['Компоненты', f.comp]]) {
        if (!v) continue;
        facts.append(el('dt', '', k), el('dd', '', v));
      }
      box.append(facts);
      if (t?.f) sayMarked(box, t.f);
      else if (t?.s) sayMarked(box, t.s);
      if (t?.up) sayMarked(box, t.up);
      castButtons(ctx, x, box);
    },
  });
}

/** Кнопки «наложить»: заговор — одна; заклинание круга — по одной на каждый круг с ячейками. После наложения кнопки пересобираются (ячеек стало меньше). */
function castButtons(ctx, x, box) {
  const { rec, sp } = x;
  const wrap = el('div', 'tk-cast');
  const out = el('p', 'drawer-foot tk-cast-out');
  box.append(wrap, out);
  const fill = () => {
    wrap.replaceChildren();
    /** @param {string} label @param {any} cmd */
    const add = (label, cmd) => {
      const go = btn('go', () => {
        const r = ctx.play(cmd);
        if (r.no) { out.textContent = r.no.n; return; }
        const spent = cmd.slot ? ` Потрачена ячейка ${roman(cmd.slot)} круга.` : '';
        out.textContent = `${rec.n}: наложено.${spent}`;
        ctx.redraw();
        fill();
        if (r.out.cast?.surgeAsk) out.append(surgeAsk(ctx));
      });
      go.textContent = label;
      wrap.append(go);
    };
    if (!rec.lvl || (sp.how === 'innate' && !sp.res)) add('Наложить', { t: 'cast', spell: rec.id });
    else if (sp.how === 'innate' && sp.res) {
      if (ctx.sheet.res[sp.res]?.left) add('Наложить (раз до отдыха)', { t: 'cast', spell: rec.id, via: 'res' });
    }
    if (rec.lvl && sp.how !== 'innate') {
      for (const sl of ctx.sheet.slots || []) {
        if (sl.lvl < rec.lvl || !sl.left) continue;
        add(`Ячейкой ${roman(sl.lvl)} круга · осталось ${sl.left}`, { t: 'cast', spell: rec.id, via: 'slot', slot: sl.lvl });
      }
    }
    if (!wrap.childElementCount) {
      const why = el('p', 'drawer-foot', 'Ячеек нужного круга не осталось. Они вернутся после долгого отдыха на «Персонаже».');
      wrap.append(why);
    }
  };
  fill();
}

/** Языки: короткой строкой; в шторке — что значит владеть языком. */
export function langsBtn(ctx) {
  const names = (ctx.sheet.langs || []).map((/** @type {string} */ id) => LANGS[id] || id);
  const b = btn('tk-f tk-langs', () => ctx.drawer.show({
    title: 'Языки', sub: names.join(', '),
    body: (box) => {
      say(box, 'На этих языках вы говорите, читаете и пишете. Чужую речь без общего языка поймёт только магия: например, заклинания «Понимание языков» и «Языки».');
      const list = el('div', 'tk-chips');
      for (const n of names) list.append(el('span', 'tk-chip', n));
      box.append(list);
    },
  }));
  b.append(icon('tab-talk', 'tk-f-ic'));
  const t = el('span', 'tk-f-t');
  t.append(el('span', 'tk-f-n', 'Языки'), el('span', 'tk-f-v', names.join(', ')));
  b.append(t);
  return b;
}

/** Характер: мировоззрение и четыре поля своими словами; правка в шторке. */
export function aboutBtn(ctx) {
  const who = ctx.hero.who || {};
  const filled = Object.keys(ABOUT).filter((k) => who.about?.[k]).length;
  const b = btn('tk-f tk-about', () => aboutSheet(ctx));
  b.append(icon('tab-char', 'tk-f-ic'));
  const t = el('span', 'tk-f-t');
  t.append(el('span', 'tk-f-n', 'Характер'),
    el('span', 'tk-f-v', [ALIGNMENTS[who.align] || '', filled ? `записано ${filled} из 4` : 'впишите черты'].filter(Boolean).join(' · ')));
  b.append(t);
  return b;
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
