# Requisitos: Cursos habilitados

## Introducción

Funcionalidad para que un alumno descubra qué cursos puede matricular dado el conjunto de cursos que ya aprobó. Un curso está habilitado cuando todos sus requisitos figuran en la lista de aprobados; un curso sin requisitos siempre está habilitado. El endpoint excluye de la respuesta los cursos que ya están aprobados.

## Requisitos

### Requisito 1: Calcular cursos habilitados

**Historia de usuario:** Como alumno, quiero saber qué cursos puedo llevar el próximo ciclo, para planificar mi matrícula con los cursos que ya aprobé.

#### Criterios de aceptación

1.1 CUANDO se envíe `POST /habilitados` con `{ "aprobados": [...] }` donde el arreglo contiene códigos válidos, EL sistema DEBE devolver 200 con un arreglo de cursos cuyos requisitos estén todos dentro de `aprobados` y que no estén ya en `aprobados`.

1.2 CUANDO un curso no tiene requisitos y no está en `aprobados`, EL sistema DEBE incluirlo en la respuesta.

1.3 CUANDO se envíe `{ "aprobados": ["1INF25","1INF27","1INF49"] }`, EL sistema DEBE devolver exactamente 27 cursos, incluyendo `1INF29`, `1INF30`, `1INF31` y `1INF32`.

1.4 CUANDO se envíe `{ "aprobados": [] }`, EL sistema DEBE devolver todos los cursos sin requisitos que no estén en `aprobados`, es decir, todos los cursos del catálogo que tienen `prerequisites` vacío.

1.5 CUANDO todos los códigos en `aprobados` son códigos que no existen en el catálogo, EL sistema DEBE devolver los cursos sin requisitos (comportamiento equivalente a 1.4).

1.6 Cada curso en la respuesta DEBE incluir al menos los campos `id`, `name`, `credits`, `cycle` y `type`.

### Requisito 2: Seguridad

**Historia de usuario:** Como operador del servicio, quiero que el endpoint resista entradas maliciosas y cargas grandes, para que no exponga información interna ni deje de responder.

#### Criterios de aceptación

2.1 SI el arreglo aprobados contiene más de 100 elementos, EL sistema DEBE responder 400 con { "error": "aprobados admite como máximo 100 códigos" }.  
*Origen: una lista de 5 000 códigos dejó el servicio sin responder durante 40 segundos.*

2.2 SI algún elemento de aprobados no es una cadena con formato ^[A-Z0-9]{6}$, EL sistema DEBE responder 400 con { "error": "código de curso inválido" }.  
*Origen: valor `1INF30<script>` causó un 500 que exponía el stack trace con rutas internas del servidor.*

2.3 SI ocurre un error no controlado, EL sistema DEBE responder 500 con { "error": "error interno del servidor" }, sin stack trace ni rutas del sistema de archivos en el cuerpo.

2.4 SI el campo `aprobados` no es un arreglo (por ejemplo, si llega como cadena de texto), EL sistema DEBE responder 400 con `{ "error": "aprobados debe ser un arreglo" }`.  
*Origen: `{"aprobados": "1INF25"}` respondió 200 con resultados incorrectos.*

2.5 SI el cuerpo de la solicitud no es JSON válido, EL sistema DEBE responder 400 con { "error": "cuerpo JSON inválido" }.

### Requisito 3: Calidad

**Historia de usuario:** Como equipo de desarrollo, quiero mantener cobertura de código suficiente, para detectar regresiones en la lógica de habilitación.

#### Criterios de aceptación

3.1 SI la cobertura de líneas es menor a 80 %, EL pipeline DEBE fallar.
