# Prompt — Fase 4: API de catálogo y autorización por rol (HU-02 / HU-04)

**Modelo**: Claude Opus 5.5
**Resultado**: Aceptado sin modificaciones

## Instrucciones delegadas

- ProductsController: GET, GET/:id, POST, PUT/:id, GET/:id/delete
- CategoriesController: GET, GET/:code/subcategories
- RolesGuard + @Roles() decorator (admin CRUD, manager GET)
- Validaciones: UPC único, relación categoría-subcategoría, campos requeridos
- Códigos HTTP: 200, 400, 401, 403, 404
- Token en body para POST/PUT/DELETE
- Fechas UTC ISO 8601

## Decisiones técnicas

- `RolesGuard` usa `Reflector.getAllAndOverride` para leer metadatos del handler
- `findProductByIdOrUpc` con guard int32 (evita overflow en UPC de 12+ dígitos)
- Relaciones recargadas después de save() para asegurar códigos de categoría/subcategoría en la respuesta
- `GET /products/:id/delete` definido antes de `GET /products/:id` para que Express no confunda `delete` con un `:id`
