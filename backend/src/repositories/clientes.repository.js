const pool = require('../db/pool');

async function findAll() {
  const [rows] = await pool.query('SELECT * FROM clientes ORDER BY nombre ASC');
  return rows;
}

async function findById(id) {
  const [rows] = await pool.query('SELECT * FROM clientes WHERE id = ?', [id]);
  return rows[0] || null;
}

async function create({ nombre, telefono, email }) {
  const [result] = await pool.query(
    'INSERT INTO clientes (nombre, telefono, email) VALUES (?, ?, ?)',
    [nombre, telefono, email]
  );
  return result.insertId;
}

async function update(id, { nombre, telefono, email }) {
  const [result] = await pool.query(
    'UPDATE clientes SET nombre = ?, telefono = ?, email = ? WHERE id = ?',
    [nombre, telefono, email, id]
  );
  return result.affectedRows > 0;
}

async function remove(id) {
  const [result] = await pool.query('DELETE FROM clientes WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = { findAll, findById, create, update, remove };
