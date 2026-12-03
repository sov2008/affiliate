const fs = require('fs');
const path = require('path');
const os = require('os');
const { Client } = require('ssh2');
const { normalizePrivateKey } = require('./prepare_deploy_key.cjs');

const distDir = path.resolve(__dirname, '../deals-portal/dist');
const deployHost = process.env.PROMORADAR_SSH_HOST;
const deployUser = process.env.PROMORADAR_SSH_USER;
const deployKeyPath = path.resolve(
  process.env.PROMORADAR_SSH_KEY_PATH
    || path.join(os.homedir(), '.ssh', 'id_rsa')
);
const tarPath = path.resolve(__dirname, '../deals-portal/dist.tar.gz');
let remoteTarPath;

if (!deployHost) {
  console.error('❌ PROMORADAR_SSH_HOST is required; refusing to use a hardcoded deployment host.');
  process.exit(1);
}

if (!deployUser) {
  console.error('❌ PROMORADAR_SSH_USER is required.');
  process.exit(1);
}

if (!fs.existsSync(deployKeyPath)) {
  console.error(`❌ SSH private key not found at ${deployKeyPath}`);
  process.exit(1);
}

if (!fs.existsSync(distDir) || !fs.existsSync(path.join(distDir, 'server/entry.mjs'))) {
  console.error('❌ deals-portal/dist/server/entry.mjs does not exist! Please run npm run build first.');
  process.exit(1);
}

const deployId = 'deploy_' + Date.now();

console.log(`🚀 Starting direct production deploy: ${deployId}`);
console.log(`📁 Source: ${distDir}`);
console.log('🌐 Target: /var/www/promoradar.store/ssr');

const conn = new Client();

function runCmd(cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let out = '';
      stream.on('data', (d) => { out += d.toString(); });
      stream.stderr.on('data', (d) => { out += d.toString(); });
      stream.on('close', (code) => {
        if (code !== 0) return reject(new Error(`Command exited with ${code}: ${out}`));
        resolve(out.trim());
      });
    });
  });
}

function uploadDirectory(sftp, localDir, remoteDir) {
  return new Promise(async (resolve, reject) => {
    try {
      await runCmd(`mkdir -p "${remoteDir}"`);
      const entries = fs.readdirSync(localDir, { withFileTypes: true });
      for (const entry of entries) {
        const localPath = path.join(localDir, entry.name);
        const remotePath = `${remoteDir}/${entry.name}`;
        if (entry.isDirectory()) {
          await uploadDirectory(sftp, localPath, remotePath);
        } else {
          await new Promise((resFile, rejFile) => {
            sftp.fastPut(localPath, remotePath, (err) => {
              if (err) return rejFile(err);
              resFile();
            });
          });
        }
      }
      resolve();
    } catch (e) {
      reject(e);
    }
  });
}

conn.on('ready', async () => {
  try {
    console.log(`✅ SSH connected to ${deployHost}`);
    
    const { injectMissingCss } = require('./postbuild_inject_css.cjs');
    if (!injectMissingCss(distDir)) {
      throw new Error('SSR client CSS injection failed; deployment cancelled.');
    }

    console.log('📦 Archiving local dist to tar.gz...');
    const { execSync } = require('child_process');
    execSync(`tar -czf "${tarPath}" -C "${distDir}" .`, { stdio: 'inherit' });

    console.log('📤 Uploading tar.gz to server...');
    const sftp = await new Promise((res, rej) => conn.sftp((err, s) => err ? rej(err) : res(s)));
    
    remoteTarPath = `/tmp/dist_${deployId}.tar.gz`;
    await new Promise((res, rej) => sftp.fastPut(tarPath, remoteTarPath, (err) => err ? rej(err) : res()));
    console.log('✅ Archive uploaded successfully.');

    const pkgPath = path.resolve(__dirname, '../deals-portal/package.json');
    const lockPath = path.resolve(__dirname, '../deals-portal/package-lock.json');
    const digestWorkerPath = path.resolve(__dirname, 'send_watchlist_digests.cjs');
    const couponsDataPath = path.resolve(__dirname, '../deals-portal/src/data/couponsData.ts');
    await runCmd('mkdir -p /var/www/promoradar.store/ssr/scripts /var/www/promoradar.store/ssr/data');
    if (fs.existsSync(pkgPath)) await new Promise((res, rej) => sftp.fastPut(pkgPath, '/var/www/promoradar.store/ssr/package.json', (e) => e ? rej(e) : res()));
    if (fs.existsSync(lockPath)) await new Promise((res, rej) => sftp.fastPut(lockPath, '/var/www/promoradar.store/ssr/package-lock.json.new', (e) => e ? rej(e) : res()));
    if (fs.existsSync(digestWorkerPath)) await new Promise((res, rej) => sftp.fastPut(digestWorkerPath, '/var/www/promoradar.store/ssr/scripts/send_watchlist_digests.cjs', (e) => e ? rej(e) : res()));
    if (fs.existsSync(couponsDataPath)) await new Promise((res, rej) => sftp.fastPut(couponsDataPath, '/var/www/promoradar.store/ssr/data/couponsData.ts', (e) => e ? rej(e) : res()));

    console.log('🔨 Updating the SSR build in place on the server...');
    await runCmd(`
      set -e
      test -f /var/lib/promoradar/.env || { echo "Missing persistent PromoRadar environment file." >&2; exit 1; }
      if [ -e /var/www/promoradar.store/ssr/.env ] && [ ! -L /var/www/promoradar.store/ssr/.env ]; then
        echo "Refusing to replace a regular SSR .env file." >&2
        exit 1
      fi
      if tar -tzf "${remoteTarPath}" | grep -Eq '(^|/)(users\\.db|\\.env)$'; then
        echo "Refusing an SSR archive containing .env or users.db." >&2
        exit 1
      fi
      mkdir -p /var/www/promoradar.store/ssr
      tar -xzf "${remoteTarPath}" -C /var/www/promoradar.store/ssr
      rm -f "${remoteTarPath}"
      cd /var/www/promoradar.store/ssr
      if [ ! -d node_modules ] || ! cmp -s package-lock.json package-lock.json.new; then
        mv -f package-lock.json.new package-lock.json
        npm ci --omit=dev
      else
        rm -f package-lock.json.new
      fi
      ln -sfn /var/lib/promoradar/.env /var/www/promoradar.store/ssr/.env
      pm2 startOrReload /var/www/promoradar.store/ecosystem.config.cjs --update-env && pm2 save
      rm -rf /var/cache/nginx/promoradar/* && nginx -t && systemctl reload nginx
      node /var/www/promoradar.store/ssr/scripts/send_watchlist_digests.cjs || echo "⚠️ Watchlist digest dispatch warning (non-fatal)"
    `);
    console.log('✅ SSR bundle deployed, PM2 reloaded, and Nginx microcache purged!');

    // Cleanup local tar
    if (fs.existsSync(tarPath)) fs.unlinkSync(tarPath);

    conn.end();
    console.log('🎉 DIRECT DEPLOY COMPLETED SUCCESSFULLY!');

    if (process.env.PROMORADAR_INDEXNOW_ON_DEPLOY === 'true') {
      try {
        const { pingIndexNow } = require('./seo_index_pinger.cjs');
        await pingIndexNow();
      } catch (indexErr) {
        console.warn('⚠️ IndexNow ping warning:', indexErr.message);
      }
    } else {
      console.log('ℹ️ IndexNow submission skipped; set PROMORADAR_INDEXNOW_ON_DEPLOY=true to enable.');
    }
  } catch (err) {
    console.error('❌ Deploy failed:', err);
    if (remoteTarPath) {
      try {
        await runCmd(`rm -f -- "${remoteTarPath}"`);
      } catch (cleanupErr) {
        console.error('Remote archive cleanup failed:', cleanupErr.message);
      }
    }
    if (fs.existsSync(tarPath)) {
      try {
        fs.unlinkSync(tarPath);
      } catch (cleanupErr) {
        console.error('Local archive cleanup failed:', cleanupErr.message);
      }
    }
    conn.end();
    process.exit(1);
  }
}).on('error', (err) => {
  console.error('SSH Connection Error:', err);
  process.exit(1);
}).connect({
  host: deployHost,
  port: 22,
  username: deployUser,
  privateKey: normalizePrivateKey(fs.readFileSync(deployKeyPath)),
  readyTimeout: 30000
});



// Automatically synchronize ecosystem state (Server -> GitHub -> Google Drive)
try {
  console.log('📡 Triggering automatic ecosystem state sync to Google Drive & GitHub...');
  const { syncEcosystem } = require('./sync_ecosystem_state.cjs');
  syncEcosystem().catch(e => console.error('Ecosystem sync error:', e.message));
} catch (err) {
  console.warn('Ecosystem sync trigger note:', err.message);
}
