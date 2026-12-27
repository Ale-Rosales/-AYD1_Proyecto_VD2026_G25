# Diseño del sistema y arquitectura

Estos diagramas representan el contrato reconstruido de las guías; contrastar nombres con las migraciones del repositorio real. Los futuros módulos de cliente/pago están planificados, no afirmar que existen en S1.

## Componentes

```mermaid
flowchart LR
  UI[React 19 / Vite] --> N[Nginx]
  N -->|API JSON y PDF| API[Fastify / TypeScript]
  API --> AUTH[Auth y administración]
  API --> CAT[Catálogo y CSV]
  API --> AG[Agenda y reseñas]
  API --> CUP[Cupones]
  API --> REP[Reportes proveedor]
  AUTH --> DB[(PostgreSQL)]
  CAT --> DB
  AG --> DB
  CUP --> DB
  REP --> DB
  AUTH --> MAIL[SMTP / Mailpit]
  AG --> MAIL
```

## Clases de dominio (conceptuales, implementación modular con funciones TypeScript)

```mermaid
classDiagram
  class User {
    +UUID id
    +string email
    +Role role
    +AccountStatus accountStatus
  }
  class ClientProfile
  class ProviderProfile {
    +string displayName
    +ApprovalStatus approvalStatus
  }
  class AdminProfile
  class CatalogItem {
    +UUID id
    +string name
    +int priceCents
    +int stock
    +string status
  }
  class Order {
    +UUID id
    +int totalCents
    +string status
  }
  class Appointment
  class Commission {
    +int providerCents
    +int platformCents
  }
  class Review
  class Incident
  class Coupon {
    +string code
    +int discountPercent
    +date startsOn
    +date endsOn
    +bool enabled
  }
  User "1" -- "0..1" ClientProfile
  User "1" -- "0..1" ProviderProfile
  User "1" -- "0..1" AdminProfile
  ProviderProfile "1" -- "*" CatalogItem
  ProviderProfile "1" -- "*" Coupon
  ProviderProfile "1" -- "*" Order
  ClientProfile "1" -- "*" Order
  Order "1" -- "*" Appointment
  Order "1" -- "0..1" Commission
  Order "1" -- "0..1" Review
  Order "1" -- "*" Incident
```

## DER físico (relaciones principales de S1)

```mermaid
erDiagram
 USERS ||--o| CLIENT_PROFILES : has
 USERS ||--o| PROVIDER_PROFILES : has
 USERS ||--o| ADMIN_PROFILES : has
 USERS ||--o{ SESSIONS : owns
 USERS ||--o{ VERIFICATION_TOKENS : receives
 USERS ||--o{ FILES : owns
 ZONES ||--o{ PROVIDER_PROFILES : covers
 SPECIALTIES ||--o{ PROVIDER_PROFILES : specializes
 FILES ||--o{ PROVIDER_PROFILES : photo
 PROVIDER_PROFILES ||--o{ CATALOG_ITEMS : offers
 ZONES ||--o{ CATALOG_ITEMS : covers
 SPECIALTIES ||--o{ CATALOG_ITEMS : categorizes
 FILES ||--o{ CATALOG_ITEMS : photo
 PROVIDER_PROFILES ||--o{ ORDERS : receives
 CLIENT_PROFILES ||--o{ ORDERS : contracts
 ORDERS ||--o{ ORDER_ITEMS : contains
 CATALOG_ITEMS ||--o{ ORDER_ITEMS : references
 ORDERS ||--o{ APPOINTMENTS : schedules
 PROVIDER_PROFILES ||--o{ APPOINTMENTS : attends
 ORDERS ||--o| COMMISSIONS : distributes
 ORDERS ||--o| REVIEWS : receives
 REVIEWS ||--o| REVIEW_REPLIES : reply
 ORDERS ||--o{ INCIDENTS : reports
 PROVIDER_PROFILES ||--o{ COUPONS : creates
 USERS {
  uuid id PK
  string email UK
  string role
  string account_status
  timestamp email_verified_at
 }
 COUPONS {
  uuid id PK
  uuid provider_id FK
  string code UK
  int discount_percent
  date starts_on
  date ends_on
  boolean enabled
 }
 ORDERS {
  uuid id PK
  uuid provider_id FK
  uuid client_id FK
  int total_cents
  string status
 }
 COMMISSIONS {
  uuid order_id PK
  int provider_cents
  int platform_cents
  timestamp reversed_at
 }
```

## Secuencia: registro y aprobación proveedor

```mermaid
sequenceDiagram
 actor P as Proveedor
 participant UI as Frontend
 participant API as API auth y admin
 participant DB as PostgreSQL
 participant Mail as SMTP/Mailpit
 P->>UI: Completa alta
 UI->>API: Registro y fotografía
 API->>DB: Guarda usuario y perfil pendiente
 API->>Mail: Envía token
 P->>UI: Introduce código
 UI->>API: Verifica token
 API->>DB: Marca correo verificado
 actor A as Admin
 A->>API: Login y token 2FA válido
 A->>API: Aprobar o rechazar
 API->>DB: Actualizar estado
 API->>Mail: Notificar resolución
```

## Secuencia: catálogo / agenda

```mermaid
sequenceDiagram
 actor P as Proveedor
 participant UI as React
 participant API as API catálogo/agenda
 participant DB as PostgreSQL
 participant M as SMTP
 P->>UI: Formulario o CSV
 UI->>API: Enviar datos/fotos
 API->>API: Validar rol y datos
 API->>DB: Persistir artículos propios
 P->>UI: Consultar agenda
 UI->>API: Mes seleccionado
 API->>DB: Leer citas propias
 P->>UI: Cancelación de emergencia
 UI->>API: Enviar motivo
 API->>DB: Cancelar orden/cita y revertir comisión
 API->>M: Notificar al cliente
```

## Secuencia: cupón y reportes PDF

```mermaid
sequenceDiagram
 actor P as Proveedor
 participant UI as React
 participant API as Fastify
 participant DB as PostgreSQL
 P->>UI: Crear cupón
 UI->>API: Código, porcentaje y vigencia
 API->>API: Validar sesión, rol y datos
 API->>DB: Insertar cupón propio y único
 DB-->>API: Cupón persistido
 API-->>UI: Estado vigente/programado
 P->>UI: Consultar ganancias y PDF
 UI->>API: GET reporte o PDF
 API->>DB: Consultar órdenes/comisiones propias
 DB-->>API: Filas y agregados
 API-->>UI: JSON o PDF paginado
```

## Despliegue S1 local

```mermaid
flowchart TB
 B[Navegador localhost:8080] --> F[Contenedor frontend / Nginx :80]
 F --> API[Contenedor backend :3000]
 API --> DB[(Contenedor PostgreSQL :5432)]
 DB --> V[(Volumen persistente)]
 API --> M[Mailpit SMTP :1025]
 U[Navegador localhost:8025] --> M
```

S2: despliegue planificado del frontend/backend en Docker en nube, PostgreSQL gestionada o contenedor persistente, HTTPS, SMTP real configurable y GitHub Actions Build/Test/Deploy por push a main. No presentar ese despliegue como ejecutado.
