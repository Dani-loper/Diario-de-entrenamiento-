'use strict';
/* Copia los archivos de la app a www/. Es lo que Capacitor empaqueta en la app Android y lo que publica Cloudflare Pages
 * (comando de compilación: node scripts/build-web.js · carpeta de salida: www), con la política de privacidad. */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'www');
const FILES = ['index.html', 'styles.css', 'manifest.webmanifest', 'sw.js', 'privacidad.html'];
const DIRS = ['icons', 'vendor'];
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const SKIP = ['eslint.config.js']; // herramientas de desarrollo: no van en la app ni en la web
for (const f of fs.readdirSync(ROOT)) if ((f.endsWith('.js') && !SKIP.includes(f)) || FILES.includes(f)) fs.copyFileSync(path.join(ROOT, f), path.join(OUT, f));
for (const d of DIRS) fs.cpSync(path.join(ROOT, d), path.join(OUT, d), { recursive: true });
console.log('www/ lista:', fs.readdirSync(OUT).length, 'elementos');
