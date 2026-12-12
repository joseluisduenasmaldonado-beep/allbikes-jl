// Cabeceras de seguridad, límites, estado de la base y frontend servido por el backend.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

// Se configura antes de cargar la app (cada archivo de Jest tiene sus propios módulos).
const dist = fs.mkdtempSync(path.join(os.tmpdir(), 'allbikes-dist-'));
fs.writeFileSync(path.join(dist, 'index.html'), '<!doctype html><title>All Bikes JL</title>');
fs.writeFileSync(path.join(dist, 'main.js'), 'console.log(1)');
process.env.FRONTEND_DIST = dist;
process.env.RATE_LIMIT_FORMULARIOS = '2';

jest.mock('../src/db/pool', () => ({ query: jest.fn(), getConnection: jest.fn() }));

const request = require('supertest');
const pool = require('../src/db/pool');
const app = require('../src/app');

afterAll(() => fs.rmSync(dist, { recursive: true, force: true }));

describe('cabeceras de seguridad', () => {
  test('no anuncia Express y envía una CSP que permite el mapa de Google', async () => {
    const res = await request(app).get('/api/health');
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    const csp = res.headers['content-security-policy'];
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain('frame-src https://www.google.com');
    expect(csp).not.toContain('upgrade-insecure-requests');
  });
});

describe('límites', () => {
  test('rechaza cuerpos de más de 20 kB con 413 y mensaje en español', async () => {
    const res = await request(app)
      .post('/api/contacto')
      .send({ name: 'x'.repeat(25 * 1024) });
    expect(res.status).toBe(413);
    expect(res.body.error).toBe('La petición es demasiado grande.');
  });

  test('limita los envíos de formularios por IP (429 al superar el máximo)', async () => {
    const invalido = { name: '' }; // basta con pasar por el limitador
    const r1 = await request(app).post('/api/reservas').send(invalido);
    const r2 = await request(app).post('/api/reservas').send(invalido);
    const r3 = await request(app).post('/api/reservas').send(invalido);
    expect([r1.status, r2.status]).toEqual([400, 400]);
    expect(r3.status).toBe(429);
    expect(r3.body.error).toMatch(/Demasiadas solicitudes/);
  });

  test('cada formulario tiene su propio contador', async () => {
    // Las reservas ya agotaron su límite en la prueba anterior; contacto sigue disponible.
    const res = await request(app).post('/api/contacto').send({ name: '' });
    expect(res.status).toBe(400);
  });

  test('el límite no afecta a las lecturas', async () => {
    pool.query.mockResolvedValueOnce([[]]);
    const res = await request(app).get('/api/contacto');
    expect(res.status).toBe(200);
  });
});

describe('/api/health', () => {
  test('responde 200 si MySQL contesta', async () => {
    pool.query.mockResolvedValueOnce([[{ 1: 1 }]]);
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'ok', db: 'ok' });
  });

  test('responde 503 sin detalles si MySQL no contesta', async () => {
    pool.query.mockRejectedValueOnce(Object.assign(new Error('Access denied for user'), { code: 'ER_ACCESS_DENIED_ERROR' }));
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(503);
    expect(res.body).toMatchObject({ status: 'error', db: 'sin conexión' });
    expect(JSON.stringify(res.body)).not.toMatch(/denied/i);
  });
});

describe('frontend compilado', () => {
  test('sirve index.html en la raíz y en rutas de la aplicación', async () => {
    for (const ruta of ['/', '/reservas', '/admin/clientes']) {
      const res = await request(app).get(ruta);
      expect(res.status).toBe(200);
      expect(res.text).toContain('All Bikes JL');
    }
  });

  test('sirve los archivos estáticos', async () => {
    const res = await request(app).get('/main.js');
    expect(res.status).toBe(200);
  });

  test('las rutas desconocidas de la API siguen devolviendo 404 JSON', async () => {
    for (const ruta of ['/api', '/api/no-existe']) {
      const res = await request(app).get(ruta);
      expect(res.status).toBe(404);
      expect(res.body.error).toBeDefined();
    }
  });
});
