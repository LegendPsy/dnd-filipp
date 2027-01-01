// КАКОЙ РИСУНОК ВИДЕОКАРТЫ КАКОМУ ДЕЛУ НУЖЕН: таблица engine/ui/live/looks-of.js, по ней лист готовит рисунки своего героя заранее (prepare.js).
// Руками таблицу не пишут: сцены играют в проверках, измеритель (tests/helpers/fx-cost.js) видит, чем они рисуют, а эта команда записывает.
//   node tools/fx-cost.js /tmp/fx.jsonl [имя]     сыграть дела (все или только с этим именем) и записать замер
//   node tools/fx-looks.js /tmp/fx.jsonl ...       дописать увиденное в таблицу; --fresh: собрать её заново (нужен замер всех дел)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const LIVE = new URL('../engine/ui/live/', import.meta.url), OUT = new URL('looks-of.js', LIVE);
/** Файлы, где лежат рисунки: [файл, имя, текст]. @returns {Promise<[string, string, string][]>} */
export async function looks() {
  const files = ['armor-steel.js', ...readdirSync(new URL('parts/', LIVE)).filter((f) => /-lens\d*\.js$/.test(f)).sort().map((f) => `parts/${f}`)];
  return (await Promise.all(files.map(async (f) => Object.entries(await import(new URL(f, LIVE).href)).filter(([, v]) => typeof v === 'string' && v.includes('vec4 look(')).map(([k, v]) => /** @type {[string, string, string]} */ ([f, k, v]))))).flat();
}

/** Имя дела из строки замера: «tile.deed bless» → bless; у общего события («body.hurt hp.damage») имени нет, его рисунок нужен всем. @param {string} name */
export const idsOf = (name) => {
  const w = name.split(' ');
  if (w[0] === 'roll') return w[1] === 'form' ? [] : [w[2]];
  return w.slice(1).join(' ').split('+').filter((x) => x && !/^[a-z]+\.[a-z.]+$/.test(x));
};

if (process.argv[1] && import.meta.url === new URL(process.argv[1], 'file:').href) {
  const args = process.argv.slice(2), fresh = args.includes('--fresh'), all = await looks();
  /** @type {Map<string, Set<string>>} */ const use = new Map();
  if (!fresh) { const { LOOKS } = await import(OUT.href); for (const [src, ids] of LOOKS) { const x = all.find((y) => y[2] === src); if (x) use.set(`${x[0]}:${x[1]}`, new Set(ids.split(' '))); } }
  const strange = new Set();
  for (const f of args.filter((x) => x !== '--fresh')) for (const line of readFileSync(f, 'utf8').trim().split('\n')) {
    const d = JSON.parse(line), ids = idsOf(d.name);
    for (const t of d.looks || d.cold) {
      if (!t.includes('vec4 look(')) continue;
      const x = all.find((y) => t.includes(y[2]));
      if (!x) { strange.add(`${d.name}: ${t.slice(t.indexOf('uniform', 600), t.indexOf('uniform', 600) + 70)}`); continue; }
      const key = `${x[0]}:${x[1]}`, had = use.get(key) || new Set();
      use.set(key, had);
      for (const id of ids.length ? ids : /^roll form|mode\.set/.test(d.name) ? [] : ['*']) had.add(id);
    }
  }
  const list = all.filter(([f, k]) => use.get(`${f}:${k}`)?.size);
  /** @type {Map<string, string[]>} */ const from = new Map();
  /** @type {Map<string, string>} */ const as = new Map();
  for (const [f, k] of list) { const n = [...as.values()].includes(k) ? `${k} as ${k}_${from.size}` : k; as.set(`${f}:${k}`, n.split(' ').pop() || k); from.set(f, [...(from.get(f) || []), n]); }
  const rows = list.map(([f, k]) => { const ids = [...(use.get(`${f}:${k}`) || [])]; return `  [${as.get(`${f}:${k}`)}, '${ids.includes('*') ? '*' : ids.sort().join(' ')}'],`; });
  writeFileSync(OUT, `// Какой рисунок видеокарты каким делам нужен: лист готовит их заранее (prepare.js). Пишет tools/fx-looks.js, руками не править.
// Звёздочка: рисунок общий, нужен любому герою.
${[...from].map(([f, n]) => `import { ${n.join(', ')} } from './${f}';`).join('\n')}

/** Рисунок и имена дел через пробел. @type {[string, string][]} */
export const LOOKS = [
${rows.join('\n')}
];
`);
  console.log(`рисунков в таблице ${list.length} из ${all.length}`);
  if (strange.size) console.log(`не нашлось, откуда рисунок (вынесите его в файл *-lens.js):\n${[...strange].join('\n')}`);
  const none = all.filter(([f, k]) => !use.get(`${f}:${k}`)?.size);
  if (none.length) console.log(`никем не тронуты: ${none.map(([f, k]) => `${f}:${k}`).join(', ')}`);
}
