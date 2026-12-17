# Manual técnico — versión inicial

## Arquitectura

Navegador → Nginx/React → Fastify → PostgreSQL. Mailpit recibe correo SMTP local. Cada servicio se ejecuta en un contenedor separado; PostgreSQL usa un volumen persistente. El backend ejecuta migraciones antes de escuchar. API de salud: `/api/v1/health`.

## Ejecución

Consultar el README raíz. Node 24, Docker Compose v2. Copiar `.env.example` a `.env` y sustituir los valores por secretos aleatorios antes de iniciar. Ejecutar `docker compose up -d --build` y comprobar salud, frontend, bandeja local y migraciones. No compartir `.env`.

## Organización

Código en `Proyecto/backend` y `Proyecto/frontend`. La documentación se guarda en `Proyecto/documentacion`. Ver `00-contratos-integracion.md` y `04-analisis-tecnologico.md`.

## Despliegue

El primer entregable local y dockerizado. En el segundo se incorporarán servidor en la nube, HTTPS y CI/CD únicamente para push a main.

## Estado

Documento inicial de infraestructura. Pendientes diagramas, módulos funcionales, configuración de seguridad, pruebas y datos de despliegue.
