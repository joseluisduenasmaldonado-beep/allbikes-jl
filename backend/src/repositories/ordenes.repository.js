const pool = require('../db/pool');

// Incluye datos de la bicicleta y del cliente.
async function findAll() {
  const [rows] = await pool.query(
    `SELECT o.*, b.marca, b.modelo, c.nombre AS cliente
     FROM ordenes_trabajo o
     JOIN bicicletas b ON b.id = o.bicicleta_id
     JOIN clientes c ON c.id = b.cliente_id
     ORDER BY o.fecha_ingreso DESC`
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.query('SELECT * FROM ordenes_trabajo WHERE id = ?', [id]);
  return rows[0] || null;
}

async function create({ bicicleta_id, descripcion, estado, total }) {
  const [result] = await pool.query(
    `INSERT INTO ordenes_trabajo (bicicleta_id, descripcion, estado, total)
     VALUES (?, ?, ?, ?)`,
    [bicicleta_id, descripcion, estado, total]
  );
  return result.insertId;
}

// Al marcarla como entregada registra la fecha de entrega.
async function updateEstado(id, estado) {
  const [result] = await pool.query(
    `UPDATE ordenes_trabajo
     SET estado = ?,
         fecha_entrega = IF(? = 'entregada', NOW(), fecha_entrega)
     WHERE id = ?`,
    [estado, estado, id]
  );
  return result.affectedRows > 0;
}

async function remove(id) {
  const [result] = await pool.query('DELETE FROM ordenes_trabajo WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = { findAll, findById, create, updateEstado, remove };
