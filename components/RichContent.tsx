import { renderMathHtml } from "@/lib/math-render";

interface Props {
  html: string;
  allowScripts?: boolean;
  title?: string;
}

/** Nội dung do quản trị viên nhập. JS chỉ chạy trong iframe sandbox, không truy cập cùng nguồn gốc. */
export default function RichContent({ html, allowScripts = false, title = "Nội dung nhúng" }: Props) {
  if (allowScripts) {
    return (
      <iframe
        title={title}
        srcDoc={html}
        sandbox="allow-scripts"
        style={{ width: "100%", minHeight: 460, border: "1px solid var(--border)", borderRadius: 14, background: "#0b1020" }}
      />
    );
  }
  return <div className="rich-content" dangerouslySetInnerHTML={{ __html: renderMathHtml(html) }} />;
}
