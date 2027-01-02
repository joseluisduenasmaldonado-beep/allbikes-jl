import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { after, test } from 'node:test';
import { NEGOCIO } from '../src/negocio/ficha.ts';
import { RAIZ, archivosDeLaFicha, faltantes, pesadas, pintarCarga, pintarIcono, pintarIndex } from './ficha.mjs';

const temporal = mkdtempSync(join(tmpdir(), 'ficha-'));
after(() => rmSync(temporal, { recursive: true, force: true }));

const HTML =
  '<html><head>\n  <title>Antes</title>\n  <meta name="description" content="Antes">\n</head></html>';

test('index.html y el icono están al día con la ficha', () => {
  const html = readFileSync(join(RAIZ, 'src/index.html'), 'utf8');
  assert.equal(pintarCarga(pintarIndex(html, NEGOCIO), NEGOCIO), html, 'Ejecuta "npm run ficha".');
  const icono = readFileSync(join(RAIZ, 'public/favicon.svg'), 'utf8');
  assert.equal(pintarIcono(icono, NEGOCIO), icono, 'Ejecuta "npm run ficha".');
  const azul = pintarIcono(icono, { colores: { principal: '#1d4ed8' } });
  assert.ok(
    azul.includes('#1d4ed8') &&
      azul.includes('#17191b') &&
      !azul.includes(NEGOCIO.colores.principal),
  );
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

test('pintarCarga pone el nombre del negocio en la pantalla de carga', () => {
  const html = '<div class="carga-inicial__marca">Otro</div>';
  assert.equal(
    pintarCarga(html, { nombre: 'Pérez & "Hijos"' }),
    '<div class="carga-inicial__marca">Pérez &amp; &quot;Hijos&quot;</div>',
  );
  assert.throws(() => pintarCarga('<div></div>', NEGOCIO), /pantalla de carga/);
});

test('faltantes detecta las imágenes que no llegaron', () => {
  const ficha = { logo: 'logo.svg', portada: { archivo: 'taller.jpg', alt: 'Taller' } };
  assert.deepEqual(archivosDeLaFicha({}), []);
  assert.deepEqual(archivosDeLaFicha(ficha), ['logo.svg', 'taller.jpg']);
  mkdirSync(join(temporal, 'logo.svg')); // una carpeta no cuenta como imagen
  writeFileSync(join(temporal, 'taller.jpg'), ''); // un archivo vacío tampoco
  assert.deepEqual(faltantes(archivosDeLaFicha(ficha), temporal), ['logo.svg', 'taller.jpg']);
  writeFileSync(join(temporal, 'taller.jpg'), 'x');
  assert.deepEqual(faltantes(['taller.jpg'], temporal), []);
});

test('pesadas detecta las imágenes de más de 200 KB', () => {
  writeFileSync(join(temporal, 'grande.jpg'), Buffer.alloc(200 * 1024 + 1));
  writeFileSync(join(temporal, 'justa.jpg'), Buffer.alloc(200 * 1024));
  assert.deepEqual(pesadas(['grande.jpg', 'justa.jpg', 'no-existe.jpg'], temporal), ['grande.jpg']);
});

test('la marca solo está escrita en la ficha', () => {
  const marca = [NEGOCIO.nombre, NEGOCIO.ciudad].map((t) => t.toLowerCase());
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
