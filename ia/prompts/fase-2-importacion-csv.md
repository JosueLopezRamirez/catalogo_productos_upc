# Prompt — Fase 2: Importación CSV y usuarios semilla (HU-01)

**Modelo**: Claude Sonnet 5.5
**Resultado**: Aceptado con una corrección (bug fila ID 112)

## Instrucciones delegadas

- Crear feature `catalog-import` con servicio y módulo
- Leer `data/productos.csv` y normalizar datos
- Manejar 8 anomalías del CSV (UPC corrupción, código vacío, lowercase, mismatch)
- Implementar upserts idempotentes por código natural
- Seed de usuarios con bcrypt
- Script CLI `npm run seed`
- Resumen en español con conteos, warnings y errores

## Datos sucios detectados

| Fila | Anomalía | Tratamiento |
|---|---|---|
| ID 104 | UPC en notación científica `4.24E+11` | Omitida (irrecuperable) |
| ID 118 | Coma sin escapar, UPC = ` Pack 2` | Omitida (irrecuperable) |
| ID 103 | UPC 11 dígitos | Padding con cero |
| ID 105 | UPC con letra O | O→0 |
| ID 108 | `lac` lowercase | Normalizado a mayúsculas |
| ID 112 | BEB + LAC-LEC mismatch | Corregido a LAC |
| ID 113 | CategoryCode vacío | Inferido LIM |
| ID 114 | SubCategoryCode vacío | Asignado SNK-OTR |

## Corrección manual aplicada

La fila ID 112 mostraba advertencia pero no corregía el `CategoryCode` del producto. Se agregó lógica en el bucle de normalización para que, si el prefijo de la subcategoría difiere de la categoría resuelta, se use el prefijo como categoría.
