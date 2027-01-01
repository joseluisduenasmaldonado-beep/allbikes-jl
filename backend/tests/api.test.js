// Pruebas de la API con Supertest. El pool de MySQL se reemplaza por un mock,
// así que no hace falta una base de datos para ejecutarlas.
jest.mock('../src/db/pool', () => ({
  query: jest.fn(),
  getConnection: jest.fn(),
}));

// La sesión del panel se comprueba contra el repositorio de usuarios: aquí siempre es válida.
jest.mock('../src/repositories/usuarios.repository');

const request = require('supertest');
const pool = require('../src/db/pool');
const usuarios = require('../src/repositories/usuarios.repository');
const app = require('../src/app');
const { USUARIO, cabeceraAdmin } = require('./helpers/sesion');

// Cabecera que envía el panel de gestión con una sesión iniciada.
const ADMIN = cabeceraAdmin();
const EN_30_DIAS = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

beforeEach(() => {
  usuarios.findParaSesion.mockResolvedValue(USUARIO);
});

beforeAll(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

describe('general', () => {
  test('GET /api/health responde ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('ruta inexistente devuelve 404 JSON', async () => {
    const res = await request(app).get('/api/no-existe');
    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });

  test('JSON mal formado devuelve 400', async () => {
    const res = await request(app)
      .post('/api/contacto')
      .set('Content-Type', 'application/json')
      .send('{"name":');
    expect(res.status).toBe(400);
  });

  test.each([
    ['sin cuerpo', (r) => r],
    ['con texto plano', (r) => r.set('Content-Type', 'text/plain').send('hola')],
  ])('un POST %s devuelve 400 y no un error interno', async (_caso, preparar) => {
    for (const ruta of ['/api/reservas', '/api/contacto']) {
      const res = await preparar(request(app).post(ruta));
      expect(res.status).toBe(400);
    }
    const res = await preparar(request(app).post('/api/clientes').set(ADMIN));
    expect(res.status).toBe(400);
    expect(pool.query).not.toHaveBeenCalled();
  });

  test('un error inesperado de la base devuelve 500 sin detalles', async () => {
    pool.query.mockRejectedValueOnce(new Error('conexión perdida'));
    const res = await request(app).get('/api/clientes').set(ADMIN);
    expect(res.status).toBe(500);
    expect(res.body.error).toBe('Error interno del servidor');
  });
});

describe('/api/reservas', () => {
  const reserva = {
    name: ' Ana ',
    phone: '3001234567',
    email: 'ana@correo.com',
    services: ['Mantenimiento', 'Frenos'],
    date: EN_30_DIAS,
    time: '10:00',
  };

  test('GET agrupa los servicios de cada reserva', async () => {
    pool.query
      .mockResolvedValueOnce([[{ id: 1, name: 'Ana' }, { id: 2, name: 'Luis' }]])
      .mockResolvedValueOnce([[
        { reserva_id: 1, servicio: 'Frenos' },
        { reserva_id: 1, servicio: 'Cambios' },
      ]]);

    const res = await request(app).get('/api/reservas').set(ADMIN);
    expect(res.status).toBe(200);
    expect(res.body[0].services).toEqual(['Frenos', 'Cambios']);
    expect(res.body[1].services).toEqual([]);
  });

  test('POST crea la reserva en una transacción', async () => {
    const conn = {
      beginTransaction: jest.fn(),
      query: jest.fn().mockResolvedValueOnce([{ insertId: 7 }]).mockResolvedValueOnce([{}]),
      commit: jest.fn(),
      rollback: jest.fn().mockResolvedValue(),
      release: jest.fn(),
    };
    pool.getConnection.mockResolvedValueOnce(conn);

    const res = await request(app).post('/api/reservas').send(reserva);
    expect(res.status).toBe(201);
    expect(res.body.id).toBe(7);
    expect(conn.query.mock.calls[0][1][0]).toBe('Ana'); // nombre recortado
    expect(conn.commit).toHaveBeenCalled();
    expect(conn.release).toHaveBeenCalled();
  });

  test('POST hace rollback si falla la inserción de servicios', async () => {
    const conn = {
      beginTransaction: jest.fn(),
      query: jest.fn().mockResolvedValueOnce([{ insertId: 7 }]).mockRejectedValueOnce(new Error('fallo')),
      commit: jest.fn(),
      rollback: jest.fn().mockResolvedValue(),
      release: jest.fn(),
    };
    pool.getConnection.mockResolvedValueOnce(conn);

    const res = await request(app).post('/api/reservas').send(reserva);
    expect(res.status).toBe(500);
    expect(conn.rollback).toHaveBeenCalled();
    expect(conn.commit).not.toHaveBeenCalled();
    expect(conn.release).toHaveBeenCalled();
  });

  test('POST con datos inválidos devuelve 400 sin tocar la base', async () => {
    const res = await request(app).post('/api/reservas').send({ ...reserva, email: 'malo' });
    expect(res.status).toBe(400);
    expect(pool.getConnection).not.toHaveBeenCalled();
  });

  test('PATCH estado: 400 si el estado no existe, 404 si la reserva no existe', async () => {
    let res = await request(app).patch('/api/reservas/1/estado').set(ADMIN).send({ estado: 'perdida' });
    expect(res.status).toBe(400);

    pool.query.mockResolvedValueOnce([{ affectedRows: 0 }]);
    res = await request(app).patch('/api/reservas/99/estado').set(ADMIN).send({ estado: 'confirmada' });
    expect(res.status).toBe(404);
  });

  test('DELETE con id no numérico devuelve 400', async () => {
    const res = await request(app).delete('/api/reservas/abc').set(ADMIN);
    expect(res.status).toBe(400);
  });
});

describe('/api/contacto', () => {
  test('POST guarda el mensaje', async () => {
    pool.query.mockResolvedValueOnce([{ insertId: 3 }]);
    const res = await request(app)
      .post('/api/contacto')
      .send({ name: 'Ana', email: 'ana@correo.com', message: 'Hola' });
    expect(res.status).toBe(201);
    expect(res.body.id).toBe(3);
  });
});

describe('/api/clientes', () => {
  test('GET /:id devuelve 404 si no existe', async () => {
    pool.query.mockResolvedValueOnce([[]]);
    const res = await request(app).get('/api/clientes/5').set(ADMIN);
    expect(res.status).toBe(404);
  });

  test('DELETE con bicicletas asociadas devuelve 409', async () => {
    const err = Object.assign(new Error('fk'), { code: 'ER_ROW_IS_REFERENCED_2' });
    pool.query.mockRejectedValueOnce(err);
    const res = await request(app).delete('/api/clientes/1').set(ADMIN);
    expect(res.status).toBe(409);
  });
});

describe('/api/bicicletas y /api/ordenes', () => {
  test('POST bicicleta con cliente inexistente devuelve 400', async () => {
    const err = Object.assign(new Error('fk'), { code: 'ER_NO_REFERENCED_ROW_2' });
    pool.query.mockRejectedValueOnce(err);
    const res = await request(app).post('/api/bicicletas').set(ADMIN).send({ cliente_id: 99, marca: 'Trek' });
    expect(res.status).toBe(400);
  });

  test('un número fuera del rango de la base responde 400, no 500', async () => {
    const err = Object.assign(new Error('rango'), { code: 'ER_WARN_DATA_OUT_OF_RANGE' });
    pool.query.mockRejectedValueOnce(err);
    const res = await request(app)
      .post('/api/ordenes').set(ADMIN)
      .send({ bicicleta_id: 1, descripcion: 'Ajuste', total: 1000 });
    expect(res.status).toBe(400);
  });

  test('POST orden usa estado y total por defecto', async () => {
    pool.query.mockResolvedValueOnce([{ insertId: 4 }]);
    const res = await request(app)
      .post('/api/ordenes').set(ADMIN)
      .send({ bicicleta_id: 1, descripcion: 'Ajuste de frenos' });
    expect(res.status).toBe(201);
    expect(pool.query.mock.calls[0][1]).toEqual([1, 'Ajuste de frenos', 'recibida', 0]);
  });
});
