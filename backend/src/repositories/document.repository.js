const fs = require('node:fs');
const path = require('node:path');

class DocumentRepository {
  constructor(storageDirectory) {
    this.storageDirectory = path.resolve(storageDirectory);
    this.documents = new Map();
    fs.mkdirSync(this.storageDirectory, { recursive: true });
  }

  save(document) {
    this.documents.set(document.id, document);
    return document;
  }

  findAll() {
    return Array.from(this.documents.values());
  }

  findById(id) {
    return this.documents.get(id) ?? null;
  }

  getStoragePath(storageName) {
    const filePath = path.resolve(this.storageDirectory, storageName);
    if (path.dirname(filePath) !== this.storageDirectory) {
      throw new Error('Invalid internal storage name');
    }
    return filePath;
  }
}

module.exports = { DocumentRepository };
