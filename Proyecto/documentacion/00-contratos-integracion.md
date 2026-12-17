# Contratos de integración — FIXHUB

## Convenciones

- API REST con prefijo `/api/v1`; respuestas JSON salvo archivos y PDF.
- Identificadores de usuario y de proveedor: UUID. `provider_id` en módulos operativos referencia `provider_profiles.user_id`.
- Zonas y especialidades: enteros, referenciando `zones.id` y `specialties.id`.
- Roles: `ADMIN`, `PROVIDER`, `CLIENT`; estados de cuenta: `ACTIVE`, `SUSPENDED`, `BANNED`.
- Aprobación del proveedor: `PENDING`, `APPROVED`, `REJECTED`; es distinta del estado de cuenta y de la verificación del correo.
- Fechas ISO 8601 y `timestamptz`; almacenar instantes en UTC y mostrar en `America/Guatemala`.
- Dinero en centavos enteros; convertir a quetzales exclusivamente para presentación y entrada validada.
- Usar el pool `app.db`, parámetros SQL y transacciones; nunca concatenar entradas a SQL.
- Error JSON: `{ "code": "ERROR_CODE", "message": "Mensaje en español" }`. Opcional `details` si no contiene datos sensibles.
- HTTP: 200/201/204 para éxito, 400 para datos inválidos, 401 para autenticación ausente o inválida, 403 para restricciones de rol/estado, 404 para inexistencia, 409 para conflictos.
- Listados: `page` (desde 1), `limit` (máximo 100); respuesta `{ items, page, limit, total }`.
- No incluir hashes, credenciales, tokens, archivos binarios ni DPI en listados generales.

## Backend: contrato de módulos

Cada módulo utiliza `src/modules/nombre/`, por ejemplo `auth.routes.ts`, `auth.service.ts` y `auth.repository.ts`. Puede añadir schemas o tipos si aporta valor. Exportar las rutas como plugin Fastify y enviar al coordinador el import y registro requeridos en `app.ts`. El coordinador centraliza el ensamblaje de rutas para evitar conflictos. El módulo puede registrarse en una aplicación de prueba independiente mientras se desarrolla.

Carlos implementará y publicará `src/modules/auth/auth.guard.ts` con las funciones exportadas `requireAuth` y `requireRole(...roles: Role[])`, compatibles con los preHandlers de Fastify. La petición autenticada tendrá `request.authUser` de tipo `AuthenticatedUser` (`id`, `role`); declarar ampliación de `FastifyRequest` en dicho módulo. Ambos guards deben verificar sesión revocable y estado en BD; `requireRole` puede efectuar ambas comprobaciones o ejecutarse después de `requireAuth`. Rene no debe confiar en identificadores de propietario enviados por el navegador; utilizar `request.authUser.id`. Hasta integrar el guard, los endpoints de catálogo se prueban de forma aislada y no se publican sin autorización. No crear bypass de producción ni login ficticio.

Las cookies serán HttpOnly, SameSite=Lax o Strict, Secure en HTTPS de producción, con duración definida; comprobar Origin en peticiones mutantes y limitar intentos de autenticación. No habilitar CORS permisivo; la aplicación es del mismo origen. El secreto JWT se obtiene del entorno. Guardar únicamente hashes/HMAC de tokens de correo, con uso único, expiración y límite de intentos. Administrador: 2FA de 120 segundos. Proveedor: correo verificado y aprobación requerida para operar.

## Archivos

`files.owner_user_id` identifica al propietario; validar autorización al subir y recuperar. Guardar como máximo 5 MiB por archivo en PostgreSQL, revisar tamaño, extensión y contenido real (no confiar en MIME declarado); fotos JPEG/PNG/WebP. Para carga CSV y sus fotos: máximo 30 MiB por solicitud desde Nginx, aplicar límites multipart equivalentes, cantidad de archivos y filas; rechazar lotes demasiado grandes y permitir dividirlos. No devolver `content` en listados. No usar rutas del sistema de archivos proporcionadas por usuarios. En el Sprint 2 definir explícitamente permisos de evidencias.

## Frontend

- Módulos en `src/features/auth`, `src/features/admin`, `src/features/catalog`, `src/features/agenda` y `src/features/coupons` según corresponda.
- `src/services/api.ts` es el helper compartido. Ejemplo `api('/auth/login', { method: 'POST', body: JSON.stringify(data) })`.
- No almacenar JWT en localStorage; sesión consultable mediante `/auth/me` y cookie HttpOnly.
- CSS Modules y variables globales; español, responsive, etiquetas accesibles, foco visible, errores claros. No Bootstrap.
- Carlos define las rutas `/login`, `/register/client`, `/register/provider`, `/verify-email`, `/verify-2fa`, `/pending-approval`, `/admin` y sus subrutas. Rene define `/provider/catalog`, `/provider/agenda`, `/provider/reviews` y sus subrutas. Coordinador registra componentes en `App.tsx` mediante integración acordada. La raíz actual es una pantalla de diagnóstico temporal.

## Endpoints iniciales acordados

Carlos: `POST /auth/register/client`, `POST /auth/register/provider`, `POST /auth/verify-email`, `POST /auth/resend-verification`, `POST /auth/login`, `POST /auth/verify-2fa`, `GET /auth/me`, `POST /auth/logout`, `GET /admin/users`, `PATCH /admin/users/:id`, `POST /admin/administrators`, `GET /admin/providers/pending`, `POST /admin/providers/:id/approve`, `POST /admin/providers/:id/reject`.

Rene: `GET/POST /provider/catalog`, `PATCH/DELETE /provider/catalog/:id`, `PATCH /provider/catalog/:id/status`, `POST /provider/catalog/import`, `GET /provider/catalog/csv-template`. Las rutas de agenda y reseñas se especificarán al integrar el catálogo.

La base ya proporciona `GET /reference/zones` y `GET /reference/specialties` (respuesta `{ items: [{ id, name }] }`, sin paginación para estos catálogos pequeños). Son públicos para formularios de registro. No duplicar estas tablas ni rutas. Acordar el cuerpo de login, errores de verificación/2FA y tipos de formulario antes de integrar.

## Migraciones

La migración `1797300000000_shared-foundation.js` es propiedad de la base; no modificarla. Cada módulo añade nuevas migraciones `.js` ESM con `export const up` y `export const down`, utilizando `pgm.sql`. Antes de integrar, acordar prefijos crecientes, sin repetir. Propuesta: autenticación `1797300000100`, catálogo `1797300000200`, admin inicial `1797300000300`, agenda `1797300000400`, cupones `1797300000500`. Si una feature necesita varias migraciones, reservar los números intermedios y mantener orden de integración. Si una migración anterior se integra después de otra ya aplicada, coordinar su renumeración antes de publicarla; no renombrar las ya aplicadas en develop. En local, si una BD aislada de feature queda incompatible, respaldar lo necesario y usar un volumen de prueba nuevo. No borrar datos de compañeros.

## Integración

Cada integrante instala sus dependencias y sube su lockfile. Nadie modifica `app.ts`, `App.tsx`, Docker o contratos compartidos sin coordinar. La integración de autenticación precede a la del catálogo protegido; cada PR incluye pruebas y su documentación. El coordinador verifica el conjunto con Docker Compose.
