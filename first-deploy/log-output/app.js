const fs = require('node:fs/promises');
const http = require('node:http');

const port = Number(process.env.PORT ?? 3000);
const counterPath = process.env.COUNTER_PATH;
const counterUrl = process.env.COUNTER_URL;
const infoPath = process.env.INFO_PATH;

async function counter() {
  if (counterUrl) {
    const result = await fetch(counterUrl, { signal: AbortSignal.timeout(3000) });
    if (!result.ok) throw new Error('The counter service returned an error.');
    return (await result.text()).trim();
  }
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
    const metadata = infoPath
      ? `file content: ${(await fs.readFile(infoPath, 'utf8')).trim()}\nenv variable: MESSAGE=${process.env.MESSAGE}\n`
      : '';
    response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end(`${metadata}${summary}\n`);
  } catch (error) {
    response.writeHead(503).end('Status is temporarily unavailable.\n');
  }
});

server.listen(port, '0.0.0.0');
