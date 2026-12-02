const User = require('../models/User');

/**
 * Finds a user by ID.
 * @param {string} id
 */
function findById(id) {
  return User.findById(id);
}

/**
 * Finds a user by username or email, optionally including password hash.
 * @param {{ username?: string, email?: string }} criteria
 * @param {boolean} [withPassword=false]
 */
function findOneByCredentials({ username, email }, withPassword = false) {
  const filters = [];
  if (username) filters.push({ username: username.toLowerCase() });
  if (email) filters.push({ email: email.toLowerCase() });
  if (filters.length === 0) return Promise.resolve(null);

  const query = User.findOne(filters.length === 1 ? filters[0] : { $or: filters });
  return withPassword ? query.select('+password') : query;
}

/**
 * Persists a new user document.
 * @param {object} data
 */
function createUser(data) {
  return User.create(data);
}

/**
 * Updates mutable profile fields of a user by ID.
 * @param {string} id
 * @param {object} updates
 */
function updateProfileById(id, updates) {
  return User.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true });
}

module.exports = {
  findById,
  findOneByCredentials,
  createUser,
  updateProfileById
};
