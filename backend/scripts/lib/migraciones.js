// Lógica pura del registro de migraciones (sin base de datos), para poder probarla.

// Nombre válido: tres dígitos, guion bajo y descripción, con extensión .sql (001_algo.sql).
const NOMBRE_MIGRACION = /^\d{3}_[a-z0-9_]+\.sql$/;

// Filtra los archivos que son migraciones y los ordena por su número.
function ordenarMigraciones(archivos) {
  return archivos.filter((a) => NOMBRE_MIGRACION.test(a)).sort();
}

// Devuelve las migraciones que existen en disco y todavía no se registraron como aplicadas.
function pendientes(archivos, aplicadas) {
  const hechas = new Set(aplicadas);
  return ordenarMigraciones(archivos).filter((a) => !hechas.has(a));
}

// Acepta "001", "001_algo" o "001_algo.sql" (o una ruta) y devuelve el archivo que coincide.
function resolverNombre(entrada, archivos) {
  const base = String(entrada).split(/[\\/]/).pop();
  const migraciones = ordenarMigraciones(archivos);
  const exacta = migraciones.find((a) => a === base || a === `${base}.sql`);
  if (exacta) return exacta;
  if (/^\d{3}$/.test(base)) return migraciones.find((a) => a.startsWith(`${base}_`)) || null;
  return null;
}

module.exports = { NOMBRE_MIGRACION, ordenarMigraciones, pendientes, resolverNombre };
