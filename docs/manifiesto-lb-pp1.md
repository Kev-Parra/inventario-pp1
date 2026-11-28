# Manifiesto de Línea Base — LB-PP1

- **Identificador de Línea Base:** `LB-PP1`
- **Proyecto:** Inventario de Equipos Tecnológicos (Parcial 1)
- **Rama base:** `main`
- **Commit de fusión (`main`):**
- **Commit sincronizado en `develop`:**
- **Run ID GitHub Actions:**
- **Digest Artefacto (`image-id.txt`):**
- **Runtime Image ID (Staging `3001` y Prod `3002`):**

## 1. Inventario exacto de elementos incluidos

- `api/server.js`
- `public/index.html`
- `test/`
- `package.json` y `package-lock.json`
- `.github/workflows/ci.yml`
- `.env.example` y `.gitignore`
- `README.md` y documentación completa en `docs/`

## 2. Estado de verificación y contingencias

- **Ejecución real:** Pruebas unitarias/integración (`65/65` verdes), CI en GitHub Actions, despliegue en staging (`3001`) y producción (`3002`), prueba funcional `Router` (stock `2`) y rollback/restauración.
