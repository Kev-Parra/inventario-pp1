# Acta de revisión — Línea base LB-PP1

| Dato | Valor |
| :--- | :--- |
| Proyecto | Inventario de equipos tecnológicos (`Kev-Parra/inventario-pp1`) |
| Línea base | LB-PP1 |
| Commit candidato | `fbfbbbaa61752b3f21e65654889140bb7785b7e9`: merge commit del PR #5 en `main`, padres `38b5255` y `a93c1eb` |
| Artefacto | `inventario-image` del run `47041272949` · `image_id` `sha256:e68f7d1dc452734d9f975867ad1523226da975ef2bc6e6d35b5b2c1757f22b91` |
| Fecha | 03-12-2026 |
| Preparó | Leslie Ariana Vera Chuquimarca |
| Revisó | Kevin Joel Parra Aguayo |
| Equipo | Dos integrantes: Kevin Joel Parra Aguayo y Leslie Ariana Vera Chuquimarca |

## 1. Elementos de configuración revisados

Se compararon los EC de `docs/catalogo-ec.md` con el contenido real del commit `fbfbbba`. El detalle por archivo, con SHA-256, está en `docs/manifiesto-lb-pp1.md`, que se genera con `scripts/generar-manifiesto.sh` a partir del commit, no a mano.

| Verificación | Resultado |
| :--- | :--- |
| Los EC fuente, de prueba, CI/CD, configuración y documentación del catálogo existen en el commit | Conforme |
| `node_modules/`, `.env` y artefactos generados **no** están versionados | Conforme |
| `package-lock.json` sin dependencias externas; `npm ci` determinista | Conforme |
| Contrato de `docs/ers-diseno.md` coincide con `api/server.js` y con las pruebas | Conforme |
| Matriz RF–prueba: 65 pruebas = 65 en `npm test` | Conforme |

## 2. Control de versiones y cambios

| PR | Rama | Revisión | Resultado |
| :--- | :--- | :--- | :--- |
| #1 | `feature/registro-equipos` (v1) → `develop` | — | Cerrado **sin fusionar**: v1 de 6 pruebas rechazada (CHG-001). Conservada en el tag `chg-001-v1`. |
| #2 | `docs/cierre-lb-pp1` (v1) → `develop` | — | Cerrado sin fusionar al eliminar la rama: la documentación afirmaba hechos no verificables. Conservada en el tag `docs-cierre-v1`. |
| #3 | `chore/infra-minima` → `develop` (CHG-002, infraestructura) | Kevin Parra: comentario de revisión en el PR ("cambios verificados, conforme") | Fusionado (`41496fd`). CI verde. |
| #4 | `feature/registro-equipos` → `develop` (CHG-001) | Kevin Parra, **Approve antes del merge** | Fusionado (`a93c1eb`). CI verde. |
| #5 | `develop` → `main` | Kevin Parra, **Approve antes del merge** y comentario sobre el último SHA `a93c1eb` | Fusionado con **Create a merge commit** (`fbfbbba`). `develop` no se eliminó. |

- Commits incrementales de CHG-001: `edee089` (65 pruebas, rojo 404: 4/61) → `2d7404e` (API: 63/2) → `43c90e6` (UI: 65/0). Logs y diffs en `docs/evidencias/`.
- Versiones anteriores conservadas: tags `pre-chg-002` (`344fd8a`), `chg-001-v1` (`f243c6f`) y `docs-cierre-v1`.
- Sincronización `main → develop` con `git merge --ff-only`: `develop` = `main` = `fbfbbba`.

## 3. Integración continua y despliegue

| Verificación | Evidencia | Resultado |
| :--- | :--- | :--- |
| Starter operativo antes de desarrollar (`/health` en 3001 y 3002) | Recibos 1–2, run `47035278207` | Conforme |
| Runner self-hosted `leslie-vera-VirtualBox` (`inventario-lab`) en *Idle* | Captura de *Settings → Runners* | Conforme |
| CI instala desde el lock y ejecuta las pruebas; los rojos de los commits 1–2 no se ocultaron | Actions | Conforme |
| `develop` desplegado y aceptado en staging | Recibo 3, run `47040115378` | Conforme |
| El mismo artefacto de `main`, primero en staging y después en producción, sin reconstruir | Recibos 4–5, `docs/ficha-promocion.md` | Conforme |
| Rollback a una imagen anterior y restauración de la aprobada | Recibos 6–7 | Conforme |
| Límite de memoria declarado (el rollback no recupera registros) | Ficha de promoción | Conforme |

## 4. Clasificación de las evidencias

Todas las evidencias de este acta son **ejecución real** en GitHub Actions y en la VM Ubuntu del equipo. No hubo simulaciones ni entornos de contingencia.

## 5. Pendientes y límites

- Almacenamiento en memoria: desplegar, reiniciar o hacer rollback descarta los registros.
- Jenkins y el módulo Maven quedan para el PP2.
- Pendiente: demostración en clase (3–5 minutos) y entrega individual del ZIP.

## 6. Decisión

Con los EC del manifiesto y los resultados anteriores, se **aprueba la línea base LB-PP1** sobre el commit `fbfbbba` y el artefacto `inventario-image` del run `47041272949`. La aprobación de este acta queda registrada con el *Approve* de Kevin Parra en el PR de cierre (`docs/cierre-lb-pp1 → develop`).
