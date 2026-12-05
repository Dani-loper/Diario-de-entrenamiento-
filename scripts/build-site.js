'use strict';
/* Genera el sitio público de Tarima en site/: solo las páginas legales y una portada, sin el código de la app.
 *   node scripts/build-site.js
 * GitHub Actions (.github/workflows/sitio.yml) lo publica en GitHub Pages de la organización tarima-app
 * (https://tarima-app.github.io/). El repositorio del código puede ser privado: aquí solo sale lo que debe ser público.
 * - index.html: portada (icono, qué es, enlace a Google Play cuando exista, contacto).
 * - privacidad.html: la política de privacidad (generada desde docs/privacidad.md por make-privacy-page.js).
 * Más adelante: borrado de cuenta y condiciones de uso, cuando haya cuentas. */
const fs = require('fs');
const path = require('path');
const { build: privacyPage } = require('./make-privacy-page.js');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'site');
const CONTACT = 'tarima.app@proton.me';
// Cuando la app esté publicada en producción, pon aquí su enlace de Google Play.
const PLAY_URL = '';

const page = (title, body) => `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="Tarima: diario de entrenamiento de fuerza. Sin anuncios, sin cuentas, sin nube.">
<link rel="icon" href="icons/icon.svg" type="image/svg+xml">
<style>
  :root { color-scheme: light dark; --bg: #fff; --fg: #1b1f24; --muted: #5b6670; --accent: #1f7a5c; --card: #f3f5f7; }
  @media (prefers-color-scheme: dark) { :root { --bg: #111418; --fg: #e9eef3; --muted: #9aa6b2; --accent: #4fd1a5; --card: #1b2026; } }
  body { margin: 0; background: var(--bg); color: var(--fg); font: 17px/1.6 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  main { max-width: 640px; margin: 0 auto; padding: 40px 16px 56px; }
  img.logo { width: 96px; height: 96px; border-radius: 22px; display: block; }
  h1 { font-size: 2rem; line-height: 1.15; margin: 20px 0 4px; }
  .tag { color: var(--accent); font-weight: 600; font-size: 1.15rem; margin: 0 0 20px; }
  ul { padding-left: 1.2em; } li { margin: 4px 0; }
  a { color: var(--accent); }
  .cta { display: inline-block; margin: 16px 0; padding: 12px 20px; border-radius: 12px; background: var(--accent); color: var(--bg); font-weight: 700; text-decoration: none; }
  .note { background: var(--card); border-radius: 12px; padding: 12px 16px; color: var(--muted); }
  footer { margin-top: 40px; color: var(--muted); font-size: .9rem; }
</style>
</head>
<body><main>
${body}
</main></body>
</html>
`;

function home() {
  return page('Tarima: diario de fuerza', `<img class="logo" src="icons/icon-192.png" alt="">
<h1>Tarima</h1>
<p class="tag">diario de fuerza</p>
<p>Un diario de entrenamiento para quien levanta pesas: apunta tus series con peso, repeticiones y RIR, mira cómo progresas y planifica tus bloques.</p>
<ul>
  <li>Peso sugerido para hoy, récords y 1RM estimado.</li>
  <li>Series efectivas por músculo y tablas de cargas a tu medida.</li>
  <li>Vídeo de tus series con los datos encima.</li>
  <li><b>Sin anuncios, sin cuentas y sin nube:</b> tus datos se quedan en tu móvil.</li>
</ul>
${PLAY_URL ? `<a class="cta" href="${PLAY_URL}">Descargar en Google Play</a>` : '<p class="note">Tarima está en fase de prueba para Android. Pronto en Google Play.</p>'}
<footer>
  <a href="privacidad.html">Política de privacidad</a> · Contacto: <a href="mailto:${CONTACT}">${CONTACT}</a>
</footer>`);
}

function build() {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(path.join(OUT, 'icons'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'index.html'), home());
  fs.writeFileSync(path.join(OUT, 'privacidad.html'), privacyPage());
  for (const f of ['icon.svg', 'icon-192.png']) fs.copyFileSync(path.join(ROOT, 'icons', f), path.join(OUT, 'icons', f));
  fs.writeFileSync(path.join(OUT, '.nojekyll'), ''); // GitHub Pages: servir tal cual
  return fs.readdirSync(OUT);
}

if (require.main === module) console.log('site/ lista:', build().join(', '));
module.exports = { build, OUT };
