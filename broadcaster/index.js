const { connect, StringCodec } = require('nats');

const NATS_URL = process.env.NATS_URL || 'nats://my-nats.nats.svc.cluster.local:4222';
const NATS_SUBJECT = process.env.NATS_SUBJECT || 'todos';
const NATS_QUEUE = process.env.NATS_QUEUE || 'broadcaster-workers';
const WEBHOOK_URL = process.env.WEBHOOK_URL || '';
const LOG_ONLY = process.env.LOG_ONLY === 'true';

const sc = StringCodec();

async function forwardToExternalService(payload) {
  if (LOG_ONLY || !WEBHOOK_URL) {
    console.log(`[LOG-ONLY] Broadcaster received message (not forwarded): ${JSON.stringify(payload)}`);
    return;
  }

  const res = await fetch(WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(`External service responded with status ${res.status}`);
  }

  console.log(`Forwarded message to ${WEBHOOK_URL}: ${JSON.stringify(payload)}`);
}

async function start() {
  while (true) {
    try {
      const nc = await connect({ servers: NATS_URL });
      console.log(
        `Broadcaster connected to NATS at ${NATS_URL} (subject: ${NATS_SUBJECT}, queue: ${NATS_QUEUE}, logOnly: ${LOG_ONLY})`
      );

      const sub = nc.subscribe(NATS_SUBJECT, { queue: NATS_QUEUE });
      for await (const msg of sub) {
        try {
          const text = sc.decode(msg.data);
          const payload = JSON.parse(text);
          await forwardToExternalService(payload);
        } catch (err) {
          console.error('Failed to process message:', err.message);
        }
      }
    } catch (err) {
      console.error('NATS connection error, retrying in 5s:', err.message);
      await new Promise((r) => setTimeout(r, 5000));
    }
  }
}

start();