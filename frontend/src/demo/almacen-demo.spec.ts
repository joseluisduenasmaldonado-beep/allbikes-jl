import { TestBed } from '@angular/core/testing';
import { NEGOCIO } from '../negocio/ficha';
import { AlmacenDemo, CLAVE_DATOS } from './almacen-demo';
import { datosIniciales } from './datos-iniciales';

const HOY = new Date(2026, 11, 26, 10, 0);

describe('datosIniciales', () => {
  const datos = datosIniciales(HOY, NEGOCIO.servicios);

  it('usa fechas cercanas al día de la visita, según la hora local', () => {
    const fechas = datos.reservas.map((r) => r.date);
    expect(fechas).toContain('2026-12-26');
    expect(fechas).toContain('2026-12-27');
    const nocturna = datosIniciales(new Date(2026, 11, 31, 23, 30), NEGOCIO.servicios);
    expect(nocturna.reservas.map((r) => r.date)).toContain('2026-12-31');
    expect(nocturna.reservas.map((r) => r.date)).toContain('2027-01-01');
  });

  it('nada quedó registrado en el futuro', () => {
    const fechas = [...datos.reservas, ...datos.mensajes, ...datos.clientes].map(
      (x) => x.created_at,
    );
    fechas.push(
      ...datos.ordenes.flatMap((o) => [o.fecha_ingreso, o.fecha_entrega ?? o.fecha_ingreso]),
    );
    expect(fechas.filter((f) => Date.parse(f) > HOY.getTime())).toEqual([]);
  });

  it('solo tiene correos de ejemplo y servicios de la ficha', () => {
    const correos = [...datos.reservas, ...datos.mensajes, ...datos.clientes].map((x) => x.email);
    expect(correos.filter((c) => c && !c.endsWith('@example.com'))).toEqual([]);
    const unSolo = datosIniciales(HOY, [{ nombre: 'Lavado', descripcion: '' }]);
    expect(new Set(unSolo.reservas.flatMap((r) => r.services))).toEqual(new Set(['Lavado']));
  });

  it('las relaciones existen', () => {
    const clientes = datos.clientes.map((c) => c.id);
    const bicicletas = datos.bicicletas.map((b) => b.id);
    expect(datos.bicicletas.every((b) => clientes.includes(b.cliente_id))).toBe(true);
    expect(datos.ordenes.every((o) => bicicletas.includes(o.bicicleta_id))).toBe(true);
  });
});

describe('AlmacenDemo', () => {
  const almacen = () => TestBed.inject(AlmacenDemo);

  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('conserva los cambios al recargar y los borra al reiniciar', () => {
    almacen().cambiar((d) => d.mensajes.pop());
    const quedan = almacen().leer().mensajes.length;
    TestBed.resetTestingModule();
    expect(almacen().leer().mensajes).toHaveLength(quedan);
    almacen().reiniciar();
    expect(almacen().leer().mensajes).toHaveLength(quedan + 1);
  });

  it('vuelve a empezar si lo guardado está dañado o es viejo', () => {
    for (const dañado of ['{', 'null', '[]', '{"creado":"2026-12-26"}']) {
      localStorage.setItem(CLAVE_DATOS, dañado);
      expect(almacen().leer().reservas.length, dañado).toBeGreaterThan(0);
    }
    vi.useFakeTimers({ now: HOY, toFake: ['Date'] });
    almacen().reiniciar();
    almacen().cambiar((d) => (d.reservas = []));
    vi.setSystemTime(new Date(2026, 11, 28));
    expect(almacen().leer().reservas).toHaveLength(0);
    vi.setSystemTime(new Date(2027, 0, 10));
    expect(
      almacen()
        .leer()
        .reservas.map((r) => r.date),
    ).toContain('2027-01-10');
  });

  it('funciona aunque el navegador no deje guardar', () => {
    const bloqueado = () => {
      throw new DOMException('bloqueado', 'SecurityError');
    };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(bloqueado);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(bloqueado);
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(bloqueado);
    almacen().cambiar((d) => (d.mensajes = []));
    expect(almacen().leer().mensajes).toEqual([]);
    almacen().reiniciar();
    expect(almacen().leer().mensajes.length).toBeGreaterThan(0);
  });
});
