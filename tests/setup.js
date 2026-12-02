const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const { connectDatabase, disconnectDatabase } = require('../src/config/database');
const { createApp } = require('../src/app');

let mongoServer;

async function setupTestApp() {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-jwt-secret-key';
  mongoServer = await MongoMemoryServer.create();
  await connectDatabase(mongoServer.getUri());
  return createApp();
}

async function clearCollections() {
  const { collections } = mongoose.connection;
  await Promise.all(Object.values(collections).map((col) => col.deleteMany({})));
}

async function teardownTestApp() {
  await disconnectDatabase();
  if (mongoServer) {
    await mongoServer.stop();
  }
}

module.exports = {
  setupTestApp,
  clearCollections,
  teardownTestApp
};
