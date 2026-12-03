#!/usr/bin/env bash
# Regenera, desde el historial real, el diff y el log de npm test de los tres commits de CHG-001.
# Uso: bash scripts/generar-evidencias.sh <sha-commit1> <sha-commit2> <sha-commit3>
set -euo pipefail
[ $# -eq 3 ] || { echo "uso: $0 <sha1> <sha2> <sha3>"; exit 1; }
RAIZ="$(git rev-parse --show-toplevel)"
SALIDA="$RAIZ/docs/evidencias"
mkdir -p "$SALIDA"
TMP="$(mktemp -d)"
n=1
for sha in "$@"; do
  git -C "$RAIZ" show --stat --patch "$sha" > "$SALIDA/commit${n}-diff.txt"
  git -C "$RAIZ" worktree add --detach "$TMP/c$n" "$sha" >/dev/null 2>&1
  ( cd "$TMP/c$n" && npm ci --silent && { npm test > "$SALIDA/commit${n}-npm-test.log" 2>&1 || true; } )
  # Node 22 escribe "# tests"; Node 24 escribe "ℹ tests"
  resumen="$(grep -E '^(#|ℹ) (tests|pass|fail) ' "$SALIDA/commit${n}-npm-test.log" | tr '\n' ' ' || true)"
  echo "commit${n} $(git -C "$RAIZ" rev-parse --short "$sha"): $resumen"
  git -C "$RAIZ" worktree remove --force "$TMP/c$n"
  n=$((n+1))
done
rm -rf "$TMP"
