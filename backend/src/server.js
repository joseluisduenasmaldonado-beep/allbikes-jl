// Punto de entrada: valida la configuración, crea el pool y abre el puerto.
const { env } = require('./config/env');
require('./db/pool');
const app = require('./app');

app.listen(env.port, () => {
  console.log(`Backend corriendo en http://localhost:${env.port}`);
});
