// Punto de entrada: carga env → crea la app → abre el puerto TCP.
// Se importa env.js primero: al evaluarse ejecuta process.loadEnvFile(),
// así que si falta el .env el proceso muere antes de construir Express.

import { env } from './config/env.js';
import { createApp } from './app.js';

const app = createApp();

app.listen(env.PORT, () => {
  // EXAMEN UT3: este mensaje de arranque queda FUERA del control de DEPURACION
  // (el enunciado lo indica), por eso no lleva el if.
  console.log(`Listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
});