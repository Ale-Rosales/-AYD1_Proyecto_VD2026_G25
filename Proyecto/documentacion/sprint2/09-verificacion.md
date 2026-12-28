# Verificación final del sistema

## 1. Entorno de pruebas

El proyecto utiliza Vitest para las pruebas del backend y Playwright para las pruebas de extremo a extremo. Docker Compose reproduce el entorno local con frontend, backend, PostgreSQL y Mailpit.

Las pruebas E2E se ejecutaron en el proyecto aislado `fixhub-e2e`, separado de los contenedores de uso habitual. Al finalizar se detuvo ese entorno y se recuperó el entorno principal, conservando los volúmenes de la base de datos.

## 2. Compilación y pruebas unitarias

Se verificó la compilación de TypeScript en el backend y la generación del frontend con Vite. La suite de pruebas unitarias se conserva en el repositorio e incluye los casos de salud, autenticación, catálogo, CSV y agenda del primer sprint, además de las pruebas incorporadas por los tres integrantes durante el segundo.

Comandos de verificación:

```bash
(cd Proyecto/backend && npm ci && npm run build && npm test)
(cd Proyecto/frontend && npm ci && npm run build)
```

Resultado registrado: compilación y pruebas unitarias ejecutadas. El resumen de la consola se conserva en la [captura de compilación y unitarias](../evidencias/sprint2/jose/01-build-unitarias.png).

## 3. Pruebas de extremo a extremo

| Indicador | Resultado |
|---|---|
| Herramienta | Playwright |
| Pruebas aprobadas | 11 |
| Pruebas fallidas | 0 |
| Duración de la ejecución | 34,9 segundos |
| Último caso registrado | FIX-014 — regresión de importación CSV desde el proveedor |

La suite integra pruebas de registro y verificación, administración, incidentes, catálogo, carrito, pagos, disponibilidad de reservas, órdenes, reseñas y regresión de catálogo.

El reporte HTML se consultó mediante:

```bash
(cd Proyecto/e2e && npx playwright show-report)
```

## 4. Evidencias de revisión manual

| Evidencia | Tarjetas o alcance | Archivo |
|---|---|---|
| Compilación y unitarias | QA-002, QA-004 | [01-build-unitarias.png](../evidencias/sprint2/jose/01-build-unitarias.png) |
| Contenedores y salud del sistema | QA-004 | [02-docker-health.png](../evidencias/sprint2/jose/02-docker-health.png) |
| Persistencia del carrito | FIX-023 | [03-carrito-persistente.png](../evidencias/sprint2/jose/03-carrito-persistente.png) |
| Rechazo de datos de tarjeta | FIX-025 | [04-luhn-rechazado.png](../evidencias/sprint2/jose/04-luhn-rechazado.png) |
| Pago con tarjeta simulada | FIX-025, FIX-027 | [06-pago-tarjeta.png](../evidencias/sprint2/jose/06-pago-tarjeta.png) |

La operación de pago revisada corresponde al servicio de cambio de luminarias por Q75.00. El primer intento fue rechazado por datos de tarjeta inválidos. El segundo intento se efectuó con datos ficticios compatibles con el algoritmo de Luhn.

No se utilizan cobros ni tarjetas reales. Los fondos disponibles para tarjeta y billetera son saldos independientes administrados por el sistema.

## 5. Alcance de la comprobación

Se registraron las cinco capturas anteriores y el resultado de las 11 pruebas E2E. No se atribuyen capturas adicionales a cupones, reportes, responsive, ceremonias Scrum o nube sin su correspondiente registro.

La verificación local cubre el entorno reproducible con Docker. El despliegue público, las comprobaciones de correo real y el resultado definitivo del workflow de producción se documentan en [infraestructura](07-nube.md) y en el historial de GitHub Actions.

## 6. Resultado de la integración

La revisión permitió acceder al flujo del cliente y comprobar el comportamiento del carrito y el pago simulado. El cierre registra la compilación, las pruebas automatizadas y las comprobaciones manuales disponibles.

**Revisión del repositorio al generar este documento:** `57fbf31a8e22d3923665a5d7d9b3167ed220ed80` (27/12/2026). Esta referencia corresponde al código presente al documentar, no identifica por sí sola la ejecución anterior de pruebas.
