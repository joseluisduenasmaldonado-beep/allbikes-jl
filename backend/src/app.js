// Construye la aplicación Express sin abrir el puerto, para poder probarla con Supertest.
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const cors = require('cors');
const { env } = require('./config/env');
const pool = require('./db/pool');
const routes = require('./routes');
const { cabeceras, limitarHealth } = require('./middlewares/seguridad');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.set('trust proxy', env.trustProxy);
app.use(cabeceras);
app.use(cors({ origin: env.corsOrigin }));
// Los formularios son pequeños: un cuerpo mayor se rechaza con 413.
app.use(express.json({ limit: '20kb' }));
// Express 5 deja req.body en undefined si no llega JSON: con un objeto vacío los
// validadores responden 400 ("falta el nombre"…) en lugar de fallar con un 500.
app.use((req, res, next) => {
  req.body ??= {};
  next();
});

// Estado del servicio y de la conexión a MySQL (503 si la base no responde, 429 si se abusa).
app.get('/api/health', limitarHealth, async (req, res) => {
  const timestamp = new Date().toISOString();
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'ok', timestamp });
  } catch {
    res.status(503).json({ status: 'error', db: 'sin conexión', timestamp });
  }
});

app.use('/api', routes);

// Si existe el frontend compilado, se sirve desde el mismo dominio (la API queda bajo /api).
const indexHtml = path.join(env.frontendDist, 'index.html');
if (fs.existsSync(indexHtml)) {
  app.use(express.static(env.frontendDist, { index: false, maxAge: '7d' }));
  // Cualquier otra ruta GET que no sea de la API devuelve la aplicación de Angular.
  app.get(/^\/(?!api(\/|$)).*/, (req, res) => {
    res.set('Cache-Control', 'no-cache');
    // Con "root", Express 5 solo revisa la parte relativa ("index.html"): si la ruta absoluta
    // pasa por una carpeta que empieza con punto (p. ej. .claude/), sendFile daría 404.
    res.sendFile('index.html', { root: env.frontendDist });
  });
}

app.use(notFound);
app.use(errorHandler);

module.exports = app;
