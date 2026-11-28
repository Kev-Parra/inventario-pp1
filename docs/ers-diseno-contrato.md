# ERS, Diseño y Contrato de Interfaz — Inventario Tecnológico

## 1. Requisitos Funcionales

- **RF-01 (Crear producto - `POST /productos`):**
  - Entrada JSON: `{ "nombre": string, "stock": integer }`.
  - Validación `nombre`: cadena de texto obligatoria; aplica `trim()`; longitud entre `1` y `100` puntos de código Unicode (`Array.from(nombre.trim()).length`). Rechaza vacíos, solo espacios, no strings o `> 100`.
  - Validación `stock`: número entero (`Number.isInteger`) en rango `[0, 2147483647]`. Rechaza strings numéricos (`"5"`), booleanos, `null`, negativos, decimales y mayores al máximo.
  - Respuesta exitosa: `HTTP 201` con `{ "id": <number|string>, "nombre": "<trimmed>", "stock": <int> }`.
  - Respuesta inválida: `HTTP 400` con `{ "error": "<mensaje>" }` sin alterar la colección en memoria.
- **RF-02 (Listar productos - `GET /productos`):**
  - Respuesta: `HTTP 200` con arreglo JSON de productos registrados (`[]` al iniciar).
  - Mantiene estado intacto tras peticiones `400` rechazadas.
- **RF-03 (Consultar stock bajo - `GET /productos/stock-bajo` e Interfaz):**
  - Parámetro query opcional `umbral`: entero decimal canónico en `[0, 2147483647]`. Valor por defecto en API: `5`.
  - Rechaza con `HTTP 400` parámetros repetidos (`?umbral=1&umbral=2`), decimales, signos/espacios no canónicos o fuera de rango.
  - Retorna `HTTP 200` con productos donde `stock <= umbral`.
  - Interfaz web: inicia con umbral `3`, permite registrar equipos, listar y filtrar con checkbox **Solo stock bajo** + botón **Consultar**.

## 2. Diseño e Infraestructura de Laboratorio

- Arquitectura monolítica ligera en Node.js con almacenamiento volátil en memoria por instancia.
- Endpoint de salud `GET /health` retorna `HTTP 200` con versión/SHA de revisión.
- Entornos dedicados en VM Ubuntu 24.04: `staging` en puerto `3001` y `producción` en puerto `3002`.
