# Rene — Sprint 1: catálogo, agenda y reseñas

| Tarjeta | Criterio | Evidencia real pendiente de registrar |
|---|---|---|
| FIX-013 | Formulario con campos completos y foto | |
| FIX-014 | CSV con plantilla, imágenes y rollback | |
| FIX-015 | Edición y suspensión reversible | |
| FIX-016 | Stock, propietario, foto y eliminación lógica | |
| FIX-017 | Calendario, estados y cancelación notificada | |
| FIX-018 | Calificaciones, comentarios y respuesta | |

## Manual de usuario
El proveedor aprobado entra al panel y abre el catálogo. Allí puede registrar un servicio o kit, descargar la plantilla CSV y cargar los datos junto con las fotos. También puede editar, pausar, volver a activar o eliminar un producto.

En la agenda puede ver las citas y órdenes. Puede iniciar o terminar una cita, o cancelarla por una emergencia escribiendo el motivo.

En reseñas puede leer los comentarios y escribir una respuesta. Los datos de la agenda usados en esta primera entrega son de prueba y no representan compras reales.

## Justificación
La carga de CSV acepta comillas, la marca especial al inicio del archivo y distintos separadores. Los datos se revisan y guardan juntos para evitar registros incompletos. La información se guarda en PostgreSQL y las relaciones de la base de datos se verifican.

El calendario usa CSS Grid y no necesita librerías adicionales. También tiene una lista de texto para facilitar su lectura. Las fechas usan la zona horaria America/Guatemala.

La base de datos impide que haya citas activas al mismo tiempo en un periodo ocupado. En el segundo sprint se agregará el pago y se pedirá reservar con 24 horas de anticipación.

## Facilidad de uso
Se muestran mensajes mientras se carga la pantalla y cuando una acción termina. Los precios usan quetzales, las fechas son locales y los textos están en español.

El usuario puede cancelar una edición o volver a activar un producto. Los formularios siguen el mismo diseño. Antes de guardar se revisa el stock y la duración. Eliminar exige una confirmación.

Las etiquetas indican qué dato se solicita y se incluye un ejemplo de CSV. Si hay un error, el mensaje muestra la fila o la acción afectada. Faltan las capturas de las pantallas reales y la revisión de navegación con el teclado.

## Evidencia y aportes
Falta guardar los resultados de las pruebas unitarias y de las rutas, la prueba con Docker, las pruebas del propietario, el CSV inválido y el correo de cancelación.

También falta registrar las ramas, las solicitudes de cambios, las incidencias y la participación en Scrum. El modelo de la base de datos, los diagramas de secuencia y los prototipos se deben incluir en el documento común coordinado por José Jorge.
