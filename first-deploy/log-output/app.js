const { randomUUID } = require('node:crypto');
const http = require('node:http');

const id = randomUUID();

function currentStatus() {
  return `${new Date().toISOString()}: ${id}`;
}

console.log(currentStatus());
setInterval(() => console.log(currentStatus()), 5000);

const port = Number(process.env.PORT ?? 3000);
const server = http.createServer((request, response) => {
  if (request.method !== 'GET' || !['/', '/log'].includes(request.url)) {
    response.writeHead(404).end();
    return;
  }

  response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  response.end(`${currentStatus()}\n`);
});

server.listen(port, '0.0.0.0');
