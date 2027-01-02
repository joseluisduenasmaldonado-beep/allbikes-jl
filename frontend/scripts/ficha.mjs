/**
 * Une la ficha del negocio (src/negocio/ficha.ts) con la compilación. Requiere Node 22.18+,
 * que lee TypeScript sin compilar.
 *
 *   node scripts/ficha.mjs aplicar     valida la ficha y actualiza src/index.html y el icono (antes de compilar)
 *   node scripts/ficha.mjs comprobar   revisa que las imágenes llegaron a dist/ (después de compilar)
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NEGOCIO } from '../src/negocio/ficha.ts';
import { validarFicha } from '../src/negocio/validar-ficha.ts';

export const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const escapar = (texto) =>
  texto
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

function reemplazar(html, patron, nuevo, nombre) {
  if (!patron.test(html)) throw new Error(`src/index.html no tiene ${nombre}.`);
  return html.replace(patron, () => nuevo);
}

/** Escribe el título y la descripción: los buscadores y WhatsApp los leen sin ejecutar Angular. */
export function pintarIndex(html, ficha) {
  const titulo = escapar(`${ficha.nombre} — ${ficha.actividad}`);
  const conTitulo = reemplazar(
    html,
    /<title>[^<]*<\/title>/,
    `<title>${titulo}</title>`,
    '<title>',
  );
  return reemplazar(
    conTitulo,
    /<meta name="description" content="[^"]*">/,
    `<meta name="description" content="${escapar(ficha.descripcion)}">`,
    'la descripción (<meta name="description">)',
  );
}

/** Nombre del negocio en la pantalla de carga de src/index.html (se ve antes de que Angular arranque). */
export function pintarCarga(html, ficha) {
  return reemplazar(
    html,
    /<div class="carga-inicial__marca">[^<]*<\/div>/,
    `<div class="carga-inicial__marca">${escapar(ficha.nombre)}</div>`,
    'la marca de la pantalla de carga',
  );
}

/** Icono de la pestaña: una rueda con el color de la marca. */
export function pintarIcono(svg, { colores }) {
  return svg.replace(/(fill|stroke)="#(?!17191b)[0-9a-f]{6}"/gi, `$1="${colores.principal}"`);
}

export function archivosDeLaFicha({ logo, portada }) {
  return [logo, portada?.archivo].filter(Boolean);
}

const PESO_MAXIMO = 200 * 1024;

/** Imágenes que harían lenta la página en un celular. */
export function pesadas(archivos, carpeta) {
  return archivos.filter(
    (archivo) => statSync(join(carpeta, archivo), { throwIfNoEntry: false })?.size > PESO_MAXIMO,
  );
}

/** Archivos que no existen o están vacíos en la carpeta. */
export function faltantes(archivos, carpeta) {
  return archivos.filter((archivo) => {
    const datos = statSync(join(carpeta, archivo), { throwIfNoEntry: false });
    return !datos?.isFile() || datos.size === 0;
  });
}

function escribirSiCambia(archivo, pintar) {
  const ruta = join(RAIZ, archivo);
  const actual = readFileSync(ruta, 'utf8');
  const nuevo = pintar(actual, NEGOCIO);
  if (nuevo !== actual) writeFileSync(ruta, nuevo);
}

function aplicar() {
  const assets = join(RAIZ, 'src/assets');
  const archivos = archivosDeLaFicha(NEGOCIO);
  const errores = [
    ...validarFicha(NEGOCIO),
    ...faltantes(archivos, assets).map((a) => `imagen: falta src/assets/${a}.`),
    ...pesadas(archivos, assets).map((a) => `imagen: src/assets/${a} pesa más de 200 KB.`),
  ];
  if (errores.length > 0)
    throw new Error(`Corrige src/negocio/ficha.ts:\n  - ${errores.join('\n  - ')}`);

  escribirSiCambia('src/index.html', (html, ficha) => pintarCarga(pintarIndex(html, ficha), ficha));
  escribirSiCambia('public/favicon.svg', pintarIcono);
  console.log(`✔ Ficha de ${NEGOCIO.nombre} lista.`);
}

/** Texto que solo existe en el código de la demo (src/demo/almacen-demo.ts). */
export const MARCA_DEMO = 'demo-navegador';

export function contieneDemo(carpeta) {
  return readdirSync(carpeta)
    .filter((archivo) => archivo.endsWith('.js'))
    .some((archivo) => readFileSync(join(carpeta, archivo), 'utf8').includes(MARCA_DEMO));
}

/** Falla si a la compilación le faltan las imágenes de la ficha o el icono. */
export function comprobarImagenes(dist) {
  const sinCopiar = [
    ...faltantes(archivosDeLaFicha(NEGOCIO), join(dist, 'assets')).map((a) => `assets/${a}`),
    ...faltantes(['favicon.svg'], dist),
  ];
  if (sinCopiar.length > 0) {
    throw new Error(
      `La compilación no copió: ${sinCopiar.join(', ')}.\n` +
        '  Angular omite los enlaces simbólicos, y OneDrive marca así algunos archivos. Copia cada imagen\n' +
        '  con otro nombre, borra la original y devuélvele el nombre.',
    );
  }
  console.log('✔ Imágenes incluidas en la compilación.');
}

function comprobar() {
  const dist = join(RAIZ, 'dist/frontend/browser');
  comprobarImagenes(dist);
  if (contieneDemo(dist))
    throw new Error('La versión instalada contiene código de la demostración.');
}

const ordenes = { aplicar, comprobar };
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const orden = ordenes[process.argv[2]];
  try {
    if (!orden)
      throw new Error(`Usa: node scripts/ficha.mjs <${Object.keys(ordenes).join(' | ')}>`);
    orden();
  } catch (error) {
    console.error(`✖ ${error.message}`);
    process.exitCode = 1;
  }
}
