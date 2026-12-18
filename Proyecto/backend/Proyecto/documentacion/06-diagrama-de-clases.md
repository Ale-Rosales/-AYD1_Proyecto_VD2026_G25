# Diseño de clases y servicios (monolito modular)

En TypeScript se usan funciones y módulos, no clases artificiales; el UML representa responsabilidades lógicas y entidades. El DER de Rene muestra las restricciones SQL concretas.

~~~mermaid
classDiagram
 class User { 
   +uuid id
   +string email
   +Role role
   +AccountStatus status
 }
 class ClientProfile
 class ProviderProfile
 class AdminProfile
 class VerificationToken {
   +uuid id
   +string purpose
   +datetime expiresAt
   +int attempts
 }
 class Session
 class File
 class AuthService {
   +registerClient()
   +registerProvider()
   +issueToken()
   +consumeToken()
   +createSession()
 }
 class AdminService {
   +approveProvider()
   +rejectProvider()
   +createAdministrator()
 }
class CatalogItem
 class Order
 class Appointment
 class Review
 User "1" -- "0..1" ClientProfile
 User "1" -- "0..1" ProviderProfile
 User "1" -- "0..1" AdminProfile
 User "1" -- "0..*" VerificationToken
 User "1" -- "0..*" Session
 User "1" -- "0..*" File
 ProviderProfile "1" -- "0..*" CatalogItem
 ProviderProfile "1" -- "0..*" Order
 ClientProfile "1" -- "0..*" Order
 Order "1" -- "0..*" Appointment
 Order "1" -- "0..1" Review
 AuthService ..> User
 AuthService ..> Session
 AuthService ..> VerificationToken
 AdminService ..> ProviderProfile
~~~

