/**
 * Тающий край: одно поведение у всего, что не вошло в экран и листается («Персонаж», «Отыгрыш», «Экипировка»,
 * «Предметы», «Призванные», окно уровня). Есть что ниже — тает нижний край, уже пролистали — тает и верхний. Без него
 * лист, обрезанный ровно между плитками, выглядит законченным, и что ниже есть ещё, не узнать. Вид — `.melt` в kit.css.
 */

/**
 * @param {HTMLElement} box то, что листается
 * @param {boolean} [sign] поставить стрелку вниз: у листа крупные блоки с воздухом между ними, и обрез, попавший ровно
 *   в промежуток, тающим краем не виден («Экипировка»). Содержимое к этому времени уже в листе
 * @returns {() => void} проверить заново (содержимое сменилось)
 */
export function edgeMelt(box, sign = false) {
  box.classList.add('melt');
  if (sign) {
    const mark = document.createElement('i');
    mark.className = 'melt-sign';
    mark.setAttribute('aria-hidden', 'true');
    box.append(mark);
  }
  const check = () => {
    box.classList.toggle('has-up', box.scrollTop > 2);
    box.classList.toggle('has-more', box.scrollHeight - box.scrollTop - box.clientHeight > 2);
  };
  box.addEventListener('scroll', check, { passive: true });
  requestAnimationFrame(check);
  document.fonts?.ready.then(() => requestAnimationFrame(check));
  return check;
}
