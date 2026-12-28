# FIXHUB — Entregable final v2.0.0

**Análisis y Diseño de Sistemas 1 — Grupo G25**  
Escuela de Vacaciones, diciembre de 2026.

## Integrantes

| Carnet | Nombre |
|---|---|
| 201602828 | José Jorge García Chacón |
| 201901657 | Carlos Alejandro Rosales Medina |
| 202307687 | Rene Alejandro Yuman Barco |

## Descripción

FIXHUB es una plataforma de servicios técnicos y mantenimiento que permite a los clientes consultar el catálogo, gestionar su carrito, reservar servicios, realizar pagos simulados y dar seguimiento a sus órdenes. Los proveedores administran su oferta, agenda, cupones y reportes. El administrador controla el acceso, la aprobación de proveedores y la moderación de la plataforma.

El segundo sprint amplía las funciones del primero y reúne la aplicación bajo una arquitectura de frontend React, API Fastify y base de datos PostgreSQL, con Docker para reproducir el entorno de ejecución.

## Documentación

La [documentación del Sprint 1](../sprint1/README.md) conserva el desarrollo inicial. Los siguientes documentos describen el alcance final:

- [Requerimientos y trazabilidad](01-requisitos.md)
- [Historias de usuario](02-historias.md)
- [Casos de uso, arquitectura y diagramas](03-diagramas.md)
- [Manual de usuario: cliente y proveedor](04-manual-cliente.md)
- [Manual de usuario: administrador](05-manual-admin.md)
- [Manual técnico](06-manual-tecnico.md)
- [Infraestructura, despliegue y CI/CD](07-nube.md)
- [Prototipos y evaluación heurística](08-ui-ux.md)
- [Pruebas y evidencia](09-verificacion.md)

## Gestión del proyecto

- [Documentación Scrum](../scrum/README.md)
- [Sprint Planning 2](../scrum/planning-2.md)
- [Seguimiento 4](../scrum/daily-4.md)
- [Seguimiento 5](../scrum/daily-5.md)
- [Seguimiento 6](../scrum/daily-6.md)
- Retrospectivas individuales: [José](../scrum/retrospective-2-201602828.md), [Carlos](../scrum/retrospective-2-201901657.md) y [Rene](../scrum/retrospective-2-202307687.md).
- [Calificación del equipo](../scrum/calificacion-equipo.md)
- [Notas de versión 2.0.0](release-2.0.0.md)

**Tablero Kanban y Product Backlog:** https://github.com/users/Ale-Rosales/projects/1.

## Acceso

| Componente | Dirección local |
|---|---|
| Aplicación | http://localhost:8080 |
| Estado del backend | http://localhost:3000/api/v1/health |
| Bandeja de correo de pruebas | http://localhost:8025 |

Para el entorno público, la referencia de configuración y acceso es el [documento de infraestructura](07-nube.md).
