// Objetivo por %1RM en una serie y 1RM de referencia fijable a mano (modo avanzado). También lo usan las tablas.
const { chromium, devices } = require('playwright');
const out = process.argv[2] || 'shots';
const assert = (c, m) => { if (!c) { console.log('FAIL:', m); process.exitCode = 1; } else console.log('ok:', m); };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  let answer = ''; p.on('dialog', (d) => (d.type() === 'prompt' ? d.accept(answer) : d.accept()));
  await p.goto('http://localhost:8123/');
  const pb = await p.evaluate(() => {
    db.settings.level = 'advanced'; db.settings.intensity = 'rir';
    const pb = db.exercises.find((e) => e.name === 'Press banca').id;
    // Historial: 100 × 5 @ RIR 2 → 1RM est. 100 / 0,811 = 123,3 kg
    db.sessions.push({ id: 'h', createdAt: addDays(todayISO(), -3) + 'T10', date: addDays(todayISO(), -3), startedAt: 1, endedAt: 2, title: 'Torso', factors: [], exercises: [{ id: 'a', exerciseId: pb, equipment: [], notes: '', sets: [{ type: 'E', w: 100, reps: 5, rir: 2, done: true }] }] });
    db.sessions.push({ id: 'hoy', createdAt: todayISO() + 'T10', date: todayISO(), startedAt: Date.now(), title: 'Torso', factors: [], exercises: [{ id: 'b', exerciseId: pb, equipment: [], notes: '', sets: [{ type: 'C', w: 60, reps: 8, done: true }, ...[1, 2, 3].map(() => ({ type: 'E', w: null, reps: null, rir: null, done: false }))] }] });
    save(true); return pb;
  });
  assert(await p.evaluate(() => repsForPct(80, 2) === 6 && repsForPct(85, 0) === 6 && repsForPct(70, 3) === 9), 'repeticiones por % y RIR (tabla RTS): 80 % @2 → 6 · 85 % @0 → 6 · 70 % @3 → 9');
  // ---- Ficha: 1RM de referencia ----
  await p.goto(`http://localhost:8123/#/exercise/${pb}`); await p.waitForSelector('.ref1rm');
  let card = await p.textContent('.ref1rm');
  assert(card.includes('123,3 kg') && card.includes('Estimado'), 'ficha: 1RM de referencia estimado (123,3 kg)');
  answer = '120';
  await p.click('[data-action=ref1rm-set]');
  card = await p.textContent('.ref1rm');
  assert(card.includes('120 kg') && card.includes('Fijado a mano') && await p.evaluate((id) => exById(id).ref1rm.v === 120, pb), 'fijado a mano: 120 kg');
  assert((await p.textContent('#app')).includes('Tabla de cargas (referencia 120 kg)'), 'la tabla de cargas usa la referencia fijada');
  await (await p.$('.ref1rm')).screenshot({ path: out + '/47ref.png' });
  // ---- Serie: objetivo por % ----
  await p.goto('http://localhost:8123/#/session/hoy'); await p.waitForSelector('[data-ex="0"]');
  await p.click('[data-action=set-menu][data-i="0"][data-j="1"]');
  await p.click('.pct-box summary b');
  await p.click('[data-action=pick-mode][data-m=pct]');
  await p.fill('#pct-in', '80');
  await p.selectOption('#pct-rir', '2');
  const outTxt = await p.textContent('#pct-out');
  assert(outTxt.includes('80 % de 120 kg (fijado) = 95 kg') && outTxt.includes('≈ 6 reps a RIR 2'), 'menú de la serie: 80 % de 120 kg = 95 kg · ≈ 6 reps a RIR 2');
  await (await p.$('.pct-box')).screenshot({ path: out + '/47pct.png' });
  await p.fill('#pct-in', '97'); await p.selectOption('#pct-rir', '3');
  assert((await p.textContent('#pct-out')).includes('no encaja'), '97 % a RIR 3 no encaja: lo avisa');
  await p.fill('#pct-in', '80'); await p.selectOption('#pct-rir', '2');
  await p.click('[data-action=pct-apply][data-all="1"]');
  const sets = await p.evaluate(() => currentSession().exercises[0].sets.map((x) => [x.w, x.reps, x.rir, x.target?.pct ?? null]));
  assert(JSON.stringify(sets.slice(1)) === '[[95,6,2,80],[95,6,2,80],[95,6,2,80]]' && sets[0][0] === 60, '«A esta y las siguientes»: las 3 series quedan en 95 kg × 6 @ RIR 2 (80 %); el calentamiento no se toca');
  assert(await p.evaluate(() => sessionVolume(currentSession()) === 0), 'como en las tablas, las series con objetivo no cuentan hasta marcarlas con ✓');
  // ---- Tablas: usan la referencia ----
  const w = await p.evaluate(() => {
    const s = { id: 'x', date: todayISO(), createdAt: 'x', startedAt: 1, title: 'x', factors: [], exercises: [] };
    loadTemplateInto(s, { name: 'T', exercises: [{ name: 'Press banca', sets: [{ type: 'E', reps: '5', rir: 2, pct: 80 }] }] });
    return s.exercises[0].sets[0].w;
  });
  assert(w === 95, 'una tabla con 80 % usa el 1RM de referencia fijado: 95 kg');
  // ---- Volver al estimado ----
  await p.goto(`http://localhost:8123/#/exercise/${pb}`); await p.waitForSelector('.ref1rm');
  await p.click('[data-action=ref1rm-clear]');
  assert(await p.evaluate((id) => !exById(id).ref1rm && roundStep(refOneRM(id).v * 0.8) === 97.5, pb), '«Usar el estimado»: vuelve a 123,3 kg (80 % → 97,5 kg)');
  // ---- Modo sencillo: no aparece ----
  await p.evaluate(() => { db.settings.level = 'simple'; save(true); rerender(); });
  await p.goto(`http://localhost:8123/#/exercise/${pb}`); await p.waitForSelector('h1');
  assert(!(await p.$('.ref1rm')), 'modo sencillo: sin 1RM de referencia en la ficha');
  await p.goto('http://localhost:8123/#/session/hoy'); await p.waitForSelector('[data-ex="0"]');
  await p.click('[data-action=set-menu][data-i="0"][data-j="1"]');
  assert(!(await p.$('.pct-box')), 'modo sencillo: sin objetivo por % en el menú de la serie');
  assert(!errs.length, 'sin errores: ' + errs.join(' | '));
  await b.close();
})();
