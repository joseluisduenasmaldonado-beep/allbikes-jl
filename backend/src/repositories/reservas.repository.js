// Acceso a datos de reservas. Solo SQL: sin validación ni HTTP.
const pool = require('../db/pool');

async function findAll() {
  const [reservas] = await pool.query(
    `SELECT id, name, phone, email, date, time, notes, estado, created_at
     FROM reservas
     ORDER BY created_at DESC`
  );
  if (reservas.length === 0) return [];

  const ids = reservas.map((r) => r.id);
  const [servicios] = await pool.query(
    'SELECT reserva_id, servicio FROM reserva_servicios WHERE reserva_id IN (?)',
    [ids]
  );

  const porReserva = new Map();
  for (const { reserva_id, servicio } of servicios) {
    if (!porReserva.has(reserva_id)) porReserva.set(reserva_id, []);
    porReserva.get(reserva_id).push(servicio);
  }

  return reservas.map((r) => ({ ...r, services: porReserva.get(r.id) || [] }));
}

// Crea la reserva y sus servicios en una sola transacción. Devuelve el id nuevo.
async function create({ name, phone, email, date, time, notes, services }) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
      `INSERT INTO reservas (name, phone, email, date, time, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, phone, email, date, time, notes]
    );
    const filas = services.map((s) => [result.insertId, s]);
    await conn.query('INSERT INTO reserva_servicios (reserva_id, servicio) VALUES ?', [filas]);
    await conn.commit();
    return result.insertId;
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

// Devuelven true si se modificó alguna fila.
async function updateEstado(id, estado) {
  const [result] = await pool.query('UPDATE reservas SET estado = ? WHERE id = ?', [estado, id]);
  return result.affectedRows > 0;
}

async function remove(id) {
  const [result] = await pool.query('DELETE FROM reservas WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = { findAll, create, updateEstado, remove };
