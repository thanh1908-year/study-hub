# Dịch vụ giải toán Python cho StudyHub.
# Build từ thư mục solver/ (docker context = ./solver).
FROM python:3.12-slim

ENV PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    SOLVER_HOST=0.0.0.0 \
    SOLVER_PORT=8000 \
    SOLVER_CORS_ORIGINS=*

WORKDIR /app

# Thư viện hệ thống cần cho onnxruntime/rapidocr (OCR ảnh đề).
RUN apt-get update && apt-get install -y --no-install-recommends \
      libgomp1 libgl1 libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]
