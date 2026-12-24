const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const port = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

const cacheDirectory = process.env.IMAGE_CACHE_DIR ?? '.cache';
const imagePath = path.join(cacheDirectory, 'current-image');
const imageSource = process.env.IMAGE_SOURCE ?? 'https://picsum.photos/1200';
const cacheLifetime = 60 * 60 * 1000;
let refresh;

const homePage = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Todo app</title>
<h1>Todo app</h1>
<img src="/image" alt="Hourly picture" width="480">
<p><label>New todo <input maxlength="140"></label> <button type="button">Send</button></p>
<ul><li>Deploy the app</li><li>Check the logs</li><li>Review the course exercises</li></ul>
</html>`;

async function fetchAndStoreImage() {
  const result = await fetch(imageSource, { signal: AbortSignal.timeout(10000) });
  if (!result.ok || !/^image\/(jpeg|png)(?:;|$)/i.test(result.headers.get('content-type') ?? '')) {
    throw new Error('Image source did not return a JPEG or PNG.');
  }
  const image = Buffer.from(await result.arrayBuffer());
  await fs.mkdir(cacheDirectory, { recursive: true });
  await fs.writeFile(`${imagePath}.tmp`, image);
  await fs.rename(`${imagePath}.tmp`, imagePath);
  return image;
}

async function loadImage() {
  const existing = await fs.stat(imagePath).catch((error) => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  if (existing && Date.now() - existing.mtimeMs < cacheLifetime) {
    return fs.readFile(imagePath);
  }
  refresh ??= fetchAndStoreImage().finally(() => { refresh = undefined; });
  try {
    return await refresh;
  } catch (error) {
    if (existing) return fs.readFile(imagePath);
    throw error;
  }
}

const server = http.createServer(async (request, response) => {
  if (request.method !== 'GET') {
    response.writeHead(404).end();
    return;
  }

  if (request.url === '/') {
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    response.end(homePage);
    return;
  }
  if (request.url !== '/image') {
    response.writeHead(404).end();
    return;
  }

  try {
    const image = await loadImage();
    const mimeType = image[0] === 0x89 ? 'image/png' : 'image/jpeg';
    response.writeHead(200, { 'Content-Type': mimeType, 'Cache-Control': 'no-store' });
    response.end(image);
  } catch (error) {
    console.error('Could not load the picture:', error.message);
    response.writeHead(502).end('Picture is temporarily unavailable.\n');
  }
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Server started in port ${port}`);
});
