import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { after, test } from 'node:test';
import { NEGOCIO } from '../src/negocio/ficha.ts';
import { RAIZ, archivosDeLaFicha, faltantes, pintarIndex } from './ficha.mjs';

const temporal = mkdtempSync(join(tmpdir(), 'ficha-'));
after(() => rmSync(temporal, { recursive: true, force: true }));

const HTML =
  '<html><head>\n  <title>Antes</title>\n  <meta name="description" content="Antes">\n</head></html>';

test('index.html está al día con la ficha', () => {
  const html = readFileSync(join(RAIZ, 'src/index.html'), 'utf8');
  assert.equal(pintarIndex(html, NEGOCIO), html, 'Ejecuta "npm run ficha".');
});

test('pintarIndex escapa los textos y respeta los signos $', () => {
  const html = pintarIndex(HTML, {
    ...NEGOCIO,
    nombre: 'Pérez & "Hijos" <b>',
    actividad: 'Desde $& $1',
    descripcion: 'Dice "hola" & adiós',
  });
  assert.match(html, /<title>Pérez &amp; &quot;Hijos&quot; &lt;b&gt; — Desde \$&amp; \$1<\/title>/);
  assert.ok(html.includes('content="Dice &quot;hola&quot; &amp; adiós"'));
  assert.equal(pintarIndex(html, NEGOCIO), pintarIndex(HTML, NEGOCIO));
});

test('pintarIndex avisa si no encuentra dónde escribir', () => {
  assert.throws(() => pintarIndex('<html></html>', NEGOCIO), /title/);
});

test('faltantes detecta las imágenes que no llegaron', () => {
  const ficha = { ...NEGOCIO, logo: 'logo.svg' };
  assert.deepEqual(archivosDeLaFicha(ficha), ['logo.svg', 'bicicleta.jpg', 'bicicleta2.jpg']);
  mkdirSync(join(temporal, 'logo.svg')); // una carpeta no cuenta como imagen
  writeFileSync(join(temporal, 'bicicleta.jpg'), 'x');
  writeFileSync(join(temporal, 'bicicleta2.jpg'), ''); // un archivo vacío tampoco
  assert.deepEqual(faltantes(archivosDeLaFicha(ficha), temporal), ['logo.svg', 'bicicleta2.jpg']);
});

test('la marca solo está escrita en la ficha', () => {
  const marca = [NEGOCIO.nombre, NEGOCIO.ciudad, NEGOCIO.imagenes.portada.archivo].map((t) =>
    t.toLowerCase(),
  );
  const conMarca = readdirSync(join(RAIZ, 'src'), { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && /\.(ts|html|css)$/.test(e.name) && !e.name.endsWith('.spec.ts'))
    .map((e) => join(e.parentPath, e.name))
    .filter((ruta) => {
      const texto = readFileSync(ruta, 'utf8').toLowerCase();
      return marca.some((t) => texto.includes(t));
    })
    .map((ruta) => relative(join(RAIZ, 'src'), ruta).replaceAll('\\', '/'));
  assert.deepEqual(conMarca.sort(), ['index.html', 'negocio/ficha.ts']);
});
