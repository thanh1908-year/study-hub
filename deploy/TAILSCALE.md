# Tailscale: public site + admin riêng

Mô hình bạn chọn: người học truy cập site công khai, còn trang quản trị chỉ mở trong tailnet.

## 1. Cài Tailscale trên máy chủ

```bash
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up
tailscale status
```

Nếu máy chủ không có màn hình, dùng auth key (Tailscale admin console → Settings → Authentication keys):

```bash
sudo tailscale up --authkey=tskey-auth-xxxx --accept-routes
```

Kiểm tra IP nội bộ:

```bash
tailscale ip -4   # ví dụ 100.x.y.z
```

## 2. Hai lớp chặn admin

1. **Caddy** (`deploy/Caddyfile`): domain public chặn `/admin*`; domain admin chỉ chấp nhận `100.64.0.0/10` và `fd7a:115c:a1e0::/48`.
2. **App**: `app/admin/page.tsx` và `lib/api-auth.ts` kiểm tra lại IP từ `X-Forwarded-For`/`X-Real-IP` + role `admin`.

> Quan trọng: reverse proxy phải **ghi đè** `X-Forwarded-For` bằng `{remote_host}` (đã cấu hình trong Caddyfile). Nếu để client tự gửi header này, kẻ tấn công có thể giả IP tailnet.

## 3. DNS & chạy dịch vụ

- Trỏ domain public và domain admin về IP public của máy chủ.
- Đặt biến môi trường cho Caddy (file `Caddyfile` dùng giá trị mặc định nếu bạn không đặt):

```bash
export STUDY_DOMAIN=study.example.com
export ADMIN_DOMAIN=admin.example.com
export CADDY_EMAIL=admin@example.com
```

- Chạy `docker compose up -d` (đã đặt `ADMIN_PASSWORD`) hoặc chạy thủ công như README.
- Vào `https://admin.example.com` từ thiết bị đã bật Tailscale → đăng nhập tài khoản admin → quản trị.
- Vào `https://study.example.com` không cần Tailscale.

## 4. Kiểm tra nhanh

Từ một thiết bị **không** có Tailscale:

```bash
curl -I https://study.example.com/admin   # 403
curl -I https://admin.example.com         # 403
```

Từ thiết bị **có** Tailscale:

```bash
curl -I https://admin.example.com         # 200 sau khi đăng nhập
```
