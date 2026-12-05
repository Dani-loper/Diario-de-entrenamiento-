'use strict';
/* Genera privacidad.html (la política de privacidad pública, con dirección web para Google Play) a partir de
 * docs/privacidad.md, que sigue siendo el texto de referencia:
 *   node scripts/make-privacy-page.js
 * Solo entiende lo que usa ese documento: títulos #/##, párrafos, listas con «-», **negrita**, *cursiva* y `código`.
 * La prueba 50 comprueba que la página está al día con el documento. */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'docs/privacidad.md'), OUT = path.join(ROOT, 'privacidad.html');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = (s) => esc(s)
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
  .replace(/\*([^*]+)\*/g, '<i>$1</i>')
  .replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g, '<a href="mailto:$1">$1</a>');

function toHTML(md) {
  const out = []; let list = false, title = '';
  const closeList = () => { if (list) { out.push('</ul>'); list = false; } };
  for (const line of md.split('\n')) {
    let m;
    if (!line.trim()) { closeList(); continue; }
    if ((m = /^# (.*)/.exec(line))) { closeList(); title = m[1]; out.push(`<h1>${inline(m[1])}</h1>`); continue; }
    if ((m = /^## (.*)/.exec(line))) { closeList(); out.push(`<h2>${inline(m[1])}</h2>`); continue; }
    if ((m = /^- (.*)/.exec(line))) { if (!list) { out.push('<ul>'); list = true; } out.push(`<li>${inline(m[1])}</li>`); continue; }
    closeList(); out.push(`<p>${inline(line)}</p>`);
  }
  closeList();
  return { title, body: out.join('\n') };
}

function build() {
  const { title, body } = toHTML(fs.readFileSync(SRC, 'utf8'));
  return `<!doctype html>
<!-- Generado por scripts/make-privacy-page.js a partir de docs/privacidad.md: no lo edites a mano. -->
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<link rel="icon" href="icons/icon.svg" type="image/svg+xml">
<style>
  :root { color-scheme: light dark; --bg: #fff; --fg: #1b1f24; --muted: #5b6670; --accent: #1f7a5c; }
  @media (prefers-color-scheme: dark) { :root { --bg: #111418; --fg: #e9eef3; --muted: #9aa6b2; --accent: #4fd1a5; } }
  body { margin: 0; background: var(--bg); color: var(--fg); font: 16px/1.6 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  main { max-width: 720px; margin: 0 auto; padding: 24px 16px 48px; }
  h1 { font-size: 1.6rem; line-height: 1.25; margin: 0 0 8px; }
  h2 { font-size: 1.15rem; margin: 28px 0 6px; }
  a { color: var(--accent); }
  code { font-size: .9em; overflow-wrap: anywhere; }
  ul { padding-left: 1.2em; }
  li { margin: 4px 0; }
  header img { width: 56px; height: 56px; border-radius: 12px; display: block; margin-bottom: 12px; }
</style>
</head>
<body><main>
<header><img src="icons/icon-192.png" alt=""></header>
${body}
</main></body>
</html>
`;
}

if (require.main === module) { fs.writeFileSync(OUT, build()); console.log('privacidad.html generada.'); }
module.exports = { build, OUT };
