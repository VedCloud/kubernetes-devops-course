const http = require('node:http');
const fs = require('node:fs');

const file = process.env.COUNTER_PATH;
let requests = 0;
if (file) {
  try {
    requests = Number(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

const server = http.createServer((request, response) => {
  if (request.method === 'GET' && request.url === '/count') {
    response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end(`${requests}\n`);
    return;
  }
  if (request.method !== 'GET' || request.url !== '/pingpong') {
    response.writeHead(404).end();
    return;
  }

  const next = requests + 1;
  if (file) {
    try {
      fs.writeFileSync(`${file}.tmp`, `${next}\n`);
      fs.renameSync(`${file}.tmp`, file);
    } catch (error) {
      response.writeHead(503).end('Counter storage is temporarily unavailable.\n');
      return;
    }
  }
  response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  response.end(`pong ${requests}\n`);
  requests = next;
});

server.listen(Number(process.env.PORT ?? 3000), '0.0.0.0');
