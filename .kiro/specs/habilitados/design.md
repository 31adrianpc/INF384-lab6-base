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

Las validaciones se aplican en este orden:

| # | Condición | Respuesta |
| --- | --- | --- |
| 1 | Cuerpo no es JSON válido | `400 { "error": "cuerpo JSON inválido" }` |
| 2 | `aprobados` ausente o no es arreglo | `400 { "error": "aprobados debe ser un arreglo" }` |
| 3 | `aprobados.length > 100` | `400 { "error": "aprobados admite como máximo 100 códigos" }` |
| 4 | Algún elemento no cumple `^[A-Z0-9]{6}$` | `400 { "error": "código de curso inválido" }` |

El cuerpo no-JSON lo intercepta el middleware de errores, que hoy responde 500; debe responder 400 (ver Manejo de errores).

## Manejo de errores

| Situación | Respuesta |
| --- | --- |
| JSON malformado (body-parser) | `400 { "error": "cuerpo JSON inválido" }` |
| Error no controlado | `500 { "error": "error interno del servidor" }` — sin `stack` ni rutas internas |

El middleware de errores existente en `src/app.js` debe:
1. Detectar errores con `err.type === 'entity.parse.failed'` (los que lanza body-parser) y responder 400 con el mensaje estandarizado.
2. Para cualquier otro error, responder 500 omitiendo `err.stack` del cuerpo JSON.

Si el middleware actual no cumple esto, debe corregirse como parte de esta tarea.

## Estrategia de pruebas

- Tests de ruta con supertest: un test por criterio de aceptación funcional (1.1–1.6) y uno por criterio de seguridad (2.1–2.5).
- Test unitario de `src/services/habilitados.js` con datos sintéticos para verificar la lógica pura.
- La cobertura de líneas debe mantenerse en ≥ 80 %; el pipeline falla si baja de ese umbral (`jest --coverage --coverageThreshold`).

## Decisiones de diseño

- **Sin dependencias nuevas.** La validación de formato usa una expresión regular nativa (`/^[A-Z0-9]{6}$/`); el resto usa `Array.isArray` y comparaciones de tipo.
- **Extracción al servicio.** La lógica de habilitación vive en `src/services/habilitados.js` y no en la ruta, para poder probarse sin levantar Express y para facilitar la cobertura requerida.
- **Límite de 100 elementos.** El catálogo tiene 87 cursos; un arreglo de más de 100 no tiene sentido de negocio y bloquea el vector de denegación de servicio documentado.
- **Validación estricta de formato.** Rechazar en lugar de filtrar silenciosamente hace el contrato explícito y evita que valores inesperados lleguen a la lógica de negocio.

## Decisiones sobre casos no definidos en el pedido

- **Código con formato válido que no existe en el catálogo** (ej. `"ZZZ999"`): se ignora y no responde 400 (req. 1.5). Un alumno puede tener aprobados cursos que no están en este catálogo (por ejemplo, de Estudios Generales); rechazarlos bloquearía consultas legítimas.
- **Códigos duplicados en `aprobados`**: se tratan como uno solo, porque el algoritmo usa un `Set`. Repetir un código no cambia qué cursos están aprobados, así que no amerita un error.
- **Lista vacía**: devuelve los cursos sin requisitos (req. 1.4), porque es el caso de un alumno que recién entra a ciclo 5.
- **Orden de la respuesta**: el mismo orden de `data/cursos.json`, para que sea determinista y los tests puedan compararlo.

## Gates del pipeline

| Gate | Herramienta | Umbral | Bloquea / avisa | Etapa |
| --- | --- | --- | --- | --- |
| SCA | `npm audit --audit-level=high` | Falla con severidad alta o crítica | Bloquea | Pull request y push a main |
| Secretos | gitleaks sobre todo el historial | Cualquier hallazgo | Bloquea | Pull request y push a main |
| Cobertura | Jest `coverageThreshold` | Líneas < 80 % | Bloquea | Pull request y push a main |

**SCA**
- *Umbral high:* la política de TI prohíbe dependencias con severidad alta o crítica. Las de severidad baja o moderada quedan en el reporte del job y se planifican, sin detener el pipeline, para no dejarlo en rojo permanente por riesgos menores (umbral por tipo de control).
- *Bloquea:* si solo avisara sería un reporte que nadie abre; la política exige que no lleguen a main.
- *Etapa PR y main:* en el PR da feedback antes del merge, cuando corregir es barato. En main se repite porque una dependencia puede volverse vulnerable sin que cambie el código: se publica un aviso nuevo sobre una versión que ya usábamos.

**Secretos**
- *Umbral cualquier hallazgo:* un secreto no tiene severidad aceptable. Una vez en el historial queda expuesto aunque se borre después, así que no se registra para después: se detiene. Una clave ya rotada o un falso positivo se registra en `.gitleaksignore` con su razón.
- *Bloquea:* mismo criterio; un secreto detectado detiene siempre.
- *Historial completo:* escanear solo los commits nuevos no detecta secretos que ya estaban en el repositorio, como la clave de `config/ejemplo.env`.
- *Etapa PR y main:* en el PR evita que el secreto llegue a main; en main es la red ante cambios que no pasaron por PR.

**Cobertura:** bloquea por debajo de 80 % de líneas porque así lo fija la política de TI (req. 3.1). Se mide en PR y en main por la misma razón que los otros gates.