import subprocess

res = subprocess.run([
    'ssh', '-i', 'do_key.pem', '-o', 'StrictHostKeyChecking=no', 'root@77.216.184.165',
    'cd /var/www/affiliate && node verify_cj_auth.js'
], capture_output=True, text=True)

print("STDOUT:", res.stdout)
print("STDERR:", res.stderr)

