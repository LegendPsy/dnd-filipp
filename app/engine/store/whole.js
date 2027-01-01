// @ts-check
// Вещь для общего партии ЦЕЛИКОМ: с заклинанием свитка, остатком зарядов и описанием (находка ОЩ-49, 2027-01-02).
// Общие запасы долго знали у вещи только ключ и название. Обычному зелью этого хватает: друг получает такое же. А свиток приходил
// пустым, и пустая палочка становилась полной. Теперь вещь, которая отличается от новой такой же, едет вся.
//
// Сервер прежнего вида (в ответе нет whole) лишнее поле молча выбросил бы. Туда такую вещь не отдаём вовсе: lossOf говорит, что пропало бы.

/** Надетость, место в рюкзаке, «к бою», номер и счёт принадлежат прежнему хозяину. @param {any} it */
export function bare(it) {
  const { uid, n, eq, att, in: box, rdy, ...rest } = structuredClone(it);
  return rest;
}
/** Вид вещи одной строкой: одинаковые вещи складываются в стопку. Порядок полей и пустые отметки роли не играют. @param {any} it */
export const faceOf = (it) => JSON.stringify(bare(it), (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined && x !== false && x !== 0 && x !== '').sort(([a], [b]) => (a < b ? -1 : 1))) : v));

/** Короткий отпечаток строки: ключ вещи в запасах не длиннее 80 знаков. @param {string} s */
function mark(s) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (b >>> 0).toString(16).padStart(8, '0') + (a >>> 0).toString(16).padStart(8, '0');
}

/**
 * Что положить в запасы: ключ и, если вещь не такая, как новая, она сама.
 * @param {any} it @param {any} made такая же вещь, только что взятая из правил @param {string} plain ключ обычной вещи
 * @returns {{k: string, it?: any}}
 */
export function stockOf(it, made, plain) {
  const face = faceOf(it);
  return face === faceOf(made) ? { k: plain } : { k: `it:${mark(face)}`, it: bare(it) };
}

/** Что пропало бы на сервере прежнего вида: '' — ничего; 'note' — только описание; 'all' — то, без чего вещь другая. @param {any} it @param {any} made */
export function lossOf(it, made) {
  if (faceOf(it) === faceOf(made)) return '';
  const { note: _, ...a } = it, { note: __, ...b } = made;
  return faceOf(a) === faceOf(b) ? 'note' : 'all';
}
