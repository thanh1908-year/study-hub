# Vendor: build-crew engine

`build-crew.js` là engine "crew dựng trang" dùng cho màn mở đầu trang chủ.

- Nguồn: engine UX Pilot (`uxpilot/crew.js`) đang dùng tại `https://kyhao.id.vn/`,
  giữ nguyên phần dựng khung/gõ chữ/con trỏ.
- Đã thêm một dòng cuối để gán `window.__studyhubBuildCrew = startBuildCrew`, nhờ đó
  `components/OpeningBuild.tsx` nạp file như một ES module tĩnh và gọi hàm này.
- Không import vào bundle Next.js: file nằm trong `public/` và chỉ tải khi màn mở
  đầu thực sự chạy (một lần mỗi phiên tab).
