# FIXHUB

## FIXHUB — Inicio local

Proyecto de Análisis y Diseño de Sistemas 1, Escuela de Vacaciones Diciembre 2026.

Integrantes: Carlos Alejandro Rosales Medina (201901657), Rene Alejandro Yuman Barco (202307687), José Jorge García Chacón (201602828).

### Requisitos

Node.js 24 LTS, Git y Docker Compose v2. Desde la raíz, crear `.env` a partir de `.env.example` con una contraseña de base de datos y un secreto JWT hexadecimales aleatorios, propios y privados.

```bash
docker compose up -d --build
docker compose ps
```

- Aplicación: http://localhost:8080
- Salud API: http://localhost:8080/api/v1/health
- Correo de pruebas: http://localhost:8025

### Pruebas y compilación

```bash
(cd Proyecto/backend && npm ci && npm run build && npm test)
(cd Proyecto/frontend && npm ci && npm run build)
```

Detener: `docker compose down` (sin `-v`, para conservar la base de datos).

