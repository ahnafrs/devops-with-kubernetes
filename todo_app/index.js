const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT;
const IMAGE_DIR = process.env.IMAGE_DIR;
const IMAGE_URL = process.env.IMAGE_URL;
const IMAGE_CACHE_MINUTES = Number(process.env.IMAGE_CACHE_MINUTES);
const TODOS_API_URL = process.env.TODOS_API_URL;
const MAX_TODO_LENGTH = Number(process.env.MAX_TODO_LENGTH);

if (!PORT || !IMAGE_DIR || !IMAGE_URL || !IMAGE_CACHE_MINUTES || !TODOS_API_URL || !MAX_TODO_LENGTH) {
  throw new Error('Missing required environment variables from ConfigMap');
}

const CACHE_MS = IMAGE_CACHE_MINUTES * 60 * 1000;
const imagePath = path.join(IMAGE_DIR, 'image.jpg');
const tempPath = path.join(IMAGE_DIR, 'image.tmp');
const metaPath = path.join(IMAGE_DIR, 'image_timestamp.txt');

fs.mkdirSync(IMAGE_DIR, { recursive: true });

let isDownloading = false;

const downloadImage = async () => {
  if (isDownloading) return;
  isDownloading = true;
  try {
    const response = await fetch(IMAGE_URL);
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
      body { font-family: Arial, sans-serif; text-align: center; margin: 40px auto; max-width: 650px; padding: 0 16px; }
      img { width: 220px; height: 220px; object-fit: cover; border-radius: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); margin-bottom: 24px; }
      .todo-form { display: flex; justify-content: center; gap: 10px; margin-bottom: 24px; }
      .todo-form input { width: 340px; padding: 10px 12px; border: 2px solid #4caf50; border-radius: 6px; font-size: 14px; outline: none; }
      .todo-form button { padding: 10px 20px; background: #4caf50; color: #fff; border: none; border-radius: 6px; font-size: 14px; cursor: pointer; }
      .todo-form button:hover { background: #43a047; }
      ul { list-style: none; padding: 0; text-align: left; }
      li { background: #f9f9f9; border: 1px solid #e0e0e0; border-left: 4px solid #4caf50; padding: 14px 16px; margin-bottom: 10px; border-radius: 4px; }
      footer { margin-top: 24px; color: #666; font-size: 14px; }
    </style>
  </head>
  <body>
    <h1>Todo App</h1>
    <img src="/image" alt="Random cached picture" />
    <form class="todo-form" id="todo-form">
      <input type="text" id="todo-input" maxlength="${MAX_TODO_LENGTH}" placeholder="Enter a new todo (max ${MAX_TODO_LENGTH} characters)" required />
      <button type="submit">Send</button>
    </form>
    <h2>Todos</h2>
    <ul id="todo-list"></ul>
    <footer>DevOps with Kubernetes 2026</footer>
    <script>
      const TODOS_API_URL = ${JSON.stringify(TODOS_API_URL)};
      const listEl = document.getElementById('todo-list');
      const formEl = document.getElementById('todo-form');
      const inputEl = document.getElementById('todo-input');

      const renderTodos = (todos) => {
        listEl.innerHTML = '';
        todos.forEach((todo) => {
          const li = document.createElement('li');
          li.textContent = todo.text;
          listEl.appendChild(li);
        });
      };

      const loadTodos = async () => {
        const res = await fetch(TODOS_API_URL);
        const todos = await res.json();
        renderTodos(todos);
      };

      formEl.addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = inputEl.value.trim();
        if (!text) return;
        const res = await fetch(TODOS_API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
        });
        if (res.ok) {
          inputEl.value = '';
          await loadTodos();
        }
      });

      loadTodos();
    </script>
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