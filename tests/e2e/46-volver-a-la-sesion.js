// Botón flotante «Volver a…»: fuera de la sesión, con una sesión abierta de hoy, lleva al último ejercicio tocado.
const { chromium, devices } = require('playwright');
const out = process.argv[2] || 'shots';
const assert = (c, m) => { if (!c) { console.log('FAIL:', m); process.exitCode = 1; } else console.log('ok:', m); };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8123/');
  await p.evaluate(() => {
    const ex = (n) => db.exercises.find((e) => e.name === n).id;
    const sets = () => [1, 2, 3].map(() => ({ type: 'E', w: 80, reps: 8, rir: 2, done: false }));
    db.sessions.push({ id: 'hoy', createdAt: todayISO() + 'T10', date: todayISO(), startedAt: Date.now() - 6e5, title: 'Torso', factors: [], exercises: ['Press banca', 'Remo con barra', 'Press militar', 'Curl con mancuernas'].map((n, i) => ({ id: 'e' + i, exerciseId: ex(n), equipment: [], notes: '', sets: sets() })) });
    db.sessions.push({ id: 'ayer', createdAt: addDays(todayISO(), -1) + 'T10', date: addDays(todayISO(), -1), startedAt: 1, endedAt: 2, title: 'Pierna', factors: [], exercises: [] });
    save(true);
  });
  // Sin tocar nada: el primero con series pendientes
  await p.goto('http://localhost:8123/#/exercises'); await p.waitForSelector('.mbars');
  assert((await p.textContent('.back-pill')).trim() === 'Press banca' && (await p.getAttribute('.back-pill', 'aria-label')) === 'Volver a la sesión: Press banca', 'en Progreso, con una sesión abierta hoy: «Volver a Press banca»');
  // En la propia sesión no aparece; se toca el tercer ejercicio
  await p.goto('http://localhost:8123/#/session/hoy'); await p.waitForSelector('[data-ex="2"]');
  assert(!(await p.$('.back-pill')), 'dentro de la sesión no aparece');
  await p.click('[data-action=toggle-done][data-i="2"][data-j="0"]');
  await p.click('[data-action=timer-stop]');
  await p.fill('[data-set="3:0:w"]', '20');
  await p.click('.tabbar a[data-tab=records]'); await p.waitForSelector('.back-pill');
  assert((await p.textContent('.back-pill')).trim() === 'Curl con mancuernas', 'recuerda el último ejercicio tocado (también al escribir en una casilla)');
  await p.screenshot({ path: out + '/46pill.png' });
  await p.click('.back-pill');
  await p.waitForSelector('[data-ex="3"].flash');
  const pos = await p.evaluate(() => Math.round(document.querySelector('[data-ex="3"]').getBoundingClientRect().top));
  assert(pos >= 0 && pos < 120 && await p.evaluate(() => location.hash) === '#/session/hoy', 'lleva a la sesión, con ese ejercicio arriba y resaltado (' + pos + ' px)');
  // Tras reiniciar la app: el de la última serie marcada
  await p.reload(); await p.goto('http://localhost:8123/#/settings'); await p.waitForSelector('.back-pill');
  assert((await p.textContent('.back-pill')).trim() === 'Press militar', 'tras reiniciar: el ejercicio de la última serie marcada');
  // Con el cronómetro en marcha, se coloca encima de él
  await p.goto('http://localhost:8123/#/session/hoy'); await p.waitForSelector('[data-ex="0"]');
  await p.click('[data-action=toggle-done][data-i="0"][data-j="0"]');
  await p.click('.tabbar a[data-tab=exercises]'); await p.waitForSelector('.back-pill');
  const lay = await p.evaluate(() => { const a = document.querySelector('.back-pill').getBoundingClientRect(), t = document.getElementById('timer').getBoundingClientRect(); return a.bottom <= t.top; });
  assert(lay, 'con el cronómetro en marcha, la píldora queda encima, sin taparlo');
  await p.click('[data-action=timer-stop]');
  // En los editores (tablas) no aparece: taparía botones
  await p.goto('http://localhost:8123/#/templates'); await p.waitForTimeout(150);
  assert(!(await p.$('.back-pill')), 'en el editor de tablas no aparece');
  await p.goto('http://localhost:8123/#/exercises'); await p.waitForSelector('.back-pill');
  // Sesión finalizada: desaparece
  await p.evaluate(() => { sessionById('hoy').endedAt = Date.now(); save(true); rerender(); });
  assert(!(await p.$('.back-pill')), 'sin sesión abierta hoy, no aparece');
  assert(!errs.length, 'sin errores: ' + errs.join(' | '));
  await b.close();
})();
