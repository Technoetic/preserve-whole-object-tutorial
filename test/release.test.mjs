import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mkdtempSync, readFileSync, writeFileSync, rmSync, cpSync } from 'node:fs';
import { build, project } from '../scripts/build.mjs';
import { base, serve } from '../scripts/server.mjs';

test('the project serves its own assets and retains both releases on rollback', async t => {
  const box = mkdtempSync(join(tmpdir(), 'pwo-release-'));
  const out = join(box, 'site');
  const server = createServer((req, res) => serve(out, req, res));
  t.after(() => {
    server.close();
    server.closeAllConnections();
    rmSync(box, { recursive: true, force: true });
  });
  const a = build(out);
  assert.deepEqual(build(out), a);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const get = (file, opts) => fetch('http://127.0.0.1:' + server.address().port + base + file, opts);
  const home = await get('?view=practice&task=2');
  assert.equal(home.status, 200);
  assert.equal(home.headers.get('cache-control'), 'no-cache');
  const html = await home.text();
  assert.ok(html.includes('content="' + a.buildId + '"'));
  assert.doesNotMatch(html, /__BUILD__|__VERSION__|style=|<style>/);
  assert.equal((await get('', { headers: { 'If-None-Match': home.headers.get('etag') } })).status, 304);
  assert.equal((await (await get('version.json')).json()).buildId, a.buildId);
  for (const file of ['missing.js', 'api/nothing', 'not-found', 'assets/missing.webp']) {
    assert.equal((await get(file)).status, 404, file);
  }
  for (const [file, sha] of Object.entries(a.files)) {
    const reply = await get(file);
    if (file === '.nojekyll') continue;
    assert.equal(reply.status, 200, file);
    assert.equal(createHash('sha256').update(new Uint8Array(await reply.arrayBuffer())).digest('hex'), sha, file);
    if (file.startsWith('assets/')) assert.match(reply.headers.get('cache-control'), /immutable/);
  }
  for (const f of ['src', 'licenses', 'package.json']) cpSync(join(project, f), join(box, f), { recursive: true });
  const change = join(box, 'src', 'js', 'flight.js');
  writeFileSync(change, readFileSync(change, 'utf8') + '\n// test build B\n');
  const b = build(out, box);
  assert.notEqual(a.buildId, b.buildId);
  assert.equal((await (await get('version.json')).json()).buildId, b.buildId);
  assert.equal((await get('assets/' + a.buildId + '/js/flight.js')).status, 200);
  assert.deepEqual(build(out), a);
  assert.equal((await get('assets/' + b.buildId + '/js/flight.js')).status, 200);
});
