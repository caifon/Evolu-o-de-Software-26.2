const getEnvConfig = require('./config/env');
const { connectDatabase } = require('./config/database');
const { createApp } = require('./app');

async function startServer() {
  const env = getEnvConfig();
  await connectDatabase(env.mongodbUri);
  console.log('Connected to MongoDB.');

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`e-learn API listening on http://localhost:${env.port}/api/v1`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
