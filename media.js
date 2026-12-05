'use strict';
/* Vídeos de series (IndexedDB), compartir series con los datos superpuestos y tutoriales de YouTube.
 * Los vídeos se guardan en el almacenamiento interno de la app, no en la galería: una app web no puede
 * escribir en Fotos. «Guardar en el móvil» los exporta con el menú de compartir o una descarga. */

/* ---------- IndexedDB ---------- */
const VDB_NAME = 'diario-entreno-videos';
let vdbPromise = null;
function vdb() {
  if (!vdbPromise) {
    vdbPromise = new Promise((resolve, reject) => {
      const r = indexedDB.open(VDB_NAME, 1);
      r.onupgradeneeded = () => { const st = r.result.createObjectStore('videos', { keyPath: 'id' }); st.createIndex('user', 'user'); };
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => { vdbPromise = null; reject(r.error); };
    });
  }
  return vdbPromise;
}
async function vtx(mode, fn) {
  const d = await vdb();
  return new Promise((resolve, reject) => {
    const tx = d.transaction('videos', mode);
    const res = fn(tx.objectStore('videos'));
    tx.oncomplete = () => resolve(res && 'result' in res ? res.result : undefined);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('Operación cancelada'));
  });
}
const videoPut = (rec) => vtx('readwrite', (st) => st.put(rec));
const videoGet = (id) => vtx('readonly', (st) => st.get(id));
const videoDelete = (id) => id ? vtx('readwrite', (st) => st.delete(id)).catch(() => {}) : Promise.resolve();
const videoMeta = () => vtx('readonly', (st) => st.getAll()).then((all) => all.map(({ id, user, size }) => ({ id, user, size })));
async function videoDeleteByUser(user) {
  const all = await videoMeta().catch(() => []);
  await Promise.all(all.filter((v) => v.user === user).map((v) => videoDelete(v.id)));
}
const setsWithVideo = (sess) => sess.exercises.flatMap((e) => e.sets.filter((x) => x.videoId).map((x) => x.videoId));
const deleteVideos = (ids) => Promise.all(ids.map(videoDelete));
// Borra vídeos que ya no están referenciados por ninguna serie de ningún usuario.
async function videoGc() {
  const all = await videoMeta().catch(() => []);
  const refs = new Set();
  for (const u of profiles.users) {
    const d = u.id === profiles.active ? db : readUserData(u.id);
    if (d) for (const s of d.sessions) setsWithVideo(s).forEach((id) => refs.add(id));
  }
  await Promise.all(all.filter((v) => !refs.has(v.id)).map((v) => videoDelete(v.id)));
}

/* ---------- Datos de una serie para mostrar o compartir ---------- */
function setInfo(sess, i, j) {
  const ex = sess.exercises[i], set = ex.sets[j], def = exById(ex.exerciseId) || { name: 'Ejercicio', mode: 'wr' };
  let main;
  if (def.mode === 'dist') main = `${fmt(set.dist, 0)} m${set.time ? ` en ${fmtSec(set.time)}` : ''}`;
  else if (def.mode === 'time') main = `${set.w ? fmt(set.w) + ' kg · ' : ''}${fmtSec(set.time || 0)}`;
  else if (def.mode === 'bw') main = `${set.w ? '+' + fmt(set.w) + ' kg' : 'Peso corporal'} × ${set.reps ?? '–'}`;
  else main = `${fmt(set.w)} kg × ${set.reps ?? '–'}`;
  const effort = [set.rpe ? `RPE ${fmt(set.rpe)}` : '', set.rir != null ? `RIR ${set.rir >= 6 ? '6+' : fmt(set.rir)}` : ''].filter(Boolean).join(' · ');
  const p = def.mode === 'wr' ? pct1rm(set, def.id) : null, e1 = def.mode === 'wr' ? e1rm(set, def.id) : null;
  const calc = [p ? `≈${Math.round(p)}% 1RM` : '', e1 ? `1RM est. ${fmt(e1, 0)} kg` : ''].filter(Boolean).join(' · ');
  const label = set.type === 'E' ? `Serie ${j + 1}` : `Serie ${j + 1} · ${SET_TYPES[set.type]}`;
  return { def, set, title: def.name, main, effort, calc, label, date: fmtDate(sess.date) };
}
const setText = (inf) => [inf.title, inf.main, inf.effort, inf.calc, `${inf.label} · ${inf.date}`].filter(Boolean).join('\n');

/* ---------- Dibujo de la información sobre imagen o vídeo ---------- */
function drawOverlay(ctx, W, H, inf) {
  const s = Math.min(W, H) / 1080; // escala relativa a 1080 px
  const pad = 56 * s;
  const lines = [
    [inf.title, `700 ${56 * s}px system-ui, -apple-system, Roboto, sans-serif`, '#ffffff'],
    [inf.main, `800 ${96 * s}px system-ui, -apple-system, Roboto, sans-serif`, '#4fd1a5'],
    [inf.effort, `600 ${42 * s}px system-ui, -apple-system, Roboto, sans-serif`, '#ffffff'],
    [inf.calc, `500 ${36 * s}px system-ui, -apple-system, Roboto, sans-serif`, 'rgba(255,255,255,.85)'],
    [`${inf.label} · ${inf.date}`, `500 ${32 * s}px system-ui, -apple-system, Roboto, sans-serif`, 'rgba(255,255,255,.7)'],
  ].filter(([t]) => t);
  const lh = (f) => parseFloat(f.split(' ')[1]) * 1.25;
  const blockH = lines.reduce((a, [, f]) => a + lh(f), 0) + pad * 1.6;
  const g = ctx.createLinearGradient(0, H - blockH - 80 * s, 0, H);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.35, 'rgba(0,0,0,.62)'); g.addColorStop(1, 'rgba(0,0,0,.85)');
  ctx.fillStyle = g; ctx.fillRect(0, H - blockH - 80 * s, W, blockH + 80 * s);
  let y = H - blockH + pad * 0.6;
  ctx.textBaseline = 'top';
  for (const [t, f, c] of lines) {
    ctx.font = f; ctx.fillStyle = c;
    let txt = t;
    while (ctx.measureText(txt).width > W - 2 * pad && txt.length > 4) txt = txt.slice(0, -2) + '…';
    ctx.fillText(txt, pad, y); y += lh(f);
  }
  ctx.font = `600 ${26 * s}px system-ui, -apple-system, Roboto, sans-serif`;
  ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.textAlign = 'right';
  ctx.fillText('Diario de entrenamiento', W - pad, pad * 0.6);
  ctx.textAlign = 'left';
}
const canvasBlob = (cv, type = 'image/png', q) => new Promise((res, rej) => cv.toBlob((b) => b ? res(b) : rej(new Error('No se pudo generar la imagen')), type, q));

async function videoFrame(blob, at = 0.35) {
  const url = URL.createObjectURL(blob);
  try {
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
    await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = () => rej(new Error('Vídeo no compatible')); });
    if (Number.isFinite(v.duration) && v.duration > 0) { v.currentTime = v.duration * at; await new Promise((res) => { v.onseeked = res; setTimeout(res, 1500); }); }
    return v; // el llamador dibuja el fotograma; la URL se libera abajo cuando ya no hace falta
  } finally { setTimeout(() => URL.revokeObjectURL(url), 5000); }
}

async function makeSetImage(inf, videoBlob) {
  const W = 1080, H = 1350;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#16302a'); bg.addColorStop(1, '#0d1116');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  if (videoBlob) {
    try {
      const v = await videoFrame(videoBlob);
      const r = Math.max(W / v.videoWidth, H / v.videoHeight);
      const w = v.videoWidth * r, h = v.videoHeight * r;
      ctx.drawImage(v, (W - w) / 2, (H - h) / 2, w, h);
    } catch (e) { /* sin fotograma: queda el fondo */ }
  }
  drawOverlay(ctx, W, H, inf);
  return canvasBlob(cv, 'image/jpeg', 0.9);
}

/* Vídeo con los datos encima. Antes se grababa «en directo» (reproducir + dibujar + MediaRecorder): en el móvil se
 * saltaba o repetía fotogramas cuando no daba abasto (vídeo a tirones o congelado) y producía WebM o MP4 fragmentado
 * sin índice, que WhatsApp rechaza. Ahora se usa Mediabunny (vendor/, licencia MPL-2.0) con WebCodecs: se decodifica
 * cada fotograma con su marca de tiempo, se dibujan los datos encima y se codifica en H.264 + AAC en un MP4 normal con
 * el índice al principio («fast start»), el formato que esperan WhatsApp y las galerías. No depende de la velocidad
 * del móvil: si va lento, tarda más, pero el vídeo sale fluido. La librería se carga solo al usarla. */
const MEDIABUNNY = './vendor/mediabunny-1.65.2.min.js';
const OVERLAY_MAX = 1280; // lado mayor del vídeo generado (WhatsApp lo reduce igualmente)
let mbPromise = null;
const loadMediabunny = () => (mbPromise = mbPromise || import(MEDIABUNNY).catch((e) => { mbPromise = null; throw e; }));
// ¿Puede este dispositivo generar el vídeo? (WebCodecs + codificador H.264). Se comprueba al abrir «Compartir serie».
async function canMakeOverlayVideo() {
  if (!window.VideoEncoder || !window.VideoDecoder) return false;
  try { const MB = await loadMediabunny(); return await MB.canEncodeVideo('avc', { width: 720, height: 1280 }); } catch (e) { return false; }
}
async function makeOverlayVideo(videoBlob, inf, onProgress, cancel) {
  const MB = await loadMediabunny();
  const input = new MB.Input({ source: new MB.BlobSource(videoBlob), formats: MB.ALL_FORMATS });
  const vt = await input.getPrimaryVideoTrack();
  if (!vt) throw new Error('El archivo no tiene imagen de vídeo.');
  const dw = await vt.getDisplayWidth(), dh = await vt.getDisplayHeight(), k = Math.min(1, OVERLAY_MAX / Math.max(dw, dh));
  const W = Math.round(dw * k / 2) * 2, H = Math.round(dh * k / 2) * 2; // H.264 necesita medidas pares
  if (!(await MB.canEncodeVideo('avc', { width: W, height: H }))) throw new Error('Este móvil no puede crear vídeos MP4 (H.264). Usa «Vídeo original + imagen».');
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const output = new MB.Output({ format: new MB.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new MB.BufferTarget() });
  const conv = await MB.Conversion.init({
    input, output,
    video: {
      codec: 'avc', quality: MB.QUALITY_HIGH, forceTranscode: true, processedWidth: W, processedHeight: H,
      // Cada fotograma: la imagen (ya girada según el móvil) y los datos encima.
      process: (sample) => { sample.draw(ctx, 0, 0, W, H); drawOverlay(ctx, W, H, inf); return cv; },
    },
    // Sonido: se copia tal cual si ya es AAC (lo normal en vídeos del móvil); si no, se convierte a AAC si se puede.
    audio: { codec: 'aac' },
  });
  if (!conv.isValid) throw new Error('No se puede convertir este vídeo (' + conv.discardedTracks.map((t) => t.reason).join(', ') + ').');
  const noAudio = conv.discardedTracks.some((t) => t.track.isAudioTrack?.() ?? t.track.type === 'audio');
  conv.onProgress = (f) => onProgress(f);
  const watch = setInterval(() => { if (cancel.cancelled) conv.cancel(); }, 200);
  try { await conv.execute(); } catch (e) {
    if (cancel.cancelled || e?.name === 'ConversionCanceledError') throw Object.assign(new Error('Cancelado'), { name: 'AbortError' });
    throw e;
  } finally { clearInterval(watch); }
  const out = new Blob([output.target.buffer], { type: 'video/mp4' });
  out.noAudio = noAudio;
  return out;
}

/* ---------- Menú de la serie ---------- */
function setMenuHTML(sess, i, j) {
  const inf = setInfo(sess, i, j), set = inf.set;
  return `<div class="row"><h3 class="spacer">${esc(inf.label)} · ${esc(inf.title)}</h3><button class="ghost" data-action="close-modal" aria-label="Cerrar">✕</button></div>
    <div class="muted" style="margin:4px 0 10px">${esc([inf.main, inf.effort, inf.calc].filter(Boolean).join(' · '))}</div>
    ${set.videoId ? `<div id="vid-slot" class="vid-slot"><div class="muted small">Cargando vídeo…</div></div>` : ''}
    <div style="display:grid;gap:8px">
      ${set.videoId
        ? `<button data-action="video-save" data-i="${i}" data-j="${j}">${ic('save')} Guardar en el móvil</button>
           <div class="grid2"><button data-action="video-pick" data-src="cam" data-i="${i}" data-j="${j}">${ic('video')} Grabar otro</button><button data-action="video-pick" data-src="gal" data-i="${i}" data-j="${j}">${ic('image')} Elegir otro</button></div>
           <button class="danger" data-action="video-del" data-i="${i}" data-j="${j}">${ic('trash')} Borrar vídeo</button>`
        : `<div class="grid2"><button data-action="video-pick" data-src="cam" data-i="${i}" data-j="${j}">${ic('video')} Grabar vídeo</button><button data-action="video-pick" data-src="gal" data-i="${i}" data-j="${j}">${ic('image')} De la galería</button></div>`}
      ${pctBoxHTML(sess, i, j)}
      <button class="primary" data-action="share-set" data-i="${i}" data-j="${j}">${ic('share')} Compartir serie</button>
      <button class="danger" data-action="del-set" data-i="${i}" data-j="${j}">Borrar serie</button>
    </div>
    <div class="muted small" style="margin-top:10px">Los vídeos se guardan dentro de la app en este dispositivo y no se incluyen en la copia de seguridad. Usa «Guardar en el móvil» para conservarlos en Fotos o Archivos.</div>`;
}
/* Elegir la serie (modo avanzado, serie sin hacer de un ejercicio con peso). Dos formas:
 * - «Repeticiones y RIR»: «quiero 5 a RIR 2» → peso, con la tabla del ejercicio (personal si tiene pruebas de RM).
 * - «% del 1RM»: «80 % a RIR 2» → peso y repeticiones que corresponden.
 * El peso sale del 1RM de referencia y se redondea a los discos. Se aplica como objetivo de la serie (igual que una
 * tabla): cuenta cuando se marca con ✓. */
function pickPlan(exId, o) {
  const ref = refOneRM(exId); if (!ref) return { ref };
  if (o.mode === 'reps') {
    if (!(o.reps >= 1)) return { ref };
    const pct = pctAt(o.reps + o.rir, exId);
    return { ref, pct, w: roundStep(ref.v * pct / 100), reps: o.reps, ok: !!pct };
  }
  if (!(o.pct > 0)) return { ref };
  const reps = repsForPct(o.pct, o.rir, exId);
  return { ref, pct: o.pct, w: roundStep(ref.v * o.pct / 100), reps, ok: reps >= 1 && reps <= 12 };
}
const pickOpts = () => ({ mode: ui.pickMode || 'reps', reps: +($('#pick-reps')?.value || 0), pct: num($('#pct-in')?.value), rir: +($('#pct-rir')?.value || 0) });
function pickOutHTML(exId, o) {
  const P = pickPlan(exId, o), tabla = rmCurve(exId) ? 'tu tabla personal' : 'la tabla general';
  if (!P.ref) return '<span class="mismatch">Sin 1RM de referencia: registra alguna serie de este ejercicio o fíjalo en su ficha.</span>';
  const de = `${fmt(P.ref.v)} kg ${P.ref.tested ? '(probado)' : P.ref.manual ? '(fijado)' : '(estimado)'}`;
  if (!P.w) return `<span class="muted">${o.mode === 'reps' ? 'Elige las repeticiones' : `Escribe el % (p. ej. 80) sobre ${de}`}.</span>`;
  if (!P.ok) return `<span class="mismatch">${fmt(o.pct)} % a RIR ${o.rir} no encaja (serían ${P.reps} repeticiones): baja el % o el RIR.</span>`;
  return o.mode === 'reps'
    ? `${P.reps} reps a RIR ${o.rir} = ${fmt(P.pct, 1)} % de ${de} → <b>${fmt(P.w)} kg</b> <span class="muted">· ${tabla}</span>`
    : `${fmt(o.pct)} % de ${de} = <b>${fmt(P.w)} kg</b> · ≈ <b>${P.reps} reps</b> a RIR ${o.rir} <span class="muted">· ${tabla}</span>`;
}
function pctBoxHTML(sess, i, j) {
  const ex = sess.exercises[i], set = ex.sets[j], def = exById(ex.exerciseId);
  if (isSimple() || !def || def.mode !== 'wr' || set.done || set.type === 'C' || !window.refOneRM) return '';
  const mode = ui.pickMode || 'reps', last = ui.pctLast || {};
  const rir = set.target?.rir ?? last.rir ?? 2, reps = set.target ? +set.target.reps || last.reps || 5 : last.reps || 5, pct = set.target?.pct ?? last.pct ?? '';
  return `<details class="pct-box" ${set.target ? 'open' : ''}><summary><b>Elegir la serie</b> ${info('rm_tests')}</summary>
      <div class="seg small-seg" style="margin:8px 0">${[['reps', 'Repeticiones y RIR'], ['pct', '% del 1RM']].map(([k, l]) => `<button class="${mode === k ? 'on' : ''}" data-action="pick-mode" data-m="${k}" data-i="${i}" data-j="${j}">${l}</button>`).join('')}</div>
      <div class="grid2" data-ex-id="${def.id}" id="pick-fields">
        ${mode === 'reps'
          ? `<div><label>Repeticiones</label><select id="pick-reps">${Array.from({ length: 12 }, (_, k) => `<option value="${k + 1}" ${k + 1 === reps ? 'selected' : ''}>${k + 1}</option>`).join('')}</select></div>`
          : `<div><label>% del 1RM</label><input id="pct-in" type="text" inputmode="decimal" autocomplete="off" value="${pct === '' ? '' : decIn(pct)}" placeholder="p. ej. 80"></div>`}
        <div><label>RIR</label><select id="pct-rir">${[0, 1, 2, 3, 4].map((r) => `<option value="${r}" ${+rir === r ? 'selected' : ''}>${r} (RPE ${10 - r})</option>`).join('')}</select></div>
      </div>
      <div id="pct-out" class="small" style="margin:8px 0">${pickOutHTML(def.id, { mode, reps, pct: num(pct), rir: +rir })}</div>
      <div class="grid2"><button data-action="pct-apply" data-i="${i}" data-j="${j}">Aplicar a esta serie</button><button data-action="pct-apply" data-i="${i}" data-j="${j}" data-all="1">A esta y las siguientes</button></div>
    </details>`;
}
const refreshPick = () => { const f = $('#pick-fields'), out = $('#pct-out'); if (f && out) out.innerHTML = pickOutHTML(f.dataset.exId, pickOpts()); };
document.addEventListener('input', (e) => { if (['pct-in', 'pct-rir', 'pick-reps'].includes(e.target.id)) refreshPick(); });
document.addEventListener('change', (e) => { if (['pct-rir', 'pick-reps'].includes(e.target.id)) refreshPick(); });
Object.assign(actions, {
  'pick-mode': (el) => { ui.pickMode = el.dataset.m; const s = currentSession(); openModal(setMenuHTML(s, +el.dataset.i, +el.dataset.j)); const d = $('.pct-box'); if (d) d.open = true; },
  'pct-apply': (el) => {
    const s = currentSession(), i = +el.dataset.i, j = +el.dataset.j, ex = s.exercises[i], def = exById(ex.exerciseId);
    const o = pickOpts(), P = pickPlan(def.id, o);
    if (!P.w || !P.ok) return toast(!P.ref ? 'Sin 1RM de referencia' : 'Revisa la serie');
    ui.pctLast = { pct: o.mode === 'pct' ? o.pct : ui.pctLast?.pct, reps: P.reps, rir: o.rir };
    // Esta serie y, si se pide, las siguientes sin hacer (sin calentamientos).
    const targets = ex.sets.map((x, k) => ({ x, k })).filter(({ x, k }) => (k === j || (el.dataset.all && k > j)) && !x.done && x.type !== 'C');
    for (const { x } of targets) {
      Object.assign(x, { w: P.w, reps: P.reps, rir: o.rir, target: { reps: String(P.reps), rir: o.rir, pct: Math.round(P.pct * 10) / 10, auto: o.mode === 'reps' } });
      if (intensityOf(def) !== 'rir') x.rpe = 10 - o.rir;
    }
    save(); closeModal(); rerender();
    toast(`${fmt(P.w)} kg × ${P.reps} @ RIR ${o.rir} (${fmt(P.pct, 1)} %)${targets.length > 1 ? ` · ${targets.length} series` : ''}`);
  },
});
async function openSetMenu(i, j) {
  const sess = currentSession(); if (!sess) return;
  openModal(setMenuHTML(sess, i, j));
  const set = sess.exercises[i].sets[j];
  if (!set.videoId) return;
  try {
    const rec = await videoGet(set.videoId);
    const slot = $('#vid-slot'); if (!slot) return;
    if (!rec) { slot.innerHTML = '<div class="mismatch">El vídeo ya no está en este dispositivo (el navegador pudo borrarlo).</div>'; return; }
    const url = URL.createObjectURL(rec.blob); ui.modalUrls = [...(ui.modalUrls || []), url];
    slot.innerHTML = `<video src="${url}" controls playsinline preload="metadata"></video><div class="muted small">${fmt(rec.size / 1048576, 1)} MB</div>`;
  } catch (e) { const slot = $('#vid-slot'); if (slot) slot.innerHTML = `<div class="mismatch">No se pudo leer el vídeo: ${esc(e.message)}</div>`; }
}
modal.addEventListener('close', () => { (ui.modalUrls || []).forEach((u) => URL.revokeObjectURL(u)); ui.modalUrls = []; });

async function storeSetVideo(sessId, i, j, file) {
  const sess = sessionById(sessId); if (!sess) return;
  const set = sess.exercises[i]?.sets[j]; if (!set) return;
  if (!file.type.startsWith('video/')) return alert('El archivo no es un vídeo.');
  try {
    const est = navigator.storage?.estimate ? await navigator.storage.estimate() : null;
    if (est && est.quota && file.size > est.quota - est.usage) return alert(`No hay espacio suficiente: el vídeo ocupa ${fmt(file.size / 1048576, 0)} MB y quedan ${fmt((est.quota - est.usage) / 1048576, 0)} MB.`);
  } catch (e) { /* sin estimación */ }
  if (file.size > 150 * 1048576 && !confirm(`El vídeo ocupa ${fmt(file.size / 1048576, 0)} MB. Los clips largos llenan rápido la memoria. ¿Guardarlo igualmente?`)) return;
  const id = uid();
  try {
    await videoPut({ id, user: profiles.active, blob: file, type: file.type, size: file.size, name: file.name, createdAt: Date.now() });
  } catch (e) { return alert('No se pudo guardar el vídeo: ' + e.message); }
  const old = set.videoId;
  set.videoId = id; save(true);
  if (old) videoDelete(old);
  rerender();
  if (currentSession()?.id === sessId) openSetMenu(i, j);
}

/* ---------- Tutoriales en YouTube ---------- */
const safeUrl = (u) => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : null; } catch (e) { return null; } };
function youtubeHTML(def) {
  const q = `${def.name} técnica tutorial`;
  const ref = def.refUrl && safeUrl(def.refUrl);
  return `<div class="row"><h3 class="spacer">Técnica · ${esc(def.name)}</h3><button class="ghost" data-action="close-modal" aria-label="Cerrar">✕</button></div>
    <div style="display:grid;gap:8px;margin-top:10px">
      ${ref ? `<a class="btn primary" href="${esc(ref)}" target="_blank" rel="noopener noreferrer">${ic('play')} Ver vídeo de referencia</a>` : ''}
      <a class="btn ${ref ? '' : 'primary'}" href="https://www.youtube.com/results?search_query=${encodeURIComponent(q)}" target="_blank" rel="noopener noreferrer">${ic('search')} Buscar «${esc(q)}» en YouTube</a>
    </div>
    <h3 class="sub">Vídeo de referencia para este ejercicio</h3>
    <div class="muted small" style="margin-bottom:6px">Pega el enlace del tutorial que quieras usar siempre (de YouTube o de cualquier web https). La calidad de los tutoriales varía mucho: elige uno de confianza.</div>
    <input id="yt-url" type="url" inputmode="url" placeholder="https://www.youtube.com/watch?v=…" value="${esc(def.refUrl || '')}">
    <div class="grid2" style="margin-top:8px">
      <button data-action="yt-save" data-id="${def.id}">Guardar enlace</button>
      ${def.refUrl ? `<button class="danger" data-action="yt-clear" data-id="${def.id}">Quitar</button>` : ''}
    </div>`;
}

/* ---------- Espacio usado (Ajustes) ---------- */
async function fillVideoStats() {
  const el = $('#video-stats'); if (!el) return;
  try {
    const all = await videoMeta();
    const mine = all.filter((v) => v.user === profiles.active);
    const mb = (b) => fmt(b / 1048576, b > 1048576 * 10 ? 0 : 1);
    const est = navigator.storage?.estimate ? await navigator.storage.estimate() : null;
    el.innerHTML = `<b>${mine.length}</b> vídeo${mine.length === 1 ? '' : 's'} de ${esc(activeUser().name)} · ${mb(mine.reduce((a, v) => a + v.size, 0))} MB
      ${all.length !== mine.length ? `<br>Todos los usuarios: ${all.length} vídeos · ${mb(all.reduce((a, v) => a + v.size, 0))} MB` : ''}
      ${est && est.quota ? `<br>Espacio de la app: ${mb(est.usage)} MB usados de ${mb(est.quota)} MB disponibles` : ''}`;
  } catch (e) { el.textContent = 'No se pudo leer el almacenamiento de vídeos.'; }
}
