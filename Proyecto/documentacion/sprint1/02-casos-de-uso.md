# Casos de uso del sistema


| Caso | Actor | Precondición | Flujo principal | Alternativa y resultado |
|---|---|---|---|---|
| CU01 | Cliente | Correo no registrado | Completa datos, confirma contraseña, recibe código, verifica, login | Duplicado/token erróneo: informar y no habilitar |
| CU02 | Proveedor | No registrado | Alta con foto, token, solicitud, revisión admin | Pendiente/rechazado: aviso, sin acceso operativo |
| CU03 | Admin | Cuenta creada por admin autorizado o inicial | Login, recibe token, verifica dentro de 120 s | Token vencido/error: denegar acceso |
| CU04 | Admin | Sesión admin | Listar solicitudes, aprobar/rechazar, notificar, filtrar y editar usuarios, registrar admin | Datos inválidos o rol incorrecto: rechazar |
| CU05 | Proveedor | Verificado y aprobado | Crear servicio/kit, importar CSV y consultar catálogo | Filas/foto inválidas: informar; sin altas indebidas |
| CU06 | Proveedor | Artículo propio | Editar/suspender/reactivar/eliminar lógicamente | Otro propietario: denegar |
| CU07 | Proveedor | Orden propia | Consultar agenda, avanzar estado o cancelar emergencia | Estado no permitido: rechazar; cancelación revierte comisión y notifica |
| CU08 | Proveedor | Reseña propia | Consultar y responder | Reseña ajena: no accesible |
| CU09 | Proveedor | Sesión operativa | Crear código, descuento y vigencia; habilitar/deshabilitar | Código duplicado o fecha inválida: rechazar |
| CU10 | Proveedor | Sesión operativa | Consultar ganancias/clientes/incidentes, filtrar fechas y descargar dos PDF | Sin registros: informar; datos ajenos: denegar |
| CU11 | Cliente (S2) | Sesión cliente | Buscar, Top 3, carrito, reserva y pago simulado | Sin stock, traslape, Luhn/fondos inválidos: no confirmar |
| CU12 | Cliente (S2) | Orden propia | Consultar historial, cancelar con anticipación, reseñar/reportar, canjear y editar perfil | Orden/acción inválida: rechazar |
| CU13 | Admin (S2) | Sesión admin | Vetar, moderar reportes, consultar catálogo y descargar 5 PDF | Falta permiso/motivo: rechazar |
