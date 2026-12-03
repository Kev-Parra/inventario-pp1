#!/usr/bin/env bash
# Exporta la imagen ya construida y registra su identidad.
#  - image-id.txt: digest canonico = digest del config de la imagen (leido del propio tar).
#  - image.tar.sha256: suma del archivo para comprobar que no cambia entre entornos.
#  - artifact-manifest.json: commit, rama, run y digest.
set -euo pipefail
TAG="${1:?uso: empaquetar-imagen.sh <imagen:tag>}"

docker save "$TAG" -o image.tar
sha256sum image.tar > image.tar.sha256

CONFIG_REF="$(tar -xOf image.tar manifest.json | jq -r '.[0].Config')"
# Formato OCI: blobs/sha256/<hex>; formato clasico: <hex>.json
HEX="$(basename "$CONFIG_REF" .json)"
echo "sha256:${HEX}" > image-id.txt

jq -n \
  --arg sha "${GITHUB_SHA:-local}" \
  --arg ref "${GITHUB_REF_NAME:-local}" \
  --arg run_id "${GITHUB_RUN_ID:-local}" \
  --arg run_attempt "${GITHUB_RUN_ATTEMPT:-1}" \
  --arg tag "$TAG" \
  --arg image_id "$(cat image-id.txt)" \
  --arg tar_sha256 "$(cut -d' ' -f1 image.tar.sha256)" \
  --arg built_at "$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
  '{sha:$sha, ref:$ref, run_id:$run_id, run_attempt:$run_attempt, tag:$tag,
    image_id:$image_id, tar_sha256:$tar_sha256, built_at:$built_at}' \
  > artifact-manifest.json

echo "Artefacto listo:"; cat artifact-manifest.json
