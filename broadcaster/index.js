const { connect, StringCodec } = require('nats');

const NATS_URL = process.env.NATS_URL;
const NATS_SUBJECT = process.env.NATS_SUBJECT;
const NATS_QUEUE = process.env.NATS_QUEUE;
const WEBHOOK_URL = process.env.WEBHOOK_URL;
const POD_NAME = process.env.HOSTNAME || 'broadcaster';

if (!NATS_URL || !NATS_SUBJECT || !NATS_QUEUE || !WEBHOOK_URL) {
  throw new Error('Missing required env vars: NATS_URL, NATS_SUBJECT, NATS_QUEUE, WEBHOOK_URL');
}

const sc = StringCodec();

const start = async () => {
  while (true) {
    try {
      const nc = await connect({ servers: NATS_URL, maxReconnectAttempts: -1 });
      console.log(`[${POD_NAME}] Connected to NATS at ${NATS_URL}`);

      const sub = nc.subscribe(NATS_SUBJECT, { queue: NATS_QUEUE });
      console.log(`[${POD_NAME}] Subscribed to "${NATS_SUBJECT}" with queue "${NATS_QUEUE}"`);

      for await (const msg of sub) {
        try {
          const raw = sc.decode(msg.data);
          const data = JSON.parse(raw);
          const payload = {
            user: 'bot',
            message: data.message || raw,
          };

          const response = await fetch(WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });

          console.log(
            `[${POD_NAME}] Forwarded to ${WEBHOOK_URL} (status=${response.status}): ${JSON.stringify(payload)}`
          );
        } catch (err) {
          console.error(`[${POD_NAME}] Failed to forward message:`, err.message);
        }
      }
    } catch (err) {
      console.error(`[${POD_NAME}] NATS connection error, retrying in 3s:`, err.message);
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }
};

start();