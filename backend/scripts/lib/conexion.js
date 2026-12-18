// Conexión a MySQL para los scripts de base de datos (usa la configuración de .env).
const mysql = require('mysql2/promise');
const { env, assertDbConfig } = require('../../src/config/env');

// Abre una conexión que admite varias sentencias por consulta (archivos .sql completos).
// Con usarBase=false no selecciona DB_NAME (sirve para crearla).
async function conectar({ usarBase = true } = {}) {
  assertDbConfig();
  return mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: usarBase ? env.db.name : undefined,
    charset: 'utf8mb4',
    allowPublicKeyRetrieval: env.db.permitirClavePublica,
    multipleStatements: true,
  });
}

module.exports = { conectar, mysql, env };
