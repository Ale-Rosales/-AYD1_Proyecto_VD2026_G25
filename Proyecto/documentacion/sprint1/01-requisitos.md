# Requerimientos FIXHUB

Fuente: enunciado EVD 2026 v2, secciones 3.2–3.6 y 6. Alcance de Sprint 1: funcionalidades marcadas S1; S2 es planificación, no implementación actual.

| ID | Requisito funcional | Sprint | Trazabilidad |
|---|---|---:|---|
| RF01 | Registrar cliente con nombre, apellido, teléfono, correo, dirección predeterminada y contraseña segura con dos confirmaciones | 1 | HU-001, FIX-005 |
| RF02 | Registrar proveedor con nombre/razón social, DPI/CUI o NIT, teléfono, correo, foto, zona, especialidad y contraseña con dos confirmaciones | 1 | HU-002, FIX-006 |
| RF03 | Verificar email con token único de seis caracteres y reenvío | 1 | HU-003, FIX-007 |
| RF04 | Login, autorización por rol y estado, sesión y cierre | 1 | HU-004, FIX-008 |
| RF05 | 2FA administrativo por correo con vigencia de 120 segundos | 1 | HU-005, FIX-009 |
| RF06 | Aprobar/rechazar proveedores, notificar; listar/filtrar/editar usuarios; crear admins desde panel | 1 | HU-006–008, FIX-010–012 |
| RF07 | Formulario individual y CSV de servicios/kits con foto, nombre, categoría, zona, duración, precio y stock si aplica | 1 | HU-009–010, FIX-013–014 |
| RF08 | Editar, suspender/reactivar, eliminar lógicamente y gestionar fotografías/existencias propias | 1 | HU-011, FIX-015–016 |
| RF09 | Agenda tipo calendario, gestión de órdenes y cancelación de emergencia con notificación | 1 | HU-012, FIX-017 |
| RF10 | Consultar y responder reseñas propias | 1 | HU-013, FIX-018 |
| RF11 | Crear y habilitar/desactivar cupones por temporada | 1 | HU-014, FIX-019 |
| RF12 | Consultar incidentes, ganancias 85/15 y descargar PDF de ganancias e historial de clientes atendidos | 1 | HU-015, FIX-020 |
| RF13 | Buscar catálogo por zona, especialidad, proveedor y nombre; orden alfabético, calificación y precio asc/desc; Top 3 | 2 | HU-016–017 |
| RF14 | Carrito persistente y citas con mínimo 24 h de anticipación y sin traslapes | 2 | HU-018–019 |
| RF15 | Tarjeta simulada Q1000 con Luhn manual; segunda forma simulada; confirmar orden sólo con pago exitoso | 2 | HU-020–022 |
| RF16 | Historial de órdenes activas, en proceso, completadas, canceladas; cancelación hasta 24 h y reembolso | 2 | HU-023–024 |
| RF17 | Reseñas tras completar, reportes con evidencia y estados, canje de cupón y perfil | 2 | HU-025–028 |
| RF18 | Vetar con motivo/aviso sin apelación; moderar y aplicar suspensión temporal/veto | 2 | HU-029–030 |
| RF19 | Consultar catálogo general admin por zona, especialidad y proveedor | 2 | HU-031 |
| RF20 | Cinco reportes administrativos con vista/PDF: usuarios, ingreso por tipo y comisión, demanda por zona/especialidad, órdenes, incidentes por estado | 2 | HU-032–036 |

| ID | Requisito no funcional | Criterio verificable |
|---|---|---|
| RNF01 | Seguridad de identidad y datos | Contraseñas hasheadas, autenticación/roles servidor, cookie de sesión y validación de entrada; datos privados por propietario |
| RNF02 | Integridad de datos | PostgreSQL con claves, restricciones, transacciones; sin traslapes de citas activas; stock y pagos transaccionales en S2 |
| RNF03 | Portabilidad/operación | Docker Compose reproducible en S1; contenedores en nube S2; almacenamiento persistente y secretos externos |
| RNF04 | Mantenibilidad | Monolito modular TypeScript, migraciones versionadas, integración por PR y convenciones |
| RNF05 | Rendimiento | Paginación de reportes, filtros SQL, consultas parametrizadas; exportación acotada a 5000 registros por PDF con error explícito y rango ajustable; no declarar tiempos sin medir |
| RNF06 | UX | Diseño propio, sin Bootstrap; responsive; aplicar/documentar seis heurísticas de Nielsen en todas las pantallas |
| RNF07 | Calidad | Mínimo 6 unitarias (2 por integrante) y mínimo 6 E2E en S2; ejecución reproducible |
| RNF08 | Automatización | Build/Test/Deploy únicamente push a main, despliegue backend en S2 |
| RNF09 | Gestión | GitFlow, Conventional Commits, cada integrante con feature por entrega, tablero, dos releases requeridos y evidencias Scrum |
| RNF10 | Documentación | Markdown dentro de Proyecto/documentacion; análisis comparativo, historias, diagramas, manuales y evidencias reales |

El primer Sprint usa fixtures identificados para órdenes, comisiones, reseñas e incidentes porque todavía no existe el checkout/creación de reseñas por cliente. Los reportes no son datos simulados en la UI.
