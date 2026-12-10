const pool = require('../db/pool');

async function create({ name, email, message }) {
  const [result] = await pool.query(
    'INSERT INTO contactos (name, email, message) VALUES (?, ?, ?)',
    [name, email, message]
  );
  return result.insertId;
}

async function findAll() {
  const [rows] = await pool.query('SELECT * FROM contactos ORDER BY created_at DESC');
  return rows;
}

module.exports = { create, findAll };
