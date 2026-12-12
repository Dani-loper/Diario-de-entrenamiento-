'use strict';
/* Pantalla encendida mientras entrenas (Ajustes › Descansos; activado por defecto).
 * Solo mientras hay una sesión en curso (empezada, sin terminar y con actividad en las últimas 3 horas) y la app
 * está a la vista. Al terminar la sesión, o al salir de la app, la pantalla vuelve a apagarse como siempre.
 * - App Android: plugin nativo «KeepAwake» (FLAG_KEEP_SCREEN_ON en MainActivity), fiable en todos los móviles.
 * - Navegador: API Screen Wake Lock (Chrome y Safari recientes). Se suelta sola al ocultar la página y se vuelve
 *   a pedir al volver. Si el navegador no la tiene, no hace nada. */

const AWAKE_IDLE_MS = 3 * 3600e3;
const awakeSetting = () => (db.settings.awake || 'on') === 'on';
const sessionInProgress = (now = Date.now()) => db.sessions.some((s) => !s.endedAt && s.startedAt > 1e12
  && now - Math.max(s.startedAt, ...s.exercises.flatMap((e) => e.sets.map((x) => x.doneAt || 0))) < AWAKE_IDLE_MS);
const awakeWanted = () => awakeSetting() && document.visibilityState === 'visible' && sessionInProgress();
let awakeOn = false, wakeLock = null;

async function syncAwake() {
  const want = awakeWanted(), P = nativePlugin('KeepAwake');
  if (P) {
    if (want === awakeOn) return;
    awakeOn = want;
    try { await P.set({ on: want }); } catch (e) { awakeOn = false; }
    return;
  }
  if (want && !wakeLock && navigator.wakeLock) {
    awakeOn = true;
    try {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } catch (e) { wakeLock = null; awakeOn = false; }
  } else if (!want && awakeOn) {
    awakeOn = false;
    try { await wakeLock?.release(); } catch (e) { /* ya estaba suelto */ }
    wakeLock = null;
  }
}

function awakeSettingsHTML() {
  const web = !IS_NATIVE && !('wakeLock' in navigator);
  return `<div style="height:10px"></div>
      <label>Pantalla durante la sesión</label>
      <select data-setting-str="awake">${[['on', 'Mantenerla encendida mientras entreno'], ['off', 'Que se apague como siempre']].map(([v, l]) => `<option value="${v}" ${(db.settings.awake || 'on') === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <div class="muted small" style="margin-top:6px">Solo con una sesión en curso y la app abierta; al terminarla vuelve a apagarse sola. Gasta algo más de batería.${web ? ' <b>Este navegador no lo permite.</b>' : ''}</div>`;
}

// Se revisa tras cada toque (empezar o terminar sesión, cambiar el ajuste), al volver a la app y cada minuto.
document.addEventListener('click', () => setTimeout(syncAwake, 0));
document.addEventListener('change', () => setTimeout(syncAwake, 0));
document.addEventListener('visibilitychange', syncAwake);
window.addEventListener('hashchange', syncAwake);
setInterval(syncAwake, 60e3);
syncAwake();

Object.assign(window, { syncAwake, awakeSettingsHTML, awakeState: () => ({ on: awakeOn, lock: !!wakeLock }) });
