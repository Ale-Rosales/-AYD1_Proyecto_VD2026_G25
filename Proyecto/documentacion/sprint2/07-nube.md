# Despliegue en nube
Render: dos Web Services con Docker y PostgreSQL 17 gestionada en misma región. El frontend Nginx usa HTTPS hacia el host público del backend y proxy /api; el backend usa DATABASE_URL interna. Frontend y backend en branch main para la entrega final; Auto-Deploy desactivado porque Actions controla Build/Test/Deploy. El workflow invoca Render API con SHA exacto y espera estado live antes de verificar salud.

## Configuración

| Servicio | Root Directory | Dockerfile | Puerto | Health |
|---|---|---|---|---|
| API | Proyecto/backend | Dockerfile | 10000 | /api/v1/health |
| Frontend | Proyecto/frontend | Dockerfile.render | 10000 | /healthz |
| PostgreSQL | Gestionado | No aplica | Interno | SELECT 1 |
Backend Docker Command: `/bin/sh -c 'npm run migrate && node dist/modules/admin/cloud-admin.js && exec node dist/server.js'`. Variables: DATABASE_URL interna de Render; PORT=10000, JWT_SECRET aleatorio, COOKIE_SECURE=true, APP_ORIGIN=https://HOST-FRONTEND, MAIL_TRANSPORT=gmail, MAIL_FROM correo dedicado, GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN, INIT_ADMIN_EMAIL, INIT_ADMIN_NAME, INIT_ADMIN_PASSWORD para bootstrap. Una vez creado el administrador, se pueden retirar las tres INIT_ADMIN_*; si hay que recuperar BD nueva, volver a suministrarlas. Frontend: PORT=10000 y BACKEND_HOST=host-backend.onrender.com sin esquema. Secretos en dashboard, no en repositorio.

GitHub Actions: RENDER_API_KEY en Secrets, RENDER_BACKEND_SERVICE_ID, RENDER_FRONTEND_SERVICE_ID y FIXHUB_PUBLIC_URL en Variables. El trigger solo push a main. Si build/test falla, no se despliega.
## Decisión y restricciones

Render facilita Docker reproducible, HTTPS, despliegue Git y PostgreSQL; es suficiente para una defensa con disponibilidad intermitente, no para producción comercial. Web Services Free se suspenden por inactividad tras 15 min y suman 750 horas mensuales por workspace. PostgreSQL Free expira a los 30 días; verificar fecha real. Sin disco persistente: fotos/evidencias en PostgreSQL. No hacer pings para eludir el sueño. SMTP 25/465/587 bloqueado en Free; correo mediante Gmail API sobre HTTPS con cuenta dedicada, OAuth de prueba y permiso gmail.send. Un refresh token de aplicación externa Testing puede expirar en 7 días, regenerarlo antes de la defensa. No usar cuentas personales con correos sensibles; no mostrar tokens. Alternativas: VM gratuita podría alojar Compose completo pero exige gestión de TLS, firewall, volúmenes y capacidad; Fly/Railway usan créditos/límites y requieren control de gasto. Elegir Free en cada recurso; detenerse si se solicita un plan de pago no autorizado.
