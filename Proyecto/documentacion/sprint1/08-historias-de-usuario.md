# Historias de usuario — Product Backlog

Sprint 1 y Sprint 2; criterios de planificación, actualizar estado en GitHub Projects.

## HU-001 | Registro de clientes

## Historia de usuario
Como cliente, quiero registrar mi cuenta con mis datos personales y una contraseña segura, para contratar servicios posteriormente.

## Criterios de aceptación
- [ ] Formulario con nombre, apellido, teléfono, correo, dirección de atención predeterminada y contraseña con dos confirmaciones.
- [ ] Campos obligatorios validados, correo único y contraseña protegida.
- [ ] Registro exitoso solicita verificar el correo.

## Tareas vinculadas
- FIX-005 | Implementar registro de clientes

Responsable: Carlos Alejandro Rosales Medina — 201901657
Sprint: 1
Prioridad: P1
Fecha límite: 16/12/2026
Tipo: Historia de usuario

## HU-002 | Registro de proveedores técnicos

## Historia de usuario
Como proveedor técnico, quiero registrarme con mi identificación, fotografía, cobertura y especialidad, para ofrecer servicios en FIXHUB.

## Criterios de aceptación
- [ ] Nombre/razón social, DPI/CUI o NIT, teléfono, email, foto/logotipo, zona, especialidad principal y contraseña segura con dos confirmaciones.
- [ ] Datos y foto válidos; registro queda pendiente de verificación y aprobación.
- [ ] Se informa el siguiente paso al proveedor.

## Tareas vinculadas
- FIX-006 | Implementar registro de proveedores

Responsable: Carlos Alejandro Rosales Medina — 201901657
Sprint: 1
Prioridad: P1
Fecha límite: 16/12/2026
Tipo: Historia de usuario

## HU-003 | Verificación y reenvío de correo

## Historia de usuario
Como cliente o proveedor, quiero recibir y validar un token de correo, para demostrar que mi dirección de correo me pertenece.

## Criterios de aceptación
- [ ] Token único de seis caracteres enviado al correo registrado tras alta o ingreso sin verificar.
- [ ] Puedo pedir reenvío y el sistema rechaza códigos inválidos, expirados o usados.
- [ ] Solo después de verificar puedo avanzar, y el proveedor además necesita aprobación.

## Tareas vinculadas
- FIX-007 | Implementar verificación y reenvío de correo

Responsable: Carlos Alejandro Rosales Medina — 201901657
Sprint: 1
Prioridad: P0
Fecha límite: 16/12/2026
Tipo: Historia de usuario

## HU-004 | Inicio y cierre de sesión por rol

## Historia de usuario
Como usuario registrado, quiero acceder con mis credenciales a las funcionalidades de mi rol y cerrar sesión, para utilizar la plataforma de manera segura.

## Criterios de aceptación
- [ ] Credenciales válidas y estado habilitado permiten avanzar; errores claros sin exponer datos.
- [ ] Cliente sin verificar recibe desafío; proveedor pendiente visualiza aviso de aprobación; administrador debe completar 2FA.
- [ ] Cada rol sólo accede a las funciones autorizadas; cierre de sesión invalida acceso.

## Tareas vinculadas
- FIX-008 | Implementar login, sesiones y autorización

Responsable: Carlos Alejandro Rosales Medina — 201901657
Sprint: 1
Prioridad: P0
Fecha límite: 16/12/2026
Tipo: Historia de usuario

## HU-005 | Segundo factor administrativo

## Historia de usuario
Como administrador, quiero recibir un token de segundo factor por correo, para proteger el acceso al panel administrativo.

## Criterios de aceptación
- [ ] Contraseña correcta inicia reto por correo.
- [ ] Token válido dentro de dos minutos permite acceder; vencido, incorrecto o usado se rechaza.
- [ ] No se puede acceder al panel sin completar ambos factores.

## Tareas vinculadas
- FIX-009 | Implementar 2FA administrativo

Responsable: Carlos Alejandro Rosales Medina — 201901657
Sprint: 1
Prioridad: P0
Fecha límite: 16/12/2026
Tipo: Historia de usuario

## HU-006 | Aprobación y rechazo de proveedores

## Historia de usuario
Como administrador, quiero revisar solicitudes y aprobarlas o rechazarlas, para permitir operar a proveedores evaluados.

## Criterios de aceptación
- [ ] Visualizo información y solicitudes pendientes.
- [ ] Puedo aprobar o rechazar y el proveedor recibe notificación del resultado.
- [ ] Proveedor no aprobado no puede operar.

## Tareas vinculadas
- FIX-010 | Implementar aprobación y rechazo de proveedores

Responsable: Carlos Alejandro Rosales Medina — 201901657
Sprint: 1
Prioridad: P1
Fecha límite: 17/12/2026
Tipo: Historia de usuario

## HU-007 | Gestión inicial de usuarios

## Historia de usuario
Como administrador, quiero listar y editar datos básicos de usuarios por rol, para mantener la información administrativa actualizada.

## Criterios de aceptación
- [ ] Panel lista clientes, proveedores y administradores, con filtros por rol.
- [ ] Edición valida campos básicos y refleja cambios.
- [ ] Acceso reservado al administrador; vetos se implementan en Sprint 2.

## Tareas vinculadas
- FIX-011 | Implementar listado y edición de usuarios

Responsable: Carlos Alejandro Rosales Medina — 201901657
Sprint: 1
Prioridad: P1
Fecha límite: 17/12/2026
Tipo: Historia de usuario

## HU-008 | Registro de nuevos administradores

## Historia de usuario
Como administrador, quiero crear administradores desde mi panel, para delegar tareas de gestión sin registros públicos.

## Criterios de aceptación
- [ ] No existe registro público de admin.
- [ ] Ingreso datos y contraseña segura con dos confirmaciones; se valida correo único.
- [ ] La nueva cuenta debe autenticarse con 2FA.

## Tareas vinculadas
- FIX-012 | Implementar registro de administradores

Responsable: Carlos Alejandro Rosales Medina — 201901657
Sprint: 1
Prioridad: P1
Fecha límite: 17/12/2026
Tipo: Historia de usuario

## HU-009 | Publicación individual de servicios y kits

## Historia de usuario
Como proveedor técnico, quiero registrar servicios y kits con sus datos y fotografías, para ofrecerlos en mi catálogo.

## Criterios de aceptación
- [ ] Formulario con nombre, categoría/especialidad, zona, duración, tarifa, stock si incluye kit y fotografía.
- [ ] Se valida información y se guarda en mi catálogo.
- [ ] No puedo crear artículos como otro proveedor.

## Tareas vinculadas
- FIX-013 | Implementar catálogo individual

Responsable: Rene Alejandro Yuman Barco — 202307687
Sprint: 1
Prioridad: P1
Fecha límite: 16/12/2026
Tipo: Historia de usuario

## HU-010 | Importación masiva de catálogo CSV

## Historia de usuario
Como proveedor técnico, quiero cargar varios servicios o kits mediante un CSV, para publicar mi catálogo con menos trabajo manual.

## Criterios de aceptación
- [ ] Puedo consultar plantilla y reglas de fotos/campos.
- [ ] CSV válido se procesa; se indican errores por fila ante registros inválidos.
- [ ] Los artículos importados se muestran en mi propio catálogo.

## Tareas vinculadas
- FIX-014 | Implementar carga masiva CSV

Responsable: Rene Alejandro Yuman Barco — 202307687
Sprint: 1
Prioridad: P1
Fecha límite: 16/12/2026
Tipo: Historia de usuario

## HU-011 | Control de servicios, kits e inventario

## Historia de usuario
Como proveedor técnico, quiero editar, suspender, reactivar o eliminar mis artículos y actualizar existencias, para mantener disponible sólo lo que puedo ofrecer.

## Criterios de aceptación
- [ ] Puedo editar tarifa, datos, foto y stock válido de mis artículos.
- [ ] Suspensión temporal los oculta a clientes sin eliminar información; reactivación vuelve a disponibilizar.
- [ ] Eliminación oculta el artículo de nuevas contrataciones sin romper historial.

## Tareas vinculadas
- FIX-015 | Implementar edición y suspensión de catálogo
- FIX-016 | Implementar stock, fotografías y eliminación

Responsable: Rene Alejandro Yuman Barco — 202307687
Sprint: 1
Prioridad: P1
Fecha límite: 16/12/2026
Tipo: Historia de usuario

## HU-012 | Agenda y cancelación de emergencia

## Historia de usuario
Como proveedor técnico, quiero visualizar mis citas en un calendario y cancelar una orden por emergencia, para gestionar mi jornada y avisar al cliente.

## Criterios de aceptación
- [ ] Veo citas propias programadas, sus fechas y estados en vista calendario.
- [ ] Puedo gestionar estados permitidos; emergencia cancela orden y notifica inmediatamente al afectado.
- [ ] En Sprint 1 se valida con datos de prueba; en Sprint 2 se valida con órdenes reales simuladas.

## Tareas vinculadas
- FIX-017 | Implementar calendario y control operativo

Responsable: Rene Alejandro Yuman Barco — 202307687
Sprint: 1
Prioridad: P1
Fecha límite: 17/12/2026
Tipo: Historia de usuario

## HU-013 | Consulta y respuesta de reseñas

## Historia de usuario
Como proveedor técnico, quiero leer y responder calificaciones y comentarios de mis clientes, para conocer su satisfacción y atender comentarios.

## Criterios de aceptación
- [ ] Veo reseñas propias con calificación y comentario.
- [ ] Puedo responder de forma persistente; no modificar reseñas de otro proveedor.
- [ ] Se verifica en Sprint 1 con fixtures y se integra con reseñas reales del cliente en Sprint 2.

## Tareas vinculadas
- FIX-018 | Implementar consulta y respuesta de reseñas

Responsable: Rene Alejandro Yuman Barco — 202307687
Sprint: 1
Prioridad: P1
Fecha límite: 17/12/2026
Tipo: Historia de usuario

## HU-014 | Creación de cupones

## Historia de usuario
Como proveedor técnico, quiero generar códigos promocionales por temporada, para ofrecer descuentos en mis servicios.

## Criterios de aceptación
- [ ] Defino código, descuento, vigencia y estado; no duplicados ni valores inválidos.
- [ ] Puedo consultar y desactivar mis promociones.
- [ ] Canje por clientes se integra en Sprint 2.

## Tareas vinculadas
- FIX-019 | Implementar gestión de cupones

Responsable: José Jorge García Chacón — 201602828
Sprint: 1
Prioridad: P1
Fecha límite: 17/12/2026
Tipo: Historia de usuario

## HU-015 | Ganancias, incidentes e historial de clientes del proveedor

## Historia de usuario
Como proveedor técnico, quiero consultar mis ganancias, reportes recibidos e historial de atención y descargar PDF, para entender mis resultados y mejorar el servicio.

## Criterios de aceptación
- [ ] Se muestran mis ganancias con 85% para proveedor y 15% para FIXHUB por orden.
- [ ] Puedo consultar incidencias de mis servicios, sin datos de otros proveedores.
- [ ] Puedo visualizar y descargar PDF de ganancias e historial de clientes atendidos; fixtures en Sprint 1 y datos integrados en Sprint 2.

## Tareas vinculadas
- FIX-020 | Implementar consultas, comisiones y PDF del proveedor

Responsable: José Jorge García Chacón — 201602828
Sprint: 1
Prioridad: P1
Fecha límite: 17/12/2026
Tipo: Historia de usuario

## HU-016 | Búsqueda y orden del catálogo

## Historia de usuario
Como cliente, quiero buscar servicios y kits por nombre, zona, especialidad o proveedor y ordenar resultados, para encontrar la opción más conveniente.

## Criterios de aceptación
- [ ] Busqueda por los cuatro filtros.
- [ ] Orden alfabético, mejor calificación y precio ascendente/descendente.
- [ ] No se ofrecen artículos suspendidos/eliminados o proveedores no habilitados; caso sin resultados comprensible.

## Tareas vinculadas
- FIX-021 | Implementar búsqueda, filtros y orden del catálogo cliente

Responsable: Rene Alejandro Yuman Barco — 202307687
Sprint: 2
Prioridad: P1
Fecha límite: 22/12/2026
Tipo: Historia de usuario

## HU-017 | Top 3 de proveedores por zona

## Historia de usuario
Como cliente, quiero ver automáticamente los tres proveedores mejor calificados al elegir zona o especialidad, para elegir entre alternativas confiables.

## Criterios de aceptación
- [ ] Se muestran hasta tres proveedores elegibles mejor calificados en la selección.
- [ ] Puedo acceder al listado completo; resultados y desempates reproducibles.
- [ ] No se muestran proveedores no habilitados.

## Tareas vinculadas
- FIX-022 | Implementar recomendación Top 3 por zona

Responsable: Rene Alejandro Yuman Barco — 202307687
Sprint: 2
Prioridad: P1
Fecha límite: 22/12/2026
Tipo: Historia de usuario

## HU-018 | Carrito persistente

## Historia de usuario
Como cliente, quiero agregar servicios y kits a un carrito que sobreviva al cierre de sesión, para retomar mis compras cuando quiera.

## Criterios de aceptación
- [ ] Agrego, modifico cantidades cuando aplique y retiro artículos.
- [ ] Veo subtotales y total; carrito reaparece al volver a iniciar sesión.
- [ ] Nadie puede acceder al carrito de otro usuario y disponibilidad se valida antes de comprar.

## Tareas vinculadas
- FIX-023 | Implementar carrito persistente

Responsable: José Jorge García Chacón — 201602828
Sprint: 2
Prioridad: P0
Fecha límite: 22/12/2026
Tipo: Historia de usuario

## HU-019 | Reserva de citas sin traslapes

## Historia de usuario
Como cliente, quiero programar una cita disponible al menos 24 horas antes, para tener la certeza de que el técnico puede atenderme.

## Criterios de aceptación
- [ ] Selecciono fecha/hora y veo duración; no se permite iniciar antes de 24 h de anticipación.
- [ ] No se crean traslapes con otras citas del proveedor, incluso en solicitudes simultáneas.
- [ ] La cita queda confirmada sólo durante checkout exitoso.

## Tareas vinculadas
- FIX-024 | Implementar reservas con mínimo 24 horas y cero traslapes

Responsable: Rene Alejandro Yuman Barco — 202307687
Sprint: 2
Prioridad: P0
Fecha límite: 23/12/2026
Tipo: Historia de usuario

## HU-020 | Pago con tarjeta simulada y Luhn

## Historia de usuario
Como cliente, quiero pagar con una tarjeta simulada con saldo inicial Q1,000, para contratar servicios sin transacciones reales.

## Criterios de aceptación
- [ ] Campos estándar y validación manual Luhn; números inválidos se rechazan.
- [ ] Saldo inicial de Q1,000 y fondos insuficientes rechazados; pago aprobado descuenta lo correspondiente.
- [ ] Se usan datos ficticios y no se conserva CVV ni número completo.

## Tareas vinculadas
- FIX-025 | Implementar tarjeta simulada, saldo Q1,000 y Luhn manual

Responsable: José Jorge García Chacón — 201602828
Sprint: 2
Prioridad: P0
Fecha límite: 23/12/2026
Tipo: Historia de usuario

## HU-021 | Método de pago alternativo

## Historia de usuario
Como cliente, quiero usar un segundo método de pago simulado, para tener una opción distinta a tarjeta.

## Criterios de aceptación
- [ ] Wallet o transferencia simulada según decisión de equipo.
- [ ] El sistema registra resultado y rechaza operaciones inválidas.
- [ ] Cuando falla no se crea la orden ni se altera saldo indebidamente.

## Tareas vinculadas
- FIX-026 | Implementar segundo método de pago simulado

Responsable: José Jorge García Chacón — 201602828
Sprint: 2
Prioridad: P1
Fecha límite: 23/12/2026
Tipo: Historia de usuario

## HU-022 | Confirmación de orden y reparto del cobro

## Historia de usuario
Como cliente, quiero confirmar mi carrito mediante un pago exitoso, para obtener mis órdenes y citas con certeza.

## Criterios de aceptación
- [ ] Orden sólo se confirma si el pago se procesa; se registra resultado visible.
- [ ] Stock, citas, pago y descuento se actualizan atómicamente; no hay órdenes duplicadas.
- [ ] El reparto por orden es 85% proveedor y 15% FIXHUB, reflejado en consultas y reportes.

## Tareas vinculadas
- FIX-027 | Integrar checkout, confirmación, stock y comisión 85/15

Responsable: José Jorge García Chacón — 201602828
Sprint: 2
Prioridad: P0
Fecha límite: 23/12/2026
Tipo: Historia de usuario

## HU-023 | Historial de órdenes

## Historia de usuario
Como cliente, quiero consultar todas mis órdenes y su estado actual, para dar seguimiento a mis contrataciones.

## Criterios de aceptación
- [ ] Veo activas, en proceso, completadas y canceladas con detalle.
- [ ] El estado concuerda con acciones del proveedor.
- [ ] Sólo tengo acceso a mis propias órdenes.

## Tareas vinculadas
- FIX-028 | Implementar historial de órdenes del cliente

Responsable: Rene Alejandro Yuman Barco — 202307687
Sprint: 2
Prioridad: P1
Fecha límite: 23/12/2026
Tipo: Historia de usuario

## HU-024 | Cancelación anticipada y reembolso

## Historia de usuario
Como cliente, quiero cancelar una cita hasta 24 horas antes y conocer el resultado del reembolso, para gestionar imprevistos sin perder control de mis datos y dinero simulado.

## Criterios de aceptación
- [ ] Cancelación permitida con al menos 24 h de anticipación y denegada si faltan menos de 24 h.
- [ ] La orden cambia de estado, se notifica y se aplica reembolso simulado según política acordada.
- [ ] No se duplican reembolsos; disponibilidad y reportes se actualizan.

## Tareas vinculadas
- FIX-029 | Implementar cancelación de cliente y reembolso

Responsable: Rene Alejandro Yuman Barco — 202307687
Sprint: 2
Prioridad: P0
Fecha límite: 26/12/2026
Tipo: Historia de usuario

## HU-025 | Calificación y reseña posterior al servicio

## Historia de usuario
Como cliente, quiero calificar y escribir una reseña después de un servicio completado, para compartir mi experiencia con otros clientes.

## Criterios de aceptación
- [ ] Sólo puedo reseñar órdenes propias completadas.
- [ ] Calificación y comentario válidos se guardan; duplicados se controlan.
- [ ] Reseña aparece al proveedor y alimenta la calificación usada en recomendaciones.

## Tareas vinculadas
- FIX-030 | Implementar calificaciones y reseñas del cliente

Responsable: Rene Alejandro Yuman Barco — 202307687
Sprint: 2
Prioridad: P1
Fecha límite: 26/12/2026
Tipo: Historia de usuario

## HU-026 | Reporte de incidentes con evidencia

## Historia de usuario
Como cliente, quiero reportar un problema adjuntando evidencia y consultar su estado, para obtener seguimiento del incidente.

## Criterios de aceptación
- [ ] Reporte asociado a una orden/servicio propio y evidencia válida.
- [ ] Puedo consultar los estados Enviado, En revisión, Aceptado y Rechazado.
- [ ] Información y archivos se restringen a actores autorizados.

## Tareas vinculadas
- FIX-031 | Implementar reportes de incidentes y evidencia

Responsable: Carlos Alejandro Rosales Medina — 201901657
Sprint: 2
Prioridad: P1
Fecha límite: 23/12/2026
Tipo: Historia de usuario

## HU-027 | Canje de cupones de descuento

## Historia de usuario
Como cliente, quiero aplicar un cupón vigente a mi compra, para obtener el descuento ofrecido por el proveedor.

## Criterios de aceptación
- [ ] Cupón válido y aplicable modifica el total antes del pago.
- [ ] Cupón vencido, inactivo o no aplicable se rechaza con mensaje.
- [ ] Descuento validado por servidor y reflejado en la orden.

## Tareas vinculadas
- FIX-032 | Implementar canje de cupones

Responsable: José Jorge García Chacón — 201602828
Sprint: 2
Prioridad: P1
Fecha límite: 26/12/2026
Tipo: Historia de usuario

## HU-028 | Edición del perfil del cliente

## Historia de usuario
Como cliente, quiero actualizar mis datos de contacto y dirección de atención, para mantener mi información correcta.

## Criterios de aceptación
- [ ] Puedo editar datos básicos autorizados y guardar cambios.
- [ ] Correo permanece fijo salvo justificación controlada; no se modifica accidentalmente.
- [ ] Validaciones claras y acceso sólo a mi perfil.

## Tareas vinculadas
- FIX-033 | Implementar edición del perfil cliente

Responsable: Carlos Alejandro Rosales Medina — 201901657
Sprint: 2
Prioridad: P1
Fecha límite: 22/12/2026
Tipo: Historia de usuario

## HU-029 | Veto de usuarios

## Historia de usuario
Como administrador, quiero vetar usuarios indicando un motivo, para restringir acceso de cuentas que incumplen las reglas.

## Criterios de aceptación
- [ ] Selecciono usuario, registro motivo obligatorio y aplico veto.
- [ ] Usuario vetado ve el aviso al intentar entrar y no puede operar.
- [ ] No existe módulo de apelaciones; queda trazabilidad administrativa.

## Tareas vinculadas
- FIX-034 | Implementar veto y aviso al usuario

Responsable: Carlos Alejandro Rosales Medina — 201901657
Sprint: 2
Prioridad: P0
Fecha límite: 22/12/2026
Tipo: Historia de usuario

## HU-030 | Moderación de incidentes y sanciones

## Historia de usuario
Como administrador, quiero revisar incidentes y aplicar suspensiones temporales o vetos permanentes, para resolver reportes y proteger la plataforma.

## Criterios de aceptación
- [ ] Veo incidentes, evidencia y estados requeridos: Enviado, En revisión, Aceptado, Rechazado.
- [ ] Puedo actualizar estado y aplicar sanciones con motivo.
- [ ] Suspensión temporal bloquea durante su vigencia; veto permanente aplica restricciones y queda registrado.

## Tareas vinculadas
- FIX-035 | Implementar moderación y sanciones administrativas

Responsable: Carlos Alejandro Rosales Medina — 201901657
Sprint: 2
Prioridad: P1
Fecha límite: 23/12/2026
Tipo: Historia de usuario

## HU-031 | Catálogo general administrativo

## Historia de usuario
Como administrador, quiero consultar todos los servicios y kits con filtros geográficos y de proveedor, para supervisar oferta y disponibilidad.

## Criterios de aceptación
- [ ] Veo catálogo general con filtros de zona, especialidad y proveedor.
- [ ] Puedo distinguir estados de los artículos; resultados coherentes.
- [ ] Vista restringida a administrador.

## Tareas vinculadas
- FIX-036 | Implementar catálogo general del administrador

Responsable: Carlos Alejandro Rosales Medina — 201901657
Sprint: 2
Prioridad: P1
Fecha límite: 22/12/2026
Tipo: Historia de usuario

## HU-032 | Reporte de registro y estado de usuarios

## Historia de usuario
Como administrador, quiero visualizar y descargar un PDF de registros y estados, para supervisar el crecimiento y la situación de cuentas.

## Criterios de aceptación
- [ ] Incluye clientes verificados, proveedores solicitados/aceptados/rechazados y vetados.
- [ ] Vista y PDF muestran cifras coherentes con registros.
- [ ] Descarga autorizada y legible.

## Tareas vinculadas
- FIX-037 | Implementar reporte PDF de registro y estado de usuarios

Responsable: Carlos Alejandro Rosales Medina — 201901657
Sprint: 2
Prioridad: P1
Fecha límite: 26/12/2026
Tipo: Historia de usuario

## HU-033 | Gráfica y PDF de ingresos de plataforma

## Historia de usuario
Como administrador, quiero consultar ingresos por tipo de servicio o kit con la comisión del 15%, para conocer el rendimiento económico de FIXHUB.

## Criterios de aceptación
- [ ] Gráfica distingue servicios y kits e ingreso de plataforma.
- [ ] Los totales corresponden a pagos y política de reembolso documentada.
- [ ] Puedo visualizar y descargar reporte PDF.

## Tareas vinculadas
- FIX-038 | Implementar gráfica y PDF de ingresos de FIXHUB

Responsable: José Jorge García Chacón — 201602828
Sprint: 2
Prioridad: P1
Fecha límite: 26/12/2026
Tipo: Historia de usuario

## HU-034 | Gráfica y PDF de demanda por zona y especialidad

## Historia de usuario
Como administrador, quiero identificar las especialidades y zonas con más demanda, para orientar las decisiones de oferta y crecimiento.

## Criterios de aceptación
- [ ] Gráfica presenta volumen agrupado por zona y especialidad.
- [ ] Datos consistentes con el criterio de demanda documentado.
- [ ] Puedo visualizar y descargar PDF.

## Tareas vinculadas
- FIX-039 | Implementar gráfica y PDF de demanda por especialidad y zona

Responsable: Rene Alejandro Yuman Barco — 202307687
Sprint: 2
Prioridad: P1
Fecha límite: 26/12/2026
Tipo: Historia de usuario

## HU-035 | Reporte de historial global de órdenes

## Historia de usuario
Como administrador, quiero visualizar y descargar el historial de órdenes activas, completadas y canceladas, para supervisar operaciones de la plataforma.

## Criterios de aceptación
- [ ] Incluye historial global y estados requeridos.
- [ ] Datos reflejan órdenes y sus estados reales.
- [ ] Reporte en pantalla y descargable en PDF.

## Tareas vinculadas
- FIX-040 | Implementar reporte PDF de historial de órdenes

Responsable: Rene Alejandro Yuman Barco — 202307687
Sprint: 2
Prioridad: P1
Fecha límite: 26/12/2026
Tipo: Historia de usuario

## HU-036 | Reporte de incidentes por estado

## Historia de usuario
Como administrador, quiero visualizar y descargar un resumen de incidentes, para evaluar el seguimiento de incidencias.

## Criterios de aceptación
- [ ] Clasifica Enviado, En revisión, Aceptado y Rechazado.
- [ ] Conteo coherente con reportes registrados.
- [ ] Vista y PDF descargable sólo por administrador.

## Tareas vinculadas
- FIX-041 | Implementar reporte PDF de incidentes por estado

Responsable: Carlos Alejandro Rosales Medina — 201901657
Sprint: 2
Prioridad: P1
Fecha límite: 26/12/2026
Tipo: Historia de usuario
