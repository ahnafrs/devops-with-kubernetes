const http = require('http');
const { Pool } = require('pg');
const { connect, StringCodec } = require('nats');

const PORT = process.env.PORT;
const MAX_TODO_LENGTH = Number(process.env.MAX_TODO_LENGTH);
const DATABASE_URL = process.env.DATABASE_URL;
const NATS_URL = process.env.NATS_URL;
const NATS_SUBJECT = process.env.NATS_SUBJECT || 'todos.events';

if (!PORT || !MAX_TODO_LENGTH || !DATABASE_URL) {
  throw new Error('Missing required environment variables (PORT, MAX_TODO_LENGTH, DATABASE_URL)');
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  connectionTimeoutMillis: 2000,
});

const sc = StringCodec();
let natsConn = null;
let dbInitialized = false;

const initNats = async () => {
  if (!NATS_URL) return;
  while (!natsConn) {
    try {
      natsConn = await connect({ servers: NATS_URL, maxReconnectAttempts: -1 });
      console.log(`Connected to NATS at ${NATS_URL}`);
    } catch (err) {
      console.error('Waiting for NATS...', err.message);
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }
};

const publishEvent = (event, todo, message) => {
  if (!natsConn) {
    console.warn('NATS not connected, skipping publish');
    return;
  }
  try {
    const payload = JSON.stringify({ event, todo, message });
    natsConn.publish(NATS_SUBJECT, sc.encode(payload));
    console.log(`Published to NATS (${NATS_SUBJECT}): ${message}`);
  } catch (err) {
    console.error('Failed to publish to NATS:', err.message);
  }
};

const initDb = async () => {
  while (!dbInitialized) {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS todos (
          id SERIAL PRIMARY KEY,
          text VARCHAR(140) NOT NULL,
          done BOOLEAN NOT NULL DEFAULT FALSE
        );
      `);
      dbInitialized = true;
      console.log('Connected to Postgres and initialized todos table');
    } catch (err) {
      console.error('Waiting for Postgres...', err.message);
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
};

const server = http.createServer(async (req, res) => {
  const timestamp = new Date().toISOString();

  if (req.method === 'GET' && req.url === '/healthz') {
    if (!dbInitialized) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'unhealthy', reason: 'db not initialized' }));
      return;
    }
    try {
      await pool.query('SELECT 1');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok' }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'unhealthy', reason: err.message }));
    }
    return;
  }

  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('OK');
    return;
  }

  console.log(`[${timestamp}] Incoming request: ${req.method} ${req.url}`);

  if (req.method === 'GET' && (req.url === '/todos' || req.url === '/todos/')) {
    try {
      const result = await pool.query('SELECT id, text, done FROM todos ORDER BY id ASC');
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(result.rows));
    } catch (err) {
      console.error(`[${timestamp}] Error fetching todos:`, err.message);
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
        console.log(`[${timestamp}] POST /todos payload (length=${text.length}): "${text}"`);

        if (!text) {
          console.warn(`[${timestamp}] REJECTED todo: empty text`);
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Todo text is required' }));
          return;
        }
        if (text.length > MAX_TODO_LENGTH) {
          console.warn(
            `[${timestamp}] REJECTED todo (length=${text.length} > ${MAX_TODO_LENGTH}): "${text}"`
          );
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: `Todo must be at most ${MAX_TODO_LENGTH} characters` }));
          return;
        }
        const result = await pool.query(
          'INSERT INTO todos (text) VALUES ($1) RETURNING id, text, done',
          [text]
        );
        const newTodo = result.rows[0];
        console.log(`[${timestamp}] CREATED todo id=${newTodo.id}: "${newTodo.text}"`);
        publishEvent('created', newTodo, `A todo was created: "${newTodo.text}" (id: ${newTodo.id})`);
        res.writeHead(201, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(newTodo));
      } catch (err) {
        console.error(`[${timestamp}] Error creating todo:`, err.message);
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid request or database error' }));
      }
    });
    return;
  }

  const putMatch = req.method === 'PUT' && req.url.match(/^\/todos\/(\d+)\/?$/);
  if (putMatch) {
    const id = Number(putMatch[1]);
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', async () => {
      try {
        const parsed = body ? JSON.parse(body) : {};
        const done = typeof parsed.done === 'boolean' ? parsed.done : true;
        const result = await pool.query(
          'UPDATE todos SET done = $1 WHERE id = $2 RETURNING id, text, done',
          [done, id]
        );
        if (result.rows.length === 0) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Todo not found' }));
          return;
        }
        const updated = result.rows[0];
        console.log(`[${timestamp}] UPDATED todo id=${updated.id} done=${updated.done}`);
        publishEvent(
          'updated',
          updated,
          `A todo was updated: "${updated.text}" (id: ${updated.id}, done: ${updated.done})`
        );
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(updated));
      } catch (err) {
        console.error(`[${timestamp}] Error updating todo ${id}:`, err.message);
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid request or database error' }));
      }
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not Found' }));
});

server.listen(PORT, () => {
  console.log(`Todo backend started in port ${PORT}`);
  initDb();
  initNats();
});