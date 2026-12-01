# Prompt — Fase 7: Extras E1 (pruebas) y E2 (health)

**Modelo**: DeepSeek V4 Flash
**Resultado**: Aceptado con adición de tests para categories

## Instrucciones delegadas

### E1 — Pruebas automatizadas (Vitest)
- `auth.service.spec.ts` — login válido, contraseña incorrecta, usuario no existe, falta X-Jwt-Secret
- `products.service.spec.ts` — validación de campos requeridos + UPC único
- `products.controller.spec.ts` — guards de roles (admin vs manager)

### E2 — Endpoint /health
- `GET /health` público, sin autenticación
- Verifica conectividad con PostgreSQL (`SELECT 1`)
- Responde `{ status, timestamp, services: { api, database } }`

## Adición manual

Se agregó `categories.service.spec.ts` con 5 tests (findAll, findSubcategories válido, categoría inexistente, sin subcategorías, array vacío) para cobertura consistente entre módulos.

Resultado final: 5 archivos, 20 tests, 0 fallos.
