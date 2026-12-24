const http = require('node:http');

let requests = 0;

const server = http.createServer((request, response) => {
  if (request.method !== 'GET' || request.url !== '/pingpong') {
    response.writeHead(404).end();
    return;
  }

  response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  response.end(`pong ${requests}\n`);
  requests += 1;
});

server.listen(3000, '0.0.0.0');
