# Inventario de equipos tecnológicos — LB-PP1

API REST en Node.js (sin dependencias externas) e interfaz web para **registrar, listar y consultar stock bajo** de equipos tecnológicos. El proyecto se gestiona con GCS: Git/GitHub, GitHub Actions, imagen Docker y despliegue a dos entornos de laboratorio.

## Requisitos

- Node.js **22** o superior (incluye npm). Comprobar con `node --version`.
- Git.
- Para el despliegue de laboratorio: VM Ubuntu 24.04 con Docker, `jq`, `curl` y un runner self-hosted de GitHub Actions (ver más abajo).

## Instalar, probar e iniciar desde una carpeta limpia

```bash
git clone https://github.com/Kev-Parra/inventario-pp1.git
cd inventario-pp1
cp .env.example .env     # opcional: solo variables de ejemplo, sin secretos
npm ci                   # instala exactamente lo que dice package-lock.json
npm test                 # 65 pruebas; resultado esperado: pass 65, fail 0
npm start                # http://127.0.0.1:3001
```

En Windows PowerShell usar `Copy-Item .env.example .env`. `npm start` lee `PORT`, `HOST`, `APP_ENV` y `APP_REVISION` del entorno; si no están definidas usa 3001, 127.0.0.1, `local` y el SHA corto de Git.

Abrir `http://127.0.0.1:3001/` para la interfaz y `http://127.0.0.1:3001/health` para la salud.

## API

| Método y ruta | Respuesta |
| :--- | :--- |
| `GET /health` | `200 {status, service, environment, revision, timestamp}` |
| `POST /productos` `{"nombre":"Router","stock":2}` | `201 {id, nombre, stock}` · `400 {error}` |
| `GET /productos` | `200 [ … ]` |
| `GET /productos/stock-bajo?umbral=3` | `200 [ … ]` con `stock <= umbral` (por defecto 5) · `400 {error}` |

Reglas completas en `docs/ers-diseno.md`.

## Ramas y flujo

`feature/*` → PR a `develop` (revisado por otra persona, CI en verde) → PR `develop → main` con *Create a merge commit* → la imagen del push a `main` se despliega en staging y después en producción → sincronizar `main → develop`. `develop` no se borra. Detalle en `docs/plan-gcs.md`.

## CI/CD

- `.github/workflows/ci.yml`: en cada push y PR ejecuta `npm ci` y `npm test`. En los push a `develop` y `main` construye la imagen y publica el artefacto `inventario-image` (`image.tar`, `image-id.txt`, `image.tar.sha256`, `artifact-manifest.json`).
- `.github/workflows/deploy.yml` (manual): *Actions → Despliegue laboratorio → Run workflow* con el `run_id` del CI, el entorno (`staging` 3001 / `produccion` 3002) y el tipo (`promocion`, `rollback`, `restauracion`). No reconstruye: carga ese mismo artefacto, verifica su integridad, comprueba `/health` con el SHA exacto, ejecuta la aceptación funcional y deja un recibo con `runtime_image_id`. Producción solo acepta una imagen que ya esté corriendo en staging (salvo rollback).

### Preparar la VM (una vez)

```bash
sudo apt update && sudo apt install -y docker.io jq curl
sudo usermod -aG docker $USER      # cerrar sesión y volver a entrar
# GitHub → Settings → Actions → Runners → New self-hosted runner (Linux x64):
# seguir los comandos que muestra GitHub y, al configurar, agregar la etiqueta:
./config.sh --url https://github.com/Kev-Parra/inventario-pp1 --token <TOKEN_QUE_MUESTRA_GITHUB> --labels inventario-lab
sudo ./svc.sh install && sudo ./svc.sh start
```

El token lo genera GitHub en esa pantalla y no se guarda en el repositorio. Los contenedores publican solo en `127.0.0.1:3001` y `127.0.0.1:3002`: no se expone nada a Internet.

## Límites

- **Datos en memoria:** cada proceso empieza vacío. Reiniciar, desplegar o hacer rollback borra los registros; el rollback restaura código, no datos.
- `/health` confirma la revisión desplegada, no la aceptación funcional: por eso cada despliegue corre también `scripts/aceptacion.sh`.
- Fuera de alcance: precio, SKU, ventas, login y persistencia.
- Jenkins y el módulo Maven corresponden al PP2.

## Documentación

`docs/plan-gcs.md` · `docs/catalogo-ec.md` · `docs/ers-diseno.md` · `docs/chg-001.md` · `docs/chg-002.md` · `docs/matriz-rf-prueba.md` · al cierre: `docs/manifiesto-lb-pp1.md`, `docs/acta-revision-lb-pp1.md`, `docs/evidencias/`.
