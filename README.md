# Inventario de Equipos Tecnológicos — Línea Base PP1

API REST en Node.js e interfaz web para el registro, listado y consulta de stock bajo de equipos tecnológicos, gestionados bajo prácticas de Gestión de la Configuración del Software (GCS) y CI/CD con GitHub Actions.

## Requisitos previos

- Node.js 20+ y npm

## Instalación y pruebas desde carpeta limpia

1. Descomprimir el paquete y ubicarse en la raíz del proyecto:
   ```bash
   cd inventario-pp1
   ```

## Preparar variables de entorno desde la plantilla (sin secretos):

cp .env.example .env

## Instalar dependencias exactas desde el archivo de bloqueo:

npm ci

## Ejecutar la suite automatizada de pruebas:

npm test

## Iniciar el servidor localmente:

npm start
