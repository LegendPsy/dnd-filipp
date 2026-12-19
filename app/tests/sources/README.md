# База официальных правил для сверок

Здесь лежат официальные тексты правил слово в слово. Проверки сверяют данные приложения с ними,
а не с памятью. На телефон эта папка не скачивается (она внутри `tests/`).

## srd-5.1 (правила 2014 года)

`srd-5.1/spells.json` — 319 заклинаний из System Reference Document 5.1: дословный английский текст
описаний и поля (время накладывания, дальность, длительность, концентрация, компоненты, круг, школа).
Разбивка на поля взята из открытого набора 5e-bits/5e-database (лицензия MIT).

This work includes material taken from the System Reference Document 5.1 ("SRD 5.1") by Wizards of
the Coast LLC and available at https://dnd.wizards.com/resources/systems-reference-document.
The SRD 5.1 is licensed under the Creative Commons Attribution 4.0 International License available at
https://creativecommons.org/licenses/by/4.0/legalcode.

Известные отличия набора от действующей книги (в приложении верно, по исправлениям издателя):
школа «Возрождения» — некромантия, «Множественного лечения ран» и «Множественного исцеления» — воплощение.

## Чего здесь нет

Заклинаний и умений из платных книг (дополнения) в SRD нет, и дословно класть их сюда нельзя.
Их условия проверяются по таблицам в самих проверках, со ссылкой на книгу.

Сверка: `tests/rules/srd-spells.test.js`.
