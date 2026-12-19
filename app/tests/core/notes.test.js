// Свои записи игрока на «Отыгрыше» (2026-12-18): note.set пишет категорию, название и текст, правит по id,
// note.del удаляет; прежние общие заметки (who.about.notes) переходят в запись без второй копии; всё отменяется журналом.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRules } from '../../engine/format/check.js';
import { checkHero } from '../../engine/format/hero.js';
import { checkEvent } from '../../engine/format/messages.js';
import { apply } from '../../engine/core/apply.js';
import { journal, play } from '../../engine/core/journal.js';
import { paperRules } from '../format/paper/rules.js';
import { paperHeroes } from '../format/paper/heroes.js';

const rules = makeRules(paperRules());
const hero = () => paperHeroes().A;

test('note.set: новая запись, вторая, правка, перенос в другую категорию', () => {
  const h0 = hero();
  const a = apply(h0, { t: 'note.set', cat: '  Люди ', n: ' Трактирщик   Орм ', text: '  Должен нам 10 зм.  ' }, rules);
  assert.equal(a.no, undefined);
  assert.deepEqual(a.hero.who.notes, [{ id: 'n1', cat: 'Люди', n: 'Трактирщик Орм', t: 'Должен нам 10 зм.' }]);
  assert.deepEqual(a.events, [{ t: 'note.set', id: 'n1', new: true }]);
  for (const e of a.events) assert.deepEqual(checkEvent(e), []);
  assert.deepEqual(checkHero(a.hero, rules), []);
  assert.equal(h0.who.notes, undefined, 'исходный герой не тронут');

  const b = apply(a.hero, { t: 'note.set', cat: 'Места', n: 'Старая мельница', text: '' }, rules);
  assert.equal(b.hero.who.notes[1].id, 'n2');
  assert.equal(b.hero.who.notes[1].t, '', 'текст можно оставить пустым');
  const c = apply(b.hero, { t: 'note.set', id: 'n1', cat: 'Должники', n: 'Орм', text: 'Отдал 5 зм.' }, rules);
  assert.deepEqual(c.hero.who.notes.map((/** @type {any} */ x) => [x.id, x.cat, x.n]), [['n1', 'Должники', 'Орм'], ['n2', 'Места', 'Старая мельница']]);
  assert.deepEqual(c.events, [{ t: 'note.set', id: 'n1', new: false }]);
  assert.deepEqual(checkHero(c.hero, rules), []);
});

test('note.set: без категории, без названия, длинное и чужой id — отказ с подсказкой', () => {
  assert.match(String(apply(hero(), { t: 'note.set', cat: ' ', n: 'x', text: '' }, rules).no?.n), /категорию/);
  assert.match(String(apply(hero(), { t: 'note.set', cat: 'Люди', n: '', text: '' }, rules).no?.n), /название/);
  assert.match(String(apply(hero(), { t: 'note.set', cat: 'Люди', n: 'x', text: 'я'.repeat(3001) }, rules).no?.n), /3000/);
  assert.equal(apply(hero(), { t: 'note.set', id: 'n9', cat: 'Люди', n: 'x', text: '' }, rules).no?.code, 'none');
});

test('note.del: удалить запись; последняя удалённая не оставляет пустого списка', () => {
  const a = apply(hero(), { t: 'note.set', cat: 'Люди', n: 'Орм', text: '' }, rules);
  const b = apply(a.hero, { t: 'note.set', cat: 'Люди', n: 'Мира', text: '' }, rules);
  const c = apply(b.hero, { t: 'note.del', id: 'n1' }, rules);
  assert.deepEqual(c.hero.who.notes.map((/** @type {any} */ x) => x.n), ['Мира']);
  assert.deepEqual(c.events, [{ t: 'note.del', id: 'n1' }]);
  const d = apply(c.hero, { t: 'note.del', id: 'n2' }, rules);
  assert.equal(d.hero.who.notes, undefined);
  assert.equal(apply(d.hero, { t: 'note.del', id: 'n2' }, rules).no?.code, 'none');
  // новый id не повторяет живой
  const e = apply(c.hero, { t: 'note.set', cat: 'Люди', n: 'Тот', text: '' }, rules);
  assert.equal(e.hero.who.notes[1].id, 'n3');
});

test('note.set old: прежние общие заметки становятся записью, второй копии не остаётся', () => {
  const h = apply(hero(), { t: 'who.about', k: 'notes', v: 'Орм должен 10 зм.' }, rules).hero;
  const h2 = apply(h, { t: 'who.about', k: 'ideals', v: 'Свобода.' }, rules).hero;
  const a = apply(h2, { t: 'note.set', cat: 'Заметки', n: 'Прежние заметки', text: 'Орм должен 10 зм.', old: true }, rules);
  assert.equal(a.hero.who.about.notes, undefined);
  assert.equal(a.hero.who.about.ideals, 'Свобода.', 'характер не тронут');
  assert.equal(a.hero.who.notes[0].t, 'Орм должен 10 зм.');
  const b = apply(h, { t: 'note.set', cat: 'Заметки', n: 'Прежние заметки', text: 'x', old: true }, rules);
  assert.equal(b.hero.who.about, undefined);
});

test('свои записи: отменяются журналом; плохая запись в герое ловится проверкой', () => {
  const r = play(journal(hero()), { t: 'note.set', cat: 'Люди', n: 'Орм', text: 'Должен.' }, rules);
  const r2 = play(r.journal, { t: 'note.del', id: 'n1' }, rules);
  assert.equal(r2.journal.hero.who.notes, undefined);
  const u = play(r2.journal, { t: 'undo' }, rules);
  assert.equal(u.journal.hero.who.notes[0].n, 'Орм');
  const bad = hero();
  bad.who.notes = [{ id: 'n1', cat: 'Люди', n: '' , t: '' }, { id: 'n1', cat: 'Люди', n: 'x', t: '' }];
  assert.ok(checkHero(bad, rules).some((x) => /hero\.who\.notes/.test(x)));
});
