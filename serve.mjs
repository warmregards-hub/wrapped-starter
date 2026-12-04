import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./public/', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.frag': 'text/plain', '.json': 'application/json', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4' };
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = resolve(root, '.' + (path === '/' ? '/index.html' : path));
    if (!file.startsWith(resolve(root) + sep)) return res.writeHead(403).end();
    const bytes = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(bytes);
  } catch {
    res.writeHead(404).end();
  }
});
const port = Number(process.env.PORT ?? 80);
server.on('error', err => {
  if (port === 80 && !server.listening && ['EADDRINUSE', 'EACCES'].includes(err.code)) {
    server.listen(0, '127.0.0.1');
  } else {
    throw err;
  }
});
server.on('listening', () => {
  const bound = server.address().port;
  console.log('Story: http://localhost' + (bound === 80 ? '' : ':' + bound) + '/');
  console.log('Background lab: http://localhost' + (bound === 80 ? '' : ':' + bound) + '/#lab');
});
server.listen(port, '127.0.0.1');
