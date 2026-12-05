// Aviso de fase de prueba (una sola vez), marca de fundador en las copias, «Enviar comentarios» y contacto.
const { chromium, devices } = require('playwright');
const out = process.argv[2] || 'shots';
const assert = (c, m) => { if (!c) { console.log('FAIL:', m); process.exitCode = 1; } else console.log('ok:', m); };
(async () => {
  const b = await chromium.launch();
  const errs = [];
  // ---- Usuario nuevo: el aviso va dentro de la bienvenida y no se repite ----
  let p = await (await b.newContext({ ...devices['iPhone 13'], welcome: true, beta: true })).newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8123/');
  await p.waitForSelector('#modal[open] .welcome');
  const w = await p.textContent('.welcome');
  assert(w.includes('Bienvenido/a a Tarima') && w.includes('fase de prueba') && w.includes('siempre gratis') && w.includes('fundadores'), 'bienvenida con el aviso de fase de prueba');
  await (await p.$('#modal .welcome')).screenshot({ path: out + '/49bienvenida.png' });
  await p.click('[data-action=welcome-skip]');
  await p.reload(); await p.waitForSelector('.cal'); await p.waitForTimeout(400);
  assert(!(await p.evaluate(() => modal.open)), 'al volver a abrir no se repite');
  // ---- Usuario que ya usaba la app: ventana una sola vez ----
  const ctx = await b.newContext({ ...devices['iPhone 13'], beta: true });
  p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8123/');
  await p.evaluate(() => { localStorage.removeItem('diario-entreno.aviso-prueba'); db.sessions.push({ id: 's1', createdAt: '2026-10-03T10', date: '2026-10-03', startedAt: 1, endedAt: 2, title: 'x', factors: [], exercises: [] }); save(true); delete profiles.founderSince; saveProfiles(); });
  await p.reload();
  await p.waitForSelector('#modal[open] h3:has-text("Fase de prueba")');
  assert(true, 'quien ya usaba la app ve el aviso en una ventana');
  await p.click('#modal button.primary[data-action=close-modal]');
  await p.reload(); await p.waitForSelector('.cal'); await p.waitForTimeout(400);
  assert(!(await p.evaluate(() => modal.open)), 'solo una vez');
  // ---- Fundador ----
  const f = await p.evaluate(() => [profiles.founderSince, backupData().profiles.founderSince]);
  assert(f[0] === '2026-10-03' && f[1] === '2026-10-03', 'fundador desde su primera sesión (3 oct), y la marca va en la copia de seguridad');
  // ---- Ajustes › Acerca de ----
  await p.goto('http://localhost:8123/#/settings'); await p.waitForSelector('.about-card');
  const card = await p.textContent('.about-card');
  const href = await p.getAttribute('.about-card a.btn', 'href');
  assert(card.includes('★ Fundador desde el 3 de octubre de 2026') && card.includes('tarima.app@proton.me'), 'Ajustes: fase de prueba y «Fundador desde el 3 de octubre de 2026»');
  assert(href.startsWith('mailto:tarima.app@proton.me?subject=Comentarios%20sobre%20Tarima') && decodeURIComponent(href).includes('Versión: web'), '«Enviar comentarios»: correo con asunto y versión');
  assert(!decodeURIComponent(href).includes('Yo') && !decodeURIComponent(href).includes('2026-10-03'), 'el correo no incluye el nombre del usuario ni sus datos');
  await (await p.$('.about-card')).screenshot({ path: out + '/49ajustes.png' });
  await p.click('[data-action=privacy]');
  assert((await p.textContent('#modal')).includes('tarima.app@proton.me'), 'la privacidad incluye el contacto');
  assert(!errs.length, 'sin errores: ' + errs.join(' | '));
  await b.close();
})();
