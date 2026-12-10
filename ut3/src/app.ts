// createApp() devuelve la aplicación Express ya configurada.
// Importar este fichero NO abre ningún puerto: el .listen() está en server.ts.
// Los middlewares se ejecutan en el orden en que se registran:
// requestId → logger → express.json → log JSON → routers → notFound → errorHandler.

import express from 'express';
import type { Application } from 'express';

import { errorHandler } from './middlewares/errorHandler.js';
import { logger } from './middlewares/logger.js';
import { notFound } from './middlewares/notFound.js';
import { requestId } from './middlewares/requestId.js';
import { articlesRouter } from './routes/articles.js';
import { healthRouter } from './routes/health.js';
import { env } from './config/env.js';

export function createApp(): Application {
  const app = express();

  app.use(requestId); // primero: así todo lo que va detrás puede leer req.requestId
  app.use(logger); // mide y registra cada petición
  app.use(express.json()); // convierte el body JSON en objeto (req.body)

  // Middleware que muestra el body ya procesado.
  app.use((req, _res, next) => {
    // EXAMEN UT3: este console.log solo se ejecuta si DEPURACION vale 1
    if (env.DEPURACION == 1) console.log('[3] JSON procesado', req.requestId, req.body);
    next();
  });

  app.use('/health', healthRouter); // GET /health/live
  app.use('/api/v1/articles', articlesRouter); // rutas de artículos

  app.use(notFound); // solo se llega aquí si ninguna ruta respondió (404)
  app.use(errorHandler); // siempre el último: recoge todos los errores

  return app;
}