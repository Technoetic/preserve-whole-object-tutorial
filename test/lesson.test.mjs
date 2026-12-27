import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { byFields, byObject, compare, makePass, testPasses, program, runnable, wrongProperty } from '../src/js/flight.js';
import { assess, tasks } from '../src/js/tasks.js';
import { route } from '../src/js/router.js';
import { Update } from '../src/js/update.js';

test('two arguments become one, and no function mutates the ticket', () => {
  assert.equal(byFields.length, 2);
  assert.equal(byObject.length, 1);
  const pass = makePass();
  assert.ok(Object.isFrozen(pass));
  assert.equal(byObject(pass), true);
  assert.deepEqual(pass, { flight: 'RF207', gate: 'A3', seat: '12A' });
  assert.deepEqual(makePass({ gate: 'unknown', seat: '18F' }), { ...pass, seat: '18F' });
});

test('the same eight tickets include success, wrong flight, wrong gate, both wrong and two seats', () => {
  const keys = new Set(testPasses.map(x => JSON.stringify(x)));
  assert.equal(keys.size, 8);
  for (const pass of testPasses) {
    const expected = pass.flight === 'RF207' && pass.gate === 'A3';
    assert.deepEqual(compare(pass), { pass, before: expected, after: expected, same: true });
  }
});

test('the receiver never reads an unused property', () => {
  const pass = { ...makePass(), get seat() { throw new Error('seat read'); } };
  assert.ok(byObject(pass));
  assert.equal(byFields(null, 'A3'), byObject({ flight: null, gate: 'A3' }));
});

test('the optional mistake demonstrates exactly two false negatives without changing the real check', () => {
  const differences = testPasses.filter(pass => !compare(pass, wrongProperty).same);
  assert.deepEqual(differences.map(x => x.seat), ['12A', '18F']);
  assert.ok(differences.every(pass => byObject(pass) && !wrongProperty(pass)));
  assert.ok(testPasses.every(pass => compare(pass).same));
});

test('the displayed and copied JavaScript run with the selected ticket', () => {
  for (const pass of testPasses) {
    for (const mode of ['before', 'after']) {
      const expected = compare(pass)[mode];
      // Only the fixed, shipped examples are executed. No learner text is evaluated.
      const lines = [];
      assert.equal(runInNewContext(program(mode), { pass }), expected);
      runInNewContext(runnable(mode, pass), { console: { log: x => lines.push(x) } });
      assert.deepEqual(lines, [expected]);
    }
  }
});

test('the exercises accept the requested expressions and reject wrong scope, empty or unrelated text', () => {
  for (const task of tasks) {
    assert.ok(assess(task, task.answers).correct);
    assert.equal(assess(task, []).correct, false);
    assert.equal(assess(task, ['<img src=x onerror=throw>']).correct, false);
    assert.equal(task.answers.length, task.template.split('#').length - 1);
  }
  assert.equal(assess(tasks[0], ['pass.flight, pass.gate']).correct, false);
  assert.equal(assess(tasks[0], ['pass; alert()']).correct, false);
  assert.ok(assess(tasks[0], [' (pass)  ']).correct);
  assert.ok(assess(tasks[1], ['pass["flight"]', "pass [ 'gate' ]"]).correct);
  assert.equal(assess(tasks[1], ['pass.flight', 'pass.seat']).index, 1);
  assert.equal(assess(tasks[2], ['booking']).correct, false);
  assert.equal(assess(tasks[2], ['booking.pass.gate']).correct, false);
});

test('links describe unique screens under a project path', () => {
  const get = suffix => route(new URL('https://example.org/project/' + suffix));
  assert.deepEqual(get(''), { view: 'lab', mode: 'before' });
  assert.deepEqual(get('?mode=after'), { view: 'lab', mode: 'after' });
  assert.deepEqual(get('?view=guide'), { view: 'guide' });
  assert.deepEqual(get('?view=practice&task=2'), { view: 'practice', task: 2 });
  for (const bad of ['?view=__proto__', '?view=practice&task=4', '?task=2', '?mode=late', '?view=guide&view=lab']) {
    assert.equal(get(bad), null, bad);
  }
});

test('newer checks supersede delayed replies and recognize rollback', async () => {
  const pending = [];
  const notices = [];
  const update = new Update({ version: () => new Promise(done => pending.push(done)) }, 'A', flag => notices.push(flag));
  const first = update.check();
  const second = update.check();
  pending[1]('B');
  await second;
  pending[0]('A');
  await first;
  assert.equal(update.latest, 'B');
  const rollback = update.due();
  pending[2]('A');
  assert.equal(await rollback, null);
  assert.deepEqual(notices, [true, false]);
});

test('a failed version request permits an in-document lesson', async () => {
  const update = new Update({ version: async () => { throw new Error('offline'); } }, 'A', () => {});
  assert.equal(await update.due(), null);
});
