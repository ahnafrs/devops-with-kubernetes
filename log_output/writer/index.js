const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const dir = '/usr/src/app/files';
const filePath = path.join(dir, 'log.txt');
const randomString = crypto.randomUUID();

fs.mkdirSync(dir, { recursive: true });

const writeStatus = () => {
  const timestamp = new Date().toISOString();
  const line = `${timestamp}: ${randomString}`;
  fs.writeFileSync(filePath, line);
  console.log(line);
};

writeStatus();
setInterval(writeStatus, 5000);