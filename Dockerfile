FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONUTF8=1 \
    NO_BROWSER=1

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY index.html inspect.html ./
COPY css ./css
COPY js ./js
COPY data ./data
COPY src ./src
COPY models ./models

# Rebuild model inside container so scikit-learn/Python versions always match
RUN python src/train.py

EXPOSE 8000

CMD ["sh", "-c", "uvicorn src.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
