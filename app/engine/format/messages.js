// Проверка команд (экран → ядро) и событий (ядро → живая панель) по словарям dict.COMMANDS и dict.EVENTS.
// Команда и событие — запись {t:'имя', …поля}. Лишних полей не бывает.

import { COMMANDS, EVENTS, ABILITY_NAMES, SKILLS, DAMAGE, CONDITIONS } from './dict.js';

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Значение по типу поля.
 * @param {string} type id, res, ids, int, num, bool, str, ab, skill, dmg, cond, obj, list
 * @param {any} v
 */
function fits(type, v) {
  switch (type) {
    case 'id': return typeof v === 'string' && ID.test(v);
    // запас умения или заклинания; то же заклинание от второй черты — свой запас: «маскировка@ваятель-рун» (derive.js, addSpell)
    case 'res': return typeof v === 'string' && v.split('@').length < 3 && v.split('@').every((x) => ID.test(x));
    case 'ids': return Array.isArray(v) && v.every((x) => typeof x === 'string' && ID.test(x));
    case 'int': return Number.isInteger(v);
    case 'num': return typeof v === 'number' && Number.isFinite(v);
    case 'bool': return typeof v === 'boolean';
    case 'str': return typeof v === 'string';
    case 'ab': return typeof v === 'string' && v in ABILITY_NAMES;
    case 'skill': return typeof v === 'string' && v in SKILLS;
    case 'dmg': return typeof v === 'string' && v in DAMAGE;
    case 'cond': return typeof v === 'string' && v in CONDITIONS;
    case 'obj': return v !== null && typeof v === 'object' && !Array.isArray(v);
    case 'list': return Array.isArray(v);
  }
  return false;
}

/**
 * @param {Record<string,{n:string, f:Record<string,string>}>} dict @param {any} m @param {string} what
 * @returns {string[]}
 */
function check(dict, m, what) {
  if (m === null || typeof m !== 'object' || Array.isArray(m)) return [`${what}: ждал запись {t:'…'}`];
  const spec = dict[m.t];
  if (!spec) return [`${what} «${m.t}» нет в словаре`];
  /** @type {string[]} */
  const errs = [];
  for (const [k, type] of Object.entries(spec.f)) {
    const may = type.endsWith('?');
    const t = may ? type.slice(0, -1) : type;
    if (m[k] === undefined) {
      if (!may) errs.push(`${what} «${m.t}»: нет поля «${k}»`);
    } else if (!fits(t, m[k])) errs.push(`${what} «${m.t}»: поле «${k}» должно быть ${t}`);
  }
  for (const k of Object.keys(m)) if (k !== 't' && !(k in spec.f)) errs.push(`${what} «${m.t}»: лишнее поле «${k}»`);
  return errs;
}

/** Команда экрана ядру. @param {any} cmd */
export const checkCommand = (cmd) => check(COMMANDS, cmd, 'команда');

/** Событие ядра живой панели. @param {any} ev */
export const checkEvent = (ev) => check(EVENTS, ev, 'событие');
