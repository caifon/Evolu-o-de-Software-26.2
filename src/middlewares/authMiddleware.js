const jwt = require('jsonwebtoken');
const getEnvConfig = require('../config/env');
const AppError = require('../utils/AppError');

/**
 * Extracts a JWT from Authorization Bearer header or optional query token (for HTML5 <video> streams).
 * @param {import('express').Request} req
 * @returns {string|null}
 */
function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (typeof req.query.token === 'string' && req.query.token.trim()) {
    return req.query.token.trim();
  }
  return null;
}

/**
 * Requires a valid JWT and attaches normalized user info to req.user.
 */
function authenticate(req, _res, next) {
  const token = extractToken(req);
  if (!token) {
    return next(new AppError('Autenticação necessária.', 401));
  }

  try {
    const { jwtSecret } = getEnvConfig();
    const payload = jwt.verify(token, jwtSecret);
    req.user = {
      id: payload.sub,
      username: payload.username,
      role: payload.role
    };
    return next();
  } catch {
    return next(new AppError('Token inválido ou expirado.', 401));
  }
}

/**
 * Optionally decodes JWT when present without rejecting anonymous requests.
 */
function optionalAuthenticate(req, _res, next) {
  const token = extractToken(req);
  if (!token) {
    return next();
  }

  try {
    const { jwtSecret } = getEnvConfig();
    const payload = jwt.verify(token, jwtSecret);
    req.user = {
      id: payload.sub,
      username: payload.username,
      role: payload.role
    };
  } catch {
    req.user = null;
  }
  return next();
}

/**
 * Enforces Role-Based Access Control (RBAC).
 * Fixes legacy authorization flaw where any logged-in user could invoke instructor endpoints.
 * @param {...string} allowedRoles
 */
function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Autenticação necessária.', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Acesso negado para o seu perfil.', 403));
    }
    return next();
  };
}

module.exports = {
  authenticate,
  optionalAuthenticate,
  authorize
};
