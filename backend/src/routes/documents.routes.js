const { randomUUID } = require('node:crypto');
const path = require('node:path');
const express = require('express');
const multer = require('multer');

function createDocumentRouter({ controller, storageDirectory, maxFileSize }) {
  const router = express.Router();
  const storage = multer.diskStorage({
    destination(req, file, callback) {
      callback(null, storageDirectory);
    },
    filename(req, file, callback) {
      callback(null, `${randomUUID()}${path.extname(file.originalname)}`);
    },
  });
  const upload = multer({
    storage,
    limits: { fileSize: maxFileSize, files: 1 },
  });

  router.post('/upload', upload.single('file'), controller.upload);
  router.get('/documents', controller.list);
  router.get('/documents/:id/download', controller.download);

  return router;
}

module.exports = { createDocumentRouter };
