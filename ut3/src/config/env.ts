// Carga el fichero .env de forma nativa (sin dotenv) y exporta la configuración
// que necesita el servidor. Si falta el .env, loadEnvFile() lanza un error y el
// proceso muere al arrancar (fail-fast).
// Las variables de entorno reales tienen prioridad sobre las del .env.

process.loadEnvFile();

export const env = {
  // Puerto del servidor (por defecto 4000)
  PORT: Number(process.env.PORT ?? 4000),
  // Entorno de ejecución (por defecto 'development')
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  // EXAMEN UT3: variable DEPURACION leída SOLO aquí (lectura centralizada).
  // process.env siempre devuelve texto, por eso se convierte con Number():
  // así luego se puede comparar con el número 1. Si no está definida, vale 0.
  DEPURACION: Number(process.env.DEPURACION ?? 0),
};