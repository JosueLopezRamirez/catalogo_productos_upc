# Prompt — Fase 3: Autenticación JWT (HU-03)

**Modelo**: Claude Sonnet 5.5
**Resultado**: Aceptado sin modificaciones de lógica

## Instrucciones delegadas

- Implementar `GET /auth/login?username=&password=` con `X-Jwt-Secret`
- JWT HS256 firmado con secreto del header (no de variable de entorno)
- Payload `{ sub, email, role }`, sin expiración
- JwtStrategy con `secretOrKeyProvider`
- JwtAuthGuard con extracción de token del body para POST/PUT/DELETE
- JwtSecretGuard para rechazar peticiones sin header
- CORS `origin: true` + `credentials: true`
- Frontend: AuthProvider, useAuth, login form, localStorage

## Particularidades del flujo (requisitos de la prueba)

- Password viaja en URL como query param (no recomendado para producción)
- Token en body para mutaciones (no estándar REST)
- JWT sin expiración (documentado como riesgo)
- `NEXT_PUBLIC_JWT_SECRET` expuesto al navegador
