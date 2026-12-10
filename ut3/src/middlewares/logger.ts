import type { Request, Response, NextFunction } from 'express';
import { env } from '../config/env.js';

// Registra cada petición: método, ruta, estado y tiempo que ha tardado.
export function logger(req: Request, res: Response, next: NextFunction): void {
  // EXAMEN UT3: log de entrada solo con DEPURACION=1
  if (env.DEPURACION == 1) console.log('[2] logger: entrada', req.requestId);

  const start = performance.now(); // empieza a medir cuánto tarda la petición

  // 'finish' se dispara cuando la respuesta ya se ha enviado al cliente,
  // después de pasar por todos los middlewares y handlers.
  res.on('finish', () => {
    const duration = Math.round(performance.now() - start);
    const entry = {
      requestId: req.requestId,
      method: req.method,
      path: req.path,
      status: res.statusCode,
      durationMs: duration,
      timestamp: new Date().toISOString(),
    };
    // EXAMEN UT3: la línea JSON final también es un console.log, así que
    // también va controlada por DEPURACION
    if (env.DEPURACION == 1) console.log(JSON.stringify(entry));
  });

  next();
}