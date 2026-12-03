# Declaración individual de aporte — PP1

| Dato | Valor |
| :--- | :--- |
| Estudiante | Kevin Joel Parra Aguayo |
| Usuario de GitHub | `Kev-Parra` (dueño del repositorio) |
| Asignatura | Gestión de la Configuración del Software |
| Repositorio | https://github.com/Kev-Parra/inventario-pp1 |
| Compañera de equipo | Leslie Ariana Vera Chuquimarca (`leslie-vch`) |
| Línea base | LB-PP1 · commit `fbfbbba` |

## Rol

- **Primer periodo (23–29-11-2026):** análisis/configuración e implementación inicial.
- **Periodo de corrección y cierre (30-11 al 06-12-2026):** verificación, como revisor de los PR de Leslie Vera.

## Mi aporte

1. **Repositorio y acceso.** Creé el repositorio `inventario-pp1` con las ramas `main` y `develop`, y agregué a Leslie Vera como colaboradora.
2. **Starter de infraestructura.** Preparé la aplicación mínima con `GET /health`, que informa el entorno y la revisión, y su prueba automatizada.
3. **Integración continua inicial.** Configuré el primer workflow de GitHub Actions con `npm ci` y `npm test`.
4. **Requisitos y cambio.** Redacté la primera versión de la ERS (RF-01, RF-02 y RF-03), del catálogo EC y del plan de GCS, y registré el expediente CHG-001 el 27-11-2026.
5. **Primera versión de CHG-001.** Implementé la v1 en `feature/registro-equipos` en tres commits (pruebas, API e interfaz). En la revisión del 01-12-2026 el equipo decidió reimplementarla con cobertura completa de fronteras y rechazos; la v1 quedó conservada en el tag `chg-001-v1`.
6. **Laboratorio.** Como dueño del repositorio, generé desde *Settings → Actions → Runners* el registro del runner self-hosted que se instaló en la VM del equipo.
7. **Revisión de cambios:**
   - **PR #3 (CHG-002, infraestructura):** revisé los cambios y registré mi conformidad en el PR.
   - **PR #4 (CHG-001, `feature/registro-equipos → develop`):** revisé `api/server.js` y `ui/index.html` y **aprobé** antes de la fusión.
   - **PR #5 (`develop → main`):** revisé el último commit `a93c1eb` (65/65 en CI y staging con aceptación OK), lo **aprobé** y dejé constancia de que quedaba aprobado para LB-PP1.
8. **Línea base.** Revisé el manifiesto, la ficha de promoción y el acta de LB-PP1 antes de aprobar el PR de cierre.

## Aporte de Leslie Vera que reconozco

Revisión del repositorio y no conformidades de CHG-002, corrección de la configuración (`node_modules`, dependencias e historial de `main`), Dockerfile y workflows de imagen y despliegue, preparación de la VM y del runner, reimplementación de CHG-001 en tres commits incrementales (65 pruebas), integración `develop → main`, promoción a staging y producción, rollback y restauración, sincronización `main → develop` y documentación de cierre.

---

Declaro que este documento describe con veracidad mi participación.

Kevin Joel Parra Aguayo · 03-12-2026
