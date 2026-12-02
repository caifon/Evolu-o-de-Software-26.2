const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const getEnvConfig = require('../config/env');
const AppError = require('../utils/AppError');

const ALLOWED_MIME_TYPES = new Set([
  'video/mp4',
  'video/webm',
  'video/ogg',
  'video/quicktime'
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const { uploadsDir } = getEnvConfig();
    fs.mkdirSync(uploadsDir, { recursive: true });
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.mp4';
    const uniqueId = crypto.randomBytes(8).toString('hex');
    cb(null, `lesson-${Date.now()}-${uniqueId}${ext}`);
  }
});

function videoFileFilter(_req, file, cb) {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(new AppError('Formato de vídeo não suportado. Use MP4, WebM, OGG ou MOV.', 400));
  }
  return cb(null, true);
}

const { maxVideoSizeMb } = getEnvConfig();

const uploadVideo = multer({
  storage,
  fileFilter: videoFileFilter,
  limits: {
    fileSize: maxVideoSizeMb * 1024 * 1024
  }
});

module.exports = { uploadVideo };
