# Tareas: Cursos habilitados

## Tarea 1: Servicio de habilitación

Crear `src/services/habilitados.js` con la función pura que recibe el catálogo de cursos y el arreglo de aprobados y devuelve los cursos habilitados.

- Implementar la lógica descrita en `design.md` (filtrar aprobados, verificar subconjunto de requisitos).
- Exportar la función como `calcularHabilitados(cursos, aprobados)`.

**Criterios cubiertos:** 1.1, 1.2, 1.4, 1.5

## Tarea 2: Middleware de errores

Revisar y corregir el middleware de errores en `src/app.js` para que:

- Detecte errores `entity.parse.failed` de body-parser y responda `400 { "error": "cuerpo JSON inválido" }`.
- Para cualquier otro error no controlado, responda `500 { "error": "error interno del servidor" }` sin incluir `stack` ni rutas internas en el cuerpo.

**Criterios cubiertos:** 2.3, 2.5

## Tarea 3: Ruta POST /habilitados

Crear `src/routes/habilitados.js` con el router Express y montarlo en `src/app.js`.

- Validar que `aprobados` exista y sea un arreglo → `400 { "error": "aprobados debe ser un arreglo" }` si no (req. 2.4).
- Validar que `aprobados.length <= 100` → `400 { "error": "aprobados admite como máximo 100 códigos" }` si no (req. 2.1).
- Validar que cada elemento cumpla `/^[A-Z0-9]{6}$/` → `400 { "error": "código de curso inválido" }` si alguno no cumple (req. 2.2).
- Llamar a `calcularHabilitados` con el resultado de `repositorio.listar()` y devolver 200.
- Montar el router en `src/app.js` bajo `/habilitados`.

**Criterios cubiertos:** 1.1, 1.3, 2.1, 2.2, 2.4

## Tarea 4: Tests

Escribir tests en `tests/habilitados.test.js` (supertest) y `tests/habilitados.service.test.js` (unitario).

- Un test por cada criterio de aceptación 1.1–1.6, 2.1–2.5.
- Configurar `jest --coverage --coverageThreshold '{"global":{"lines":80}}'` (o equivalente en `jest.config.js`) para que el pipeline falle si la cobertura de líneas baja de 80 %.

**Criterios cubiertos:** 1.1–1.6, 2.1–2.5, 3.1
