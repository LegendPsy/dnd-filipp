// Вкладка «Персонаж» (этап C1–C2): главное на одном экране без прокрутки.
// Нажатие сначала показывает, что это и откуда цифра; действие кнопкой из шторки.

import { ABILITIES, ABILITY_NAMES, SKILLS, CONDITIONS } from '../../format/dict.js';
import { conditionTexts } from '../../../texts/ru/features/conditions.js';
import { icon } from '../icons.js';
import { signed, plural, ABILITY_OF } from '../words.js';
import { el, btn, say, rollSheet, fitLabels, heroPic } from './parts.js';
import { restLongFlow } from '../prep.js';
import { inspSheet } from '../insp.js';
import { surgeSheet, hasSurge } from '../surge.js';
import { resFix, timeBlock } from '../fix.js';
import { pinsRow } from '../pins.js';
import { tipRow } from '../tips.js';

/**
 * @param {HTMLElement} pane
 * @param {import('../sheet.js').SheetCtx} ctx
 */
export function mountCharacter(pane, ctx) {
  const s = ctx.sheet;
  const grid = el('div', 'char');
  pane.append(grid);

  // 1. Шапка страницы (облик «Дневник странника»): портрет со щитом класса доспеха, имя, хиты сургучным сердцем,
  //    три плитки (инициатива, скорость, бонус мастерства). Каждая деталь отдельным слоем, числа живым текстом.
  const top = el('div', 'row ch-top');
  const pic = heroPic(ctx);
  const ac = btn('tile vit-ac', () => ctx.drawer.show({
    title: 'Класс доспеха', sub: `${s.ac}`,
    body: (b) => {
      say(b, 'Чтобы попасть по вам, атакующему нужно выбросить на к20 со своими прибавками столько или больше.');
      say(b, 'Откуда: ' + acWhy(s));
      tipRow(ctx, b, ['cover', 'crit']);
    },
  }));
  ac.setAttribute('aria-label', `Класс доспеха ${s.ac}`);
  const acv = el('span', 'tile-v');
  acv.append(el('b', '', `${s.ac}`));
  ac.append(el('span', 'tile-l', 'Класс доспеха'), acv);
  pic.append(ac);

  const right = el('div', 'ch-right');
  const who = btn('ch-who who', () => ctx.grow());
  who.setAttribute('aria-label', `${ctx.hero.who?.name || 'Герой'}, ${s.lvl} уровень: открыть «Уровень»`);
  who.append(el('div', 'ch-name who-name', ctx.hero.who?.name || 'Герой'), whoLine(ctx));
  const hp = s.hp;
  const hpTile = btn('tile vit-hp', () => ctx.drawer.show({
    title: 'Хиты', sub: `${hp.cur} из ${hp.max}${hp.temp ? `, временные ${hp.temp}` : ''}`,
    body: (b) => say(b, 'Сколько урона вы выдержите. На нуле вы падаете без сознания и бросаете спасброски от смерти.\nВременные хиты тратятся первыми и не складываются: из двух источников остаётся больший.'),
  }));
  const bar = el('div', 'hp-bar');
  const fill = el('div', 'hp-fill');
  fill.style.width = `${Math.max(0, Math.min(1, hp.cur / hp.max)) * 100}%`;
  const hv = el('span', 'tile-v');
  hv.append(el('span', 'tile-l', 'Хиты'), el('b', '', `${hp.cur}`), el('small', '', `/ ${hp.max}${hp.temp ? ` +${hp.temp}` : ''}`));
  bar.append(fill, hv);
  hpTile.append(el('i', 'hp-seal'), bar);
  const vit = el('div', 'vit');
  vit.append(
    tile('vit-init', 'Инициатива', signed(s.init), '', () => rollSheet(ctx, {
      title: 'Инициатива', sub: signed(s.init),
      text: 'В начале боя каждый бросает к20 с этой прибавкой: у кого больше, тот ходит раньше. Это проверка Ловкости.',
      rows: [{ n: 'Бросить инициативу', v: s.init, cmd: { t: 'roll.init' } }],
    })),
    tile('vit-speed', 'Скорость', `${s.speed.walk}`, plural(s.speed.walk, 'фут', 'фута', 'футов'), () => ctx.drawer.show({
      title: 'Скорость', sub: `${s.speed.walk} ${plural(s.speed.walk, 'фут', 'фута', 'футов')}`,
      body: (b) => say(b, 'Столько футов вы можете пройти за свой ход. Рывок удваивает путь на этот ход.'),
    })),
    tile('vit-pb', 'Бонус мастерства', signed(s.pb), '', () => ctx.drawer.show({
      title: 'Бонус мастерства', sub: signed(s.pb),
      body: (b) => say(b, 'Прибавляется ко всему, чем вы владеете: навыкам, спасброскам, оружию и заклинаниям. Растёт с уровнем.'),
    })),
  );
  right.append(who, hpTile, vit);
  const extra = ctx.headExtra?.();
  if (extra) right.append(extra);
  top.append(pic, right);
  grid.append(top);
  // 2б. Любимое (идея 1 из сравнения с Foundry): до шести закреплённых плиток одной строкой; высоту отдают строки характеристик
  grid.append(pinsRow(ctx, 'ch-pins'));
  // имя и строка «раса · класс · уровень» целиком в одну строку: не влезают — чуть уменьшаются
  fitLabels(right, '.ch-name, .ch-sub', '--who-fit', () => right.clientWidth - 22);
  fitLabels(vit, '.tile-l', '--tl-fit', (n) => /** @type {HTMLElement} */ (n.parentElement).clientWidth - 4);

  // 3. Шесть характеристик строками реестра: сургучная печать со значением, имя и модификатор, рисунок,
  //    справа все навыки сразу (отметка владения, значок, название целиком, прибавка). Режим броска — в шторке броска.
  const abs = el('div', 'abs');
  for (const ab of ABILITIES) abs.append(abilityCard(ctx, ab));
  grid.append(abs);
  fitNames(abs);

  // 4. Одна строка плашек: магия (сложность и атака заклинанием, только у заклинателей) и ресурсы
  //    (единицы чародейства, поток хаоса, вдохновение). Кости хитов — в строке Телосложения.
  const res = el('div', 'row res');
  const sc = s.spellcasting?.[0];
  if (sc) {
    // сложность и атака заклинанием одной плашкой в две строки: число справа, подпись целиком
    const m = btn('chip mag', () => ctx.drawer.show({
      title: 'Заклинания', sub: `сложность ${sc.dc} · атака ${signed(sc.atk)}`,
      body: (b) => {
        b.append(el('h3', 'rest-h', 'Сложность заклинаний'));
        say(b, `Столько цель должна выбросить на спасброске, чтобы устоять перед вашим заклинанием.\nОткуда: 8 + бонус мастерства ${s.pb} + ${ABILITY_NAMES[sc.ab]} ${signed(sc.mod)}.`);
        b.append(el('h3', 'rest-h', 'Атака заклинанием'));
        say(b, `Прибавка к к20, когда заклинание бьёт атакой.\nОткуда: бонус мастерства ${s.pb} + ${ABILITY_NAMES[sc.ab]} ${signed(sc.mod)}.`);
      },
    }));
    for (const [n, v] of [['Сложность заклинаний', `${sc.dc}`], ['Атака заклинанием', signed(sc.atk)]]) {
      const line = el('span', 'mag-l');
      line.append(el('span', 'chip-l', n), el('b', 'chip-v', v));
      m.append(line);
    }
    res.append(m);
  }
  for (const r of resList(s, ctx.hero).filter((x) => !x.id.startsWith('hd'))) {
    const b = btn('res-b', () => (r.id === 'insp' ? inspSheet(ctx) : r.id === 'tides-of-chaos' && hasSurge(ctx) ? surgeSheet(ctx) : resSheet(ctx, r.id)));
    b.dataset.res = r.id;
    b.append(icon(r.icon, 'res-ic'));
    const t = el('div', 'res-t');
    t.append(el('div', 'res-n', r.n), pipsOf(r));
    b.append(t);
    res.append(b);
  }
  grid.append(res);
  // подписи ресурсов переносятся по словам; самое длинное слово («чародейства») целиком — иначе все чуть меньше
  fitLabels(res, '.res-n', '--res-fit', (n) => n.clientWidth);

  // 5. Отдых и состояния одной строкой.
  const rest = el('div', 'row rest');
  rest.append(restBtn(ctx), condBtn(ctx));
  grid.append(rest);
}

/** Камешки ресурса: сколько осталось. @param {{pip: string, max: number, left: number}} r */
export function pipsOf(r) {
  const pips = el('div', 'pips');
  for (let i = 0; i < r.max; i++) {
    const p = el('i', 'pip pip-' + r.pip);
    if (i >= r.left) p.classList.add('is-spent');
    pips.append(p);
  }
  return pips;
}

/** «5 уровень · Тифлинг · Чародей, Дикая магия»: уровень отдельным словом (его меняет «Уровень»). @param {any} ctx */
function whoLine(ctx) {
  const { hero, sheet, rules } = ctx;
  const parts = [];
  const race = rules.races?.get?.(hero.build?.race);
  if (race?.n) parts.push(race.n);
  for (const [cls] of Object.entries(sheet.levels || {})) {
    const c = rules.classes?.get?.(cls);
    const sub = rules.subclasses?.get?.(sheet.subs?.[cls]);
    parts.push([c?.n, sub?.n].filter(Boolean).join(', '));
  }
  const line = el('div', 'ch-sub who-sub');
  const form = hero.state?.form ? rules.creatures?.get?.(hero.state.form.id) : null;
  line.append(el('span', 'who-lvl', `${sheet.lvl} уровень`), ' · ' + parts.join(' · ') + (form ? ` · в облике: ${form.n}` : ''));
  return line;
}

/**
 * Имена характеристик одним размером на всех шести карточках: если «Телосложение» не влезает в узкую
 * карточку, все имена чуть уменьшаются. Место — внутри полей карточки.
 * @param {HTMLElement} abs
 */
function fitNames(abs) {
  fitLabels(abs, '.ab-n', '--ab-fit', (n) => /** @type {HTMLElement} */ (n.parentElement).clientWidth);
  // Названия навыков так же: «Уход за животными» целиком в строке рядом с прибавкой; все строки одним размером.
  fitLabels(abs, '.ab-skn', '--sk-fit', (n) => {
    const line = /** @type {HTMLElement} */ (n.parentElement);
    const gap = parseFloat(getComputedStyle(line).columnGap) || 0;
    let other = 0;
    // отточие между названием и прибавкой тянется по остатку: в расчёт идёт только его наименьшая ширина
    for (const c of line.children) if (c !== n) other += (c.classList.contains('ab-dot') ? 6 : /** @type {HTMLElement} */ (c).offsetWidth) + gap;
    return line.clientWidth - other;
  });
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

/** Строка характеристики: печать со значением, имя, модификатор, рисунок, навыки. */
function abilityCard(ctx, ab) {
  const s = ctx.sheet;
  const card = btn('ab', () => abilitySheet(ctx, ab));
  card.dataset.ab = ab;
  const head = el('div', 'ab-head');
  const seal = el('b', 'ab-score', String(s.scores[ab]));
  const nm = el('div', 'ab-nm');
  nm.append(el('div', 'ab-n', ABILITY_NAMES[ab]), el('b', 'ab-mod', signed(s.mod[ab])));
  head.append(seal, nm, el('i', 'ab-pic ab-pic-' + ab));
  card.append(head);
  // Все навыки характеристики сразу, без нажатий: отметка владения, значок, название целиком, прибавка.
  const sk = el('div', 'ab-sk');
  if (s.saves[ab]?.prof) {
    const sv = el('span', 'ab-save');
    sv.append(el('i', 'prof prof-1'), el('span', 'ab-svn', 'Спасбросок'), el('i', 'ab-dot'), el('b', '', signed(s.saves[ab].v)));
    sk.append(sv);
  }
  for (const [id, x] of Object.entries(SKILLS)) {
    if (x.ab !== ab) continue;
    const k = s.skills[id];
    const line = el('span', 'ab-skl');
    line.dataset.skill = id;
    if (k.prof) line.classList.add('is-prof');
    line.append(el('i', 'prof prof-' + String(k.prof).replace('.', '_')), el('i', 'sk-ic sk-' + id), el('span', 'ab-skn', x.n), el('i', 'ab-dot'), el('b', '', signed(k.v)));
    sk.append(line);
  }
  if (!sk.querySelector('.ab-skl')) sk.append(el('span', 'ab-none', 'навыков нет'));
  // кости хитов живут у Телосложения (как в образце «Дневника странника»); шторка — в шторке Телосложения
  if (ab === 'con') {
    for (const r of resList(s, ctx.hero).filter((x) => x.id.startsWith('hd'))) {
      const line = el('span', 'ab-hd');
      line.dataset.res = r.id;
      line.append(el('span', 'ab-hdn', `${r.n} к${r.id.slice(2)}`), pipsOf(r));
      sk.append(line);
    }
  }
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
    mode: true,
    title: ABILITY_NAMES[ab], sub: `${s.scores[ab]} · модификатор ${signed(s.mod[ab])}`,
    rows,
    foot: pas.map(([k, n]) => `${n} ${s.passive[k]}`).join(' · '),
    more: ab === 'con' ? (box) => {
      for (const r of resList(s, ctx.hero).filter((x) => x.id.startsWith('hd'))) {
        const b = btn('cond-b', () => resSheet(ctx, r.id));
        b.dataset.res = r.id;
        b.append(el('b', '', r.n), el('span', '', r.sub));
        box.append(b);
      }
    } : undefined,
  });
}

/** Шторка ресурса: что это, и правка вручную. @param {any} ctx @param {string} id */
export function resSheet(ctx, id) {
  const r = resList(ctx.sheet, ctx.hero).find((x) => x.id === id);
  if (!r) return;
  ctx.drawer.show({ title: r.n, sub: r.sub, body: (box) => { say(box, r.text); resFix(ctx, box, id, () => resSheet(ctx, id)); } });
}

/** Ресурсы на «Персонаже». */
export function resList(s, hero) {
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
        const after = (/** @type {any} */ res) => {
          ctx.drawer.hide();
          if (!res.no) ctx.redraw();
        };
        const go = btn('go', () => (r.kind === 'short' ? after(ctx.play({ t: 'rest.short' })) : restLongFlow(ctx, after)));
        go.textContent = r.go;
        part.append(go);
        box.append(part);
      }
      timeBlock(ctx, box);
      tipRow(ctx, box, ['short', 'long']);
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
  if (on.length || s.exh) all.classList.add('has-on');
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
