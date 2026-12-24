const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const port = Number(process.env.PORT);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

const cacheDirectory = process.env.IMAGE_CACHE_DIR;
const imageSource = process.env.IMAGE_SOURCE;
const cacheLifetime = Number(process.env.IMAGE_CACHE_MS);
const todoApi = process.env.TODO_API_URL;
const todoLimit = Number(process.env.TODO_MAX_LENGTH);
if (!cacheDirectory || !imageSource || !Number.isSafeInteger(cacheLifetime) || cacheLifetime < 1 ||
    !Number.isInteger(todoLimit) || todoLimit < 1) {
  throw new Error('Provide IMAGE_CACHE_DIR, IMAGE_SOURCE, IMAGE_CACHE_MS, and TODO_MAX_LENGTH.');
}
const imagePath = path.join(cacheDirectory, 'current-image');
let refresh;

const interactive = `
<form id="new-todo">
  <label>New todo <input id="todo" maxlength="${todoLimit}" required></label> <button>Send</button>
</form>
<p id="notice" role="status"></p>
<ul id="todos"></ul>
<script>
  const form = document.getElementById('new-todo');
  const notice = document.getElementById('notice');
  async function refreshTodos() {
    const response = await fetch('/todos');
    if (!response.ok) throw new Error('Could not load todos.');
    const todos = await response.json();
    document.getElementById('todos').replaceChildren(...todos.map(text => {
      const li = document.createElement('li');
      li.textContent = text;
      return li;
    }));
  }
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      const response = await fetch('/todos', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({todo: document.getElementById('todo').value})
      });
      if (!response.ok) throw new Error((await response.json()).error || 'Could not save the todo.');
      form.reset();
      await refreshTodos();
      notice.textContent = 'Todo saved.';
    } catch (error) {
      notice.textContent = error.message;
    }
  });
  refreshTodos().catch(error => { notice.textContent = error.message; });
</script>`;

const homePage = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Todo app</title>
<h1>Todo app</h1>
<img src="/image" alt="Hourly picture" width="480">
${todoApi ? interactive : `<p><label>New todo <input maxlength="${todoLimit}"></label> <button type="button">Send</button></p>
<ul><li>Deploy the app</li><li>Check the logs</li><li>Review the course exercises</li></ul>`}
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
  if (todoApi && request.url === '/todos' && ['GET', 'POST'].includes(request.method)) {
    try {
      const options = { method: request.method, signal: AbortSignal.timeout(5000) };
      if (request.method === 'POST') {
        options.headers = { 'Content-Type': 'application/json' };
        options.body = request;
        options.duplex = 'half';
      }
      const result = await fetch(todoApi, options);
      response.writeHead(result.status, { 'Content-Type': 'application/json; charset=utf-8' });
      response.end(await result.text());
    } catch (error) {
      if (!response.headersSent) response.writeHead(502, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify({ error: 'Todo service temporarily unavailable' }));
    }
    return;
  }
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
