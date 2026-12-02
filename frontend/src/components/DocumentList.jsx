import DownloadButton from './DownloadButton.jsx';

export default function DocumentList({ documents, loading, error }) {
  return (
    <section aria-labelledby="documents-heading">
      <h2 id="documents-heading">Documentos</h2>
      {loading && <p role="status">Carregando documentos…</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && documents.length === 0 && <p>Nenhum documento enviado.</p>}
      {documents.length > 0 && (
        <ul>
          {documents.map((document) => (
            <li key={document.id}>
              <span>
                {document.originalName} ({document.size} bytes)
              </span>{' '}
              <DownloadButton document={document} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
