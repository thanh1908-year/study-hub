import type { Metadata } from "next";
import CursorFollower from "@/components/CursorFollower";
import SiteBackground from "@/components/SiteBackground";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import "katex/dist/katex.min.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "StudyHub | Ôn thi THPT quốc gia", template: "%s | StudyHub" },
  description: "Tổ hợp lý thuyết, ngân hàng đề và công cụ giải đề Toán - Lý - Tin học lớp 12, có kiểm chứng đáp án.",
};

// Đặt theme và trạng thái hiệu ứng dựng hero trước khi React hydrate để không giật lúc tải trang.
const themeScript = `try{var t=localStorage.getItem('studyhub-theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';}document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme='dark';}`;
// Chỉ chạy opening một lần mỗi tab ở trang chủ; máy bật reduced-motion thì bỏ qua ngay từ trước paint.
// Khi sẽ chạy, nạp engine crew ngay từ <head> (module script) để lúc hydrate xong là dựng
// được ngay; OpeningBuild sẽ dùng lại global do module này đặt, không tải thêm lần nữa.
const openingScript = `try{var s=sessionStorage.getItem('studyhub-opening-seen')==='1'||window.matchMedia('(prefers-reduced-motion: reduce)').matches;var home=location.pathname==='/'||location.pathname==='';var play=!s&&home;document.documentElement.dataset.opening=play?'play':'skip';if(play){var sc=document.createElement('script');sc.type='module';sc.src='/vendor/build-crew.js?v=20261204';sc.setAttribute('data-crew-engine','');sc.addEventListener('load',function(){sc.dataset.loaded='1';});(document.head||document.documentElement).appendChild(sc);setTimeout(function(){if(document.documentElement.dataset.opening==='play'){document.documentElement.dataset.opening='done';}},12000);}}catch(e){document.documentElement.dataset.opening='skip';}`;
// Đọc loại linh thú theo trỏ chuột đã lưu trước khi hydrate để CursorFollower hiện đúng ngay (không loá).
const cursorScript = `try{var k=localStorage.getItem('studyhub-cursor');if(k!=='off'&&k!=='dragon'&&k!=='target')k='whale';document.documentElement.dataset.cursorKind=k;}catch(e){document.documentElement.dataset.cursorKind='whale';}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: openingScript }} />
        <script dangerouslySetInnerHTML={{ __html: cursorScript }} />
      </head>
      <body>
        <SiteBackground />
        <CursorFollower />
        <SiteHeader />
        <main className="container">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
