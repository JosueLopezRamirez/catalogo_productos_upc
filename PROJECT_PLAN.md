# PROJECT PLAN — Catálogo de Productos UPC

## 1. Objetivo

Construir una aplicación full-stack para importar el catálogo desde `data/productos.csv` a PostgreSQL, exponer una API REST con NestJS y ofrecer una interfaz en Next.js para consultar y administrar productos mediante autenticación JWT y permisos por rol.

El plan prioriza completar las historias obligatorias **HU-01, HU-02, HU-03 y HU-04** antes de considerar los extras. El trabajo se realizará de forma incremental: cada fase funcional debe terminar con un commit independiente usando **Conventional Commits**.

## 2. Stack tecnológico

### Tecnologías obligatorias de la prueba

| Área | Tecnología | Uso |
|---|---|---|
| Runtime | Node.js 20 LTS o 22 LTS | Entorno de ejecución |
| Lenguaje | TypeScript | Backend y frontend |
| Backend | NestJS | API REST y lógica de negocio |
| Frontend | React + Next.js | Aplicación web |
| Base de datos | PostgreSQL | Persistencia del catálogo y usuarios |
| Infraestructura local | Docker Compose entregado | Levantar PostgreSQL |
| Control de versiones | Git | Historial incremental y entrega pública |

### Decisiones de implementación

| Área | Decisión |
|---|---|
| ORM | TypeORM |
| Arquitectura | Monorepo con `frontend/` y `backend/` |
| Organización de features | Vertical slicing en frontend y backend |
| Backend | Módulos NestJS por feature; responsabilidad única por clase/proveedor |
| Frontend | Organización por feature dentro de `src/features/` |
| Código compartido | Módulos `shared/` para tipos, componentes, utilidades y contratos reutilizables |
| Autenticación | JWT HS256 según el contrato de la prueba |
| Base de datos | Migraciones TypeORM y restricciones relacionales |
| Documentación de IA | Carpeta raíz `ia/` con prompts, planes y decisiones |

No se incorpora una librería de UI, manejo de estado o validación adicional como requisito inicial. Se elegirán solo si aportan valor y no retrasan las historias obligatorias. Se recomienda mantener las dependencias al mínimo.

## 3. Estructura objetivo del monorepo

```text
/
├── backend/
│   ├── src/
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   │   ├── controllers/
│   │   │   │   ├── services/
│   │   │   │   ├── guards/
│   │   │   │   ├── strategies/       # Si aplica
│   │   │   │   ├── dto/
│   │   │   │   └── auth.module.ts
│   │   │   ├── products/
│   │   │   │   ├── controllers/
│   │   │   │   ├── services/
│   │   │   │   ├── repositories/     # Acceso a datos / TypeORM
│   │   │   │   ├── dto/
│   │   │   │   └── products.module.ts
│   │   │   ├── categories/
│   │   │   ├── subcategories/
│   │   │   └── catalog-import/
│   │   ├── shared/
│   │   │   ├── database/
│   │   │   ├── decorators/
│   │   │   ├── filters/
│   │   │   ├── guards/
│   │   │   ├── interceptors/
│   │   │   └── utils/
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── test/
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/
│   │   │   │   └── login/
│   │   │   └── (dashboard)/
│   │   │       ├── products/
│   │   │       └── layout.tsx
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   │   ├── components/
│   │   │   │   ├── services/
│   │   │   │   ├── hooks/
│   │   │   │   └── types/
│   │   │   └── products/
│   │   │       ├── components/
│   │   │       ├── services/
│   │   │       ├── hooks/
│   │   │       ├── schemas/
│   │   │       └── types/
│   │   └── shared/
│   │       ├── components/
│   │       ├── types/
│   │       ├── lib/
│   │       ├── hooks/
│   │       └── constants/
│   ├── public/
│   ├── .env.example
│   └── package.json
│
├── data/
│   └── productos.csv
├── ia/
│   ├── README.md
│   ├── prompts/
│   └── planes/
├── docker-compose.yml
├── .env.example
├── .gitignore
├── README.md
└── PROJECT_PLAN.md
```

La estructura es una guía inicial, no una obligación de crear carpetas vacías. Cada feature debe contener lo que realmente necesita. `app/` en Next.js se mantiene delgado: define rutas, layouts y composición de páginas; la lógica y los componentes propios de cada funcionalidad viven en `features/`.

La carpeta solicitada para documentar IA se llamará `ia/` en minúsculas porque así lo exige el documento de la prueba técnica.

## 4. Principios de arquitectura

### 4.1 Vertical slicing

Se organizará el código por capacidades del negocio, no por capas globales que mezclen todas las funcionalidades.

- Backend: `auth`, `products`, `categories`, `subcategories` y `catalog-import` serán features independientes.
- Frontend: `auth` y `products` serán features independientes; las rutas de Next.js consumirán y compondrán esos módulos.
- Cada feature será propietaria de sus componentes, DTOs/tipos, servicios y lógica específica.
- `shared/` contendrá únicamente elementos genuinamente reutilizables. No se usará como depósito de lógica de negocio específica.

### 4.2 SOLID: énfasis en Single Responsibility (SRP)

Cada clase o proveedor del backend debe tener una sola razón para cambiar.

Responsabilidades propuestas:

- Controller: recibir la petición, delegar y construir la respuesta HTTP; no contiene reglas de negocio ni consultas SQL.
- Service / Use case: ejecutar un caso de uso y coordinar las reglas del negocio.
- Repository: encapsular las operaciones de persistencia con TypeORM.
- DTO: definir y validar la forma de entrada/salida; no ejecutar lógica de negocio.
- Guard: validar autenticación o autorización; no implementar operaciones de productos.
- Entity: representar el modelo persistido y sus relaciones; evitar convertirla en un servicio.
- CSV importer: leer/interpretar el archivo y coordinar la importación; separar el parseo de la persistencia si la complejidad lo justifica.

Evitar servicios “todoterreno”. Por ejemplo, `ProductsService` no debe encargarse de validar JWT, parsear CSV, enviar respuestas HTTP ni administrar la conexión a PostgreSQL.

### 4.3 Shared

- Backend `shared/`: configuración transversal de base de datos, filtros de excepciones, utilidades y elementos de infraestructura reutilizables.
- Frontend `shared/`: componentes visuales genéricos, tipos comunes, cliente HTTP, constantes y utilidades.
- Los tipos de una feature permanecerán dentro de esa feature mientras no sean compartidos realmente.

### 4.4 Persistencia y relaciones

Modelo relacional mínimo:

- `categories`: una categoría tiene muchas subcategorías.
- `subcategories`: pertenece a una categoría y tiene muchos productos.
- `products`: pertenece a una subcategoría; `upcCode` es único.
- `users`: usuarios iniciales `admin@prueba.local` y `manager@prueba.local`, con sus roles.

Crear migraciones TypeORM reproducibles, claves foráneas, índices y restricciones únicas. La importación debe ser idempotente: ejecutarla más de una vez no debe duplicar registros.

**Nota sobre UPC:** el PDF solicita guardar el UPC de 12 dígitos como campo numérico. Hay que verificar los datos reales por si existen códigos con cero inicial. Si los hay, la implementación debe preservar la representación de 12 dígitos al devolverla a la API/UI (por ejemplo, normalizando con padding), sin perder la unicidad del valor almacenado.

## 5. Fases de implementación y commits

Cada fase termina con revisión local, comprobación de sus criterios y un commit. No acumular todo el trabajo en un único commit.

### Fase 0 — Preparación y bootstrap del monorepo

**Objetivo:** preparar la estructura, herramientas y documentación inicial.

Tareas:
- Revisar los archivos entregados: PDF, `data/productos.csv`, `docker-compose.yml` y `.env.example`.
- Crear la estructura raíz del monorepo.
- Inicializar `backend/` con NestJS y `frontend/` con Next.js + TypeScript.
- Configurar scripts básicos de desarrollo y `.gitignore`.
- Mantener el `docker-compose.yml` entregado para PostgreSQL.
- Crear `README.md` raíz con instrucciones iniciales y `ia/README.md`.
- Crear las carpetas `ia/prompts/` y `ia/planes/`.

Criterios de aceptación:
- Ambos proyectos arrancan de forma independiente.
- PostgreSQL inicia con Docker Compose y queda healthy.
- La estructura del repositorio refleja el monorepo acordado.

Commit:
```text
chore(monorepo): initialize frontend and backend workspace
```

### Fase 1 — Modelo de datos y persistencia

**Objetivo:** establecer el modelo relacional y la configuración TypeORM.

Tareas:
- Configurar TypeORM y variables de entorno en NestJS.
- Crear entidades `Category`, `Subcategory`, `Product` y `User`.
- Definir relaciones Category 1:N Subcategory y Subcategory 1:N Product.
- Definir restricciones: UPC único, campos requeridos y claves foráneas.
- Crear y ejecutar migraciones.
- Definir el tratamiento de fechas UTC ISO 8601.
- Crear repositorios o encapsular el acceso TypeORM donde corresponda.

Criterios de aceptación:
- La base de datos se puede crear desde cero usando migraciones.
- Las relaciones y restricciones se aplican en PostgreSQL.
- La aplicación puede conectarse a PostgreSQL usando configuración externa.

Commit:
```text
feat(database): add catalog entities and TypeORM migrations
```

### Fase 2 — Importación inicial CSV y usuarios semilla (HU-01)

**Objetivo:** cargar todo el catálogo y crear los usuarios de prueba.

Tareas:
- Inspeccionar encabezados, volumen, duplicados y formatos de `data/productos.csv`.
- Implementar el feature `catalog-import`.
- Leer todas las filas del CSV y crear categorías y subcategorías necesarias.
- Importar productos respetando las relaciones.
- Hacer la importación idempotente mediante claves naturales/upserts y restricciones de base de datos.
- Crear los usuarios `admin@prueba.local` y `manager@prueba.local` con los roles requeridos.
- Exponer un comando documentado para ejecutar la carga. Se prefiere un comando CLI/script; el endpoint público `POST /load` es opcional.
- Mostrar un resumen de cantidades importadas: categorías, subcategorías y productos.

Criterios de aceptación:
- Se procesan todas las filas del CSV.
- No se duplican categorías, subcategorías ni productos al ejecutar nuevamente.
- Los dos usuarios de prueba quedan creados.
- El proceso informa cantidades y errores de importación de forma clara.

Commit:
```text
feat(catalog-import): import products CSV and seed demo users
```

### Fase 3 — Autenticación JWT (HU-03)

**Objetivo:** implementar el login, validación del token y sesión en el frontend.

Backend:
- Implementar `GET /auth/login?username=...&password=...`.
- Firmar JWT con HS256 usando el secreto recibido en `X-Jwt-Secret`.
- Incluir el rol del usuario en el payload.
- Implementar guard de autenticación para endpoints protegidos.
- Responder 401 ante credenciales inválidas, token ausente o token inválido.
- Configurar CORS para aceptar peticiones desde el frontend y cumplir el requisito de cualquier origen.

Frontend:
- Crear pantalla de login.
- Enviar `X-Jwt-Secret` también en el login.
- Guardar `accessToken` en `localStorage`.
- Implementar cierre de sesión y recuperación de sesión después de recargar.
- Centralizar la construcción de requests para incluir los headers requeridos.

Criterios de aceptación:
- El usuario admin y el manager pueden iniciar sesión.
- Las credenciales incorrectas producen 401 con mensaje claro.
- Los endpoints protegidos rechazan peticiones sin token válido.
- La sesión persiste al recargar y se elimina al cerrar sesión.

Commit:
```text
feat(auth): implement HS256 login and frontend session
```

### Fase 4 — API de catálogo y autorización por rol (HU-02 / HU-04)

**Objetivo:** completar los endpoints de productos y las consultas de categorías.

Backend:
- Implementar `GET /products` con la información necesaria para el listado.
- Implementar `GET /products/:id`.
- Implementar `POST /products`.
- Implementar `PUT /products/:id` (o PATCH si se decide y se documenta).
- Implementar `GET /products/:id/delete` porque es la ruta/método indicado por la especificación.
- Implementar `GET /categories`.
- Implementar `GET /categories/:categoryCode/subcategories`.
- Validar `upcCode`, `categoryCode` y `subCategoryCode` como obligatorios.
- Validar unicidad del UPC y pertenencia de la subcategoría a la categoría seleccionada.
- Responder 404 cuando el producto no existe, 400 ante datos inválidos, 401 sin autenticación y 403 cuando el rol no tiene permiso.
- Aplicar permisos en la API: `admin` puede CRUD; `manager` solo GET.
- En operaciones POST/PUT/DELETE, leer el token desde el campo `token` del body, como exige la prueba.
- Mantener SRP: controllers delgados, casos de uso/servicios enfocados y repositorios responsables de persistencia.
- Asegurar que las fechas de API se reciban/devuelvan en UTC ISO 8601.

Criterios de aceptación:
- Los endpoints mínimos de la prueba funcionan.
- Admin puede consultar, crear, editar y eliminar.
- Manager puede consultar, pero recibe 403 al intentar mutar datos directamente contra la API.
- Se respetan validaciones, relaciones y códigos HTTP.

Commit:
```text
feat(products): implement catalog API and role-based authorization
```

### Fase 5 — Frontend: catálogo, detalle y CRUD de productos (HU-02 / HU-04)

**Objetivo:** entregar las pantallas necesarias para operar el catálogo.

Tareas:
- Crear layout protegido para usuarios autenticados.
- Implementar listado con descripción, UPC, categoría, subcategoría, fecha de alta y modificación.
- Implementar detalle del producto.
- Implementar formulario reutilizable para crear y editar.
- Cargar categorías y subcategorías desde la API.
- Validar en el frontend los campos obligatorios.
- Obtener el listado completo de productos y revisar si el UPC ya existe antes de enviar el formulario, según el criterio de aceptación de la prueba.
- Enviar `DateAdded`, `AddedBy`, `UpdatedDate` y `ModifiedBy` desde el formulario, según lo requerido.
- Implementar confirmación antes de eliminar.
- Actualizar el listado después de crear, editar o eliminar.
- Ocultar acciones de crear, editar y eliminar para el rol `manager`.
- Mostrar mensajes de validación y errores de API, incluyendo el detalle técnico solicitado para errores inesperados.

Criterios de aceptación:
- Admin puede listar, ver detalle, crear, editar y eliminar productos.
- Manager puede listar y consultar detalle sin ver acciones de modificación.
- Los formularios respetan las reglas de negocio y muestran errores entendibles.
- El listado refleja las operaciones realizadas.

Commit:
```text
feat(frontend): build product catalog and admin CRUD screens
```

### Fase 6 — Integración, validación y estabilización obligatoria

**Objetivo:** comprobar el flujo completo de extremo a extremo y corregir defectos antes de añadir extras.

Tareas:
- Levantar PostgreSQL, backend y frontend desde un entorno limpio.
- Ejecutar migraciones e importación inicial.
- Probar login con ambos usuarios.
- Verificar todos los endpoints y códigos HTTP.
- Probar CRUD como admin y consultas como manager.
- Probar validaciones de campos, UPC duplicado y relación categoría-subcategoría.
- Revisar formato UTC ISO 8601 y presentación de fechas.
- Revisar CORS, variables de entorno, errores y consola del navegador.
- Verificar que el README permita reproducir el entorno desde cero.

Criterios de aceptación:
- HU-01 a HU-04 pasan sus criterios obligatorios.
- No hay errores bloqueantes en los flujos principales.
- El proyecto puede levantarse siguiendo únicamente el README.

Commit:
```text
test(integration): verify required catalog and authentication flows
```

### Fase 7 — Extras (solo después de completar HU-01 a HU-04)

**Objetivo:** implementar mejoras que sumen puntos sin poner en riesgo la entrega obligatoria.

Orden sugerido:
1. HU-E1: pruebas automatizadas con Jest para campos obligatorios, UPC único, login y permisos por rol.
2. HU-E2: endpoint `/health` que verifique API y conexión a PostgreSQL; integrarlo como healthcheck si el tiempo lo permite.
3. HU-E3: selección dependiente; al cambiar categoría, recargar subcategorías y limpiar la selección anterior.

Criterios de aceptación:
- Cada extra implementado cumple sus criterios específicos.
- Los extras no rompen los flujos obligatorios.

Commits (uno por extra realmente implementado):
```text
test(backend): cover product validation authentication and role permissions
feat(health): add API and database health endpoint
feat(frontend): filter subcategories by selected category
```

### Fase 8 — Documentación final, auditoría de IA y entrega

**Objetivo:** dejar el repositorio público, reproducible y listo para la defensa técnica.

Tareas:
- Completar el `README.md` raíz con:
  - Requisitos previos.
  - Pasos para levantar PostgreSQL, backend y frontend.
  - Variables de entorno necesarias.
  - Comando de migraciones y carga inicial.
  - Credenciales de prueba y ejemplo de login.
  - Supuestos y decisiones técnicas.
- Completar `ia/README.md` con herramientas utilizadas y cómo se usaron.
- Guardar prompts relevantes en `ia/prompts/`.
- Guardar planes y decisiones en `ia/planes/`.
- Documentar qué resultados de IA se aceptaron, modificaron o descartaron y por qué.
- Revisar `.gitignore` y archivos de entorno.
- Confirmar que el repositorio público no contiene secretos reales.
- Revisar el historial de commits y enviar el enlace antes de la hora límite.

Commit:
```text
docs(project): finalize setup instructions and AI usage documentation
```

## 6. Contrato funcional que debe quedar cubierto

### Historias obligatorias

| Historia | Alcance que debe estar implementado |
|---|---|
| HU-01 | Modelo Category → Subcategory → Product, importación completa e idempotente del CSV, resumen de importación y usuarios semilla |
| HU-02 | Listado, detalle, creación, edición y eliminación de productos; validaciones y consultas de categorías/subcategorías |
| HU-03 | Login JWT HS256, persistencia de sesión en localStorage, logout y protección de endpoints |
| HU-04 | Manager puede consultar listado/detalle, no ve acciones de mutación y la API responde 403 si intenta mutar |

### Endpoints mínimos

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/auth/login?username=...&password=...` | Público; requiere `X-Jwt-Secret` |
| GET | `/products` | admin, manager |
| GET | `/products/:id` | admin, manager |
| POST | `/products` | admin |
| PUT | `/products/:id` | admin |
| GET | `/products/:id/delete` | admin |
| GET | `/categories` | admin, manager |
| GET | `/categories/:categoryCode/subcategories` | admin, manager |
| POST | `/load` | Público, solo si se implementa como endpoint |

Todas las peticiones incluyen `X-Jwt-Secret`. En GET el token viaja en `Authorization: Bearer`; en operaciones de escritura/eliminación viaja en el body como `token`.

## 7. Variables de entorno y configuración

Mantener variables separadas para backend y frontend, con archivos `.env.example` que documenten los nombres esperados.

Backend, como mínimo:
- `DATABASE_URL` o variables equivalentes de conexión PostgreSQL.
- `JWT_SECRET`/configuración necesaria para la firma según el contrato de la prueba.
- `PORT`.

Frontend, como mínimo:
- URL base de la API.
- `NEXT_PUBLIC_JWT_SECRET` si se sigue literalmente el mecanismo descrito en el documento.

**Advertencia de seguridad y fidelidad al enunciado:** el PDF pide que el frontend envíe el secreto JWT en `X-Jwt-Secret`, que el token no expire, que se almacene en `localStorage`, que el login use GET con la contraseña en la URL y que el token de mutaciones vaya en el body. Son requisitos explícitos de esta prueba y deben respetarse para compatibilidad/evaluación, pero no son patrones recomendables para producción. Un secreto `NEXT_PUBLIC_*` queda expuesto al navegador; las credenciales en una URL pueden aparecer en logs; un JWT sin expiración y guardado en `localStorage` aumenta el impacto de una filtración. Usar exclusivamente credenciales y secretos de demostración, no reutilizar secretos reales y dejar estas decisiones registradas en la sección de supuestos. El PDF también solicita incluir `.env` para facilitar la evaluación; no publicar secretos reales. Preparar valores locales/de demostración y revisar el contenido antes de hacer público el repositorio.

## 8. Reglas de calidad y Definition of Done por feature

Antes de cerrar cada feature:

- [ ] El feature está implementado dentro de su slice y no mezcla responsabilidades ajenas.
- [ ] Controllers/componentes de ruta delegan la lógica que corresponde a servicios o componentes de feature.
- [ ] Cada clase/proveedor backend tiene una responsabilidad clara (SRP).
- [ ] DTOs y validaciones de entrada están definidos.
- [ ] Se manejan errores esperados con códigos HTTP correctos.
- [ ] Se respetan las relaciones y restricciones de PostgreSQL.
- [ ] No se duplican tipos/componentes sin una razón; lo reutilizable real vive en `shared/`.
- [ ] Se probó manualmente el flujo afectado.
- [ ] El commit describe el cambio y usa Conventional Commits.

## 9. Estrategia de commits

Formato:

```text
<type>(<scope>): <imperative description>
```

Tipos recomendados:
- `feat`: nueva funcionalidad.
- `fix`: corrección de defecto.
- `refactor`: reorganización sin cambiar comportamiento.
- `test`: pruebas.
- `docs`: documentación.
- `chore`: configuración, tooling o mantenimiento.

Reglas:
- Un commit por fase completada, además de commits pequeños de `fix` cuando sean necesarios.
- No mezclar cambios no relacionados.
- No crear commits vacíos ni declarar terminada una fase si sus criterios no se cumplen.
- Revisar `git status` y el diff antes de cada commit.
- No hacer commits después de la hora límite de entrega indicada en el PDF.

## 10. Priorización y riesgos

**Prioridad absoluta:** HU-01 → HU-03 → HU-04/HU-02 integradas → validación end-to-end → README/IA. HU-02 y HU-04 comparten endpoints y pantallas; deben probarse como un mismo flujo de autorización.

Riesgos a vigilar:
- CSV con datos inconsistentes, UPC duplicados o ceros iniciales.
- Importación incompleta o no idempotente.
- Subcategorías asociadas a una categoría incorrecta.
- Permisos aplicados solo en el frontend y no en la API.
- Divergencia en el transporte del token entre GET y mutaciones.
- Formato/zonas horarias de fechas.
- Tiempo consumido por extras antes de terminar los requisitos obligatorios.
- Exposición accidental de secretos en un repositorio público.

## 11. Preparación para la defensa técnica

La prueba contempla una defensa de 30–45 minutos y un cambio en vivo. Preparar una explicación breve de:

1. Estructura del monorepo y decisiones de vertical slicing.
2. Responsabilidad de controllers, services/use cases y repositories (SRP).
3. Modelo relacional y restricciones de integridad.
4. Estrategia de importación idempotente.
5. Flujo de autenticación y autorización por rol.
6. Validaciones frontend/backend y manejo de errores.
7. Uso de IA: prompts, resultados aceptados, cambios realizados y decisiones descartadas.

Practicar un cambio pequeño en vivo, por ejemplo añadir una validación de producto o un campo al listado, siguiendo el slice correspondiente y creando el commit apropiado.

---

## 12. Referencia al documento fuente

Este plan se basa en `PruebaTecnica_Productos_UPC.pdf`, versión 1.0 (26 de noviembre de 2026). Los requisitos funcionales, stack, endpoints, entregables, carpeta `ia/`, commits y criterios de evaluación se toman del documento. Las decisiones de TypeORM, monorepo, vertical slicing, organización `shared/` y énfasis en SRP corresponden a las decisiones de arquitectura solicitadas para este proyecto.

Páginas de referencia:
- Páginas 2–3: stack, datos de entrada y modelo de datos.
- Página 4: alcance, reglas de negocio y autenticación.
- Páginas 5–8: HU-01 a HU-04 y extras.
- Página 9: endpoints esperados y entregable del repositorio público.
- Página 10: historial de commits, carpeta `ia/`, README y evaluación.
- Página 11: defensa técnica.
