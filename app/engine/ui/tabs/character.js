// Вкладка «Персонаж» (этап C1–C2): главное на одном экране без прокрутки.
// Нажатие сначала показывает, что это и откуда цифра; действие кнопкой из шторки.

import { ABILITIES, ABILITY_NAMES, SKILLS, CONDITIONS } from '../../format/dict.js';
import { conditionTexts } from '../../../texts/ru/features/conditions.js';
import { icon } from '../icons.js';
import { signed, plural, ABILITY_OF } from '../words.js';

/** @param {string} tag @param {string} [cls] @param {string} [text] */
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

/** @param {string} cls @param {() => void} onTap */
function btn(cls, onTap) {
  const b = /** @type {HTMLButtonElement} */ (el('button', cls));
  b.type = 'button';
  b.addEventListener('click', onTap);
  return b;
}

/** Абзац описания в шторке. @param {HTMLElement} box @param {string} text */
function say(box, text) {
  for (const p of text.split('\n')) box.append(el('p', 'drawer-text', p));
}

/**
 * @param {HTMLElement} pane
 * @param {import('../sheet.js').SheetCtx} ctx
 */
export function mountCharacter(pane, ctx) {
  const s = ctx.sheet;
  const grid = el('div', 'char');
  pane.append(grid);

  // 1. Главные числа: хиты, класс доспеха, скорость, инициатива.
  const vit = el('div', 'row vit');
  const hp = s.hp;
  const hpTile = tile('vit-hp', 'Хиты', `${hp.cur}`, `/ ${hp.max}`, () => ctx.drawer.show({
    title: 'Хиты', sub: `${hp.cur} из ${hp.max}${hp.temp ? `, временные ${hp.temp}` : ''}`,
    body: (b) => say(b, 'Сколько урона вы выдержите. На нуле вы падаете без сознания и бросаете спасброски от смерти.\nВременные хиты тратятся первыми и не складываются: из двух источников остаётся больший.'),
  }));
  const bar = el('div', 'hp-bar');
  const fill = el('div', 'hp-fill');
  fill.style.width = `${Math.max(0, Math.min(1, hp.cur / hp.max)) * 100}%`;
  bar.append(fill);
  hpTile.append(bar);
  vit.append(
    hpTile,
    tile('vit-ac', 'Класс доспеха', `${s.ac}`, '', () => ctx.drawer.show({
      title: 'Класс доспеха', sub: `${s.ac}`,
      body: (b) => {
        say(b, 'Чтобы попасть по вам, атакующему нужно выбросить на к20 со своими прибавками столько или больше.');
        say(b, 'Откуда: ' + acWhy(s));
      },
    })),
    tile('vit-speed', 'Скорость', `${s.speed.walk}`, plural(s.speed.walk, 'фут', 'фута', 'футов'), () => ctx.drawer.show({
      title: 'Скорость', sub: `${s.speed.walk} ${plural(s.speed.walk, 'фут', 'фута', 'футов')}`,
      body: (b) => say(b, 'Столько футов вы можете пройти за свой ход. Рывок удваивает путь на этот ход.'),
    })),
    tile('vit-init', 'Инициатива', signed(s.init), '', () => rollSheet(ctx, {
      title: 'Инициатива', sub: signed(s.init),
      text: 'В начале боя каждый бросает к20 с этой прибавкой: у кого больше, тот ходит раньше. Это проверка Ловкости.',
      rows: [{ n: 'Бросить инициативу', v: s.init, cmd: { t: 'roll.init' } }],
    })),
  );
  grid.append(vit);

  // 2. Магия и мастерство: короткая строка.
  const sc = s.spellcasting?.[0];
  const magic = el('div', 'row mag');
  if (sc) {
    magic.append(
      chip('Сложность заклинаний', `${sc.dc}`, () => ctx.drawer.show({
        title: 'Сложность заклинаний', sub: `${sc.dc}`,
        body: (b) => say(b, `Столько цель должна выбросить на спасброске, чтобы устоять перед вашим заклинанием.\nОткуда: 8 + бонус мастерства ${s.pb} + ${ABILITY_NAMES[sc.ab]} ${signed(sc.mod)}.`),
      })),
      chip('Атака заклинанием', signed(sc.atk), () => ctx.drawer.show({
        title: 'Атака заклинанием', sub: signed(sc.atk),
        body: (b) => say(b, `Прибавка к к20, когда заклинание бьёт атакой.\nОткуда: бонус мастерства ${s.pb} + ${ABILITY_NAMES[sc.ab]} ${signed(sc.mod)}.`),
      })),
    );
  }
  magic.append(chip('Бонус мастерства', signed(s.pb), () => ctx.drawer.show({
    title: 'Бонус мастерства', sub: signed(s.pb),
    body: (b) => say(b, 'Прибавляется ко всему, чем вы владеете: навыкам, спасброскам, оружию и заклинаниям. Растёт с уровнем.'),
  })));
  grid.append(magic);

  // 3. Режим броска.
  const mode = el('div', 'row mode');
  mode.setAttribute('role', 'radiogroup');
  for (const [v, n] of /** @type {[number, string][]} */ ([[0, 'Обычный'], [1, 'Преимущество'], [-1, 'Помеха']])) {
    const b = btn('mode-b', () => ctx.setAdv(v));
    b.textContent = n;
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(ctx.adv === v));
    if (ctx.adv === v) b.classList.add('is-on');
    mode.append(b);
  }
  grid.append(mode);

  // 4. Шесть характеристик: значок, модификатор, навыки с владением прямо на карточке.
  const abs = el('div', 'abs');
  for (const ab of ABILITIES) abs.append(abilityCard(ctx, ab));
  grid.append(abs);
  fitNames(abs);

  // 5. Ресурсы: единицы чародейства, поток хаоса, кости хитов, вдохновение.
  const res = el('div', 'row res');
  for (const r of resList(s, ctx.hero)) {
    const b = btn('res-b', () => ctx.drawer.show({ title: r.n, sub: r.sub, body: (box) => say(box, r.text) }));
    b.dataset.res = r.id;
    b.append(icon(r.icon, 'res-ic'));
    const t = el('div', 'res-t');
    t.append(el('div', 'res-n', r.n));
    const pips = el('div', 'pips');
    for (let i = 0; i < r.max; i++) {
      const p = el('i', 'pip pip-' + r.pip);
      if (i >= r.left) p.classList.add('is-spent');
      pips.append(p);
    }
    t.append(pips);
    b.append(t);
    res.append(b);
  }
  grid.append(res);

  // 6. Отдых и состояния одной строкой: место над ними отдано навыкам.
  const rest = el('div', 'row rest');
  rest.append(restBtn(ctx), condBtn(ctx));
  grid.append(rest);
}

/**
 * Имена характеристик одним размером на всех шести карточках: если «Телосложение» не влезает в узкую
 * карточку, все имена чуть уменьшаются (слова не режем и не переносим). Пересчёт при повороте экрана.
 * @param {HTMLElement} abs
 */
function fitNames(abs) {
  const fit = () => {
    if (!abs.isConnected) { removeEventListener('resize', fit); document.fonts?.removeEventListener?.('loadingdone', fit); return; }
    abs.style.removeProperty('--ab-fit');
    let k = 1;
    for (const n of /** @type {NodeListOf<HTMLElement>} */ (abs.querySelectorAll('.ab-n'))) {
      const card = /** @type {HTMLElement} */ (n.parentElement);
      const cs = getComputedStyle(card);
      // место внутри полей карточки, с запасом в 2 точки на округление
      const room = card.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 2;
      if (n.scrollWidth > room) k = Math.min(k, room / n.scrollWidth);
    }
    if (k < 1) abs.style.setProperty('--ab-fit', String(Math.floor(k * 100) / 100));
    // Названия навыков так же: «Уход за животными» целиком в строке, прибавка видна; все строки одним размером.
    abs.style.removeProperty('--sk-fit');
    let f = 1;
    for (const line of /** @type {NodeListOf<HTMLElement>} */ (abs.querySelectorAll('.ab-skl'))) {
      const n = /** @type {HTMLElement} */ (line.querySelector('.ab-skn'));
      const over = line.scrollWidth - line.clientWidth + n.scrollWidth - n.clientWidth;
      if (over > 0) f = Math.min(f, (n.scrollWidth - over - 2) / n.scrollWidth);
    }
    if (f < 1) abs.style.setProperty('--sk-fit', String(Math.floor(f * 100) / 100));
  };
  requestAnimationFrame(fit);
  // Шрифт имён мог ещё не скачаться: подбираем снова, когда он пришёл. data-fit — подобрано с настоящим шрифтом.
  const done = () => { fit(); abs.dataset.fit = '1'; };
  const name = /** @type {HTMLElement | null} */ (abs.querySelector('.ab-n'));
  if (document.fonts && name) {
    document.fonts.addEventListener?.('loadingdone', fit);
    document.fonts.load(getComputedStyle(name).font, name.textContent || 'Т')
      .catch(() => {})
      .then(() => requestAnimationFrame(done));
  } else requestAnimationFrame(done);
  addEventListener('resize', fit);
}

/** Плитка с подписью и числом. */
function tile(cls, label, value, unit, onTap) {
  const b = btn('tile ' + cls, onTap);
  b.append(el('span', 'tile-l', label));
  const v = el('span', 'tile-v');
  v.append(el('b', '', value));
  if (unit) v.append(el('small', '', unit));
  b.append(v);
  return b;
}

/** Короткая плашка «подпись число». */
function chip(label, value, onTap) {
  const b = btn('chip', onTap);
  b.append(el('b', 'chip-v', value), el('span', 'chip-l', label));
  return b;
}

/** Из чего сложен класс доспеха. */
function acWhy(s) {
  const what = { unarmored: 'без доспеха: 10 + Ловкость', armor: 'доспех', shield: 'щит' };
  return (s.acParts || []).map((p) => `${/** @type {any} */ (what)[p.what] || p.what} ${p.v}`).join(', ') || `${s.ac}`;
}

/** Карточка характеристики. */
function abilityCard(ctx, ab) {
  const s = ctx.sheet;
  const card = btn('ab', () => abilitySheet(ctx, ab));
  card.dataset.ab = ab;
  const top = el('div', 'ab-top');
  top.append(el('b', 'ab-mod', signed(s.mod[ab])));
  if (s.saves[ab]?.prof) top.append(el('span', 'ab-save', `спасбросок ${signed(s.saves[ab].v)}`));
  card.append(top, icon(ab, 'ab-ic'), el('div', 'ab-n', ABILITY_NAMES[ab]));
  // Все навыки характеристики сразу, без нажатий: отметка владения, название целиком, прибавка.
  const sk = el('div', 'ab-sk');
  for (const [id, x] of Object.entries(SKILLS)) {
    if (x.ab !== ab) continue;
    const k = s.skills[id];
    const line = el('span', 'ab-skl');
    line.dataset.skill = id;
    if (k.prof) line.classList.add('is-prof');
    line.append(el('i', 'prof prof-' + String(k.prof).replace('.', '_')), el('span', 'ab-skn', x.n), el('b', '', signed(k.v)));
    sk.append(line);
  }
  if (!sk.childElementCount) sk.append(el('span', 'ab-none', 'навыков нет'));
  card.append(sk);
  return card;
}

/** Шторка характеристики: проверка, спасбросок, навыки — бросок по нажатию. */
function abilitySheet(ctx, ab) {
  const s = ctx.sheet;
  /** @type {any[]} */
  const rows = [
    { n: `Проверка ${ABILITY_OF[ab]}`, v: s.checks?.[ab]?.v ?? s.mod[ab], cmd: { t: 'roll.check', ab } },
    { n: `Спасбросок ${ABILITY_OF[ab]}`, v: s.saves[ab].v, prof: s.saves[ab].prof ? 1 : 0, cmd: { t: 'roll.save', ab } },
  ];
  for (const [id, x] of Object.entries(SKILLS)) {
    if (x.ab !== ab) continue;
    rows.push({ n: x.n, v: s.skills[id].v, prof: s.skills[id].prof, cmd: { t: 'roll.check', ab, skill: id } });
  }
  const pas = { wis: [['perception', 'Пассивное восприятие'], ['insight', 'Пассивная проницательность']], int: [['investigation', 'Пассивный анализ']] }[ab] || [];
  rollSheet(ctx, {
    title: ABILITY_NAMES[ab], sub: `${s.scores[ab]} · модификатор ${signed(s.mod[ab])}`,
    rows,
    foot: pas.map(([k, n]) => `${n} ${s.passive[k]}`).join(' · '),
  });
}

/**
 * Шторка с бросками: нажал строку — ядро бросает к20 в текущем режиме, итог виден в самой строке.
 * @param {import('../sheet.js').SheetCtx} ctx
 * @param {{title: string, sub?: string, text?: string, rows: any[], foot?: string}} spec
 */
function rollSheet(ctx, spec) {
  const mode = ctx.adv === 1 ? 'с преимуществом' : ctx.adv === -1 ? 'с помехой' : '';
  ctx.drawer.show({
    title: spec.title, sub: [spec.sub, mode].filter(Boolean).join(' · '),
    body: (box) => {
      if (spec.text) say(box, spec.text);
      const list = el('div', 'rolls');
      for (const r of spec.rows) {
        const b = btn('roll', () => {
          const res = ctx.play({ ...r.cmd, ...(ctx.adv ? { adv: ctx.adv } : {}) });
          const ev = res.events.find((e) => e.t === 'roll');
          out.replaceChildren();
          if (res.no) { out.append(el('span', 'roll-no', res.no.n)); return; }
          if (!ev) return;
          out.append(el('b', 'roll-total', String(ev.total)), el('small', 'roll-dice', diceText(ev)));
          b.classList.add('is-rolled');
        });
        const n = el('span', 'roll-n');
        if (r.prof !== undefined) n.append(el('i', 'prof prof-' + String(r.prof).replace('.', '_')));
        n.append(r.n);
        const out = el('span', 'roll-out');
        b.append(n, el('b', 'roll-v', signed(r.v)), out);
        list.append(b);
      }
      box.append(list);
      if (spec.foot) box.append(el('p', 'drawer-foot', spec.foot));
    },
  });
}

/** «к20: 8 (4 не в счёт)» — что выпало на кубиках. @param {any} ev */
function diceText(ev) {
  const used = ev.dice.filter((/** @type {any} */ d) => !d.off).map((/** @type {any} */ d) => d.v);
  const off = ev.dice.filter((/** @type {any} */ d) => d.off).map((/** @type {any} */ d) => d.v);
  return `к20: ${used.join(', ')}${off.length ? ` (${off.join(', ')} не в счёт)` : ''}`;
}

/** Ресурсы на «Персонаже». */
function resList(s, hero) {
  /** @type {{id:string,n:string,sub:string,icon:string,pip:string,max:number,left:number,text:string}[]} */
  const out = [];
  const sp = s.res?.['sorcery-points'];
  if (sp) out.push({ id: 'sorcery-points', n: 'Единицы чародейства', sub: `${sp.left} из ${sp.max}`, icon: 'points', pip: 'star', max: sp.max, left: sp.left,
    text: 'Тратятся на метамагию и на новые ячейки заклинаний; ячейку можно и разменять на единицы. Все возвращаются после долгого отдыха.' });
  const tc = s.res?.['tides-of-chaos'];
  if (tc) out.push({ id: 'tides-of-chaos', n: 'Поток хаоса', sub: tc.left ? 'готов' : 'потрачен', icon: 'chaos', pip: 'star', max: tc.max, left: tc.left,
    text: 'Один раз дать себе преимущество на бросок атаки, проверку или спасбросок. Вернётся после долгого отдыха или раньше, если мастер бросит за вас волну дикой магии.' });
  for (const [die, h] of Object.entries(s.hd || {})) {
    const left = h.max - h.used;
    out.push({ id: 'hd' + die, n: 'Кости хитов', sub: `к${die}: ${left} из ${h.max}`, icon: 'hd', pip: 'gem', max: h.max, left,
      text: `Во время короткого отдыха бросьте кость к${die} и прибавьте Телосложение: столько хитов вернётся. После долгого отдыха возвращается половина костей, не меньше одной.` });
  }
  const insp = hero.state?.insp ? 1 : 0;
  out.push({ id: 'insp', n: 'Вдохновение', sub: insp ? 'есть' : 'нет', icon: 'insp', pip: 'gem', max: 1, left: insp,
    text: hero.house?.rules?.insp_any
      ? 'Даёт мастер. По правилу вашего мастера можно перебросить один любой уже брошенный кубик.'
      : 'Даёт мастер. Можно бросить с преимуществом один бросок атаки, проверку или спасбросок.' });
  return out;
}

/** Виды отдыха: что даёт, и кнопка «отдохнуть». */
const RESTS = [
  { kind: 'short', n: 'Короткий отдых', go: 'Отдохнуть час', text: 'Не меньше часа покоя. Можно бросить кости хитов и вылечиться: кость + Телосложение за каждую.' },
  { kind: 'long', n: 'Долгий отдых', go: 'Отдохнуть ночь', text: 'Не меньше 8 часов. Хиты полностью, вернётся половина костей хитов (не меньше одной), ячейки заклинаний и умения «до долгого отдыха».' },
];

/** Кнопка отдыха: шторка с обоими видами, сначала описание, сам отдых — кнопкой под ним. */
function restBtn(ctx) {
  const b = btn('rest-b', () => ctx.drawer.show({
    title: 'Отдых', body: (box) => {
      for (const r of RESTS) {
        const part = el('div', 'rest-kind');
        part.dataset.rest = r.kind;
        part.append(el('h3', 'rest-h', r.n));
        say(part, r.text);
        const go = btn('go', () => {
          const res = ctx.play({ t: r.kind === 'short' ? 'rest.short' : 'rest.long' });
          ctx.drawer.hide();
          if (!res.no) ctx.redraw();
        });
        go.textContent = r.go;
        part.append(go);
        box.append(part);
      }
    },
  }));
  b.append(icon('rest-long', 'rest-ic'), el('span', '', 'Отдых'));
  return b;
}

/** Кнопка состояний: включённые видны сразу, все — в шторке. */
function condBtn(ctx) {
  const s = ctx.sheet;
  const on = (ctx.hero.state?.cond || []).map((c) => c.id);
  const all = btn('cond-all', () => condSheet(ctx));
  all.append(icon('cond', 'cond-ic'), el('span', 'cond-l', 'Состояния'));
  const list = el('span', 'cond-on');
  list.textContent = on.length || s.exh ? [...on.map((id) => CONDITIONS[id]), s.exh ? `Истощение ${s.exh}` : ''].filter(Boolean).join(', ') : 'нет';
  all.append(list, el('span', 'cond-more', 'все ›'));
  return all;
}

/** Шторка всех состояний: одно нажатие включает и выключает, порядок не меняется. */
function condSheet(ctx) {
  ctx.drawer.show({
    title: 'Состояния', sub: 'нажмите, чтобы включить или снять',
    body: (box) => {
      const list = el('div', 'cond-list');
      const draw = () => {
        list.replaceChildren();
        const on = new Set((ctx.hero.state?.cond || []).map((c) => c.id));
        for (const id of Object.keys(CONDITIONS)) {
          if (id === 'exhaustion') continue;
          const b = btn('cond-b', () => {
            const r = ctx.play({ t: on.has(id) ? 'cond.off' : 'cond.on', id });
            if (!r.no) { ctx.redraw(); draw(); }
          });
          if (on.has(id)) b.classList.add('is-on');
          b.append(el('b', '', CONDITIONS[id]), el('span', '', conditionTexts[id]?.s || ''));
          list.append(b);
        }
      };
      draw();
      box.append(list);
    },
  });
}
