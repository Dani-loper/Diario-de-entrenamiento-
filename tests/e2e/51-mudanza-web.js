// Fin de la versión web de pruebas y sitio público:
// - en la web antigua (dani-loper.github.io) sale arriba del calendario el aviso de cierre con «Guardar copia»;
// - en cualquier otra dirección no sale;
// - el sitio público (site/) lleva solo la portada y la política de privacidad.
const fs = require('fs');
const path = require('path');
const { chromium, devices } = require('playwright');
const out = process.argv[2] || 'shots';
const assert = (c, m) => { if (!c) { console.log('FAIL:', m); process.exitCode = 1; } else console.log('ok:', m); };
const ROOT = path.resolve(__dirname, '../..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
(async () => {
  const b = await chromium.launch();
  const errs = [];
  // ---- Dirección antigua: los archivos de la app servidos como si fuera GitHub Pages ----
  let p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  await p.route('https://dani-loper.github.io/**', (r) => {
    let f = new URL(r.request().url()).pathname.replace(/^\/Diario-de-entrenamiento-\//, '/');
    if (f.endsWith('/')) f += 'index.html';
    const file = path.join(ROOT, f);
    if (!fs.existsSync(file)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ body: fs.readFileSync(file), contentType: TYPES[path.extname(file)] || 'application/octet-stream' });
  });
  await p.goto('https://dani-loper.github.io/Diario-de-entrenamiento-/');
  await p.waitForSelector('.cal');
  await p.waitForSelector('.move-notice');
  const txt = await p.textContent('.move-notice');
  assert(txt.includes('va a dejar de funcionar') && txt.includes('Android') && txt.includes('Importar JSON') && txt.includes('iPhone'), 'en la web antigua: aviso de cierre con los tres pasos');
  assert(await p.getAttribute('.move-notice a.btn', 'href') === 'https://tarima-app.github.io/', '«Más información» lleva al sitio público');
  await (await p.$('.move-notice')).screenshot({ path: out + '/51mudanza.png' });
  await p.click('.move-notice [data-action=export-all]');
  await p.waitForSelector('#modal[open]');
  assert((await p.textContent('#modal')).includes('Copia de seguridad lista'), '«Guardar copia» prepara la copia');
  // ---- Cualquier otra dirección (aquí, localhost): sin aviso ----
  p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8123/'); await p.waitForSelector('.cal');
  assert(!(await p.$('.move-notice')), 'fuera de github.io no hay aviso');
  // ---- Sitio público: solo portada y política de privacidad, sin el código de la app ----
  const { build } = require(path.join(ROOT, 'scripts/build-site.js'));
  const files = build();
  assert(files.includes('index.html') && files.includes('privacidad.html') && !files.some((f) => f.endsWith('.js')), 'site/: portada y privacidad, ningún .js de la app: ' + files.join(', '));
  const home = fs.readFileSync(path.join(ROOT, 'site/index.html'), 'utf8');
  assert(home.includes('privacidad.html') && home.includes('tarima.app@proton.me') && !home.includes('<script'), 'portada con enlace a la privacidad y contacto, sin scripts');
  p = await (await b.newContext({ ...devices['Pixel 5'] })).newPage();
  await p.setContent(home.replace(/src="icons\//g, 'src="http://localhost:8123/icons/'));
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'portada sin desplazamiento horizontal en el móvil');
  await p.screenshot({ path: out + '/51portada.png' });
  console.log('errors', errs); await b.close();
})();
