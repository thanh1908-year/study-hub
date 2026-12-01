"""Trích văn bản từ tệp đề / tài liệu đối chiếu (PDF, DOCX, ảnh, TXT).

Đây là bước đầu của luồng giải đề mới: mọi tệp upload đều đi qua đây trước
khi đưa vào parser. Chỉ đọc bytes trong bộ nhớ, không ghi file tạm.
"""

from __future__ import annotations

import io
from typing import Any

from fastapi import HTTPException

MAX_FILE_BYTES = 12 * 1024 * 1024
IMAGE_EXTENSIONS = (".png", ".jpg", ".jpeg", ".bmp", ".tif", ".tiff", ".webp")


def extract_bytes(filename: str, content: bytes) -> dict[str, Any]:
    """Trả về {text, pages, method} từ nội dung tệp."""
    lowered = filename.lower()
    if len(content) > MAX_FILE_BYTES:
        raise HTTPException(status_code=413, detail="Tệp quá lớn (tối đa 12 MB).")

    try:
        if lowered.endswith(".pdf"):
            from pypdf import PdfReader

            reader = PdfReader(io.BytesIO(content))
            pages = [(page.extract_text() or "").strip() for page in reader.pages]
            text = "\n\n".join(page for page in pages if page)
            return {"text": text, "pages": len(reader.pages), "method": "pypdf"}

        if lowered.endswith((".docx", ".doc")):
            if lowered.endswith(".doc"):
                raise HTTPException(status_code=415, detail="Vui lòng chuyển .doc sang .docx trước khi tải lên.")
            from docx import Document

            document = Document(io.BytesIO(content))
            paragraphs = [p.text.strip() for p in document.paragraphs if p.text.strip()]
            for table in document.tables:
                for row in table.rows:
                    cells = [cell.text.strip() for cell in row.cells]
                    paragraphs.append(" | ".join(cells))
            return {"text": "\n".join(paragraphs), "pages": None, "method": "docx"}

        if lowered.endswith(IMAGE_EXTENSIONS):
            from rapidocr_onnxruntime import RapidOCR

            engine = RapidOCR()
            result, _ = engine(content)
            lines = [str(item[1]) for item in (result or []) if len(item) > 1]
            return {"text": "\n".join(lines), "pages": None, "method": "ocr"}

        return {"text": content.decode("utf-8", errors="replace"), "pages": None, "method": "text"}
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Không trích xuất được tệp: {exc}") from exc
