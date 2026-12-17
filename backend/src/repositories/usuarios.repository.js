const pool = require('../db/pool');

// Datos que necesita el inicio de sesión (incluye el hash: no devolverlo nunca al cliente).
async function findByEmail(email) {
  const [rows] = await pool.query(
    'SELECT id, nombre, email, password_hash, activo, sesion_version FROM usuarios WHERE email = ?',
    [email]
  );
  return rows[0] || null;
}

// Lo que se comprueba en cada petición del panel: que siga activo y con la misma versión de sesión.
async function findParaSesion(id) {
  const [rows] = await pool.query(
    'SELECT id, nombre, email, activo, sesion_version FROM usuarios WHERE id = ?',
    [id]
  );
  return rows[0] || null;
}

async function findHash(id) {
  const [rows] = await pool.query('SELECT password_hash FROM usuarios WHERE id = ?', [id]);
  return rows[0]?.password_hash ?? null;
}

async function marcarAcceso(id) {
  await pool.query('UPDATE usuarios SET ultimo_acceso = NOW() WHERE id = ?', [id]);
}

// Cambiar la contraseña sube la versión de sesión: se cierran las demás sesiones abiertas.
async function cambiarClave(id, hash) {
  const [result] = await pool.query(
    'UPDATE usuarios SET password_hash = ?, sesion_version = sesion_version + 1 WHERE id = ?',
    [hash, id]
  );
  return result.affectedRows > 0;
}

async function registrarAcceso({ usuarioId, email, ip, exito, motivo }) {
  await pool.query(
    'INSERT INTO registro_accesos (usuario_id, email, ip, exito, motivo) VALUES (?, ?, ?, ?, ?)',
    [usuarioId, email.slice(0, 100), ip ? ip.slice(0, 45) : null, exito ? 1 : 0, motivo]
  );
}

async function ultimosAccesos(limite = 50) {
  const [rows] = await pool.query(
    `SELECT id, email, ip, exito, motivo, created_at
     FROM registro_accesos ORDER BY created_at DESC, id DESC LIMIT ?`,
    [limite]
  );
  return rows;
}

module.exports = {
  findByEmail,
  findParaSesion,
  findHash,
  marcarAcceso,
  cambiarClave,
  registrarAcceso,
  ultimosAccesos,
};
