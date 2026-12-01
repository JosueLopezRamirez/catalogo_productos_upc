# Prompt — Fase 0: Preparación y bootstrap del monorepo

**Modelo**: Claude Sonnet 5.5
**Resultado**: Aceptado con modificaciones (limpieza de @nestjs/observe y archivos de scaffold)

## Instrucciones delegadas

- Inicializar Git
- Crear backend/ con NestJS + TypeScript (puerto 3001)
- Crear frontend/ con Next.js + TypeScript (App Router)
- Configurar .gitignore raíz
- Crear carpeta ia/ con estructura
- Actualizar README.md con instrucciones del monorepo
- Verificar que ambos proyectos arrancan
- Verificar PostgreSQL con Podman

## Modificaciones aplicadas

- Removido `@nestjs/observe` del app.module.ts y main.ts (telemetría innecesaria)
- Removidos `.agents/`, `.claude/`, `AGENTS.md`, `CLAUDE.md` del scaffold NestJS
- Eliminado `frontend/AGENTS.md` (regenerado automáticamente por Next.js)
