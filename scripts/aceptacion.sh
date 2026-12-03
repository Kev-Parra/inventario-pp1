#!/usr/bin/env bash
# Aceptacion funcional minima sobre una instancia ya levantada.
# Comprueba operaciones criticas, no solo /health.
set -euo pipefail
BASE="${1:?uso: aceptacion.sh http://127.0.0.1:PUERTO}"

fallo() { echo "ACEPTACION FALLIDA: $1"; exit 1; }
codigo() { curl -s -o /tmp/acep_body -w '%{http_code}' "$@"; }

[ "$(codigo "$BASE/")" = "200" ] || fallo "la interfaz / no responde 200"
grep -q 'id="umbral"[^>]*value="3"' /tmp/acep_body || fallo "la interfaz no inicia con umbral 3"

[ "$(codigo -X POST "$BASE/productos" -H 'Content-Type: application/json' \
      -d '{"nombre":"  Router  ","stock":2}')" = "201" ] || fallo "alta Router 2 no devolvio 201"
jq -e '.nombre == "Router" and .stock == 2' /tmp/acep_body >/dev/null || fallo "alta Router con datos incorrectos"

[ "$(codigo "$BASE/productos")" = "200" ] || fallo "listado no devolvio 200"
jq -e 'any(.[]; .nombre == "Router" and .stock == 2)' /tmp/acep_body >/dev/null || fallo "Router no aparece en listado"

[ "$(codigo "$BASE/productos/stock-bajo?umbral=3")" = "200" ] || fallo "stock-bajo umbral 3 no devolvio 200"
jq -e 'any(.[]; .nombre == "Router")' /tmp/acep_body >/dev/null || fallo "Router no incluido con umbral 3"

[ "$(codigo "$BASE/productos/stock-bajo?umbral=1")" = "200" ] || fallo "stock-bajo umbral 1 no devolvio 200"
jq -e 'all(.[]; .nombre != "Router")' /tmp/acep_body >/dev/null || fallo "Router no excluido con umbral 1"

ANTES="$(curl -s "$BASE/productos" | jq length)"
[ "$(codigo -X POST "$BASE/productos" -H 'Content-Type: application/json' \
      -d '{"nombre":"Switch","stock":"2"}')" = "400" ] || fallo "stock como cadena no fue rechazado con 400"
DESPUES="$(curl -s "$BASE/productos" | jq length)"
[ "$ANTES" = "$DESPUES" ] || fallo "un rechazo modifico el estado"

[ "$(codigo "$BASE/productos/stock-bajo?umbral=03")" = "400" ] || fallo "umbral no canonico no fue rechazado"

echo "ACEPTACION OK: UI umbral 3, Router 2 creado/listado, incluido con 3, excluido con 1, rechazos 400 sin mutar estado."
