# Acta de Revisión, Ficha de Promoción y Manifiesto LB-PP1

## 1. Identificación de línea base y entorno local

- **Línea base:** `LB-PP1` (Parcial 1 · Unidad 1 y temas 2.1–2.3).
- **Entorno de ejecución:** PC local del desarrollador (`127.0.0.1`), sin VM remota ni exposición pública a Internet:
  - Staging local: `http://127.0.0.1:3001`
  - Producción de laboratorio local: `http://127.0.0.1:3002`
- **Ramas:** `main` y `develop` conservadas (sin eliminar `develop`).

## 2. Revisión de cambios y PR

- Flujo `feature/registro-equipos` -> `develop` -> `main` (con _Create a merge commit_ en `main`).
- **Regla de revisión:** un integrante distinto al autor revisa el PR; el autor puede comentar su diff pero no autoaprobarse. _(Si se realizó demostración unipersonal sin revisor externo, registrar aquí ese límite y la decisión docente correspondiente)._

## 3. Promoción, rollback y restauración

- **Promoción:** mismo candidato/revisión de `main` promovido primero a `3001` y luego a `3002`, comprobando `/health`, alta de `Router` con stock `2`, listado y filtro de stock bajo (`umbral=3` incluido, `umbral=1` excluido).
- **Rollback y restauración:** se comprobó despliegue de revisión anterior en `3002` y posterior restauración de la versión aprobada. El almacenamiento en memoria es volátil por instancia: reiniciar, desplegar o hacer rollback no conserva registros de otro proceso.

## 4. Clasificación de estados

- **Ejecución real:** pruebas locales (`npm test`), arranque en puertos `3001`/`3002`, rollback y restauración en PC local.
- **Pendiente / Verificación final:** completar datos exactos de `run_id` de GitHub Actions, SHA final de `main`, firma/revisión del compañero o constancia docente, y declaración individual de aporte de cada integrante antes de subir a Moodle.
