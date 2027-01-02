/**
 * Servidor estático mínimo para revisar o auditar la demostración ya compilada.
 * Sirve dist/demo/browser bajo /allbikes-jl/ (la misma base que usa GitHub Pages),
 * para que el guardián de rendimiento (Lighthouse CI) la mida tal como se publica.
 *
 *   node scripts/servir-demo.mjs [puerto]
 */
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const RAIZ = resolve('dist/demo/browser');
const BASE = '/allbikes-jl/';
const PUERTO = Number(process.argv[2]) || 4599;
const TIPOS = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2',
};

async function enviar(res, ruta) {
  const datos = await readFile(ruta);
  res.writeHead(200, { 'content-type': TIPOS[extname(ruta)] || 'application/octet-stream' });
  res.end(datos);
}

http
  .createServer(async (req, res) => {
    try {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.startsWith(BASE)) p = p.slice(BASE.length - 1);
      if (p === '/' || p.endsWith('/')) p += 'index.html';
      const ruta = join(RAIZ, normalize(p).replace(/^(\.\.[/\\])+/, ''));
      try {
        await enviar(res, ruta);
      } catch {
        // Rutas de la app (sin extensión): Angular las resuelve desde index.html.
        if (!extname(p)) await enviar(res, join(RAIZ, 'index.html'));
        else { res.writeHead(404); res.end('404'); }
      }
    } catch {
      res.writeHead(500); res.end('500');
    }
  })
  .listen(PUERTO, () => console.log(`listo en http://localhost:${PUERTO}${BASE}`));
