function createDocumentController(service) {
  return {
    upload(req, res) {
      if (!req.file) {
        return res.status(400).json({ error: 'A file is required' });
      }

      const requestedOwner = req.get('x-user-id')?.trim();
      if (requestedOwner && requestedOwner.length > 128) {
        return res.status(400).json({ error: 'Owner identifier must be 128 characters or fewer' });
      }

      const owner = requestedOwner || 'anonymous';
      const document = service.createDocument(req.file, owner);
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
