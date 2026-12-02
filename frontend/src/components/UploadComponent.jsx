import { useState } from 'react';
import { uploadDocument } from '../services/documentApi.js';

export default function UploadComponent({ onUploaded }) {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    if (!file) {
      setMessage('Selecione um arquivo para enviar.');
      return;
    }

    setBusy(true);
    setMessage('');
    try {
      await uploadDocument(file);
      setFile(null);
      formElement.reset();
      setMessage('Documento enviado com sucesso.');
      await onUploaded();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="upload-heading">
      <h2 id="upload-heading">Enviar documento</h2>
      <form onSubmit={handleSubmit}>
        <label htmlFor="document-file">Arquivo</label>
        <input
          id="document-file"
          type="file"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <button type="submit" disabled={busy}>
          {busy ? 'Enviando…' : 'Enviar'}
        </button>
      </form>
      {message && <p role="status">{message}</p>}
    </section>
  );
}
