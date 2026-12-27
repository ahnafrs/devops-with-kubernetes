const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const dir = '/usr/src/app/files';
const logPath = path.join(dir, 'log.txt');
const pongsPath = path.join(dir, 'pongs.txt');

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && (req.url === '/' || req.url === '/status')) {
    try {
      const logContent = fs.readFileSync(logPath, 'utf8').trim();
      let pongs = '0';
      try {
        pongs = fs.readFileSync(pongsPath, 'utf8').trim() || '0';
      } catch (e) {
        pongs = '0';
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