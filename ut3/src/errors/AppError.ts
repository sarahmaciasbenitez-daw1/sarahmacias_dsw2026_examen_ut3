// Error "esperado" de la aplicación: lo lanzamos nosotros a propósito
// (400, 404...) y el errorHandler lo convierte en una respuesta HTTP.
export class AppError extends Error {
  constructor(
    public readonly statusCode: number, // código HTTP (400, 404...)
    message: string, // mensaje para el cliente
    public readonly code?: string, // código de error legible (BAD_REQUEST...)
  ) {
    super(message);
    this.name = 'AppError';
  }
}