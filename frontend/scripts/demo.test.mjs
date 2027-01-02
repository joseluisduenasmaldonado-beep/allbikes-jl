import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { NEGOCIO } from '../src/negocio/ficha.ts';
import { pintarDemo } from './demo.mjs';
import { MARCA_DEMO, RAIZ, contieneDemo } from './ficha.mjs';

const temporal = mkdtempSync(join(tmpdir(), 'demo-'));
after(() => rmSync(temporal, { recursive: true, force: true }));

test('index.html de la demo avisa que lo es y no se indexa', () => {
  const html = pintarDemo(readFileSync(join(RAIZ, 'src/index.html'), 'utf8'), NEGOCIO);
  assert.match(html, /<title>Demostración · /);
  assert.match(html, /name="description" content="Demostración de un sistema/);
  assert.match(html, /<meta name="robots" content="noindex">/);
});

test('index.html de la demo incluye la tarjeta para compartir', () => {
  const html = pintarDemo(readFileSync(join(RAIZ, 'src/index.html'), 'utf8'), NEGOCIO);
  assert.match(html, /<meta property="og:title" content="Demostración · All Bikes JL — Taller de bicicletas">/);
  assert.match(html, /<meta property="og:image" content="https:\/\/[^"]+\/og-demo\.png">/);
  assert.match(html, /<meta property="og:description" content="Demostración de un sistema/);
  assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);
});

test('contieneDemo reconoce el código de la demo', () => {
  assert.ok(readFileSync(join(RAIZ, 'src/demo/almacen-demo.ts'), 'utf8').includes(MARCA_DEMO));
  writeFileSync(join(temporal, 'main.js'), 'const a = 1;');
  assert.equal(contieneDemo(temporal), false);
  writeFileSync(join(temporal, 'otro.js'), `const b = "x.${MARCA_DEMO}";`);
  assert.equal(contieneDemo(temporal), true);
});
