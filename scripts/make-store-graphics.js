'use strict';
/* Genera los gráficos de la ficha de Google Play en docs/google-play/graficos/:
 *   node scripts/make-store-graphics.js
 * - icono-512.png: icono de alta resolución (512 × 512).
 * - grafico-funciones.png: gráfico de funciones (1024 × 500).
 * - captura-N.png: capturas de teléfono 1080 × 1920 con un titular encima. La app corre de verdad en un navegador
 *   con datos de ejemplo: «Lucía», atleta ficticia, con 12 semanas de entrenamiento (sentadilla, press banca y peso muerto).
 * El reloj se fija en el lunes 23/11/2026 a las 18:40 para que las capturas salgan siempre iguales. */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { chromium } = require('playwright');
const { art, svg, ICON } = require('./make-icons.js');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'docs/google-play/graficos');
const NOW = '2026-11-23T18:40:00';
const BG = '#111418', ACCENT = '#4fd1a5';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };

function serve() {
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const file = path.join(ROOT, p);
    if (!file.startsWith(ROOT)) { res.writeHead(404); return res.end(); }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }); res.end(data);
    });
  });
  return new Promise((r) => server.listen(0, () => r(server)));
}

// Datos de ejemplo. Se ejecuta dentro de la página (usa las funciones de la app).
function seed() {
  db.settings.level = 'advanced';
  const me = profiles.users.find((u) => u.id === profiles.active); me.name = 'Lucía'; saveProfiles();
  const id = (n) => db.exercises.find((e) => e.name === n).id;
  const SQ = id('Sentadilla trasera'), BP = id('Press banca'), DL = id('Peso muerto'), OHP = id('Press militar'), ROW = id('Remo con barra'), PU = id('Dominadas'), CURL = id('Curl de bíceps');
  let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const r25 = (x) => Math.round(x / 2.5) * 2.5;
  const ex = (k, exId, sets) => ({ id: 'e' + k + exId, exerciseId: exId, equipment: [], notes: '', sets });
  const work = (w, reps, n, rir, rest = 180) => Array.from({ length: n }, () => ({ type: 'E', w, reps, rir, rest, done: true }));
  const warm = (w) => [{ type: 'C', w: 20, reps: 8, done: true }, { type: 'C', w: r25(w * 0.6), reps: 5, done: true }];
  const today = todayISO();
  for (let wk = 12; wk >= 1; wk--) {
    const g = (12 - wk) / 11; // progreso 0 → 1
    for (const [dd, day] of [[0, 'A'], [2, 'B'], [4, 'C']]) {
      const d = new Date(today + 'T12:00'); d.setDate(d.getDate() - wk * 7 + dd); const iso = isoOf(d); const k = iso + day;
      const n = (a) => r25(a + (rnd() - 0.5) * 3);
      const exs = day === 'A' ? [ex(k, SQ, [...warm(90), ...work(n(85 + 15 * g), 5, 4, 2)]), ex(k, BP, [...warm(50), ...work(n(47.5 + 7.5 * g), 6, 4, 2)]), ex(k, ROW, work(n(45 + 7.5 * g), 8, 3, 2, 120))]
        : day === 'B' ? [ex(k, DL, [...warm(110), ...work(n(105 + 20 * g), 4, 3, 2, 240)]), ex(k, OHP, work(n(32.5 + 5 * g), 6, 3, 2, 150)), ex(k, PU, work(0, 6 + Math.round(3 * g), 3, 2, 150))]
          : [ex(k, SQ, [...warm(80), ...work(n(75 + 12.5 * g), 8, 3, 3)]), ex(k, BP, [...work(n(42.5 + 5 * g), 10, 3, 2, 150)]), ex(k, CURL, work(n(20 + 5 * g), 10, 3, 1, 90))];
      if (wk === 5) for (const e of exs) { let n = 0; e.sets = e.sets.filter((x) => x.type !== 'E' || n++ % 2 === 0); for (const x of e.sets) if (x.type === 'E') x.rir = 4; } // semana de descarga
      if (wk === 1 && day === 'C') exs[0].sets.push({ type: 'E', w: 107.5, reps: 1, rir: 0, rest: 300, done: true }); // récord
      db.sessions.push({ id: 's' + k, createdAt: iso + 'T18', date: iso, startedAt: 1, endedAt: 2, title: { A: 'Torso-pierna A', B: 'Tirón', C: 'Torso-pierna B' }[day], factors: [], exercises: exs });
    }
  }
  // Sesión de hoy, a medias
  db.sessions.push({ id: 'hoy', createdAt: today + 'T18', date: today, startedAt: Date.now() - 32 * 60e3, title: 'Torso-pierna A', factors: [], exercises: [
    ex('hoy', SQ, [{ type: 'E', w: 100, reps: 5, rir: 2, rest: 185, done: true, doneAt: Date.now() - 9 * 60e3 }, { type: 'E', w: 100, reps: 5, rir: 2, rest: 190, done: true, doneAt: Date.now() - 5 * 60e3 }, { type: 'E', w: 100, reps: 5, rir: 1, done: true, doneAt: Date.now() - 50e3 }, { type: 'E', w: 100, reps: 5, rir: 2 }]),
    ex('hoy', BP, [{ type: 'E', w: 55, reps: 6, rir: 2 }, { type: 'E', w: 55, reps: 6, rir: 2 }, { type: 'E', w: 55, reps: 6, rir: 2 }]),
    ex('hoy', ROW, [{ type: 'E', w: 52.5, reps: 8, rir: 2 }, { type: 'E', w: 52.5, reps: 8, rir: 2 }]),
  ] });
  save(true);
  return { SQ, BP, DL };
}

// Marco de la captura: titular arriba y la pantalla del móvil debajo, con esquinas redondeadas.
const frame = (title, sub, png) => `<html><body style="margin:0;width:1080px;height:1920px;background:${BG};font-family:system-ui,Roboto,sans-serif;color:#e9eef3;overflow:hidden">
  <div style="padding:96px 80px 0;text-align:center">
    <div style="font-size:68px;font-weight:800;line-height:1.1;letter-spacing:-1px">${title}</div>
    <div style="font-size:40px;color:#9aa6b2;margin-top:24px;line-height:1.3">${sub}</div>
  </div>
  <img src="data:image/png;base64,${png.toString('base64')}" style="display:block;width:760px;margin:64px auto 0;border-radius:48px;border:10px solid #2a3139;box-shadow:0 0 0 2px ${ACCENT}33">
</body></html>`;

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const server = await serve(); const URL = `http://localhost:${server.address().port}/`;
  const b = await chromium.launch({ args: ['--lang=es-ES'] });
  // Icono y gráfico de funciones
  const pg = await b.newPage({ viewport: { width: 512, height: 512 } });
  await pg.setContent(`<body style="margin:0">${ICON.replace('<svg ', '<svg width="512" height="512" ')}</body>`);
  await pg.screenshot({ path: path.join(OUT, 'icono-512.png') });
  await pg.setViewportSize({ width: 1024, height: 500 });
  await pg.setContent(`<body style="margin:0;width:1024px;height:500px;background:${BG};font-family:system-ui,Roboto,sans-serif;color:#e9eef3;display:flex;align-items:center;gap:56px;padding:0 72px;box-sizing:border-box;overflow:hidden">
    <div style="flex:none;width:300px;height:300px">${svg(art(1.15), null).replace('<svg ', '<svg width="300" height="300" ')}</div>
    <div><div style="font-size:84px;font-weight:800;letter-spacing:-2px;line-height:1">Tarima</div>
      <div style="font-size:40px;color:${ACCENT};font-weight:600;margin-top:10px">diario de fuerza</div>
      <div style="font-size:28px;color:#9aa6b2;margin-top:28px;line-height:1.35">Series, RIR y récords.<br>Sin anuncios, sin cuentas, sin nube.</div></div></body>`);
  await pg.screenshot({ path: path.join(OUT, 'grafico-funciones.png') });
  // Capturas: la app en un móvil de 360 × 640 a 3x = 1080 × 1920
  const ctx = await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'es-ES', colorScheme: 'dark' });
  await ctx.clock.install({ time: new Date(NOW) }); await ctx.clock.resume();
  await ctx.addInitScript(() => { for (const [k, v] of [['diario-entreno.bienvenida', '1'], ['diario-entreno.aviso-prueba', '1'], ['diario-entreno.recorrido', '{"app":1,"sesion":1,"series":1}']]) localStorage.setItem(k, v); });
  const p = await ctx.newPage();
  const ready = () => p.waitForFunction(() => window.__appReady === true, null, { timeout: 15000 });
  await p.goto(URL); await ready();
  const ids = await p.evaluate(seed);
  await p.reload(); await ready();
  const shots = [];
  const shot = async (hash, prep) => {
    await p.goto(URL + hash); await ready(); await p.waitForTimeout(300);
    if (prep) await prep(); await p.waitForTimeout(300);
    const buf = await p.screenshot(); shots.push(buf); return buf;
  };
  const raw = process.argv.includes('--raw');
  // Lleva un elemento (por su texto) a la parte de arriba de la pantalla, bajo la barra del usuario.
  const top = (sel) => async () => { await p.evaluate((sl) => { const el = [...document.querySelectorAll(sl[0])].find((e) => e.textContent.includes(sl[1])); if (el) scrollTo(0, el.getBoundingClientRect().top + scrollY - 52); }, sel); };
  const S = [
    ['#/session/hoy', top(['.card', 'Sentadilla trasera']), 'Apunta cada serie en segundos', 'Peso, repeticiones y RIR. Sugerencias a partir de tus sesiones.'],
    [`#/exercise/${ids.SQ}`, top(['h2', 'Evolución']), 'Mira cómo progresas', 'Evolución, récords y 1RM estimado de cada ejercicio.'],
    [`#/exercise/${ids.SQ}`, top(['h2', 'Tabla de cargas']), 'Cargas a tu medida', 'Tabla por % del 1RM y RIR, ajustada con tus pruebas reales.'],
    ['#/exercises', async () => { await p.click('text=Últimos 7 días').catch(() => {}); await p.waitForTimeout(200); await top(['h2', 'Series efectivas'])(); }, 'Volumen por músculo', 'Series efectivas de cada microciclo, con referencias.'],
    ['#/records', null, 'Tus récords, siempre a mano', 'Mejores marcas y máximos por repeticiones.'],
    ['#/sessions', null, 'Tu semana de un vistazo', 'Sin anuncios, sin cuentas y sin nube: tus datos, en tu móvil.'],
  ];
  for (const [i, [hash, prep, title, sub]] of S.entries()) {
    const buf = await shot(hash, prep);
    if (i === 0) await p.evaluate(() => { sessionById('hoy').endedAt = Date.now(); save(true); });
    if (raw) { fs.writeFileSync(path.join(OUT, `raw-${i + 1}.png`), buf); continue; }
    const f = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    await f.setContent(frame(title, sub, buf)); await f.waitForTimeout(100);
    await f.screenshot({ path: path.join(OUT, `captura-${i + 1}.png`) }); await f.close();
  }
  await b.close(); server.close();
  console.log('Gráficos de Google Play generados en', path.relative(ROOT, OUT));
}
if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
