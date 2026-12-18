// Inicio de sesión del panel, cambio de contraseña y validación de contraseñas nuevas.
jest.mock('../src/db/pool', () => ({ query: jest.fn(), getConnection: jest.fn() }));
jest.mock('../src/repositories/usuarios.repository');

const bcrypt = require('bcryptjs');
const request = require('supertest');
const usuarios = require('../src/repositories/usuarios.repository');
const app = require('../src/app');
const { leerSesion } = require('../src/utils/sesion');
const { validarClaveNueva } = require('../src/validators/usuarios.validator');
const { USUARIO, cabeceraAdmin } = require('./helpers/sesion');

const CLAVE = 'una clave larga de prueba';
// Costo bajo para que las pruebas sean rápidas (bcrypt compara con el costo guardado en el hash).
const HASH = bcrypt.hashSync(CLAVE, 4);
const CUENTA = { ...USUARIO, password_hash: HASH };

beforeEach(() => {
  usuarios.findParaSesion.mockResolvedValue(USUARIO);
  usuarios.registrarAcceso.mockResolvedValue();
  usuarios.marcarAcceso.mockResolvedValue();
});

const entrar = (datos) => request(app).post('/api/auth/login').send(datos);

describe('POST /api/auth/login', () => {
  test('con correo y contraseña correctos entrega un token válido sin datos sensibles', async () => {
    usuarios.findByEmail.mockResolvedValueOnce(CUENTA);
    const res = await entrar({ email: '  Admin@Pruebas.co ', password: CLAVE });
    expect(res.status).toBe(200);
    expect(usuarios.findByEmail).toHaveBeenCalledWith('admin@pruebas.co');
    expect(res.body.usuario).toEqual({ id: 1, nombre: 'Admin Pruebas', email: 'admin@pruebas.co' });
    expect(JSON.stringify(res.body)).not.toMatch(/password|hash|\$2[aby]\$/);
    expect(leerSesion(res.body.token)).toEqual({ id: 1, version: 0 });
    const horas = (new Date(res.body.expira) - Date.now()) / 3600000;
    expect(horas).toBeGreaterThan(7.9);
    expect(horas).toBeLessThanOrEqual(8);
    expect(usuarios.marcarAcceso).toHaveBeenCalledWith(1);
    expect(usuarios.registrarAcceso).toHaveBeenCalledWith(expect.objectContaining({ exito: true, motivo: 'ok' }));
  });

  test.each([
    ['contraseña incorrecta', CUENTA, 'otra clave cualquiera', 'clave_incorrecta'],
    ['correo inexistente', null, CLAVE, 'usuario_inexistente'],
    ['usuario desactivado', { ...CUENTA, activo: 0 }, CLAVE, 'usuario_inactivo'],
  ])('%s: 401 con el mismo mensaje y queda registrado', async (_caso, cuenta, clave, motivo) => {
    usuarios.findByEmail.mockResolvedValueOnce(cuenta);
    const res = await entrar({ email: 'admin@pruebas.co', password: clave });
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Correo o contraseña incorrectos.' });
    expect(res.body.token).toBeUndefined();
    expect(usuarios.registrarAcceso).toHaveBeenCalledWith(expect.objectContaining({ exito: false, motivo }));
    expect(usuarios.marcarAcceso).not.toHaveBeenCalled();
  });

  test('datos incompletos o una contraseña enorme devuelven 400 sin consultar la base', async () => {
    for (const datos of [{}, { email: 'no-es-correo', password: 'x' }, { email: 'a@b.co' }, { email: 'a@b.co', password: 'x'.repeat(100) }]) {
      const res = await entrar(datos);
      expect(res.status).toBe(400);
    }
    expect(usuarios.findByEmail).not.toHaveBeenCalled();
  });
});

describe('sesión en curso', () => {
  test('GET /api/auth/yo devuelve el usuario de la sesión', async () => {
    const res = await request(app).get('/api/auth/yo').set(cabeceraAdmin());
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: 1, nombre: 'Admin Pruebas', email: 'admin@pruebas.co' });
  });

  test.each([
    ['desactivado', { ...USUARIO, activo: 0 }],
    ['con la contraseña cambiada (otra versión de sesión)', { ...USUARIO, sesion_version: 1 }],
    ['borrado', null],
  ])('un token de un usuario %s ya no sirve', async (_caso, enBase) => {
    usuarios.findParaSesion.mockResolvedValueOnce(enBase);
    const res = await request(app).get('/api/auth/yo').set(cabeceraAdmin());
    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/sesión terminó/);
  });

  test('GET /api/auth/accesos lista los últimos intentos', async () => {
    usuarios.ultimosAccesos.mockResolvedValueOnce([{ id: 1, email: 'admin@pruebas.co', exito: 1, motivo: 'ok' }]);
    const res = await request(app).get('/api/auth/accesos').set(cabeceraAdmin());
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });
});

describe('POST /api/auth/cambiar-clave', () => {
  const cambiar = (datos) => request(app).post('/api/auth/cambiar-clave').set(cabeceraAdmin()).send(datos);

  test('con la contraseña actual correcta guarda un hash nuevo y entrega una sesión nueva', async () => {
    usuarios.findHash.mockResolvedValueOnce(HASH);
    usuarios.cambiarClave.mockResolvedValueOnce(true);
    const res = await cambiar({ actual: CLAVE, nueva: 'otra clave larga y nueva' });
    expect(res.status).toBe(200);
    const [id, hashNuevo] = usuarios.cambiarClave.mock.calls[0];
    expect(id).toBe(1);
    expect(await bcrypt.compare('otra clave larga y nueva', hashNuevo)).toBe(true);
    expect(leerSesion(res.body.token)).toEqual({ id: 1, version: 1 });
  });

  test('con la contraseña actual incorrecta responde 400 (no cierra la sesión)', async () => {
    usuarios.findHash.mockResolvedValueOnce(HASH);
    const res = await cambiar({ actual: 'no es la clave', nueva: 'otra clave larga y nueva' });
    expect(res.status).toBe(400);
    expect(usuarios.cambiarClave).not.toHaveBeenCalled();
  });

  test('rechaza una contraseña nueva débil o igual a la actual', async () => {
    for (const nueva of ['corta', CLAVE, 'admin@pruebas.co']) {
      const res = await cambiar({ actual: CLAVE, nueva });
      expect(res.status).toBe(400);
    }
    expect(usuarios.findHash).not.toHaveBeenCalled();
  });

  test('sin sesión responde 401', async () => {
    const res = await request(app).post('/api/auth/cambiar-clave').send({ actual: CLAVE, nueva: 'otra clave larga y nueva' });
    expect(res.status).toBe(401);
  });
});

describe('validarClaveNueva', () => {
  test('pide 12 caracteres, máximo 72 bytes y distinta del correo', () => {
    expect(validarClaveNueva('corta')).toMatch(/12/);
    expect(validarClaveNueva('ñ'.repeat(40))).toMatch(/72/);
    expect(validarClaveNueva(' '.repeat(12))).toMatch(/espacios/);
    expect(validarClaveNueva('Admin@Pruebas.co', { email: 'admin@pruebas.co' })).toMatch(/correo/);
    expect(validarClaveNueva('una frase larga que recuerdo')).toBeNull();
  });
});
