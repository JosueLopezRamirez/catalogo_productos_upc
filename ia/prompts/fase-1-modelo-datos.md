# Prompt — Fase 1: Modelo de datos y persistencia

**Modelo**: Claude Sonnet 5.5
**Resultado**: Aceptado sin modificaciones

## Instrucciones delegadas

- Configurar TypeORM + ConfigModule con DATABASE_URL
- Crear entidades: Category, Subcategory, Product, User
- Definir relaciones: Category 1:N Subcategory, Subcategory 1:N Product
- Definir restricciones: UPC único (varchar 14), codes únicos, email único, enum de roles
- Crear migraciones con tsx runner (ESM)
- Verificar esquema en PostgreSQL, FKs, constraints
- Verificar app conecta y arranca

## Decisiones técnicas

- UPC como `varchar(14)` para preservar ceros iniciales
- `timestamptz` para todas las fechas (UTC)
- `synchronize: false` — solo migraciones
- Tabla `user` con nombre explícito para evitar conflicto con palabra reservada de PostgreSQL
- Uso de `import type` + `Relation<>` para evitar importaciones circulares en ESM
