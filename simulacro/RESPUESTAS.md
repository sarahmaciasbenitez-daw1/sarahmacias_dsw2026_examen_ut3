# Respuestas simulacro
# Primera parte
## 3
- En el controllador de documents con throw new ResourceNotfound
-El catch hace next(err)
-Se convierte en respuesta HTTP en errorHandler en instanceof ResourceNotFoundError para el 404

## 4

- Error centralizado (ejercicio 3): el controlador hace throw, el catch llama a next(err) y Express salta al errorHandler. Ahí se decide el estado y el cuerpo. Es un recorrido indirecto y la respuesta se construye en un solo sitio para todos los errores. Además, el error queda registrado en la consola con console.error.
- Respuesta directa (ejercicio 4): el controlador llama a res.status(400).json(...) y termina con return. La petición no pasa por el errorHandler, por lo que no se registra nada en el log de errores. Se usa para casos de validación esperados, con un cuerpo específico (INVALID_TITLE) que el controlador conoce mejor que el manejador global.
- Consecuencia práctica: con la respuesta directa no se ejecuta ni el servicio ni ningún cambio en el documento, porque el return corta el flujo antes.

### Explicación diferencia respecto al anterior ejercicio
En la actividad anterior, el controlador lanzaba un error con throw y lo pasaba con next(err) al errorHandler, que construía la respuesta. En esta actividad, el controlador responde él mismo con res.status(400).json(...) y termina con return. La petición no llega al errorHandler, así que no se registra en su log, y tampoco llega al servicio, así que no se modifica nada.

- throw + next(err): delegar el error al manejador central.
res.status(...).json(...) + return: contestar tú mismo y terminar.
- El orden de los if importa: lo específico primero y lo general al final.
- El return corta la función. Sin él, el código sigue ejecutándose.

## 5
### Configuración del logger

1. Cómo funciona LOG: se lee en env.ts, el logger la consulta y solo imprime si está activa.
2. Qué pasa con LOG=OFF y los errores: el errorHandler sigue registrando, porque es un mecanismo distinto del logger de peticiones.
3. Por qué deshabilitar el logger no impide que la petición llegue a las rutas. Un middleware es un eslabón de la cadena, y next() es lo que pasa la petición al siguiente. El logger solo debería observar y anotar. Si dejara de llamar a next(), cortaría la cadena y la petición nunca llegaría al router, ni a los controladores. Por eso se apaga el console.log, pero next() se sigue llamando siempre.

#### Errores típicos
- Olvidar reiniciar el servidor tras cambiar .env.
- Poner next() dentro del if.
- Comparar con === 'OFF' sin pasar a mayúsculas, y que off no funcione.
- Dejar algún console.log del logger fuera del if.
- Olvidar la variable en .env.example.

## 6
### Añadir Notices en services, router y controller

Únicamente creas Notices en estas carpetas, con el código de documents y cambiar los valores por notice, notices y noticesRouter en los casos indicados.

#### Errores típicos

- Importar Express en el servicio, o pasarle req o res. Si lo haces, incumples el reparto de responsabilidades.
- Usar el mismo array que los documentos.
- Registrar la ruta después del errorHandler o del 404 en app.ts.
- Escribir .js mal en los imports. Con TypeScript en módulos ES ("type": "module"), los imports llevan .js, como en tus otros archivos.
- Olvidar ?? {} en req.body, que puede ser undefined si no se envía JSON.
- Hacer que update sobrescriba campos con undefined.
- Poner el filtro con === en vez de includes, y que "reunión" no encuentre "Reunión de padres".
- No pasar page y limit a número. Llegan como texto desde la URL.

## 9
Lo que vas a observar y por qué:

### Pregunta Respuesta

¿NODE_ENV desactiva el logger?	
- No. El logger solo mira env.LOG (if (env.LOG === 'OFF') return). NODE_ENV no interviene

Respuesta al error:	
- En development: message: "Fallo interno de prueba". En production: message: "An unexpected error occurred". Se oculta el detalle para no filtrar información interna

Log del errorHandler: 	
- En development incluye el stack. En production el stack no aparece (undefined, y JSON.stringify lo omite)

Qué código lo explica:
- En errorHandler.ts: const isProduction = env.NODE_ENV === 'production', la línea stack: isProduction ? undefined : err.stack y la línea message: isProduction ? 'An unexpected error occurred' : err.message


## 10 
### Explicaciones

1. notFound antes de los routers

Qué esperarías: que todo siga funcionando, o que solo falle alguna ruta.

Qué pasa: todas las rutas dan 404, incluso /health/live o /documents.

Por qué: notFound responde a cualquier petición y no llama a next(). Como está antes de los routers, la petición nunca llega a ellos.
Corrección: notFound debe ir después de todos los routers y antes del errorHandler.

2. quitar next() del logger

Qué esperarías: que el logger funcione y la petición siga normal, o quizá un error.

Qué pasa: la petición se queda colgada, sin respuesta, hasta que el cliente (Bruno) agota el tiempo. Y tampoco se escribe el log, porque nunca se envía respuesta y el evento finish no se dispara.

Por qué: next() es lo que pasa la petición al siguiente middleware. Sin él, la cadena se corta en el logger y nadie responde.
Corrección: volver a poner next().

## 11
- Caso	Qué interviene	Dónde se genera la respuesta	¿errorHandler?

- Documento existente	requestId → logger → json → documentsRouter → getById (controlador) → servicio	En el controlador con res.json({ data }), 200	No

- Documento inexistente	Igual, pero getById hace throw new ResourceNotFoundError y el catch llama a next(err)	En errorHandler, 404 { message, resourceId }	Sí

- URL que no existe	requestId → logger → json → ningún router coincide → notFound	En notFound, 404 NOT_FOUND	No (nadie llamó a next(err))

- Aviso con título inválido (JSON correcto)	requestId → logger → json → noticesRouter → create lanza AppError → next(err)	En errorHandler, 400 BAD_REQUEST	Sí

- JSON mal formado	requestId → logger → express.json() falla con SyntaxError (nunca llega al router ni al controlador)	En errorHandler, 400 INVALID_JSON	Sí

- PATCH de documento con título vacío	requestId → logger → json → documentsRouter → update	En el controlador con res.status(400).json(...) y return. No llega al servicio	No

#### Entrada al logger
Entrada al logger frente al finish: cuando la petición entra, el logger solo guarda la hora de inicio, registra un "listener" para el evento finish y llama a next() en el acto. El mensaje de log se escribe más tarde, cuando la respuesta ya se ha enviado. Son dos momentos distintos de la misma función.

### Preguntas:

- ¿Por qué notFound no llama a next()? Porque es el último paso normal de la cadena: termina la petición respondiendo. Si llamara a next(), Express seguiría buscando otro middleware y se podría intentar responder dos veces.
- ¿Por qué next(err) no ejecuta el notFound que viene después? Cuando se llama a next con un error, Express salta todos los middlewares normales y va directo al primer middleware de errores (el de cuatro parámetros). notFound es normal, así que se salta.
- ¿Por qué el errorHandler tiene cuatro parámetros aunque no use _next? Express reconoce un middleware de errores por tener exactamente cuatro parámetros. Con tres lo trataría como un middleware normal y nunca recibiría los errores.
Ruta inexistente frente a recurso inexistente: en la ruta inexistente, la URL no coincide con ningún endpoint de la API (/api/v1/loquesea) y responde notFound. En el recurso inexistente, la ruta sí existe (/documents/:id) pero ese id no está, y responde un ResourceNotFoundError desde el controlador. Los dos dan 404, pero con cuerpos distintos y por caminos distintos.
- ¿Por qué el logger usa finish? Al entrar la petición todavía no se conoce el código de estado ni cuánto tarda. Cuando se dispara finish, la respuesta ya se ha enviado, así que res.statusCode y durationMs están disponibles.
- ¿Para qué sirve requestId? Es un identificador único por petición. Se envía en la cabecera X-Request-Id y aparece en los logs del logger y del errorHandler, así puedes enlazar lo que pasó en una misma petición. Para la evidencia, haz una petición que dé error (por ejemplo, GET /documents/no-existe) y copia las dos líneas de consola que tengan el mismo requestId: la del errorHandler (con error) y la del logger (con status: 404).
- ¿Es obligatorio separar router, controlador y servicio? No, Express funciona con todo en un solo archivo. Pero la separación aporta orden (cada capa tiene una responsabilidad), reutilización, facilidad para cambiar una parte sin romper otras (por ejemplo, cambiar el array por una base de datos solo afecta al servicio) y que el servicio no dependa de Express.
- ¿Qué pasa con los avisos al reiniciar? Se pierden los que creaste. Están en un array en memoria (RAM) y, al reiniciar, el proceso arranca de nuevo y el array se vuelve a crear solo con los avisos iniciales del código.

## 12
### Comprobar y entregar

Simulacro UT3: código de todos los puntos
Rutas dentro de simulacro/. Los imports llevan .js aunque el fichero sea .ts.


1. Proyecto, puerto y .env
npm install
npm run dev

.env.example (se sube a Git):

PORT=4000
APP_NAME=connectia
NODE_ENV=development
LOG=ON

.env (NO se sube): mismo contenido. .gitignore:

node_modules/
dist/
.env

src/config/env.ts (puerto 4000 por defecto, LOG normalizado):

process.loadEnvFile();

export const env = {
  PORT: Number(process.env.PORT ?? 4000),
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  APP_NAME: process.env.APP_NAME ?? 'connectia',
  LOG: (process.env.LOG ?? 'ON').trim().toUpperCase(),
};

src/server.ts (no cambia):

import { env } from './config/env.js';
import { createApp } from './app.js';

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`Listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
});

RESPUESTAS.md (punto 1):

Instalar y arrancar: npm install y npm run dev (producción: npm run build y npm start).
Puerto: se escribe en .env (PORT=4000), env.ts lo lee con process.loadEnvFile() y process.env.PORT, lo exporta en env.PORT y server.ts lo usa en app.listen(env.PORT, ...).
.env.example se sube porque documenta qué variables necesita el proyecto sin datos reales. .env se excluye porque es configuración local y puede tener secretos.


2. Bruno: peticiones del punto de partida
Carpeta: simulacro/bruno/connectia/. Variable de entorno baseUrl = http://localhost:4000.

Seq
Nombre
Método y URL
Body
Esperado
01
Health
GET {{baseUrl}}/health/live
-
200
02
Listar documentos
GET {{baseUrl}}/api/v1/admin/documents
-
200
03
Crear documento
POST {{baseUrl}}/api/v1/admin/documents
{"title":"X"}
201
04
Documento existente
GET {{baseUrl}}/api/v1/admin/documents/11111111-1111-4111-8111-111111111111
-
200
05
Documento inexistente
GET {{baseUrl}}/api/v1/admin/documents/no-existe
-
404
06
Crear sin título
POST {{baseUrl}}/api/v1/admin/documents
{}
400
07
Ruta inexistente
GET {{baseUrl}}/nonexistent
-
404
08
JSON mal formado
POST {{baseUrl}}/api/v1/admin/documents
{malo (con Content-Type: application/json)
400


Plantilla .yml (duplica y cambia nombre, método, URL, body y value). Para el 08 pon el body como texto {malo y añade la cabecera JSON a mano:

info:
  name: 08 - JSON mal formado
  type: http
  seq: 8

http:
  method: POST
  url: "{{baseUrl}}/api/v1/admin/documents"
  headers:
    - name: Content-Type
      value: application/json
  body:
    type: text
    data: "{malo"
  auth: inherit

runtime:
  assertions:
    - expression: res.status
      operator: eq
      value: "400"

Para los de la parte 4 (PATCH) y notices, ver los puntos 4 y 8.


3. ResourceNotFoundError
src/errors/ResourceNotFoundError.ts:

export class ResourceNotFoundError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly resourceId: string,
    public readonly code?: string,
  ) {
    super(message);
    this.name = 'ResourceNotFoundError';
  }
}

documentsController.getById (el código pedido es RESOURCE_NOT_FOUND):

export function getById(req: Request, res: Response, next: NextFunction): void {
  try {
    const id = String(req.params.documentId);
    const document = documentsService.getById(id);
    if (!document) {
      throw new ResourceNotFoundError(
        404,
        `Document with id '${id}' not found`,
        id,
        'RESOURCE_NOT_FOUND',
      );
    }
    res.json({ data: document });
  } catch (err) {
    next(err);
  }
}

src/middlewares/errorHandler.ts completo:

import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import { AppError } from '../errors/AppError.js';
import { ResourceNotFoundError } from '../errors/ResourceNotFoundError.js';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  const isProduction = env.NODE_ENV === 'production';

  console.error(
    JSON.stringify({
      requestId: req.requestId,
      error: err.message,
      stack: isProduction ? undefined : err.stack,
    }),
  );

  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.code ?? 'ERROR', message: err.message });
    return;
  }

  if (err instanceof ResourceNotFoundError) {
    res.status(err.statusCode).json({
      message: err.message,
      resourceId: err.resourceId,
    });
    return;
  }

  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ error: 'INVALID_JSON', message: 'Request body is not valid JSON' });
    return;
  }

  res.status(500).json({
    error: 'INTERNAL_ERROR',
    message: isProduction ? 'An unexpected error occurred' : err.message,
  });
}

Prueba en Bruno: GET /api/v1/admin/documents/no-existe debe devolver 404 con:

{ "message": "Document with id 'no-existe' not found", "resourceId": "no-existe" }

RESPUESTAS.md: el error se crea en documentsController.getById (throw new ResourceNotFoundError(...)) y se convierte en respuesta HTTP en errorHandler, en la rama err instanceof ResourceNotFoundError.


4. Respuesta directa desde el controlador
documentsController.update:

export function update(req: Request, res: Response, next: NextFunction): void {
  try {
    const { title, description } = req.body ?? {};

    // Solo validamos si el cliente ha enviado "title"
    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim() === '') {
        res.status(400).json({
          error: 'INVALID_TITLE',
          message: 'Title must be a non-empty string',
        });
        return;
      }
    }

    const id = String(req.params.documentId);
    const document = documentsService.update(id, {
      title: typeof title === 'string' ? title.trim() : undefined,
      description,
    });
    if (!document) {
      throw new ResourceNotFoundError(
        404,
        `Document with id '${id}' not found`,
        id,
        'RESOURCE_NOT_FOUND',
      );
    }
    res.json({ data: document });
  } catch (err) {
    next(err);
  }
}

Pruebas en Bruno sobre 11111111-1111-4111-8111-111111111111 (PATCH):

Body
Esperado
{"description":"Nueva"}
200, título conservado
{"title":123}
400 INVALID_TITLE
{"title":""}
400 INVALID_TITLE
{"title":"   "}
400 INVALID_TITLE
{"title":"   ","description":"Válida"}
400, y luego GET para ver que la descripción NO cambió


RESPUESTAS.md: ya lo tienes (throw + next(err) + errorHandler frente a res.status(400).json(...) + return).


5. Variable LOG
env.ts (ver punto 1). src/middlewares/logger.ts:

import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';

export function logger(req: Request, res: Response, next: NextFunction): void {
  // Con LOG=OFF no se registra nada, pero la petición sigue su camino.
  if (env.LOG === 'OFF') {
    next();
    return;
  }

  const start = Date.now();

  res.on('finish', () => {
    console.log(
      JSON.stringify({
        requestId: req.requestId,
        method: req.method,
        path: req.originalUrl || req.path,
        status: res.statusCode,
        durationMs: Date.now() - start,
        timestamp: new Date().toISOString(),
      }),
    );
  });

  next();
}

Alternativa (en app.ts, sin tocar el logger): if (env.LOG !== 'OFF') app.use(logger);

Comprobación:

# PowerShell
$env:LOG="ON";  npm run dev    # petición: se ve el log
$env:LOG="OFF"; npm run dev    # misma petición: responde, sin log del logger
Remove-Item Env:LOG            # limpiar al terminar

LOG=OFF npm run dev

Con LOG=OFF provoca un error (punto 9) y verás que errorHandler sigue escribiendo con console.error.


6. Avisos: archivos
src/routes/notices.ts:

import { Router } from 'express';
import * as noticesController from '../controllers/noticesController.js';

export const noticesRouter = Router();

noticesRouter.get('/', noticesController.list);
noticesRouter.get('/:noticeId', noticesController.getById);
noticesRouter.post('/', noticesController.create);
noticesRouter.patch('/:noticeId', noticesController.update);

src/services/noticesService.ts (sin Express; 5 avisos iniciales, palabras repetidas para probar search):

import { randomUUID } from 'node:crypto';

export interface Notice {
  id: string;
  title: string;
  description: string;
  createdAt: string;
}

export interface NoticeChanges {
  title?: string;
  description?: string;
}

// Datos en memoria: se pierden cada vez que el servidor se reinicia.
const notices: Notice[] = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    title: 'Fechas del examen de matemáticas',
    description: '',
    createdAt: '2026-09-01T08:00:00.000Z',
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    title: 'Normas para el examen de recuperación',
    description: '',
    createdAt: '2026-09-01T08:00:00.000Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333333',
    title: 'Reunión de padres del primer trimestre',
    description: '',
    createdAt: '2026-09-01T08:00:00.000Z',
  },
  {
    id: '44444444-4444-4444-8444-444444444444',
    title: 'Reunión del claustro de profesores',
    description: '',
    createdAt: '2026-09-01T08:00:00.000Z',
  },
  {
    id: '55555555-5555-4555-8555-555555555555',
    title: 'Horario de la biblioteca',
    description: '',
    createdAt: '2026-09-01T08:00:00.000Z',
  },
];

export function list(page: number, limit: number, search?: string) {
  const term = search?.trim().toLowerCase();
  const filtered = term
    ? notices.filter((notice) => notice.title.toLowerCase().includes(term))
    : notices;

  const start = (page - 1) * limit;
  return {
    data: filtered.slice(start, start + limit),
    pagination: { page, limit, total: filtered.length },
  };
}

export function getById(id: string): Notice | undefined {
  return notices.find((notice) => notice.id === id);
}

export function create(title: string, description: string): Notice {
  const notice: Notice = {
    id: randomUUID(),
    title,
    description,
    createdAt: new Date().toISOString(),
  };
  notices.push(notice);
  return notice;
}

export function update(id: string, changes: NoticeChanges): Notice | undefined {
  const notice = getById(id);
  if (!notice) {
    return undefined;
  }
  if (changes.title !== undefined) {
    notice.title = changes.title;
  }
  if (changes.description !== undefined) {
    notice.description = changes.description;
  }
  return notice;
}

src/controllers/noticesController.ts (cubre los puntos 7 y 8):

import type { Request, Response, NextFunction } from 'express';
import * as noticesService from '../services/noticesService.js';
import { AppError } from '../errors/AppError.js';
import { ResourceNotFoundError } from '../errors/ResourceNotFoundError.js';

export function list(req: Request, res: Response, next: NextFunction): void {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 2);
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1) {
      throw new AppError(400, 'page and limit must be positive integers', 'BAD_REQUEST');
    }
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    res.json(noticesService.list(page, limit, search || undefined));
  } catch (err) {
    next(err);
  }
}

export function getById(req: Request, res: Response, next: NextFunction): void {
  try {
    const id = String(req.params.noticeId);
    const notice = noticesService.getById(id);
    if (!notice) {
      throw new ResourceNotFoundError(
        404,
        `Notice with id '${id}' not found`,
        id,
        'RESOURCE_NOT_FOUND',
      );
    }
    res.json({ data: notice });
  } catch (err) {
    next(err);
  }
}

export function create(req: Request, res: Response, next: NextFunction): void {
  try {
    const { title, description } = req.body ?? {};
    if (typeof title !== 'string' || title.trim() === '') {
      throw new AppError(400, 'Title must be a non-empty string', 'BAD_REQUEST');
    }
    if (description !== undefined && typeof description !== 'string') {
      throw new AppError(400, 'Description must be a string', 'BAD_REQUEST');
    }
    const notice = noticesService.create(title.trim(), description?.trim() ?? '');
    res.status(201).json({ data: notice });
  } catch (err) {
    next(err);
  }
}

export function update(req: Request, res: Response, next: NextFunction): void {
  try {
    const { title, description } = req.body ?? {};

    // Primero se valida todo: si algo falla, no se toca ningún campo.
    if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) {
      throw new AppError(400, 'Title must be a non-empty string', 'BAD_REQUEST');
    }
    if (description !== undefined && typeof description !== 'string') {
      throw new AppError(400, 'Description must be a string', 'BAD_REQUEST');
    }

    const id = String(req.params.noticeId);
    const notice = noticesService.update(id, {
      title: title?.trim(),
      description: description?.trim(),
    });
    if (!notice) {
      throw new ResourceNotFoundError(
        404,
        `Notice with id '${id}' not found`,
        id,
        'RESOURCE_NOT_FOUND',
      );
    }
    res.json({ data: notice });
  } catch (err) {
    next(err);
  }
}

app.ts ya monta app.use('/api/v1/notices', noticesRouter); (antes de notFound).


7. Listado, búsqueda y paginación (la parte del search)
El código está en noticesService.list y noticesController.list del punto 6. Lo esencial:

// servicio
const term = search?.trim().toLowerCase();
const filtered = term
  ? notices.filter((notice) => notice.title.toLowerCase().includes(term))
  : notices;
// total = filtered.length (ANTES de paginar), data = filtered.slice(start, start + limit)

// controlador
const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
res.json(noticesService.list(page, limit, search || undefined));

Pruebas (con los 5 avisos iniciales):

Petición
Esperado
GET /api/v1/notices
200, 2 avisos, total: 5
?search=examen
2 avisos, total: 2
?search=EXAMEN
igual (sin distinguir mayúsculas)
?search=examen&page=2&limit=1
1 aviso, total: 2
?search=examen&page=5
200, data: [], total: 2
?search=zzz
200, data: [], total: 0
?search= (vacío)
no filtra, total: 5
?page=0, ?limit=-1, ?page=abc
400


Ojo: includes no ignora tildes. reunion no encuentra Reunión.

RESPUESTAS.md (punto 7): total es filtered.length, es decir, los avisos que cumplen el filtro antes de aplicar slice. Una página posterior a la última devuelve 200 con data: [].


8. Crear, consultar y actualizar avisos
Código: el del punto 6. Pruebas en Bruno:

Petición
Esperado
POST /api/v1/notices {"title":"Aviso nuevo"}
201, description: "", id y createdAt generados
POST {"title":"  "}
400 BAD_REQUEST
POST {"title":"A","description":5}
400
GET /api/v1/notices/{id} existente
200
GET /api/v1/notices/no-existe
404 {message, resourceId}
PATCH {"description":"Solo descripción"}
200, título igual
GET del mismo id
título conservado (evidencia pedida)
PATCH {"title":"","description":"X"}
400 y el GET posterior no cambia nada
PATCH /api/v1/notices/no-existe {"title":"A"}
404


RESPUESTAS.md (punto 8): el PATCH valida title y description antes de llamar al servicio, así que si falla uno no se modifica ninguno. Los campos omitidos llegan como undefined y el servicio los conserva. id y createdAt no se tocan porque el servicio solo cambia title y description.


9. NODE_ENV en producción
Error temporal dentro del try de documentsController.list:

throw new Error('Fallo interno de prueba');

$env:NODE_ENV="development"; npm run dev
# GET /api/v1/admin/documents  -> guardar respuesta y consola
# Ctrl+C
$env:NODE_ENV="production"; npm run dev
# GET /api/v1/admin/documents  -> guardar respuesta y consola
Remove-Item Env:NODE_ENV



development
production
Respuesta
500 INTERNAL_ERROR, message: "Fallo interno de prueba"
500 INTERNAL_ERROR, message: "An unexpected error occurred"
Log del errorHandler
con stack
sin stack
Logger
sigue activo (solo depende de LOG)
sigue activo


Código que lo explica (errorHandler.ts):

const isProduction = env.NODE_ENV === 'production';
stack: isProduction ? undefined : err.stack,
message: isProduction ? 'An unexpected error occurred' : err.message,

Retira el throw temporal al terminar.


10. Dos fallos de middleware
Prueba 1: en app.ts mueve app.use(notFound); encima de los routers. Resultado: /health/live y /api/v1/admin/documents dan 404 NOT_FOUND, porque notFound responde sin llamar a next() y la petición no llega a los routers.

Prueba 2: en logger.ts quita next(). Resultado: la petición se queda colgada (Bruno agota el tiempo) y no hay log, porque nunca se responde y no se emite finish.

Código final correcto, app.ts:

import express from 'express';
import type { Application } from 'express';
import { documentsRouter } from './routes/documents.js';
import { healthRouter } from './routes/health.js';
import { testRouter } from './routes/test.js';
import { questionsRouter } from './routes/questions.js';
import { noticesRouter } from './routes/notices.js';
import { notFound } from './middlewares/notFound.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { requestId } from './middlewares/requestId.js';
import { logger } from './middlewares/logger.js';

export function createApp(): Application {
  const app = express();

  app.use(requestId);
  app.use(logger);
  app.use(express.json());

  app.use('/health', healthRouter);
  app.use('/api/v1/admin/documents', documentsRouter);
  app.use('/test', testRouter);
  app.use('/api/v1/notices', noticesRouter);
  app.use('/api/v1/questions', questionsRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

health.ts corregido:

import { Router } from 'express';

export const healthRouter = Router();

healthRouter.get('/live', (_req, res) => {
  res.status(200).json({ status: 'live' });
});

healthRouter.get('/ready', (_req, res) => {
  res.status(200).json({ status: 'ready' });
});


11. Recorrido de las peticiones
Caso
Interviene
Respuesta se genera en
¿errorHandler?
1. Documento existente
requestId → logger → json → documentsRouter → controller → service
controlador, res.json({data}) 200
No
2. Documento inexistente
igual, pero throw new ResourceNotFoundError y next(err)
errorHandler, 404 {message, resourceId}
Sí
3. URL inexistente
requestId → logger → json → ningún router → notFound
notFound, 404 NOT_FOUND
No
4. Aviso con título inválido
… → noticesRouter → controller lanza AppError
errorHandler, 400 BAD_REQUEST
Sí
5. JSON mal formado
requestId → logger → express.json() falla (no llega al router)
errorHandler, 400 INVALID_JSON
Sí
6. PATCH documento con título vacío
… → documentsRouter → controller
controlador, res.status(400).json(...) y return
No


Logger: al entrar guarda start, registra el listener de finish y llama a next(). El log se escribe después, cuando la respuesta ya terminó (status y durationMs ya se conocen).

Ejemplo de dos líneas con el mismo requestId (GET /api/v1/admin/documents/no-existe):

{"requestId":"ID","error":"Document with id 'no-existe' not found","stack":"..."}
{"requestId":"ID","method":"GET","path":"/api/v1/admin/documents/no-existe","status":404,"durationMs":3,"timestamp":"..."}

Preguntas (ya las tienes redactadas en tu RESPUESTAS.md): notFound no llama a next(); next(err) salta los middlewares normales; el errorHandler necesita 4 parámetros; ruta inexistente frente a recurso inexistente; por qué finish; para qué sirve requestId; separar capas; qué pasa al reiniciar.


12. Comprobar y entregar
npm run typecheck
npm run lint
npm run format:check     # si falla: npm run format
npm run build            # opcional
git status               # revisar qué se sube

Checklist:

Quitar el throw new Error('Fallo interno de prueba') y cualquier cambio de la prueba 10.
.env.example con PORT=4000, APP_NAME, NODE_ENV, LOG=ON. .env fuera de Git.
Probar que siguen funcionando health, documents y questions.
RESPUESTAS.md completo (puntos 1, 3, 4, 5, 7, 8, 9, 10, 11).
Colección de Bruno en simulacro/bruno/connectia/.
Evidencias organizadas e identificadas por punto.
Backend dentro de la carpeta simulacro.
