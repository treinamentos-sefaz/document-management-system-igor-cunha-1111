const { randomUUID } = require('node:crypto');
const fs = require('node:fs');

class DocumentService {
  constructor(repository) {
    this.repository = repository;
  }

  createDocument(file, owner) {
    const document = {
      id: randomUUID(),
      originalName: file.originalname,
      size: file.size,
      uploadedAt: new Date().toISOString(),
      owner,
      storageName: file.filename,
    };

    return this.repository.save(document);
  }

  listDocuments() {
    return this.repository.findAll().map(({ storageName, ...document }) => document);
  }

  findDownload(id) {
    const document = this.repository.findById(id);
    if (!document) {
      return null;
    }

    const filePath = this.repository.getStoragePath(document.storageName);
    if (!fs.existsSync(filePath)) {
      return null;
    }

    return { filePath, originalName: document.originalName };
  }
}

module.exports = { DocumentService };
