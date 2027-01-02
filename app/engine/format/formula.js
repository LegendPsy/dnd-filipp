// Формулы в правилах: '1d10 + clvl', 'max(1, mod.cha)', '(slot+5)d6', 'step(lvl, 1:2, 6:3, 11:4, 16:5)'.
// Без eval: свой маленький разбор. Деление всегда вниз (как в правилах D&D), вверх — прибавить заранее: (lvl + 1) / 2.
// Кубик формула не бросает сама: бросок передаётся снаружи (ядро бросает честно, завет 14).

import { VARS, FUNCS, ABILITIES, MOD_SLOTS } from './dict.js';

/**
 * @typedef {{t:'num', v:number}
 *   | {t:'var', name:string}
 *   | {t:'neg', a:Node}
 *   | {t:'bin', op:'+'|'-'|'*'|'/', a:Node, b:Node}
 *   | {t:'dice', n:Node, d:Node}
 *   | {t:'fn', name:string, args:Node[]}
 *   | {t:'step', x:Node, pairs:Array<[number, Node]>}} Node
 */

/** @typedef {{t:string, v?:any, at:number}} Tok */

/**
 * Разбивает формулу на слова.
 * @param {string} src
 * @returns {Tok[]}
 */
function lex(src) {
  /** @type {Tok[]} */
  const out = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === ' ' || c === '\t') { i++; continue; }
    if (/[0-9.]/.test(c)) {
      const m = /^[0-9]+(?:\.[0-9]+)?|^\.[0-9]+/.exec(src.slice(i));
      if (!m) throw new FormulaError(`не число в «${src}»`, i);
      out.push({ t: 'num', v: Number(m[0]), at: i });
      i += m[0].length;
      continue;
    }
    if (/[a-z_]/i.test(c)) {
      // «d» перед цифрой или скобкой — это кубик: 2d6, d8, (slot+5)d6
      if (c === 'd' && /[0-9(]/.test(src[i + 1] ?? '')) {
        out.push({ t: 'd', at: i });
        i++;
        continue;
      }
      const m = /^[a-z_][a-z0-9_]*(?:\.[a-z0-9_]+)*/i.exec(src.slice(i));
      if (!m) throw new FormulaError(`непонятное слово в «${src}»`, i);
      out.push({ t: 'id', v: m[0], at: i });
      i += m[0].length;
      continue;
    }
    if ('+-*/(),:'.includes(c)) {
      out.push({ t: c, at: i });
      i++;
      continue;
    }
    throw new FormulaError(`знак «${c}» не понимаю в «${src}»`, i);
  }
  return out;
}

export class FormulaError extends Error {
  /** @param {string} msg @param {number} [at] */
  constructor(msg, at) {
    super(msg);
    this.at = at;
  }
}

/**
 * Разбирает формулу в дерево.
 * @param {string|number} src
 * @returns {Node}
 */
export function parse(src) {
  if (typeof src === 'number') return { t: 'num', v: src };
  const toks = lex(String(src));
  let p = 0;
  const peek = () => toks[p];
  /** @param {string} t */
  const take = (t) => {
    const k = toks[p];
    if (!k || k.t !== t) throw new FormulaError(`ждал «${t}» в «${src}»`, k?.at);
    p++;
    return k;
  };

  /** @returns {Node} */
  function expr() {
    let a = mul();
    while (peek() && (peek().t === '+' || peek().t === '-')) {
      const op = /** @type {'+'|'-'} */ (toks[p++].t);
      a = { t: 'bin', op, a, b: mul() };
    }
    return a;
  }
  /** @returns {Node} */
  function mul() {
    let a = dice();
    while (peek() && (peek().t === '*' || peek().t === '/')) {
      const op = /** @type {'*'|'/'} */ (toks[p++].t);
      a = { t: 'bin', op, a, b: dice() };
    }
    return a;
  }
  /** @returns {Node} */
  function dice() {
    if (peek()?.t === 'd') {
      p++;
      return { t: 'dice', n: { t: 'num', v: 1 }, d: unary() };
    }
    const a = unary();
    if (peek()?.t === 'd') {
      p++;
      return { t: 'dice', n: a, d: unary() };
    }
    return a;
  }
  /** @returns {Node} */
  function unary() {
    if (peek()?.t === '-') {
      p++;
      return { t: 'neg', a: unary() };
    }
    return primary();
  }
  /** @returns {Node} */
  function primary() {
    const k = peek();
    if (!k) throw new FormulaError(`формула «${src}» оборвалась`);
    if (k.t === 'num') { p++; return { t: 'num', v: k.v }; }
    if (k.t === '(') {
      p++;
      const e = expr();
      take(')');
      return e;
    }
    if (k.t === 'id') {
      p++;
      if (peek()?.t === '(') {
        p++;
        const name = String(k.v);
        if (name === 'step') {
          const x = expr();
          /** @type {Array<[number, Node]>} */
          const pairs = [];
          while (peek()?.t === ',') {
            p++;
            const th = take('num');
            take(':');
            pairs.push([th.v, expr()]);
          }
          take(')');
          if (!pairs.length) throw new FormulaError(`step без порогов в «${src}»`);
          for (let i = 1; i < pairs.length; i++) {
            if (pairs[i][0] <= pairs[i - 1][0]) throw new FormulaError(`пороги step должны расти в «${src}»`);
          }
          return { t: 'step', x, pairs };
        }
        /** @type {Node[]} */
        const args = [];
        if (peek()?.t !== ')') {
          args.push(expr());
          while (peek()?.t === ',') { p++; args.push(expr()); }
        }
        take(')');
        return { t: 'fn', name, args };
      }
      return { t: 'var', name: String(k.v) };
    }
    throw new FormulaError(`неожиданное «${k.t}» в «${src}»`, k.at);
  }

  const root = expr();
  if (p !== toks.length) throw new FormulaError(`лишнее в конце «${src}»`, toks[p].at);
  return root;
}

/**
 * Все переменные формулы.
 * @param {Node} n
 * @param {Set<string>} [out]
 */
export function varsOf(n, out = new Set()) {
  switch (n.t) {
    case 'var': out.add(n.name); break;
    case 'neg': varsOf(n.a, out); break;
    case 'bin': varsOf(n.a, out); varsOf(n.b, out); break;
    case 'dice': varsOf(n.n, out); varsOf(n.d, out); break;
    case 'fn': n.args.forEach((a) => varsOf(a, out)); break;
    case 'step': varsOf(n.x, out); n.pairs.forEach(([, v]) => varsOf(v, out)); break;
  }
  return out;
}

/** Есть ли в формуле кубики. @param {Node} n @returns {boolean} */
export function hasDice(n) {
  switch (n.t) {
    case 'dice': return true;
    case 'neg': return hasDice(n.a);
    case 'bin': return hasDice(n.a) || hasDice(n.b);
    case 'fn': return n.args.some(hasDice);
    case 'step': return hasDice(n.x) || n.pairs.some(([, v]) => hasDice(v));
    default: return false;
  }
}

const VAR_RULES = [
  /^lvl$/, /^clvl$/, /^pb$/, /^slot$/, /^tier$/, /^pact$/, /^n$/, /^die$/, /^hit\.mod$/, /^dmg$/, /^used$/, /^charges$/, /^attuned$/, /^shield$/, /^hp\.max$/,
  /^spell\.(dc|atk|mod)$/,
  new RegExp(`^(mod|score|save)\\.(${ABILITIES.join('|')})$`),
  new RegExp(`^speed\\.(${(MOD_SLOTS.move || []).join('|')})$`),
  /^lvl\.[a-z][a-z0-9_]*$/, /^col\.[a-z][a-z0-9_]*$/, /^x\.[a-z][a-z0-9_]*$/,
];

/**
 * Проверка имени переменной по словарю VARS.
 * @param {string} name
 */
export function knownVar(name) {
  return VAR_RULES.some((re) => re.test(name));
}
// Словарь VARS — человеческое описание тех же правил; держим их рядом.
void VARS;

/**
 * Проверка формулы: разбирается, переменные и функции известны.
 * @param {string|number} src
 * @returns {string[]} ошибки (пусто — всё хорошо)
 */
export function checkFormula(src) {
  /** @type {string[]} */
  const errs = [];
  let tree;
  try {
    tree = parse(src);
  } catch (e) {
    return [/** @type {Error} */ (e).message];
  }
  for (const v of varsOf(tree)) if (!knownVar(v)) errs.push(`неизвестная переменная «${v}» в «${src}»`);
  /** @param {Node} n */
  const walk = (n) => {
    if (n.t === 'fn' && !FUNCS.includes(n.name)) errs.push(`неизвестная функция «${n.name}» в «${src}»`);
    if (n.t === 'neg') walk(n.a);
    if (n.t === 'bin') { walk(n.a); walk(n.b); }
    if (n.t === 'dice') { walk(n.n); walk(n.d); }
    if (n.t === 'fn') n.args.forEach(walk);
    if (n.t === 'step') { walk(n.x); n.pairs.forEach(([, v]) => walk(v)); }
  };
  walk(tree);
  return errs;
}

/**
 * @typedef {(name:string) => number|undefined} Lookup
 * @typedef {(n:number, sides:number) => number} Roller  бросает n костей по sides граней, возвращает сумму
 */

/**
 * Считает число. Кубики бросает roller; без roller формула с кубиками — ошибка.
 * @param {Node|string|number} f
 * @param {Lookup|Record<string,number>} vars
 * @param {Roller} [roller]
 * @returns {number}
 */
export function evaluate(f, vars, roller) {
  const n = typeof f === 'object' ? f : parse(f);
  const get = typeof vars === 'function' ? vars : (/** @type {string} */ k) => vars[k];
  /** @param {Node} x @returns {number} */
  const ev = (x) => {
    switch (x.t) {
      case 'num': return x.v;
      case 'var': {
        const v = get(x.name);
        if (typeof v !== 'number' || Number.isNaN(v)) throw new FormulaError(`нет значения «${x.name}»`);
        return v;
      }
      case 'neg': return -ev(x.a);
      case 'bin': {
        const a = ev(x.a), b = ev(x.b);
        if (x.op === '+') return a + b;
        if (x.op === '-') return a - b;
        if (x.op === '*') return a * b;
        if (b === 0) throw new FormulaError('деление на ноль');
        return Math.floor(a / b);
      }
      case 'dice': {
        const cnt = ev(x.n), sides = ev(x.d);
        if (!roller) throw new FormulaError('в формуле кубики, а бросать нечем');
        return cnt > 0 ? roller(cnt, sides) : 0;
      }
      case 'fn': {
        const a = x.args.map(ev);
        switch (x.name) {
          case 'max': return Math.max(...a);
          case 'min': return Math.min(...a);
          case 'floor': return Math.floor(a[0]);
          case 'ceil': return Math.ceil(a[0]);
          case 'abs': return Math.abs(a[0]);
        }
        throw new FormulaError(`неизвестная функция «${x.name}»`);
      }
      case 'step': {
        const v = ev(x.x);
        let out = null;
        for (const [th, val] of x.pairs) if (v >= th) out = val;
        return out ? ev(out) : 0;
      }
    }
  };
  return ev(n);
}

/**
 * Формула как кубики плюс число: {dice:[{n,d}], k}. Для показа «2к6 + 4» и для броска ядром.
 * Работает, если кубики только складываются и вычитаются (как почти везде в правилах).
 * Одно исключение, «не меньше N»: формула целиком вида max(N, кубики) — кубики те же, а итог броска не ниже floor
 * («урон меньше на 1к10 + модификатор Мудрости, минимум на 1»).
 * @param {Node|string|number} f
 * @param {Lookup|Record<string,number>} vars
 * @returns {{dice: Array<{n:number, d:number}>, k:number, floor?: number}}
 */
export function toDice(f, vars) {
  let n = typeof f === 'object' ? f : parse(f);
  /** @type {number|undefined} */
  let floor;
  if (n.t === 'fn' && n.name === 'max' && n.args.length === 2 && hasDice(n.args[0]) !== hasDice(n.args[1])) {
    const [a, b] = hasDice(n.args[0]) ? [n.args[0], n.args[1]] : [n.args[1], n.args[0]];
    floor = evaluate(b, vars);
    n = a;
  }
  /** @param {Node} x @param {number} sign @param {{dice:Array<{n:number,d:number}>, k:number}} acc */
  const walk = (x, sign, acc) => {
    if (x.t === 'bin' && (x.op === '+' || x.op === '-')) {
      walk(x.a, sign, acc);
      walk(x.b, x.op === '-' ? -sign : sign, acc);
    } else if (x.t === 'neg') {
      walk(x.a, -sign, acc);
    } else if (x.t === 'dice') {
      const cnt = evaluate(x.n, vars), d = evaluate(x.d, vars);
      if (cnt > 0) {
        const same = acc.dice.find((q) => q.d === d && Math.sign(q.n) === sign);
        if (same) same.n += sign * cnt;
        else acc.dice.push({ n: sign * cnt, d });
      }
    } else if (!hasDice(x)) {
      acc.k += sign * evaluate(x, vars);
    } else {
      throw new FormulaError('кубики не только складываются: эту формулу считает ядро броском');
    }
    return acc;
  };
  /** @type {{dice: Array<{n:number, d:number}>, k:number, floor?: number}} */
  const out = walk(n, 1, { dice: [], k: 0 });
  if (floor !== undefined) out.floor = floor;
  return out;
}

/**
 * Средний результат (для «хиты 11 (2к8 + 2)» существ и проверок). Кубик k граней в среднем (k+1)/2, итог вниз.
 * @param {Node|string|number} f
 * @param {Lookup|Record<string,number>} vars
 */
export function average(f, vars) {
  const { dice, k } = toDice(f, vars);
  return Math.floor(dice.reduce((s, q) => s + (q.n * (q.d + 1)) / 2, 0) + k);
}

/**
 * Красиво: «2к6 + 4».
 * @param {{dice: Array<{n:number, d:number}>, k:number}} r
 */
export function showDice(r) {
  const parts = r.dice.map((q, i) => `${i && q.n > 0 ? '+ ' : q.n < 0 ? '− ' : ''}${Math.abs(q.n)}к${q.d}`);
  if (r.k) parts.push(`${parts.length ? (r.k > 0 ? '+ ' : '− ') : r.k < 0 ? '−' : ''}${Math.abs(r.k)}`);
  return parts.join(' ') || '0';
}
