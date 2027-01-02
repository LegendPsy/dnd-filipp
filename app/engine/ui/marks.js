// @ts-check
// Разметка важного в описаниях (2026-12-13, урок старых листов Филиппа, Арадии и Макс).
// Один модуль на все тексты приложения: заклинания, умения, черты, вещи, состояния, шторки.
// Глазу сразу видно: каким уроном бьёт (свой цвет и знак у каждого вида), что лечит, какой бросок нужен
// (атака и спасбросок дважды подчёркнуты, рамок нет: рамка похожа на кнопку), сколько времени тратит
// (ромб действие, треугольник бонусное, молния реакция), концентрация, длительность, дальность, область,
// преимущество и помеха, состояния (нажатие открывает правило), цена и что тратится,
// и «Когда кончается» отдельной плашкой под абзацем.
//
// Явные метки текста (texts/markup.js: {d:fire|…}, {h|…}, {r|…}, {e|…}) главнее: в остальном тексте
// модуль сам находит то же по словам. Ничего не мигает и не движется: только цвет, знак и линия.

import { parseMarkup } from '../../texts/markup.js';
import { conditionTexts } from '../../texts/ru/features/conditions.js';
import { ruleTips } from '../../texts/ru/rules.js';
import { damageTexts } from '../../texts/ru/words.js';
import { costPips, kindOfWords } from './res.js';
import { withArt } from './sign-art.js';

// Справка по нажатию (desc.js, 2026-12-14): «Название в кавычках», у которого есть описание, нажимается.
// Словарь «название → ссылка» даёт лист при открытии (bindDesc); без него кавычки остаются простым текстом.
/** @type {(name: string) => string|undefined} */
let lookup = () => undefined;
/** @param {(name: string) => string|undefined} fn */
export function setDescIndex(fn) { lookup = fn; }

const L = 'а-яёА-ЯЁ';
// граница слова слева: захватываем символ перед словом (просмотр назад старый Safari не понимает)
const B = `(^|[^${L}\\w])`;
const E = `(?![${L}])`;

// ── знаки (свои, сетка 24×24, обводка currentColor) ──
/** @type {Record<string, string>} */
const SVG = {
  fire: '<path d="M12 2.5c1 4 6 6 6 11.5a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-3 1-6.5 1-9.5z"/>',
  cold: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6M9 3.8l3 2.4 3-2.4M9 20.2l3-2.4 3 2.4"/>',
  elec: '<path d="M13 2.5 5 14h6l-2 7.5 9-12h-6z"/>',
  acid: '<path d="M12 3c3 5 6 8 6 12a6 6 0 0 1-12 0c0-4 3-7 6-12z"/><path d="M9.5 15.5a2.5 2.5 0 0 0 2.5 2.5"/>',
  poi: '<path d="M9 3h6M10 3v5l-5 9a3 3 0 0 0 3 4h8a3 3 0 0 0 3-4l-5-9V3"/><path d="M7.5 15h9"/>',
  snd: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9c1.5 1.5 1.5 4.5 0 6M19 6.5c3 3 3 8 0 11"/>',
  necro: '<path d="M12 3a7 7 0 0 0-7 7c0 3 2 4 2 6v2h10v-2c0-2 2-3 2-6a7 7 0 0 0-7-7z"/><circle cx="9.3" cy="11" r="1.3"/><circle cx="14.7" cy="11" r="1.3"/><path d="M10 18v3M14 18v3"/>',
  rad: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2 2M16.7 16.7l2 2M5.3 18.7l2-2M16.7 7.3l2-2"/>',
  force: '<path d="M12 2.5l2.4 7H21.5l-5.8 4.3 2.2 7.2L12 16.7 6.1 21l2.2-7.2L2.5 9.5h7.1z"/>',
  psy: '<path d="M12 12c0-1 1-2 2-1.5s1 2.5-.5 3.5-4 0-4.5-2 1.5-5 4.5-5 5.5 2.5 5 6-4 6.5-7 6.5S4 17 4 12s4-8 8-8"/>',
  blunt: '<path d="M5 20l8-8"/><path d="M10.5 6.5l7 7 3-3-7-7z"/>',
  pierce: '<path d="M3 21 14 10"/><path d="M14 10 21 3l-2 9-3-1.5z"/>',
  slash: '<path d="M4 20C10 16 16 10 20 4"/><path d="M4 20l3.5-.8M4 20l.8-3.5"/>',
  roll: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 3v18M4 7.5l16 9M20 7.5l-16 9"/>',
  heal: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M12 9.5v5M9.5 12h5"/>',
  shield: '<path d="M12 3l7 2.5V11c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V5.5z"/>',
  dur: '<path d="M7 3h10M7 21h10M8 3c0 6 8 6 8 9s-8 3-8 9M16 3c0 6-8 6-8 9"/>',
  conc: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  dist: '<path d="M3 12h16M14 7l5 5-5 5"/>',
  touch: '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0v3.5c0 4-2.5 7-6 7s-5-2-7-5l-1.5-2.5a1.5 1.5 0 0 1 2.5-1.5L9 13"/>',
  sphere: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12c3 3 14 3 17 0"/>',
  cube: '<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
  cone: '<path d="M3 12 20 4v16z"/>',
  line: '<path d="M3 12h18M3 9v6M21 9v6"/>',
  cyl: '<ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v12c0 1.4 3 2.5 7 2.5s7-1.1 7-2.5V6"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M9.5 10h5M9.5 14h5"/>',
};

/** Знак в тексте. @param {string} id */
function glyph(id) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'mk-g');
  svg.innerHTML = SVG[id] || '';
  return withArt(svg, `mk-${id}`);
}

/**
 * Знак концентрации. ОДИН на всё приложение (Алексей 2026-12-23, снимок «Указания»: на плитке стояло голубое кольцо
 * с точкой, в описании зеленоватое двойное кольцо, у «Держу» золотое двойное — «Это ошибка?»): два кольца и точка,
 * цвет «времени действия» (--mk-time). Плитка (tile.js), шапка и текст описания (эта разметка), строка «Держу» и вопрос
 * «Сменить концентрацию?» (tabs/fight.js) берут рисунок отсюда; сверяет tests/ui/tile-marks.test.js.
 */
export function concSign() { return glyph('conc'); }

/** Знак вида урона сам по себе (плитка вида урона). @param {string} type */
export const dmgSign = (type) => glyph(SVG[type] ? type : 'roll');

/** Знак цены хода: тот же, что на кнопках «Боя». @param {'action'|'bonus'|'reaction'} k */
function costGlyph(k) {
  const i = document.createElement('i');
  i.className = 'cost cost-' + k;
  i.setAttribute('aria-hidden', 'true');
  return i;
}

// ── слова ──
// виды урона: [id, существительное («огнём»), прилагательное («огненного»)]
/** @type {[string, string, string][]} */
const DT = [
  ['fire', 'огн(?:[её]м|я|ю)|огонь', 'огненн[а-яё]*'],
  ['cold', 'холод(?:ом|у|а)?', 'холодн[а-яё]*'],
  ['elec', 'электричеств(?:ом|а|у|о)|молни(?:ей|я|ю|и)', 'электрическ[а-яё]*'],
  ['acid', 'кислот(?:ой|ы|е|а|у)', 'кислотн[а-яё]*'],
  ['poi', 'яд(?:ом|а|у)?', 'ядовит[а-яё]*'],
  ['snd', 'звук(?:ом|а|у)?|гром(?:ом|а|у)?', 'звуков[а-яё]*'],
  ['necro', 'некротическ[а-яё]*(?:\\s+энерги[а-яё]*)?', 'некротическ[а-яё]*'],
  ['rad', 'излучени(?:ем|я|ю|е)', 'лучист[а-яё]*|светов[а-яё]*'],
  ['force', 'силов(?:ым|ое|ого|ому)(?:\\s+пол(?:ем|я|ю|е))?', 'силов[а-яё]*'],
  ['psy', 'психическ[а-яё]*(?:\\s+энерги[а-яё]*)?', 'психическ[а-яё]*'],
  ['blunt', 'дробящ[а-яё]*', 'дробящ[а-яё]*'],
  ['pierce', 'колющ[а-яё]*', 'колющ[а-яё]*'],
  ['slash', 'рубящ[а-яё]*', 'рубящ[а-яё]*'],
];
const TYPE_ANY = DT.map(([, n, a]) => `${n}|${a}`).join('|');
/** id вида по слову. @param {string} w */
function typeOf(w) {
  for (const [id, n, a] of DT) if (new RegExp(`^(?:${n}|${a})$`, 'i').test(w.trim())) return id;
  return '';
}
// перечень видов («звук, кислота, огонь…»)
/** @type {[string, string][]} */
const DN = [['snd', 'звук|гром'], ['acid', 'кислот[а-яё]*'], ['fire', 'огонь'], ['cold', 'холод'], ['elec', 'электричество|молни[яи]'], ['poi', 'яд'],
  ['necro', 'некротическ[а-яё]*(?:\\s+энерги[а-яё]*)?'], ['rad', 'излучение'], ['force', 'силов[а-яё]*(?:\\s+поле)?'], ['psy', 'психическ[а-яё]*(?:\\s+энерги[а-яё]*)?'],
  ['blunt', 'дробящ[а-яё]*'], ['pierce', 'колющ[а-яё]*'], ['slash', 'рубящ[а-яё]*']];
const DN_ANY = DN.map((x) => x[1]).join('|');
const DN_ONE = new RegExp(`${B}(?:${DN.map(([, p]) => `(${p})`).join('|')})${E}`, 'gi');

// числа цифрами и словами («120», «тридцати», «ста двадцати»)
const NW = '(?:одн|дв|тр[её]|четыр|пят|шест|сем|восьм|восем|девят|десят|двенадцат|пятнадцат|двадцат|тридцат|сорок|пятидесят|шестидесят|семидесят|восьмидесят|девяност|ст|двухс|тр[её]хс|пятис|тысяч)[а-яё]*';
const NUM = `(?:\\d+(?:[\\s\\u00a0]\\d{3})*|${NW}(?:\\s+${NW}){0,2})`;
const DICE = '(?:\\d+\\s?×\\s?)?\\d*\\s?к\\s?\\d+(?:\\s?[+−-]\\s?(?:\\d*\\s?к\\s?\\d+|\\d+|модификатор[а-яё]*(?:\\s+[а-яё]+)?))*';
const AB = '(?:Силы|Ловкости|Телосложения|Интеллекта|Мудрости|Харизмы)';
const DUR_W = 'раунд(?:а|ов|ы)?|минут(?:а|у|ы)?|час(?:а|ов)?|д(?:ень|ня|ней)|сут(?:ки|ок)';

/** Состояния: id → основа слова. @type {Record<string, string>} */
const CN = {
  blinded: 'ослепл[её]нн?[а-яё]*', charmed: 'очарован[а-яё]*', deafened: 'оглохш[а-яё]*|оглох', frightened: 'испуган[а-яё]*',
  grappled: 'схвачен[а-яё]*', incapacitated: 'недееспособн[а-яё]*', invisible: 'невидим(?:ый|ая|ое|ым|ой|ую|ого|ому|ыми|ых|ы|ым)?',
  paralyzed: 'парализован[а-яё]*', petrified: 'окаменевш[а-яё]*|окаменел[а-яё]*', poisoned: 'отравлен[а-яё]*', prone: 'сбит[а-яё]*\\s+с\\s+ног',
  restrained: 'опутан[а-яё]*', stunned: 'ошеломл[её]н[а-яё]*', unconscious: 'без\\s+сознания|бессознательн[а-яё]*', exhaustion: 'истощени[а-яё]*',
};

/** Правила по важности: [вид, шаблон]. Кто начинается в тексте раньше, тот и берётся; при равенстве — кто выше. @type {[string, string][]} */
const R = [];
R.push(['q', '«[^«»\\n]{2,60}»']);
R.push(['dlist', `(?:${DN_ANY})(?:(?:\\s*,\\s*|\\s+или\\s+|\\s+и\\s+)(?:${DN_ANY})){2,}`]);
R.push(['dmg', `(?:${DICE})\\s+(?:урона\\s+)?(?:${TYPE_ANY})(?:\\s+урон[а-яё]*)?`]);
R.push(['res', `(?:сопротивлени|уязвимост|иммунитет|невосприимчив)[а-яё]*\\s+(?:к\\s+)?(?:урону\\s+)?(?:${TYPE_ANY})(?:\\s+урону)?`]);
R.push(['res', `(?:сопротивлени|уязвимост|иммунитет|невосприимчив)[а-яё]*\\s+(?:к\\s+)?урону`]);
R.push(['dmg', `урон[а-яё]*\\s+(?:${DT.map((x) => x[1]).join('|')})`]);
R.push(['dmg', `(?:${DT.map((x) => x[2]).join('|')})\\s+урон[а-яё]*`]);
R.push(['dmg', `(?:${DICE})\\s+урона`]);
R.push(['dmg', `(?:${DN_ANY})\\s+\\d+(?![\\d\\s]*(?:фут|раунд|минут|час))`]); // итог броска: «огонь 10, излучение 4»
R.push(['heal', `(?:${DICE})\\s+(?:временн[а-яё]*\\s+)?хит(?:ов|а|ы)?|(?:\\d+|${NW})\\s+временн[а-яё]*\\s+хит(?:ов|а|ы)?`]);
R.push(['atk', '(?:(?:рукопашн|дальнобойн)[а-яё]*\\s+)?атак[а-яё]*\\s+(?:заклинанием|оружием)(?:\\s+(?:на\\s+расстоянии|в\\s+ближнем\\s+бою))?|бросок\\s+атаки|к20\\s?[+−-]\\s?\\d+|[+−-]\\d+\\s+к\\s+(?:к20|попаданию)']);
R.push(['save', `спасбросо?к[а-яё]*\\s+${AB}(?:\\s*,?\\s*(?:Сл|сложност[а-яё]*)\\s?\\d+)?|Сл\\s?\\d+(?:\\s+${AB})?`]);
R.push(['tb', 'бонусн[а-яё]*\\s+действи[а-яё]*']);
R.push(['tr', 'реакци(?:ей|я|ю|и|й)']);
R.push(['ta', 'действием|(?:сво[её]|ваше|одно|за|как)\\s+действие']);
R.push(['conc', `концентраци[а-яё]*(?:,?\\s+(?:вплоть\\s+)?до\\s+(?:${NUM}\\s+)?(?:${DUR_W}))?`]);
R.push(['area', `(?:сфер|куб|конус|лини|цилиндр|квадрат|полусфер|стен|круг)[а-яё]*\\s+(?:(?:с\\s+)?(?:радиусом|длиной|ребром|шириной|высотой|стороной|диаметром)\\s+(?:в\\s+)?)?${NUM}\\s+фут[а-яё]*`]);
R.push(['area', `радиус(?:ом|е)?\\s+(?:в\\s+)?${NUM}\\s+фут[а-яё]*`]);
R.push(['dur', `(?:в\\s+течение\\s+|вплоть\\s+до\\s+|до\\s+|на\\s+|через\\s+)?${NUM}\\s+(?:${DUR_W})`]);
R.push(['dur', `(?:в\\s+течение|на|до|через)\\s+(?:одн[а-яё]*\\s+)?(?:${DUR_W})|до\\s+конца\\s+(?:тво|сво|ваш|ег|е[её]|их)[а-яё]*\\s+(?:следующего\\s+)?хода|до\\s+(?:следующего\\s+|ближайшего\\s+)?(?:продолжительного|долгого|короткого)\\s+отдыха`]);
R.push(['inst', 'мгновенн[а-яё]*']);
R.push(['dist', `(?:в\\s+пределах\\s+|на\\s+расстоянии\\s+|в\\s+|до\\s+)?${NUM}(?:\\s?\\/\\s?\\d+)?\\s+фут[а-яё]*`]);
R.push(['touch', 'касани(?:е|ем|я)|на\\s+себя']);
R.push(['ta', 'действие']);
R.push(['adv', '(?:с\\s+)?преимуществ(?:ом|о|а|у)']);
R.push(['dis', '(?:с\\s+)?помех(?:ой|а|у|и)']);
for (const [k, p] of Object.entries(CN)) R.push(['c:' + k, p]);
// правила игры словами: нажатие открывает правило (texts/ru/rules.js)
R.push(['rl:opportunity', '(?:атак[а-яё]*\\s+по\\s+возможности|провоцированн[а-яё]*\\s+атак[а-яё]*)']);
R.push(['rl:crit', 'критическ[а-яё]*\\s+(?:попадани[а-яё]*|удар[а-яё]*)']);
R.push(['rl:short', 'коротк(?:ий|ого|ом|ому)\\s+отдых[а-яё]*']);
R.push(['rl:long', '(?:продолжительн|долг)(?:ий|ого|ом|ому)\\s+отдых[а-яё]*']);
R.push(['rl:temp', 'временн(?:ые|ых|ым|ыми)\\s+хит(?:ы|ов|ам|ами)']);
R.push(['rl:init', 'инициатив[а-яё]*']);
R.push(['rl:ritual', 'ритуал(?:ом|а|ы|ов|е)?']);
R.push(['rl:zero', 'спасбросо?к[а-яё]*\\s+от\\s+смерти']);
R.push(['rl:save', 'спасбросо?к[а-яё]*']);
R.push(['rl:check', 'проверк[а-яё]*\\s+(?:характеристик[а-яё]*|' + AB + ')']);
R.push(['rl:melee', 'рукопашн[а-яё]*\\s+атак[а-яё]*']);
R.push(['rl:rangedatk', 'дальнобойн[а-яё]*\\s+атак[а-яё]*']);
R.push(['rl:thrown', 'метательн[а-яё]*\\s+оружи[а-яё]*']);
R.push(['rl:unarmed', 'безоружн[а-яё]*\\s+(?:удар|атак)[а-яё]*']);
R.push(['rl:improv', '(?:подручн|импровизированн)[а-яё]*\\s+оружи[а-яё]*']);
R.push(['rl:attack', 'бросок\\s+атаки|атак[а-яё]*\\s+(?:оружием|заклинанием)']);
R.push(['rl:attune', 'настро(?:йк[а-яё]*|иться|ившись|ены?|ен[а-яё]+)(?=\\s+на)']);
R.push(['cost', '\\d{1,3}(?:[\\s\\u00a0]\\d{3})*\\s+(?:серебрян|медн|платинов|электрумов)(?:ая|ые|ых)(?=\\s+(?:за|и|или|монет[а-яё]*)(?![а-яё])|\\s*(?:[^а-яё\\s]|$))']);
R.push(['cost', '\\d{1,3}(?:[\\s\\u00a0]\\d{3})*\\s+(?:зм|см|мм|пм|эм|золот[а-яё]*)(?:\\s*,?\\s*(?:(?:он|она|оно|которые|который)\\s+)?(?:не\\s+)?(?:тратится|тратятся|расходуется|расходуются))?']);
R.push(['cost', `(?:${NUM}\\s+)?(?:единиц[а-яё]*\\s+чародейства|очк(?:о|а|ов)\\s+ци|заряд(?:а|ов)?|кост(?:ь|и|ей)\\s+хитов)|ячейк[а-яё]*\\s+(?:\\d+|${NW}|[IVX]+)\\s+круга(?:\\s+(?:или\\s+)?выше)?(?:\\s+(?:не\\s+)?(?:тратится|расходуется))?|(?:не\\s+)?(?:тратится|тратятся|расходуется|расходуются)`]);

/**
 * Слово, которое бывает и правилом, и просто словом: правило оно только рядом с нужными соседями (ВП-10, ВП-22).
 * «Наложить на себя» — дальность, «полагаться на себя» и «принять урон на себя» — обычная речь; «быстрая реакция» — ловкость
 * человека, а не реакция хода; голое «действие» — цена хода, только когда стоит в перечне с другими ценами.
 * @param {string} kind @param {string} w само слово @param {string} pre текст до него @param {string} post текст после @param {Opts} o
 */
function isRule(kind, w, pre, post, o) {
  if (kind === 'touch' && /себя/i.test(w)) {
    return !!o.head || (!pre.trim() && !/^\s*[а-яё]/i.test(post)) || SELF_PRE.test(pre);
  }
  if (kind === 'tr') return !/(?:быстр|мгновенн|скорост|хорош|отличн)[а-яё]*\s+$/i.test(pre);
  if (kind === 'ta' && /^действие$/i.test(w)) return /^\s*(?:,|и|или)\s*(?:бонусн[а-яё]*\s+действи|реакци)/i.test(post) || /осталось:\s*$/i.test(pre);
  return true;
}
/** Слова о деньгах внутри цены. */
const MONEY = /зм|см|мм|пм|эм|золот|серебрян|медн|платинов|электрумов/;
const SELF_PRE = /(?:дальност[а-яё]*(?:\s+не)?|нал[оа]ж[а-яё]*|наклад[а-яё]*|(?:со)?твор[а-яё]*|заклинани[а-яё]*|только|лишь)\s+[«(]?$/i;

const RX = new RegExp(`${B}(?:${R.map(([, p]) => `(${p})`).join('|')})${E}`, 'gi');
const AREA_OF = (/** @type {string} */ w) => /^(куб|квадрат|стен)/i.test(w) ? 'cube' : /^конус/i.test(w) ? 'cone' : /^лини/i.test(w) ? 'line' : /^цилиндр/i.test(w) ? 'cyl' : 'sphere';

/** @type {[string, number][]} */
const NUMW = [['одн', 1], ['дв', 2], ['тр', 3], ['четыр', 4], ['пят', 5], ['шест', 6], ['сем', 7], ['восьм', 8], ['восем', 8], ['девят', 9], ['десят', 10]];
/**
 * Сколько штук запаса названо в куске: число, слово («две»), ед. число без числа («единицу», «заряд», «ячейку», «кость») = 1.
 * Множественное без числа («кости хитов восстанавливаются») — 0, знаков не ставим.
 * @param {string} t
 */
function countIn(t) {
  if (/ячейк/i.test(t)) return 1;
  const d = /^\s*(\d+)/.exec(t);
  if (d) return Number(d[1]);
  const w = /^\s*([а-яё]+)\s/i.exec(t);
  if (w) { const hit = NUMW.find(([p]) => w[1].toLowerCase().startsWith(p)); if (hit) return Number(hit[1]); }
  if (/^\s*(?:единиц[уа]|очко|заряд|кость)(?![а-яё])/i.test(t)) return 1;
  return 0;
}

/** @param {string} cls @param {string} text @param {Node} [lead] */
function span(cls, text, lead) {
  const s = document.createElement('span');
  // короткое не рвём («+5 к к20»), длинное переносится: одной строкой оно ушло бы за край окна
  s.className = 'mk ' + cls + (text.length > 30 ? ' mk-long' : '');
  if (lead) s.append(lead);
  s.append(text);
  return s;
}

/** Урон: свой цвет и знак вида. @param {string} type @param {string} text */
export function dmgSpan(type, text) {
  const t = SVG[type] ? type : 'roll';
  const s = span('mk-d mk-' + t, text, glyph(t));
  s.dataset.dmg = t;
  return s;
}

/** Вид урона в тексте, без кубиков: ищем слово вида внутри куска. @param {string} txt */
function typeIn(txt) {
  const m = new RegExp(`${B}(${TYPE_ANY})${E}`, 'i').exec(txt);
  return m ? typeOf(m[2]) : '';
}

/**
 * Одна находка → узел.
 * @param {string} kind @param {string} txt @param {Opts} o
 * @returns {Node}
 */
function wrap(kind, txt, o) {
  const [k, v] = kind.split(':');
  return linkOf(k, v, txt, wrap0(k, v, txt, o), o);
}

/**
 * Размеченное слово открывает своё объяснение: вид урона, правило, запас.
 * @param {string} k @param {string} v @param {string} txt @param {Node} n @param {Opts} o @returns {Node}
 */
function linkOf(k, v, txt, n, o) {
  // слово открывает своё правило (не на странице самого этого правила)
  const rule = k === 'rl' ? (v === 'attack' ? atkRule(txt) : v)
    : k === 'atk' ? atkRule(txt)
    : k === 'dur' && /отдых/i.test(txt) ? (/коротк/i.test(txt) ? 'short' : 'long')
      : k === 'heal' && /временн/i.test(txt) ? 'temp'
        : k === 'cost' ? costRule(txt)
          : k === 'touch' ? (/себя/i.test(txt) ? 'self' : 'touch')
            : RULE_OF[k];
  if (!(n instanceof HTMLElement) || (o.head && !o.link)) return n;
  // вид урона открывает свой вид («огнём» → Огонь), общий урон и лечение — правило
  if (k === 'dmg' || k === 'res') {
    const t = n.dataset.dmg || typeIn(txt);
    if (k === 'dmg' && t && t !== 'roll' && o.self !== 'dmg:' + t && lookupDmg(t)) { linkDesc(n, 'dmg:' + t); return n; }
    if (k === 'dmg' && t && o.self === 'dmg:' + t) { n.classList.add('mk-self'); return n; }
  }
  if (rule && ruleTips[rule] && o.self !== 'rule:' + rule) linkDesc(n, 'rule:' + rule);
  // слово о правиле, чья страница уже открыта: цвет остаётся (это тот же термин), нажимать нечего — помечаем «ты здесь»
  else if (rule && o.self === 'rule:' + rule) n.classList.add('mk-self');
  return n;
}

/** Какое правило объясняет слова об атаке: вид атаки точнее общего «броска атаки». @param {string} txt */
function atkRule(txt) {
  if (/метательн/i.test(txt)) return 'thrown';
  if (/рукопашн/i.test(txt)) return 'melee';
  if (/дальнобойн/i.test(txt)) return 'rangedatk';
  if (/оружием/i.test(txt)) return 'weaponatk';
  if (/заклинанием/i.test(txt)) return 'spellatk';
  return 'attack';
}

/** Какое правило объясняет цену: запас по словам, деньги, «тратится». @param {string} txt */
function costRule(txt) {
  if (/ячейк/i.test(txt)) return 'slots';
  if (/\d/.test(txt) && MONEY.test(txt)) return 'money';
  const kind = kindOfWords(txt);
  if (kind) return COST_RULE[kind] || '';
  if (/трат|расходу/i.test(txt)) return 'comp';
  return '';
}

/** Запас из res.js → правило. @type {Record<string, string>} */
const COST_RULE = { sorc: 'sorc', charge: 'charges', hd: 'hd', ki: 'ki', slot: 'slots' };

/** Есть ли текст вида урона (без словаря листа — по словарю слов). @param {string} t */
function lookupDmg(t) { return !!damageTexts[t]; }

/** Какой вид разметки каким правилом объясняется. @type {Record<string, string>} */
const RULE_OF = { conc: 'conc', adv: 'adv', dis: 'adv', res: 'res', tr: 'reaction', atk: 'attack', save: 'save', ta: 'action', tb: 'action', heal: 'heal', dmg: 'damage', area: 'area', dist: 'range', dur: 'dur', inst: 'inst' };

/** Сделать слово нажимаемым: откроет описание по ссылке, у состояния (cond:…) подсказку. @param {HTMLElement} n @param {string} ref */
export function linkDesc(n, ref) {
  if (ref.startsWith('cond:')) n.dataset.tip = ref.slice(5); else n.dataset.desc = ref;
  n.classList.add('mk-desc');
  n.setAttribute('role', 'button');
  n.tabIndex = 0;
  return n;
}

/** @param {string} k @param {string} v @param {string} txt @param {Opts} o @returns {Node} */
function wrap0(k, v, txt, o) {
  switch (k) {
    case 'rl': return span('mk-rl', txt);
    case 'dlist': {
      const f = document.createDocumentFragment();
      let last = 0;
      for (const m of txt.matchAll(DN_ONE)) {
        const i = m.slice(2).findIndex((x) => x !== undefined);
        const at = m.index + m[1].length;
        const w = m[0].slice(m[1].length);
        if (at > last) f.append(txt.slice(last, at));
        const t = span('mk-t mk-' + DN[i][0], w);
        if (!o.head && damageTexts[DN[i][0]] && o.self !== 'dmg:' + DN[i][0]) linkDesc(t, 'dmg:' + DN[i][0]);
        f.append(t);
        last = at + w.length;
      }
      f.append(txt.slice(last));
      return f;
    }
    case 'dmg': return dmgSpan(typeIn(txt) || 'roll', txt);
    case 'res': { const t = typeIn(txt); return span('mk-res' + (t ? ' mk-' + t : ''), txt, glyph(t || 'shield')); }
    case 'heal': return span('mk-h', txt, glyph('heal'));
    case 'atk': return span('mk-r mk-atk', txt);
    case 'save': return span('mk-r mk-save', txt);
    case 'ta': return span('mk-time mk-ta', txt, costGlyph('action'));
    case 'tb': return span('mk-time mk-tb', txt, costGlyph('bonus'));
    case 'tr': return span('mk-time mk-tr', txt, costGlyph('reaction'));
    case 'conc': return span('mk-dur mk-conc', txt, glyph('conc'));
    case 'dur': return span('mk-dur', txt, glyph('dur'));
    case 'inst': return o.head ? span('mk-dur', txt, glyph('dur')) : document.createTextNode(txt); // «мгновенно» только в шапке
    case 'area': return span('mk-area', txt, glyph(AREA_OF(txt)));
    case 'dist': return span('mk-dist', txt, glyph('dist'));
    case 'touch': return span('mk-dist', txt, glyph('touch'));
    case 'adv': return span('mk-adv', txt);
    case 'dis': return span('mk-dis', txt);
    case 'cost': {
      if (/\d/.test(txt) && MONEY.test(txt)) return span('mk-cost', txt, glyph('coin'));
      const n = span('mk-cost', txt);
      // цена в запасе — рядом столько же знаков этого запаса, как у героя (Алексей 2026-12-14)
      const kind = kindOfWords(txt);
      const k = kind && countIn(txt);
      const pips = k ? costPips(kind, k) : null;
      if (pips) n.append(pips);
      return n;
    }
    case 'c': {
      if (o.noTip === v || o.self === 'cond:' + v || !conditionTexts[v]) return span('mk-cnd0', txt);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mk mk-cnd';
      b.dataset.tip = v;
      b.textContent = txt;
      return b;
    }
  }
  return document.createTextNode(txt);
}

/** @typedef {{ head?: boolean, link?: boolean, noTip?: string, self?: string }} Opts  link — в шапке шторки слова открывают правила (в карточках-кнопках нет); head — шапка (там помечается и «мгновенно»); noTip — состояние, чьё правило уже открыто; self — ссылка открытой страницы справки (desc.js): её название не нажимается */

/**
 * «Название» в кавычках → нажимаемое название (кавычки остаются снаружи). Не знаем такого — null.
 * @param {string} txt @param {Opts} o @returns {Node|null}
 */
function quoted(txt, o) {
  if (o.head) return null;
  const name = txt.slice(1, -1);
  const ref = lookup(name);
  if (!ref || ref === o.self || (ref.startsWith('cond:') && o.noTip === ref.slice(5))) return null;
  // строчное слово, а не <button>: кнопку браузер переносит целиком, и «кавычка» оставалась одна в конце строки (ВП-11)
  const n = document.createElement('span');
  n.className = (ref.startsWith('cond:') ? 'mk mk-cnd' : 'mk mk-name') + (name.length > 20 ? ' mk-long' : '');
  n.textContent = name;
  const f = document.createDocumentFragment();
  f.append('«', linkDesc(n, ref), '»');
  return f;
}

/**
 * Простой текст → узлы с разметкой.
 * @param {string} s @param {Opts} [o]
 * @returns {DocumentFragment}
 */
export function markText(s, o = {}) {
  const f = document.createDocumentFragment();
  let last = 0;
  RX.lastIndex = 0;
  /** @type {RegExpExecArray|null} */
  let m;
  while ((m = RX.exec(s))) {
    const at = m.index + m[1].length;
    const w = m[0].slice(m[1].length);
    if (!w) { RX.lastIndex = at + 1; continue; }
    let gi = 2;
    while (gi < m.length && m[gi] === undefined) gi++;
    const kind = R[gi - 2][0];
    if (!isRule(kind, w, s.slice(0, at), s.slice(at + w.length), o)) { RX.lastIndex = at + w.length; continue; }
    /** @type {Node|null} */
    let node = null;
    if (kind === 'q') {
      // незнакомое в кавычках: слова внутри получают обычную разметку (внутри кавычек других кавычек нет)
      node = quoted(w, o);
      if (!node) {
        const f2 = document.createDocumentFragment();
        const end = at + w.length;
        f2.append('«', markText(w.slice(1, -1), o), '»');
        RX.lastIndex = end; // общий RX: вложенный markText сдвинул его
        node = f2;
      }
    }
    if (at > last) f.append(s.slice(last, at));
    f.append(node || wrap(kind, w, o));
    last = at + w.length;
  }
  if (last < s.length) f.append(s.slice(last));
  return f;
}

// «урона», идущее сразу за явной меткой урона: втягиваем в ту же метку, чтобы знак не повторялся
const TAIL = new RegExp(`^(\\s+(?:(?:${DT.map((x) => x[2]).join('|')})\\s+)?урон[а-яё]*(?:\\s+(?:${DT.map((x) => x[1]).join('|')}))?)${E}`, 'i');

const END_VERB = /(?:конча|заканчива|оканчива|прекраща)ется|(?:закончится|кончится|окончится|прекратится)/i;

/** Слова о возвращении: своя шапка, иначе под «Когда кончается» стояло «Когда восстанавливается» (ОЩ-152). */
const BACK_HEAD = /^(?:Когда (?:снова можно|восстанавливается|возвращается)|Снова|Восстановление|Перезарядка)\s*:\s*/i;

/** Плашка под абзацем: «Когда кончается», «Когда снова можно» или «Заряды» — по тому, о чём сам текст. @param {string} text */
function endBox(text) {
  const t = text.trim();
  const back = BACK_HEAD.test(t) || (!/^Когда кончается/i.test(t) && /(?:снова (?:на |работает)|доступно снова|восстанавлива(?:ет|ют))/i.test(t) && !END_VERB.test(t));
  const head = /^Заряды\s*:/i.test(t) ? 'Заряды' : back ? 'Когда снова можно' : 'Когда кончается';
  const d = document.createElement('div');
  d.className = 'mk-end';
  const h = document.createElement('b');
  h.className = 'mk-end-h';
  h.append(glyph('dur'), head);
  const body = document.createElement('div');
  body.append(markText(t.replace(/^(?:Когда\s+кончается|Заряды)\s*:\s*/i, '').replace(BACK_HEAD, '').replace(/^./, (c) => c.toUpperCase())));
  d.append(h, body);
  return d;
}

/**
 * Свой текст описания с разметкой важного в коробку шторки. \n — абзацы.
 * @param {HTMLElement} box @param {string} text @param {Opts} [o]
 */
export function markInto(box, text, o = {}) {
  const ownEnd = /\{e\|/.test(text); // явная плашка есть — свои фразы «кончается» не выносим
  for (const para of text.split('\n')) {
    const p = document.createElement('p');
    p.className = 'drawer-text';
    p.dataset.mk = '1';
    /** @type {HTMLElement[]} */
    const ends = [];
    const pieces = parseMarkup(para);
    for (let i = 0; i < pieces.length; i++) {
      const piece = pieces[i];
      if (piece.kind === 'text') {
        let t = piece.text;
        if (!ownEnd && END_VERB.test(t)) {
          // фразы про окончание уходят в плашку под абзацем
          const parts = t.replace(/([.!?…])\s+(?=[А-ЯЁ«—])/g, '$1\u0001').split('\u0001');
          /** @type {string[]} */
          const keep = [];
          for (const [j, x] of parts.entries()) {
            // кусок фразы вокруг метки («…спасбросок; при успехе слепота кончается») плашкой не бывает: рвалась бы сама фраза (ОЩ-140)
            const whole = (j > 0 || i === 0) && (j < parts.length - 1 || i === pieces.length - 1 || /[.!?…]\s*$/.test(x));
            if (whole && END_VERB.test(x) && x.length < 400) ends.push(endBox(x));
            else keep.push(x);
          }
          t = keep.join(' ');
        }
        p.append(markText(t, o));
      } else if (piece.kind === 'e') ends.push(endBox(piece.text));
      else if (piece.kind === 'd') {
        let t = piece.text;
        const next = pieces[i + 1];
        const tail = next?.kind === 'text' ? TAIL.exec(next.text) : null;
        if (tail && next) { t += tail[1]; next.text = next.text.slice(tail[1].length); }
        p.append(linkOf('dmg', '', t, dmgSpan(piece.type && piece.type !== 'roll' ? piece.type : typeIn(t) || 'roll', t), o));
      } else if (piece.kind === 'h') p.append(linkOf('heal', '', piece.text, span('mk-h', piece.text, glyph('heal')), o));
      else if (piece.kind === 'r') {
        const atk = /атак|к20/i.test(piece.text);
        p.append(linkOf(atk ? 'atk' : 'save', '', piece.text, span('mk-r ' + (atk ? 'mk-atk' : 'mk-save'), piece.text), o));
      }
    }
    if (p.textContent?.trim()) box.append(p);
    box.append(...ends);
  }
}

/**
 * Шапка шторки и строки фактов (Время, Дальность, Длительность, Урон…): те же знаки, здесь и «мгновенно».
 * Помечает текстовые узлы на месте; кнопки и уже помеченное не трогает. Повторный вызов ничего не делает.
 * @template {Element|null} T
 * @param {T} root
 * @returns {T}
 */
export function markHead(root, inDrawer = false) {
  if (!root || /** @type {HTMLElement} */ (root).dataset.mk) return root;
  /** @type {HTMLElement} */ (root).dataset.mk = '1';
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => !n.nodeValue?.trim() || n.parentElement?.closest('button, a, svg, input, textarea, .mk') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
  });
  /** @type {Text[]} */
  const ns = [];
  while (w.nextNode()) ns.push(/** @type {Text} */ (w.currentNode));
  // в шторке (шапка, факты) слова открывают правила; на карточках «Боя» нажатие — сама карточка
  const link = (inDrawer || !!/** @type {HTMLElement} */ (root).closest?.('.drawer')) && !/** @type {HTMLElement} */ (root).closest('.ft-card, button, [role=button]');
  for (const n of ns) {
    // в шапке «действие» само по себе и есть цена хода
    const s = n.nodeValue || '';
    const f = new RegExp(`^\\s*(?:${DICE})\\s*$`).test(s) ? (() => { const x = document.createDocumentFragment(); const d = dmgSpan('roll', s.trim()); if (link && ruleTips.damage) linkDesc(d, 'rule:damage'); x.append(d); return x; })()
      : /^\s*действие\s*$/i.test(s) ? (() => { const x = document.createDocumentFragment(); x.append(headLink(span('mk-time mk-ta', s.trim(), costGlyph('action')), link && 'action')); return x; })()
      : markHeadLine(s, link);
    n.replaceWith(f);
  }
  // на карточке-кнопке нажатие — сама карточка: слово-состояние там метка, а не кнопка в кнопке (обход 2026-12-19:
  // вложенную кнопку 77×14 пальцем не поймать, описание состояния откроется из шторки карточки)
  if (/** @type {HTMLElement} */ (root).closest?.('button, [role=button]') || /** @type {HTMLElement} */ (root).classList?.contains('ft-card-h')) {
    for (const b of /** @type {HTMLElement} */ (root).querySelectorAll('button.mk, .mk-name[role], .mk-cnd[role]')) {
      const sp = document.createElement('span');
      sp.className = b.classList.contains('mk-cnd') ? 'mk mk-cnd0' : b.className;
      sp.textContent = b.textContent;
      b.replaceWith(sp);
    }
  }
  return root;
}

/** Строка шапки «I круг · действие · концентрация»: каждое звено отдельно. @param {string} s */
/** В шапке шторки слово тоже открывает своё правило. @param {HTMLElement} n @param {string|false} rule */
function headLink(n, rule) { if (rule && ruleTips[rule]) linkDesc(n, 'rule:' + rule); return n; }

/** @param {string} s @param {boolean} link — слова открывают свои правила (шапка шторки, а не карточка-кнопка) */
function markHeadLine(s, link) {
  const f = document.createDocumentFragment();
  s.split(/(\s·\s)/).forEach((part) => {
    if (/^\s·\s$/.test(part)) { f.append(part); return; }
    if (/^действие$/i.test(part.trim())) { f.append(headLink(span('mk-time mk-ta', part, costGlyph('action')), link && 'action')); return; }
    if (/^реакция$/i.test(part.trim())) { f.append(headLink(span('mk-time mk-tr', part, costGlyph('reaction')), link && 'reaction')); return; }
    if (/^концентрация$/i.test(part.trim())) { f.append(headLink(span('mk-dur mk-conc', part, glyph('conc')), link && 'conc')); return; }
    // круг в шапке описания — тем же знаком, что на плитке (римская цифра в рамке), и словом «круг» рядом
    const lvl = link ? /^([IVX]+)\sкруг$/.exec(part.trim()) : null;
    if (lvl) {
      const box = document.createElement('i');
      box.className = 'tk-lvl';
      box.textContent = lvl[1];
      const w = span('mk-lvl', ' круг');
      w.prepend(box);
      w.setAttribute('aria-label', part.trim());
      f.append(headLink(w, 'slots'));
      return;
    }
    f.append(markText(part, { head: true, link }));
  });
  return f;
}

/**
 * Кнопка или плашка вида урона: свой цвет и знак вида (те же, что в описаниях).
 * @param {HTMLElement} el @param {string} type id вида урона
 */
export function dmgMark(el, type) {
  if (!SVG[type]) return el;
  el.dataset.dmg = type;
  el.classList.add('mk-tag');
  el.prepend(glyph(type));
  return el;
}


/** Кнопка или плашка состояния: цвет состояний, как в описаниях. @param {HTMLElement} el */
export function condMark(el) {
  el.classList.add('mk-tag', 'mk-tag-cond');
  return el;
}

/** Что в шторке размечать по мере появления: факты, итоги бросков, строки и подписи. */
export const LIVE = '.tk-facts dd, .drawer-text, .drawer-foot, .ft-note, .tot-s, .ft-offer .pk-row-t > span, .ft-card-h, .fd-offer .pk-row-t > span, .gr-atk';

/**
 * Следит за коробкой: всё новое по LIVE получает разметку (итог броска появляется уже после открытия шторки).
 * @param {HTMLElement} box
 */
export function markLive(box) {
  const run = () => box.querySelectorAll(LIVE).forEach((e) => markHead(e));
  new MutationObserver(run).observe(box, { childList: true, subtree: true });
  return run;
}
