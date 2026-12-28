# Casos de uso y diagramas finales

## Diagrama de casos de uso (agrupación por actor)

```mermaid
flowchart LR
 C([Cliente]) --> A[Registro, correo y login]
 P([Proveedor]) --> A
 M([Administrador]) --> B[Login y 2FA]
 C --> D[Buscar, filtrar y Top 3]
 C --> E[Carrito, reservar y pagar]
 C --> F[Historial, cancelar y reseñar]
 C --> G[Incidentes y perfil]
 P --> H[Catálogo individual y CSV]
 P --> I[Agenda, estados y cancelación]
 P --> J[Reseñas, cupones y analítica]
 M --> K[Aprobar, editar y registrar usuarios]
 M --> L[Vetar, suspender y moderar]
 M --> N[Catálogo general y cinco reportes]
 E --> O[Validar saldo, Luhn y disponibilidad]
 F --> R[Reembolso y reversión]
```


## Secuencia checkout

```mermaid
sequenceDiagram
 actor C as Cliente
 participant UI as React
 participant API as Fastify
 participant DB as PostgreSQL
 C->>UI: Elegir servicio, fecha y cupón
 UI->>API: PUT cart item
 API->>DB: Validar usuario, artículo, horario
 DB-->>API: Carrito guardado
 C->>UI: Confirmar pago simulado
 UI->>API: POST checkout con idempotency key
 API->>DB: BEGIN bloquear cliente, artículos y saldo
 API->>API: Luhn o wallet calcular descuento
 API->>DB: Debitar, crear orden y cita, comisión, stock
 alt Conflicto, saldo o stock
  DB-->>API: Rechazo
  API->>DB: ROLLBACK
  API-->>UI: Error y carrito conservado
 else Éxito
  API->>DB: Registrar canje, limpiar carrito, COMMIT
  API-->>UI: Órdenes confirmadas
 end
```

## Secuencia cancelación y moderación

```mermaid
sequenceDiagram
 actor C as Cliente
 participant API
 participant DB
 actor P as Proveedor
 actor M as Administrador
 C->>API: Cancelar orden propia
 API->>DB: Bloquear orden validar 24h
 DB-->>API: Estado y pago
 API->>DB: Reembolso, stock, cita y comisión en transacción
 API-->>C: Resultado
 P->>API: Cancelación de emergencia
 API->>DB: Misma operación transaccional
 API-->>C: Correo de aviso si transporte disponible
 C->>API: Enviar incidente y evidencia
 API->>DB: Guardar incidente y archivo
 M->>API: Revisar y resolver
 API->>DB: Estado, sanción, revocación de sesiones
```

## Diagrama de componentes

```mermaid
flowchart TB
 U[Navegador] --> F[React Router + vistas React/Vite]
 F --> N[Nginx proxy /api]
 N --> B[Fastify REST]
 B --> Auth[Auth: sesión JWT, roles, tokens]
 B --> Cat[Catálogo y agenda de proveedor]
 B --> Shop[Market, carrito, checkout, órdenes]
 B --> Mod[Perfil, incidentes y moderación]
 B --> Ana[Reportes y PDF]
 Auth --> DB[(PostgreSQL)]
 Cat --> DB
 Shop --> DB
 Mod --> DB
 Ana --> DB
 Auth --> Mail[Mailpit local / Gmail API HTTPS en nube]
 Cat --> Mail
```

## Diagrama de despliegue

```mermaid
flowchart LR
 subgraph Local["Docker Compose local"]
  L1[Nginx frontend :8080]
  L2[Fastify backend :3000]
  L3[(PostgreSQL 17 con volumen)]
  L4[Mailpit :8025 / SMTP 1025]
  L1 --> L2 --> L3
  L2 --> L4
 end
 subgraph Render["Render, misma región"]
  R1[Web Service Docker frontend]
  R2[Web Service Docker backend]
  R3[(Render PostgreSQL)]
  R1 -->|HTTPS público proxy| R2
  R2 -->|Red de datos privada| R3
 end
 Browser -->|HTTPS| R1
 R2 -->|HTTPS OAuth y envío| Gmail[Gmail API]
 GitHub -->|Push main| Actions[Build / Test / Deploy]
 Actions -->|SHA exacto| R2
 Actions -->|SHA exacto| R1
```

## DER (esquema final)

```mermaid
erDiagram
 USERS ||--o| CLIENT_PROFILES : tiene
 USERS ||--o| PROVIDER_PROFILES : tiene
 USERS ||--o| ADMIN_PROFILES : tiene
 USERS ||--o{ SESSIONS : utiliza
 USERS ||--o{ VERIFICATION_TOKENS : recibe
 USERS ||--o{ FILES : posee
 ZONES ||--o{ PROVIDER_PROFILES : cubre
 SPECIALTIES ||--o{ PROVIDER_PROFILES : ejerce
 PROVIDER_PROFILES ||--o{ CATALOG_ITEMS : publica
 ZONES ||--o{ CATALOG_ITEMS : ubica
 SPECIALTIES ||--o{ CATALOG_ITEMS : clasifica
 FILES ||--o{ CATALOG_ITEMS : foto
 CLIENT_PROFILES ||--o{ CART_ITEMS : guarda
 CATALOG_ITEMS ||--o{ CART_ITEMS : incluye
 CLIENT_PROFILES ||--o{ ORDERS : contrata
 PROVIDER_PROFILES ||--o{ ORDERS : atiende
 ORDERS ||--o{ ORDER_ITEMS : detalle
 CATALOG_ITEMS ||--o{ ORDER_ITEMS : referencia
 ORDERS ||--o{ APPOINTMENTS : agenda
 ORDERS ||--o| PAYMENTS : paga
 CLIENT_PROFILES ||--o{ PAYMENT_ACCOUNTS : dispone
 PAYMENT_ACCOUNTS ||--o{ PAYMENTS : debita
 ORDERS ||--o| COMMISSIONS : reparte
 PROVIDER_PROFILES ||--o{ COUPONS : emite
 COUPONS ||--o{ COUPON_REDEMPTIONS : canje
 CLIENT_PROFILES ||--o{ COUPON_REDEMPTIONS : utiliza
 ORDERS ||--o| REVIEWS : califica
 REVIEWS ||--o| REVIEW_REPLIES : responde
 ORDERS ||--o{ INCIDENTS : registra
 INCIDENTS ||--o{ INCIDENT_EVIDENCE : documenta
 FILES ||--o{ INCIDENT_EVIDENCE : adjunta
 USERS ||--o{ USER_SANCTIONS : recibe
 INCIDENTS o|--o{ USER_SANCTIONS : origina
```

