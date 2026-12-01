# Decisiones de arquitectura

## Estructura del proyecto

### Monorepo
Se eligió monorepo con `backend/` y `frontend/` como directorios independientes (no npm workspaces) para mantener separación clara de dependencias y scripts.

### Backend: NestJS
- **Vertical slicing**: Cada feature (auth, products, categories, catalog-import, health) es un módulo independiente con sus propias entidades, servicios, controladores, DTOs y tipos.
- **Shared**: `src/shared/database/` contiene la configuración común de TypeORM y migraciones.
- **TypeORM sobre Prisma**: Se eligió TypeORM porque el plan lo especificaba y es más idiomático con NestJS (decorators, repositories, migraciones).

### Frontend: Next.js App Router
- **Route groups**: `(auth)` para login, `(dashboard)` para rutas protegidas.
- **Features**: `src/features/` contiene la lógica de negocio por dominio (auth, products). `src/app/` solo define rutas.
- **Estilos inline**: Sin Tailwind ni CSS modules adicionales para mantener dependencias mínimas.
- **Sin librería de estado global**: El estado de autenticación usa React Context. Los datos de productos se manejan con estado local por página.

## Base de datos

### Modelo relacional
```
Category (id, code)
  ↓ 1:N
Subcategory (id, code, categoryId)
  ↓ 1:N
Product (id, upcCode, description, categoryId, subcategoryId, fechas, auditoría)

User (id, email, password, role)
```

### Decisiones
- **UPC como varchar(14)**: El PDF pide campo numérico pero hay UPCs con ceros iniciales y uno con letra O. Almacenar como string preserva la integridad y el padding se hace en la lógica de negocio.
- **categoryId en Product**: Denormalizado intencionalmente para simplificar queries. Coincide con la estructura del CSV fuente.
- **timestamptz**: Todas las fechas en UTC con zona horaria.
- **Migraciones**: `synchronize: false`, solo migraciones explícitas generadas con TypeORM CLI.

## Autenticación

### Flujo (requisitos de la prueba)
1. Cliente envía `GET /auth/login?username=&password=` con header `X-Jwt-Secret`
2. Backend verifica credenciales con bcrypt
3. Firma JWT HS256 con el secreto del header (no del entorno)
4. Token sin expiración
5. GET: token en `Authorization: Bearer`
6. POST/PUT/DELETE: token en `body.token`

### Por qué no es estándar
- GET con query params para login (passwords en URL/logs)
- `NEXT_PUBLIC_JWT_SECRET` expuesto
- Sin expiración de token
- Token en body para mutaciones

Estas decisiones son requisitos explícitos del PDF de la prueba y están documentadas como no recomendadas para producción.

## Validación

### Sin class-validator
Se decidió no agregar `class-validator` ni `class-transformer` para mantener el proyecto con dependencias mínimas. La validación se hace manualmente en los servicios. Esto simplifica el setup pero es menos declarativo que el enfoque estándar de NestJS con `ValidationPipe`.

## Testing

### Vitest sobre Jest
NestJS v12 usa Vitest por defecto. Se mantuvo esta decisión. Los tests son unitarios con repositorios mock (sin base de datos real).

### Cobertura
- Backend: 20 tests unitarios (auth, products, categories, roles guard)
- Frontend: sin tests automatizados (prioridad: completar historias obligatorias)
