const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT;
const IMAGE_DIR = process.env.IMAGE_DIR;
const IMAGE_URL = process.env.IMAGE_URL;
const IMAGE_CACHE_MINUTES = Number(process.env.IMAGE_CACHE_MINUTES);
const TODOS_API_URL = process.env.TODOS_API_URL;
const MAX_TODO_LENGTH = Number(process.env.MAX_TODO_LENGTH);
const BACKEND_HEALTH_URL = process.env.BACKEND_HEALTH_URL;

if (
  !PORT ||
  !IMAGE_DIR ||
  !IMAGE_URL ||
  !IMAGE_CACHE_MINUTES ||
  !TODOS_API_URL ||
  !MAX_TODO_LENGTH ||
  !BACKEND_HEALTH_URL
) {
  throw new Error('Missing required environment variables from ConfigMap');
}

const CACHE_MS = IMAGE_CACHE_MINUTES * 60 * 1000;
const imagePath = path.join(IMAGE_DIR, 'image.jpg');
const tempPath = path.join(IMAGE_DIR, 'image.tmp');
const metaPath = path.join(IMAGE_DIR, 'image_timestamp.txt');

fs.mkdirSync(IMAGE_DIR, { recursive: true });

let isDownloading = false;
let isHealthy = true;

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

const failureHtml = `<!DOCTYPE html>
<html>
  <head>
    <title>System Failure</title>
    <style>
      body { font-family: Arial, sans-serif; display: flex; justify-content: center; align-items: center; min-height: 80vh; background: #fff; margin: 0; }
      .failure-box { background: #fdecea; border: 1px solid #f5c2c0; border-radius: 10px; padding: 36px 48px; text-align: center; max-width: 520px; }
      h1 { color: #8b1e1e; margin: 0 0 12px; font-size: 32px; }
      p { color: #a93226; margin: 0; font-size: 16px; }
    </style>
  </head>
  <body>
    <div class="failure-box">
      <h1>System Failure</h1>
      <p>The Todo App is currently unhealthy. Please wait for recovery.</p>
    </div>
  </body>
</html>`;

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/healthz') {
    if (!isHealthy) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'unhealthy' }));
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }

  if (req.method === 'GET' && req.url === '/ready') {
    if (!isHealthy) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'unhealthy' }));
      return;
    }
    try {
      const response = await fetch(BACKEND_HEALTH_URL, {
        signal: AbortSignal.timeout(3000),
      });
      if (!response.ok) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'backend unhealthy' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ready' }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'backend unreachable' }));
    }
    return;
  }

  if (req.method === 'POST' && req.url === '/break') {
    isHealthy = false;
    console.error('App has been manually broken! /healthz will now return 500.');
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'broken' }));
    return;
  }

  if (!isHealthy) {
    res.writeHead(503, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(failureHtml);
    return;
  }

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
      li { display: flex; justify-content: space-between; align-items: center; gap: 12px; background: #f9f9f9; border: 1px solid #e0e0e0; border-left: 4px solid #4caf50; padding: 12px 16px; margin-bottom: 10px; border-radius: 4px; }
      li.done { border-left-color: #9e9e9e; background: #f1f1f1; }
      li.done .todo-text { text-decoration: line-through; color: #757575; }
      .todo-text { word-break: break-word; }
      .mark-done-btn { padding: 6px 12px; background: #1976d2; color: #fff; border: none; border-radius: 4px; font-size: 13px; cursor: pointer; white-space: nowrap; }
      .mark-done-btn:hover { background: #1565c0; }
      .done-label { color: #388e3c; font-weight: bold; font-size: 13px; white-space: nowrap; }
      .break-btn { margin-top: 20px; padding: 10px 20px; background: #d9534f; color: #fff; border: none; border-radius: 6px; font-size: 14px; cursor: pointer; }
      .break-btn:hover { background: #c9302c; }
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
    <button class="break-btn" id="break-btn" type="button">Break the app</button>
    <footer>DevOps with Kubernetes 2026</footer>
    <script>
      const TODOS_API_URL = ${JSON.stringify(TODOS_API_URL)};
      const listEl = document.getElementById('todo-list');
      const formEl = document.getElementById('todo-form');
      const inputEl = document.getElementById('todo-input');
      const breakBtn = document.getElementById('break-btn');

      const markDone = async (id) => {
        const res = await fetch(TODOS_API_URL + '/' + id, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ done: true }),
        });
        if (res.ok) {
          await loadTodos();
        }
      };

      const renderTodos = (todos) => {
        listEl.innerHTML = '';
        todos.forEach((todo) => {
          const li = document.createElement('li');
          if (todo.done) li.classList.add('done');

          const span = document.createElement('span');
          span.className = 'todo-text';
          span.textContent = todo.text;
          li.appendChild(span);

          if (todo.done) {
            const label = document.createElement('span');
            label.className = 'done-label';
            label.textContent = 'Done';
            li.appendChild(label);
          } else {
            const btn = document.createElement('button');
            btn.className = 'mark-done-btn';
            btn.type = 'button';
            btn.textContent = 'Mark done';
            btn.addEventListener('click', () => markDone(todo.id));
            li.appendChild(btn);
          }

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

      breakBtn.addEventListener('click', async () => {
        await fetch('/break', { method: 'POST' });
        window.location.reload();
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