async function parseResponse(response) {
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Request failed with status ${response.status}`);
  }
  return response;
}

export async function listDocuments() {
  const response = await parseResponse(await fetch('/api/documents'));
  return response.json();
}

export async function uploadDocument(file) {
  const form = new FormData();
  form.append('file', file);
  const response = await parseResponse(
    await fetch('/api/upload', { method: 'POST', body: form }),
  );
  return response.json();
}
