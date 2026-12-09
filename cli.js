#!/usr/bin/env node
// Serves index.html on localhost with the installed three.js in place of the CDN copy, then opens a browser.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';

const three = new URL('../', import.meta.resolve('three'));
const page = (await readFile(new URL('index.html', import.meta.url), 'utf8'))
  .replaceAll(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@[\d.]+\//g, '/three/');

const server = createServer(async (req, res) => {
  const send = (code, type, body) => res.writeHead(code, { 'content-type': type }).end(body);
  const path = req.url.split('?')[0];
  if (path === '/') return send(200, 'text/html; charset=utf-8', page);
  // Only three's own scripts are reachable, nothing else on disk.
  const file = path.match(/^\/three\/((?:build|examples\/jsm)\/[\w./-]+\.js)$/)?.[1];
  if (!file || file.includes('..')) return send(404, 'text/plain', 'Not found');
  try { send(200, 'text/javascript; charset=utf-8', await readFile(new URL(file, three))); }
  catch { send(404, 'text/plain', 'Not found'); }
});

server.on('error', e => { console.error(`Could not start: ${e.message}`); process.exit(1); });
server.listen(Number(process.env.PORT) || 0, '127.0.0.1', () => {
  const url = `http://127.0.0.1:${server.address().port}/`;
  console.log(`${url}\nPress Ctrl+C to stop.`);
  if (process.argv.includes('--no-open')) return;
  const [cmd, ...args] = { darwin: ['open'], win32: ['cmd', '/c', 'start', ''] }[process.platform] ?? ['xdg-open'];
  spawn(cmd, [...args, url], { stdio: 'ignore' }).on('error', () => {}); // no opener: the printed URL is enough
});
