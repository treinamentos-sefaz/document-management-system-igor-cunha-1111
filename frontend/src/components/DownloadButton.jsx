export default function DownloadButton({ document }) {
  return (
    <a href={`/api/documents/${encodeURIComponent(document.id)}/download`} download>
      Baixar
    </a>
  );
}
