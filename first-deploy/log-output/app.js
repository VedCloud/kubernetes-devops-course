const fs = require('node:fs/promises');
const http = require('node:http');

const port = Number(process.env.PORT ?? 3000);
const counterPath = process.env.COUNTER_PATH;

async function counter() {
  if (!counterPath) return null;
  try {
    return (await fs.readFile(counterPath, 'utf8')).trim();
  } catch (error) {
    if (error.code === 'ENOENT') return '0';
    throw error;
  }
}

const server = http.createServer(async (request, response) => {
  if (request.method !== 'GET' || !['/', '/log'].includes(request.url)) {
    response.writeHead(404).end();
    return;
  }

  try {
    const status = (await fs.readFile('/status/current', 'utf8')).trim();
    const count = await counter();
    const summary = count === null ? status : `${status}. Ping / Pongs: ${count}`;
    response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end(`${summary}\n`);
  } catch (error) {
    response.writeHead(503).end('Status is temporarily unavailable.\n');
  }
});

server.listen(port, '0.0.0.0');
