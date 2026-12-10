import type { NextFunction, Request, Response } from 'express';

import { env } from '../config/env.js';
import { AppError } from '../errors/AppError.js';
import { AppErrorDescription } from '../errors/AppErrorDescription.js';

// Manejador central de errores. Express lo reconoce porque tiene CUATRO
// parámetros. `_next` no se usa, pero debe estar: con tres parámetros Express
// lo trataría como un middleware normal y nunca le pasaría los errores.
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  const isProduction = env.NODE_ENV === 'production';

  // EXAMEN UT3: console.log controlado por DEPURACION
  if (env.DEPURACION == 1) console.log('[errorHandler]', req.requestId, err.message);

  // EXAMEN UT3: el console.error se CONSERVA siempre, sin if. Los errores
  // se registran aunque DEPURACION valga 0.
  console.error(
    JSON.stringify({
      requestId: req.requestId,
      error: err.message,
      stack: isProduction ? undefined : err.stack, // sin stack en producción
    }),
  );

  // Errores esperados: los lanzamos a propósito (400, 404...).
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.code ?? 'ERROR', message: err.message });
    return;
  }

  // EXAMEN UT3: el handler reconoce el nuevo tipo con instanceof.
  // Con new AppErrorDescription(400, 'Description must not contain ERROR',
  // 'INVALID_DESCRIPTION') responde 400 con el cuerpo que pide el enunciado.
  if (err instanceof AppErrorDescription) {
    res.status(err.statusCode).json({ error: err.code ?? 'ERROR', message: err.message });
    return;
  }

  // express.json() lanza un SyntaxError cuando el body no es un JSON válido.
  // Es culpa del cliente, así que es un 400, no un 500.
  // EXAMEN UT3: este caso es DISTINTO del de la descripción "ERROR", por eso
  // tiene su propio código (INVALID_JSON) y no INVALID_DESCRIPTION.
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ error: 'INVALID_JSON', message: 'Request body is not valid JSON' });
    return;
  }

  // Cualquier otro error es inesperado: 500, sin detalles internos en producción.
  res.status(500).json({
    error: 'INTERNAL_ERROR',
    message: isProduction ? 'An unexpected error occurred' : err.message,
  });
}