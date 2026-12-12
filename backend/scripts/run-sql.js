// Ejecuta un archivo .sql contra la base configurada en .env.
//   node scripts/run-sql.js <archivo.sql> [--create-db]
// Con --create-db crea la base DB_NAME si no existe (para instalar el esquema).
// Para migraciones usa scripts/migrar.js (npm run db:migrate), que lleva el registro.
const fs = require('node:fs');
const path = require('node:path');
const { conectar, mysql, env } = require('./lib/conexion');

async function main() {
  const [archivo, ...flags] = process.argv.slice(2);
  if (!archivo) {
    console.error('Uso: node scripts/run-sql.js <archivo.sql> [--create-db]');
    process.exit(1);
  }
  const sql = fs.readFileSync(path.resolve(archivo), 'utf8');

  const conn = await conectar({ usarBase: false });
  try {
    if (flags.includes('--create-db')) {
      await conn.query(
        `CREATE DATABASE IF NOT EXISTS ${mysql.escapeId(env.db.name)} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
    }
    await conn.query(`USE ${mysql.escapeId(env.db.name)}`);
    await conn.query(sql);
    console.log(`✔ Ejecutado ${path.basename(archivo)} en la base "${env.db.name}".`);
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error(`✖ ${err.message}`);
  process.exit(1);
});
