'use strict';
/* Genera todos los iconos e imágenes de arranque de «Tarima» a partir de un único diseño (SVG):
 *   node scripts/make-icons.js
 * - Web: icons/icon.svg, icon-192.png, icon-512.png e icon-maskable-512.png (zona segura del 80 %).
 * - Android: ic_launcher (cuadrado), ic_launcher_round (círculo), ic_launcher_foreground (icono adaptativo: el dibujo
 *   cabe en el círculo visible de 72 dp sobre 108 dp) e ic_launcher_monochrome (iconos temáticos de Android 13+, solo
 *   la forma: Android lo colorea). Y las pantallas de arranque (splash.png) en vertical y horizontal.
 * Diseño: una tarima de halterofilia vista desde arriba (madera en el centro, goma a los lados) con la barra encima. */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const RES = path.join(ROOT, 'android/app/src/main/res');
const BG = '#111418', RUBBER = '#2f8f70', WOOD = '#c9a36b', GRAIN = '#ad8650', BAR = '#e9eef3', PLATE = '#4fd1a5';

// Dibujo centrado en 256,256 (viewBox 512). k: escala del dibujo; mono: solo forma (opacidades) para Android 13+.
function art(k = 1, mono = false) {
  const plate = (x, w, h) => `<rect x="${x}" y="${256 - h / 2}" width="${w}" height="${h}" rx="${Math.min(10, w / 3)}" fill="${mono ? '#fff' : PLATE}"/>`;
  const body = mono
    ? `<rect x="118" y="118" width="276" height="276" rx="26" fill="none" stroke="#fff" stroke-width="24"/>
       <rect x="200" y="106" width="112" height="300" fill="#fff" opacity=".45"/>`
    : `<rect x="106" y="106" width="300" height="300" rx="32" fill="${RUBBER}"/>
       <rect x="200" y="106" width="112" height="300" fill="${WOOD}"/>
       <path d="M200 166h112M200 216h112M200 296h112M200 346h112" stroke="${GRAIN}" stroke-width="6"/>`;
  return `<g transform="translate(256 256) scale(${k}) translate(-256 -256)">${body}
    <rect x="84" y="245" width="344" height="22" rx="11" fill="${mono ? '#fff' : BAR}"/>
    ${plate(112, 34, 128)}${plate(150, 22, 92)}${plate(366, 34, 128)}${plate(340, 22, 92)}</g>`;
}
const svg = (inner, bg = BG) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${bg ? `<rect width="512" height="512" fill="${bg}"/>` : ''}${inner}</svg>`;
const ICON = svg(art(1)), MASKABLE = svg(art(0.8)), FOREGROUND = svg(art(0.72), null), MONO = svg(art(0.72, true), null);

async function main() {
  const b = await chromium.launch();
  const page = await b.newPage();
  // Dibuja un SVG en un lienzo de w×h (fondo transparente salvo que el SVG lo pinte) y lo guarda como PNG.
  const render = async (file, w, h, inner, { round = false, bg = null, size = Math.min(w, h) } = {}) => {
    await page.setViewportSize({ width: w, height: h });
    await page.setContent(`<html><body style="margin:0;background:${bg || 'transparent'};display:grid;place-items:center;width:${w}px;height:${h}px">
      <div style="width:${size}px;height:${size}px;${round ? 'border-radius:50%;overflow:hidden' : ''}">${inner.replace('<svg ', `<svg width="${size}" height="${size}" `)}</div></body></html>`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    await page.screenshot({ path: file, omitBackground: !bg, clip: { x: 0, y: 0, width: w, height: h } });
  };
  // Web
  fs.writeFileSync(path.join(ROOT, 'icons/icon.svg'), ICON + '\n');
  await render(path.join(ROOT, 'icons/icon-192.png'), 192, 192, ICON);
  await render(path.join(ROOT, 'icons/icon-512.png'), 512, 512, ICON);
  await render(path.join(ROOT, 'icons/icon-maskable-512.png'), 512, 512, MASKABLE);
  // Android: iconos por densidad
  const dens = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
  for (const [d, f] of Object.entries(dens)) {
    const dir = path.join(RES, `mipmap-${d}`), L = Math.round(48 * f), F = Math.round(108 * f);
    await render(path.join(dir, 'ic_launcher.png'), L, L, ICON);
    await render(path.join(dir, 'ic_launcher_round.png'), L, L, ICON, { round: true });
    await render(path.join(dir, 'ic_launcher_foreground.png'), F, F, FOREGROUND);
    await render(path.join(dir, 'ic_launcher_monochrome.png'), F, F, MONO);
  }
  // Android: pantallas de arranque (el icono, sin fondo propio, sobre el color de la app)
  const splash = { mdpi: [320, 480], hdpi: [480, 800], xhdpi: [720, 1280], xxhdpi: [960, 1600], xxxhdpi: [1280, 1920] };
  const inner = svg(art(1), null);
  for (const [d, [w, h]] of Object.entries(splash)) {
    await render(path.join(RES, `drawable-port-${d}/splash.png`), w, h, inner, { bg: BG, size: Math.round(w * 0.42) });
    await render(path.join(RES, `drawable-land-${d}/splash.png`), h, w, inner, { bg: BG, size: Math.round(w * 0.42) });
  }
  await render(path.join(RES, 'drawable/splash.png'), 480, 320, inner, { bg: BG, size: 134 });
  await b.close();
  console.log('Iconos de Tarima generados.');
}
if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
module.exports = { art, svg, ICON, MASKABLE, FOREGROUND, MONO };
