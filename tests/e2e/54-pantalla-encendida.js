// Pantalla encendida mientras hay una sesión en curso (ajuste activado por defecto).
const { chromium, devices } = require('playwright');
const assert = (c, m) => { if (!c) { console.log('FAIL:', m); process.exitCode = 1; } else console.log('ok:', m); };
(async () => {
  const b = await chromium.launch();
  // Navegador: API Wake Lock simulada para contar peticiones y liberaciones
  const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => {
    window.__wl = { req: 0, rel: 0 };
    Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { window.__wl.req++; const ls = []; return { addEventListener: (t, f) => ls.push(f), release: async () => { window.__wl.rel++; ls.forEach((f) => f()); } }; } } });
  });
  await p.goto('http://localhost:8123/'); await p.waitForFunction(() => window.syncAwake);
  await p.evaluate(() => { db.sessions.push({ id: 's1', createdAt: todayISO() + 'T10', date: todayISO(), startedAt: Date.now(), title: 'Pierna', factors: [], exercises: [] }); save(true); return syncAwake(); });
  assert(await p.evaluate(() => window.awakeState().on && window.__wl.req === 1), 'con una sesión en curso, pide mantener la pantalla encendida');
  await p.evaluate(() => syncAwake());
  assert(await p.evaluate(() => window.__wl.req === 1), 'no repite la petición si ya está encendida');
  await p.evaluate(() => { db.sessions[db.sessions.length - 1].endedAt = Date.now(); return syncAwake(); });
  assert(await p.evaluate(() => !window.awakeState().on && window.__wl.rel === 1), 'al terminar la sesión la suelta');
  // Sesión abierta pero abandonada hace más de 3 horas: no cuenta
  await p.evaluate(() => { db.sessions.push({ id: 's2', createdAt: todayISO() + 'T06', date: todayISO(), startedAt: Date.now() - 4 * 3600e3, title: 'Vieja', factors: [], exercises: [] }); return syncAwake(); });
  assert(await p.evaluate(() => !window.awakeState().on), 'una sesión sin actividad desde hace más de 3 horas no la mantiene encendida');
  // Ajuste
  await p.goto('http://localhost:8123/#/settings');
  assert(await p.$eval('[data-setting-str=awake]', (e) => e.value) === 'on', 'en Ajustes, activado por defecto');
  await p.evaluate(() => { db.sessions.push({ id: 's3', createdAt: todayISO() + 'T11', date: todayISO(), startedAt: Date.now(), title: 'Torso', factors: [], exercises: [] }); return syncAwake(); });
  assert(await p.evaluate(() => window.awakeState().on), 'vuelve a encenderla con otra sesión');
  await p.selectOption('[data-setting-str=awake]', 'off'); await p.waitForTimeout(100);
  assert(await p.evaluate(() => !window.awakeState().on && db.settings.awake === 'off'), 'al desactivarlo en Ajustes, la suelta');
  assert(!errs.length, 'sin errores de JavaScript: ' + errs.join(' | '));

  // App Android: usa el plugin nativo KeepAwake
  const n = await (await b.newContext({ ...devices['Pixel 7'] })).newPage();
  await n.addInitScript(() => {
    window.__ka = [];
    window.Capacitor = { isNativePlatform: () => true, Plugins: { KeepAwake: { set: async (o) => { window.__ka.push(o.on); } } } };
  });
  await n.goto('http://localhost:8123/'); await n.waitForFunction(() => window.syncAwake);
  await n.evaluate(() => { db.sessions.push({ id: 'n1', createdAt: todayISO() + 'T10', date: todayISO(), startedAt: Date.now(), title: 'Pierna', factors: [], exercises: [] }); save(true); return syncAwake(); });
  await n.evaluate(() => { db.sessions[db.sessions.length - 1].endedAt = Date.now(); return syncAwake(); });
  assert(JSON.stringify(await n.evaluate(() => window.__ka)) === '[true,false]', 'en la app Android enciende y suelta con el plugin nativo');
  await b.close();
})();
