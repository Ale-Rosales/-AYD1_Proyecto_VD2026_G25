# DER — modelo implementado hasta agenda del Sprint 1

El SQL de migraciones contiene PK, FK, checks y restricciones completas. El siguiente diagrama representa cardinalidades.

~~~mermaid
erDiagram
 USERS ||--o| CLIENT_PROFILES : posee
 USERS ||--o| PROVIDER_PROFILES : posee
 USERS ||--o| ADMIN_PROFILES : posee
 USERS ||--o{ VERIFICATION_TOKENS : verifica
 USERS ||--o{ SESSIONS : autentica
 USERS ||--o{ FILES : carga
 ZONES ||--o{ PROVIDER_PROFILES : cubre
 SPECIALTIES ||--o{ PROVIDER_PROFILES : clasifica
 PROVIDER_PROFILES ||--o{ CATALOG_ITEMS : publica
 ZONES ||--o{ CATALOG_ITEMS : cubre
 SPECIALTIES ||--o{ CATALOG_ITEMS : clasifica
 FILES ||--o{ CATALOG_ITEMS : fotografia
 CLIENT_PROFILES ||--o{ ORDERS : contrata
 PROVIDER_PROFILES ||--o{ ORDERS : atiende
 ORDERS ||--o{ ORDER_ITEMS : detalla
 CATALOG_ITEMS ||--o{ ORDER_ITEMS : referencia
 ORDERS ||--o{ APPOINTMENTS : agenda
 ORDERS ||--o| COMMISSIONS : distribuye
 ORDERS ||--o| REVIEWS : recibe
 REVIEWS ||--o| REVIEW_REPLIES : respuesta
 ORDERS ||--o{ INCIDENTS : relaciona
~~~

UUID para identidad, referencias numéricas de zona/especialidad, centavos enteros, timestamps con zona, exclusión GiST de citas activas. Los estados de órdenes y citas son ACTIVE, IN_PROGRESS, COMPLETED, CANCELLED. No borrar servicios que tengan historial, marcar DELETED.
