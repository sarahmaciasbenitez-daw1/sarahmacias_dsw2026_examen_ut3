import type { Request, Response } from 'express';
import { env } from '../config/env.js';

// Se ejecuta solo cuando ninguna ruta ha respondido: devuelve un 404.
export function notFound(req: Request, res: Response): void {
  // EXAMEN UT3: log solo con DEPURACION=1
  if (env.DEPURACION == 1) console.log('[notFound]', req.requestId, req.method, req.path);

  res.status(404).json({
    error: 'NOT_FOUND',
    message: `Route not found: ${req.method} ${req.path}`,
  });
}