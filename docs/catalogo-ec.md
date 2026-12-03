# Catálogo de elementos de configuración (EC) — LB-PP1

Rutas relativas a la raíz del repositorio. Responsable = quien mantiene el EC; cualquier cambio pasa por PR y, si es funcional o técnico, por un CHG.

| ID | Ruta | Tipo | Descripción | Responsable |
| :--- | :--- | :--- | :--- | :--- |
| EC-01 | `docs/ers-diseno.md` | Requisitos / diseño | ERS RF-01, RF-02, RF-03, diseño y contrato HTTP | Kevin Parra |
| EC-02 | `docs/plan-gcs.md` | Plan | Plan proporcional de GCS | Leslie Vera |
| EC-03 | `docs/catalogo-ec.md` | Plan | Este catálogo | Leslie Vera |
| EC-04 | `docs/chg-001.md` | Control de cambios | Expediente CHG-001 (inventario) | Kevin Parra |
| EC-05 | `docs/chg-002.md` | Control de cambios | Expediente CHG-002 (corrección de configuración) | Leslie Vera |
| EC-06 | `docs/matriz-rf-prueba.md` | Verificación | Matriz RF – prueba – resultado | Leslie Vera |
| EC-07 | `api/server.js` | Fuente | Servidor HTTP: `/health`, `/productos`, `/productos/stock-bajo`, `/` | Leslie Vera |
| EC-08 | `ui/index.html` | Fuente | Interfaz: crear, listar y filtrar stock bajo (umbral inicial 3) | Leslie Vera |
| EC-09 | `test/health.test.js` | Prueba | Salud con revisión exacta | Kevin Parra |
| EC-10 | `test/inventario.test.js` | Prueba | RF-01, RF-02, RF-03: normales, fronteras y rechazos | Leslie Vera |
| EC-11 | `test/ui.test.js` | Prueba | Interfaz servida y flujo Router 2 / umbral 3 / umbral 1 | Leslie Vera |
| EC-12 | `test/helpers.js` | Prueba (soporte) | Instancia aislada por prueba y utilidades HTTP | Leslie Vera |
| EC-13 | `package.json` | Manifiesto | Nombre, versión, `engines` (Node ≥ 22) y scripts `start`/`test` | Leslie Vera |
| EC-14 | `package-lock.json` | Bloqueo | Árbol exacto para `npm ci` (sin dependencias externas) | Leslie Vera |
| EC-15 | `.github/workflows/ci.yml` | CI | `npm ci` + `npm test`; imagen como artefacto en push a `develop`/`main` | Leslie Vera |
| EC-16 | `.github/workflows/deploy.yml` | CD | Despliegue manual por `run_id` en el runner de la VM | Leslie Vera |
| EC-17 | `Dockerfile` | Construcción | Imagen `node:22-alpine` con `APP_REVISION` | Leslie Vera |
| EC-18 | `.dockerignore` | Construcción | Exclusiones del contexto de la imagen | Leslie Vera |
| EC-19 | `scripts/empaquetar-imagen.sh` | Construcción | `image.tar`, `image-id.txt`, SHA-256 y manifiesto del artefacto | Leslie Vera |
| EC-20 | `scripts/desplegar.sh` | Despliegue | Verifica artefacto, carga sin reconstruir, levanta contenedor, salud y recibo | Leslie Vera |
| EC-21 | `scripts/aceptacion.sh` | Verificación | Aceptación funcional: Router 2, umbral 3 incluido, umbral 1 excluido, rechazos | Leslie Vera |
| EC-22 | `scripts/generar-evidencias.sh` | Evidencia | Diff y log de `npm test` de cada commit de CHG-001 | Leslie Vera |
| EC-23 | `scripts/generar-manifiesto.sh` | Evidencia | Manifiesto LB-PP1 con hashes de EC y recibos | Leslie Vera |
| EC-24 | `.env.example` | Configuración | Variables `PORT`, `HOST`, `APP_ENV`, `APP_REVISION` sin valores sensibles | Leslie Vera |
| EC-25 | `.gitignore` | Configuración | Excluye `node_modules`, caches, `.env` y artefactos generados | Leslie Vera |
| EC-26 | `README.md` | Manual | Instalar, probar, iniciar y desplegar desde carpeta limpia; límites | Leslie Vera |
| EC-27 | `docs/evidencias/` | Evidencia | Diffs y logs de los 3 commits (`commitN-*`), `recibos/` (7 recibos JSON) y `capturas/` | Leslie Vera |
| EC-28 | `docs/manifiesto-lb-pp1.md` | Línea base | Manifiesto generado del candidato aprobado | Leslie Vera |
| EC-29 | `docs/acta-revision-lb-pp1.md` | Línea base | Acta de revisión y aprobación LB-PP1 | Kevin Parra |
| EC-30 | `.gitattributes` | Configuración | Finales de línea LF para scripts y workflows | Leslie Vera |
| EC-31 | `.github/pull_request_template.md` | Control de cambios | Plantilla de PR: CHG, pruebas y regla de revisión | Leslie Vera |
| EC-32 | `docs/ficha-promocion.md` | Línea base | run_id, SHA, artefacto, `image_id` y `runtime_image_id` en staging/producción; rollback y restauración | Leslie Vera |
| EC-33 | `docs/declaracion-aporte-leslie.md` | Evidencia | Declaración individual de aporte | Leslie Vera |
| EC-34 | `docs/declaracion-aporte-kevin.md` | Evidencia | Declaración individual de aporte de Kevin Parra | Kevin Parra |

**No son EC (excluidos):** `node_modules/`, `.env`, caches de npm, `image.tar` e `image-id.txt` locales, `recibos/` locales. Los artefactos de imagen viven en GitHub Actions y se identifican por `run_id`.
