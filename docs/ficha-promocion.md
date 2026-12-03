# Ficha de promoción — LB-PP1

Todos los datos salen de los recibos generados por `scripts/desplegar.sh` (`docs/evidencias/recibos/`) y de las corridas de GitHub Actions. Horas en UTC; en Ecuador (UTC−5) es el 02-12-2026 entre las 23:50 y el 03-12-2026 a las 00:38.

## Artefactos usados

| Artefacto | Run de CI | Rama | Commit | `image_id` (digest canónico, `image-id.txt`) |
| :--- | :--- | :--- | :--- | :--- |
| Starter (imagen anterior) | `47035278207` | `develop` | `41496fd` (merge PR #3) | `sha256:bd8c85b2ed0483aecd5e118b6b41aca0c49efcaddd727ea475946aad1b9b50c2` |
| Integración | `47040115378` | `develop` | `a93c1eb` (merge PR #4) | `sha256:7e4754d66484daaf68ff71eaca35429f941d9f57b47b147d42fdf8f46f7249c3` |
| **Candidato LB-PP1** | **`47041272949`** | **`main`** | **`fbfbbba` (merge commit PR #5)** | **`sha256:e68f7d1dc452734d9f975867ad1523226da975ef2bc6e6d35b5b2c1757f22b91`** |

## Promoción del artefacto de `main` (sin reconstruir)

| Dato | Staging (127.0.0.1:3001) | Producción (127.0.0.1:3002) | ¿Igual? |
| :--- | :--- | :--- | :---: |
| run_id | `47041272949` | `47041272949` | ✔ |
| SHA | `fbfbbba` | `fbfbbba` | ✔ |
| Artefacto | `inventario-image` | `inventario-image` | ✔ |
| `image_id` | `sha256:e68f7d1d…2b91` | `sha256:e68f7d1d…2b91` | ✔ |
| `runtime_image_id` | `sha256:f47b9d55…a3b` | `sha256:f47b9d55…a3b` | ✔ |
| Contenedor | `inventario-staging` | `inventario-produccion` | — |
| `/health.revision` | `fbfbbbaa61752b3f21e65654889140bb7785b7e9` | `fbfbbbaa61752b3f21e65654889140bb7785b7e9` | ✔ |
| Aceptación (`scripts/aceptacion.sh`) | aprobada | aprobada | ✔ |
| Fecha (UTC) | 2026-12-03T05:18:18Z | 2026-12-03T05:25:09Z | staging primero |

`docker ps` en la VM mostró los dos contenedores con la misma imagen `inventario-pp1:fbfbbbaa61752b3f21e65654889140bb7785b7e9`.

**Por qué `image_id` y `runtime_image_id` son distintos:** `image_id` es el digest del config de la imagen, leído del propio `image.tar` cuando se construye. `runtime_image_id` es el identificador que muestra Docker en la VM, que usa el almacén de imágenes de containerd e informa el digest del manifiesto. El script no fuerza que sean iguales. Lo que verifica es la cadena: SHA-256 del tar → digest del tar = `image-id.txt` → imagen cargada = imagen del contenedor. Además, producción **rechaza** una imagen que staging no esté ejecutando, salvo en un rollback.

## Aceptación visible

En el navegador de la VM, en `http://127.0.0.1:3001/` y en `http://127.0.0.1:3002/`:

1. La interfaz arranca con umbral **3**.
2. Se registra **Router** con stock **2** → aparece en el listado.
3. **Solo stock bajo** + **Consultar** con umbral 3 → Router **incluido**.
4. Umbral **1** + **Consultar** → **0 equipos** (Router excluido).
5. Rechazo en el servidor: `POST /productos {"nombre":"Switch","stock":"2"}` → `400 {"error":"El campo stock debe ser un numero entero sin coercion"}`. El listado no cambia.

Capturas en `docs/evidencias/capturas/`.

## Recuperación: rollback y restauración (producción)

| Paso | run_id | Revisión resultante | `service` | `/productos` | Fecha (UTC) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Antes del rollback | `47041272949` | `fbfbbba` | `inventario-equipos-api` | 2 Router cargados a mano | — |
| **Rollback** a la imagen anterior | `47035278207` | `41496fd` | `inventario-equipos-starter` | `404 Not Found` | 2026-12-03T05:33:59Z |
| **Restauración** de la aprobada | `47041272949` | `fbfbbba` | `inventario-equipos-api` | 1 Router (el que creó la aceptación nueva) | 2026-12-03T05:37:52Z |

Staging no se modificó durante el rollback: siguió en `fbfbbba`.

**Límite de memoria:** el rollback restaura **código**, no datos. Los 2 Router registrados antes del rollback **no volvieron** al restaurar. Esto es lo esperado con almacenamiento en memoria y no se presenta como recuperación de datos.

## Recibos

| # | Entorno | Tipo | run_id | SHA | Aceptación |
| :- | :--- | :--- | :--- | :--- | :--- |
| 1 | staging | promocion | 47035278207 | 41496fd | no ejecutada (solo salud) |
| 2 | produccion | promocion | 47035278207 | 41496fd | no ejecutada (solo salud) |
| 3 | staging | promocion | 47040115378 | a93c1eb | aprobada |
| 4 | staging | promocion | 47041272949 | fbfbbba | aprobada |
| 5 | produccion | promocion | 47041272949 | fbfbbba | aprobada |
| 6 | produccion | rollback | 47035278207 | 41496fd | no ejecutada (solo salud) |
| 7 | produccion | restauracion | 47041272949 | fbfbbba | aprobada |

Los recibos 1 y 2 son la evidencia del **starter operativo en los dos entornos antes de desarrollar**.
