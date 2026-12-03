const mongoose = require('mongoose');

/**
 * Connects Mongoose to the configured MongoDB URI.
 * @param {string} uri MongoDB connection string
 * @returns {Promise<typeof mongoose>}
 */
async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is required to connect to MongoDB.');
  }
  return mongoose.connect(uri);
}

/**
 * Gracefully disconnects Mongoose.
 * @returns {Promise<void>}
 */
async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = {
  connectDatabase,
  disconnectDatabase
};
