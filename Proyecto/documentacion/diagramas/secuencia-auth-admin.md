# Secuencias de autenticación y administración

~~~mermaid
sequenceDiagram
 actor Usuario
 participant UI as React
 participant API as Fastify
 participant DB as PostgreSQL
 participant Mail as Correo
 Usuario->>UI: Registro
 UI->>API: Datos, confirmaciones, foto si proveedor
 API->>DB: Transacción de identidad y perfil
 API->>DB: HMAC desafío y expiración
 API->>Mail: Código de verificación
 Usuario->>UI: Código recibido
 UI->>API: ID desafío + código
 API->>DB: Bloquear, validar, consumir y verificar correo
 API-->>UI: Verificado
~~~
~~~mermaid
sequenceDiagram
 actor Admin
 participant API
 participant DB
 participant Mail
 Admin->>API: Login
 API->>DB: Validar contraseña y crear desafío 120 s
 API->>Mail: Enviar 2FA
 Admin->>API: Código y desafío
 API->>DB: Consumir token y crear sesión
 API-->>Admin: Cookie HttpOnly
 Admin->>API: Aprobar/rechazar proveedor
 API->>DB: Validar sesión y bloquear solicitud
 API->>Mail: Notificar resolución
 API->>DB: Confirmar transacción
 API-->>Admin: Resultado
~~~
