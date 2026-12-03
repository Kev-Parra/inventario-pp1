# Matriz RF – prueba – resultado (LB-PP1)

Fuente de las pruebas: `test/*.test.js`. Resultado: ejecución de `npm test` sobre el commit 3 de CHG-001 (65/65). El log real de cada commit queda en `docs/evidencias/commitN-npm-test.log` y el run de CI se registra en el manifiesto.

| Requisito | Criterio | Pruebas (nombre en `npm test`) | Cant. | Resultado |
| :--- | :--- | :--- | :---: | :--- |
| Salud | `/health` 200 con revisión y entorno exactos | `GET /health devuelve estado ok y revision exacta` | 1 | Pasa |
| RF-01 | Alta válida 201 `{id,nombre,stock}`, trim, espacios internos, acentos, campo `precio` ignorado | `RF-01 valido: caso normal…`, `recorta espacios externos`, `conserva espacios internos`, `acepta acentos y enie`, `ignora campos fuera de alcance` | 5 | Pasa |
| RF-01 | Fronteras: stock 0 y 2147483647; nombre 1 y 100 puntos de código (ASCII, emoji, tras trim) | `RF-01 valido: frontera stock 0`, `frontera stock maximo`, `frontera nombre de 1…`, `…de 100 caracteres`, `100 puntos de codigo emoji…`, `100 puntos tras recortar…` | 6 | Pasa |
| RF-01 | Ids consecutivos | `RF-01: ids consecutivos por instancia` | 1 | Pasa |
| RF-01 | Nombre inválido → 400 sin mutar estado: vacío, espacios, ausente, null, número, arreglo, 101 caracteres, 101 emoji | `RF-01 rechazo: nombre …` | 8 | Pasa |
| RF-01 | Stock inválido → 400 sin mutar: `"2"`, -1, 1.5, máx+1, booleano, null, ausente, texto, arreglo, objeto, 1e10 | `RF-01 rechazo: stock …` | 11 | Pasa |
| RF-01 | Cuerpo inválido → 400 sin mutar: JSON mal formado, vacío, arreglo, null, cadena | `RF-01 rechazo: JSON mal formado`, `cuerpo …` | 5 | Pasa |
| RF-02 | 200 y `[]` vacío; contiene alta; orden; estado intacto tras rechazo; instancias aisladas | `RF-02: …` | 5 | Pasa |
| RF-03 | Umbral por defecto 5; 3 incluye Router; 1 lo excluye; igualdad; 0; máximo; inventario vacío | `RF-03: …` | 7 | Pasa |
| RF-03 | Umbral inválido → 400: vacío, negativo, decimal, texto, `03`, `+3`, espacio, `3a`, hex, `1e3`, máx+1, repetido | `RF-03 rechazo umbral …` | 12 | Pasa |
| RF-03 | Un umbral inválido no modifica el inventario | `RF-03: un umbral invalido no modifica el inventario` | 1 | Pasa |
| Contrato | Ruta inexistente → 404 JSON | `Ruta inexistente devuelve 404 JSON` | 1 | Pasa |
| RF-03 UI | `/` sirve la interfaz con umbral 3, *Solo stock bajo* y *Consultar* | `UI: GET / sirve la interfaz…` | 1 | Pasa |
| RF-03 UI | Router/stock 2 incluido con el umbral inicial de la UI (3) y excluido con 1 | `UI + API: Router/stock 2 incluido…` | 1 | Pasa |
| **Total** | | | **65** | **65/65** |

## Verificación fuera de `npm test`

| Criterio | Cómo se verifica | Evidencia |
| :--- | :--- | :--- |
| Mismo artefacto en staging y producción | `deploy.yml` + `scripts/desplegar.sh` (verifica SHA-256, `image-id.txt` y que staging ejecute la imagen) | Recibos en `docs/evidencias/recibos/` |
| Aceptación funcional desplegada | `scripts/aceptacion.sh` en 3001 y 3002 | Recibo (`aceptacion: aprobada`) + log del job |
| Aceptación visible en la interfaz | Navegador en la VM: Router 2 → umbral 3 incluido → umbral 1 excluido | Capturas en `docs/evidencias/` |
| Rollback y restauración | Despliegue `tipo=rollback` de la imagen del starter y `tipo=restauracion` de la aprobada | Recibos + `/health` con cada revisión |
