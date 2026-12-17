$ErrorActionPreference = "Stop"

$KeyPath = "C:\Users\user\.ssh\promoradar_deploy"
$Server = "root@77.216.184.165"

Write-Host "==> Starting atomic zero-downtime deploy on $Server..." -ForegroundColor Cyan
ssh -i $KeyPath -o StrictHostKeyChecking=no $Server "bash /var/www/affiliate/scripts/deploy_atomic.sh"
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Deploy failed with exit code $LASTEXITCODE" -ForegroundColor Red
    exit $LASTEXITCODE
}
Write-Host "✅ Deploy completed successfully." -ForegroundColor Green

