import type { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'node:crypto';
import { env } from '../config/env.js';

// Añade la propiedad requestId al tipo Request de Express para que
// TypeScript la reconozca en todo el proyecto.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      requestId: string;
    }
  }
}

// Asigna un identificador único a cada petición. Sirve para seguir una misma
// petición a través de todos los logs.
export function requestId(req: Request, _res: Response, next: NextFunction): void {
  req.requestId = randomUUID();
  // EXAMEN UT3: log solo con DEPURACION=1
  if (env.DEPURACION == 1) console.log('[1] requestId', req.requestId);
  next(); // pasa al siguiente middleware
}