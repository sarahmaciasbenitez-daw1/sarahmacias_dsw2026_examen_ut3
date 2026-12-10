// GET /health/live: comprueba que el servidor está vivo.
// El body es EXACTAMENTE { "status": "live" }, sin más campos.

import { Router } from 'express';

export const healthRouter = Router();

healthRouter.get('/live', (_req, res) => {
  res.status(200).json({ status: 'live' });
});