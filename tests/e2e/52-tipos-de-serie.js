// Tipo de serie: selector con explicación, «Al fallo / AMRAP» cuenta como RIR 0 y el drop set no arranca el descanso.
const { chromium, devices } = require('playwright');
const assert = (c, m) => { if (!c) { console.log('FAIL:', m); process.exitCode = 1; } else console.log('ok:', m); };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8123/');
  await p.evaluate(() => {
    const pb = db.exercises.find((e) => e.name === 'Press banca').id;
    db.sessions.push({ id: 't1', createdAt: todayISO() + 'T10', date: todayISO(), startedAt: Date.now() - 6e5, title: 'Torso', factors: [], exercises: [
      { id: 'a', exerciseId: pb, equipment: [], notes: '', sets: [{ type: 'E', w: 80, reps: 8, done: false }, { type: 'E', w: 60, reps: 6, done: false }, { type: 'E', w: 70, reps: 8, rir: 2, done: false }] }] });
    save(true);
  });
  await p.goto('http://localhost:8123/#/session/t1'); await p.waitForSelector('[data-ex="0"]');
  // Selector con las cuatro opciones explicadas
  await p.click('[data-action=set-type][data-i="0"][data-j="0"]');
  const txt = await p.textContent('#modal');
  assert(['Efectiva', 'Al fallo / AMRAP', 'Drop set', 'Calentamiento'].every((t) => txt.includes(t)), 'el selector muestra los cuatro tipos');
  assert(txt.includes('cuenta como RIR 0') && txt.includes('sin descanso'), 'cada tipo lleva su explicación');
  assert(await p.$('.type-pick button.on[data-t="E"]'), 'marca el tipo actual');
  await p.click('[data-action=set-type-pick][data-t="F"]');
  const st = await p.evaluate(() => { const x = currentSession().exercises[0].sets[0]; return { type: x.type, rir: rirOf(x), open: modal.open }; });
  assert(st.type === 'F' && !st.open, 'al elegir, cambia el tipo y se cierra');
  assert(st.rir === 0, 'AMRAP sin RIR anotado cuenta como RIR 0');
  assert(await p.evaluate(() => effortClass(currentSession().exercises[0].sets[0]) === 'hard'), 'y suma como serie efectiva (antes salía «sin RIR»)');
  assert(await p.evaluate(() => rirOf({ type: 'F', rir: 1 }) === 1 && rirOf({ type: 'E' }) == null), 'si se anota RIR se respeta; una efectiva sin RIR sigue sin RIR');
  // Drop set: la serie anterior no arranca el cronómetro
  await p.click('[data-action=set-type][data-i="0"][data-j="1"]');
  await p.click('[data-action=set-type-pick][data-t="D"]');
  await p.click('[data-action=toggle-done][data-i="0"][data-j="0"]');
  assert(await p.evaluate(() => document.getElementById('timer').classList.contains('hidden')), 'antes de un drop set no arranca el descanso');
  await p.click('[data-action=toggle-done][data-i="0"][data-j="1"]');
  assert(await p.evaluate(() => !document.getElementById('timer').classList.contains('hidden')), 'tras el drop set sí arranca');
  assert(!errs.length, 'sin errores de JavaScript: ' + errs.join(' | '));
  await b.close();
})();
