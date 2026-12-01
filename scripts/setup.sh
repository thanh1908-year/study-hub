#!/usr/bin/env bash
# Chạy: bash scripts/setup.sh
set -euo pipefail
cd "$(dirname "$0")/.."

for cmd in node npm python3; do
  command -v "$cmd" >/dev/null 2>&1 || { echo "Không tìm thấy '$cmd'. Hãy cài đặt rồi chạy lại." >&2; exit 1; }
done

echo "[1/6] Cài dependency Node..."
npm install

echo "[2/6] Cài dependency Python (SymPy, OCR, PDF, DOCX)..."
python3 -m pip install -r solver/requirements.txt

echo "[3/6] Chuẩn bị .env.local..."
if [ ! -f .env.local ]; then
  cp .env.example .env.local
  PASSWORD="$(python3 -c 'import secrets; print(secrets.token_urlsafe(18))')"
  sed -i.bak "s|^ADMIN_PASSWORD=.*|ADMIN_PASSWORD=${PASSWORD}|" .env.local
  rm -f .env.local.bak
  echo "  Đã tạo mật khẩu admin ngẫu nhiên trong .env.local (giữ file này riêng tư)."
else
  echo "  .env.local đã tồn tại, giữ nguyên cấu hình hiện tại."
fi

echo "[4/6] Tạo database D1 local và nạp nội dung..."
npm run db:migrate:local

PASSWORD="$(grep -E '^ADMIN_PASSWORD=' .env.local | head -n1 | cut -d= -f2- || true)"
if [ -n "$PASSWORD" ]; then
  node scripts/create-admin.mjs --local --password "$PASSWORD"
else
  node scripts/create-admin.mjs --local
fi

echo "[5/6] Kiểm tra bộ giải..."
python3 solver/selftest.py

echo "[6/6] Kiểm tra kiểu TypeScript..."
npm run typecheck

cat <<'EOF'

Xong. Chạy 2 terminal:
  Terminal 1: python3 solver/main.py
  Terminal 2: npm run dev
Mở http://localhost:3000 - đăng nhập bằng ADMIN_EMAIL/ADMIN_PASSWORD trong .env.local.
EOF
