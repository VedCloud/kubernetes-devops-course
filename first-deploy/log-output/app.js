const { randomUUID } = require('node:crypto');

const id = randomUUID();

function logId() {
  console.log(`${new Date().toISOString()}: ${id}`);
}

logId();
setInterval(logId, 5000);
