# Retrospectiva individual Sprint 2 — Rene Alejandro Yuman Barco (202307687)

**Fecha prevista:** 27/12/2026.

**Fecha y hora de elaboración:** 27/12/2026 - 10:20 PM.

## Qué funcionó
La separación por módulos permitió implementar el catálogo del cliente, las reservas, las órdenes y los reportes sin mezclar responsabilidades con los demás integrantes. Las reglas de búsqueda, el filtro de órdenes predefinidas, el límite mínimo de 24 horas y la cancelación se pudieron verificar mediante pruebas unitarias y pruebas E2E. También resultó útil mantener una rama propia y dividir el trabajo en commits pequeños.

## Qué no funcionó
Algunas tareas concentraron gran parte del trabajo hacia el final del Sprint, lo que redujo el tiempo disponible para la integración, las revisiones y la detección temprana de errores. La coordinación y el seguimiento de las dependencias entre módulos pueden mejorar para evitar ajustes de último momento.

## Qué aprendí y qué haría distinto
Reforcé el desarrollo de rutas Fastify, reglas de negocio en TypeScript, filtros SQL, consultas de reportes, interfaces React y pruebas con Vitest y Playwright. Aprendí a comprobar casos sensibles como anticipación mínima de cita, cancelaciones tardías, traslapes y reseñas duplicadas. En próximos sprints crearía la rama y el Pull Request ante y ejecutaría las pruebas desde la primera integración.

## Aportes propios
- Implementación del catálogo de cliente con búsqueda, filtros y orden: FIX-021 y FIX-022.
- Implementación de selección de citas y interfaz del catálogo: FIX-024.
- Implementación del historial de órdenes, cancelación y reembolso: FIX-028 y FIX-029.
- Implementación de reseñas y calificaciones del cliente: FIX-030.
- Implementación de reportes de demanda por zona/especialidad e historial global de órdenes: FIX-039 y FIX-040.
- Integración de las rutas propias en el ensamblaje del Sprint 2.

Commits propios:
- `1acfc31` — filtros, ordenamiento y Top 3 del catálogo.
- `193be02` — selección de citas e interfaz del catálogo.
- `c1ae9e3` — historial, cancelación, reembolso y reseñas.
- `6199278` — reportes de demanda e historial de órdenes.
- `6ca3078` — pruebas unitarias y E2E del flujo del cliente.

Rama de trabajo: `feature/cliente_202307687`.

Pull Requests del Sprint 1 relacionados: #24 catálogo, #25 agenda y #26 agenda/reseñas.

## Acciones de mejora y evidencia real
- Mantener la evidencia en código y archivos versionados: pruebas unitarias en `Proyecto/backend/tests/s2-rene.test.ts` y pruebas E2E en `Proyecto/e2e/tests/rene.spec.mjs`.
- Confirmar antes del cierre que la rama `feature/cliente_202307687` tenga Pull Request abierto o fusionado y adjuntar su enlace a la documentación.
- Ejecutar `npm test -- --run tests/s2-rene.test.ts` y las pruebas E2E antes de cada integración.
- Ejecutar `npm run build` en backend y frontend y revisar capturas de las pantallas de catálogo, reservas, órdenes y reseñas.
