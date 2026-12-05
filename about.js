'use strict';
/* Fase de prueba, fundadores y comentarios.
 * - Aviso único: Tarima está en fase de prueba, hoy todo es gratis y más adelante habrá funciones de pago; lo básico será
 *   siempre gratis y quienes la usen ahora serán «fundadores». A quien instala por primera vez se le muestra dentro de la
 *   bienvenida (profile.js); a quien ya usaba la app, en una ventana una sola vez.
 * - Marca de fundador: fecha guardada con los perfiles (profiles.founderSince), así que viaja en las copias de seguridad y
 *   en «Guardar copia en el móvil». Cuando llegue el plan Pro, quien la tenga antes de su lanzamiento lo tendrá gratis.
 * - Ajustes › Acerca de: tarjeta «Fase de prueba» con la marca y «Enviar comentarios» (correo con la versión, sin datos). */

const CONTACT_EMAIL = 'tarima.app@proton.me';
const BETA_KEY = 'diario-entreno.aviso-prueba';
const BETA_TEXT = `<b>Tarima está en fase de prueba.</b> Hoy todo es gratis. Más adelante algunas funciones avanzadas serán de pago;
  el registro de entrenamientos, el modo sencillo, tu historial y exportar tus datos serán <b>siempre gratis</b>.
  Quienes la usáis ahora sois <b>fundadores</b>: si conserváis la marca de fundador cuando salga el plan Pro, tendréis sus
  funciones sin coste. La marca se guarda en este móvil y viaja en las copias de seguridad.`;
const betaSeen = () => { try { return !!localStorage.getItem(BETA_KEY); } catch (e) { return true; } };
const betaDone = () => { try { localStorage.setItem(BETA_KEY, '1'); } catch (e) { /* nada */ } };

// Todas las instalaciones de la fase de prueba son fundadoras: se anota la fecha la primera vez.
function markFounder() {
  if (profiles.founderSince) return;
  const first = db.sessions.reduce((a, s) => (s.date < a ? s.date : a), todayISO());
  profiles.founderSince = first; saveProfiles();
}

function betaNoticeHTML() {
  return `<div class="row"><h3 class="spacer">Fase de prueba</h3><button class="ghost" data-action="close-modal" aria-label="Cerrar">✕</button></div>
    <p class="small" style="line-height:1.5">${BETA_TEXT}</p>
    <p class="muted small">Tus comentarios ayudan mucho: Ajustes › Acerca de › <b>Enviar comentarios</b>.</p>
    <button class="primary block" data-action="close-modal">Entendido</button>`;
}
// Quien ya usaba la app (la bienvenida ya estaba vista): la ventana se muestra una sola vez.
function maybeBetaNotice() {
  if (betaSeen()) return;
  let welcomeSeen = false; try { welcomeSeen = !!localStorage.getItem('diario-entreno.bienvenida'); } catch (e) { return; }
  if (!welcomeSeen || (typeof modal !== 'undefined' && modal.open)) return; // la bienvenida ya lo incluye
  betaDone(); openModal(betaNoticeHTML());
}

function feedbackHref() {
  const version = IS_NATIVE ? `app Android ${typeof installed !== 'undefined' && installed?.version ? installed.version + (installed.canal ? ` (${installed.canal})` : '') : ''}` : 'web';
  const body = `\n\n\n—\nVersión: ${version}\nDispositivo: ${navigator.userAgent}`;
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Comentarios sobre Tarima')}&body=${encodeURIComponent(body)}`;
}
function aboutSettingsHTML() {
  const f = profiles.founderSince;
  return `<h2>Fase de prueba</h2><div class="card about-card">
    <div class="small" style="line-height:1.5">${BETA_TEXT}</div>
    ${f ? `<div class="founder">★ Fundador desde el ${fmtLong(f)}</div>` : ''}
    <a class="btn block" style="margin-top:10px" href="${feedbackHref()}">${ic('note')} Enviar comentarios</a>
    <div class="muted small" style="margin-top:6px">Se abre tu correo con la dirección <b>${CONTACT_EMAIL}</b>. Cuenta qué echas en falta o qué no funciona; si es un fallo, añade el informe de error.</div>
  </div>`;
}

Object.assign(window, { aboutSettingsHTML, maybeBetaNotice, betaDone, BETA_TEXT, CONTACT_EMAIL });
markFounder();
maybeBetaNotice(); // antes que el recorrido: este espera a que se cierre la ventana
