import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { request } from 'node:http';

// Raw request: fetch() would tidy "../" away before it reached the server.
const raw = (base, path) => new Promise((ok, no) =>
  request({ host: '127.0.0.1', port: new URL(base).port, path }, r => { r.resume(); ok(r.statusCode); }).on('error', no).end());

test('serves the page and local three.js, and nothing else', async t => {
  const child = spawn(process.execPath, ['cli.js', '--no-open'], { cwd: import.meta.dirname });
  t.after(() => child.kill());
  const base = String((await once(child.stdout, 'data'))[0]).split('\n')[0];

  const html = await (await fetch(base)).text();
  assert.ok(html.includes('"three":"/three/build/three.module.js"'));
  assert.ok(!html.includes('cdn.jsdelivr.net'));
  for (const f of ['build/three.module.js', 'build/three.core.js', 'examples/jsm/controls/OrbitControls.js'])
    assert.equal(await raw(base, '/three/' + f), 200, f);
  for (const f of ['/package.json', '/three/package.json', '/three/build/../../../cli.js', '/three/build/%2e%2e/package.json'])
    assert.equal(await raw(base, f), 404, f);
});

test('CDN copy and installed copy are the same three.js version', async () => {
  const pkg = JSON.parse(await readFile(new URL('package.json', import.meta.url)));
  const html = await readFile(new URL('index.html', import.meta.url), 'utf8');
  for (const [, v] of html.matchAll(/npm\/three@([\d.]+)\//g)) assert.equal(v, pkg.dependencies.three);
});
