"""Dịch vụ giải toán/Lý/Tin và phân tích đề phục vụ StudyHub.

Chạy: python solver/main.py
Mặc định bind 127.0.0.1:8000 (chỉ web app gọi tới, không public).
"""

from __future__ import annotations

import json
import os
from typing import Any

from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from analyzer import analyze_text
from exam_solver import solve_exam_files
from extract import extract_bytes
from solvers import SOLVERS, solve

app = FastAPI(title="StudyHub Solver", version="0.2.0")

allowed_origins = os.getenv("SOLVER_CORS_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in allowed_origins if origin.strip()],
    allow_methods=["POST", "GET"],
    allow_headers=["*"],
)


class SolveRequest(BaseModel):
    kind: str = Field(..., min_length=1, max_length=100)
    data: dict[str, Any] = Field(default_factory=dict)


class AnalyzeTextRequest(BaseModel):
    text: str = Field(..., min_length=1)
    filename: str = "text"
    preferred_kinds: list[str] | None = None


def parse_preferred_kinds(raw: str | None) -> list[str] | None:
    if not raw or not raw.strip():
        return None
    try:
        value = json.loads(raw)
        if isinstance(value, list):
            return [str(item) for item in value if str(item).strip()]
    except (ValueError, TypeError):
        pass
    return [item.strip() for item in raw.split(",") if item.strip()]


@app.get("/health")
def health() -> dict[str, Any]:
    return {"ok": True, "solvers": sorted(SOLVERS)}


@app.post("/solve")
def solve_endpoint(request: SolveRequest) -> dict[str, Any]:
    try:
        return solve(request.kind, request.data)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@app.post("/extract")
async def extract_endpoint(file: UploadFile = File(...)) -> dict[str, Any]:
    """Trích văn bản từ PDF, DOCX, TXT/MD/JSON để nhập vào thư viện tài liệu."""
    content = await file.read()
    extracted = extract_bytes(file.filename or "document", content)
    return {"filename": file.filename, **extracted}


@app.post("/analyze")
async def analyze_endpoint(
    file: UploadFile = File(...),
    kinds: str | None = Form(None),
) -> dict[str, Any]:
    """Tải đề lên → trích text → giải từng câu → kiểm chứng chéo."""
    content = await file.read()
    extracted = extract_bytes(file.filename or "document", content)
    if not extracted["text"].strip():
        raise HTTPException(status_code=422, detail="Không trích được văn bản từ tệp. Hãy thử ảnh rõ hơn hoặc dán text.")
    result = analyze_text(
        extracted["text"],
        file.filename or "document",
        parse_preferred_kinds(kinds),
    )
    result["extraction"] = {"method": extracted["method"], "pages": extracted["pages"]}
    return result


@app.post("/analyze-text")
def analyze_text_endpoint(request: AnalyzeTextRequest) -> dict[str, Any]:
    result = analyze_text(request.text, request.filename, request.preferred_kinds)
    result["extraction"] = {"method": "text", "pages": None}
    return result


@app.post("/solve-exam")
async def solve_exam_endpoint(request: Request) -> dict[str, Any]:
    """Luồng giải đề mới: 1 file đề + nhiều file nguồn đối chiếu."""
    form = await request.form()
    exam_upload: Any = None
    exam_text = ""
    source_uploads: list[Any] = []
    use_web = False

    for key, value in form.multi_items():
        is_upload = hasattr(value, "read") and hasattr(value, "filename")
        if key == "exam" and is_upload and getattr(value, "filename", None):
            exam_upload = value
        elif key == "sources" and is_upload and getattr(value, "filename", None):
            source_uploads.append(value)
        elif key == "text" and isinstance(value, str):
            exam_text = value
        elif key == "web" and isinstance(value, str):
            use_web = value.strip().lower() in {"1", "true", "yes", "on"}

    if exam_upload is None and not exam_text.strip():
        raise HTTPException(status_code=422, detail="Hãy tải file đề lên hoặc dán nội dung đề.")
    if len(source_uploads) > 8:
        raise HTTPException(status_code=413, detail="Tối đa 8 nguồn đối chiếu cho mỗi lần giải.")

    exam_content = await exam_upload.read() if exam_upload is not None else b""
    sources = [(upload.filename or f"nguon-{index + 1}", await upload.read())
               for index, upload in enumerate(source_uploads)]
    try:
        return solve_exam_files(
            exam_filename=(exam_upload.filename if exam_upload is not None else "de-bai.txt"),
            exam_content=exam_content,
            exam_text=exam_text,
            sources=sources,
            use_web=use_web,
        )
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host=os.getenv("SOLVER_HOST", "127.0.0.1"),
        port=int(os.getenv("SOLVER_PORT", "8000")),
        reload=False,
    )
