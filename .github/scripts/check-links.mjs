// Vérifie que chaque lien interne (fichier ou ancre #id) des pages HTML mène bien quelque part
import { readFileSync, existsSync } from 'node:fs';

const pages = ['index.html', '404.html'];
const ids = file => new Set([...readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
let errors = 0;

for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  for (const [, url] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    if (/^(https?:|mailto:|data:)/.test(url) || url === '#') continue;
    const [beforeHash, hash] = url.split('#');
    const path = beforeHash.split('?')[0]; // ?v=… (version du fichier) ignoré
    const file = path === '' ? page : path.replace(/^\//, '') || 'index.html';
    if (!existsSync(file)) { console.error(`${page} : fichier introuvable « ${url} »`); errors++; continue; }
    if (hash && file.endsWith('.html') && !ids(file).has(hash)) { console.error(`${page} : ancre introuvable « ${url} »`); errors++; }
  }
}

if (errors) process.exit(1);
console.log(`Liens internes OK (${pages.join(', ')})`);
