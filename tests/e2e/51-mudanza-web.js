// Mudanza de la web a Cloudflare Pages y repositorio de descargas:
// - en la dirección antigua (github.io) sale arriba del calendario el aviso con «Guardar copia» y la nueva dirección;
// - en la nueva (u otra cualquiera) no sale;
// - la app Android busca versiones en tarima-releases y, si no existe, en el repositorio antiguo;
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
  assert(txt.includes('se muda') && txt.includes('tarima.pages.dev') && txt.includes('Importar JSON') && txt.includes('iPhone'), 'en github.io: aviso de mudanza con los tres pasos');
  assert(await p.getAttribute('.move-notice a.btn', 'href') === 'https://tarima.pages.dev/', 'botón a la nueva dirección');
  await (await p.$('.move-notice')).screenshot({ path: out + '/51mudanza.png' });
  await p.click('.move-notice [data-action=export-all]');
  await p.waitForSelector('#modal[open]');
  assert((await p.textContent('#modal')).includes('Copia de seguridad lista'), '«Guardar copia» prepara la copia');
  // ---- Dirección nueva (aquí, localhost): sin aviso ----
  p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8123/'); await p.waitForSelector('.cal');
  assert(!(await p.$('.move-notice')), 'fuera de github.io no hay aviso');
  // ---- App Android: tarima-releases primero, el repositorio antiguo de respaldo ----
  const native = () => { window.Capacitor = { isNativePlatform: () => true, Plugins: {} }; };
  const asked = [];
  const ctx = await b.newContext({}); await ctx.addInitScript(native);
  p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.route('**/version.json', (r) => r.fulfill({ json: { version: '1.5', code: 5, canal: 'github' } }));
  await p.route('https://api.github.com/**', (r) => {
    const u = r.request().url(); asked.push(u.includes('tarima-releases') ? 'nuevo' : 'antiguo');
    if (u.includes('tarima-releases')) return r.fulfill({ status: 404, json: { message: 'Not Found' } });
    r.fulfill({ json: { tag_name: 'android-v1.8', name: 'Tarima 1.8 (Android)', html_url: 'https://github.com/x/releases/tag/android-v1.8' } });
  });
  await p.goto('http://localhost:8123/#/settings');
  await p.waitForFunction(() => document.querySelector('#app').textContent.includes('última publicada'), null, { timeout: 5000 }).catch(() => {});
  assert(asked.join(',') === 'nuevo,antiguo' && (await p.textContent('#app')).includes('Tarima 1.8'), `busca primero en tarima-releases y, sin él, en el antiguo (${asked.join(',')})`);
  // ---- La compilación web lleva la política de privacidad ----
  execFileSync(process.execPath, [path.join(ROOT, 'scripts/build-web.js')], { cwd: ROOT, stdio: 'ignore' });
  assert(fs.existsSync(path.join(ROOT, 'www/privacidad.html')) && fs.existsSync(path.join(ROOT, 'www/index.html')), 'www/ incluye index.html y privacidad.html');
  console.log('errors', errs); await b.close();
})();
