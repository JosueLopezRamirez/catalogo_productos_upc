# Catálogo de Productos UPC

Aplicación full-stack para importar, consultar y administrar un catálogo de productos mediante API REST (NestJS) e interfaz web (Next.js).

## Requisitos previos

- Docker y Docker Compose (o Podman con `docker-compose`)

## Levantar todo con Docker Compose (recomendado)

```bash
cp .env.example .env
docker compose up --build
```

Esto levanta PostgreSQL, backend (NestJS) y frontend (Next.js) en un solo comando. La primera vez tarda unos minutos porque compila las imágenes y ejecuta las migraciones, la importación del CSV y el seed de usuarios.

| Servicio | URL |
|---|---|
| Aplicación web | http://localhost:3000 |
| API REST | http://localhost:3001 |
| Health check | http://localhost:3001/health |

### Reiniciar desde cero

```bash
docker compose down -v
```

### Adminer (cliente web opcional para la base de datos)

```bash
docker compose --profile tools up -d
```

Abre http://localhost:8080. Usá PostgreSQL, servidor `db`, usuario `prueba`, contraseña `prueba123`, base `productos_upc`.

## Desarrollo manual (sin Docker para backend/frontend)

Si preferís correr backend y frontend en tu máquina para desarrollo con hot reload:

### 1. Base de datos con Docker

```bash
cp .env.example .env
docker compose up -d db
```

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run migration:run
npm run seed
npm run start:dev
```

API en `http://localhost:3001`.

### 3. Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

App en `http://localhost:3000`.

## Endpoints de la API

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/auth/login?username=&password=` | Público |
| GET | `/categories` | admin, manager |
| GET | `/categories/:code/subcategories` | admin, manager |
| GET | `/products` | admin, manager |
| GET | `/products/:id` | admin, manager |
| POST | `/products` | admin |
| PUT | `/products/:id` | admin |
| GET | `/products/:id/delete` | admin |
| GET | `/health` | Público |

Todas las peticiones requieren el header `X-Jwt-Secret: test-secret`.

## Variables de entorno

Consultar los archivos `.env.example` en la raíz, `backend/` y `frontend/` para los valores de referencia.

## Credenciales de prueba

| Usuario | Contraseña | Rol |
|---|---|---|
| admin@prueba.local | admin123 | admin |
| manager@prueba.local | manager123 | manager |

> **Nota:** Estas credenciales son exclusivamente para la evaluación de la prueba técnica.

## Supuestos y decisiones técnicas

- **UPC como string**: Se almacena como `varchar(14)` para preservar ceros iniciales. El PDF solicita campo numérico, pero los datos reales incluyen UPCs con cero al inicio.
- **Autenticación no estándar**: El flujo de login usa GET con credenciales en URL, JWT sin expiración, y token en body para mutaciones. Son requisitos explícitos de la prueba. **No son patrones recomendados para producción.**
- **`NEXT_PUBLIC_JWT_SECRET`**: Expuesto al navegador como requiere la prueba. Usar solo con secreto de demostración.
- **CORS abierto**: `origin: true` + `credentials: true` por requisito de la prueba.
- **Podman en lugar de Docker**: Los comandos `docker compose` referencian el provider `docker-compose` de Podman.
- **ESM + TypeORM**: Se usa `tsx` como runner para migraciones porque `typeorm-ts-node-esm` no soporta ESM.
- **Validación manual**: No se usa `class-validator` para mantener dependencias mínimas.
- **Datos del CSV**: 2 de 120 filas tienen corrupción irrecuperable (notación científica, coma sin escapar). La importación las reporta como error y las omite.

## Uso de IA

El desarrollo se realizó con asistencia de IA (OpenCode + Claude). Los prompts utilizados, decisiones y resultados se documentan en `ia/README.md` y en los archivos de `ia/prompts/` y `ia/planes/`.
