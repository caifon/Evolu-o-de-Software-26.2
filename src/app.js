const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const getEnvConfig = require('./config/env');
const apiRouter = require('./routes/apiRouter');
const { notFoundHandler, errorHandler } = require('./middlewares/errorMiddleware');

/**
 * Builds and configures the Express application without opening network sockets.
 * Enables isolated integration tests via Supertest without port conflicts.
 * @returns {import('express').Express}
 */
function createApp() {
  const env = getEnvConfig();
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' }
    })
  );
  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true
    })
  );

  if (env.nodeEnv !== 'test') {
    app.use(morgan('dev'));
  }

  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));

  app.use('/api/v1', apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
