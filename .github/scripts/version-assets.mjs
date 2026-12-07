// Ajoute ?v=<empreinte> aux CSS / JS appelés par les pages, pour que les navigateurs
// rechargent un fichier dès qu'il change au lieu de garder l'ancienne version en cache.
//   node .github/scripts/version-assets.mjs          → met les pages à jour
//   node .github/scripts/version-assets.mjs --check  → échoue si une page n'est pas à jour (CI)
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const pages = ['index.html', '404.html'];
const assets = ['style.css', 'script.js', '404.js'];
const check = process.argv.includes('--check');
const hash = file => createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10);
const versions = Object.fromEntries(assets.map(a => [a, hash(a)]));
const ref = /((?:href|src)="\/?)(style\.css|script\.js|404\.js)(?:\?v=[0-9a-f]+)?"/g;

let stale = [];
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const next = html.replace(ref, (_, before, file) => `${before}${file}?v=${versions[file]}"`);
  if (next === html) continue;
  if (check) stale.push(page);
  else { writeFileSync(page, next); console.log(`${page} mis à jour`); }
}

if (stale.length) {
  console.error(`Versions des fichiers à mettre à jour dans : ${stale.join(', ')}`);
  console.error('Lancer : node .github/scripts/version-assets.mjs');
  process.exit(1);
}
if (check) console.log('Versions des fichiers à jour');
