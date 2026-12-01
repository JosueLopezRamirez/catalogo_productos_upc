# Documentación de uso de IA

## Herramientas utilizadas

- **OpenCode** con modelos Claude Opus 5.5 (coordinación), Claude Sonnet 5.5 (planificación y especificación), DeepSeek V4.1 Flash (exploración y verificación) y Qwen3 Coder (implementación).
- Flujo **SDD** (Spec-Driven Development) para fases de planificación, y **ODD** (Organic Driven Development) para ejecución incremental.

## Estructura

- `prompts/` — Prompts relevantes utilizados durante el desarrollo.
- `planes/` — Planes y decisiones de arquitectura generados o asistidos por IA.

## Alcance de uso de IA

### Prompts de generación
Los prompts principales delegados a subagentes fueron:
1. Fase 0 — Bootstrap del monorepo (NestJS + Next.js + Git + estructura)
2. Fase 1 — Modelo de datos TypeORM (entidades, relaciones, migraciones)
3. Fase 2 — Importación CSV y usuarios semilla (HU-01)
4. Fase 3 — Autenticación JWT HS256 (HU-03)
5. Fase 4 — API de catálogo y autorización por rol (HU-02 / HU-04)
6. Fase 5 — Frontend: catálogo, detalle y CRUD
7. Fase 7 — Pruebas automatizadas y endpoint /health (E1 + E2)

### Decisiones asistidas por IA

| Decisión | Input humano | Resultado IA |
|---|---|---|
| Estructura vertical slicing | Indicado en PROJECT_PLAN.md | Implementado: features con entities, services, controllers, dto, types, guards |
| Tratamiento de datos sucios del CSV | Análisis manual de 8 anomalías | Lógica de limpieza: UPC padding, O→0, normalización mayúsculas, inferencia de categorías |
| UPC como varchar(14) | Decisión del plan (ceros iniciales) | Implementado como string para preservar integridad |
| Body-token para POST/PUT/DELETE | Requisito del PDF | JwtAuthGuard.getRequest() extrae token del body |
| GET /products/:id/delete | Requisito explícito del PDF | Implementado como GET (no REST canónico) |
| Password en URL (GET login) | Requisito explícito del PDF | Implementado. Documentado como no recomendado para producción |
| JWT sin expiración | Requisito de la prueba | Implementado. Advertencia de seguridad documentada |

### Resultados aceptados
- La mayoría del código generado por IA fue aceptado con mínimas modificaciones luego de verificación.
- Las verificaciones end-to-end manuales confirmaron el comportamiento esperado en todos los flujos.

### Resultados modificados
- **app.module.ts y main.ts**: Se removió la dependencia `@nestjs/observe` (telemetría comercial) que el scaffold de NestJS v12 agregó automáticamente.
- **catalog-import.service.ts**: Se corrigió un bug donde la fila ID 112 (BEB + LAC-LEC) mostraba advertencia pero no corregía el CategoryCode del producto. Se agregó lógica para que el código de categoría se actualice al prefijo de la subcategoría.
- **Página raíz de Next.js**: Reemplazada por un redirect a /login (originalmente mostraba el boilerplate de create-next-app).
- **Componentes de navegación**: Se reemplazaron tags `<a>` por `<Link>` de Next.js para evitar full page reloads.

### Resultados descartados
- **BodyTokenInterceptor**: Fue generado como archivo separado pero la misma lógica ya estaba en JwtAuthGuard.getRequest(). Se eliminó por ser código duplicado.
- **AGENTS.md de Next.js**: Se regenera automáticamente con cada `next dev`. No se versiona.

### Correcciones post-revisión
Una revisión de código manual posterior identificó y corrigió:
- Dead code (`BodyTokenInterceptor`)
- Error duplicado en pantalla de edición (rethrow innecesario)
- `<a>` en lugar de `<Link>` causando full page reloads
- READMEs de subproyectos con boilerplate
- Archivos `pnpm-lock.yaml` residuales

## Lecciones aprendidas

1. **Verificar el output de los scaffolds**: NestJS v12 y Next.js 16 generan archivos innecesarios (skills, observe, AGENTS.md) que deben limpiarse manualmente.
2. **ESM + TypeORM**: El CLI de TypeORM requiere `tsx` como runner porque `typeorm-ts-node-esm` no soporta `emitDecoratorMetadata` en modo ESM.
3. **Podman en lugar de Docker**: Los comandos `docker compose` funcionan con Podman usando el provider externo `docker-compose`. Esto permitió verificaciones locales sin Docker Desktop.
4. **Validación manual vs class-validator**: La decisión de no agregar `class-validator` fue deliberada para mantener dependencias mínimas, pero requirió validación manual en el servicio.
