// Vídeo con los datos encima (Mediabunny + WebCodecs): MP4 H.264 con el índice al principio, sin perder ni repetir
// fotogramas y con la duración del original. También «Vídeo original + imagen» (dos archivos en un envío).
// Si el navegador de pruebas no puede codificar H.264, se comprueba que la app lo indica y ofrece la alternativa.
const { chromium, devices } = require('playwright');
const assert = (c, m) => { if (!c) { console.log('FAIL:', m); process.exitCode = 1; } else console.log('ok:', m); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['Pixel 7'] });
  await ctx.addInitScript(() => {
    window.__shared = null;
    navigator.canShare = () => true;
    navigator.share = async (d) => { window.__shared = { n: d.files.length, names: d.files.map((f) => f.name), types: d.files.map((f) => f.type), text: d.text }; };
  });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8123/');
  // Vídeo de origen: 2 s a 30 fps (60 fotogramas), con un número distinto en cada uno
  const made = await p.evaluate(async () => {
    const MB = await import('./vendor/mediabunny-1.65.2.min.js');
    const cv = document.createElement('canvas'); cv.width = 640; cv.height = 360; const c = cv.getContext('2d');
    const out = new MB.Output({ format: new MB.WebMOutputFormat(), target: new MB.BufferTarget() });
    const src = new MB.CanvasSource(cv, { codec: 'vp8', bitrate: MB.QUALITY_MEDIUM });
    out.addVideoTrack(src, { frameRate: 30 }); await out.start();
    for (let k = 0; k < 60; k++) { c.fillStyle = `hsl(${k * 6},70%,40%)`; c.fillRect(0, 0, 640, 360); c.fillStyle = '#fff'; c.font = '120px sans-serif'; c.fillText(String(k), 240, 230); await src.add(k / 30, 1 / 30); }
    await out.finalize();
    const blob = new Blob([out.target.buffer], { type: 'video/webm' });
    const id = 'vtest';
    await videoPut({ id, user: profiles.active, blob, type: 'video/webm', size: blob.size, name: 'prueba.webm', createdAt: Date.now() });
    const pb = db.exercises.find((e) => e.name === 'Press banca').id;
    db.sessions.push({ id: 'sv', createdAt: todayISO() + 'T10', date: todayISO(), startedAt: 1, endedAt: 2, title: 'Torso', factors: [], exercises: [{ id: 'e', exerciseId: pb, equipment: [], notes: '', sets: [{ type: 'E', w: 100, reps: 5, rir: 1, done: true, videoId: id }] }] });
    save(true);
    return { size: blob.size, avc: await MB.canEncodeVideo('avc', { width: 640, height: 360 }) };
  });
  assert(made.size > 1000, `vídeo de prueba creado (${made.size} bytes, H.264 disponible: ${made.avc})`);
  await p.goto('http://localhost:8123/#/session/sv'); await p.waitForSelector('[data-ex="0"]');
  await p.click('[data-action=set-menu][data-i="0"][data-j="0"]');
  await p.click('#modal [data-action=share-set]');
  await p.waitForSelector('#share-video-btn');
  assert(await p.isVisible('[data-action=share-both]'), 'compartir serie: «Vídeo con los datos encima» y «Vídeo original + imagen»');
  if (made.avc) {
    await p.click('#share-video-btn');
    await p.waitForSelector('#modal video.share-img', { timeout: 60000 });
    const r = await p.evaluate(async () => {
      const MB = await import('./vendor/mediabunny-1.65.2.min.js');
      const f = ui.shareFile, buf = new Uint8Array(await f.arrayBuffer());
      const find = (s) => { const t = new TextEncoder().encode(s); outer: for (let i = 0; i < Math.min(buf.length, 2e6); i++) { for (let k = 0; k < t.length; k++) if (buf[i + k] !== t[k]) continue outer; return i; } return -1; };
      const input = new MB.Input({ source: new MB.BlobSource(f), formats: MB.ALL_FORMATS });
      const vt = await input.getPrimaryVideoTrack();
      let n = 0, prev = -1, mono = true; for await (const pk of new MB.EncodedPacketSink(vt).packets()) { n++; if (pk.timestamp < prev) mono = false; prev = pk.timestamp; }
      return { type: f.type, name: f.name, codec: await vt.getCodec(), w: await vt.getDisplayWidth(), dur: await input.computeDuration(), n, moov: find('moov'), mdat: find('mdat'), ftyp: find('ftyp') };
    });
    assert(r.type === 'video/mp4' && r.name.endsWith('.mp4') && r.codec === 'avc', 'el resultado es MP4 con H.264: ' + JSON.stringify([r.type, r.name, r.codec]));
    assert(r.ftyp === 4 && r.moov > 0 && r.moov < r.mdat, 'índice (moov) al principio, antes de los datos: listo para WhatsApp');
    assert(r.n === 60 && Math.abs(r.dur - 2) < 0.1, `60 fotogramas y 2 s, como el original (sin saltos ni repeticiones): ${r.n} · ${r.dur.toFixed(2)} s`);
    // Vídeo vertical con la rotación en los metadatos (como los del móvil): el resultado sale en vertical
    const rot = await p.evaluate(async () => {
      const MB = await import('./vendor/mediabunny-1.65.2.min.js');
      const cv = document.createElement('canvas'); cv.width = 640; cv.height = 360; const c = cv.getContext('2d');
      const out = new MB.Output({ format: new MB.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new MB.BufferTarget() });
      const src = new MB.CanvasSource(cv, { codec: 'avc', bitrate: MB.QUALITY_MEDIUM });
      out.addVideoTrack(src, { frameRate: 30, rotation: 90 }); await out.start();
      for (let k = 0; k < 15; k++) { c.fillStyle = '#345'; c.fillRect(0, 0, 640, 360); await src.add(k / 30, 1 / 30); }
      await out.finalize();
      const res = await makeOverlayVideo(new Blob([out.target.buffer], { type: 'video/mp4' }), setInfo(currentSession(), 0, 0), () => {}, { cancelled: false });
      const vt = await new MB.Input({ source: new MB.BlobSource(res), formats: MB.ALL_FORMATS }).getPrimaryVideoTrack();
      return [await vt.getDisplayWidth(), await vt.getDisplayHeight()];
    });
    assert(rot[0] === 360 && rot[1] === 640, 'vídeo grabado en vertical (rotación en los metadatos): el resultado sale en vertical ' + rot.join('×'));
  } else {
    const note = await p.textContent('#share-video-note');
    assert(await p.isDisabled('#share-video-btn') && note.includes('Vídeo original + imagen'), 'sin H.264 en este navegador: el botón se desactiva y se indica la alternativa');
  }
  // Vídeo original + imagen
  await p.evaluate(() => closeModal());
  await p.waitForSelector('[data-ex="0"]');
  await p.click('[data-action=set-menu][data-i="0"][data-j="0"]');
  await p.click('#modal [data-action=share-set]');
  await p.click('[data-action=share-both]');
  await p.waitForFunction(() => window.__shared, null, { timeout: 30000 });
  const sh = await p.evaluate(() => window.__shared);
  assert(sh.n === 2 && sh.types.join() === 'video/webm,image/jpeg' && sh.names[0].endsWith('.webm') && sh.text.includes('100 kg'), '«Vídeo original + imagen»: un envío con el vídeo tal cual, la imagen y el texto: ' + JSON.stringify(sh));
  assert(!errs.length, 'sin errores: ' + errs.join(' | '));
  await b.close();
})();
