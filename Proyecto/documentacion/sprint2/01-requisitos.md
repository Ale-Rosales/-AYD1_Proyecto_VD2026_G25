# Requerimientos y trazabilidad final

## Funcionales

| RF | Descripción verificable | Tarjetas |
|---|---|---|
| RF-01 | Registrar cliente con datos de contacto, contraseña confirmada dos veces y token de correo; ingresar solo validado. | FIX-005, 007, 008 |
| RF-02 | Registrar proveedor con identificación, teléfono, logo/foto, zona y especialidad; verificar correo; aprobación/rechazo administrativo y aviso. | FIX-006, 007, 010 |
| RF-03 | Administradores creados desde panel (primer administrador por bootstrap controlado); contraseña y 2FA de 6 caracteres con 2 min. | FIX-009, 012 |
| RF-04 | Administrador lista/filtra/edita usuarios, registra administradores, aprueba proveedores. | FIX-010–012 |
| RF-05 | Proveedor crea y edita catálogo de servicios/kits, fotografía, duración, precio y stock; CSV; suspende/elimina. | FIX-013–016 |
| RF-06 | Proveedor consulta calendario y órdenes; avanza estados, cancela por emergencia con aviso; consulta y responde reseñas. | FIX-017, 018 |
| RF-07 | Proveedor genera cupones, consulta incidentes, comisiones 85/15, ganancias y clientes en PDF. | FIX-019, 020 |
| RF-08 | Cliente filtra por nombre, proveedor, zona, especialidad; orden por nombre, precio asc/desc y rating; Top 3 de proveedores calificados. | FIX-021, 022 |
| RF-09 | Carrito persistente por cliente, agregar, modificar cantidad/fecha, quitar; servicios con ≥24 h, cero traslapes. | FIX-023, 024 |
| RF-10 | Tarjeta de crédito/débito simulada con Luhn manual, vigencia y CVV; saldo Q1,000 inicial. | FIX-025 |
| RF-11 | Billetera independiente simulada con Q1,000 inicial; sin pasarela real. | FIX-026 |
| RF-12 | Checkout atómico: valida, descuenta saldo, stock, crea órdenes, citas, comisión; confirma solo si paga. | FIX-027 |
| RF-13 | Historial de órdenes activas/en proceso/completadas/canceladas; cancelar citas activas ≥24h antes; reembolso al mismo método. | FIX-028, 029 |
| RF-14 | Reseña de 1–5 y comentario solo en orden completada propia; respuesta del proveedor. | FIX-030 |
| RF-15 | Incidente sobre orden propia con evidencia de imagen; estados enviado, en revisión, aceptado, rechazado. | FIX-031 |
| RF-16 | Canjear cupón de proveedor vigente, descuento antes de comisión, una vez por cliente. | FIX-032 |
| RF-17 | Editar perfil cliente sin permitir cambio de correo. | FIX-033 |
| RF-18 | Veto permanente con motivo visible al ingresar; suspensión temporal con plazo; revocación de sesiones; moderación. | FIX-034, 035 |
| RF-19 | Catálogo general administrativo con zona, especialidad y proveedor. | FIX-036 |
| RF-20 | Cinco reportes admin con vista y PDF: usuarios, ingresos y comisión por tipo (gráfica), demanda por especialidad/zona (gráfica), órdenes globales, incidentes por estado. | FIX-037–041 |

## No funcionales

| RNF | Criterio | Verificación |
|---|---|---|
| RNF-01 Seguridad | API exige rol y propiedad; cookie HttpOnly/SameSite, Secure en HTTPS, contraseña hash, tokens caducos y queries parametrizadas. | E2E de roles, login, veto y prueba negativa |
| RNF-02 Consistencia | PostgreSQL con FKs, restricciones, transacciones, bloqueo y exclusión gist para citas. | Prueba de traslape y rollback, stock y reembolso |
| RNF-03 Usabilidad | Interfaz responsive sin Bootstrap, etiquetas comprensibles, feedback y al menos 6 heurísticas de Nielsen en cada vista. | Revisión por pantalla, evidencias |
| RNF-04 Reproducibilidad | Docker Compose con PostgreSQL, Fastify, frontend Nginx y Mailpit local. | Clon limpio, build, migraciones y pruebas |
| RNF-05 Calidad | ≥6 unitarias, ≥2 por miembro; ≥6 E2E distintas. | Vitest, Playwright, reporte real |
| RNF-06 Despliegue | Frontend y backend Docker en nube, PostgreSQL gestionada, HTTPS, secretos fuera de Git y entorno local diferenciado. | Render y salud a través del frontend |
| RNF-07 Automatización | Build, Test y Deploy únicamente ante push a main; no despliegue tras fallo. | Ejecución Actions y SHA desplegado |
| RNF-08 Mantenibilidad | Monolito modular TypeScript, migraciones versionadas, ramas feature/carnet, conventional commits, PRs y releases. | Historial Git y revisión PR |
| RNF-09 Rendimiento | Paginación en catálogos, órdenes y moderación; índices de consultas; imágenes en BD y carga diferida; SPA sin recarga completa. | Revisar tiempos reales y consultas; no se presume benchmark |
| RNF-10 Costo/continuidad | Servicios gratuitos aceptables para defensa; recuperación con backup y reactivación; no conservar datos de tarjeta. | Prueba de reinicio y documentación de limitaciones |

Decisiones: una orden por línea del carrito para separar citas/kit; un checkout puede crear varias órdenes en una transacción. La comisión de 15% se redondea al centavo y el proveedor recibe el residual. Para kits sin cita, se permite cancelar mientras estén activos dentro de 24h de compra. Las órdenes heredadas de Sprint 1 sin pago no generan dinero simulado al cancelar. El cupón de un solo uso no se restituye tras cancelación.