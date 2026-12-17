// Administra los usuarios del panel desde la terminal (la API no permite crear usuarios:
// así nadie puede registrarse solo desde internet).
//
//   npm run usuarios -- crear                 pide nombre, correo y contraseña (oculta)
//   npm run usuarios -- listar                usuarios, si están activos y su último acceso
//   npm run usuarios -- clave <correo>        pone una contraseña nueva y cierra sus sesiones
//   npm run usuarios -- desactivar <correo>   le impide entrar y cierra sus sesiones
//   npm run usuarios -- activar <correo>
//   npm run usuarios -- accesos               últimos 20 intentos de inicio de sesión
const readline = require('node:readline');
const { conectar, env } = require('./lib/conexion');
const { cifrarClave } = require('../src/utils/sesion');
const { validarClaveNueva, validarUsuarioNuevo } = require('../src/validators/usuarios.validator');

const AYUDA = `Uso: npm run usuarios -- <crear | listar | clave <correo> | desactivar <correo> | activar <correo> | accesos>`;

// Lee las respuestas de la terminal. Con `oculto`, no muestra lo que se escribe (contraseñas).
function crearPreguntas() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
  let silenciar = false;
  const escribir = rl._writeToOutput?.bind(rl);
  if (escribir) {
    rl._writeToOutput = (texto) => {
      if (!silenciar || texto.includes('\n') || texto.includes('\r')) escribir(silenciar ? '\n' : texto);
    };
  }
  // Si stdin no es una terminal (respuestas por tubería), se guardan las líneas en cola.
  const lineas = [];
  const esperando = [];
  rl.on('line', (linea) => (esperando.length ? esperando.shift()(linea) : lineas.push(linea)));
  const preguntar = (texto, { oculto = false } = {}) => {
    process.stdout.write(texto);
    silenciar = oculto;
    return new Promise((resolver) => {
      const responder = (linea) => {
        silenciar = false;
        if (oculto && !process.stdin.isTTY) process.stdout.write('\n');
        resolver(linea);
      };
      if (lineas.length) responder(lineas.shift());
      else esperando.push(responder);
    });
  };
  return { preguntar, cerrar: () => rl.close() };
}

function normalizarCorreo(correo) {
  return String(correo || '').trim().toLowerCase();
}

async function pedirClave(preguntar, email) {
  for (let intento = 0; intento < 3; intento++) {
    const clave = await preguntar('Contraseña (mínimo 12 caracteres, no se ve al escribir): ', { oculto: true });
    const error = validarClaveNueva(clave, { email });
    if (error) {
      console.log(`  ✖ ${error}`);
      continue;
    }
    const repetida = await preguntar('Repite la contraseña: ', { oculto: true });
    if (repetida === clave) return clave;
    console.log('  ✖ Las contraseñas no coinciden.');
  }
  throw new Error('Demasiados intentos. Vuelve a ejecutar el comando.');
}

async function crear(conn, preguntar) {
  const nombre = (await preguntar('Nombre: ')).trim();
  const email = normalizarCorreo(await preguntar('Correo: '));
  const error = validarUsuarioNuevo({ nombre, email });
  if (error) throw new Error(error);
  const [existe] = await conn.query('SELECT id FROM usuarios WHERE email = ?', [email]);
  if (existe.length) throw new Error(`Ya existe un usuario con el correo ${email}.`);
  const hash = await cifrarClave(await pedirClave(preguntar, email));
  await conn.query('INSERT INTO usuarios (nombre, email, password_hash) VALUES (?, ?, ?)', [nombre, email, hash]);
  console.log(`✔ Usuario ${email} creado. Ya puede entrar en /admin.`);
}

async function listar(conn) {
  const [filas] = await conn.query(
    'SELECT nombre, email, activo, ultimo_acceso, created_at FROM usuarios ORDER BY nombre'
  );
  if (!filas.length) return console.log('No hay usuarios. Crea uno con: npm run usuarios -- crear');
  console.table(filas.map((u) => ({
    nombre: u.nombre,
    correo: u.email,
    activo: u.activo ? 'sí' : 'no',
    'último acceso': u.ultimo_acceso ? new Date(u.ultimo_acceso).toLocaleString('es-CO') : '—',
  })));
}

async function buscar(conn, correo) {
  const email = normalizarCorreo(correo);
  if (!email) throw new Error(`Falta el correo. ${AYUDA}`);
  const [filas] = await conn.query('SELECT id, email FROM usuarios WHERE email = ?', [email]);
  if (!filas.length) throw new Error(`No existe un usuario con el correo ${email}.`);
  return filas[0];
}

async function cambiarClave(conn, preguntar, correo) {
  const usuario = await buscar(conn, correo);
  const hash = await cifrarClave(await pedirClave(preguntar, usuario.email));
  await conn.query(
    'UPDATE usuarios SET password_hash = ?, sesion_version = sesion_version + 1 WHERE id = ?',
    [hash, usuario.id]
  );
  console.log(`✔ Contraseña de ${usuario.email} cambiada. Sus sesiones abiertas se cerraron.`);
}

async function cambiarActivo(conn, correo, activo) {
  const usuario = await buscar(conn, correo);
  await conn.query(
    'UPDATE usuarios SET activo = ?, sesion_version = sesion_version + 1 WHERE id = ?',
    [activo ? 1 : 0, usuario.id]
  );
  console.log(activo
    ? `✔ ${usuario.email} puede volver a entrar.`
    : `✔ ${usuario.email} ya no puede entrar y sus sesiones se cerraron.`);
}

async function accesos(conn) {
  const [filas] = await conn.query(
    'SELECT email, ip, exito, motivo, created_at FROM registro_accesos ORDER BY id DESC LIMIT 20'
  );
  if (!filas.length) return console.log('Todavía no hay intentos de inicio de sesión.');
  console.table(filas.map((a) => ({
    fecha: new Date(a.created_at).toLocaleString('es-CO'),
    correo: a.email,
    ip: a.ip,
    resultado: a.exito ? 'entró' : a.motivo,
  })));
}

async function main() {
  const [orden, argumento] = process.argv.slice(2);
  if (!orden) {
    console.log(AYUDA);
    return;
  }
  const conn = await conectar();
  const { preguntar, cerrar } = crearPreguntas();
  try {
    console.log(`Base de datos: "${env.db.name}"`);
    if (orden === 'crear') await crear(conn, preguntar);
    else if (orden === 'listar') await listar(conn);
    else if (orden === 'clave') await cambiarClave(conn, preguntar, argumento);
    else if (orden === 'desactivar') await cambiarActivo(conn, argumento, false);
    else if (orden === 'activar') await cambiarActivo(conn, argumento, true);
    else if (orden === 'accesos') await accesos(conn);
    else throw new Error(`Orden desconocida "${orden}". ${AYUDA}`);
  } finally {
    cerrar();
    await conn.end();
  }
}

main().catch((err) => {
  const sinTabla = err.code === 'ER_NO_SUCH_TABLE';
  console.error(`✖ ${sinTabla ? 'Falta la tabla de usuarios: aplica antes npm run db:migrate' : err.message}`);
  process.exit(1);
});
