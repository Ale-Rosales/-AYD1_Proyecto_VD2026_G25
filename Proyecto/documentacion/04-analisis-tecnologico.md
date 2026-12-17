# Análisis tecnológico inicial

| Capa | Elección | Alternativa | Justificación |
|---|---|---|---|
| Backend | Fastify 5 y TypeScript | Express, NestJS | Validación por esquemas, tipado y estructura modular ligera. |
| Frontend | React 19, Vite, TypeScript | Angular, Vue, Next.js | Componentes reutilizables, compilación estática y despliegue sencillo en Nginx. No requiere SSR para los paneles. |
| Datos | PostgreSQL 17, pg | MySQL, ORM | Integridad, transacciones y restricciones de exclusión para prevenir traslapes. SQL explícito facilita organizar la lógica. |
| Migraciones | node-pg-migrate | SQL manual no versionado | Historial de esquema reproducible y ordenado. |
| Estilos | CSS Modules y CSS nativo | Tailwind, Sass | Diseño propio, aislamiento de estilos y menos dependencias. Bootstrap prohibido. |
| Pruebas | Vitest y Playwright (Sprint 2) | Jest, Selenium, Cypress | Integración TS, pruebas rápidas y automatización de flujos multirrol en navegador. |
| Infraestructura | Docker Compose | Kubernetes | Misma configuración en distintas máquinas; menor complejidad para tres integrantes. |
| Correo | Mailpit local, correo transaccional real configurable | SMTP externo desde el inicio | Desarrollo reproducible sin enviar mensajes reales; el entorno final debe enviar correo real. |
| Nube | VM Linux con Compose (propuesta) | Render, Railway | Reutilización de los contenedores, control de persistencia y despliegue automatizado. Render es viable con servicios separados y PostgreSQL gestionado. No se contrata nube en Sprint 1. |
| Gestión | GitHub Projects | Trello, Jira | Vínculos entre tareas, PR y commits en el repositorio. |

No se afirma un rendimiento superior medido: se comprobará con pruebas y observación. La arquitectura es un monolito modular, no microservicios, para reducir costes operativos y dependencias. Esta versión es inicial; el manual técnico deberá incorporar las decisiones específicas, comparación de herramientas auxiliares, pruebas y resultados reales de los dos Sprints.
