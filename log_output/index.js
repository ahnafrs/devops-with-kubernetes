const http = require('http');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const randomString = crypto.randomUUID();
let currentStatus = '';

const updateStatus = () => {
  const timestamp = new Date().toISOString();
  currentStatus = `${timestamp}: ${randomString}`;
  console.log(currentStatus);
};

updateStatus();
setInterval(updateStatus, 5000);

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && (req.url === '/' || req.url === '/status')) {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(currentStatus);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});