// ЗНАЕТ ЛИ СКИН ЭТОТ ЗНАК (Алексей 2027-01-02: «когда скин рисуется, это тоже было отрисовано»). Знак «Правил стола» был вписан
// прямо в экран, без имени, и в «Карнавале» среди нарисованных остался линиями кода. Обход витрины собирает все знаки листа:
// у каждого обязана быть дорога к рисунку скина. Дорог три:
//  — клетка на общей картинке: id в engine/ui/sign-cells.js, на теге data-art;
//  — своё имя --art-ic-… : lineIcon('имя') и строка в engine/ui/cover.css;
//  — рисунок целиком под своим именем, список NAMED ниже.
// Остальное рисует код у всех скинов; такие знаки перечислены в BY_CODE, и новый туда только после «да» Алексея.

/** Скин рисует их под своим именем (правила в cover.css). @type {Record<string, string>} */
export const NAMED = {
  '.sg-nest': '--art-nest', '.sg-moon': '--art-moon',
  ':is(.lv-plus, .lv-go, .lv-layer) > .lv-m': '--art-level', ':is(.pt-m, .lv-to, .lv-fly) > .lv-m': '--art-pt1',
  '.ft-undo > svg': '--p-btn-undo', '.ft-gear > svg': '--p-btn-gear',
  '.ow-gun': '--art-gun-fire', '.ow-flask': '--art-flask', '.ward-pic > svg': '--m-ward',
};

/** Запасы и знаки на их месте у всех скинов одни (Алексей 2027-01-02), скин о них не знает нарочно. Клетка обязана быть. @type {string[]} */
export const COMMON = ['svg[data-mk][style*="--mk-x"]'];

/** Рисует код, одинаково у всех скинов. @type {Record<string, string>} */
export const BY_CODE = {
  '.st-ic': 'знаки шагов в окне броска и уровня', '.lv-from': 'кружок «откуда» на дорожке уровня', '.lv-rim': 'вспышка по краю окна уровня', '.lv-bead > svg': 'огонёк, бегущий по дорожке уровня',
  // рисунок-подсказка к выбору, вид одобрен с окном (#699). Оставить общим решил координатор по словам Алексея 2027-01-02 о скинах
  // «пока больше не будем рисовать ничего» (cmsg_01Qaby4ZU9dFW8BFLzAqUGJeGeKAeVaAP9tAxuAngLZxjQ); это не его ответ на сам вопрос
  '.set-pic': 'рисунки выбора в «Настройках»: цвет берут у половинки',
  '.sd-lines': 'линии левой шторки', '.hp-art': 'росток и оберег в окне хитов: краски --art-*', '.el-all': 'четыре стихии разом',
  '.as-fig': 'астральное тело', '.ow-suit': 'мистический доспех', '.ow-con': 'созвездия', '.ow-arrow': 'магические стрелы', '.ow-rune': 'руны',
  '.ow-d20': 'кубик знамения', '.ow-ic': 'значок своей механики в «Запасах»', '.sb-pic > svg': 'стрелки обмена', '.tk-mk-att > svg': 'ромб настройки на вещь',
};

/**
 * Знаки листа, о которых скин не знает. Выполняется в странице. @param {{ known: string }} o
 * @returns {string[]} где стоит и начало рисунка
 */
export function strangers({ known }) {
  return [...document.querySelectorAll('.skin-on svg')]
    .filter((s) => s.getClientRects().length && !s.parentElement?.closest('svg') && !s.matches(known)
      && !(/** @type {SVGElement} */ (s)).dataset.art && !getComputedStyle(s).getPropertyValue('--art-ic'))
    .map((s) => `${[s.parentElement?.parentElement, s.parentElement, s].map((e) => `${e?.tagName.toLowerCase()}.${(e?.getAttribute('class') || '').split(' ')[0]}`).join(' > ')}: ${s.innerHTML.trim().slice(0, 60)}`);
}
