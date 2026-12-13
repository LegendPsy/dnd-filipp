// Знаки ресурсов (Алексей 2026-12-13): одинаковые ресурсы — одинаковыми знаками, разные — разными, везде в приложении.
// Две семьи знаков: ЦЕНА ХОДА (.cost-action/-bonus/-reaction/-free, «чем платишь временем») и ЗАПАСЫ
// (.rs-*, «что тратишь»). Вид каждой семьи задаёт engine/ui/res.css; здесь только смысл: какой запас каким знаком.
//   rs-slot   ячейки заклинаний (и ячейки договора)
//   rs-sorc   единицы чародейства
//   rs-chaos  Поток хаоса и другие «раз до отдыха» своего класса со своим счётчиком
//   rs-pool   прочие запасы умений (ци, ярость, Божественный канал, бесплатные разы черт и подклассов)
//   rs-charge заряды вещей
//   rs-hd     кости хитов
//   rs-insp   вдохновение
// Проба трёх вариантов вида: ?res=a|b|c (или kv app-res) ставит data-res на <html>.

/** Вид запаса по его id в sheet.res. @param {string} [id] */
export function resKind(id = '') {
  if (id === 'sorcery-points') return 'sorc';
  if (id === 'tides-of-chaos') return 'chaos';
  if (id === 'insp') return 'insp';
  if (/^hd\d*$/.test(id)) return 'hd';
  return 'pool';
}

/** Классы камешка запаса. @param {string} kind */
export const resClass = (kind) => `rs rs-${kind}`;

/** Вариант вида знаков (проба до выбора Алексея). */
export function resVariant() {
  let v = '';
  try { v = new URLSearchParams(globalThis.location?.search || '').get('res') || ''; } catch { /* нет адреса */ }
  if (!v) { try { v = globalThis.localStorage?.getItem('app-res') || ''; } catch { /* хранилище закрыто */ } }
  return ['a', 'b', 'c'].includes(v) ? v : 'a';
}
try { if (globalThis.document) document.documentElement.dataset.res = resVariant(); } catch { /* не страница */ }
