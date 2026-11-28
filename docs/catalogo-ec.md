# Catálogo de Elementos de Configuración (EC) — LB-PP1

| ID EC | Ruta relativa                       | Categoría                    | Descripción                                                      |
| :---- | :---------------------------------- | :--------------------------- | :--------------------------------------------------------------- |
| EC-01 | `package.json`                      | Configuración / Dependencias | Definición del paquete Node.js y scripts (`start`, `test`).      |
| EC-02 | `package-lock.json`                 | Dependencias / Bloqueo       | Árbol exacto de dependencias para `npm ci`.                      |
| EC-03 | `.gitignore`                        | Configuración GCS            | Reglas de exclusión de `node_modules`, cachés y secretos.        |
| EC-04 | `.env.example`                      | Configuración                | Plantilla de variables de entorno sin valores sensibles.         |
| EC-05 | `README.md`                         | Documentación                | Guía de instalación limpia, pruebas, ejecución local y límites.  |
| EC-06 | `.github/workflows/ci.yml`          | CI/CD                        | Workflow de GitHub Actions (`npm ci` y `npm test`).              |
| EC-07 | `api/server.js`                     | Código fuente (API)          | Servidor HTTP con `/health` y endpoints de inventario.           |
| EC-08 | `ui/`                               | Código fuente (Interfaz)     | Interfaz web para registrar, listar y filtrar stock bajo.        |
| EC-09 | `tests/`                            | Pruebas automatizadas        | Suite de pruebas unitarias/integración ejecutada con `npm test`. |
| EC-10 | `docs/plan-gcs.md`                  | Documentación GCS            | Plan proporcional de gestión de configuración.                   |
| EC-11 | `docs/catalogo-ec.md`               | Documentación GCS            | Catálogo de elementos de configuración.                          |
| EC-12 | `docs/ers-diseno.md`                | Requisitos y Diseño          | ERS de RF-01, RF-02, RF-03 y contrato API/UI.                    |
| EC-13 | `docs/chg-001.md`                   | Control de Cambios           | Expediente de cambio `CHG-001`.                                  |
| EC-14 | `docs/evidencia-starter-health.txt` | Evidencia                    | Comprobación inicial de `/health` en puertos `3001` y `3002`.    |
