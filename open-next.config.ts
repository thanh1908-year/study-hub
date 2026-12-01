import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Bộ nhớ đệm ISR mặc định là "dummy" (không cache) để không cần tạo thêm R2 bucket.
// Toàn bộ trang đọc D1 đều được đánh dấu force-dynamic nên dữ liệu luôn mới.
export default defineCloudflareConfig({});
