const { execFileSync } = require('child_process');
const path = require('path');
const { Storage } = require('@google-cloud/storage');

const DATABASE_URL = process.env.DATABASE_URL;
const GCS_BUCKET = process.env.GCS_BUCKET;

if (!DATABASE_URL || !GCS_BUCKET) {
  throw new Error('DATABASE_URL and GCS_BUCKET environment variables are required');
}

const run = async () => {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `backup-${stamp}.sql`;
  const dumpPath = path.join('/tmp', filename);

  console.log(`Running pg_dump to ${dumpPath}...`);
  execFileSync('pg_dump', ['-v', DATABASE_URL, '-f', dumpPath], { stdio: 'inherit' });

  console.log(`Uploading ${filename} to gs://${GCS_BUCKET}/${filename}...`);
  const storage = new Storage();
  await storage.bucket(GCS_BUCKET).upload(dumpPath, { destination: filename });

  console.log(`Backup uploaded successfully: gs://${GCS_BUCKET}/${filename}`);
};

run().catch((err) => {
  console.error('Backup failed:', err.message);
  process.exit(1);
});