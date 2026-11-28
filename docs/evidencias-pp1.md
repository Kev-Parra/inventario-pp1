# Evidencias Técnicas de Ejecución — PP1

## 1. Starter mínimo operativo (antes de desarrollar)

- **Tipo:** Ejecución real
- **Comprobación `GET /health`:** HTTP `200 OK` devolviendo revisión starter `[SHA_STARTER]`.
- **CI y Entornos:** Pipeline GitHub Actions inicial en verde y puertos `3001` (staging) y `3002` (producción) verificados.

## 2. Desarrollo incremental en `feature/registro-equipos`

- **Commit 1 (`[SHA_C1]` - Pruebas iniciales):** Ejecución de pruebas con fallo `404` intencional documentado en `docs/diff-commit1.txt`.
- **Commit 2 (`[SHA_C2]` - API):** Implementación de RF-01/RF-02/RF-03 con `63` pruebas en verde (`docs/diff-commit2.txt`).
- **Commit 3 (`[SHA_C3]` - Interfaz):** Implementación de UI con umbral inicial `3` y `65` pruebas en verde (`docs/diff-commit3.txt`).

## 3. Pull Requests y Control de Cambios

- **PR #1 (`feature/registro-equipos` -> `develop`):** URL/Ref `[COMPLETAR]`, revisado por `[COMPLETAR REVISOR]`.
- **PR #2 (`develop` -> `main`):** URL/Ref `[COMPLETAR]`, merge commit `[SHA_MAIN]`.

## 4. Promoción, Aceptación Visual y Rollback

- **Artefacto promovido:** Run ID `[RUN_ID]`, `image-id.txt`: `[DIGEST]`.
- **Staging (`:3001`) y Producción (`:3002`):** Mismo `runtime_image_id` verificado; `GET /health` devuelve `[SHA_MAIN]`.
- **Prueba funcional Router:** Registro de `Router` con stock `2` -> visible en listado general -> activando _Solo stock bajo_ con umbral `3` se mantiene visible -> cambiando umbral a `1` queda excluido.
- **Rollback y restauración:** Despliegue temporal de revisión anterior comprobado en `/health` (confirmando pérdida de datos volátiles en memoria) y posterior restauración de `LB-PP1`.
