const path = require('node:path');
const express = require('express');
const multer = require('multer');
const { DocumentRepository } = require('./repositories/document.repository');
const { DocumentService } = require('./services/document.service');
const { createDocumentController } = require('./controllers/document.controller');
const { createDocumentRouter } = require('./routes/documents.routes');

function createApp({
  storageDirectory = process.env.UPLOAD_DIR || path.resolve(__dirname, '../storage'),
  maxFileSize = process.env.MAX_FILE_SIZE_BYTES === undefined
    ? 10 * 1024 * 1024
    : Number(process.env.MAX_FILE_SIZE_BYTES),
} = {}) {
  if (!Number.isSafeInteger(maxFileSize) || maxFileSize <= 0) {
    throw new RangeError('MAX_FILE_SIZE_BYTES must be a positive safe integer');
  }

  const app = express();
  const resolvedStorageDirectory = path.resolve(storageDirectory);
  const repository = new DocumentRepository(resolvedStorageDirectory);
  const service = new DocumentService(repository);
  const controller = createDocumentController(service);

  app.use(express.json());
  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });
  app.use(
    '/',
    createDocumentRouter({
      controller,
      storageDirectory: resolvedStorageDirectory,
      maxFileSize,
    }),
  );
  app.use((error, req, res, next) => {
    if (res.headersSent) {
      return next(error);
    }

    if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: 'File exceeds the configured upload limit' });
    }

    if (error instanceof multer.MulterError) {
      return res.status(400).json({ error: 'Invalid file upload' });
    }

    console.error('Unhandled request error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}

const app = createApp();
const PORT = Number(process.env.PORT) || 3000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`DMS backend ouvindo na porta ${PORT}`);
  });
}

module.exports = app;
module.exports.createApp = createApp;
