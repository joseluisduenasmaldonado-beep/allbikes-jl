// Ejecuta un archivo .sql contra la base configurada en .env.
//   node scripts/run-sql.js <archivo.sql> [--create-db]
// Con --create-db crea la base DB_NAME si no existe (para instalar el esquema).
const fs = require('node:fs');
const path = require('node:path');
const mysql = require('mysql2/promise');
const { env, assertDbConfig } = require('../src/config/env');

async function main() {
  const [archivo, ...flags] = process.argv.slice(2);
  if (!archivo) {
    console.error('Uso: node scripts/run-sql.js <archivo.sql> [--create-db]');
    process.exit(1);
  }
  assertDbConfig();
  const sql = fs.readFileSync(path.resolve(archivo), 'utf8');

  const conn = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    charset: 'utf8mb4',
    multipleStatements: true,
  });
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
