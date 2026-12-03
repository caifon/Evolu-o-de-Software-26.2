const jwt = require('jsonwebtoken');
const getEnvConfig = require('../config/env');
const userRepository = require('../repositories/userRepository');
const AppError = require('../utils/AppError');

/**
 * Generates a signed JWT for an authenticated user.
 * @param {object} user Mongoose user document
 * @returns {string}
 */
function signToken(user) {
  const { jwtSecret, jwtExpiresIn } = getEnvConfig();
  return jwt.sign(
    {
      sub: user._id.toString(),
      username: user.username,
      role: user.role
    },
    jwtSecret,
    { expiresIn: jwtExpiresIn }
  );
}

/**
 * Registers a new user (student or instructor) and returns user + JWT.
 * Replaces legacy coupled Passport/flash signup and removes implicit instructor fallback.
 * @param {object} payload
 */
async function signup(payload) {
  const existing = await userRepository.findOneByCredentials({
    username: payload.username,
    email: payload.email
  });

  if (existing) {
    throw new AppError('Usuário ou e-mail já cadastrado.', 409);
  }

  const user = await userRepository.createUser({
    username: payload.username,
    email: payload.email,
    password: payload.password,
    firstName: payload.firstName,
    lastName: payload.lastName,
    role: payload.role
  });

  return {
    user: user.toJSON(),
    token: signToken(user)
  };
}

/**
 * Authenticates user credentials and returns user + JWT.
 * @param {{ username: string, password: string }} credentials
 */
async function login({ username, password }) {
  const user = await userRepository.findOneByCredentials({ username }, true);
  if (!user) {
    throw new AppError('Credenciais inválidas.', 401);
  }

  const isValid = await user.comparePassword(password);
  if (!isValid) {
    throw new AppError('Credenciais inválidas.', 401);
  }

  return {
    user: user.toJSON(),
    token: signToken(user)
  };
}

/**
 * Fetches authenticated user profile.
 * @param {string} userId
 */
async function getProfile(userId) {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw new AppError('Usuário não encontrado.', 404);
  }
  return user.toJSON();
}

/**
 * Updates editable profile fields (fixes legacy broken profile edit stub).
 * @param {string} userId
 * @param {{ firstName?: string, lastName?: string, email?: string }} updates
 */
async function updateProfile(userId, updates) {
  if (updates.email) {
    const existingEmail = await userRepository.findOneByCredentials({ email: updates.email });
    if (existingEmail && existingEmail._id.toString() !== userId) {
      throw new AppError('Este e-mail já está em uso por outro usuário.', 409);
    }
  }

  const updated = await userRepository.updateProfileById(userId, updates);
  if (!updated) {
    throw new AppError('Usuário não encontrado.', 404);
  }
  return updated.toJSON();
}

module.exports = {
  signup,
  login,
  getProfile,
  updateProfile
};
