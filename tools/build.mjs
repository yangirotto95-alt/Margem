// Junta index.html + CSS + JS num arquivo único, pronto para publicar como artifact no claude.ai.
// Uso: npm run build  →  gera dist/margem-artifact.html
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const head = html.match(/<head>([\s\S]*?)<\/head>/)[1]
  .replace(/<meta charset[^>]*>\n?/, '')
  .replace(/<meta name="viewport"[^>]*>\n?/, '')
  .replace(/<link rel="stylesheet" href="src\/styles\.css">\n?/, '');
const body = html.match(/<body>([\s\S]*?)<\/body>/)[1];
const markup = body.replace(/<script src="[^"]+"><\/script>\n?/g, '');
const scripts = [...body.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);

// o claude.ai já aplica o reset base; tiramos o nosso para não duplicar
const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8')
  .replace(/\/\* reset base[\s\S]*?\n\n/, '');
const js = scripts.map(s => fs.readFileSync(path.join(root, s), 'utf8')).join('');

const out = `${head.trim()}\n<style>\n${css}</style>\n${markup.trim()}\n<script>\n${js}</script>\n`;
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist/margem-artifact.html'), out);
console.log(`dist/margem-artifact.html  (${(out.length / 1024).toFixed(0)} KB, ${scripts.length} módulos)`);
