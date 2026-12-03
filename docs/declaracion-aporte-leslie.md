# Declaración individual de aporte — PP1

| Dato | Valor |
| :--- | :--- |
| Estudiante | Leslie Ariana Vera Chuquimarca |
| Usuario de GitHub | `leslie-vch` |
| Curso | SOF-S-NO-9-4 · Gestión de la Configuración del Software |
| Repositorio | https://github.com/Kev-Parra/inventario-pp1 |
| Compañero de equipo | Kevin Joel Parra Aguayo (`Kev-Parra`) |
| Línea base | LB-PP1 · commit `fbfbbba` |

## Rol

En el periodo de corrección y cierre (30-11 al 06-12-2026) estuve a cargo de **análisis/configuración** e **implementación**. Kevin Parra fue el **revisor** de mis PR.

## Mi aporte

1. **Revisión del repositorio (01-12-2026).** Detecté las no conformidades que dieron origen a CHG-002: `node_modules` versionado, dependencias sin uso, commits directos a `main`, falta de imagen y despliegue, y una v1 de CHG-001 con 6 pruebas cuando la matriz declaraba 65.
2. **CHG-002, infraestructura.** Conservé las versiones anteriores en tags (`pre-chg-002`, `chg-001-v1`, `docs-cierre-v1`). Integré el historial de `main` con `merge -s ours` y saqué `node_modules`. Incorporé el `Dockerfile`, el CI con el artefacto de imagen, el workflow de despliegue y los scripts de despliegue, aceptación y evidencias. PR #3.
3. **Laboratorio.** Preparé la VM Ubuntu con Docker, `jq` y Node.js y registré el runner self-hosted `leslie-vera-VirtualBox` con la etiqueta `inventario-lab` (el token lo generó Kevin como dueño del repositorio). Desplegué el starter en 3001 y 3002 antes de desarrollar.
4. **CHG-001, reimplementación.** Hice los tres commits incrementales: `edee089` (65 pruebas en rojo por 404), `2d7404e` (API, 63 verdes) y `43c90e6` (interfaz, 65 verdes). PR #4.
5. **Integración y promoción.** Abrí el PR #5 `develop → main` y lo fusioné con merge commit después del *Approve* de Kevin. Promoví el artefacto de `main` a staging y después a producción, ejecuté el rollback y la restauración, y sincronicé `main → develop`.
6. **Documentación.** Plan de GCS, catálogo EC, ERS/contrato, CHG-001, CHG-002, matriz RF–prueba, ficha de promoción, acta y README.

## Aporte de Kevin Parra que reconozco

Primera versión del starter y de CHG-001 (27–28-11-2026), revisión y aprobación de los PR #4 y #5, revisión del PR #3, cierre del PR #1 y generación del token del runner.

---

Declaro que este documento describe con veracidad mi participación.

Leslie Ariana Vera Chuquimarca · 03-12-2026
