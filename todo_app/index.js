const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const dir = '/usr/src/app/files';
const imagePath = path.join(dir, 'image.jpg');
const tempPath = path.join(dir, 'image.tmp');
const metaPath = path.join(dir, 'image_timestamp.txt');
const CACHE_MS = 10 * 60 * 1000;

fs.mkdirSync(dir, { recursive: true });

let isDownloading = false;

const downloadImage = async () => {
  if (isDownloading) return;
  isDownloading = true;
  try {
    const response = await fetch('https://picsum.photos/1200');
    if (!response.ok) {
      throw new Error(`Image fetch failed: ${response.status}`);
    }
    const buffer = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(tempPath, buffer);
    fs.renameSync(tempPath, imagePath);
    fs.writeFileSync(metaPath, String(Date.now()));
    console.log('Downloaded new cached image');
  } catch (err) {
    console.error('Error downloading image:', err.message);
  } finally {
    isDownloading = false;
  }
};

const isImageExpired = () => {
  try {
    const fetchedAt = parseInt(fs.readFileSync(metaPath, 'utf8').trim(), 10);
    if (Number.isNaN(fetchedAt)) return true;
    return Date.now() - fetchedAt >= CACHE_MS;
  } catch (err) {
    return true;
  }
};

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`<!DOCTYPE html>
<html>
  <head>
    <title>Todo App</title>
    <style>
      body { font-family: Arial, sans-serif; text-align: center; margin: 40px auto; max-width: 600px; }
      img { width: 380px; height: 380px; object-fit: cover; border-radius: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
      footer { margin-top: 20px; color: #666; font-size: 14px; }
    </style>
  </head>
  <body>
    <h1>Todo App</h1>
    <img src="/image" alt="Random cached picture" />
    <footer>DevOps with Kubernetes 2026</footer>
  </body>
</html>`);
    return;
  }

  if (req.method === 'GET' && req.url === '/image') {
    if (!fs.existsSync(imagePath)) {
      await downloadImage();
    } else if (isImageExpired()) {
      downloadImage();
    }

    if (fs.existsSync(imagePath)) {
      res.writeHead(200, {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'no-store',
      });
      fs.createReadStream(imagePath).pipe(res);
    } else {
      res.writeHead(503, { 'Content-Type': 'text/plain' });
      res.end('Image not available yet');
    }
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
});