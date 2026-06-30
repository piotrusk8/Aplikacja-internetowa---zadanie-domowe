# --- Etap 1: budowa frontendu Reacta ---
FROM node:18 AS frontend
COPY ui/package.json /var/app/ui/package.json
WORKDIR /var/app/ui
RUN npm install --no-audit --no-fund
COPY ui/src /var/app/ui/src
COPY ui/public /var/app/ui/public
ENV CI=false
RUN npm run build

# --- Etap 2: backend FastAPI serwujacy zbudowany frontend ---
FROM python:3.11-slim
COPY --from=frontend /var/app/ui/build /var/app/ui/build
COPY api/requirements.txt /var/app/api/requirements.txt
WORKDIR /var/app/api
RUN pip install --no-cache-dir --upgrade -r /var/app/api/requirements.txt
COPY api /var/app/api
# Render przekazuje port w zmiennej $PORT; lokalnie domyslnie 80
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-80}"]
