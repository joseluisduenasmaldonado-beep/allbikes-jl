const pool = require('../db/pool');

// Incluye el nombre del cliente dueño.
async function findAll() {
  const [rows] = await pool.query(
    `SELECT b.*, c.nombre AS cliente
     FROM bicicletas b
     JOIN clientes c ON c.id = b.cliente_id
     ORDER BY b.marca, b.modelo`
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.query('SELECT * FROM bicicletas WHERE id = ?', [id]);
  return rows[0] || null;
}

async function create({ cliente_id, marca, modelo, color, anio }) {
  const [result] = await pool.query(
    `INSERT INTO bicicletas (cliente_id, marca, modelo, color, anio)
     VALUES (?, ?, ?, ?, ?)`,
    [cliente_id, marca, modelo, color, anio]
  );
  return result.insertId;
}

async function update(id, { cliente_id, marca, modelo, color, anio }) {
  const [result] = await pool.query(
    `UPDATE bicicletas
     SET cliente_id = ?, marca = ?, modelo = ?, color = ?, anio = ?
     WHERE id = ?`,
    [cliente_id, marca, modelo, color, anio, id]
  );
  return result.affectedRows > 0;
}

async function remove(id) {
  const [result] = await pool.query('DELETE FROM bicicletas WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = { findAll, findById, create, update, remove };
