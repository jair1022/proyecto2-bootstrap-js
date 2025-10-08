# Instrucciones rápidas

## Correr en local (sin Docker)
Usa cualquier servidor estático. Ejemplos:
- Python 3: `python -m http.server 5173`
- Node (npx): `npx serve -l 5173`

Luego abre: http://localhost:5173

> Evita abrir el HTML con `file://` porque `fetch` puede bloquearse por CORS.

## Docker (build & run)
```bash
docker compose -f docker-compose.build.yml up --build
# Abre http://localhost:8081
```

## Docker (run imagen de DockerHub)
1. Edita `docker-compose.run.yml` y reemplaza `DOCKERHUB_USERNAME/PROJECT_NAME:latest`
2. Ejecuta:
```bash
docker compose -f docker-compose.run.yml up
# Abre http://localhost:8081
```

## Publicar imagen
```bash
# Dentro del proyecto
docker build -t DOCKERHUB_USERNAME/PROJECT_NAME:latest .
docker login
docker push DOCKERHUB_USERNAME/PROJECT_NAME:latest
```

## GitHub (comandos típicos)
```bash
git init
git branch -M main
git add .
git commit -m "Parcial 2: proyecto inicial"
git remote add origin https://github.com/TU_USUARIO/TU_REPO.git
git push -u origin main
```
