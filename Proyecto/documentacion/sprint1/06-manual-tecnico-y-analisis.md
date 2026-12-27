# Manual técnico y decisiones tecnológicas — S1

Leer también 00-contratos-integracion.md, 04-analisis-tecnologico.md, 11-manual-tecnico.md y documentos de autor que ya estén versionados. Esta sección consolida los módulos nuevos.

- Node.js 24, Fastify 5, TypeScript, PostgreSQL 17/pg, node-pg-migrate, React 19, Vite y CSS propio, Nginx y Mailpit.
- Componentes separados bajo Proyecto/backend/src/modules y Proyecto/frontend/src/features; rutas API prefijo /api/v1; sesiones mediante cookie y guard por rol, consultas SQL parametrizadas.
- Clonar, configurar .env desde .env.example con secretos propios (no versionar), npm ci en backend y frontend, docker compose up -d --build desde raíz. Verificar docker compose ps, http://localhost:8080 y /api/v1/health; Mailpit localhost:8025. La migración se ejecuta al arrancar backend.
- Migraciones base 1797300000000, auth 0100, catálogo 0200, operaciones proveedor 0400 y cupones 0500. Nunca renombrar una migración aplicada; usar nuevas para cambios.
- Datos de reportes: orders, client_profiles, commissions, incidents. Exclusión de CANCELLED y reversed_at no nulo; importes en centavos, redondeo de comisión de 15% y resto a proveedor; PDF clientes contiene órdenes completadas. Filtros inclusivos por fecha local; paginación SQL; exportación máxima 5000 filas por PDF y rango configurable.
- Cupones: único global normalizado a mayúscula, porcentaje entero 1–100, fecha inclusive en America/Guatemala, estado calculado; proveedor sólo gestiona propios. El canje futuro revalidará vigencia, propiedad, stock y pago dentro de transacción.
- PDF: dos reportes de sólo lectura, generador PDF 1.4 A4 básico con fuente estándar WinAnsi, paginación, encabezado y pie, sin HTML ni navegador headless. Texto fuera de Latin-1 se sustituye por ?, límite explícito. Adecuado a reportes textuales S1 en español; para gráficas/Unicode completos evaluar PDFKit/otra librería en S2 (no afirmar que fue instalada).

| API nueva (requiere cookie y rol PROVIDER) | Acción |
|---|---|
| GET /api/v1/provider/coupons | Listar cupones propios |
| POST /api/v1/provider/coupons | Crear código, discountPercent, startsOn, endsOn |
| PATCH /api/v1/provider/coupons/:id/status | enabled: true/false |
| GET /api/v1/provider/reports/earnings | Ganancias, total y comisión |
| GET /api/v1/provider/reports/clients | Historial de órdenes completadas |
| GET /api/v1/provider/reports/incidents | Incidentes propios |
| GET /api/v1/provider/reports/earnings.pdf | Descargar PDF ganancias |
| GET /api/v1/provider/reports/clients.pdf | Descargar PDF clientes |

Filtros opcionales from/to AAAA-MM-DD, page/limit (20 por defecto; máximo 100 en JSON). POST/PATCH exigen Origin configurado por el guard. No ampliar permisos ni desactivar la seguridad para probar.

| Categoría | Elegido | Alternativas | Justificación y limitación |
|---|---|---|---|
| Backend | Fastify + TS | Express, NestJS | Modular, tipado, validación y bajo overhead; menos ceremonias que Nest para equipo de tres; comparar rendimiento con mediciones antes de afirmar superioridad |
| Frontend | React + Vite | Angular, Vue, Next.js | SPA de paneles desplegable como archivos estáticos; Vite build y TS; no necesitamos SSR en S1 |
| BD | PostgreSQL | MySQL, SQLite | Transacciones, constraints, btree_gist y exclusión de intervalos; operación requiere persistencia y migraciones |
| Estilos | CSS Modules/nativo | Tailwind, Sass | Diseño propio, aislamiento, sin runtime extra; cuidar consistencia manual |
| Pruebas | Vitest; Playwright propuesto S2 | Jest; Selenium/Cypress | TypeScript y Vite, ejecución local reproducible; E2E se verifica en navegador real S2 |
| Contenedores | Docker Compose | Kubernetes | Cuatro servicios reproducibles, menor complejidad; gestionar datos y secretos |
| Correo | SMTP/Mailpit | Proveedor correo externo | Pruebas locales sin envío real; producción necesitará SMTP real |
| PDF S1 | Generador básico Node Buffer | PDFKit, navegador headless | Sin dependencias ni Chromium; texto/paginación simple; limitada tipografía/Unicode/representación de gráficos |
| Nube (S2) | VM Linux + Compose propuesta | Render, Railway | VM permite mantener Compose completo; requiere mantenimiento, TLS, backups. Render/Railway pueden alojar servicios separados y BD gestionada, evaluar coste y persistencia vigentes antes de decidir. No se despliega hoy |
| Gestión | GitHub Projects | Jira, Trello | Issues, HU/sub-issues, PR y commits en mismo entorno; definir y mantener estado real |
