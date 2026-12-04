// Опорная версия для проверки скорости «слабый Android» (engine/body/PERF.md,
// «Как судит проверка скорости»). Решение Алексея, 2026-12-04.
//
// Зачем: проверка мерит настоящее время кадров, а машины GitHub бывают вдвое
// медленнее друг друга. Один и тот же код давал там то 3,9%, то 7,6% долгих
// кадров. Поэтому, когда первый прогон не уложился в 5%, проверка снимает на
// той же машине опорную версию и сравнивает с ней: медленная машина замедляет
// обе версии одинаково, а медленный код только свою.
//
// Опорная версия — закреплённый коммит основной ветки. Его достаёт git (только
// папку app/, во временную папку; рабочая папка и ветка не тронуты).
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { APP_DIR } from '../../tools/files.js';
import { startServer } from './server.js';

/**
 * Коммит основной ветки, с которым сравнивает проверка скорости.
 * Передвигать только вперёд, на свежий коммит main: когда движок стал заметно
 * быстрее (чтобы выигрыш нельзя было потерять) или когда стенд изменился так,
 * что старая версия больше не понимает эту проверку.
 */
export const SPEED_REF = '87ed6d267cdb58763d986be21d1355377d5d9207';

const REPO = join(APP_DIR, '..');

/** @param {string[]} args @param {import('node:child_process').SpawnSyncOptions} [opts] */
const git = (args, opts = {}) => spawnSync('git', args, { cwd: REPO, maxBuffer: 256 * 1024 * 1024, timeout: 120000, ...opts });

/**
 * Поднять стенд опорной версии на своём адресе.
 * @returns {Promise<{ url: string, close: () => Promise<void> } | { why: string }>}
 *   адрес стенда и как закрыть; или почему опорной версии нет (нет git, нет сети)
 */
export async function refStand() {
  const probe = `${SPEED_REF}:app/stand/index.html`;
  if (git(['cat-file', '-e', probe]).status !== 0) {
    // на GitHub репозиторий скачан одним коммитом: опорный докачиваем так же, одним
    const shallow = String(git(['rev-parse', '--is-shallow-repository']).stdout ?? '').trim() === 'true';
    git(['fetch', '--quiet', ...(shallow ? ['--depth=1'] : []), 'origin', SPEED_REF]);
    if (git(['cat-file', '-e', probe]).status !== 0) return { why: `git не нашёл и не скачал коммит ${SPEED_REF.slice(0, 7)}` };
  }
  const tar = git(['archive', '--format=tar', SPEED_REF, 'app']);
  if (tar.status !== 0) return { why: 'git archive не сработал: ' + String(tar.stderr ?? '').trim() };
  const dir = mkdtempSync(join(tmpdir(), 'speed-ref-'));
  const untar = spawnSync('tar', ['-x', '-C', dir], { input: tar.stdout });
  if (untar.status !== 0) {
    rmSync(dir, { recursive: true, force: true });
    return { why: 'не распаковалось: ' + String(untar.stderr ?? untar.error ?? '').trim() };
  }
  const server = await startServer({ root: dir });
  return {
    url: server.appUrl + 'stand/',
    close: async () => {
      await server.close();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

/** Середина из нескольких замеров (медиана). @param {number[]} list */
export function median(list) {
  const s = [...list].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
