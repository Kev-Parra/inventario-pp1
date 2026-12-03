# Plan proporcional de Gestión de la Configuración (GCS) — PP1

## 1. Contexto

| Dato | Valor |
| :--- | :--- |
| Proyecto | Inventario de equipos tecnológicos: API Node.js + interfaz web |
| Alcance PP1 | Unidad 1 completa y temas 2.1 (identificación), 2.2 (control de versiones) y 2.3 (control de cambios) |
| Repositorio | `https://github.com/Kev-Parra/inventario-pp1` |
| Fuera de PP1 | Jenkins y el módulo Maven (PP2) |
| Integrantes | Kevin Joel Parra Aguayo, Leslie Ariana Vera Chuquimarca |

El plan es **proporcional**: un repositorio, dos ramas permanentes, un pipeline de CI, un pipeline de despliegue manual y documentación en Markdown versionada junto al código.

## 2. Entornos del laboratorio

| Entorno | Dónde | Puerto | Contenedor |
| :--- | :--- | :--- | :--- |
| Local de desarrollo | PC de cada integrante | 3001 (por `.env`) | — (`npm start`) |
| Staging del laboratorio | VM Ubuntu 24.04 dedicada | `127.0.0.1:3001` | `inventario-staging` |
| Producción del laboratorio | misma VM | `127.0.0.1:3002` | `inventario-produccion` |

Los puertos se publican solo en `127.0.0.1` de la VM: no se expone ningún servicio a Internet. La VM ejecuta Docker y un runner self-hosted de GitHub Actions con la etiqueta `inventario-lab`.

## 3. Roles

Roles rotatorios: análisis/configuración, implementación y verificación. Ambos integrantes revisan el conjunto y deben poder explicarlo.

| Periodo | Análisis / configuración | Implementación | Verificación (revisor de PR) |
| :--- | :--- | :--- | :--- |
| 23–29 nov 2026 (primera versión) | Kevin Parra | Kevin Parra | Leslie Vera (revisión del 1 dic que detectó las no conformidades; ver CHG-001 y CHG-002) |
| 30 nov–6 dic 2026 (corrección y línea base) | Leslie Vera | Leslie Vera | Kevin Parra |

Regla: quien es autor de un PR no lo aprueba. El revisor aprueba desde GitHub (*Review changes → Approve*) sobre el último commit del PR.

## 4. Identificación (2.1)

- Cada elemento de configuración (EC) tiene ID, ruta relativa, tipo y responsable en `docs/catalogo-ec.md`.
- Un candidato se identifica por **commit SHA + manifiesto** (`docs/manifiesto-lb-pp1.md`). Las etiquetas (`git tag`) son solo referencia y no reemplazan la revisión ni la aprobación.
- Una imagen se identifica por el run de GitHub Actions que la construyó, el SHA, `image-id.txt` (digest canónico) y la suma SHA-256 del archivo `image.tar`.

## 5. Control de versiones (2.2)

- Ramas permanentes: `main` (líneas base aprobadas) y `develop` (integración). **`develop` no se elimina.**
- Ramas de trabajo: `feature/*`, `chore/*`, `docs/*`, creadas desde `develop`.
- `main` y `develop` solo reciben cambios por Pull Request revisado con CI en verde.
- `develop → main` se fusiona con **Create a merge commit**.
- Luego de cada fusión en `main` se sincroniza `main → develop` (`--ff-only` si solo falta el commit de fusión; PR si hay diferencias).
- Se versionan fuentes, `package.json`, `package-lock.json`, pruebas, workflows, scripts, `Dockerfile`, `.env.example` y documentación. **No** se versionan `node_modules/`, caches, `.env` ni artefactos generados (ver `.gitignore`).

## 6. Control de cambios (2.3)

Todo cambio funcional o técnico se registra antes de incorporarse en `docs/chg-XXX.md` con: problema, impacto, alternativas, decisión, pruebas previstas, responsable y estado. No toda solicitud se acepta; una solicitud rechazada se conserva con su motivo. La versión anterior se preserva (commit o tag) junto con su evidencia.

| ID | Resumen | Estado |
| :--- | :--- | :--- |
| CHG-001 | Inventario: RF-01, RF-02, RF-03 e interfaz | Implementado (PR #4, #5); v1 rechazada en revisión |
| CHG-002 | Corrección de configuración: `node_modules` versionado, dependencias sin uso, historial de `main` sin PR, imagen y despliegue | Implementado (PR #3) |

## 7. Flujo obligatorio y CI/CD

1. Infraestructura mínima comprobada: starter `/health`, CI, runner y los dos entornos.
2. Tres commits incrementales de CHG-001 en `feature/registro-equipos`.
3. PR `feature → develop` revisado; CI en verde; despliegue de `develop` en staging.
4. PR `develop → main` revisado sobre el último SHA; *Create a merge commit*.
5. El push a `main` genera **un** artefacto (imagen). Ese mismo artefacto se despliega primero en staging y después en producción, sin reconstruir.
6. Rollback de producción a una imagen anterior y restauración de la aprobada.
7. Sincronización `main → develop`; cierre del manifiesto y el acta LB-PP1.

Pipelines: `.github/workflows/ci.yml` (pruebas en cada push/PR; imagen como artefacto en push a `develop`/`main`) y `.github/workflows/deploy.yml` (despliegue manual por `run_id` en el runner de la VM).

## 8. Clasificación de evidencias

Cada evidencia se marca como **ejecución real**, **evidencia suministrada** (p. ej., entorno de contingencia del docente), **simulación** o **pendiente**. Un fallo o una indisponibilidad no se presenta como éxito.

## 9. Límites conocidos

- Almacenamiento en memoria: reiniciar, desplegar o hacer rollback no conserva registros de otro proceso. El rollback restaura código, no datos.
- `/health` informa la revisión exacta, pero no equivale a aceptación funcional; por eso cada despliegue ejecuta además `scripts/aceptacion.sh`.
