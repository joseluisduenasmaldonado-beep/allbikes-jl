const mysql = require('mysql2/promise');
const { env, assertDbConfig } = require('../config/env');

assertDbConfig();

const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.name,
  charset: 'utf8mb4',
  allowPublicKeyRetrieval: env.db.permitirClavePublica,
  // Devuelve DATE como 'AAAA-MM-DD' (sin conversión a zona horaria).
  dateStrings: ['DATE'],
  waitForConnections: true,
  connectionLimit: 10,
});

module.exports = pool;
