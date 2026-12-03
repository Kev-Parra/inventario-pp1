# Manifiesto de línea base LB-PP1

Generado con `scripts/generar-manifiesto.sh` el 2026-12-03T05:47Z a partir del historial y de los recibos de despliegue.

| Dato | Valor |
| :--- | :--- |
| Línea base | LB-PP1 |
| Commit candidato (merge en `main`) | `fbfbbbaa61752b3f21e65654889140bb7785b7e9` |
| Padres del merge | `38b52557657b009b8185bda49d37db0200dbc227 a93c1eb94b09d64349735dd6c1f1f2c6f4f89faf` |
| Mensaje | Merge pull request #5 from Kev-Parra/develop |

## Elementos de configuración incluidos (contenido exacto en el commit)

| Ruta | SHA-256 del archivo |
| :--- | :--- |
| `.dockerignore` | `619c84d84c764d4a…` |
| `.env.example` | `0b1d6eee7c7cef6e…` |
| `.gitattributes` | `8b8128f6cb89ebcf…` |
| `.github/pull_request_template.md` | `d50b9df11a728051…` |
| `.github/workflows/ci.yml` | `eea6ad4d2821bd5e…` |
| `.github/workflows/deploy.yml` | `05d29969a228d6af…` |
| `.gitignore` | `8057461294e18d3c…` |
| `Dockerfile` | `2c6a23deaa8adc73…` |
| `README.md` | `98250951bc8fc320…` |
| `api/server.js` | `8b46f2274f52fecb…` |
| `docs/catalogo-ec.md` | `c0055a8ab240e311…` |
| `docs/chg-001.md` | `82fd0ea39c855ecf…` |
| `docs/chg-002.md` | `65564deae291214d…` |
| `docs/ers-diseno.md` | `5208cc6ce20e200a…` |
| `docs/matriz-rf-prueba.md` | `ff65f27a21cd98ed…` |
| `docs/plan-gcs.md` | `b5e2c10c3a79c142…` |
| `package-lock.json` | `ebfde95c7115893d…` |
| `package.json` | `08386b114ac00989…` |
| `scripts/aceptacion.sh` | `139cd226a9a7f60a…` |
| `scripts/desplegar.sh` | `a80917b2436a8fbc…` |
| `scripts/empaquetar-imagen.sh` | `b82dd97f27dda578…` |
| `scripts/generar-evidencias.sh` | `de5ffd467fa48020…` |
| `scripts/generar-manifiesto.sh` | `8834873e92ec219c…` |
| `test/health.test.js` | `88eeb49de585a357…` |
| `test/helpers.js` | `4502ad24cd34d8e4…` |
| `test/inventario.test.js` | `a156eba4e85df7da…` |
| `test/ui.test.js` | `598bb79a85c707db…` |
| `ui/index.html` | `e2e5ab5bee393d60…` |

## Despliegues registrados (recibos)

| Fecha (UTC) | Entorno | Tipo | run_id | Revisión | image_id (image-id.txt) | runtime_image_id | Aceptación |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 2026-12-03T04:50:19Z | staging (3001) | promocion | 47035278207 | `41496fd` | `sha256:bd8c85b2ed04…` | `sha256:bfbb3f03b3d8…` | no ejecutada (solo salud) |
| 2026-12-03T04:51:36Z | produccion (3002) | promocion | 47035278207 | `41496fd` | `sha256:bd8c85b2ed04…` | `sha256:bfbb3f03b3d8…` | no ejecutada (solo salud) |
| 2026-12-03T05:08:37Z | staging (3001) | promocion | 47040115378 | `a93c1eb` | `sha256:7e4754d66484…` | `sha256:d42d81710260…` | aprobada |
| 2026-12-03T05:18:18Z | staging (3001) | promocion | 47041272949 | `fbfbbba` | `sha256:e68f7d1dc452…` | `sha256:f47b9d55b88e…` | aprobada |
| 2026-12-03T05:25:09Z | produccion (3002) | promocion | 47041272949 | `fbfbbba` | `sha256:e68f7d1dc452…` | `sha256:f47b9d55b88e…` | aprobada |
| 2026-12-03T05:33:59Z | produccion (3002) | rollback | 47035278207 | `41496fd` | `sha256:bd8c85b2ed04…` | `sha256:bfbb3f03b3d8…` | no ejecutada (solo salud) |
| 2026-12-03T05:37:52Z | produccion (3002) | restauracion | 47041272949 | `fbfbbba` | `sha256:e68f7d1dc452…` | `sha256:f47b9d55b88e…` | aprobada |

Nota: `image_id` es el digest canónico del artefacto (config de la imagen) y `runtime_image_id` es el identificador que muestra Docker en la VM; pueden tener formatos distintos. El script de despliegue verifica su relación (tar ↔ image-id.txt ↔ imagen cargada ↔ contenedor) en lugar de forzar igualdad.
