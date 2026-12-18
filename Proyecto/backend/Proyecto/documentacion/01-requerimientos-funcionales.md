mkdir -p Proyecto/documentacion
cat > Proyecto/documentacion/01-requerimientos-funcionales.md <<'FIXHUB_FILE'
# Requerimientos funcionales FIXHUB

| ID | Requerimiento | Sprint | Tarjeta |
|---|---|---|---|
| RF-01 | Registro de cliente: nombre, apellido, teléfono, correo, contraseña y dos confirmaciones, dirección opcional | 1 | FIX-005 |
| RF-02 | Registro proveedor: nombre/razón social, DPI/CUI/NIT, teléfono, email, foto, zona, especialidad | 1 | FIX-006 |
| RF-03 | Verificar correo mediante token único de seis caracteres y permitir reenvío durante login no verificado | 1 | FIX-007 |
| RF-04 | Login, sesión, acceso por rol y aviso de proveedor pendiente | 1 | FIX-008 |
| RF-05 | Administrador con segundo factor de correo válido dos minutos | 1 | FIX-009 |
| RF-06 | Aprobar/rechazar proveedor y notificarle | 1 | FIX-010 |
| RF-07 | Visualizar todos los usuarios, filtrarlos por rol y editar datos básicos | 1 | FIX-011 |
| RF-08 | Crear administradores solo desde panel (bootstrap único) | 1 | FIX-012 |
| RF-09 | Registrar servicios y kits mediante formulario y CSV con foto, zona, especialidad, duración, tarifa y stock aplicable | 1 | FIX-013/014 |
| RF-10 | Editar/eliminar/suspender/reactivar catálogo propio | 1 | FIX-015/016 |
| RF-11 | Agenda, control operativo y notificación inmediata al cancelar por emergencia | 1 | FIX-017 |
| RF-12 | Leer y responder reseñas recibidas | 1 | FIX-018 |
| RF-13 | Generar cupones por temporada | 1 | FIX-019 |
| RF-14 | Distribución 85/15, consulta de reportes recibidos, PDF de ganancias y clientes | 1 | FIX-020 |
| RF-15 | Buscar/filtrar por zona, especialidad, proveedor, nombre; ordenar alfabéticamente, calificación y precio en ambas direcciones | 2 | FIX-021 |
| RF-16 | Top 3 y listado completo | 2 | FIX-022 |
| RF-17 | Carrito persistente y canje de cupones | 2 | FIX-023 |
| RF-18 | Historial de órdenes por cuatro estados y perfil (correo no editable) | 2 | FIX-024 |
| RF-19 | Reserva con anticipación mínima 24 h y cero traslapes | 2 | FIX-025/026 |
| RF-20 | Tarjeta simulada Q1000, Luhn manual y segundo medio de pago; confirmar orden al pagar | 2 | FIX-027/028 |
| RF-21 | Cancelar hasta 24 h antes, reembolso y distribución de comisiones | 2 | FIX-029 |
| RF-22 | Calificar servicio concluido; reportar incidente adjuntando evidencia | 2 | FIX-030/031 |
| RF-23 | Administrador revisa reportes (Enviado, En revisión, Aceptado, Rechazado), suspende/veta con motivo y aviso, sin apelación | 2 | FIX-032 |
| RF-24 | Catálogo general filtrado por zona, especialidad, proveedor | 2 | FIX-033 |
| RF-25 | Cinco reportes web/PDF: usuarios, ingresos/comisión, demanda zona/especialidad, órdenes, incidentes; gráficas correspondientes | 2 | FIX-034 a 038 |
