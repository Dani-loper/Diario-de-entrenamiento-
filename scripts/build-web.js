'use strict';
/* Copia los archivos de la app a www/, que es lo que Capacitor empaqueta en la app Android.
 * (Las páginas públicas, como la política de privacidad, las genera scripts/build-site.js.) */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'www');
const FILES = ['index.html', 'styles.css', 'manifest.webmanifest', 'sw.js'];
const DIRS = ['icons', 'vendor'];
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const SKIP = ['eslint.config.js']; // herramientas de desarrollo: no van en la app ni en la web
for (const f of fs.readdirSync(ROOT)) if ((f.endsWith('.js') && !SKIP.includes(f)) || FILES.includes(f)) fs.copyFileSync(path.join(ROOT, f), path.join(OUT, f));
for (const d of DIRS) fs.cpSync(path.join(ROOT, d), path.join(OUT, d), { recursive: true });
console.log('www/ lista:', fs.readdirSync(OUT).length, 'elementos');
