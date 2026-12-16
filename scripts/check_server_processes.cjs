const { Client } = require('ssh2');
const fs = require('fs');

const conn = new Client();
conn.on('ready', () => {
  conn.exec(`
    ps aux | grep -E "node|cron|sync|deploy|expansion" | grep -v grep
    crontab -l
  `, (err, stream) => {
    if (err) throw err;
    stream.on('data', d => process.stdout.write(d));
    stream.on('close', () => {
      conn.end();
    });
  });
}).connect({
  host: '77.216.184.165',
  username: 'root',
  privateKey: fs.readFileSync('./do_key.pem')
});

