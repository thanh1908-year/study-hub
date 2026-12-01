# Chạy: powershell -ExecutionPolicy Bypass -File scripts\setup.ps1
$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")

function Assert-Command([string]$name) {
  if (-not (Get-Command $name -ErrorAction SilentlyContinue)) {
    throw "Không tìm thấy '$name'. Hãy cài đặt rồi chạy lại script này."
  }
}

Assert-Command "node"
Assert-Command "npm"
Assert-Command "python"

Write-Host "[1/6] Cài dependency Node..." -ForegroundColor Cyan
cmd /c npm install

Write-Host "[2/6] Cài dependency Python (SymPy, OCR, PDF, DOCX)..." -ForegroundColor Cyan
python -m pip install -r solver\requirements.txt

Write-Host "[3/6] Chuẩn bị .env.local..." -ForegroundColor Cyan
if (-not (Test-Path ".env.local")) {
  Copy-Item ".env.example" ".env.local"
  $bytes = New-Object byte[] 18
  $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  $rng.GetBytes($bytes)
  $password = [Convert]::ToBase64String($bytes).Replace("+", "-").Replace("/", "_").TrimEnd("=")
  (Get-Content ".env.local") -replace '^ADMIN_PASSWORD=.*', "ADMIN_PASSWORD=$password" | Set-Content ".env.local"
  Write-Host "  Đã tạo mật khẩu admin ngẫu nhiên trong .env.local (giữ file này riêng tư)." -ForegroundColor Yellow
} else {
  Write-Host "  .env.local đã tồn tại, giữ nguyên cấu hình hiện tại."
}

Write-Host "[4/6] Tạo database D1 local và nạp nội dung..." -ForegroundColor Cyan
cmd /c npm run db:migrate:local

$password = ""
$line = Get-Content ".env.local" | Where-Object { $_ -match '^ADMIN_PASSWORD=' } | Select-Object -First 1
if ($line) { $password = $line.Substring("ADMIN_PASSWORD=".Length) }
if ($password) {
  node scripts/create-admin.mjs --local --password $password
} else {
  node scripts/create-admin.mjs --local
}

Write-Host "[5/6] Kiểm tra bộ giải..." -ForegroundColor Cyan
python solver\selftest.py

Write-Host "[6/6] Kiểm tra kiểu TypeScript..." -ForegroundColor Cyan
cmd /c npm run typecheck

Write-Host ""
Write-Host "Xong. Chạy 2 terminal:" -ForegroundColor Green
Write-Host "  Terminal 1: python solver\main.py"
Write-Host "  Terminal 2: cmd /c npm run dev"
Write-Host "Mở http://localhost:3000 - đăng nhập bằng ADMIN_EMAIL/ADMIN_PASSWORD trong .env.local."
