# Prompt — Fase 5: Frontend catálogo y CRUD (HU-02 / HU-04)

**Modelo**: Qwen3 Coder
**Resultado**: Aceptado con modificaciones posteriores

## Instrucciones delegadas

- Layout protegido (dashboard) con header y redirect a /login
- Listado de productos con tabla y columnas
- Detalle de producto con grid
- Formulario reutilizable crear/editar con selects dinámicos
- Check de UPC duplicado contra lista completa
- DeleteButton con confirmación
- Refresco automático post-CRUD
- Control de roles: admin acciones visibles, manager solo consulta
- Todo texto UI en español, estilos inline

## Modificaciones posteriores

- Reemplazo de `<a href>` por `<Link>` de Next.js (4 ocurrencias) para evitar full page reloads
- Corrección de error duplicado en edición (rethrow innecesario)
- Root page reemplazada por redirect a /login
