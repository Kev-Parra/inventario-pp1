# ERS, diseño y contrato — Inventario de equipos tecnológicos

## 1. Alcance

- **Incluido:** registrar equipos (RF-01), listarlos (RF-02), consultar stock bajo (RF-03) y una interfaz web para esas tres operaciones; `/health` con revisión exacta.
- **Excluido (no se simula como existente):** precio, SKU, ventas, login/autenticación y persistencia. Un campo extra como `precio` en el cuerpo se ignora y no se devuelve.
- **Almacenamiento:** arreglo en memoria por proceso. Cada instancia empieza vacía; reiniciar, desplegar o hacer rollback no conserva registros de otro proceso.

## 2. Requisitos funcionales

### RF-01 · Crear equipo — `POST /productos`

| Campo | Regla |
| :--- | :--- |
| `nombre` | Tipo `string`. Se aplica `trim()`; el resultado debe tener de 1 a 100 **puntos de código** Unicode (`[...s].length`, así un emoji cuenta 1). |
| `stock` | Tipo `number` entero (`Number.isInteger`) entre 0 y 2147483647 inclusive. **Sin coerción**: `"2"`, `true`, `null`, `1.5`, `-1`, `2147483648`, arreglos y objetos se rechazan. |

Criterios de aceptación:

1. Entrada válida → `201` con `{ "id", "nombre", "stock" }`; `nombre` sin espacios externos.
2. `stock` 0 y 2147483647 se aceptan (fronteras).
3. Nombre vacío, solo espacios, de otro tipo o con más de 100 puntos de código → `400`.
4. JSON mal formado, cuerpo vacío o cuerpo que no es objeto → `400`.
5. Toda entrada inválida devuelve `400 { "error": "<mensaje>" }` y **no agrega** ningún producto.

### RF-02 · Listar equipos — `GET /productos`

1. Siempre `200` con un arreglo JSON, también `[]` cuando está vacío.
2. Después de un alta válida contiene el producto; después de un rechazo, el arreglo es idéntico al anterior.
3. Orden: el de registro. Cada instancia tiene estado aislado.

### RF-03 · Stock bajo — `GET /productos/stock-bajo[?umbral=N]` e interfaz

1. Sin `umbral`, la API usa **5**.
2. `umbral` debe ser un entero decimal canónico entre 0 y 2147483647: `^(0|[1-9][0-9]*)$`. Se rechazan con `400` vacío, signos (`-1`, `+3`), decimales, espacios, ceros a la izquierda (`03`), hexadecimal, notación científica, valores mayores al máximo y el parámetro **repetido**.
3. Devuelve `200` con los equipos cuyo `stock <= umbral`.
4. **Interfaz:** se abre con umbral **3**. Escenario de aceptación: crear `Router` con stock 2 → aparece en el listado → marcar *Solo stock bajo* + *Consultar* con umbral 3 → `Router` aparece; cambiar umbral a 1 + *Consultar* → `Router` no aparece.
5. La interfaz no sustituye la validación del servidor: envía los datos y muestra el `error` que devuelve la API.

## 3. Diseño

```
Navegador ──HTTP──▶ api/server.js (node:http, sin dependencias)
                     ├─ GET  /                      → ui/index.html
                     ├─ GET  /health                → estado + revisión
                     ├─ POST /productos             → validateProductoPayload → push en memoria
                     ├─ GET  /productos             → arreglo en memoria
                     └─ GET  /productos/stock-bajo  → parseUmbralParam → filter(stock <= umbral)
```

- `createApp({ revision, environment })` crea una instancia con su propio arreglo: las pruebas levantan una instancia por caso.
- Configuración por variables (`.env.example`): `PORT`, `HOST`, `APP_ENV`, `APP_REVISION`. En la imagen Docker, `APP_REVISION` es el SHA del commit que la construyó.
- La interfaz pinta los datos con `textContent`, así un nombre con HTML no se ejecuta.

## 4. Contrato HTTP

| Método y ruta | Éxito | Errores |
| :--- | :--- | :--- |
| `GET /health` | `200 {status:"ok", service, environment, revision, timestamp}` | — |
| `GET /` | `200 text/html` (interfaz) | `404` si no existe `ui/index.html` |
| `POST /productos` | `201 {id, nombre, stock}` | `400 {error}`; `413 {error}` si el cuerpo supera 1 MB |
| `GET /productos` | `200 [ {id, nombre, stock}, … ]` | — |
| `GET /productos/stock-bajo` | `200 [ … ]` con `stock <= umbral` | `400 {error}` |
| Cualquier otra ruta | — | `404 {error:"Not Found", path}` |

Ejemplos:

```http
POST /productos
{"nombre":"  Router  ","stock":2}
→ 201 {"id":1,"nombre":"Router","stock":2}

POST /productos
{"nombre":"Router","stock":"2"}
→ 400 {"error":"El campo stock debe ser un numero entero sin coercion"}

GET /productos/stock-bajo?umbral=03
→ 400 {"error":"El parametro umbral debe ser un entero decimal canonico entre 0 y 2147483647"}
```
