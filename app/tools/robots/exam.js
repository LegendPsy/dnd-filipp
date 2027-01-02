// ЭКЗАМЕН РОБОТА «НОВИЧОК»: ошибки, которые нашли живые люди, на той версии приложения, где они были. Робот обязан поймать
// каждую сам. Молчит на экзамене — значит, и новую такую же пропустит: учить робота, а не чинить экзамен.
//
//   node tools/robots/exam.js            все случаи
//   node tools/robots/exam.js bard       один
//
// НАШЁЛ ЧЕЛОВЕК, А НЕ МЫ: допиши случай сюда (коммит, где ошибка ещё есть, и дорога робота), добейся, чтобы робот её поймал,
// и только потом чини. Прежний код нужен целиком, поэтому экзамен идёт руками, а не в каждом PR.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = fileURLToPath(new URL('../../', import.meta.url)), REPO = join(APP, '..');
/** @type {Record<string, {what: string, sha: string, play: string[], must: RegExp}>} */
export const CASES = {
  bard: {
    what: 'выбрала барда, а уровень молча ушёл следопыту (подруга Алексея, 2027-01-02)',
    sha: 'e929a34f', play: ['level', 'ranger@1', 'seed=4'], must: /НАЖАЛИ «Бард.*ОСТАЛОСЬ «Следопыт/,
  },
  permit: {
    what: 'мастер разрешил класс, галочка стоит, а у героя ничего не прибавилось (тот же вечер)',
    sha: 'e929a34f', play: ['gm', 'ranger@2+multi', 'seed=2'], must: /раздел «Второй класс»\), галочка стоит, а у героя ничего не прибавилось/,
  },
  grung: {
    what: 'раса грунг не находится, если писать «гронг» (подруга Алексея и он сам, 2027-01-02)',
    sha: '258519543903979dc6a9bace1f7e417b035d483a', play: ['find', 'race', 'world=any'], must: /пишем «гронг», ищем «Грунг»/i,
  },
  hits: {
    what: 'нажал «Бросить» хиты, а рядом горит «Взять уровень» и берёт среднее (нашёл сам робот, 2027-01-02; планшет и компьютер)',
    sha: 'e929a34f', play: ['make', 'seed=16', 'size=tablet-port', 'skin='], must: /НАЖАЛИ «Бросить к\d.*ОСТАЛОСЬ «Среднее/,
  },
};

/** Прежняя версия приложения в отдельной папке. @param {string} sha */
function old(sha) {
  const dir = join('/tmp/novice-exam', sha.slice(0, 8)), app = join(dir, 'app');
  if (existsSync(join(app, 'engine/shell/version.js')) && existsSync(join(app, 'node_modules'))) return app;
  const git = (/** @type {string[]} */ ...a) => execFileSync('git', ['-C', REPO, ...a], { maxBuffer: 2 ** 30, stdio: ['ignore', 'pipe', 'ignore'] });
  try { git('cat-file', '-e', `${sha}^{commit}`); } catch {
    const shallow = String(git('rev-parse', '--is-shallow-repository')).trim() === 'true';
    git('fetch', ...(shallow ? ['--depth=1'] : []), 'origin', sha);
  }
  mkdirSync(dir, { recursive: true });
  execFileSync('tar', ['-x', '-C', dir], { input: git('archive', sha, 'app'), maxBuffer: 2 ** 30 });
  if (!existsSync(join(app, 'node_modules'))) symlinkSync(join(APP, 'node_modules'), join(app, 'node_modules'));
  execFileSync('node', ['tools/stamp.js'], { cwd: app, stdio: 'ignore' });
  return app;
}

if (process.argv[1] && import.meta.url === new URL('file://' + process.argv[1]).href) {
  const asked = process.argv.slice(2), names = asked.length ? asked : Object.keys(CASES);
  let bad = 0;
  const one = async (/** @type {string} */ n) => {
    const c = CASES[n];
    if (!c) { console.log(`нет такого случая: ${n}`); bad++; return; }
    const app = old(c.sha);
    const out = await new Promise((done) => {
      let s = '';
      const p = spawn('node', [join(APP, 'tools/robots/novice.js'), ...c.play], { env: { ...process.env, APP: app } });
      p.stdout.on('data', (d) => { s += d; }); p.stderr.on('data', (d) => { s += d; });
      p.on('close', () => done(s));
    });
    const line = String(out).split('\n').find((l) => c.must.test(l));
    if (!line) bad++;
    console.log(`${line ? 'ПОЙМАЛ' : 'ПРОПУСТИЛ'} · ${c.what}\n   ${line ? line.trim().slice(0, 220) : String(out).slice(-600)}`);
  };
  // по два сразу: у каждого свой браузер
  const line = [...names];
  const hand = async () => { for (let n = line.shift(); n; n = line.shift()) await one(n); };
  await Promise.all([hand(), hand()]);
  process.exit(bad ? 1 : 0);
}
