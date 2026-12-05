// Publicación en Google Play: la política de privacidad pública (privacidad.html) está al día con
// docs/privacidad.md, se lee bien en el móvil y describe la versión de Play; los textos de la ficha caben en los límites.
const fs = require('fs');
const path = require('path');
const { chromium, devices } = require('playwright');
const { build, OUT } = require('../../scripts/make-privacy-page.js');
const out = process.argv[2] || 'shots';
const assert = (c, m) => { if (!c) { console.log('FAIL:', m); process.exitCode = 1; } else console.log('ok:', m); };
(async () => {
  assert(fs.readFileSync(OUT, 'utf8') === build(), 'privacidad.html al día con docs/privacidad.md (si falla: node scripts/make-privacy-page.js)');
  const b = await chromium.launch();
  const errs = [];
  const p = await (await b.newContext({ ...devices['Pixel 5'] })).newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8123/privacidad.html');
  const txt = await p.textContent('main');
  assert(txt.includes('Tarima: diario de fuerza') && txt.includes('tarima.app@proton.me') && txt.includes('Google Play') && txt.includes('solo en tu dispositivo'), 'página pública con responsable, contacto y versión de Play');
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sin desplazamiento horizontal en el móvil');
  await p.screenshot({ path: out + '/50privacidad.png' });
  // Textos de la ficha: límites de Google Play (título 30, breve 80, completa 4000)
  const ficha = fs.readFileSync(path.join(__dirname, '../../docs/google-play/ficha.md'), 'utf8');
  const field = (name) => { const m = new RegExp(`<!-- ${name} -->\\n([\\s\\S]*?)\\n<!-- /${name} -->`).exec(ficha); return m ? m[1].trim() : ''; };
  const [t, s, l] = ['titulo', 'breve', 'completa'].map(field);
  assert(t && [...t].length <= 30, `título ${[...t].length}/30`);
  assert(s && [...s].length <= 80, `descripción breve ${[...s].length}/80`);
  assert(l && [...l].length <= 4000, `descripción completa ${[...l].length}/4000`);
  console.log('errors', errs); await b.close();
})();
