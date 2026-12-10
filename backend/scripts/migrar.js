// Aplica las migraciones pendientes de database/migrations y las anota en la tabla `migraciones`.
//
//   node scripts/migrar.js                    aplica las pendientes, en orden
//   node scripts/migrar.js --estado           lista aplicadas y pendientes, sin cambiar nada
//   node scripts/migrar.js --marcar <001>     registra una migración como aplicada SIN ejecutarla
//                                             (para bases migradas antes de existir el registro)
//   node scripts/migrar.js --marcar-todas     registra todas (lo usa db:schema: schema.sql ya
//                                             contiene el resultado de todas las migraciones)
//
// Las sentencias DDL de MySQL no son transaccionales: si una migración falla a medias, no se
// registra y hay que restaurar el respaldo antes de reintentar.
const fs = require('node:fs');
const path = require('node:path');
const { conectar, env } = require('./lib/conexion');
const { ordenarMigraciones, pendientes, resolverNombre } = require('./lib/migraciones');

const CARPETA = path.resolve(__dirname, '../../database/migrations');
let aplicando = null; // migración en curso, para el mensaje de error

const CREAR_REGISTRO = `
  CREATE TABLE IF NOT EXISTS migraciones (
    nombre       VARCHAR(255) PRIMARY KEY,
    aplicada_en  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`;

async function leerAplicadas(conn) {
  await conn.query(CREAR_REGISTRO);
  const [filas] = await conn.query('SELECT nombre, aplicada_en FROM migraciones ORDER BY nombre');
  return filas;
}

async function registrar(conn, nombre) {
  await conn.query('INSERT IGNORE INTO migraciones (nombre) VALUES (?)', [nombre]);
}

async function main() {
  const [opcion, argumento] = process.argv.slice(2);
  const archivos = ordenarMigraciones(fs.readdirSync(CARPETA));
  const conn = await conectar();
  try {
    const aplicadas = await leerAplicadas(conn);
    const faltan = pendientes(archivos, aplicadas.map((f) => f.nombre));

    if (opcion === '--estado') {
      console.log(`Base "${env.db.name}":`);
      for (const f of aplicadas) console.log(`  ✔ ${f.nombre}  (${f.aplicada_en.toLocaleString('es-CO')})`);
      for (const a of faltan) console.log(`  · ${a}  (pendiente)`);
      if (archivos.length === 0) console.log('  (no hay migraciones)');
      return;
    }

    if (opcion === '--marcar' || opcion === '--marcar-todas') {
      const objetivo = opcion === '--marcar-todas' ? faltan : [resolverNombre(argumento || '', archivos)];
      if (objetivo[0] === null) throw new Error(`No existe la migración "${argumento}" en ${CARPETA}`);
      for (const nombre of objetivo) {
        await registrar(conn, nombre);
        console.log(`✔ ${nombre} registrada como aplicada (no se ejecutó).`);
      }
      if (objetivo.length === 0) console.log('Nada que registrar: todas figuran como aplicadas.');
      return;
    }

    if (opcion) throw new Error(`Opción desconocida "${opcion}". Usa --estado, --marcar <NNN> o --marcar-todas.`);

    if (faltan.length === 0) {
      console.log(`La base "${env.db.name}" está al día: no hay migraciones pendientes.`);
      return;
    }
    for (const nombre of faltan) {
      aplicando = nombre;
      console.log(`→ Aplicando ${nombre}…`);
      await conn.query(fs.readFileSync(path.join(CARPETA, nombre), 'utf8'));
      await registrar(conn, nombre);
      console.log(`✔ ${nombre} aplicada.`);
      aplicando = null;
    }
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error(`✖ ${err.message}`);
  if (aplicando) {
    console.error(`  ${aplicando} pudo quedar a medias y NO se registró: restaura el respaldo antes de reintentar.`);
  }
  process.exit(1);
});
