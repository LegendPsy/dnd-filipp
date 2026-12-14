// Знаки ресурсов (Алексей 2026-12-13): одинаковые ресурсы — одинаковыми знаками, разные — разными, везде в приложении.
// Две семьи знаков: ЦЕНА ХОДА (.cost-action/-bonus/-reaction/-free, «чем платишь временем») и ЗАПАСЫ
// (.rs-*, «что тратишь»). Вид задаёт engine/ui/res.css (у каждого запаса своя форма и свой цвет); здесь только смысл.
//   rs-slot   ячейки заклинаний (и ячейки договора)
//   rs-sorc   единицы чародейства
//   rs-chaos  Поток хаоса и другие «раз до отдыха» своего класса со своим счётчиком
//   rs-pool   прочие запасы умений (ци, ярость, Божественный канал, бесплатные разы черт и подклассов)
//   rs-charge заряды вещей
//   rs-hd     кости хитов
//   rs-insp   вдохновение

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

/**
 * Цена в запасе знаками (Алексей 2026-12-14): где сказано «тратит N» — столько же знаков этого запаса,
 * как они выглядят у героя (2 единицы чародейства = две салатовые звёздочки). Больше 6 знаков не рисуем
 * (столько на глаз не сосчитать — остаётся число словами). Подпись вроде «за круг» — через CSS, не в тексте.
 * @param {string} kind вид запаса (resKind) @param {number} n сколько тратится @param {string} [per] цена «за круг» и т.п.
 * @returns {HTMLElement | null}
 */
export function costPips(kind, n, per) {
  const k = Math.floor(n) || 0;
  if (!per && (k < 1 || k > 6)) return null;
  const s = document.createElement('span');
  s.className = 'rs-cost';
  s.setAttribute('aria-hidden', 'true');
  if (per) s.dataset.per = per;
  for (let i = 0; i < (per ? 1 : k); i++) { const p = document.createElement('i'); p.className = 'pip ' + resClass(kind); s.append(p); }
  return s;
}

/** Вид запаса по словам описания («единицу чародейства», «очко ци», «заряд», «ячейку 2 круга», «кость хитов»). @param {string} t */
export function kindOfWords(t) {
  if (/чародейства/i.test(t)) return 'sorc';
  if (/ячейк/i.test(t)) return 'slot';
  if (/заряд/i.test(t)) return 'charge';
  if (/кост[а-яё]*\s+хит/i.test(t)) return 'hd';
  if (/очк[а-яё]*\s+ци(?![а-яё])/i.test(t)) return 'pool';
  return '';
}
