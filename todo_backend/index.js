const http = require('http');
const { Pool } = require('pg');

const PORT = process.env.PORT;
const MAX_TODO_LENGTH = Number(process.env.MAX_TODO_LENGTH);
const DATABASE_URL = process.env.DATABASE_URL;

if (!PORT || !MAX_TODO_LENGTH || !DATABASE_URL) {
  throw new Error('Missing required environment variables (PORT, MAX_TODO_LENGTH, DATABASE_URL)');
}

const pool = new Pool({ connectionString: DATABASE_URL });

const initDb = async () => {
  while (true) {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS todos (
          id SERIAL PRIMARY KEY,
          text VARCHAR(140) NOT NULL,
          done BOOLEAN NOT NULL DEFAULT FALSE
        );
      `);
      console.log('Connected to Postgres and initialized todos table');
      return;
    } catch (err) {
      console.error('Waiting for Postgres...', err.message);
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
};

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && (req.url === '/todos' || req.url === '/todos/')) {
    try {
      const result = await pool.query('SELECT id, text, done FROM todos ORDER BY id ASC');
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(result.rows));
    } catch (err) {
      console.error('Error fetching todos:', err.message);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Database error' }));
    }
    return;
  }

  if (req.method === 'POST' && (req.url === '/todos' || req.url === '/todos/')) {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', async () => {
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
        const result = await pool.query(
          'INSERT INTO todos (text) VALUES ($1) RETURNING id, text, done',
          [text]
        );
        const newTodo = result.rows[0];
        console.log('Created todo:', newTodo);
        res.writeHead(201, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(newTodo));
      } catch (err) {
        console.error('Error creating todo:', err.message);
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid request or database error' }));
      }
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not Found' }));
});

initDb().then(() => {
  server.listen(PORT, () => {
    console.log(`Todo backend started in port ${PORT}`);
  });
});