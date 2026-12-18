# Casos de uso — análisis inicial

| Actor | Casos de uso principales |
|---|---|
| Cliente | UC01 Registrarse y verificar correo; UC02 iniciar sesión; UC08 buscar y reservar; UC09 pagar; UC10 consultar/cancelar, reseñar y reportar |
| Proveedor | UC01 registrarse, verificar y esperar aprobación; UC02 iniciar sesión; UC05 administrar catálogo/CSV; UC06 gestionar agenda y reseñas; UC07 cupones y reportes |
| Administrador | UC03 iniciar sesión 2FA; UC04 aprobar/rechazar, editar usuarios y crear admin; UC11 moderar y generar reportes |
## UC01 — Registro
Precondición: correo no registrado. Flujo: diligenciar campos y confirmaciones → servidor valida → persiste identidad/perfil → envía código → usuario verifica. Alternativas: correo duplicado, código vencido o incorrecto, foto inválida. Postcondición: correo verificado; proveedor pendiente hasta resolución.

## UC03 — Acceso administrativo
Precondición: admin creado por bootstrap o panel. Flujo: contraseña correcta → token al correo → código válido antes de 120 s → cookie y sesión → panel. Alternativas: contraseña/token incorrectos, token usado; no concede sesión.

## UC04 — Resolver solicitud
Precondición: admin autenticado, proveedor pendiente y verificado. Flujo: abrir solicitud y foto → aprobar o rechazar con motivo → persistir resolución y enviar correo. Alternativa: ya resuelta o transporte de correo falla; notificar error. Postcondición: aprobado con acceso o rechazado bloqueado.
## UC05/06 — Operación proveedor
Precondición: proveedor aprobado. Seleccionar catálogo, registrar/editar/importar, gestionar estado; consultar agenda, iniciar/completar o cancelar con notificación; leer/responder reseñas. Alternativas: campo o archivo inválido, propiedad ajena, transición inválida. Postcondición: cambios persistentes.

## Casos previstos Sprint 2
UC08 filtrar y destacar Top 3, reservar disponible; UC09 carrito persistente y pago simulado transaccional; UC10 historial, cancelación, reseña e incidente; UC11 moderación, sanciones y reportes PDF. Se amplían con secuencias de implementación en el segundo entregable.
