# Plan Proporcional de Gestión de Configuración del Software (GCS) — PP1

## 1. Contexto y entorno de ejecución

- Proyecto: Inventario de equipos tecnológicos (Parcial 1 — Unidad 1 y temas 2.1–2.3).
- Entorno de ejecución: PC local del desarrollador (sin VM remota ni publicación en Internet), simulando dos entornos locales en `127.0.0.1`:
  - Staging local: puerto `3001`
  - Producción de laboratorio local: puerto `3002`
- Control de versiones y CI: Git y GitHub con validación automática mediante GitHub Actions (`npm ci` y `npm test`).

## 2. Organización del equipo y roles rotatorios

- Equipo de 3 integrantes con rotación semanal de roles:
  1. Análisis y configuración
  2. Implementación
  3. Verificación
- Todos los integrantes revisan los cambios y deben poder explicar el sistema en conjunto.
- Entrega individual: cada integrante entrega copia completa del trabajo común y su declaración propia de aporte.

## 3. Control de versiones y flujo de ramas

- Ramas principales: `main` (línea base aprobada/promovida) y `develop` (integración continua de desarrollo). No se elimina `develop`.
- Ramas de trabajo: `feature/registro-equipos` creada desde `develop`.
- Secuencia obligatoria:
  1. Infraestructura mínima comprobada (`/health`, CI y entornos `3001`/`3002`).
  2. Tres commits incrementales en `feature/registro-equipos`.
  3. PR `feature/registro-equipos` -> `develop` revisado por otra persona (el autor no se autoaprueba; si hay demostración unipersonal sin revisor externo, se registra ese límite y la decisión docente).
  4. Comprobación en staging local (`3001`) y PR `develop` -> `main` con _Create a merge commit_ (sin borrar `develop`).
  5. Promoción del artefacto del push exitoso a `main` primero a staging (`3001`) y luego a producción de laboratorio (`3002`), prueba de rollback y restauración de la versión aprobada.
  6. Sincronización `main` -> `develop` y cierre del manifiesto `LB-PP1`.

## 4. Control de cambios, exclusiones y trazabilidad de evidencia

- Todo cambio funcional o técnico relevante se registra, analiza y decide antes de incorporarse, conservando versión anterior y evidencia.
- Se usan rutas relativas y se excluyen `node_modules/`, cachés, archivos temporales y secretos (`.env` real); variables de ejemplo van en `.env.example` sin valores sensibles.
- Cada estado se clasifica explícitamente como: **ejecución real**, **evidencia suministrada**, **simulación** o **pendiente**.
