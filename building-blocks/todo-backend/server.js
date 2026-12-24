const http = require('node:http');

const port = Number(process.env.PORT);
const maxLength = Number(process.env.TODO_MAX_LENGTH);
if (!Number.isInteger(port) || port < 1 || port > 65535 || !Number.isInteger(maxLength) || maxLength < 1) {
  throw new Error('Provide a valid PORT and TODO_MAX_LENGTH.');
}

const todos = ['Deploy the app', 'Check the logs', 'Review the course exercises'];

function send(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(body));
}

const server = http.createServer(async (request, response) => {
  if (request.url !== '/todos') return send(response, 404, { error: 'Unknown endpoint' });
  if (request.method === 'GET') return send(response, 200, todos);
  if (request.method !== 'POST') return send(response, 405, { error: 'Method not supported' });

  try {
    let body = '';
    for await (const chunk of request.setEncoding('utf8')) {
      body += chunk;
      if (body.length > 32768) return send(response, 413, { error: 'Request is too large' });
    }
    const todo = JSON.parse(body)?.todo;
    if (typeof todo !== 'string' || !todo.trim() || [...todo.trim()].length > maxLength) {
      return send(response, 400, { error: `Enter a todo between 1 and ${maxLength} characters.` });
    }
    todos.push(todo.trim());
    send(response, 201, { todo: todo.trim() });
  } catch (error) {
    if (!response.headersSent) send(response, 400, { error: 'Enter valid JSON.' });
  }
});

server.listen(port, '0.0.0.0');
