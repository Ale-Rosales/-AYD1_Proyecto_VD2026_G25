# Diseño de interfaces y evaluación heurística

## 1. Diseño de las interfaces

Se mantuvo una interfaz uniforme entre los tres roles, con un encabezado común, navegación por módulos y formularios con etiquetas. La presentación prioriza la información necesaria para operar el sistema.

| Vista | Composición y funcionamiento |
|---|---|
| Autenticación | Formulario de acceso, registro, verificación de correo y segundo factor administrativo. |
| Cliente | Menú de inicio, catálogo, carrito, órdenes, perfil e incidentes. |
| Catálogo | Filtros de búsqueda, tarjetas de servicios y kits, precios, disponibilidad y acceso al carrito. |
| Carrito | Resumen de artículos, modificación de cantidades o citas, aplicación de cupones, total y selección del método de pago. |
| Órdenes | Historial con estados y acciones asociadas a la cancelación, calificación y seguimiento. |
| Perfil e incidentes | Formularios para actualizar información y registrar inconformidades relacionadas con una orden. |
| Proveedor | Gestión de catálogo individual y CSV, agenda, cupones, reseñas y consultas. |
| Administrador | Gestión de solicitudes, usuarios, moderación, catálogo general y reportes. |

## 2. Heurísticas de Nielsen

La evaluación se centra en las decisiones de interfaz y los mecanismos de interacción contemplados por la aplicación.

| Heurística | Aplicación en FIXHUB |
|---|---|
| H1. Visibilidad del estado del sistema | Mensajes de validación, estado de sesión, total del carrito, saldo y estado de órdenes. |
| H2. Correspondencia con el mundo real | Terminología en español, moneda en quetzales y conceptos habituales como citas, servicios y órdenes. |
| H3. Control y libertad | Cierre de sesión, eliminación de artículos, cambios de fecha y cancelaciones sujetas a las reglas del sistema. |
| H4. Consistencia y estándares | Encabezado, botones, formularios y navegación con una estructura común. |
| H5. Prevención de errores | Validación de formularios, vigencia de cupones, disponibilidad de citas, saldo y algoritmo de Luhn. |
| H6. Reconocimiento antes que memorización | Opciones visibles en la navegación, etiquetas en los campos y descripción de artículos. |
| H7. Flexibilidad y eficiencia | Filtros de catálogo, carga masiva CSV y consultas por criterios. |
| H8. Diseño estético y minimalista | Distribución por paneles, jerarquía visual y ausencia de información ajena a la operación. |
| H9. Reconocimiento y recuperación de errores | Mensajes de datos inválidos, restricciones de pago y errores asociados a las solicitudes. |
| H10. Ayuda y documentación | Manuales por tipo de usuario y documentación técnica accesible desde el repositorio. |

## 3. Revisión funcional de la interfaz

Durante la integración se observó que el inicio del cliente conservaba la pantalla básica del Sprint 1. La navegación del Sprint 2 fue recuperada mediante la conexión de las rutas y posteriormente se accedió al flujo del carrito y pago.

La comprobación del carrito permitió identificar el total a pagar y los saldos disponibles. El sistema rechazó los datos de una tarjeta inválida y se realizó una segunda operación con datos de prueba válidos.

La revisión cuenta con las siguientes capturas:

- [Carrito persistente](../evidencias/sprint2/jose/03-carrito-persistente.png).
- [Validación de tarjeta rechazada](../evidencias/sprint2/jose/04-luhn-rechazado.png).
- [Pago con tarjeta](../evidencias/sprint2/jose/06-pago-tarjeta.png).

La evaluación de diseño no equivale a una certificación de accesibilidad. Las capturas disponibles corresponden a la revisión funcional; no se registró una auditoría independiente de contraste, teclado o resoluciones móviles para todas las vistas.
