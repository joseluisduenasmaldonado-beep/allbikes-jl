// Cabeceras de seguridad, límites, estado de la base y frontend servido por el backend.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

// Se configura antes de cargar la app (cada archivo de Jest tiene sus propios módulos).
// Dentro de una carpeta que empieza con punto, como cuando el proyecto vive en .claude/worktrees/.
const carpetaOculta = path.join(os.tmpdir(), '.allbikes-pruebas');
fs.mkdirSync(carpetaOculta, { recursive: true });
const dist = fs.mkdtempSync(path.join(carpetaOculta, 'dist-'));
fs.writeFileSync(path.join(dist, 'index.html'), '<!doctype html><title>All Bikes JL</title>');
fs.writeFileSync(path.join(dist, 'main.js'), 'console.log(1)');
process.env.FRONTEND_DIST = dist;
process.env.RATE_LIMIT_FORMULARIOS = '2';
// Los 12 intentos sin sesión válida de las pruebas de 401 no deben agotar el freno antes de probarlo.
process.env.RATE_LIMIT_INTENTOS_ADMIN = '15';
process.env.RATE_LIMIT_HEALTH = '5';

jest.mock('../src/db/pool', () => ({ query: jest.fn(), getConnection: jest.fn() }));
jest.mock('../src/repositories/usuarios.repository');

const jwt = require('jsonwebtoken');
const request = require('supertest');
const pool = require('../src/db/pool');
const usuarios = require('../src/repositories/usuarios.repository');
const app = require('../src/app');
const { USUARIO, cabeceraAdmin } = require('./helpers/sesion');

const ADMIN = cabeceraAdmin();

beforeEach(() => {
  usuarios.findParaSesion.mockResolvedValue(USUARIO);
});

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
    const res = await request(app).get('/api/contacto').set(ADMIN);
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

  test('frena las consultas en bucle con 429 sin preguntar a MySQL', async () => {
    pool.query.mockResolvedValue([[{ 1: 1 }]]);
    let res;
    for (let i = 0; i < 6 && res?.status !== 429; i++) res = await request(app).get('/api/health');
    expect(res.status).toBe(429);
    const llamadas = pool.query.mock.calls.length;
    res = await request(app).get('/api/health');
    expect(res.status).toBe(429);
    expect(pool.query.mock.calls.length).toBe(llamadas);
    pool.query.mockReset();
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

describe('sesión del panel', () => {
  const rutasDeGestion = [
    ['get', '/api/reservas'],
    ['patch', '/api/reservas/1/estado'],
    ['delete', '/api/reservas/1'],
    ['get', '/api/contacto'],
    ['get', '/api/clientes'],
    ['post', '/api/clientes'],
    ['put', '/api/bicicletas/1'],
    ['delete', '/api/ordenes/1'],
  ];

  test.each(rutasDeGestion)('%s %s sin sesión devuelve 401 sin tocar la base', async (metodo, ruta) => {
    const res = await request(app)[metodo](ruta);
    expect(res.status).toBe(401);
    expect(res.headers['www-authenticate']).toBe('Bearer');
    expect(pool.query).not.toHaveBeenCalled();
    expect(pool.getConnection).not.toHaveBeenCalled();
    expect(usuarios.findParaSesion).not.toHaveBeenCalled();
  });

  test('con una sesión válida deja pasar', async () => {
    pool.query.mockResolvedValueOnce([[]]);
    const res = await request(app).get('/api/clientes').set(ADMIN);
    expect(res.status).toBe(200);
    expect(usuarios.findParaSesion).toHaveBeenCalledWith(USUARIO.id);
  });

  test('tokens alterados, firmados con otro secreto, sin firma o caducados se rechazan', async () => {
    const token = ADMIN.Authorization.split(' ')[1];
    const secreto = process.env.JWT_SECRET;
    const opciones = { subject: '1', issuer: 'allbikes-jl' };
    const malos = [
      `Bearer ${token}x`,
      `Basic ${token}`,
      'Bearer',
      `Bearer ${jwt.sign({ v: 0 }, 'otro-secreto-de-al-menos-32-caracteres!!', opciones)}`,
      `Bearer ${jwt.sign({ v: 0 }, null, { ...opciones, algorithm: 'none' })}`,
      `Bearer ${jwt.sign({ v: 0, exp: Math.floor(Date.now() / 1000) - 10 }, secreto, opciones)}`,
    ];
    for (const cabecera of malos) {
      const res = await request(app).get('/api/clientes').set('Authorization', cabecera);
      expect(res.status).toBe(401);
    }
    expect(pool.query).not.toHaveBeenCalled();
  });

  test('enviar reservas y mensajes sigue siendo libre', async () => {
    const res = await request(app).post('/api/contacto').send({ name: '' });
    expect(res.status).toBe(400); // no pide sesión; lo frena la validación
  });

  test('al superar el máximo de intentos fallidos bloquea con 429, incluso con sesión válida', async () => {
    // Las pruebas anteriores ya sumaron 14 intentos fallidos; con 2 más se supera el máximo (15).
    let ultimo;
    for (let i = 0; i < 2; i += 1) {
      ultimo = await request(app).get('/api/clientes').set('Authorization', 'Bearer adivinando');
    }
    expect(ultimo.status).toBe(429);
    expect(ultimo.body.error).toMatch(/Demasiados intentos/);
    const res = await request(app).get('/api/clientes').set(ADMIN);
    expect(res.status).toBe(429);
  });
});

describe('sin JWT_SECRET configurado', () => {
  test('la gestión y el login quedan deshabilitados (503) y lo público sigue funcionando', async () => {
    let appSinSecreto;
    let poolAislado;
    jest.isolateModules(() => {
      const anterior = process.env.JWT_SECRET;
      process.env.JWT_SECRET = '';
      appSinSecreto = require('../src/app');
      poolAislado = require('../src/db/pool');
      process.env.JWT_SECRET = anterior;
    });
    let res = await request(appSinSecreto).get('/api/reservas').set(ADMIN);
    expect(res.status).toBe(503);
    expect(res.body.error).toMatch(/JWT_SECRET/);
    res = await request(appSinSecreto).post('/api/auth/login').send({ email: 'a@b.co', password: 'x' });
    expect(res.status).toBe(503);

    poolAislado.query.mockResolvedValueOnce([[{ 1: 1 }]]);
    res = await request(appSinSecreto).get('/api/health');
    expect(res.status).toBe(200);
  });
});
