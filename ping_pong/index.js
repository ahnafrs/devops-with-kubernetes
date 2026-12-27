const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const dir = '/usr/src/app/files';
const filePath = path.join(dir, 'pongs.txt');

fs.mkdirSync(dir, { recursive: true });

const readCounter = () => {
  try {
    const value = parseInt(fs.readFileSync(filePath, 'utf8').trim(), 10);
    return Number.isNaN(value) ? 0 : value;
  } catch (err) {
    return 0;
  }
};

let counter = readCounter();

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && (req.url === '/pingpong' || req.url === '/pingpong/')) {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`pong ${counter}`);
    counter += 1;
    fs.writeFileSync(filePath, String(counter));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});