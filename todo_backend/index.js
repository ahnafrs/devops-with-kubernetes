const http = require('http');

const PORT = process.env.PORT;
const MAX_TODO_LENGTH = Number(process.env.MAX_TODO_LENGTH);

if (!PORT || !MAX_TODO_LENGTH) {
  throw new Error('Missing required environment variables from ConfigMap');
}

let nextId = 4;
const todos = [
  { id: 1, text: 'Learn Kubernetes basics' },
  { id: 2, text: 'Deploy application to cluster' },
  { id: 3, text: 'Configure persistent volumes' },
];

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && (req.url === '/todos' || req.url === '/todos/')) {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(todos));
    return;
  }

  if (req.method === 'POST' && (req.url === '/todos' || req.url === '/todos/')) {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(body || '{}');
        const text = String(parsed.text || parsed.content || '').trim();
        if (!text) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Todo text is required' }));
          return;
        }
        if (text.length > MAX_TODO_LENGTH) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: `Todo must be at most ${MAX_TODO_LENGTH} characters` }));
          return;
        }
        const newTodo = { id: nextId++, text };
        todos.push(newTodo);
        console.log('Created todo:', newTodo);
        res.writeHead(201, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(newTodo));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON body' }));
      }
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not Found' }));
});

server.listen(PORT, () => {
  console.log(`Todo backend started in port ${PORT}`);
});