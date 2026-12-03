#!/usr/bin/env bash
# Genera docs/manifiesto-lb-pp1.md con datos reales: commit, hash de cada EC y recibos de despliegue.
# Uso: bash scripts/generar-manifiesto.sh <sha-merge-main> <carpeta-con-recibos-json>
set -euo pipefail
SHA="${1:?uso: $0 <sha-merge-main> <carpeta-recibos>}"
RECIBOS="${2:?falta carpeta de recibos}"
RAIZ="$(git rev-parse --show-toplevel)"
SALIDA="$RAIZ/docs/manifiesto-lb-pp1.md"
SHA_LARGO="$(git -C "$RAIZ" rev-parse "$SHA")"

{
  echo "# Manifiesto de línea base LB-PP1"
  echo
  echo "Generado con \`scripts/generar-manifiesto.sh\` el $(date -u +%Y-%m-%dT%H:%MZ) a partir del historial y de los recibos de despliegue."
  echo
  echo "| Dato | Valor |"
  echo "| :--- | :--- |"
  echo "| Línea base | LB-PP1 |"
  echo "| Commit candidato (merge en \`main\`) | \`$SHA_LARGO\` |"
  echo "| Padres del merge | \`$(git -C "$RAIZ" log -1 --format=%P "$SHA_LARGO")\` |"
  echo "| Mensaje | $(git -C "$RAIZ" log -1 --format=%s "$SHA_LARGO") |"
  echo
  echo "## Elementos de configuración incluidos (contenido exacto en el commit)"
  echo
  echo "| Ruta | SHA-256 del archivo |"
  echo "| :--- | :--- |"
  git -C "$RAIZ" ls-tree -r --name-only "$SHA_LARGO" | while read -r f; do
    h="$(git -C "$RAIZ" show "$SHA_LARGO:$f" | sha256sum | cut -c1-16)"
    echo "| \`$f\` | \`$h…\` |"
  done
  echo
  echo "## Despliegues registrados (recibos)"
  echo
  echo "| Fecha (UTC) | Entorno | Tipo | run_id | Revisión | image_id (image-id.txt) | runtime_image_id | Aceptación |"
  echo "| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |"
  for r in $(ls "$RECIBOS"/*.json | sort); do
    jq -r '"| \(.fecha) | \(.entorno) (\(.puerto)) | \(.tipo) | \(.run_id) | `\(.sha[0:7])` | `\(.image_id[0:19])…` | `\(.runtime_image_id[0:19])…` | \(.aceptacion) |"' "$r"
  done | sort
  echo
  echo "Nota: \`image_id\` es el digest canónico del artefacto (config de la imagen) y \`runtime_image_id\` es el identificador que muestra Docker en la VM; pueden tener formatos distintos. El script de despliegue verifica su relación (tar ↔ image-id.txt ↔ imagen cargada ↔ contenedor) en lugar de forzar igualdad."
} > "$SALIDA"
echo "Escrito $SALIDA"
