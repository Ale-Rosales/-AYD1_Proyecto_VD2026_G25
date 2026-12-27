# Secuencias — proveedor

~~~mermaid
sequenceDiagram
 actor Proveedor
 participant UI as React
 participant API as Fastify
 participant DB as PostgreSQL
 Proveedor->>UI: Selecciona CSV e imágenes
 UI->>API: Multipart con cookie
 API->>DB: Verificar sesión y aprobación
 API->>API: Validar encabezado, filas y fotos
 API->>DB: Iniciar transacción, comprobar referencias e insertar lote
 alt Todas válidas
 DB-->>API: COMMIT
 API-->>UI: Cantidad importada
 else Falla
 DB-->>API: ROLLBACK
 API-->>UI: Error con fila
 end
~~~

~~~mermaid
sequenceDiagram
 actor Proveedor
 participant API
 participant DB
 participant Mail
 Proveedor->>API: Cancelar orden propia + motivo
 API->>DB: Validar sesión, bloquear y comprobar estado
 API->>DB: Cancelar orden/cita, revertir comisión de fixture
 API->>Mail: Notificar cliente
 API->>DB: COMMIT
 API-->>Proveedor: Confirmación
~~~

