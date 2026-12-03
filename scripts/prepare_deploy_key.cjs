const fs = require('fs');

function normalizePrivateKey(value) {
  let key = Buffer.isBuffer(value) ? value.toString('utf8') : String(value || '');
  key = key.trim();

  if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) {
    key = key.slice(1, -1);
  }

  key = key
    .replace(/\\r\\n/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n');

  if (!/^-----BEGIN (?:OPENSSH |RSA |EC |DSA )?PRIVATE KEY-----$/m.test(key)) {
    throw new Error('PROMORADAR_SSH_PRIVATE_KEY must contain a supported OpenSSH or PEM private key.');
  }

  return `${key.trim()}\n`;
}

function prepareDeployKey(value, destination) {
  if (!destination) throw new Error('A destination path is required for the SSH key.');
  const key = normalizePrivateKey(value);
  fs.writeFileSync(destination, key, { mode: 0o600 });
  fs.chmodSync(destination, 0o600);
  return destination;
}

if (require.main === module) {
  try {
    prepareDeployKey(process.env.PROMORADAR_SSH_PRIVATE_KEY, process.argv[2]);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { normalizePrivateKey, prepareDeployKey };
