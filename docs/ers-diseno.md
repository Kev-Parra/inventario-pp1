# Especificación de Requisitos de Software (ERS) y Contrato — RF-01 a RF-03

## Alcance funcional y límites explícitos

- En alcance: registro de equipos (`POST /productos`), listado (`GET /productos`), consulta de stock bajo (`GET /productos/stock-bajo`) e interfaz web asociada.
- Fuera de alcance / no simulado como existente: precio, SKU, ventas, login/autenticación o persistencia en base de datos externa.
- Almacenamiento: volátil en memoria y aislado por instancia. Reiniciar, desplegar o hacer rollback no conserva registros de otro proceso.

## RF-01 · Crear producto (`POST /productos`)

- Entrada esperada: JSON con `nombre` y `stock`.
- `nombre`: debe ser `string`; se aplica `trim()` y tras el recorte debe tener longitud de `1` a `100` puntos de código Unicode (`[...trimmed].length`). Se rechazan cadenas vacías, solo espacios, tipos distintos a `string` o mayores a `100` puntos de código.
- `stock`: debe ser número entero (`Number.isInteger(stock)`) en el rango `0` a `2147483647` inclusive, sin coerción de tipos. Se rechazan cadenas numéricas (ej. `"2"`), números negativos, decimales (`1.5`), `NaN`/`Infinity`, booleanos o valores mayores a `2147483647`.
- Respuesta válida: HTTP `201` con `{ id, nombre, stock }` donde `nombre` ya viene sin espacios externos.
- Respuesta inválida: HTTP `400` con cuerpo de error documentado (`{ error, detalles }`) sin agregar ningún producto.

## RF-02 · Consultar productos (`GET /productos`)

- Respuesta: HTTP `200` con un arreglo JSON (incluso `[]` cuando está vacío).
- Tras un alta válida (`201`): el arreglo incluye el nuevo producto.
- Tras un rechazo (`400`): el estado permanece idéntico al anterior.

## RF-03 · Consultar stock bajo (`GET /productos/stock-bajo`) e interfaz

- Parámetro de consulta `umbral` (opcional): si se omite, el valor predeterminado en la API es `5`.
- Si se envía `umbral`: debe ser entero decimal canónico (`0` a `2147483647`), sin coerción, sin decimales/signos no canónicos/texto y sin parámetros `umbral` repetidos. Si es inválido, responde HTTP `400`.
- Filtra y devuelve HTTP `200` con los productos cuyo `stock <= umbral`.
- Interfaz (`ui/`): inicia con umbral `3`. Permite crear un equipo (ej. `Router` con `stock: 2`), ver el listado y, al activar "Solo stock bajo" + consultar, muestra `Router` con umbral `3` y lo excluye al cambiar el umbral a `1` y consultar.
- La validación real siempre se ejecuta en el servidor; la UI no reemplaza la validación del backend.
