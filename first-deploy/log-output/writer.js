const fs = require('node:fs/promises');
const { randomUUID } = require('node:crypto');
const { setTimeout } = require('node:timers/promises');

const id = randomUUID();
const statusPath = '/status/current';

async function writeStatus() {
  while (true) {
    const status = `${new Date().toISOString()}: ${id}`;
    await fs.writeFile(`${statusPath}.tmp`, `${status}\n`);
    await fs.rename(`${statusPath}.tmp`, statusPath);
    console.log(status);
    await setTimeout(5000);
  }
}

writeStatus().catch((error) => {
  console.error('Could not write status:', error.message);
  process.exitCode = 1;
});
