const AppError = require('../utils/AppError');

/**
 * Handles unknown routes by forwarding a structured 404 AppError.
 */
function notFoundHandler(_req, _res, next) {
  next(new AppError('Recurso não encontrado.', 404));
}

/**
 * Centralized JSON error response middleware.
 * Normalizes AppError, Mongoose CastError/ValidationError, and Multer upload errors.
 */
function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Erro interno do servidor.';
  let details = err.details;

  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Identificador inválido.';
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Erro de validação dos dados.';
    details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message
    }));
  } else if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    message = 'Arquivo de vídeo excede o tamanho máximo permitido.';
  }

  if (statusCode >= 500 && process.env.NODE_ENV === 'production') {
    message = 'Erro interno do servidor.';
  }

  res.status(statusCode).json({
    error: {
      message,
      ...(details ? { details } : {})
    }
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};
