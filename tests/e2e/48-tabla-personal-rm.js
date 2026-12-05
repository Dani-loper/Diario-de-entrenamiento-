// Tabla personal de RM con los datos de la calculadora del entrenador (sentadilla 1RM 190 · 4RM 160 · 8RM 120):
// pruebas en la ficha, curva personal en todos los cálculos, tabla completa, series al fallo detectadas y elegir la serie.
const { chromium, devices } = require('playwright');
const out = process.argv[2] || 'shots';
const assert = (c, m) => { if (!c) { console.log('FAIL:', m); process.exitCode = 1; } else console.log('ok:', m); };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const alerts = []; p.on('dialog', (d) => { alerts.push(d.message()); d.accept(); });
  await p.goto('http://localhost:8123/');
  const sq = await p.evaluate(() => {
    db.settings.level = 'advanced'; db.settings.intensity = 'rir';
    const sq = db.exercises.find((e) => e.name === 'Sentadilla trasera').id;
    // Una serie al fallo en el historial: 140 × 6 @ RIR 0
    db.sessions.push({ id: 'h', createdAt: addDays(todayISO(), -5) + 'T10', date: addDays(todayISO(), -5), startedAt: 1, endedAt: 2, title: 'Pierna', factors: [], exercises: [{ id: 'a', exerciseId: sq, equipment: [], notes: '', sets: [{ type: 'E', w: 140, reps: 6, rir: 0, done: true }] }] });
    db.sessions.push({ id: 'hoy', createdAt: todayISO() + 'T10', date: todayISO(), startedAt: Date.now(), title: 'Pierna', factors: [], exercises: [{ id: 'b', exerciseId: sq, equipment: [], notes: '', sets: [1, 2, 3].map(() => ({ type: 'E', w: null, reps: null, rir: null, done: false })) }] });
    save(true); return sq;
  });
  // ---- Pruebas en la ficha ----
  await p.goto(`http://localhost:8123/#/exercise/${sq}`); await p.waitForSelector('.rm-card');
  assert((await p.textContent('.rm-card')).includes('Sin pruebas'), 'sin pruebas: tabla general');
  const add = async (n, kg) => { await p.selectOption('#rm-n', String(n)); await p.fill('#rm-kg', String(kg)); await p.click('.rm-card [data-action=rm-add]:not([data-n])'); };
  await add(1, 190); await add(4, 160); await add(8, 120);
  const st = await p.textContent('.rm-card');
  assert(st.includes('Tabla personal activa') && st.includes('4RM = 84,2 % (general 89,2 %)') && st.includes('8RM = 63,2 % (general 78,6 %)'), 'tabla personal activa: 4RM 84,2 % (general 89,2 %) · 8RM 63,2 % (general 78,6 %)');
  await add(4, 200);
  assert(alerts.some((a) => a.includes('menor que tu 1RM')), 'incoherente (4RM mayor que el 1RM): se rechaza');
  // ---- Curva: los mismos kg que la calculadora en los puntos y medias RPE; reparto lineal entre pruebas ----
  const kg = await p.evaluate((id) => {
    const k = (reps, rir) => roundStep(190 * pctAt(reps + rir, id) / 100);
    return { r10: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map((n) => k(n, 0)), half: k(1, 0.5), rpe8x5: k(5, 2), rpe9x3: k(3, 1), e1: Math.round(e1rm({ w: 120, reps: 8, rir: 0 }, id) * 10) / 10, e1b: Math.round(e1rm({ w: 150, reps: 5, rir: 0 }, id) * 10) / 10, gen: roundStep(190 * pctAt(8, null) / 100), ref: refOneRM(id) };
  }, sq);
  assert(JSON.stringify(kg.r10) === '[190,180,170,160,150,140,130,120,117.5,112.5,105]', 'RPE 10 de 1 a 12 reps: ' + kg.r10.join(' · '));
  assert(kg.half === 185 && kg.rpe9x3 === 160, 'medias RPE como la calculadora (1 rep @9,5 = 185) · 3 reps @RPE 9 = 4 al fallo = 160');
  assert(kg.rpe8x5 === 130, '5 reps @RPE 8 = 7 al fallo = 130 kg (la calculadora: 137,5, por el escalón irregular)');
  assert(kg.e1 === 190 && kg.e1b === 190, '1RM estimado con la tabla personal: 120 × 8 al fallo → 190 kg; 150 × 5 → 190 kg');
  assert(kg.gen === 150 && kg.ref.v === 190 && kg.ref.tested, 'con la tabla general, 8 al fallo serían 150 kg (30 kg más); 1RM de referencia = el probado');
  // Series al fallo detectadas
  const det = await p.$$eval('.rm-card [data-action=rm-add][data-n]', (x) => x.map((e) => e.textContent.trim()));
  assert(det.length === 1 && det[0].includes('6RM 140 kg'), 'propone añadir la serie al fallo del historial: ' + det.join(' | '));
  // Tabla completa
  await p.click('.rm-grid summary');
  const cell = await p.evaluate(() => { const rows = [...document.querySelectorAll('.rm-grid tr')]; const r = rows.find((x) => x.cells[0].textContent === '8'); return r.cells[5].textContent; });
  assert(cell === '130', 'tabla completa: RPE 8 × 5 reps = 130 kg');
  await (await p.$('.rm-card')).screenshot({ path: out + '/48tabla.png' });
  // ---- Elegir la serie: repeticiones y RIR ----
  await p.goto('http://localhost:8123/#/session/hoy'); await p.waitForSelector('[data-ex="0"]');
  await p.click('[data-action=set-menu][data-i="0"][data-j="0"]');
  await p.click('.pct-box summary b');
  await p.selectOption('#pick-reps', '5'); await p.selectOption('#pct-rir', '2');
  const o = await p.textContent('#pct-out');
  assert(o.includes('5 reps a RIR 2') && o.includes('→ 130 kg') && o.includes('tu tabla personal'), 'elegir la serie: 5 reps a RIR 2 → 130 kg con tu tabla personal');
  await (await p.$('.pct-box')).screenshot({ path: out + '/48elegir.png' });
  await p.click('[data-action=pct-apply][data-all="1"]');
  const sets = await p.evaluate(() => currentSession().exercises[0].sets.map((x) => [x.w, x.reps, x.rir]));
  assert(JSON.stringify(sets) === '[[130,5,2],[130,5,2],[130,5,2]]', 'aplicado a las tres series: 130 × 5 @ RIR 2');
  // Peso sugerido con la tabla personal (serie vacía tras hacer una a RIR 2)
  assert(await p.evaluate(() => { const s = currentSession(); s.exercises[0].sets[0] = { type: 'E', w: 130, reps: 5, rir: 2, done: true }; s.exercises[0].sets[1] = { type: 'E', w: null, reps: null, rir: null, done: false }; const g = suggestFor(s, 0, 1); return g && g.reps === 6 && g.rir === 0 && g.w === 140 && Math.round(g.e1) === 190; }), 'peso sugerido con la tabla personal: hoy 130 × 5 @2 (1RM 190); la serie anterior fue 6 al fallo → 140 kg (73,7 %)');
  // Quitar las pruebas: vuelve a la general
  await p.evaluate((id) => { delete exById(id).rmTests; }, sq);
  assert(await p.evaluate((id) => Math.round(pctAt(8, id) * 10) / 10 === 78.6, sq), 'sin pruebas, vuelve a la tabla general');
  assert(!errs.length, 'sin errores: ' + errs.join(' | '));
  await b.close();
})();
