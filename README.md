# Catálogo de Productos UPC

Aplicación full-stack para importar, consultar y administrar un catálogo de productos mediante API REST (NestJS) e interfaz web (Next.js).

## Requisitos previos

- Node.js 20 LTS o superior
- Docker y Docker Compose
- npm

## Estructura del proyecto

```text
├── backend/        # API REST con NestJS
├── frontend/       # Aplicación web con Next.js
├── data/           # CSV de productos para carga inicial
├── ia/             # Documentación de uso de IA
└── docker-compose.yml
```

## Levantar el entorno

### 1. Base de datos (PostgreSQL)

```bash
cp .env.example .env
docker compose up -d
docker compose ps   # el servicio "db" debe aparecer como (healthy)
```

Probar la conexión:

```bash
docker exec -it prueba-upc-db psql -U prueba -d productos_upc -c "select 1"
```

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run start:dev
```

La API estará disponible en `http://localhost:3001`.

### 3. Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`.

### Opcional: Adminer (cliente web para la base de datos)

```bash
docker compose --profile tools up -d
```

Abre http://localhost:8080. Usa el sistema PostgreSQL, el servidor `db`, el usuario `prueba`, la contraseña `prueba123` y la base `productos_upc`.

### Reiniciar desde cero

```bash
docker compose down -v
```

## Variables de entorno

Consultar los archivos `.env.example` en la raíz, `backend/` y `frontend/` para los valores de referencia.

## Credenciales de prueba

| Usuario | Contraseña | Rol |
|---|---|---|
| admin@prueba.local | admin123 | admin |
| manager@prueba.local | manager123 | manager |

> **Nota:** Estas credenciales son exclusivamente para la evaluación de la prueba técnica.
