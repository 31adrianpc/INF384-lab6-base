# Plan de implementación: Cursos habilitados

- [ ] 1. Servicio de habilitación
  - Crear `src/services/habilitados.js` con `calcularHabilitados(cursos, aprobados)` según el algoritmo de design.md
  - Tests unitarios en `tests/habilitados.service.test.js`
  - _Requisitos: 1.1, 1.2, 1.4, 1.5_

- [ ] 2. Middleware de errores
  - En `src/app.js`, responder 400 a errores `entity.parse.failed` y 500 genérico sin stack al resto
  - Tests para 2.3 y 2.5
  - _Requisitos: 2.3, 2.5_

- [ ] 3. Ruta POST /habilitados
  - Crear `src/routes/habilitados.js` con las validaciones en el orden de design.md y montarlo en `src/app.js`
  - Tests con supertest en `tests/habilitados.test.js` para 1.1, 1.3, 1.6, 2.1, 2.2 y 2.4
  - _Requisitos: 1.1, 1.3, 1.6, 2.1, 2.2, 2.4_

- [ ] 4. Umbral de cobertura
  - En `jest.config.js` agregar `collectCoverage: true` y `coverageThreshold: { global: { lines: 80 } }`
  - _Requisitos: 3.1_

- [ ] 5. Tests de `src/util/formato.js`
  - Agregar `tests/formato.test.js` para cubrir sus funciones y llevar la cobertura de líneas a 80 % o más
  - _Requisitos: 3.1_