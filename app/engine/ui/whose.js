// @ts-check
// ЧЬЁ ЗАКЛИНАНИЕ, на экране. Заклинание связано с одним классом и берёт его характеристику (PHB 2014, гл. 6; в наборе 2024 так
// же). Его знают два класса героя — на карточке выбирают, чьим накладывать. Открывается она на том, у кого числа лучше (core/whose.js),
// они же стоят на плитке. Спрашиваем, только когда выбор что-то меняет, и под именем класса пишем что: сложность, атака, волна
// дикой магии, своё умение. Не меняет ничего — выбора нет, классы названы плашкой: две кнопки с одним делом не стоят рядом.
import { ABILITY_NAMES } from '../format/dict.js';
import { clsPerks, ownersOf } from '../core/whose.js';
import { spellTexts } from '../../texts/ru/spells/index.js';
import { modeSwitch } from './modes.js';
import { signed } from './words.js';

/** Сложность, которую книга даёт только словами: распознать иллюзию проверкой против Сл ваших заклинаний. */
const DC_WORDS = /(Сл|сложност[а-яё]*) (ваших )?заклинаний/i;

/** Какие числа класса берёт заклинание: атаку, сложность, саму характеристику (лечение, проверка). @param {any} ctx @param {any} rec */
function takes(ctx, rec) {
  const own = JSON.stringify(rec), all = own + JSON.stringify((rec.summon?.creature && ctx.rules.creatures?.get(rec.summon.creature)) || '');
  return {
    atk: own.includes('"atk":') || all.includes('spell.atk'),
    dc: own.includes('"save":') || own.includes('"saveLater":') || all.includes('spell.dc') || DC_WORDS.test(`${rec.note || ''} ${JSON.stringify(/** @type {any} */ (spellTexts)[rec.id] || '')}`),
    mod: all.includes('spell.mod') || own.includes('"skill":"cast"'),
  };
}

/**
 * Чем классы различаются в этом заклинании, словами под именем класса. Одинаковое не пишем.
 * @param {any} ctx @param {any} rec @param {any[]} own записи классов @returns {string[]}
 */
function differ(ctx, rec, own) {
  const t = takes(ctx, rec), perks = clsPerks(ctx.sheet, ctx.rules, rec);
  /** Число, которое у классов разное. @param {(s: any) => any} of */
  const split = (of) => new Set(own.map(of)).size > 1;
  const atk = t.atk && split((s) => s.atk), dc = t.dc && split((s) => s.dc), mod = (s) => ctx.sheet.mod[s.ab];
  return own.map((s) => {
    const nums = [atk ? `атака ${signed(s.atk)}` : '', dc ? `Сл ${s.dc}` : '', t.mod && !atk && !dc && split(mod) ? `${ABILITY_NAMES[/** @type {keyof typeof ABILITY_NAMES} */ (s.ab)]} ${signed(mod(s))}` : ''].filter(Boolean);
    const more = perks[s.cls] || [];
    if (more.includes('surge')) nums.push(nums.length ? 'волна' : 'возможна волна');
    return (nums.length ? nums : more).join(' · ');
  });
}

/** Классы, между которыми есть что выбирать: знают двое и выбор что-то меняет; иначе пусто. @param {any} ctx @param {any} rec @returns {any[]} */
function pick(ctx, rec) {
  const own = ownersOf(ctx.sheet, rec.id);
  return own.length > 1 && differ(ctx, rec, own).some(Boolean) ? own : [];
}

/** Запись заклинания, с которой открыть карточку: выбранного класса, иначе с лучшими числами. @param {any} ctx @param {any} rec @param {any} sp @returns {any} */
export function ownSp(ctx, rec, sp) {
  const own = ownersOf(ctx.sheet, rec.id);
  return own.length < 2 ? sp : own.find((s) => s.cls === sp?.cls) || own[0];
}

/** Класс для команды: назван, только когда выбирал игрок; иначе его берёт ядро, и доступны способы всех классов. @param {any} ctx @param {any} rec @param {any} sp @returns {string|undefined} */
export const clsOf = (ctx, rec, sp) => (sp?.cls && pick(ctx, rec).length ? sp.cls : undefined);

/** Переключатель «Класс»; выбирать нечего — его нет. @param {any} ctx @param {any} rec @param {any} sp @param {any} mode @param {(s: any) => void} set */
export function whoseRow(ctx, rec, sp, mode, set) {
  const own = mode.held || mode.book ? [] : pick(ctx, rec);
  if (!own.length) return null;
  const by = differ(ctx, rec, own);
  return modeSwitch(own.map((s, i) => ({ v: s.cls, n: ctx.rules.classes.get(s.cls)?.n || s.cls, by: by[i] || undefined })), sp?.cls,
    (v) => set(own.find((s) => s.cls === v)), { label: 'Класс', key: 'whose' });
}

/** Чьё заклинание, плашкой: у героя с двумя заклинательными классами, когда выбирать не из чего. @param {any} ctx @param {any} rec @param {any} sp @param {any} mode */
export function clsFact(ctx, rec, sp, mode) {
  if (!sp?.cls || (ctx.sheet.spellcasting || []).length < 2 || (!mode.held && !mode.book && pick(ctx, rec).length)) return '';
  const own = mode.held || mode.book ? [sp] : ownersOf(ctx.sheet, rec.id);
  return (own.length ? own : [sp]).map((s) => ctx.rules.classes.get(s.cls)?.n).filter(Boolean).join(', ');
}
