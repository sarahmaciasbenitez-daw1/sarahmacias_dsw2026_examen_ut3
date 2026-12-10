// Capa de controllers: lee req, valida la entrada a mano, llama al service
// y responde. Los errores se lanzan como AppError / AppErrorDescription y se
// entregan al errorHandler central con next(err).

import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/AppError.js';
import * as articlesService from '../services/articlesService.js';
import { AppErrorDescription } from '../errors/AppErrorDescription.js';
import { env } from '../config/env.js';

export function list(req: Request, res: Response, next: NextFunction): void {
  try {
    // req.query siempre llega como texto: el controller lo convierte a número.
    const page = Number(req.query.page ?? 1); // página (por defecto 1)
    const limit = Number(req.query.limit ?? 20); // elementos por página (por defecto 20)
    // EXAMEN UT3: nuevo parámetro de consulta opcional sinDescripcion.
    // Si no se envía vale 0, es decir, el listado se comporta como antes.
    const sinDescripcion = Number(req.query.sinDescripcion ?? 0);
    // EXAMEN UT3: se pasa sinDescripcion al service, que aplica el filtro
    res.json(articlesService.list(page, limit, sinDescripcion));
  } catch (err) {
    next(err);
  }
}

export function getById(req: Request, res: Response, next: NextFunction): void {
  try {
    const article = articlesService.getById(String(req.params.articleId));
    // Si no existe, lanzamos un 404 que recogerá el errorHandler
    if (!article) {
      throw new AppError(404, `Article with id '${req.params.articleId}' not found`, 'sinDescripcion');
    }
    res.json({ data: article });
  } catch (err) {
    next(err);
  }
}

export function create(req: Request, res: Response, next: NextFunction): void {
  // EXAMEN UT3: console.log controlado por DEPURACION
  if (env.DEPURACION == 1) console.log('[4] articlesController.create', req.requestId);
  try {
    // EXAMEN UT3: description es 'let' porque más abajo puede cambiar de valor
    let { title, description } = req.body;

    // El título es obligatorio y debe ser texto
    if (!title || typeof title !== 'string') {
      throw new AppError(400, 'Missing required field: title', 'BAD_REQUEST');
    }

    // EXAMEN UT3: descripción por defecto. Si no se envía (undefined), es una
    // cadena vacía o solo tiene espacios, se guarda "Sin descripción".
    if (typeof description === 'undefined' || (typeof description === 'string' && description.trim() === '')) {
      description = 'Sin descripción';
    }

    // EXAMEN UT3: si la descripción es EXACTAMENTE "ERROR" se lanza el nuevo error.
    // Se comprueba ANTES de llamar al service, así el artículo rechazado
    // NO se almacena. Se compara con === y sin trim ni mayúsculas (exacto).
    if (description === 'ERROR') {
      throw new AppErrorDescription(400, 'Description must not contain ERROR', 'INVALID_DESCRIPTION');
    }

    // Se crea el artículo. trim() quita espacios sobrantes al principio y al final.
    const article = articlesService.create(
      title.trim(),
      typeof description === 'string' ? description.trim() : '',
    );

    // EXAMEN UT3: console.log controlado por DEPURACION
    if (env.DEPURACION == 1) console.log('[5] Respuesta preparada: 201', req.requestId, { data: article });

    res.status(201).json({ data: article });
  } catch (err) {
    next(err); // cualquier error pasa al errorHandler
  }
}

export function update(req: Request, res: Response, next: NextFunction): void {
  try {
    const { title, description } = req.body;
    // EXAMEN UT3: ahora también se pasa description al service
    const article = articlesService.update(String(req.params.articleId), { title, description });
    if (!article) {
      throw new AppError(404, `Article with id '${req.params.articleId}' not found`, 'sinDescripción');
    }
    res.json({ data: article });
  } catch (err) {
    next(err);
  }
}