# Diseño: Cursos habilitados

## Visión general

Nuevo endpoint `POST /habilitados` que reutiliza el repositorio existente (`src/data/repositorio.js`) para calcular en memoria qué cursos puede matricular un alumno dado su historial de aprobados.

## Componentes

| Componente | Responsabilidad |
| --- | --- |
| `src/routes/habilitados.js` | Define `POST /habilitados`. Valida el cuerpo, llama al servicio y devuelve la respuesta HTTP. |
| `src/services/habilitados.js` | Contiene la lógica pura: recibe el catálogo (como `Map`) y la lista de aprobados, y devuelve los cursos habilitados. Separado de Express para facilitar pruebas unitarias. |
| `src/data/repositorio.js` | Sin cambios. Se reutiliza `listar()` para obtener todos los cursos. |
| `src/app.js` | Monta el nuevo router en `/habilitados`. |

## Contrato

`POST /habilitados` → `200`:

```json
[
  { "id": "1INF29", "name": "Sistemas Operativos", "credits": 2.5, "cycle": 6, "type": "obligatorio" },
  { "id": "1INF30", "name": "Programación 3",       "credits": 5.0, "cycle": 6, "type": "obligatorio" }
]
```

La respuesta no incluye el campo `prerequisites` para mantener la misma forma que `GET /cursos`.

## Algoritmo

```
aprobadosSet = new Set(aprobados)
para cada curso en catálogo:
    si curso.id ∈ aprobadosSet → omitir
    si curso.prerequisites ⊆ aprobadosSet → incluir
```

Complejidad: O(C × R) donde C = número de cursos y R = número máximo de requisitos por curso. Con los datos actuales (87 cursos, máximo ~4 requisitos) es constante en la práctica.

## Validaciones en la ruta

| Condición | Respuesta |
| --- | --- |
| `aprobados` ausente o no es arreglo | `400 { "error": "aprobados debe ser un arreglo" }` |
| `aprobados.length > 500` | `400 { "error": "aprobados no puede tener más de 500 elementos" }` |
| Elementos no-cadena en el arreglo | Se filtran silenciosamente antes de construir el Set |

## Manejo de errores

El middleware de errores existente en `src/app.js` DEBE omitir `stack` en la respuesta JSON para cualquier error 500. Si ese middleware aún lo expone, debe corregirse como parte de esta tarea.

## Estrategia de pruebas

- Tests de ruta con supertest: un test por criterio de aceptación funcional (1.1–1.6) y uno por criterio de seguridad (2.1–2.4).
- Test unitario de `src/services/habilitados.js` con datos sintéticos para verificar la lógica pura.
- La cobertura de líneas del proyecto debe mantenerse en ≥ 80 % (`jest --coverage`).

## Decisiones de diseño

- **Sin dependencias nuevas.** La validación se hace con comprobaciones nativas de JavaScript (`Array.isArray`, `typeof`).
- **Extracción al servicio.** La lógica de habilitación vive en `src/services/habilitados.js` y no en la ruta, para poder probarse sin levantar Express y para cumplir la cobertura requerida.
- **Límite de 500 elementos.** El catálogo actual tiene 87 cursos; 500 es un margen amplio y bloquea el vector de denegación de servicio documentado.
