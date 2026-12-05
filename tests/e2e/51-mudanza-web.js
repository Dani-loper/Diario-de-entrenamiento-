// Mudanza de la web a Cloudflare:
// - en la dirección antigua (github.io) sale arriba del calendario el aviso con «Guardar copia» y la nueva dirección;
// - en la nueva (u otra cualquiera) no sale;
// - la compilación web incluye la política de privacidad (Cloudflare publica www/).
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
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
  assert(txt.includes('se muda') && txt.includes('tarima.tarima-app.workers.dev') && txt.includes('Importar JSON') && txt.includes('iPhone'), 'en github.io: aviso de mudanza con los tres pasos');
  assert(await p.getAttribute('.move-notice a.btn', 'href') === 'https://tarima.tarima-app.workers.dev/', 'botón a la nueva dirección');
  await (await p.$('.move-notice')).screenshot({ path: out + '/51mudanza.png' });
  await p.click('.move-notice [data-action=export-all]');
  await p.waitForSelector('#modal[open]');
  assert((await p.textContent('#modal')).includes('Copia de seguridad lista'), '«Guardar copia» prepara la copia');
  // ---- Dirección nueva (aquí, localhost): sin aviso ----
  p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8123/'); await p.waitForSelector('.cal');
  assert(!(await p.$('.move-notice')), 'fuera de github.io no hay aviso');
  // ---- La compilación web lleva la política de privacidad ----
  execFileSync(process.execPath, [path.join(ROOT, 'scripts/build-web.js')], { cwd: ROOT, stdio: 'ignore' });
  assert(fs.existsSync(path.join(ROOT, 'www/privacidad.html')) && fs.existsSync(path.join(ROOT, 'www/index.html')), 'www/ incluye index.html y privacidad.html');
  console.log('errors', errs); await b.close();
})();
