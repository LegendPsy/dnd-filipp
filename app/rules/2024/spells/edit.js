// @ts-check
/**
 * Запись 2014 года с отличиями 2024: чего больше нет, то в правке undefined (поле уйдёт из записи, а не останется пустым).
 * @param {any} r запись 2014 года @param {Record<string, any>} more @returns {any}
 */
export const edit = (r, more) => {
  const o = { ...r, ...more };
  for (const k of Object.keys(more)) if (more[k] === undefined) delete o[k];
  return o;
};
