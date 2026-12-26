/**
 * Prepara dist/demo para GitHub Pages después de `ng build --configuration production,demo`:
 * deja claro en index.html que es una demostración, crea 404.html y comprueba el resultado.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NEGOCIO } from '../src/negocio/ficha.ts';
import { RAIZ, comprobarImagenes, contieneDemo, pintarIndex } from './ficha.mjs';

/** Título y descripción para quien recibe el enlace; noindex para que los buscadores no la tomen por un negocio real. */
export function pintarDemo(html, ficha) {
  const pintado = pintarIndex(html, {
    ...ficha,
    nombre: `Demostración · ${ficha.nombre}`,
    descripcion: `Demostración de un sistema de reservas y órdenes de trabajo${ficha.credito ? `, desarrollado por ${ficha.credito.nombre}` : ''}. Pruébalo sin registrarte: el negocio y los datos son de ejemplo.`,
  });
  return pintado.replace('</title>', '</title>\n  <meta name="robots" content="noindex">');
}

function preparar() {
  const dist = join(RAIZ, 'dist/demo/browser');
  comprobarImagenes(dist);
  if (!contieneDemo(dist))
    throw new Error('La compilación de la demo no incluye sus datos (src/demo).');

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
