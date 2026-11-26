# Tareas: Cursos habilitados

## Tarea 1: Servicio de habilitación

Crear `src/services/habilitados.js` con la función pura que recibe el catálogo de cursos y el arreglo de aprobados y devuelve los cursos habilitados.

- Implementar la lógica descrita en `design.md` (filtrar aprobados, verificar subconjunto de requisitos).
- Exportar la función como `calcularHabilitados(cursos, aprobados)`.

**Criterios cubiertos:** 1.1, 1.2, 1.4, 1.5

## Tarea 2: Ruta POST /habilitados

Crear `src/routes/habilitados.js` con el router Express y montarlo en `src/app.js`.

- Validar que `aprobados` exista y sea un arreglo → 400 si no (req. 2.4).
- Validar que `aprobados.length <= 500` → 400 si no (req. 2.1).
- Filtrar elementos no-cadena del arreglo antes de procesarlo (req. 2.2).
- Llamar a `calcularHabilitados` con el resultado de `repositorio.listar()` y devolver 200.
- Montar el router en `src/app.js` bajo `/habilitados`.

**Criterios cubiertos:** 1.1, 1.3, 2.1, 2.2, 2.4

## Tarea 3: Suprimir stack traces en errores 500

Revisar el middleware de errores en `src/app.js` y asegurarse de que la respuesta JSON para errores 500 no incluya `stack` ni rutas internas.

**Criterios cubiertos:** 2.3

## Tarea 4: Tests

Escribir tests en `tests/habilitados.test.js` (supertest) y `tests/habilitados.service.test.js` (unitario).

- Un test por cada criterio de aceptación 1.1–1.6, 2.1–2.4.
- Verificar con `npm test -- --coverage` que la cobertura de líneas del proyecto no baja de 80 %.

**Criterios cubiertos:** 1.1–1.6, 2.1–2.4, 3.1
