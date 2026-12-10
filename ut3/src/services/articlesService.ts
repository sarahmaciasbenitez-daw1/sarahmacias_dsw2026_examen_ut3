// Capa de services: lógica de negocio y datos. TypeScript puro: no importa
// Express ni toca req/res/next, así que se puede probar sin HTTP.

import { randomUUID } from 'node:crypto';

export interface Article {
  id: string;
  title: string;
  // EXAMEN UT3: el artículo ahora guarda su descripción
  description: string;
  createdAt: string;
}

// Campos que se pueden modificar en un PATCH (todos opcionales)
export interface ArticleChanges {
  title?: string;
  description?: string;
}

// Los artículos viven en memoria: se pierden cada vez que se reinicia el servidor.
const articles: Article[] = [];

// EXAMEN UT3: list admite ahora un tercer parámetro, sinDescripcion,
// además de la paginación (page y limit).
export function list(
  page: number,
  limit: number,
  sinDescripcion: number,
): { data: Article[]; pagination: { page: number; limit: number; total: number } } {
  const start = (page - 1) * limit; // posición del primer elemento de la página

  // EXAMEN UT3: el filtro se aplica ANTES de paginar.
  // Si sinDescripcion vale 1, nos quedamos solo con los artículos cuya
  // descripción sea exactamente "Sin descripción". Con cualquier otro valor
  // se usa el array completo (comportamiento anterior).
  // filter() devuelve un array nuevo sin modificar el original.
  const source =
    sinDescripcion === 1
      ? articles.filter((article) => article.description === 'Sin descripción')
      : articles;

  return {
    data: source.slice(start, start + limit), // se pagina el array ya filtrado
    // total cuenta los elementos FILTRADOS, no todos los artículos
    pagination: { page, limit, total: source.length },
  };
}

export function getById(id: string): Article | undefined {
  return articles.find((article) => article.id === id);
}

// EXAMEN UT3: create recibe y guarda la descripción
// (antes estaba comentada y por eso nunca aparecía en la respuesta).
export function create(title: string, description: string): Article {
  const article: Article = {
    id: randomUUID(), // identificador único
    title,
    description,
    createdAt: new Date().toISOString(),
  };
  articles.push(article);
  return article;
}

export function update(id: string, changes: ArticleChanges): Article | undefined {
  const article = getById(id);
  if (!article) {
    return undefined; // el controller lo convertirá en un 404
  }
  // Solo se modifica lo que venga en la petición
  if (changes.title !== undefined) {
    article.title = changes.title;
  }
  // EXAMEN UT3: descripción actualizable (antes estaba comentada)
  if (changes.description !== undefined) {
    article.description = changes.description;
  }
  return article;
}