// @ts-check
// Окно «Действует сейчас» (Алексей 2026-12-23: «выглядит плохо, прям плохо… разработать заново»; нравятся «На меня
// наложили» и «Состояния»). Раньше каждый эффект занимал треть экрана: название, строка и кнопка во всю ширину.
//
// Устройство: сверху всё, что действует, плитками: слева держу, помогает и на других, справа мешает (одна сторона пуста —
// другая занимает оба столбца): значок, имя, что даёт, сколько осталось. Снизу про выбранную плитку: что это делает,
// кто наложил, «Закончить» в строке названия.
// Нажатие на плитку меняет панель, окно при этом не меняет высоту (все панели лежат в одной ячейке, видна одна).
// Действует что-то одно — плитка была бы повтором, сразу открыта панель.
// Кнопок «Де/бафф» и «Состояния» здесь нет: они стоят на самом «Бое» (Алексей 2026-12-23).
// Экран ничего не считает: что действует, лежит в hero.state, закончить — командой ядра.

import { CONDITIONS, DAMAGE, GIFTS } from '../format/dict.js';
import { textsOf } from './texts.js';
import { markedBy } from '../core/foes.js';
import { onMeEff, onMeNote, otherRec } from '../core/onme.js';
import { entryOf } from '../core/whose.js';
import { ONME_GROUPS, ONME_ICON, onMeGroup, onMeShort } from './onme-groups.js';
import { el, say, sayMarked } from './tabs/parts.js';
import { softBtn } from './kit.js';
import { actName, beadNow, concRings, concWords, giftShort, leftWords, onMeTagShort, zoneRow } from './tabs/fight.js';
import { exhWords } from './tabs/character.js';
import { actRef, descLink } from './desc.js';
import { effSays, effWords, saidIn } from './eff-words.js';
import { VESSEL } from '../core/vessel.js';
import { vesselSheet } from './tabs/vessel.js';
import { formNow, leaveSheet, leftText } from './form.js';
import { spellGist, tileEl } from './tile.js';
import { lineIcon } from './icons.js';
import { roman, span, SPAN_WORDS } from './words.js';
import { settle } from './picks.js';
import { partHead } from './heads.js';
import { markPlace } from './place.js';
import { hideRow } from './party-mates.js';
import { actKey } from '../core/see.js';
import { standCost } from '../core/life.js';
import { basicAct } from '../format/basic.js';

/**
 * @typedef {{key: string, grp: 'hold'|'good'|'them'|'bad', n: string, ic: string, ref?: string, gist: string, left: string,
 *   what: string, facts: string[], conc?: boolean, zone?: any, hide?: string, acts: Array<{n: string, run: (say: (t: string) => void) => void}>}} NowItem
 */

/** Группы по смыслу: слева то, что за вас, справа то, что против. */
const SIDES = /** @type {const} */ ([[['hold', 'Держу'], ['good', 'Помогает'], ['them', 'На других']], [['bad', 'Мешает']]]);

const cap = (/** @type {string} */ t) => t.replace(/^./, (c) => c.toUpperCase());
/** Срок для плитки: «1 минута», «до следующего броска»; срока словами нет — пусто. @param {string|undefined} t */
const leftShort = (t) => (!t || t === 'special' || t === 'inst' ? '' : SPAN_WORDS[t] || span(t));

/** К чему прибавляется кость или число частых даров. @type {Record<string, string>} */
const GIVE_TO = { 'aura-of-protection': 'к спасброскам', 'flash-of-genius': 'к броску', 'emboldening-bond': 'к броску' };

/**
 * Подпись плитки для уже действующего: «на выбор» выбирали при накладывании, концентрацию говорит группа «Держу»,
 * длинные слова короче; полные — в панели. @param {string} s
 */
const gistShort = (s) => s.replace(/^защита: /, '').replace(/(^| · )концентрация$/, '').replace(/^.*на выбор( из \d+)?$/, '')
  .replace(/^преимущество на /, 'преим. на ').replace(/ая энергия/g, 'ая');

/** Кто пришёл по этому призыву: «дух зверя». @param {any} ctx @param {string} id */
function cameWords(ctx, id) {
  const came = (ctx.hero.state?.sum || []).filter((/** @type {any} */ s) => s.via === id || String(s.via).endsWith(`:${id}`));
  const n = came.length ? String(ctx.rules.creatures?.get?.(came[0].id)?.n || '').toLowerCase() : '';
  return n && came.length > 1 ? `${n} × ${came.length}` : n;
}

/** Облик снимают одним делом везде: то же окно с последствиями, что у знака в шапке. @param {any} ctx */
const takeOff = (ctx) => ({ n: 'Снять облик', run: () => leaveSheet(ctx) });

/**
 * Что даёт своё умение: слова правил и всё, что эффект меняет на листе, а словами не сказано (навык, КД, запреты). Раньше
 * общие слова вытесняли текст умения, и половина обещанного пропадала (ОЩ-44).
 * @param {any} ctx @param {any} a запись state.act @param {any} rec
 */
function giveWords(ctx, a, rec) {
  const own = [...(ctx.sheet.changes?.all || []), ...(ctx.sheet.changes?.hints || [])].filter((/** @type {any} */ e) => e.src?.id === a.id);
  // «res.$предок» и формулы лист уже решил для этого героя
  const eff = rec?.eff && { ...rec.eff, mods: (rec.eff.mods || []).flatMap((/** @type {any} */ m) => (!String(m.k).includes('$') ? [m] : own.filter((/** @type {any} */ e) => e.k.startsWith(String(m.k).split('$')[0])).map((/** @type {any} */ e) => ({ k: e.k, if: m.if, v: m.v })))) };
  const val = (/** @type {any} */ m) => {
    if (typeof m.v === 'number' || /^-?\d*d?\d+$/.test(String(m.v))) return m.v;
    const e = own.find((/** @type {any} */ x) => x.k === m.k);
    const n = e && !/d/.test(String(e.v).replace(/mod|cond/g, '')) ? ctx.sheet.valueOf(e) : undefined;
    return Number.isFinite(n) ? n : m.v;
  };
  const note = rec?.note || '';
  const more = effSays(eff, { way: a.opts?.way, val }).filter((w) => !saidIn(w, note)).join('; ');
  // чужие прибавки, которые живут, пока это действует (if: act:rage): дар тотема у Ярости, у каждого своё имя (ОЩ-73)
  /** @type {Map<string, {n: string, mods: any[], say: string[]}>} */
  const kin = new Map();
  for (const e of [...(ctx.sheet.changes?.all || []), ...(ctx.sheet.changes?.hints || [])]) {
    if (!e.src?.n || e.src.id === a.id || !String(e.if || '').split(' & ').some((w) => w.startsWith('act:') && w.slice(4).split('|').includes(a.id))) continue;
    /** @type {{n: string, mods: any[], say: string[]}} */
    const x = kin.get(e.src.n) || { n: e.src.n, mods: [], say: [] };
    if (e.k === 'say.now') x.say.push(e.v);
    else if (!e.k.startsWith('say.')) x.mods.push({ k: e.k, v: typeof e.v === 'number' ? e.v : ctx.sheet.valueOf(e) ?? e.v, if: e.if });
    kin.set(e.src.n, x);
  }
  const gifts = [...kin.values()].map((x) => ({ n: x.n, t: [...effSays({ mods: x.mods }), ...x.say].filter((w) => !saidIn(w, note)).join('; ') })).filter((x) => x.t).map((x) => `${x.n}: ${x.t}`);
  return [note, more, ...gifts].filter(Boolean).map((t) => cap(t)).join('. ').replace(/([.!?…])\. /g, '$1 ');
}

/** Запись state.act → плитка и панель. @param {any} ctx @param {any} a @returns {NowItem} */
function actItem(ctx, a) {
  // одинаковых несколько (две «Лепки земли», карты колоды): у каждого своя плитка и своё «Закончить»
  const same = (ctx.hero.state?.act || []).filter((/** @type {any} */ x) => x.id === a.id).length > 1, at = same ? ctx.hero.state.act.indexOf(a) : undefined;
  const st = ctx.hero.state || {};
  const other = a.src === 'other';
  const spell = other ? a.spell : a.src === 'spell' ? a.id : undefined;
  const sp = spell ? ctx.rules.spells.get(spell) : undefined;
  const gift = other && a.gift ? /** @type {any} */ (GIFTS)[a.gift] : undefined;
  const basic = a.src === 'basic' ? basicAct(ctx.rules, a.id) : undefined;
  // число, которое помнит общее действие («Засада» по сложности: с ним вас ищут)
  const seek = basic?.rolls?.eff && a.opts?.n ? `найти вас: Сл ${a.opts.n}` : '';
  const rec = sp ? (other ? otherRec(sp) : sp) : gift || ctx.rules.acts?.get?.(a.id)?.a;
  const foe = markedBy(a).map((x) => (st.foes || []).find((/** @type {any} */ f) => f.id === x)?.n).filter(Boolean).join(', ');
  // что выбрано при накладывании: вариант или вид урона, и у своего заклинания тоже (ОЩ-18)
  const picks = !sp ? rec?.eff?.pick : other ? onMeEff(sp).pick : sp.eff?.pick || onMeEff(sp)?.pick;
  const way = picks?.find((/** @type {any} */ w) => w.id === a.opts?.way)?.n || (typeof a.opts?.type === 'string' && !Array.isArray(a.opts.res) ? String(DAMAGE[/** @type {keyof typeof DAMAGE} */ (a.opts.type)] || '').toLowerCase() : '');
  // вид урона решён давно, при создании героя (Хроматическая защита, Родство со стихией): берём из посчитанной защиты листа
  const kin = !way && a.src === 'act' && (rec?.eff?.mods || []).some((/** @type {any} */ m) => /^(res|imm)\.\$/.test(m.k))
    ? Object.entries(ctx.sheet.defense?.src || {}).filter(([, l]) => l.some((/** @type {any} */ x) => x.id === a.id)).map(([k1]) => String(DAMAGE[/** @type {keyof typeof DAMAGE} */ (k1.split('.')[1])] || '').toLowerCase()).filter(Boolean).join(', ') : '';
  // эффект лежит на враге (Глухота/слепота): его конец решает спасбросок, Сл нужна мастеру каждый ход
  const them = !other && !!sp?.eff?.them && a.opts?.self !== true;
  const dc = them && sp.save ? entryOf(ctx.sheet, sp.id, a.opts?.cls)?.dc : undefined;
  const id = spell || a.gift || a.id;
  const k = sp ? onMeGroup(sp, false) : gift ? onMeGroup({ id: a.gift, ...gift }, true) : '';
  const words = effWords(rec?.eff);
  // чужое против вас — «Мешает»; своё, что лежит на враге (Сглаз, Клятва вражды), — «На других»
  const grp = a.conc ? 'hold' : other ? (k === 'foe' ? 'bad' : 'good') : foe || rec?.eff?.foe || them ? 'them' : 'good';
  // кость или число дара — в подписи, а не в имени: «Вдохновение барда», «+к8»
  const n = gift ? gift.n : actName(ctx, a);
  const give = gift && (a.die || a.num) ? `${gift.sign === -1 ? '−' : '+'}${a.die ? 'к' : ''}${a.die || a.num}` : '';
  const gist = give ? `${give}${GIVE_TO[id] ? ` ${GIVE_TO[id]}` : ''}` : other
    ? [onMeShort(id, sp) || words[0] || (gift ? giftShort(gift) : sp ? onMeTagShort(sp) : ''), way].filter(Boolean).join(': ').replace(' 1 хар.', '')
    : (rec?.eff?.many && way) || cameWords(ctx, a.id) || (sp ? spellGist(ctx, sp, a.slot || undefined) : words[0]) || (a.src === 'item' && rec?.n) || seek;
  const what = other ? (sp ? onMeNote(sp) : gift?.note || '')
    : sp ? (UP_WHAT[spell]?.(a.slot || sp.lvl) || textsOf(ctx.rules).spell(spell)?.s || sp.note || words.join('; ')).replace(/^(Реакция|Действие|Бонусное действие|Бонусным действием): /, '')
      : giveWords(ctx, a, rec) || (a.src === 'act' ? textsOf(ctx.rules).act(a)?.s : '') || (basic?.text?.on || '') || '';
  const bead = !other && (rec?.hook === 'bead' || rec?.hook === 'contingency') && a.opts?.spell ? beadNow(ctx, a.opts.spell) : null;
  /** @type {NowItem} */
  const it = {
    key: `act:${a.id}${same ? `:${at}` : ''}`, hide: actKey(a, ctx.rules), grp, n, ref: actRef(ctx, a), conc: !!a.conc,
    ic: ONME_ICON[id] || ONME_GROUPS.find((g) => g.k === k)?.ic || 'act-on-me',
    gist: gist.toLowerCase() === n.toLowerCase() ? '' : gistShort(gist), left: leftShort(a.left), what,
    facts: [seek, leftShort(a.left) ? leftWords(a.left) : '', !other && sp?.lvl && a.slot > sp.lvl && !UP_WHAT[spell] && textsOf(ctx.rules).spell(spell)?.up ? `наложено ячейкой ${roman(a.slot)} круга. ${String(textsOf(ctx.rules).spell(spell)?.up).replace(/\.$/, '')}` : '', foe ? `на цели «${foe}»` : '', way ? `выбрано: ${way}` : '', kin ? `вид урона: ${kin}` : '', bead ? `${bead.when ? 'ждёт' : 'в бусине'} «${bead.rec.n}», ${roman(bead.slot)} круг` : '', bead?.when ? `когда: ${bead.when}` : '', dc ? `Сл ${dc}` : '', give ? `прибавка ${give}`.replace('прибавка −', 'вычесть ') : '',
      other ? (a.by ? `наложил ${a.by}` : 'наложил другой') : '', a.held ? 'концентрацию держит он' : ''].filter(Boolean),
    acts: ctx.sheet.look?.own && ctx.sheet.look.id === a.id ? [takeOff(ctx)] : a.id === VESSEL ? [{ n: 'Кто внутри и выход', run: () => vesselSheet(ctx) }] : [{
      n: a.conc ? 'Прекратить' : 'Закончить',
      run: (tell) => {
        // закончить самому раньше срока в свой ход стоит хода (Крылья дракона, Мрачная форма): так говорит эффект (quit)
        const paid = rec?.eff?.quit && !other && st.turn?.me;
        const r = ctx.play(a.conc ? { t: 'conc.drop' } : { t: paid ? 'act.leave' : 'act.end', id: a.id, ...(same ? { at } : {}) });
        tell(r.no ? r.no.n : `«${n}» закончилось.`);
      },
    }],
  };
  if (bead) it.acts.unshift({ n: 'Выпустить', run: bead.open });
  // мастер просит спасбросок концентрации без урона (волна, землетрясение): Сл 10
  if (a.conc && st.conc?.id === a.id) {
    // урон уже записан, а спасбросок за него не брошен
    if (st.concDue?.length) it.acts.push({ n: 'Бросить спасбросок за урон', run: (tell) => concCheck(ctx, tell, true) });
    it.acts.push({ n: 'Мастер просит спасбросок', run: (tell) => concCheck(ctx, tell) });
  }
  // своя область с уроном (Лунный луч, Духовные стражи): существо вошло в неё или начало там ход
  if (a.src === 'spell' && sp?.zone) it.zone = sp;
  return it;
}

/** Спасбросок концентрации по слову мастера; due — тот, что ждёт за записанный урон. @param {any} ctx @param {(t: string) => void} tell @param {boolean} [due] */
function concCheck(ctx, tell, due) {
  /** @type {any} */
  let first;
  // итог — по броску в журнале: в лотке к нему могли применить вдохновение, Везунчик, «считать успехом»
  const done = (/** @type {any} */ r) => {
    if (r.cancelled) { tell(''); return; }
    if (r.no) { tell(r.no.n); return; }
    if (r.out?.conc) first = r;
    tell(concWords(ctx, first.out.conc));
  };
  done(ctx.play({ t: 'conc.check', ...(due ? { due } : {}) }, done));
}

/**
 * Заклинания, у которых круг ячейки меняет саму суть: число считаем, а не пересказываем (ОЩ-176).
 * @type {Record<string, (slot: number) => string>}
 */
const UP_WHAT = {
  'globe-of-invulnerability': (slot) => `Сфера не пускает внутрь заклинания ${roman(Math.min(9, slot - 1))} круга и ниже.`,
};

/** «Встать — половина скорости», а «Атлетичному» 5 футов. @param {any} sheet @param {string} t */
export function proneWords(sheet, t) {
  const why = sheet.changes?.get('stand.cost') || [];
  return why.length ? t.replace(/встать[^;.]*половин[а-я]* скорости/i, `встать — ${standCost(sheet)} футов (${why.map((/** @type {any} */ e) => e.src?.n).join(', ')})`) : t;
}

/** Состояние на герое. @param {any} ctx @param {any} c @returns {NowItem} */
function condItem(ctx, c) {
  // то же состояние от двух источников — две строки, снимаются по отдельности
  const twin = (ctx.hero.state?.cond || []).filter((/** @type {any} */ x) => x.id === c.id).length > 1;
  /** @type {NowItem} */
  const it = {
    key: `cond:${c.id}${twin ? `:${c.by}` : ''}`, grp: c.id === 'invisible' ? 'good' : 'bad', n: CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (c.id)] || c.id, ref: `cond:${c.id}`,
    ic: 'cond', gist: c.id === 'poisoned' && c.by ? c.by : textsOf(ctx.rules).condGist(c.id), left: leftShort(c.left), what: c.id === 'prone' ? proneWords(ctx.sheet, textsOf(ctx.rules).cond(c.id)?.s || '') : textsOf(ctx.rules).cond(c.id)?.s || '',
    // чем это кончается, говорит само заклинание: спасбросок в конце хода, урон будит
    facts: [leftShort(c.left) ? leftWords(c.left) : '', c.by ? `от чего: ${c.by}` : '', c.sp ? ctx.rules.spells.get(c.sp)?.on?.note || '' : ''].filter(Boolean), acts: [],
  };
  if (c.id === 'prone') {
    it.acts.push({ n: 'Встать', run: (tell) => {
      const r = ctx.play({ t: 'stand' });
      tell(r.no ? r.no.n : `Вы встали: ушло ${r.out.move ?? 'полскорости'} футов передвижения.`);
    } });
  }
  // «Испуганный» мешает, только пока источник страха виден: это знает игрок (ОЩ-103)
  if (c.id === 'frightened') {
    if (c.far) it.facts.push('источник страха не виден: помехи сейчас нет');
    it.acts.push({ n: c.far ? 'Источник страха снова виден' : 'Источник страха не виден', run: (tell) => {
      const r = ctx.play({ t: 'cond.on', id: c.id, ...(c.by ? { by: c.by } : {}), ...(c.src ? { src: c.src } : {}), ...(c.left ? { dur: c.left } : {}), ...(c.sp ? { sp: c.sp } : {}), ...(c.far ? {} : { far: true }) });
      tell(r.no ? r.no.n : c.far ? 'Источник страха виден: атаки и проверки снова с помехой.' : 'Источник страха не виден: помехи нет, пока не увидите его снова.');
    } });
  }
  // «без сознания» при 0 хитов снимается лечением, не рукой
  if (c.src !== 'zero') {
    it.acts.push({ n: 'Снять', run: (tell) => { const r = ctx.play({ t: 'cond.off', id: c.id, ...(c.by ? { by: c.by } : {}) }); tell(r.no ? r.no.n : `«${it.n}» снято.`); } });
  }
  return it;
}

/**
 * Всё, что действует на героя сейчас. @param {any} ctx @returns {NowItem[]}
 */
export function nowList(ctx) {
  const st = ctx.hero.state || {};
  /** @type {NowItem[]} */
  const out = (st.act || []).map((/** @type {any} */ a) => actItem(ctx, a));
  const f = formNow(ctx);
  if (f) {
    out.push({
      key: 'form', grp: 'good', n: f.n, ic: 'on-g-move', gist: 'облик', left: leftText(ctx).replace('осталось ', ''),
      what: !f.hp.own ? 'Вы в облике: хиты, класс доспеха и атаки этого существа. Хиты облика кончатся — вернётесь в свой.'
        : `Вы в облике: класс доспеха и атаки этого существа, хиты ваши${ctx.rules.spells.get(f.via)?.form?.thp === 'out' ? '. Временные хиты кончатся — вернётесь в свой' : ''}.`,
      facts: ['облик', leftText(ctx)].filter(Boolean), acts: [takeOff(ctx)],
    });
  }
  for (const c of st.cond || []) out.push(condItem(ctx, c));
  // болезни: у каждой своё название, что она делает, говорит мастер
  for (const n of st.ills || []) {
    out.push({ key: `ill:${n}`, grp: 'bad', n, ic: 'cond', gist: 'болезнь', left: '', what: 'Болезнь. Что она делает и как проходит, скажет мастер. Снимают её руки паладина и заклинания лечения болезней.', facts: [],
      acts: [{ n: 'Снять', run: (tell) => { const r = ctx.play({ t: 'ill.off', n }); tell(r.no ? r.no.n : `«${n}» снята.`); } }] });
  }
  if (st.exh) {
    const say = exhWords(ctx.rules, st.exh);
    out.push({
      key: 'exh', grp: 'bad', n: `${CONDITIONS.exhaustion} ${st.exh}`, ref: 'cond:exhaustion', ic: 'cond', gist: say.short, left: '',
      what: `${cap(say.all.join('; '))}. ${say.rest}`, facts: [`ступень ${st.exh} из 6`],
      acts: [{ n: 'Снять ступень', run: (tell) => { const r = ctx.play({ t: 'exh.set', n: st.exh - 1 }); tell(r.no ? r.no.n : 'Одна ступень истощения снята.'); } }],
    });
  }
  return out;
}

/** Панель про одно действующее. @param {any} ctx @param {NowItem} it @param {(t: string) => void} tell */
function pane(ctx, it, tell) {
  const p = el('div', 'nw-pane ft-act');
  p.dataset.grp = it.grp;
  const h = el('div', 'nw-h');
  // название открывает полное описание, «Назад» сюда (Алексей 2026-12-14)
  h.append(it.conc ? concRings() : lineIcon(it.ic, 'nw-ic'), descLink(ctx, it.n, it.ref));
  const act = (/** @type {NowItem['acts'][number]} */ a) => softBtn(a.n, () => a.run(tell), 'nw-b');
  // «Закончить», «Снять», «Встать» — в строке названия; длинная просьба мастера — ниже своей строкой
  h.append(...it.acts.filter((a) => a.n.length < 16).map(act));
  p.append(h);
  if (it.what) sayMarked(p, /[.!?…]$/.test(it.what) ? cap(it.what) : `${cap(it.what)}.`, { self: it.ref });
  // концентрация: слово правила нажимается; срок и правило одной фразой
  if (it.conc) sayMarked(p, `Концентрация${it.facts.map((f) => `, ${f}`).join('')}. При уроне лист сам бросит спасбросок.`, { self: it.ref });
  else if (it.facts.length) p.append(el('p', 'nw-facts', cap(it.facts.join(' · '))));
  if (it.zone) p.append(zoneRow(ctx, it.zone, tell));
  p.append(...it.acts.filter((a) => a.n.length >= 16).map(act));
  const secret = it.hide && hideRow(ctx, it.hide);
  if (secret) p.append(secret);
  return p;
}

/**
 * Окно «Действует сейчас». Выбрана новая плитка (наложили с прошлого раза), иначе концентрация, иначе первая.
 * @param {any} ctx @param {string} [note] что случилось (ответ на прошлое действие)
 */
export function nowSheet(ctx, note) {
  let at = '';
  ctx.drawer.show({
    title: 'Действует сейчас',
    body: (/** @type {HTMLElement} */ box) => {
      // кнопки остаются в панели своей плитки, на край карточки не поднимаются
      const root = el('div', 'nw');
      root.dataset.stay = '';
      box.append(root);
      const tell = (/** @type {string} */ t) => { ctx.redraw(); draw(t); };
      const draw = (/** @type {string|undefined} */ t) => {
        root.replaceChildren();
        if (t) root.append(el('p', 'ft-note', t));
        const list = nowList(ctx);
        const seen = ctx.ui.nowSeen;
        const fresh = seen && !at ? list.filter((x) => !seen.has(x.key)).pop() : undefined;
        ctx.ui.nowSeen = new Set(list.map((x) => x.key));
        if (!list.length) {
          say(root, 'Сейчас на вас ничего не действует. Заклинания с длительностью, чужие эффекты и состояния появятся здесь сами.');
          return;
        }
        if (!list.some((x) => x.key === at)) at = (fresh || list.find((x) => x.conc) || list[0]).key;
        const panes = el('div', 'nw-panes');
        /** @type {Array<{key: string, tile?: HTMLElement, pane: HTMLElement}>} */
        const all = [];
        const pick = (/** @type {string} */ key) => {
          at = key;
          for (const x of all) {
            const on = x.key === key;
            x.tile?.setAttribute('aria-pressed', String(on));
            x.pane.classList.toggle('is-off', !on);
            x.pane.inert = !on;
          }
        };
        const groups = el('div', 'nw-groups');
        for (const side of SIDES) {
          const col = el('div', 'nw-side');
          groups.append(col);
          for (const [k, n] of side) {
            const mine = list.filter((x) => x.grp === k);
            if (!mine.length) continue;
            const sec = el('section', 'nw-group');
            sec.dataset.grp = k;
            const tiles = markPlace(el('div', 'nw-tiles ft-new is-roomy'), 'now.list');
            for (const it of mine) {
              const b = tileEl({ kind: 'sign', id: it.key, n: it.n, lvl: 0, cost: '', gist: it.gist, more: [it.left], res: null, spent: false, conc: !!it.conc, sign: it.conc ? '' : it.ic },
                () => pick(it.key), { cls: 'nw-tile' });
              b.dataset.now = it.key;
              tiles.append(b);
              all.push({ key: it.key, tile: b, pane: pane(ctx, it, tell) });
            }
            sec.append(partHead(n, { s: true }), tiles);
            col.append(sec);
          }
          if (!col.children.length) col.remove();
        }
        groups.classList.toggle('is-both', groups.children.length > 1);
        if (list.length > 1) root.append(groups);
        panes.append(...all.map((x) => x.pane));
        root.append(panes);
        pick(at);
        // имя целиком, подпись без обрезков: общая раскладка плиток (picks.js)
        if (list.length > 1) settle(groups);
      };
      draw(note);
    },
  });
}
