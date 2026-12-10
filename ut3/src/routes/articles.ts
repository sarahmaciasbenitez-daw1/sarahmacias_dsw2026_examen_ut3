// Capa de rutas: solo asocia método + ruta con una función del controller.
// La lógica HTTP vive en el controller y los datos en el service.

import { Router } from 'express';

import * as articlesController from '../controllers/articlesController.js';

export const articlesRouter = Router();

articlesRouter.get('/', articlesController.list); // listar (con paginación y filtro)
articlesRouter.post('/', articlesController.create); // crear
articlesRouter.get('/:articleId', articlesController.getById); // obtener uno
articlesRouter.patch('/:articleId', articlesController.update); // actualizar