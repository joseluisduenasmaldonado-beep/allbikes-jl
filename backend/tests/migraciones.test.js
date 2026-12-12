// Pruebas de la lógica del registro de migraciones (no necesita base de datos).
const fs = require('node:fs');
const path = require('node:path');
const {
  NOMBRE_MIGRACION,
  ordenarMigraciones,
  pendientes,
  resolverNombre,
} = require('../scripts/lib/migraciones');

const archivos = ['002_usuarios.sql', 'LEEME.md', '001_reserva_servicios_y_taller.sql', '010_extra.sql'];

describe('registro de migraciones', () => {
  test('ordena por número e ignora archivos que no son migraciones', () => {
    expect(ordenarMigraciones(archivos)).toEqual([
      '001_reserva_servicios_y_taller.sql',
      '002_usuarios.sql',
      '010_extra.sql',
    ]);
  });

  test('pendientes excluye las ya aplicadas y respeta el orden', () => {
    expect(pendientes(archivos, ['001_reserva_servicios_y_taller.sql'])).toEqual([
      '002_usuarios.sql',
      '010_extra.sql',
    ]);
    expect(pendientes(archivos, ordenarMigraciones(archivos))).toEqual([]);
  });

  test('resuelve el nombre por número, por nombre o por ruta', () => {
    expect(resolverNombre('001', archivos)).toBe('001_reserva_servicios_y_taller.sql');
    expect(resolverNombre('002_usuarios', archivos)).toBe('002_usuarios.sql');
    expect(resolverNombre('../database/migrations/010_extra.sql', archivos)).toBe('010_extra.sql');
    expect(resolverNombre('999', archivos)).toBeNull();
    expect(resolverNombre('', archivos)).toBeNull();
  });

  test('todas las migraciones del repositorio siguen la convención NNN_descripcion.sql', () => {
    const carpeta = path.resolve(__dirname, '../../database/migrations');
    const sql = fs.readdirSync(carpeta).filter((a) => a.endsWith('.sql'));
    expect(sql.length).toBeGreaterThan(0);
    for (const a of sql) expect(a).toMatch(NOMBRE_MIGRACION);
  });
});
