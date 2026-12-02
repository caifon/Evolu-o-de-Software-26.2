const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

/**
 * Loads and returns validated runtime configuration from environment variables.
 * Avoids committing secrets in config.json or hardcoding credentials in app.js.
 */
function getEnvConfig() {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const port = Number(process.env.PORT || 3001);
  const mongodbUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/e-learn';
  const jwtSecret = process.env.JWT_SECRET || (
    nodeEnv === 'production'
      ? ''
      : 'dev-only-elearn-jwt-secret-change-in-production'
  );

  if (nodeEnv === 'production' && !jwtSecret) {
    throw new Error('JWT_SECRET environment variable must be defined in production.');
  }

  return {
    nodeEnv,
    port,
    mongodbUri,
    jwtSecret,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    maxVideoSizeMb: Number(process.env.MAX_VIDEO_SIZE_MB || 100),
    uploadsDir: path.resolve(process.cwd(), 'uploads', 'videos')
  };
}

module.exports = getEnvConfig;
