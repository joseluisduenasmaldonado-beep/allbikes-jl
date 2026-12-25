// Error de aplicación con código HTTP. Los controladores lo lanzan y el
// middleware de errores lo convierte en respuesta JSON.
class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'AppError';
    this.status = status;
  }

  static badRequest(message) {
    return new AppError(400, message);
  }

  static unauthorized(message) {
    return new AppError(401, message);
  }

  static notFound(message) {
    return new AppError(404, message);
  }
}

module.exports = AppError;
