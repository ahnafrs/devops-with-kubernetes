const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PING_PONG_URL = process.env.PING_PONG_URL || 'http://ping-pong-svc:2345/pings';
const logPath = path.join('/usr/src/app/files', 'log.txt');

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && (req.url === '/' || req.url === '/status')) {
    try {
      const logContent = fs.readFileSync(logPath, 'utf8').trim();
      let pongs = '0';
      try {
        const response = await fetch(PING_PONG_URL);
        if (response.ok) {
          pongs = (await response.text()).trim();
        }
      } catch (e) {
        console.error('Failed to fetch pongs:', e.message);
      }
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(`${logContent}.\nPing / Pongs: ${pongs}`);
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