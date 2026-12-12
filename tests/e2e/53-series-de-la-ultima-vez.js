// Al añadir un ejercicio se copia la estructura de la última vez, no los valores: salen en gris y se adoptan con ✓.
const { chromium, devices } = require('playwright');
const assert = (c, m) => { if (!c) { console.log('FAIL:', m); process.exitCode = 1; } else console.log('ok:', m); };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8123/');
  const ids = await p.evaluate(() => {
    const pb = db.exercises.find((e) => e.name === 'Press banca').id, pl = db.exercises.find((e) => e.name === 'Plancha').id;
    const ayer = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    db.sessions.push({ id: 'ayer', createdAt: ayer + 'T10', date: ayer, startedAt: 1, endedAt: 2, title: 'Torso', factors: [], exercises: [
      { id: 'a', exerciseId: pb, equipment: [], notes: '', sets: [{ type: 'C', w: 40, reps: 10, done: true }, { type: 'E', w: 80, reps: 8, rir: 2, done: true }, { type: 'E', w: 80, reps: 7, rir: 1, done: true }] },
      { id: 'b', exerciseId: pl, equipment: [], notes: '', sets: [{ type: 'E', w: null, time: 60, done: true }] }] });
    db.sessions.push({ id: 'hoy', createdAt: todayISO() + 'T10', date: todayISO(), startedAt: Date.now(), title: 'Torso', factors: [], exercises: [] });
    save(true); return { pb, pl };
  });
  await p.goto('http://localhost:8123/#/session/hoy'); await p.waitForSelector('[data-action=add-exercise]');
  for (const id of [ids.pb, ids.pl]) { await p.click('[data-action=add-exercise]'); await p.click(`[data-action=pick-exercise][data-id="${id}"]`); }
  const sets = await p.evaluate(() => currentSession().exercises[0].sets);
  assert(sets.length === 3 && sets[0].type === 'C' && sets[1].type === 'E', 'copia el número y el tipo de series');
  assert(sets.every((x) => x.w == null && x.reps == null && x.rir == null), 'pero no los valores: quedan vacíos');
  const ph = await p.$eval('[data-set="0:0:w"]', (e) => e.placeholder);
  assert(ph === '40', 'el calentamiento muestra en gris lo de la última vez (40)');
  assert(await p.isVisible('.suggest'), 'con las series vacías vuelve a salir el peso sugerido');
  const sug = await p.$eval('[data-set="0:1:w"]', (e) => e.placeholder);
  assert(sug !== '', 'la serie efectiva muestra el peso sugerido en gris: ' + sug);
  // ✓ sin escribir: se guarda lo que se veía en gris
  await p.click('[data-action=toggle-done][data-i="0"][data-j="1"]');
  const s1 = await p.evaluate(() => currentSession().exercises[0].sets[1]);
  assert(s1.done && String(s1.w).replace('.', ',') === sug && s1.reps === 8, `al marcar ✓ se guarda lo del gris (${s1.w} × ${s1.reps})`);
  assert(s1.rir == null, 'el RIR no se copia: es de cada día');
  // Lo escrito a mano manda
  await p.fill('[data-set="0:2:w"]', '85'); await p.press('[data-set="0:2:w"]', 'Tab');
  await p.click('[data-action=toggle-done][data-i="0"][data-j="2"]');
  assert(await p.evaluate(() => currentSession().exercises[0].sets[2].w === 85), 'si escribes otro peso, se guarda el tuyo');
  // Ejercicio de tiempo: el gris es el tiempo de la última vez
  assert(await p.$eval('[data-set="1:0:time"]', (e) => e.placeholder) === '60', 'en un ejercicio de tiempo, el gris es el tiempo de la última vez');
  assert(!errs.length, 'sin errores de JavaScript: ' + errs.join(' | '));
  await b.close();
})();
