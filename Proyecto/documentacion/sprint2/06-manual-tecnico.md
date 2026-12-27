# Manual técnico y análisis final

## Estructura y tecnologías

- Backend Node.js 24 + TypeScript, Fastify, REST versionada /api/v1; monolito modular por dominio, validación y autorización en servidor.
- PostgreSQL 17 + pg; node-pg-migrate, centavos enteros, FKs e índices, Exclusion Constraint GiST en citas, transacciones.
- React + TypeScript + Vite + React Router; CSS personalizado; Nginx sirve dist y proxy mismo origen. Sin Bootstrap ni plantilla.
- Mailpit local; Gmail API HTTPS en nube. Contraseñas bcryptjs; sesión firmada JWT HttpOnly, token HMAC y 2FA.
- Vitest (unitarias), Playwright (E2E con Chromium), Docker Compose, Actions; PDF vectorial de aplicación, sin dependencia de navegador en backend.

| Capa | Elegida y ventaja | Alternativas y razón de no adoptar |
|---|---|---|
| Backend | Fastify/TypeScript: modelo asíncrono I/O y contratos tipados; comparte lenguaje con UI; compilación y modularización. | Express: más trabajo manual de integración/validación; NestJS: módulos y DI robustos pero mayor ceremonia para equipo pequeño. Go: binario eficiente, segunda tecnología y mayor curva. No se afirma superioridad cuantitativa sin benchmark. |
| Frontend | React/Vite: composiciones por rol, estado local, SPA y bundles compilados; CSS propio. | Angular: marco completo, curva/estructura mayor; Vue: alternativa válida, equipo ya utiliza React. |
| BD | PostgreSQL: rangos temporales + exclusión de citas, transacciones y extensiones. | MySQL: viable con bloqueos y lógica adicional para solapamiento; SQLite: menos adecuada para concurrencia multiusuario y persistencia en nube efímera. |
| Pruebas | Vitest: TypeScript/Vite y ejecución rápida; Playwright: navegador, locators semánticos, trazas, aislamiento. | Jest: ecosistema maduro, configuración ESM/TS adicional; Selenium: flexible, driver/esperas más laboriosos; Cypress: válido, Playwright simplifica múltiples contextos. |
| PDF | Constructor propio de páginas, texto y rectángulos vectoriales; sin Chromium en producción. | Puppeteer/HTML: más fidelidad, requiere runtime navegador, memoria y arranque. |
| Nube | Render: Docker con TLS automático, PostgreSQL gestionado, API de despliegue. | Railway: oferta y créditos gratuitos sujetos a política; VM AWS/GCP: requiere configuración de red, certificados, volumen, mantenimiento y controlar costos. |
| Gestión | GitHub Projects, issues y PR integrados; GitFlow simplifica release. | Trello o Jira: funcionales, pero enlaces y permisos adicionales; decisión basada en trazabilidad en repo. |

## Instalación local

Desde clon limpio: copiar .env.example a .env solo si no existe, generar DB_PASSWORD hexadecimal y JWT_SECRET de al menos 32 caracteres propios; conservar secretos fuera de Git. Node 24, Docker Compose v2 y Git. Ejecutar `docker compose up -d --build --wait`. Frontend http://localhost:8080, API http://localhost:3000/api/v1/health y Mailpit http://localhost:8025. Migraciones al arrancar backend; no ejecutar down -v en entorno de trabajo. Para crear administrador inicial local usar `docker compose exec -e INIT_ADMIN_EMAIL=... -e INIT_ADMIN_NAME=... -e INIT_ADMIN_PASSWORD=... backend node dist/modules/admin/seed-admin.js` con contraseña propia y correo de prueba (no guardar comando con contraseña real en evidencias).

## Contratos del Sprint 2

| Método y ruta bajo /api/v1 | Rol | Función |
|---|---|---|
| GET /client/catalog | CLIENT | filtros, paginación, top |
| GET /client/catalog/:id/photo | CLIENT | foto de artículo disponible |
| GET /client/cart?coupon= | CLIENT | líneas, propuesta, saldos |
| PUT, DELETE /client/cart/:id | CLIENT | cantidad/fecha, eliminar |
| POST /client/checkout | CLIENT | method, card si tarjeta, checkoutKey, expectedTotal, coupon |
| GET /client/orders | CLIENT | historial paginado |
| POST /client/orders/:id/cancel, /review | CLIENT | motivo o rating y comment |
| GET, PATCH /client/profile | CLIENT | correo solo lectura |
| GET /client/incidents/orders | CLIENT | órdenes para reportar |
| GET, POST /client/incidents | CLIENT | consulta, multipart orderId/description/photo |
| GET /client/incidents/:id/evidence/:file | CLIENT | imagen propia |
| GET /admin/sanctions/users; POST /admin/sanctions/users/:id | ADMIN | usuarios y sanción |
| GET /admin/incidents; PATCH /admin/incidents/:id | ADMIN | moderación |
| GET /admin/incidents/:id/evidence/:file | ADMIN | evidencia autorizada |
| GET /admin/catalog; GET /admin/catalog/:id/photo | ADMIN | inspección |
| GET /admin/reports/{users,revenue,demand,orders,incidents}[.pdf] | ADMIN | informe JSON/PDF |
| POST /provider/orders/:id/cancel | PROVIDER | cancelación con reembolso y notificación |

Migración 1797300000600: cart_items, payment_accounts, payments, coupon_redemptions, datos históricos order_items, descuento y llave de checkout en orders, incident_evidence, user_sanctions y campos de restricción. El bloqueo sobre client_profiles serializa compras del mismo cliente; catálogo/stock, cupón y saldo se vuelven a validar en la transacción; GiST evita carreras de dos clientes para el mismo proveedor. Una llave de checkout repetida devuelve las órdenes existentes. Reembolso bloquea orden y pago y registra refunded_at para evitar doble cobro/reembolso. Token de tarjeta y datos estándar no se guardan; no es servicio financiero real. El rol y propiedad se verifican en servidor, no solo con navegación. Cookies y secretos locales y nube diferentes.

## Calidad y límites

Ejecutar npm ci en backend/frontend y npm run build en ambos; npm test en backend. E2E en entorno aislado (ver 09-verificacion). Revisar npm audit --omit=dev y dependencias sin forzar upgrades incompatibles. Las vulnerabilidades remanentes deben anotarse y revisarse. El almacenamiento bytea de fotos/evidencias permite sobrevivir reinicios de contenedores sin disco; vigilar tamaño de la BD. Los PDF no usan fuentes externas ni gráficos raster; están diseñados para datos académicos. La nube gratuita tiene suspensión y caducidad documentadas en 07-nube.
