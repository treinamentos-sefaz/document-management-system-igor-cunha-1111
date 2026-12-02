function createDocumentController(service) {
  return {
    upload(req, res) {
      if (!req.file) {
        return res.status(400).json({ error: 'A file is required' });
      }

      const requestedOwner = req.get('x-user-id')?.trim();
      const owner = requestedOwner && requestedOwner.length <= 128 ? requestedOwner : 'anonymous';
      const { storageName, ...document } = service.createDocument(req.file, owner);
      return res.status(201).json(document);
    },

    list(req, res) {
      return res.json(service.listDocuments());
    },

    download(req, res, next) {
      const download = service.findDownload(req.params.id);
      if (!download) {
        return res.status(404).json({ error: 'Document not found' });
      }

      return res.download(download.filePath, download.originalName, (error) => {
        if (error && !res.headersSent) {
          next(error);
        }
      });
    },
  };
}

module.exports = { createDocumentController };
