const { isDate, isTime, isEmail, isPositiveInt, isNonEmptyString } = require('../src/validators/common');
const { validarReserva } = require('../src/validators/reservas.validator');
const { validarBicicleta } = require('../src/validators/bicicletas.validator');
const { validarOrden } = require('../src/validators/ordenes.validator');

describe('validadores comunes', () => {
  test('isDate acepta solo fechas reales AAAA-MM-DD', () => {
    expect(isDate('2026-02-28')).toBe(true);
    expect(isDate('2026-02-30')).toBe(false);
    expect(isDate('28/02/2026')).toBe(false);
  });

  test('isTime valida HH:MM de 24 horas', () => {
    expect(isTime('09:30')).toBe(true);
    expect(isTime('24:00')).toBe(false);
  });

  test('isEmail, isPositiveInt e isNonEmptyString', () => {
    expect(isEmail('ana@correo.com')).toBe(true);
    expect(isEmail('ana@correo')).toBe(false);
    expect(isEmail('  ana.perez@correo.com.co ')).toBe(true);
    for (const malo of ['@correo.com', 'ana@.com', 'ana@correo.', 'ana@@correo.com', 'a@b@c.com', 'ana perez@correo.com', 'ana@correo .com']) {
      expect(isEmail(malo)).toBe(false);
    }
    expect(isPositiveInt('5')).toBe(true);
    expect(isPositiveInt('0')).toBe(false);
    expect(isPositiveInt('abc')).toBe(false);
    expect(isNonEmptyString('   ')).toBe(false);
    expect(isNonEmptyString('abc', 2)).toBe(false);
  });

  test('isEmail responde rápido incluso con textos hechos para trabar expresiones regulares', () => {
    const inicio = performance.now();
    for (let n = 0; n < 200; n++) isEmail('!@!.' + '!.'.repeat(5000));
    expect(isEmail('!@!.' + '!.'.repeat(40))).toBe(true);
    expect(performance.now() - inicio).toBeLessThan(500);
  });
});

describe('validarReserva', () => {
  const base = {
    name: 'Ana',
    phone: '3001234567',
    email: 'ana@correo.com',
    services: ['Mantenimiento'],
    date: '2026-12-20',
  };

  test('acepta una reserva válida', () => {
    expect(validarReserva(base)).toBeNull();
  });

  test('exige al menos un servicio', () => {
    expect(validarReserva({ ...base, services: [] })).toMatch(/servicio/);
  });

  test('rechaza hora con formato inválido', () => {
    expect(validarReserva({ ...base, time: '9am' })).toMatch(/hora/);
  });
});

describe('validarBicicleta y validarOrden', () => {
  test('rechaza año fuera de rango', () => {
    expect(validarBicicleta({ cliente_id: 1, marca: 'Trek', anio: 1900 })).toMatch(/año/);
  });

  test('rechaza total negativo y estado desconocido', () => {
    expect(validarOrden({ bicicleta_id: 1, descripcion: 'Frenos', total: -1 })).toMatch(/total/);
    expect(validarOrden({ bicicleta_id: 1, descripcion: 'Frenos', estado: 'perdida' })).toMatch(/Estado/);
  });
});

describe('configuración de MySQL', () => {
  const { permitirClavePublica } = require('../src/config/env');

  test('pedir la clave pública de MySQL solo se permite en local, salvo que se fuerce', () => {
    expect(permitirClavePublica(undefined, 'localhost')).toBe(true);
    expect(permitirClavePublica(undefined, '127.0.0.1')).toBe(true);
    expect(permitirClavePublica(undefined, 'db.ejemplo.com')).toBe(false);
    expect(permitirClavePublica('false', 'localhost')).toBe(false);
    expect(permitirClavePublica('true', 'db.ejemplo.com')).toBe(true);
  });
});
