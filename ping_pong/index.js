const http = require('http');
const { Pool } = require('pg');

const PORT = process.env.PORT || 3000;
const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is required');
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  connectionTimeoutMillis: 2000,
});

let dbInitialized = false;

const initDb = async () => {
  while (!dbInitialized) {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS pings (
          id INTEGER PRIMARY KEY,
          count INTEGER NOT NULL
        );
      `);
      await pool.query(`
        INSERT INTO pings (id, count)
        VALUES (1, 0)
        ON CONFLICT (id) DO NOTHING;
      `);
      dbInitialized = true;
      console.log('Connected to Postgres and initialized pings table');
    } catch (err) {
      console.error('Waiting for Postgres...', err.message);
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
};

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === 'GET' && req.url === '/healthz') {
      if (!dbInitialized) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Database not initialized');
        return;
      }
      await pool.query('SELECT 1');
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end('ok');
      return;
    }

    if (req.method === 'GET' && req.url === '/') {
      const userAgent = req.headers['user-agent'] || '';
      if (userAgent.startsWith('GoogleHC')) {
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('OK');
        return;
      }

      const result = await pool.query(
        'UPDATE pings SET count = count + 1 WHERE id = 1 RETURNING count'
      );
      const newCount = result.rows[0].count;
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(`pong ${newCount - 1}`);
      return;
    }

    if (req.method === 'GET' && (req.url === '/pings' || req.url === '/pings/')) {
      const result = await pool.query('SELECT count FROM pings WHERE id = 1');
      const count = result.rows[0] ? result.rows[0].count : 0;
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(String(count));
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  } catch (err) {
    console.error('Database query error:', err.message);
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('Database error');
  }
});

server.listen(PORT, () => {
  console.log(`Server started in port ${PORT}`);
  initDb();
});