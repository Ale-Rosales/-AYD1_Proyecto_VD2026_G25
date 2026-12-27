# Manual de usuario — Sprint 1

Abrir http://localhost:8080 con Docker Compose en ejecución. Usar cuentas ficticias en el entorno de demostración. Mailpit de desarrollo: http://localhost:8025.

## Cliente
1. Inicio → Iniciar sesión → Crear cuenta de cliente. Llenar nombre, apellido, dirección predeterminada, teléfono, correo, contraseña de al menos diez caracteres con letras y números y dos confirmaciones.
2. Abrir Mailpit, leer código de seis caracteres, introducir en verificación. Si expiró, reenviar. Iniciar sesión con la cuenta verificada.
3. Visualizar cuenta y cerrar sesión. Búsqueda, carrito, citas, pago, reseña, reportes y perfil del cliente se implementan en S2.

## Proveedor
1. Registrar proveedor: nombre/razón social, DPI/NIT, teléfono, email, zona, especialidad y fotografía/logo. Completar contraseña y confirmaciones.
2. Verificar correo. Si aún no ha sido aprobado, el ingreso informa cuenta pendiente; si fue rechazado, informa resolución. Una vez aprobado, iniciar sesión.
3. Panel → Gestionar catálogo: registrar servicio o kit, tarifa, duración, stock cuando corresponde y fotografía. Descargar plantilla CSV, completar los datos y adjuntar fotos correspondientes; revisar resultado de importación.
4. Editar, suspender/reactivar o eliminar sus artículos. Eliminar de manera lógica conserva historial.
5. Agenda y órdenes: seleccionar mes, revisar cita y estado; iniciar, completar o cancelar una orden cuando la transición lo permita. Cancelación de emergencia requiere motivo y notifica al cliente.
6. Reseñas: consultar comentarios y responder.
7. Cupones: crear código alfanumérico de 3–24 caracteres, descuento entero 1–100 y fechas; vigencia inclusiva en Guatemala. Ver estado y desactivar/habilitar. El canje empieza en S2.
8. Consultas y reportes: elegir Ganancias, Clientes atendidos o Incidentes recibidos. Elegir rango de fechas, consultar. Descargar PDF de ganancias o clientes; el PDF incluye todos los registros del rango. Si supera 5000 registros, reducir el período. La comisión se expresa en GTQ y excluye órdenes canceladas/revertidas.
9. Cerrar sesión.

## Administrador
1. Ingresar con cuenta creada por administrador o seed inicial local documentado. Introducir el código 2FA recibido por correo dentro de 2 minutos.
2. Consultar solicitudes de proveedor, aprobar/rechazar e informar resolución. Revisar notificación en Mailpit cuando se prueba en local.
3. Listar usuarios, filtrar por rol, editar datos básicos; registrar nuevos administradores exclusivamente desde panel.
4. Cerrar sesión. Vetos, moderación, catálogo general y cinco reportes administrativos corresponden a S2.

