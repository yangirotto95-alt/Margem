// Gera og.png (1200×630), a imagem que aparece quando o link do jogo é postado no LinkedIn/WhatsApp.
// Uso: npm run og   (precisa do Chrome ou do Edge instalado)
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };

const server = http.createServer((req, res) => {
  const f = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0, '127.0.0.1', () => {
  const port = server.address().port;
  const chrome = [
    process.env.CHROME,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/opt/pw-browsers/chromium',
  ].find(p => p && fs.existsSync(p));
  if (!chrome) { console.error('Chrome/Edge não encontrado. Defina a variável CHROME com o caminho.'); process.exit(1); }
  const out = path.join(root, 'og.png');
  // spawn assíncrono: o servidor precisa continuar respondendo enquanto o Chrome carrega a página
  const before = fs.existsSync(out) ? fs.statSync(out).mtimeMs : 0;
  const ch = spawn(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-sandbox',
    '--force-prefers-reduced-motion', '--window-size=1200,630', '--virtual-time-budget=6000', `--screenshot=${out}`,
    `http://127.0.0.1:${port}/tools/og/og.html`], { stdio: 'ignore' });
  const kill = setTimeout(() => ch.kill(), 60000);
  ch.on('exit', () => {
    clearTimeout(kill); server.close(); server.closeAllConnections();
    if (!fs.existsSync(out) || fs.statSync(out).mtimeMs === before) { console.error('Falhou ao gerar og.png'); process.exit(1); }
    console.log(`og.png  (${(fs.statSync(out).size / 1024).toFixed(0)} KB)`);
  });
});
