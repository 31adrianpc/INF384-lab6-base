# Trazabilidad

## Requisito → gate → evidencia

| Requisito | Gate o test (herramienta y umbral) | Bloquea / avisa | Etapa | Run fallido | Run corregido |
| --- | --- | --- | --- | --- | --- |
| 2.1 SI aprobados tiene más de 100 elementos → 400 | Test `req. 2.1 › responde 400 cuando aprobados tiene 101 elementos` (tests/habilitados.test.js) | Bloquea (job `build`) | PR y main | Test `responde 400 cuando aprobados tiene 101 elementos` falla sin la validación de longitud (prototipo: 5 000 códigos → 40 s sin responder) | https://github.com/31adrianpc/INF384-lab6-base/actions/runs/45905688604 |
| 2.2 SI un código no cumple `^[A-Z0-9]{6}$` → 400 | Test `req. 2.2 › responde 400 cuando un código no cumple ^[A-Z0-9]{6}$` con `1INF30<script>` | Bloquea (job `build`) | PR y main | Test `responde 400 cuando un código no cumple ^[A-Z0-9]{6}$` falla sin la validación de formato (prototipo: 500 con stack trace) | https://github.com/31adrianpc/INF384-lab6-base/actions/runs/45905688604 |
| 2.3 SI error no controlado → 500 genérico sin stack ni rutas | Test `2.3 error no controlado → 500 genérico sin stack ni rutas` (tests/errores.test.js) | Bloquea (job `build`) | PR y main | Test `2.3 error no controlado…` falla si el middleware devuelve `err.stack` (prototipo: stack con `C:\apps\malla\src\...`) | https://github.com/31adrianpc/INF384-lab6-base/actions/runs/45905688604 |
| 2.4 SI aprobados no es arreglo → 400 | Test `req. 2.4 › responde 400 cuando aprobados es una cadena` | Bloquea (job `build`) | PR y main | Test `responde 400 cuando aprobados es una cadena` falla sin `Array.isArray` (prototipo: 200 con resultados incorrectos) | https://github.com/31adrianpc/INF384-lab6-base/actions/runs/45905688604 |
| 2.5 SI el cuerpo no es JSON válido → 400 | Test `2.5 JSON malformado → 400` (tests/errores.test.js) | Bloquea (job `build`) | PR y main | Test `2.5 JSON malformado → 400` falla con el middleware de la parte guiada, que respondía 500 | https://github.com/31adrianpc/INF384-lab6-base/actions/runs/45905688604 |
| 3.1 SI cobertura de líneas < 80 % → el pipeline falla | Jest `coverageThreshold` lines 80 (job `build`) | Bloquea | PR y main | https://github.com/31adrianpc/INF384-lab6-base/actions/runs/45903421922 (74,71 %: `src/util/formato.js` sin tests) | https://github.com/31adrianpc/INF384-lab6-base/actions/runs/45903642889 (tests de formato.js agregados) |
| Política TI: ninguna dependencia high/critical | SCA: `npm audit --audit-level=high` (job `sca`) | Bloquea | PR y main | https://github.com/31adrianpc/INF384-lab6-base/actions/runs/45904716076 (lodash 4.17.20, severidad high) | https://github.com/31adrianpc/INF384-lab6-base/actions/runs/45905085603 (lodash actualizado a 4.18.1) |
| Política TI: ningún secreto en el repositorio | gitleaks sobre todo el historial, cualquier hallazgo (job `secretos`) | Bloquea | PR y main | https://github.com/31adrianpc/INF384-lab6-base/actions/runs/45904716076 (`CATALOGO_API_KEY` en config/ejemplo.env, commit inicial) | https://github.com/31adrianpc/INF384-lab6-base/actions/runs/45905688604 (clave rotada, eliminada del archivo y registrada en `.gitleaksignore` con su razón) |

### Diagnóstico de las causas

- **SCA:** el commit inicial traía `lodash 4.17.20` (usada por `src/util/formato.js`), con avisos de severidad high (inyección de comandos y de código). Se corrigió la causa actualizando la versión, sin cambiar el umbral.
- **Secretos:** la clave estaba en el primer commit. Un escaneo solo de commits nuevos no la habría detectado, por eso el gate escanea el historial completo (`fetch-depth: 0`). Como reescribir el historial de main no es viable, la clave se considera rotada y su fingerprint se registró en `.gitleaksignore` con la razón.
- **Cobertura:** `src/util/formato.js` tenía 0 % de cobertura. Se corrigió escribiendo tests para ese archivo, no excluyéndolo de la medición ni bajando el umbral.

## Cambios a la propuesta de Kiro

| Documento | Qué propuso Kiro | Qué cambiaste | Por qué |
| --- | --- | --- | --- |
| requirements.md (2.2) | "SI aprobados contiene valores no-cadena, EL sistema DEBE ignorar esos elementos O responder 400" | "SI algún elemento de aprobados no es una cadena con formato `^[A-Z0-9]{6}$`, EL sistema DEBE responder 400" | Permitía dos comportamientos (ignorar o 400), así que no era verificable, y no cubría el hallazgo: `1INF30<script>` es una cadena. El formato `^[A-Z0-9]{6}$` acepta todos los códigos reales del catálogo (INF384, 1GES92, 1INF30) y rechaza la inyección. |
| tests/errorMiddleware.test.js (2.3 y 2.5) | Tests que construían una app Express propia con una copia del middleware de errores | Nuevo `tests/errores.test.js` que prueba `src/app.js` real: fuerza un error en `repositorio.listar` y envía JSON malformado a `POST /habilitados` | Los tests de Kiro pasaban aunque el middleware real estuviera roto, porque probaban una copia. La cobertura lo mostraba: las líneas del middleware en `app.js` quedaban sin cubrir. Ahora 2.3 y 2.5 se verifican sobre el código que se despliega. |