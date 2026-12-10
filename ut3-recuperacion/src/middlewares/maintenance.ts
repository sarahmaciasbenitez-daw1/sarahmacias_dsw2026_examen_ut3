import { env } from '../config/env.js';
import type { Request, Response } from 'express';

export function notFound(req: Request, res: Response): void {
  if (env.MANTENIMIENTO === 1) {
    console.log('[notFound]', req.requestId, req.method, req.path);
  }
  
  res.status(503).json({
    error: 'MAINTENANCE',
    message: `Service temporarily unavailable: ${req.method} ${req.path}`,
  });
}
