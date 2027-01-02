/**
 * Prepara dist/demo para GitHub Pages después de `ng build --configuration production,demo`:
 * deja claro en index.html que es una demostración, añade la tarjeta para compartir,
 * copia la imagen de previsualización, crea 404.html y comprueba el resultado.
 */
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NEGOCIO } from '../src/negocio/ficha.ts';
import { RAIZ, comprobarImagenes, contieneDemo, pintarIndex } from './ficha.mjs';

/** Dirección pública de la demo en GitHub Pages; las etiquetas para compartir necesitan URLs absolutas. */
const URL_DEMO = 'https://joseluisduenasmaldonado-beep.github.io/allbikes-jl/';
const IMAGEN_DEMO = 'og-demo.png';

const escaparAtributo = (texto) =>
  String(texto ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

/** Título, descripción y tarjeta para compartir; noindex para que los buscadores no la tomen por un negocio real. */
export function pintarDemo(html, ficha) {
  const nombre = `Demostración · ${ficha.nombre}`;
  const descripcion = `Demostración de un sistema de reservas y órdenes de trabajo${ficha.credito ? `, desarrollado por ${ficha.credito.nombre}` : ''}. Pruébalo sin registrarte: el negocio y los datos son de ejemplo.`;
  const titulo = `${nombre} — ${ficha.actividad}`;
  const imagen = `${URL_DEMO}${IMAGEN_DEMO}`;
  const pintado = pintarIndex(html, { ...ficha, nombre, descripcion });
  const tarjeta = [
    '<meta name="robots" content="noindex">',
    '<meta property="og:type" content="website">',
    `<meta property="og:url" content="${URL_DEMO}">`,
    `<meta property="og:title" content="${escaparAtributo(titulo)}">`,
    `<meta property="og:description" content="${escaparAtributo(descripcion)}">`,
    `<meta property="og:image" content="${imagen}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:image" content="${imagen}">`,
  ].join('\n  ');
  return pintado.replace('</title>', `</title>\n  ${tarjeta}`);
}

function preparar() {
  const dist = join(RAIZ, 'dist/demo/browser');
  comprobarImagenes(dist);
  if (!contieneDemo(dist))
    throw new Error('La compilación de la demo no incluye sus datos (src/demo).');

  copyFileSync(join(RAIZ, 'src/demo', IMAGEN_DEMO), join(dist, IMAGEN_DEMO));
  const html = pintarDemo(readFileSync(join(dist, 'index.html'), 'utf8'), NEGOCIO);
  writeFileSync(join(dist, 'index.html'), html);
  // Pages entrega 404.html en rutas como /admin/reservas; Angular abre desde ahí la pantalla correcta.
  writeFileSync(join(dist, '404.html'), html);
  console.log('✔ Demostración lista en dist/demo/browser.');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    preparar();
  } catch (error) {
    console.error(`✖ ${error.message}`);
    process.exitCode = 1;
  }
}
