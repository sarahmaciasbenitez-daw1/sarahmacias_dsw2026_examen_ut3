// EXAMEN UT3: nuevo tipo de error para descripciones no válidas.
// Hereda directamente de Error (NO de AppError) y tiene el MISMO constructor
// y los MISMOS campos que AppError. Lo único que cambia es el valor de name.
export class AppErrorDescription extends Error {
  constructor(
    public readonly statusCode: number, // código HTTP (aquí siempre 400)
    message: string, // mensaje para el cliente
    public readonly code?: string, // código de error (INVALID_DESCRIPTION)
  ) {
    super(message);
    this.name = 'AppErrorDescription'; // único atributo distinto a AppError
  }
}