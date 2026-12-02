const { after, before, test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs/promises');
const { createApp } = require('../src/app');

let server;
let storageDirectory;
let baseUrl;

before(async () => {
  storageDirectory = await fs.mkdtemp(path.join(os.tmpdir(), 'dms-test-'));
  server = createApp({ storageDirectory }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  await fs.rm(storageDirectory, { recursive: true, force: true });
});

test('health endpoint responds with status ok', async () => {
  const response = await fetch(`${baseUrl}/health`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
});

test('upload stores a file locally and returns public metadata', async () => {
  const form = new FormData();
  form.append('file', new Blob(['hello document'], { type: 'text/plain' }), 'hello.txt');

  const response = await fetch(`${baseUrl}/upload`, {
    method: 'POST',
    headers: { 'x-user-id': 'student-1' },
    body: form,
  });
  const document = await response.json();

  assert.equal(response.status, 201);
  assert.equal(document.originalName, 'hello.txt');
  assert.equal(document.size, 14);
  assert.equal(document.owner, 'student-1');
  assert.equal('storageName' in document, false);

  const storedFiles = await fs.readdir(storageDirectory);
  assert.equal(storedFiles.length, 1);
});

test('documents can be listed and downloaded by ID', async () => {
  const form = new FormData();
  form.append('file', new Blob(['download content']), 'download.txt');
  const uploadResponse = await fetch(`${baseUrl}/upload`, { method: 'POST', body: form });
  const document = await uploadResponse.json();

  const listResponse = await fetch(`${baseUrl}/documents`);
  assert.equal(listResponse.status, 200);
  assert.ok((await listResponse.json()).some((item) => item.id === document.id));

  const downloadResponse = await fetch(
    `${baseUrl}/documents/${document.id}/download`,
  );
  assert.equal(downloadResponse.status, 200);
  assert.match(downloadResponse.headers.get('content-disposition'), /download\.txt/);
  assert.equal(await downloadResponse.text(), 'download content');
});

test('missing files and unknown document IDs return clear client errors', async () => {
  const noFileResponse = await fetch(`${baseUrl}/upload`, {
    method: 'POST',
    body: new FormData(),
  });
  assert.equal(noFileResponse.status, 400);

  const downloadResponse = await fetch(`${baseUrl}/documents/unknown/download`);
  assert.equal(downloadResponse.status, 404);
  assert.deepEqual(await downloadResponse.json(), { error: 'Document not found' });
});

test('uploads above the configured size limit return 413', async () => {
  const limitedApp = createApp({
    storageDirectory: path.join(storageDirectory, 'limited'),
    maxFileSize: 4,
  });
  const limitedServer = limitedApp.listen(0, '127.0.0.1');
  await once(limitedServer, 'listening');

  try {
    const form = new FormData();
    form.append('file', new Blob(['more than four bytes']), 'large.txt');
    const response = await fetch(
      `http://127.0.0.1:${limitedServer.address().port}/upload`,
      { method: 'POST', body: form },
    );

    assert.equal(response.status, 413);
  } finally {
    await new Promise((resolve, reject) => {
      limitedServer.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test('rejects invalid upload limits and oversized owner identifiers', async () => {
  assert.throws(
    () => createApp({ storageDirectory, maxFileSize: 0 }),
    /MAX_FILE_SIZE_BYTES must be a positive safe integer/,
  );

  const form = new FormData();
  form.append('file', new Blob(['content']), 'owner.txt');
  const response = await fetch(`${baseUrl}/upload`, {
    method: 'POST',
    headers: { 'x-user-id': 'x'.repeat(129) },
    body: form,
  });

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    error: 'Owner identifier must be 128 characters or fewer',
  });
});
