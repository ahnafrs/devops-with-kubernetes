const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PING_PONG_URL = process.env.PING_PONG_URL || 'http://ping-pong-svc:80/pings';
const MESSAGE = process.env.MESSAGE || '';
const logPath = path.join('/usr/src/app/files', 'log.txt');
const infoPath = path.join('/usr/src/app/config', 'information.txt');

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/healthz') {
    try {
      const response = await fetch(PING_PONG_URL, {
        signal: AbortSignal.timeout(3000),
      });
      if (!response.ok) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Ping-pong unhealthy');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end('ok');
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Ping-pong unreachable');
    }
    return;
  }

  if (req.method === 'GET' && (req.url === '/' || req.url === '/status')) {
    try {
      const logContent = fs.readFileSync(logPath, 'utf8').trim();
      let fileContent = '';
      try {
        fileContent = fs.readFileSync(infoPath, 'utf8').trim();
      } catch (e) {
        fileContent = 'file not found';
      }

      let pongs = '0';
      try {
        const response = await fetch(PING_PONG_URL, {
          signal: AbortSignal.timeout(3000),
        });
        if (response.ok) {
          pongs = (await response.text()).trim();
        }
      } catch (e) {
        console.error('Failed to fetch pongs:', e.message);
      }

      const output = [
        `file content: ${fileContent}`,
        `env variable: MESSAGE=${MESSAGE}`,
        `${logContent}.`,
        `Ping / Pongs: ${pongs}`,
      ].join('\n');

      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(output);
    } catch (err) {
      res.writeHead(503, { 'Content-Type': 'text/plain' });
      res.end('Waiting for log file...');
    }
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});