#!/usr/bin/env bash
# Despliega en la VM el MISMO artefacto construido por CI (sin reconstruir).
# Uso: ENTORNO=staging|produccion TIPO=promocion|rollback|restauracion ACEPTACION=true|false \
#      RUN_ID_ORIGEN=<run_id> bash scripts/desplegar.sh <carpeta-del-artefacto>
set -euo pipefail

DIR="${1:?uso: desplegar.sh <carpeta-artefacto>}"
ENTORNO="${ENTORNO:?falta ENTORNO}"
TIPO="${TIPO:-promocion}"
ACEPTACION="${ACEPTACION:-true}"

case "$ENTORNO" in
  staging)    PUERTO=3001 ;;
  produccion) PUERTO=3002 ;;
  *) echo "Entorno no valido: $ENTORNO"; exit 1 ;;
esac
CONTENEDOR="inventario-${ENTORNO}"

cd "$DIR"
echo "== 1. Integridad del archivo"
sha256sum -c image.tar.sha256

echo "== 2. Relacion digest canonico (image-id.txt) <-> contenido del tar"
CONFIG_REF="$(tar -xOf image.tar manifest.json | jq -r '.[0].Config')"
DIGEST_TAR="sha256:$(basename "$CONFIG_REF" .json)"
DIGEST_ART="$(tr -d '[:space:]' < image-id.txt)"
if [ "$DIGEST_TAR" != "$DIGEST_ART" ]; then
  echo "ERROR: el tar no corresponde a image-id.txt ($DIGEST_TAR != $DIGEST_ART)"; exit 1
fi
SHA="$(jq -r .sha artifact-manifest.json)"
TAG="$(jq -r .tag artifact-manifest.json)"
RUN_ID_ART="$(jq -r .run_id artifact-manifest.json)"
if [ -n "${RUN_ID_ORIGEN:-}" ] && [ "$RUN_ID_ART" != "$RUN_ID_ORIGEN" ]; then
  echo "ERROR: el artefacto dice run $RUN_ID_ART y se pidio $RUN_ID_ORIGEN"; exit 1
fi
echo "Artefacto: run=$RUN_ID_ART sha=$SHA image_id=$DIGEST_ART"

echo "== 3. Cargar imagen (sin build)"
docker load -i image.tar
IMAGEN_LOCAL="$(docker image inspect --format '{{.Id}}' "$TAG")"
echo "Identificador local mostrado por Docker: $IMAGEN_LOCAL"

if [ "$ENTORNO" = "produccion" ] && [ "$TIPO" != "rollback" ]; then
  echo "== 3b. Regla de promocion: staging debe estar ejecutando esta misma imagen"
  EN_STAGING="$(docker inspect --format '{{.Image}}' inventario-staging 2>/dev/null || true)"
  if [ "$EN_STAGING" != "$IMAGEN_LOCAL" ]; then
    echo "ERROR: staging no ejecuta esta imagen (staging=$EN_STAGING). Promueva primero a staging."; exit 1
  fi
fi
cd - >/dev/null

echo "== 4. Reemplazar contenedor $CONTENEDOR en 127.0.0.1:$PUERTO"
ANTERIOR="$(docker inspect --format '{{.Config.Env}}' "$CONTENEDOR" 2>/dev/null | tr ' ' '\n' | grep APP_REVISION || echo 'ninguno')"
docker rm -f "$CONTENEDOR" >/dev/null 2>&1 || true
docker run -d --name "$CONTENEDOR" --restart unless-stopped \
  -p "127.0.0.1:${PUERTO}:3000" -e APP_ENV="$ENTORNO" "$TAG" >/dev/null

RUNTIME_IMAGE_ID="$(docker inspect --format '{{.Image}}' "$CONTENEDOR")"
if [ "$RUNTIME_IMAGE_ID" != "$IMAGEN_LOCAL" ]; then
  echo "ERROR: el contenedor no ejecuta la imagen cargada"; exit 1
fi

echo "== 5. Salud con revision exacta"
HEALTH=""
for i in $(seq 1 30); do
  HEALTH="$(curl -fsS "http://127.0.0.1:${PUERTO}/health" 2>/dev/null)" && break
  sleep 1
done
[ -n "$HEALTH" ] || { echo "ERROR: /health no respondio"; docker logs "$CONTENEDOR"; exit 1; }
echo "$HEALTH" | jq .
REV="$(echo "$HEALTH" | jq -r .revision)"
[ "$REV" = "$SHA" ] || { echo "ERROR: /health informa $REV y se esperaba $SHA"; exit 1; }

RESULTADO_ACEPTACION="no ejecutada (solo salud)"
if [ "$ACEPTACION" = "true" ]; then
  echo "== 6. Aceptacion funcional"
  bash scripts/aceptacion.sh "http://127.0.0.1:${PUERTO}"
  RESULTADO_ACEPTACION="aprobada"
fi

mkdir -p recibos
RECIBO="recibos/recibo-${ENTORNO}-${TIPO}-${RUN_ID_ART}.json"
jq -n \
  --arg entorno "$ENTORNO" --arg puerto "$PUERTO" --arg tipo "$TIPO" \
  --arg run_id "$RUN_ID_ART" --arg sha "$SHA" \
  --arg image_id "$DIGEST_ART" --arg tar_sha256 "$(cut -d' ' -f1 "$DIR/image.tar.sha256")" \
  --arg runtime_image_id "$RUNTIME_IMAGE_ID" \
  --arg contenedor "$CONTENEDOR" --arg anterior "$ANTERIOR" \
  --arg aceptacion "$RESULTADO_ACEPTACION" \
  --argjson health "$HEALTH" \
  --arg fecha "$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
  '{entorno:$entorno, puerto:$puerto, tipo:$tipo, run_id:$run_id, sha:$sha,
    image_id:$image_id, tar_sha256:$tar_sha256, runtime_image_id:$runtime_image_id,
    contenedor:$contenedor, revision_anterior:$anterior, aceptacion:$aceptacion,
    health:$health, fecha:$fecha,
    nota:"Datos en memoria: el reemplazo del contenedor no conserva registros del proceso anterior."}' \
  > "$RECIBO"
echo "== Recibo"; cat "$RECIBO"
