# Expediente de Solicitud de Cambio — CHG-001

- **ID:** CHG-001
- **Fecha:** [Completar fecha]
- **Solicitante / Autor:** [Nombre integrante]
- **Estado:** Aprobado e implementado en `LB-PP1`

## 1. Descripción del problema / necesidad

El starter mínimo solo expone `GET /health` y carece de capacidades para registrar equipos tecnológicos, listar existencias y detectar artículos con stock crítico desde API e interfaz web.

## 2. Análisis de impacto

- **EC afectados:** `EC-01` (`api/server.js`), `EC-02` (interfaz web), `EC-03` (pruebas), `EC-09` (contrato), `EC-10` (matriz).
- **Riesgo técnico:** Bajo; almacenamiento volátil en memoria sin migraciones de base de datos, pero requiere validación estricta de tipos sin coerción en JS.
- **Compatibilidad:** Conserva intacto `GET /health`.

## 3. Decisión

**Aprobado.** Implementar incrementalmente en `feature/registro-equipos` mediante 3 commits verificables:

1. Pruebas automatizadas iniciales (estado rojo `404` intencional).
2. Implementación de API REST RF-01/RF-02/RF-03 (`63` pruebas verdes).
3. Implementación de interfaz web con umbral inicial `3` (`65` pruebas verdes).

## 4. Pruebas previstas y verificación

- Validación de casos límite de Unicode (100 caracteres), stock `0` y `2147483647`, rechazos `400` sin mutación de estado y escenario `Router` con stock `2` (incluido con umbral `3`, excluido con umbral `1`).
