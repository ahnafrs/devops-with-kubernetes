const http = require('http');
const fs = require('fs');

const PORT = process.env.PORT || 3000;
const TIMESTAMP_FILE = '/usr/src/app/files/timestamp.txt';
const INFO_FILE = '/etc/config/information.txt';
const MESSAGE = process.env.MESSAGE || '';
const PING_PONG_URL = process.env.PING_PONG_URL || 'http://ping-pong-svc/pings';
const GREETER_URL = process.env.GREETER_URL || 'http://greeter-svc';

async function getPings() {
  const res = await fetch(PING_PONG_URL);
  if (!res.ok) throw new Error(`ping-pong status ${res.status}`);
  return (await res.text()).trim();
}

async function getGreeting() {
  const res = await fetch(GREETER_URL);
  if (!res.ok) throw new Error(`greeter status ${res.status}`);
  return (await res.text()).trim();
}

const server = http.createServer(async (req, res) => {
  if (req.url === '/healthz') {
    try {
      await getPings();
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end('ok');
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('not ready');
    }
    return;
  }

  if (req.url === '/' || req.url === '/status') {
    try {
      const fileContent = fs.existsSync(INFO_FILE)
        ? fs.readFileSync(INFO_FILE, 'utf8').trim()
        : '';
      const timestampLine = fs.existsSync(TIMESTAMP_FILE)
        ? fs.readFileSync(TIMESTAMP_FILE, 'utf8').trim()
        : 'Waiting for timestamp...';
      const pings = await getPings();
      const greeting = await getGreeting();

      const output = [
        `file content: ${fileContent}`,
        `env variable: MESSAGE=${MESSAGE}`,
        timestampLine,
        `Ping / Pongs: ${pings}`,
        `greetings: ${greeting}`,
      ].join('\n');

      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end(output + '\n');
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end(`Error: ${err.message}\n`);
    }
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found\n');
});

server.listen(PORT, () => {
  console.log(`Log output reader started on port ${PORT}`);
});